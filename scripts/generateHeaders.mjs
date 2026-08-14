#!/usr/bin/env node
// Astro's client:load islands (see ADR-004) hydrate through a couple of
// small inline <script type="module"> tags it injects itself (an
// `astro-island` bootstrap + a per-island loader) — not scripts we author.
// A strict `script-src 'self'` with no `unsafe-inline` blocks those by
// design, which silently breaks the Workbench island (the DOM looks fine
// because Astro pre-renders it to static HTML, but no event handler ever
// attaches). Rather than weaken the CSP with 'unsafe-inline', this script
// hashes the exact inline scripts Astro actually emitted for this build and
// allow-lists only those hashes — the same "manual, no eval, no runtime
// surprises" approach as the hand-written contract validator (ADR-003).
import { createHash } from "node:crypto";
import { readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(here, "..", "dist");

const BASE_HEADERS = [
  "X-Content-Type-Options: nosniff",
  "Referrer-Policy: strict-origin-when-cross-origin",
  "X-Frame-Options: DENY",
];

async function listHtmlFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((entry) => {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) return listHtmlFiles(full);
      return entry.name.endsWith(".html") ? [full] : [];
    }),
  );
  return files.flat();
}

function extractInlineScripts(html) {
  const scripts = [];
  const scriptTagPattern = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = scriptTagPattern.exec(html))) {
    const [, attrs, body] = match;
    const hasSrc = /\bsrc\s*=/.test(attrs);
    if (!hasSrc && body.trim().length > 0) {
      scripts.push(body);
    }
  }
  return scripts;
}

function sha256Base64(content) {
  return createHash("sha256").update(content, "utf-8").digest("base64");
}

async function main() {
  const htmlFiles = await listHtmlFiles(distDir);
  const hashes = new Set();

  for (const file of htmlFiles) {
    const html = await readFile(file, "utf-8");
    for (const script of extractInlineScripts(html)) {
      hashes.add(`'sha256-${sha256Base64(script)}'`);
    }
  }

  const scriptSrc = ["'self'", ...hashes].join(" ");
  const csp = [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "connect-src 'self'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");

  const headersFile = [
    "/*",
    `  Content-Security-Policy: ${csp}`,
    ...BASE_HEADERS.map((h) => `  ${h}`),
    "",
  ].join("\n");

  await writeFile(path.join(distDir, "_headers"), headersFile, "utf-8");
  console.log(
    `[generateHeaders] wrote dist/_headers with ${hashes.size} inline-script hash(es) allow-listed in script-src.`,
  );
}

main().catch((error) => {
  console.error("[generateHeaders] failed:", error);
  process.exitCode = 1;
});

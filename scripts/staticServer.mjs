#!/usr/bin/env node
// Minimal, dependency-free static file server for the Astro build output.
//
// Why this exists instead of `astro preview`: Astro 7's `preview` command
// always manages itself as a detached background process (see
// `astro preview status|stop|logs`) — the invoking process prints
// "Preview server running..." and exits immediately, which breaks
// Playwright's `webServer.command`, which expects a foregrounded process it
// can supervise and terminate itself. This script just serves `./dist`
// (Astro's static build output, see astro.config) in the foreground so
// Playwright's lifecycle management works, for local `pnpm dev`-adjacent
// preview and for CI alike. It mirrors `_headers` so the CSP is exercised
// during E2E, not just in production.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(here, "..", "dist");
const host = process.env.PREVIEW_HOST ?? "127.0.0.1";
const port = Number(process.env.PREVIEW_PORT ?? 20100);

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".png": "image/png",
  ".txt": "text/plain; charset=utf-8",
};

// Parses the same dist/_headers file Cloudflare Workers Static Assets reads
// in production (see scripts/generateHeaders.mjs), so E2E runs against the
// real computed CSP — including the inline-script hashes for Astro's island
// hydration — instead of a hand-maintained copy that could drift.
async function loadSecurityHeaders() {
  try {
    const content = await readFile(path.join(distDir, "_headers"), "utf-8");
    const lines = content.split("\n").slice(1); // skip the leading "/*" path line
    const headers = {};
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      const separatorIndex = trimmed.indexOf(":");
      if (separatorIndex === -1) continue;
      const name = trimmed.slice(0, separatorIndex).trim();
      const value = trimmed.slice(separatorIndex + 1).trim();
      headers[name] = value;
    }
    return headers;
  } catch {
    return {};
  }
}

const SECURITY_HEADERS = await loadSecurityHeaders();

async function resolveFile(urlPath) {
  const decoded = decodeURIComponent(urlPath.split("?")[0]);
  const safePath = path.normalize(decoded).replace(/^([.]{2}[/\\])+/, "");
  let candidate = path.join(distDir, safePath);

  try {
    const stats = await stat(candidate);
    if (stats.isDirectory()) {
      candidate = path.join(candidate, "index.html");
      await stat(candidate);
    }
    return candidate;
  } catch {
    // SPA-style fallback for the single-page workbench (?adr=... params etc.)
    return path.join(distDir, "index.html");
  }
}

const server = createServer(async (req, res) => {
  try {
    const filePath = await resolveFile(req.url ?? "/");
    const body = await readFile(filePath);
    const ext = path.extname(filePath);
    res.writeHead(200, {
      "Content-Type": MIME_TYPES[ext] ?? "application/octet-stream",
      ...SECURITY_HEADERS,
    });
    res.end(body);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
  }
});

server.listen(port, host, () => {
  console.log(`Static preview server running at http://${host}:${port}`);
});

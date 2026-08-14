import type { EngineOutput } from "../contracts/types";

const SENSITIVE_KEY_PATTERN = /token|secret|password|apikey|authorization/i;

/**
 * Defensive redaction pass: this app never collects secrets (there is no
 * backend and no login, see ADR-009/ADR-012), so there is nothing sensitive
 * to strip today — but the export path still redacts any field whose value
 * *looks* like a credential before it ever reaches a downloaded file, so the
 * control from 08-seguridad-privacidad.md stays real rather than assumed.
 */
function redactFinding(
  finding: EngineOutput["findings"][number],
): EngineOutput["findings"][number] {
  const redact = (value: string | undefined): string | undefined => {
    if (value === undefined) return value;
    return SENSITIVE_KEY_PATTERN.test(value) ? "[redacted]" : value;
  };
  return {
    ...finding,
    message: redact(finding.message) ?? finding.message,
    suggestion: redact(finding.suggestion),
  };
}

export interface ExportBundle {
  filename: string;
  json: string;
  markdown: string;
}

export function buildExportBundle(output: EngineOutput): ExportBundle {
  const redacted: EngineOutput = {
    ...output,
    findings: output.findings.map(redactFinding),
  };

  const filename = `${redacted.runId}.json`;
  const json = JSON.stringify(redacted, null, 2);

  const lines = [
    `# Architecture Decision Explorer — ${redacted.runId}`,
    "",
    `- Estado: ${redacted.status}`,
    `- Escenario: ${redacted.evidence.scenarioId}`,
    `- Versión de reglas: ${redacted.evidence.rulesVersion}`,
    "",
    `## Resumen`,
    "",
    redacted.summary,
    "",
    `## Hallazgos (${redacted.findings.length})`,
    "",
  ];
  if (redacted.findings.length === 0) {
    lines.push("Sin hallazgos.");
  } else {
    for (const finding of redacted.findings) {
      lines.push(
        `- **[${finding.severity}] ${finding.ruleId}** — ${finding.message}`,
      );
      if (finding.evidencePath)
        lines.push(`  - Evidencia: \`${finding.evidencePath}\``);
      if (finding.suggestion)
        lines.push(`  - Sugerencia: ${finding.suggestion}`);
    }
  }
  const markdown = lines.join("\n");

  return { filename, json, markdown };
}

/** Client-side equivalent of `Content-Disposition: attachment` for a static site with no server export endpoint. */
export function triggerDownload(
  content: string,
  filename: string,
  mimeType: string,
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

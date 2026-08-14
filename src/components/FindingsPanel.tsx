import type { EngineOutput } from "../contracts/types";
import { buildExportBundle, triggerDownload } from "../engine/exportRun";
import { SeverityBadge } from "./StatusBadge";

interface Props {
  output: EngineOutput | null;
}

const STATUS_LABELS: Record<string, string> = {
  completed: "Completado",
  partial: "Completado con avisos",
  failed: "Fallido",
  cancelled: "Cancelado",
};

export function FindingsPanel({ output }: Props) {
  if (!output) {
    return (
      <p className="empty-state" role="status">
        Aún no hay resultado. Ejecuta el fixture para ver cada decisión.
      </p>
    );
  }

  const handleExport = (format: "json" | "markdown") => {
    const bundle = buildExportBundle(output);
    if (format === "json") {
      triggerDownload(bundle.json, bundle.filename, "application/json");
    } else {
      triggerDownload(
        bundle.markdown,
        bundle.filename.replace(/\.json$/, ".md"),
        "text/markdown",
      );
    }
  };

  return (
    <div className="findings-panel">
      <p className={`run-status run-status--${output.status}`} role="status">
        {STATUS_LABELS[output.status] ?? output.status}
      </p>
      <p>{output.summary}</p>

      {output.findings.length === 0 ? (
        <p className="muted">
          Sin hallazgos: no se detectaron enlaces rotos ni decisiones huérfanas.
        </p>
      ) : (
        <ul className="findings-list">
          {output.findings.map((finding, index) => (
            <li key={`${finding.ruleId}-${index}`} className="finding">
              <div className="finding__header">
                <SeverityBadge severity={finding.severity} />
                <span className="mono finding__rule">{finding.ruleId}</span>
              </div>
              <p>{finding.message}</p>
              {finding.evidencePath && (
                <p className="muted mono finding__evidence">
                  Evidencia: {finding.evidencePath}
                </p>
              )}
              {finding.suggestion && (
                <p className="finding__suggestion">
                  Sugerencia: {finding.suggestion}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="scenario-panel__actions">
        <button
          type="button"
          className="button button--ghost"
          onClick={() => handleExport("json")}
        >
          Exportar JSON
        </button>
        <button
          type="button"
          className="button button--ghost"
          onClick={() => handleExport("markdown")}
        >
          Exportar Markdown
        </button>
      </div>
    </div>
  );
}

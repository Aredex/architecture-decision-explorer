import type { DecisionStatus } from "../domain/types";

const LABELS: Record<DecisionStatus, string> = {
  proposed: "Propuesta",
  accepted: "Aceptada",
  rejected: "Rechazada",
  deprecated: "Obsoleta",
  superseded: "Reemplazada",
};

export function StatusBadge({ status }: { status: DecisionStatus }) {
  return (
    <span className={`status-badge status-badge--${status}`}>
      {LABELS[status]}
    </span>
  );
}

const SEVERITY_LABELS: Record<string, string> = {
  info: "Info",
  warning: "Advertencia",
  error: "Error",
  critical: "Crítico",
};

export function SeverityBadge({ severity }: { severity: string }) {
  return (
    <span className={`severity-badge severity-badge--${severity}`}>
      {SEVERITY_LABELS[severity] ?? severity}
    </span>
  );
}

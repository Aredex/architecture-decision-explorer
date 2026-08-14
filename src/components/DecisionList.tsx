import type { DecisionRecord } from "../domain/types";
import { StatusBadge } from "./StatusBadge";

interface Props {
  decisions: DecisionRecord[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function DecisionList({ decisions, selectedId, onSelect }: Props) {
  if (decisions.length === 0) {
    return (
      <p className="empty-state" role="status">
        Ningún ADR coincide con la búsqueda o los filtros activos. Ajusta el
        texto, el estado o el rango de fechas.
      </p>
    );
  }

  return (
    <ul className="decision-list" aria-label="Decisiones de arquitectura">
      {decisions.map((decision) => (
        <li key={decision.id}>
          <button
            type="button"
            className="decision-card"
            aria-pressed={decision.id === selectedId}
            data-selected={decision.id === selectedId}
            onClick={() => onSelect(decision.id)}
          >
            <span className="decision-card__header">
              <span className="decision-card__id mono">{decision.id}</span>
              <StatusBadge status={decision.status} />
            </span>
            <span className="decision-card__title">{decision.title}</span>
            <span className="decision-card__date">{decision.date}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

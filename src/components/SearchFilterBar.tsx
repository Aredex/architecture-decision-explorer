import type { DecisionStatus } from "../domain/types";

const ALL_STATUSES: DecisionStatus[] = [
  "proposed",
  "accepted",
  "rejected",
  "deprecated",
  "superseded",
];

const STATUS_LABELS: Record<DecisionStatus, string> = {
  proposed: "Propuesta",
  accepted: "Aceptada",
  rejected: "Rechazada",
  deprecated: "Obsoleta",
  superseded: "Reemplazada",
};

interface Props {
  query: string;
  onQueryChange: (value: string) => void;
  activeStatuses: Set<DecisionStatus>;
  onToggleStatus: (status: DecisionStatus) => void;
  dateFrom: string;
  dateTo: string;
  onDateFromChange: (value: string) => void;
  onDateToChange: (value: string) => void;
  resultCount: number;
}

export function SearchFilterBar({
  query,
  onQueryChange,
  activeStatuses,
  onToggleStatus,
  dateFrom,
  dateTo,
  onDateFromChange,
  onDateToChange,
  resultCount,
}: Props) {
  return (
    <div className="search-filter-bar">
      <div className="field">
        <label htmlFor="adr-search">Buscar decisión</label>
        <input
          id="adr-search"
          type="search"
          placeholder="Título, contexto o id (ej. adr-003)"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
        />
      </div>

      <fieldset className="field">
        <legend>Estado</legend>
        <div className="status-checkboxes">
          {ALL_STATUSES.map((status) => (
            <label key={status} className="checkbox-label">
              <input
                type="checkbox"
                checked={activeStatuses.has(status)}
                onChange={() => onToggleStatus(status)}
              />
              {STATUS_LABELS[status]}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="field date-range">
        <div>
          <label htmlFor="date-from">Desde</label>
          <input
            id="date-from"
            type="date"
            value={dateFrom}
            onChange={(event) => onDateFromChange(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="date-to">Hasta</label>
          <input
            id="date-to"
            type="date"
            value={dateTo}
            onChange={(event) => onDateToChange(event.target.value)}
          />
        </div>
      </div>

      <p className="visually-hidden" aria-live="polite">
        {resultCount}{" "}
        {resultCount === 1 ? "decisión encontrada" : "decisiones encontradas"}
      </p>
    </div>
  );
}

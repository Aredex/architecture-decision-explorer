import type {
  DecisionRecord,
  ImpactTrace,
  RegistryEntry,
} from "../domain/types";
import { StatusBadge } from "./StatusBadge";

interface Props {
  decision: DecisionRecord;
  requirements: RegistryEntry[];
  risks: RegistryEntry[];
  impact: ImpactTrace;
  decisionsById: Map<string, DecisionRecord>;
  onSelect: (id: string) => void;
}

function resolveLabel(registry: RegistryEntry[], id: string): string {
  return (
    registry.find((entry) => entry.id === id)?.label ??
    `${id} (no encontrado en el registro)`
  );
}

function RelationChips({
  ids,
  decisionsById,
  onSelect,
  emptyLabel,
}: {
  ids: string[];
  decisionsById: Map<string, DecisionRecord>;
  onSelect: (id: string) => void;
  emptyLabel: string;
}) {
  if (ids.length === 0) {
    return <p className="muted">{emptyLabel}</p>;
  }
  return (
    <ul className="chip-list">
      {ids.map((id) => {
        const target = decisionsById.get(id);
        return (
          <li key={id}>
            <button
              type="button"
              className="chip"
              disabled={!target}
              onClick={() => target && onSelect(id)}
              title={
                target ? target.title : "Enlace roto: esta decisión no existe"
              }
            >
              {id}
              {!target ? " ⚠" : ""}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function DecisionDetail({
  decision,
  requirements,
  risks,
  impact,
  decisionsById,
  onSelect,
}: Props) {
  return (
    <article
      className="decision-detail"
      aria-labelledby="decision-detail-title"
    >
      <header className="decision-detail__header">
        <p className="mono decision-detail__id">{decision.id}</p>
        <h3 id="decision-detail-title">{decision.title}</h3>
        <p className="decision-detail__meta">
          <StatusBadge status={decision.status} />{" "}
          <time dateTime={decision.date}>{decision.date}</time>
        </p>
      </header>

      <section>
        <h4>Contexto</h4>
        <p>{decision.context}</p>
      </section>

      <section>
        <h4>Alternativas consideradas</h4>
        {decision.alternatives.length === 0 ? (
          <p className="muted">No se registraron alternativas rechazadas.</p>
        ) : (
          <ul>
            {decision.alternatives.map((alt) => (
              <li key={alt.name}>
                <strong>{alt.name}</strong> — {alt.rejectedBecause}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h4>Consecuencias</h4>
        {decision.consequences.length === 0 ? (
          <p className="muted">Sin consecuencias documentadas.</p>
        ) : (
          <ul>
            {decision.consequences.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h4>Requisitos y riesgos enlazados</h4>
        <ul>
          {decision.links.requirements.map((id) => (
            <li key={id} className="mono">
              {id}: {resolveLabel(requirements, id)}
            </li>
          ))}
          {decision.links.risks.map((id) => (
            <li key={id} className="mono">
              {id}: {resolveLabel(risks, id)}
            </li>
          ))}
          {decision.links.requirements.length === 0 &&
            decision.links.risks.length === 0 && (
              <li className="muted">Sin requisitos o riesgos enlazados.</li>
            )}
        </ul>
      </section>

      <section>
        <h4>Evidencia</h4>
        {decision.links.evidence.length === 0 ? (
          <p className="muted">Sin evidencia externa enlazada.</p>
        ) : (
          <ul>
            {decision.links.evidence.map((e) => (
              <li key={e.label}>
                <a href={e.url} target="_blank" rel="noopener noreferrer">
                  {e.label}
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="impact-heading">
        <h4 id="impact-heading">Trazar impacto</h4>
        <p className="muted">
          Decisiones de las que depende o a las que reemplaza:
        </p>
        <RelationChips
          ids={impact.upstream}
          decisionsById={decisionsById}
          onSelect={onSelect}
          emptyLabel="No depende de ninguna otra decisión."
        />
        <p className="muted">
          Decisiones que dependen de esta o que la reemplazaron:
        </p>
        <RelationChips
          ids={impact.downstream}
          decisionsById={decisionsById}
          onSelect={onSelect}
          emptyLabel="Ninguna otra decisión depende de esta todavía."
        />
        <p className="muted">Relacionadas directamente:</p>
        <RelationChips
          ids={impact.related}
          decisionsById={decisionsById}
          onSelect={onSelect}
          emptyLabel="Sin relaciones directas declaradas."
        />
      </section>

      <p>
        <a href={`/adr/${decision.id}/`}>
          Ver página permanente de esta decisión →
        </a>
      </p>
    </article>
  );
}

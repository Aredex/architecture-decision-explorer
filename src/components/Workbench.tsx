import { useMemo, useState } from "react";
import { buildGraph } from "../domain/graph";
import { filterByDateRange, filterByStatus } from "../domain/filter";
import { searchDecisions } from "../domain/search";
import { traceImpact } from "../domain/traceImpact";
import type {
  DecisionRecord,
  DecisionStatus,
  RegistryEntry,
} from "../domain/types";
import type { ScenarioId } from "../contracts/types";
import { useAnalysisRun } from "../worker/useAnalysisRun";
import { SearchFilterBar } from "./SearchFilterBar";
import { DecisionList } from "./DecisionList";
import { DecisionDetail } from "./DecisionDetail";
import { GraphOverview } from "./GraphOverview";
import { ScenarioPanel } from "./ScenarioPanel";
import { FindingsPanel } from "./FindingsPanel";

export interface WorkbenchProps {
  decisions: DecisionRecord[];
  requirements: RegistryEntry[];
  risks: RegistryEntry[];
  initialSelectedId?: string | null;
}

export function Workbench({
  decisions,
  requirements,
  risks,
  initialSelectedId,
}: WorkbenchProps) {
  const [query, setQuery] = useState("");
  const [activeStatuses, setActiveStatuses] = useState<Set<DecisionStatus>>(
    new Set(),
  );
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(
    initialSelectedId ?? null,
  );
  const [scenarioId, setScenarioId] = useState<ScenarioId>("happy-path");

  const graph = useMemo(
    () => buildGraph(decisions, requirements, risks),
    [decisions, requirements, risks],
  );

  const catalog = useMemo(
    () => ({ decisions, requirements, risks }),
    [decisions, requirements, risks],
  );
  const { state, run, cancel } = useAnalysisRun(catalog);

  const filteredDecisions = useMemo(() => {
    const searched = searchDecisions(decisions, query);
    const byStatus = filterByStatus(searched, activeStatuses);
    return filterByDateRange(byStatus, {
      from: dateFrom || undefined,
      to: dateTo || undefined,
    });
  }, [decisions, query, activeStatuses, dateFrom, dateTo]);

  const selectedDecision = selectedId
    ? (graph.byId.get(selectedId) ?? null)
    : null;
  const impact = useMemo(
    () => (selectedId ? traceImpact(graph, selectedId) : null),
    [graph, selectedId],
  );

  const toggleStatus = (status: DecisionStatus) => {
    setActiveStatuses((prev) => {
      const next = new Set(prev);
      if (next.has(status)) next.delete(status);
      else next.add(status);
      return next;
    });
  };

  return (
    <div className="workbench">
      <section className="workbench__column" aria-labelledby="entrada-heading">
        <h2 id="entrada-heading">Entrada y navegación</h2>

        <ScenarioPanel
          selected={scenarioId}
          onSelectScenario={setScenarioId}
          onRun={() => run(scenarioId)}
          onCancel={cancel}
          phase={state.phase}
          progress={state.progress}
        />

        <hr />

        <SearchFilterBar
          query={query}
          onQueryChange={setQuery}
          activeStatuses={activeStatuses}
          onToggleStatus={toggleStatus}
          dateFrom={dateFrom}
          dateTo={dateTo}
          onDateFromChange={setDateFrom}
          onDateToChange={setDateTo}
          resultCount={filteredDecisions.length}
        />

        <DecisionList
          decisions={filteredDecisions}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />

        <h3>Grafo de decisiones</h3>
        <GraphOverview
          graph={graph}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />
      </section>

      <section
        className="workbench__column"
        aria-labelledby="resultado-heading"
      >
        <h2 id="resultado-heading">Resultado y explicación</h2>

        {selectedDecision && impact ? (
          <DecisionDetail
            decision={selectedDecision}
            requirements={requirements}
            risks={risks}
            impact={impact}
            decisionsById={graph.byId}
            onSelect={setSelectedId}
          />
        ) : (
          <p className="empty-state" role="status">
            Elige una decisión de la lista o del grafo para ver su contexto,
            alternativas, consecuencias y evidencia.
          </p>
        )}

        <h3>Hallazgos del último escenario ejecutado</h3>
        <FindingsPanel output={state.output} />
      </section>
    </div>
  );
}

import type { ScenarioId } from "../contracts/types";
import {
  SCENARIO_DESCRIPTIONS,
  SCENARIO_IDS,
  SCENARIO_LABELS,
} from "../engine/scenarios";
import type { RunPhase } from "../worker/useAnalysisRun";

interface Props {
  selected: ScenarioId;
  onSelectScenario: (scenarioId: ScenarioId) => void;
  onRun: () => void;
  onCancel: () => void;
  phase: RunPhase;
  progress: { processed: number; total: number } | null;
}

export function ScenarioPanel({
  selected,
  onSelectScenario,
  onRun,
  onCancel,
  phase,
  progress,
}: Props) {
  const isProcessing = phase === "processing";

  return (
    <div className="scenario-panel">
      <div className="field">
        <label htmlFor="scenario-select">Escenario</label>
        <select
          id="scenario-select"
          value={selected}
          disabled={isProcessing}
          onChange={(event) =>
            onSelectScenario(event.target.value as ScenarioId)
          }
        >
          {SCENARIO_IDS.map((id) => (
            <option key={id} value={id}>
              {SCENARIO_LABELS[id]}
            </option>
          ))}
        </select>
      </div>
      <p className="scenario-panel__description">
        {SCENARIO_DESCRIPTIONS[selected]}
      </p>

      <div className="scenario-panel__actions">
        <button
          type="button"
          className="button button--primary"
          onClick={onRun}
          disabled={isProcessing}
        >
          {isProcessing ? "Procesando…" : "Ejecutar escenario"}
        </button>
        {isProcessing && (
          <button
            type="button"
            className="button button--ghost"
            onClick={onCancel}
          >
            Cancelar
          </button>
        )}
      </div>

      <p className="visually-hidden" role="status" aria-live="polite">
        {phase === "idle" && "Preparado para ejecutar."}
        {phase === "processing" &&
          `Procesando${progress ? `, paso ${progress.processed} de ${progress.total}` : ""}.`}
        {phase === "completed" && "Ejecución completada."}
        {phase === "cancelled" && "Ejecución cancelada."}
      </p>

      {isProcessing && progress && (
        <div className="progress-bar" aria-hidden="true">
          <div
            className="progress-bar__fill"
            style={{
              width: `${Math.round((progress.processed / progress.total) * 100)}%`,
            }}
          />
        </div>
      )}
    </div>
  );
}

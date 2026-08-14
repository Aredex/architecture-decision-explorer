/// <reference lib="webworker" />
import { buildScenarioInput } from "../engine/scenarios";
import { runScenario } from "../engine/runScenario";
import { RULES_VERSION } from "../engine/rulesVersion";
import type { WorkerRequest, WorkerResponse } from "./protocol";

declare const self: DedicatedWorkerGlobalScope;

const abortedRequests = new Set<string>();

// Chunked, artificial pacing for the "boundary" scenario only: the domain
// checks themselves (detectBrokenLinks/detectOrphanDecisions) are pure and
// fast even at 300+ decisions (see ADR-005), so there is nothing genuinely
// slow to interrupt. This loop exists purely so "procesando" and "Cancelar"
// are real, observable states in the UI instead of an instant no-op —
// documented here rather than pretended away.
const BOUNDARY_CHUNKS = 20;
const CHUNK_DELAY_MS = 12;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function handleRun(
  request: Extract<WorkerRequest, { type: "run" }>,
): Promise<void> {
  const { requestId, scenarioId, catalog } = request;
  const input = buildScenarioInput(scenarioId);

  if (scenarioId === "boundary") {
    for (let chunk = 1; chunk <= BOUNDARY_CHUNKS; chunk += 1) {
      if (abortedRequests.has(requestId)) {
        abortedRequests.delete(requestId);
        const cancelled: WorkerResponse = {
          type: "result",
          requestId,
          output: {
            schemaVersion: "1.0.0",
            runId: `run_${scenarioId}`,
            status: "cancelled",
            summary:
              "Ejecución cancelada por el visitante antes de completarse.",
            findings: [
              {
                ruleId: "RUN_CANCELLED",
                severity: "info",
                message:
                  "El visitante canceló la ejecución; no se emitieron hallazgos parciales.",
                suggestion: "Vuelve a ejecutar el escenario cuando quieras.",
              },
            ],
            evidence: { rulesVersion: RULES_VERSION, scenarioId },
          },
        };
        self.postMessage(cancelled);
        return;
      }
      await delay(CHUNK_DELAY_MS);
      const progress: WorkerResponse = {
        type: "progress",
        requestId,
        processed: chunk,
        total: BOUNDARY_CHUNKS,
      };
      self.postMessage(progress);
    }
  }

  abortedRequests.delete(requestId);
  const output = runScenario(input, catalog);
  const response: WorkerResponse = { type: "result", requestId, output };
  self.postMessage(response);
}

self.addEventListener("message", (event: MessageEvent<WorkerRequest>) => {
  const message = event.data;
  if (message.type === "cancel") {
    abortedRequests.add(message.requestId);
    return;
  }
  if (message.type === "run") {
    void handleRun(message);
  }
});

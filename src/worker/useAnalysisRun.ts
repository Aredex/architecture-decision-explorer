import { useCallback, useEffect, useRef, useState } from "react";
import type { ScenarioId, EngineOutput } from "../contracts/types";
import type { Catalog } from "../engine/catalog";
import type { WorkerRequest, WorkerResponse } from "./protocol";

export type RunPhase = "idle" | "processing" | "completed" | "cancelled";

export interface AnalysisRunState {
  phase: RunPhase;
  progress: { processed: number; total: number } | null;
  output: EngineOutput | null;
  scenarioId: ScenarioId | null;
}

let requestCounter = 0;

/** Talks to the analysis Web Worker so heavy processing never blocks the main thread. */
export function useAnalysisRun(catalog: Catalog) {
  const workerRef = useRef<Worker | null>(null);
  const activeRequestId = useRef<string | null>(null);
  const [state, setState] = useState<AnalysisRunState>({
    phase: "idle",
    progress: null,
    output: null,
    scenarioId: null,
  });

  useEffect(() => {
    const worker = new Worker(new URL("./analysisWorker.ts", import.meta.url), {
      type: "module",
    });
    worker.addEventListener(
      "message",
      (event: MessageEvent<WorkerResponse>) => {
        const message = event.data;
        if (message.requestId !== activeRequestId.current) return; // stale response, ignore
        if (message.type === "progress") {
          setState((prev) => ({
            ...prev,
            phase: "processing",
            progress: { processed: message.processed, total: message.total },
          }));
        }
        if (message.type === "result") {
          setState((prev) => ({
            ...prev,
            phase:
              message.output.status === "cancelled" ? "cancelled" : "completed",
            output: message.output,
          }));
        }
      },
    );
    workerRef.current = worker;
    return () => worker.terminate();
  }, []);

  const run = useCallback(
    (scenarioId: ScenarioId) => {
      const worker = workerRef.current;
      if (!worker) return;
      requestCounter += 1;
      const requestId = `req_${requestCounter}`;
      activeRequestId.current = requestId;
      setState({
        phase: "processing",
        progress: null,
        output: null,
        scenarioId,
      });
      const message: WorkerRequest = {
        type: "run",
        requestId,
        scenarioId,
        catalog,
      };
      worker.postMessage(message);
    },
    [catalog],
  );

  const cancel = useCallback(() => {
    const worker = workerRef.current;
    const requestId = activeRequestId.current;
    if (!worker || !requestId) return;
    const message: WorkerRequest = { type: "cancel", requestId };
    worker.postMessage(message);
  }, []);

  return { state, run, cancel };
}

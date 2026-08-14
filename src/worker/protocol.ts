import type { ScenarioId, EngineOutput } from "../contracts/types";
import type { Catalog } from "../engine/catalog";

export interface RunRequest {
  type: "run";
  requestId: string;
  scenarioId: ScenarioId;
  catalog: Catalog;
}

export interface CancelRequest {
  type: "cancel";
  requestId: string;
}

export type WorkerRequest = RunRequest | CancelRequest;

export interface ProgressResponse {
  type: "progress";
  requestId: string;
  processed: number;
  total: number;
}

export interface ResultResponse {
  type: "result";
  requestId: string;
  output: EngineOutput;
}

export type WorkerResponse = ProgressResponse | ResultResponse;

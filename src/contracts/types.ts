/**
 * Hand-written TypeScript types mirroring contracts/input.schema.json and
 * contracts/output.schema.json (schemaVersion "1.0.0"). Kept in sync with
 * the JSON schemas by src/contracts/validate.ts and cross-checked against
 * ajv-compiled versions of the same schemas in src/contracts/validate.test.ts
 * (ajv is a devDependency only — never bundled at runtime, see ADR-003).
 */

export const SCHEMA_VERSION = "1.0.0" as const;

export type ScenarioId =
  | "happy-path"
  | "invalid-input"
  | "boundary"
  | "adversarial"
  | "dependency-down";

export interface EngineInput {
  schemaVersion: "1.0.0";
  scenarioId: string;
  payload: Record<string, unknown>;
  options: {
    deterministic: boolean;
  };
}

export type RunStatus = "completed" | "partial" | "failed" | "cancelled";

export type FindingSeverity = "info" | "warning" | "error" | "critical";

export interface Finding {
  ruleId: string;
  severity: FindingSeverity;
  message: string;
  evidencePath?: string;
  suggestion?: string;
}

export interface EngineOutput {
  schemaVersion: "1.0.0";
  runId: string;
  status: RunStatus;
  summary: string;
  findings: Finding[];
  evidence: {
    rulesVersion: string;
    scenarioId: string;
  };
}

export type ErrorCode =
  | "INPUT_INVALID"
  | "LIMIT_EXCEEDED"
  | "RUN_CANCELLED"
  | "DEPENDENCY_UNAVAILABLE"
  | "INTERNAL_ERROR";

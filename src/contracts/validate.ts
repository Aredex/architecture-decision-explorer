import type { EngineInput, EngineOutput, Finding } from "./types";

export interface ValidationIssue {
  path: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  issues: ValidationIssue[];
}

const SCENARIO_ID_PATTERN = /^[a-z0-9-]+$/;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Manual validator for contracts/input.schema.json. Written by hand instead
 * of compiling the schema with ajv at runtime, so it never needs
 * `new Function()` / `unsafe-eval` in the CSP (see ADR-003).
 */
export function validateInput(candidate: unknown): ValidationResult {
  const issues: ValidationIssue[] = [];

  if (!isPlainObject(candidate)) {
    return {
      valid: false,
      issues: [{ path: "$", message: "input must be an object" }],
    };
  }

  const allowedKeys = new Set([
    "schemaVersion",
    "scenarioId",
    "payload",
    "options",
  ]);
  for (const key of Object.keys(candidate)) {
    if (!allowedKeys.has(key)) {
      issues.push({ path: `$.${key}`, message: "unexpected property" });
    }
  }

  if (candidate.schemaVersion !== "1.0.0") {
    issues.push({ path: "$.schemaVersion", message: 'must equal "1.0.0"' });
  }

  if (typeof candidate.scenarioId !== "string") {
    issues.push({ path: "$.scenarioId", message: "must be a string" });
  } else {
    if (candidate.scenarioId.length < 1 || candidate.scenarioId.length > 80) {
      issues.push({
        path: "$.scenarioId",
        message: "must be between 1 and 80 characters",
      });
    }
    if (!SCENARIO_ID_PATTERN.test(candidate.scenarioId)) {
      issues.push({ path: "$.scenarioId", message: "must match ^[a-z0-9-]+$" });
    }
  }

  if (!isPlainObject(candidate.payload)) {
    issues.push({ path: "$.payload", message: "must be an object" });
  } else if (Object.keys(candidate.payload).length > 200) {
    issues.push({
      path: "$.payload",
      message: "must have at most 200 properties",
    });
  }

  if (!isPlainObject(candidate.options)) {
    issues.push({ path: "$.options", message: "must be an object" });
  } else {
    const allowedOptionKeys = new Set(["deterministic"]);
    for (const key of Object.keys(candidate.options)) {
      if (!allowedOptionKeys.has(key)) {
        issues.push({
          path: `$.options.${key}`,
          message: "unexpected property",
        });
      }
    }
    if (typeof candidate.options.deterministic !== "boolean") {
      issues.push({
        path: "$.options.deterministic",
        message: "must be a boolean",
      });
    }
  }

  return { valid: issues.length === 0, issues };
}

export function isEngineInput(candidate: unknown): candidate is EngineInput {
  return validateInput(candidate).valid;
}

const RUN_STATUSES = new Set(["completed", "partial", "failed", "cancelled"]);
const FINDING_SEVERITIES = new Set(["info", "warning", "error", "critical"]);

function validateFinding(
  candidate: unknown,
  index: number,
  issues: ValidationIssue[],
): void {
  const path = `$.findings[${index}]`;
  if (!isPlainObject(candidate)) {
    issues.push({ path, message: "must be an object" });
    return;
  }
  const allowed = new Set([
    "ruleId",
    "severity",
    "message",
    "evidencePath",
    "suggestion",
  ]);
  for (const key of Object.keys(candidate)) {
    if (!allowed.has(key))
      issues.push({ path: `${path}.${key}`, message: "unexpected property" });
  }
  if (typeof candidate.ruleId !== "string") {
    issues.push({ path: `${path}.ruleId`, message: "must be a string" });
  }
  if (
    typeof candidate.severity !== "string" ||
    !FINDING_SEVERITIES.has(candidate.severity)
  ) {
    issues.push({
      path: `${path}.severity`,
      message: "must be one of info|warning|error|critical",
    });
  }
  if (
    typeof candidate.message !== "string" ||
    candidate.message.length > 1000
  ) {
    issues.push({
      path: `${path}.message`,
      message: "must be a string up to 1000 chars",
    });
  }
  if (candidate.evidencePath !== undefined) {
    if (
      typeof candidate.evidencePath !== "string" ||
      candidate.evidencePath.length > 500
    ) {
      issues.push({
        path: `${path}.evidencePath`,
        message: "must be a string up to 500 chars",
      });
    }
  }
  if (candidate.suggestion !== undefined) {
    if (
      typeof candidate.suggestion !== "string" ||
      candidate.suggestion.length > 2000
    ) {
      issues.push({
        path: `${path}.suggestion`,
        message: "must be a string up to 2000 chars",
      });
    }
  }
}

/** Manual validator for contracts/output.schema.json (see ADR-003). */
export function validateOutput(candidate: unknown): ValidationResult {
  const issues: ValidationIssue[] = [];

  if (!isPlainObject(candidate)) {
    return {
      valid: false,
      issues: [{ path: "$", message: "output must be an object" }],
    };
  }

  const allowedKeys = new Set([
    "schemaVersion",
    "runId",
    "status",
    "summary",
    "findings",
    "evidence",
  ]);
  for (const key of Object.keys(candidate)) {
    if (!allowedKeys.has(key))
      issues.push({ path: `$.${key}`, message: "unexpected property" });
  }

  if (candidate.schemaVersion !== "1.0.0") {
    issues.push({ path: "$.schemaVersion", message: 'must equal "1.0.0"' });
  }

  if (
    typeof candidate.runId !== "string" ||
    candidate.runId.length < 1 ||
    candidate.runId.length > 100
  ) {
    issues.push({
      path: "$.runId",
      message: "must be a string between 1 and 100 chars",
    });
  }

  if (
    typeof candidate.status !== "string" ||
    !RUN_STATUSES.has(candidate.status)
  ) {
    issues.push({
      path: "$.status",
      message: "must be one of completed|partial|failed|cancelled",
    });
  }

  if (
    typeof candidate.summary !== "string" ||
    candidate.summary.length < 1 ||
    candidate.summary.length > 500
  ) {
    issues.push({
      path: "$.summary",
      message: "must be a string between 1 and 500 chars",
    });
  }

  if (!Array.isArray(candidate.findings)) {
    issues.push({ path: "$.findings", message: "must be an array" });
  } else {
    if (candidate.findings.length > 1000) {
      issues.push({
        path: "$.findings",
        message: "must have at most 1000 items",
      });
    }
    candidate.findings.forEach((finding, index) =>
      validateFinding(finding, index, issues),
    );
  }

  if (!isPlainObject(candidate.evidence)) {
    issues.push({ path: "$.evidence", message: "must be an object" });
  } else {
    const allowed = new Set(["rulesVersion", "scenarioId"]);
    for (const key of Object.keys(candidate.evidence)) {
      if (!allowed.has(key))
        issues.push({
          path: `$.evidence.${key}`,
          message: "unexpected property",
        });
    }
    if (typeof candidate.evidence.rulesVersion !== "string") {
      issues.push({
        path: "$.evidence.rulesVersion",
        message: "must be a string",
      });
    }
    if (typeof candidate.evidence.scenarioId !== "string") {
      issues.push({
        path: "$.evidence.scenarioId",
        message: "must be a string",
      });
    }
  }

  return { valid: issues.length === 0, issues };
}

export function isEngineOutput(candidate: unknown): candidate is EngineOutput {
  return validateOutput(candidate).valid;
}

export function assertFindingShape(finding: Finding): Finding {
  return finding;
}

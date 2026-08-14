import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import Ajv2020 from "ajv/dist/2020.js";
import { describe, expect, it } from "vitest";
import { validateInput, validateOutput } from "./validate";

// Cross-checks the hand-written validator (used at runtime, see ADR-003)
// against the real contracts/*.schema.json compiled with ajv. ajv only ever
// runs here, inside Vitest/Node — never shipped to the browser or Worker.

const here = path.dirname(fileURLToPath(import.meta.url));
const contractsDir = path.resolve(here, "../../contracts");

const inputSchema = JSON.parse(
  readFileSync(path.join(contractsDir, "input.schema.json"), "utf-8"),
);
const outputSchema = JSON.parse(
  readFileSync(path.join(contractsDir, "output.schema.json"), "utf-8"),
);

const ajv = new Ajv2020({ allErrors: true, strict: true });
const ajvValidateInput = ajv.compile(inputSchema);
const ajvValidateOutput = ajv.compile(outputSchema);

const validInputSamples: unknown[] = [
  {
    schemaVersion: "1.0.0",
    scenarioId: "happy-path",
    payload: {},
    options: { deterministic: true },
  },
  {
    schemaVersion: "1.0.0",
    scenarioId: "boundary",
    payload: { decisions: [{ id: "x" }] },
    options: { deterministic: false },
  },
];

const invalidInputSamples: unknown[] = [
  {
    schemaVersion: "2.0.0",
    scenarioId: "happy-path",
    payload: {},
    options: { deterministic: true },
  },
  {
    schemaVersion: "1.0.0",
    scenarioId: "Not Valid!!",
    payload: {},
    options: { deterministic: true },
  },
  {
    schemaVersion: "1.0.0",
    scenarioId: "happy-path",
    payload: {},
    options: { deterministic: "yes" },
  },
  {
    schemaVersion: "1.0.0",
    scenarioId: "happy-path",
    payload: [],
    options: { deterministic: true },
  },
  {
    schemaVersion: "1.0.0",
    scenarioId: "happy-path",
    payload: {},
    options: { deterministic: true },
    extra: 1,
  },
  null,
  "not an object",
];

const validOutputSamples: unknown[] = [
  {
    schemaVersion: "1.0.0",
    runId: "run_happy-path",
    status: "completed",
    summary: "ok",
    findings: [],
    evidence: { rulesVersion: "1.0.0", scenarioId: "happy-path" },
  },
  {
    schemaVersion: "1.0.0",
    runId: "run_x",
    status: "partial",
    summary: "ok",
    findings: [{ ruleId: "BROKEN_LINK", severity: "error", message: "m" }],
    evidence: { rulesVersion: "1.0.0", scenarioId: "x" },
  },
];

const invalidOutputSamples: unknown[] = [
  {
    schemaVersion: "1.0.0",
    runId: "",
    status: "completed",
    summary: "ok",
    findings: [],
    evidence: { rulesVersion: "1.0.0", scenarioId: "x" },
  },
  {
    schemaVersion: "1.0.0",
    runId: "run_x",
    status: "unknown-status",
    summary: "ok",
    findings: [],
    evidence: { rulesVersion: "1.0.0", scenarioId: "x" },
  },
  {
    schemaVersion: "1.0.0",
    runId: "run_x",
    status: "completed",
    summary: "ok",
    findings: [{ ruleId: "X" }], // missing severity/message
    evidence: { rulesVersion: "1.0.0", scenarioId: "x" },
  },
];

describe("validateInput matches ajv(contracts/input.schema.json)", () => {
  it.each(validInputSamples)("accepts a valid sample (%#)", (sample) => {
    expect(validateInput(sample).valid).toBe(true);
    expect(ajvValidateInput(sample)).toBe(true);
  });

  it.each(invalidInputSamples)("rejects an invalid sample (%#)", (sample) => {
    expect(validateInput(sample).valid).toBe(false);
    expect(ajvValidateInput(sample)).toBe(false);
  });
});

describe("validateOutput matches ajv(contracts/output.schema.json)", () => {
  it.each(validOutputSamples)("accepts a valid sample (%#)", (sample) => {
    expect(validateOutput(sample).valid).toBe(true);
    expect(ajvValidateOutput(sample)).toBe(true);
  });

  it.each(invalidOutputSamples)("rejects an invalid sample (%#)", (sample) => {
    expect(validateOutput(sample).valid).toBe(false);
    expect(ajvValidateOutput(sample)).toBe(false);
  });
});

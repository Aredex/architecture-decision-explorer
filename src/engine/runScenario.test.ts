import { describe, expect, it } from "vitest";
import { MAX_FINDINGS, runScenario } from "./runScenario";
import { buildScenarioInput } from "./scenarios";
import {
  generateDenseBrokenDecisions,
  generateSyntheticDecisions,
} from "./synthetic";
import { validateOutput } from "../contracts/validate";
import { fixtureCatalog } from "../testUtils/fixtureCatalog";
import type { Catalog } from "./catalog";

describe("runScenario — happy-path", () => {
  const output = runScenario(buildScenarioInput("happy-path"), fixtureCatalog);

  it("always produces contract-valid output", () => {
    expect(validateOutput(output).valid).toBe(true);
  });

  it("is deterministic: same input + catalog -> identical output", () => {
    const again = runScenario(buildScenarioInput("happy-path"), fixtureCatalog);
    expect(again).toEqual(output);
  });

  it("surfaces the deliberately broken link and the orphan decision baked into the fixtures", () => {
    expect(output.findings.some((f) => f.ruleId === "BROKEN_LINK")).toBe(true);
    expect(output.findings.some((f) => f.ruleId === "ORPHAN_DECISION")).toBe(
      true,
    );
  });

  it("does not report any critical finding for the happy path", () => {
    expect(output.findings.some((f) => f.severity === "critical")).toBe(false);
  });

  it("status is partial because of the error-level findings, not failed", () => {
    expect(output.status).toBe("partial");
  });
});

describe("runScenario — invalid-input", () => {
  const output = runScenario(
    buildScenarioInput("invalid-input"),
    fixtureCatalog,
  );

  it("rejects with status failed and typed INPUT_INVALID findings", () => {
    expect(output.status).toBe("failed");
    expect(output.findings.length).toBeGreaterThanOrEqual(2);
    expect(output.findings.every((f) => f.ruleId === "INPUT_INVALID")).toBe(
      true,
    );
  });

  it("each finding points at a concrete schema path", () => {
    for (const finding of output.findings) {
      expect(finding.evidencePath).toMatch(/^\$\./);
    }
  });

  it("processes zero decisions when input validation fails", () => {
    expect(output.summary).toMatch(/no se procesó ninguna decisión/i);
  });
});

describe("runScenario — dependency-down", () => {
  const output = runScenario(
    buildScenarioInput("dependency-down"),
    fixtureCatalog,
  );

  it("returns DEPENDENCY_UNAVAILABLE and suggests the deterministic mode", () => {
    expect(output.status).toBe("failed");
    expect(output.findings).toHaveLength(1);
    expect(output.findings[0].ruleId).toBe("DEPENDENCY_UNAVAILABLE");
    expect(output.findings[0].suggestion).toMatch(/deterministic/i);
  });
});

describe("runScenario — adversarial", () => {
  const output = runScenario(buildScenarioInput("adversarial"), fixtureCatalog);

  it("neutralizes hostile markup instead of ignoring or crashing", () => {
    expect(output.status).not.toBe("failed");
    const neutralized = output.findings.filter(
      (f) => f.ruleId === "ADVERSARIAL_CONTENT_NEUTRALIZED",
    );
    expect(neutralized.length).toBeGreaterThan(0);
    for (const finding of neutralized) {
      expect(finding.severity).toBe("info");
    }
  });

  it("never echoes raw script tags without the neutralization note", () => {
    // Sanity check: the finding message documents that the content is inert,
    // it never claims to have "executed" or "run" the payload.
    const neutralized = output.findings.find(
      (f) => f.ruleId === "ADVERSARIAL_CONTENT_NEUTRALIZED",
    );
    expect(neutralized?.message).toMatch(/nunca se ejecuta/);
  });
});

describe("runScenario — boundary", () => {
  it("stays within contract limits with a large synthetic payload", () => {
    const output = runScenario(buildScenarioInput("boundary"), fixtureCatalog);
    expect(validateOutput(output).valid).toBe(true);
    expect(output.status).toBe("partial"); // 40 synthetic + 1 fixture-catalog broken relation
    expect(
      output.findings.filter((f) => f.ruleId === "BROKEN_RELATION"),
    ).toHaveLength(41);
  });

  it("rejects a run that would exceed MAX_DECISIONS_PER_RUN", () => {
    const tooMany = generateSyntheticDecisions(500, 0);
    const input = buildScenarioInput("boundary");
    input.payload.decisions = tooMany;
    const output = runScenario(input, fixtureCatalog);
    expect(output.status).toBe("failed");
    expect(output.findings[0].ruleId).toBe("LIMIT_EXCEEDED");
  });

  it("truncates to MAX_FINDINGS and says so in the summary when exceeded", () => {
    // 260 decisions x 4 independent broken references each = 1040 findings,
    // over the cap, while staying under MAX_DECISIONS_PER_RUN (400).
    const denseCatalog: Catalog = {
      decisions: generateDenseBrokenDecisions(260),
      requirements: [],
      risks: [],
    };
    const input = buildScenarioInput("happy-path");
    const output = runScenario(input, denseCatalog);
    expect(output.findings).toHaveLength(MAX_FINDINGS);
    expect(output.summary).toMatch(/truncó a 1000 de 1040/);
  });
});

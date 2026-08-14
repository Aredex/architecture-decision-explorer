import { describe, expect, it } from "vitest";
import { buildGraph } from "./graph";
import { detectBrokenLinks, detectOrphanDecisions } from "./linkCheck";
import { decisions, requirements, risks } from "../testUtils/fixtureCatalog";

describe("detectBrokenLinks", () => {
  const graph = buildGraph(decisions, requirements, risks);
  const findings = detectBrokenLinks(graph);

  it("flags a relation pointing to a non-existent decision", () => {
    const found = findings.find(
      (f) =>
        f.ruleId === "BROKEN_RELATION" &&
        f.evidencePath === "adr-broken.relations.dependsOn",
    );
    expect(found).toBeDefined();
    expect(found?.severity).toBe("error");
  });

  it("flags a requirement link that is not in the registry", () => {
    const found = findings.find(
      (f) => f.ruleId === "BROKEN_LINK" && f.message.includes("REQ-999"),
    );
    expect(found).toBeDefined();
  });

  it("flags a malformed evidence URL", () => {
    const found = findings.find((f) => f.ruleId === "INVALID_EVIDENCE_URL");
    expect(found).toBeDefined();
    expect(found?.severity).toBe("warning");
  });

  it("does not flag valid, resolvable links", () => {
    const cleanGraph = buildGraph(
      decisions.filter((d) => d.id !== "adr-broken"),
      requirements,
      risks,
    );
    const cleanFindings = detectBrokenLinks(cleanGraph);
    expect(cleanFindings).toEqual([]);
  });
});

describe("detectOrphanDecisions", () => {
  it("flags a decision with no ADR-to-ADR edges in either direction", () => {
    const graph = buildGraph(decisions, requirements, risks);
    const findings = detectOrphanDecisions(graph);
    expect(findings).toHaveLength(1);
    expect(findings[0].evidencePath).toBe("adr-c.relations");
    expect(findings[0].ruleId).toBe("ORPHAN_DECISION");
  });

  it("does not flag decisions that have at least one relation", () => {
    const graph = buildGraph(decisions, requirements, risks);
    const findings = detectOrphanDecisions(graph);
    expect(findings.some((f) => f.evidencePath?.startsWith("adr-a"))).toBe(
      false,
    );
  });
});

import type { DecisionRecord } from "../domain/types";

/**
 * Deterministically generates N synthetic decisions for the `boundary`
 * scenario: enough volume to give the Web Worker a visible amount of work
 * (so the "procesando" / cancel UI state is real, not simulated), and a
 * known number of deliberately broken relations so the finding count is
 * predictable and assertable in tests.
 */
export function generateSyntheticDecisions(
  count: number,
  brokenRelationCount: number,
): DecisionRecord[] {
  const decisions: DecisionRecord[] = [];
  for (let i = 0; i < count; i += 1) {
    const id = `synthetic-${String(i).padStart(4, "0")}`;
    const hasBrokenRelation = i < brokenRelationCount;
    decisions.push({
      id,
      title: `Decisión sintética ${i} (fixture de límite)`,
      status: "proposed",
      date: "2026-08-01",
      context:
        "Generada para el escenario boundary; no representa una decisión real del portafolio.",
      alternatives: [],
      consequences: [],
      links: { requirements: [], risks: [], evidence: [] },
      relations: {
        supersedes: [],
        relatesTo: [],
        dependsOn: hasBrokenRelation ? [`synthetic-missing-${i}`] : [],
      },
    });
  }
  return decisions;
}

/**
 * Each generated decision carries four independent broken references
 * (requirement, risk, evidence URL, ADR relation), so a small decision
 * count can still exercise the MAX_FINDINGS truncation path without
 * tripping MAX_DECISIONS_PER_RUN. Used only in tests.
 */
export function generateDenseBrokenDecisions(count: number): DecisionRecord[] {
  const decisions: DecisionRecord[] = [];
  for (let i = 0; i < count; i += 1) {
    const id = `dense-${String(i).padStart(4, "0")}`;
    decisions.push({
      id,
      title: `Decisión densa ${i} (fixture de truncado)`,
      status: "proposed",
      date: "2026-08-01",
      context: "Generada para probar el truncado de hallazgos.",
      alternatives: [],
      consequences: [],
      links: {
        requirements: [`MISSING-REQ-${i}`],
        risks: [`MISSING-RISK-${i}`],
        evidence: [{ label: "evidencia", url: "not-a-url" }],
      },
      relations: { supersedes: [], relatesTo: [], dependsOn: [`missing-${i}`] },
    });
  }
  return decisions;
}

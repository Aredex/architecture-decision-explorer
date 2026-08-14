import type {
  DecisionEdge,
  DecisionGraph,
  DecisionRecord,
  RegistryEntry,
} from "./types";

export function buildGraph(
  decisions: DecisionRecord[],
  requirements: RegistryEntry[],
  risks: RegistryEntry[],
): DecisionGraph {
  const byId = new Map<string, DecisionRecord>();
  for (const decision of decisions) {
    byId.set(decision.id, decision);
  }

  const edges: DecisionEdge[] = [];
  for (const decision of decisions) {
    for (const to of decision.relations.supersedes) {
      edges.push({ type: "supersedes", from: decision.id, to });
    }
    for (const to of decision.relations.relatesTo) {
      edges.push({ type: "relatesTo", from: decision.id, to });
    }
    for (const to of decision.relations.dependsOn) {
      edges.push({ type: "dependsOn", from: decision.id, to });
    }
  }

  return {
    decisions,
    byId,
    edges,
    requirementIds: new Set(requirements.map((r) => r.id)),
    riskIds: new Set(risks.map((r) => r.id)),
  };
}

/** Direct neighbors of a decision, one hop, keyed by edge type and direction. */
export function neighborsOf(graph: DecisionGraph, id: string) {
  const outgoing = graph.edges.filter((e) => e.from === id);
  const incoming = graph.edges.filter((e) => e.to === id);
  return { outgoing, incoming };
}

/** True when a decision id has no ADR-to-ADR edge in either direction. */
export function isIsolated(graph: DecisionGraph, id: string): boolean {
  return !graph.edges.some((e) => e.from === id || e.to === id);
}

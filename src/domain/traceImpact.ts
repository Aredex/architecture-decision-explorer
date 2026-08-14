import type { DecisionGraph, ImpactTrace } from "./types";

const MAX_TRAVERSAL_NODES = 500;

function transitiveClosure(
  startId: string,
  next: (currentId: string) => string[],
): string[] {
  const visited = new Set<string>([startId]);
  const queue: string[] = [startId];
  const result: string[] = [];

  while (queue.length > 0 && visited.size < MAX_TRAVERSAL_NODES) {
    const current = queue.shift() as string;
    for (const neighbor of next(current)) {
      if (visited.has(neighbor)) continue;
      visited.add(neighbor);
      result.push(neighbor);
      queue.push(neighbor);
    }
  }

  return result;
}

/**
 * Traces the impact of one decision through the graph.
 * - upstream: what this decision depends on / supersedes (its foundations), transitively.
 * - downstream: what depends on this decision / what superseded it (what it affects), transitively.
 * - related: direct relatesTo peers, one hop, either direction.
 */
export function traceImpact(
  graph: DecisionGraph,
  decisionId: string,
): ImpactTrace {
  if (!graph.byId.has(decisionId)) {
    return { decisionId, upstream: [], downstream: [], related: [] };
  }

  const upstream = transitiveClosure(decisionId, (id) =>
    graph.edges
      .filter(
        (e) =>
          e.from === id && (e.type === "dependsOn" || e.type === "supersedes"),
      )
      .map((e) => e.to),
  );

  const downstream = transitiveClosure(decisionId, (id) =>
    graph.edges
      .filter(
        (e) =>
          e.to === id && (e.type === "dependsOn" || e.type === "supersedes"),
      )
      .map((e) => e.from),
  );

  const related = graph.edges
    .filter(
      (e) =>
        e.type === "relatesTo" &&
        (e.from === decisionId || e.to === decisionId),
    )
    .map((e) => (e.from === decisionId ? e.to : e.from))
    .filter((id, index, all) => all.indexOf(id) === index);

  return { decisionId, upstream, downstream, related };
}

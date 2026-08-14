import type { DecisionRecord } from "./types";

/** Simple, predictable substring search across the fields a visitor is likely to remember. */
export function searchDecisions(
  decisions: DecisionRecord[],
  query: string,
): DecisionRecord[] {
  const normalized = query.trim().toLowerCase();
  if (normalized.length === 0) return decisions;

  return decisions.filter((decision) => {
    const haystack = [
      decision.id,
      decision.title,
      decision.context,
      ...decision.consequences,
      ...decision.alternatives.map(
        (alt) => `${alt.name} ${alt.rejectedBecause}`,
      ),
    ]
      .join(" \n ")
      .toLowerCase();
    return haystack.includes(normalized);
  });
}

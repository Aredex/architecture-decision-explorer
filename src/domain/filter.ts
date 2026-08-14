import type { DecisionRecord, DecisionStatus } from "./types";

export function filterByStatus(
  decisions: DecisionRecord[],
  statuses: ReadonlySet<DecisionStatus> | DecisionStatus[],
): DecisionRecord[] {
  const set = statuses instanceof Set ? statuses : new Set(statuses);
  if (set.size === 0) return decisions;
  return decisions.filter((decision) => set.has(decision.status));
}

export interface DateRange {
  from?: string;
  to?: string;
}

export function filterByDateRange(
  decisions: DecisionRecord[],
  range: DateRange,
): DecisionRecord[] {
  if (!range.from && !range.to) return decisions;
  const from = range.from ? Date.parse(range.from) : Number.NEGATIVE_INFINITY;
  const to = range.to ? Date.parse(range.to) : Number.POSITIVE_INFINITY;
  return decisions.filter((decision) => {
    const time = Date.parse(decision.date);
    if (Number.isNaN(time)) return false;
    return time >= from && time <= to;
  });
}

import type { CollectionEntry } from "astro:content";
import type { DecisionRecord, RegistryEntry } from "./types";

function toIsoDate(value: Date): string {
  return value.toISOString().slice(0, 10);
}

/** Normalizes an `adrs` content-collection entry into the domain's DecisionRecord. */
export function adaptAdrEntry(entry: CollectionEntry<"adrs">): DecisionRecord {
  const data = entry.data;
  return {
    id: data.id,
    title: data.title,
    status: data.status,
    date: toIsoDate(data.date),
    context: data.context,
    alternatives: data.alternatives,
    consequences: data.consequences,
    links: data.links,
    relations: data.relations,
  };
}

export function adaptRegistryEntry(
  entry: CollectionEntry<"requirements"> | CollectionEntry<"risks">,
): RegistryEntry {
  return { id: entry.data.id, label: entry.data.label };
}

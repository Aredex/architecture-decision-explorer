import type { DecisionRecord, RegistryEntry } from "../domain/types";
import type { Catalog } from "../engine/catalog";

export const requirements: RegistryEntry[] = [
  { id: "REQ-001", label: "Publicar por SSH" },
  { id: "REQ-002", label: "Servir estático sin backend propio" },
];

export const risks: RegistryEntry[] = [
  { id: "RISK-001", label: "Push HTTPS rechazado" },
];

function decision(
  overrides: Partial<DecisionRecord> & { id: string },
): DecisionRecord {
  return {
    title: overrides.title ?? `Decisión ${overrides.id}`,
    status: overrides.status ?? "accepted",
    date: overrides.date ?? "2026-01-01",
    context: overrides.context ?? "Contexto de prueba.",
    alternatives: overrides.alternatives ?? [],
    consequences: overrides.consequences ?? [],
    links: overrides.links ?? { requirements: [], risks: [], evidence: [] },
    relations: overrides.relations ?? {
      supersedes: [],
      relatesTo: [],
      dependsOn: [],
    },
    ...overrides,
  };
}

export const decisions: DecisionRecord[] = [
  decision({
    id: "adr-a",
    title: "Usar SSH para git",
    status: "accepted",
    date: "2026-08-01",
    links: { requirements: ["REQ-001"], risks: ["RISK-001"], evidence: [] },
    relations: { supersedes: [], relatesTo: ["adr-b"], dependsOn: [] },
  }),
  decision({
    id: "adr-b",
    title: "Validador manual en vez de ajv en runtime",
    status: "accepted",
    date: "2026-08-02",
    links: { requirements: ["REQ-002"], risks: [], evidence: [] },
    relations: { supersedes: [], relatesTo: ["adr-a"], dependsOn: ["adr-a"] },
  }),
  decision({
    id: "adr-c",
    title: "Decisión huérfana de prueba",
    status: "proposed",
    date: "2026-08-03",
  }),
  decision({
    id: "adr-d",
    title: "Decisión con dependencia transitiva de dos saltos",
    status: "accepted",
    date: "2026-08-04",
    relations: { supersedes: [], relatesTo: [], dependsOn: ["adr-b"] },
  }),
  decision({
    id: "adr-broken",
    title: "Decisión con enlaces rotos a propósito",
    status: "superseded",
    date: "2026-07-01",
    links: {
      requirements: ["REQ-999"],
      risks: [],
      evidence: [{ label: "mal formada", url: "not-a-url" }],
    },
    relations: {
      supersedes: [],
      relatesTo: [],
      dependsOn: ["adr-does-not-exist"],
    },
  }),
];

export const fixtureCatalog: Catalog = { decisions, requirements, risks };

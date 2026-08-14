export type DecisionStatus =
  "proposed" | "accepted" | "rejected" | "deprecated" | "superseded";

export interface Alternative {
  name: string;
  rejectedBecause: string;
}

export interface EvidenceLink {
  label: string;
  url: string;
}

export interface DecisionLinks {
  requirements: string[];
  risks: string[];
  evidence: EvidenceLink[];
}

export interface DecisionRelations {
  supersedes: string[];
  relatesTo: string[];
  dependsOn: string[];
}

/** Normalized ADR, independent from Astro's content-collection entry shape. */
export interface DecisionRecord {
  id: string;
  title: string;
  status: DecisionStatus;
  /** ISO 8601 date string (yyyy-mm-dd), always serializable to the client island. */
  date: string;
  context: string;
  alternatives: Alternative[];
  consequences: string[];
  links: DecisionLinks;
  relations: DecisionRelations;
}

export interface RegistryEntry {
  id: string;
  label: string;
}

export type EdgeType = "supersedes" | "relatesTo" | "dependsOn";

export interface DecisionEdge {
  type: EdgeType;
  from: string;
  to: string;
}

export interface DecisionGraph {
  decisions: DecisionRecord[];
  byId: Map<string, DecisionRecord>;
  /** Edges as declared in front-matter; `to` may point to a non-existent id (broken link). */
  edges: DecisionEdge[];
  requirementIds: Set<string>;
  riskIds: Set<string>;
}

export interface ImpactTrace {
  decisionId: string;
  /** Decisions this one relies on or supersedes, transitively (its foundations). */
  upstream: string[];
  /** Decisions that rely on this one, or that superseded/replace it, transitively. */
  downstream: string[];
  /** Direct relatesTo peers, in either direction (not transitively expanded). */
  related: string[];
}

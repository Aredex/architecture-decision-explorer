import type { DecisionRecord, DecisionStatus } from "../domain/types";
import type { Finding } from "../contracts/types";

const STATUSES: DecisionStatus[] = [
  "proposed",
  "accepted",
  "rejected",
  "deprecated",
  "superseded",
];

const MAX_TITLE_LENGTH = 140;
const MAX_CONTEXT_LENGTH = 4000;
const MAX_TEXT_ITEM_LENGTH = 500;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Loosely validates a decision object supplied through `payload.decisions`
 * (used by the boundary/adversarial fixture scenarios to extend the bundled
 * catalog at run time without editing the Markdown fixtures). Returns either
 * a normalized DecisionRecord or a typed Finding explaining why it was
 * rejected — invalid entries never enter the graph silently.
 */
export function parsePayloadDecision(
  candidate: unknown,
  index: number,
): { decision: DecisionRecord } | { finding: Finding } {
  const path = `payload.decisions[${index}]`;

  if (!isPlainObject(candidate)) {
    return {
      finding: {
        ruleId: "INPUT_INVALID",
        severity: "error",
        message: `${path} debe ser un objeto.`,
        evidencePath: path,
      },
    };
  }

  const id = candidate.id;
  const title = candidate.title;
  if (typeof id !== "string" || id.length === 0) {
    return {
      finding: {
        ruleId: "INPUT_INVALID",
        severity: "error",
        message: `${path}.id es obligatorio y debe ser texto.`,
        evidencePath: `${path}.id`,
      },
    };
  }
  if (
    typeof title !== "string" ||
    title.length === 0 ||
    title.length > MAX_TITLE_LENGTH
  ) {
    return {
      finding: {
        ruleId: "LIMIT_EXCEEDED",
        severity: "error",
        message: `${path}.title debe tener entre 1 y ${MAX_TITLE_LENGTH} caracteres.`,
        evidencePath: `${path}.title`,
        suggestion: "Acorta el título de la decisión.",
      },
    };
  }

  const status: DecisionStatus = STATUSES.includes(
    candidate.status as DecisionStatus,
  )
    ? (candidate.status as DecisionStatus)
    : "proposed";

  const context =
    typeof candidate.context === "string" ? candidate.context : "";
  if (context.length > MAX_CONTEXT_LENGTH) {
    return {
      finding: {
        ruleId: "LIMIT_EXCEEDED",
        severity: "error",
        message: `${path}.context supera ${MAX_CONTEXT_LENGTH} caracteres.`,
        evidencePath: `${path}.context`,
        suggestion: "Reduce el tamaño del contexto.",
      },
    };
  }

  const consequences = Array.isArray(candidate.consequences)
    ? candidate.consequences
        .filter((item): item is string => typeof item === "string")
        .map((item) => item.slice(0, MAX_TEXT_ITEM_LENGTH))
    : [];

  const alternatives = Array.isArray(candidate.alternatives)
    ? candidate.alternatives.filter(isPlainObject).map((item) => ({
        name:
          typeof item.name === "string"
            ? item.name.slice(0, MAX_TEXT_ITEM_LENGTH)
            : "",
        rejectedBecause:
          typeof item.rejectedBecause === "string"
            ? item.rejectedBecause.slice(0, MAX_TEXT_ITEM_LENGTH)
            : "",
      }))
    : [];

  const rawLinks = isPlainObject(candidate.links) ? candidate.links : {};
  const rawRelations = isPlainObject(candidate.relations)
    ? candidate.relations
    : {};

  const decision: DecisionRecord = {
    id,
    title,
    status,
    date:
      typeof candidate.date === "string" && candidate.date.length > 0
        ? candidate.date
        : "2026-01-01",
    context,
    alternatives,
    consequences,
    links: {
      requirements: Array.isArray(rawLinks.requirements)
        ? rawLinks.requirements.filter(
            (v): v is string => typeof v === "string",
          )
        : [],
      risks: Array.isArray(rawLinks.risks)
        ? rawLinks.risks.filter((v): v is string => typeof v === "string")
        : [],
      evidence: Array.isArray(rawLinks.evidence)
        ? rawLinks.evidence.filter(isPlainObject).map((e) => ({
            label: typeof e.label === "string" ? e.label : "evidencia",
            url: typeof e.url === "string" ? e.url : "",
          }))
        : [],
    },
    relations: {
      supersedes: Array.isArray(rawRelations.supersedes)
        ? rawRelations.supersedes.filter(
            (v): v is string => typeof v === "string",
          )
        : [],
      relatesTo: Array.isArray(rawRelations.relatesTo)
        ? rawRelations.relatesTo.filter(
            (v): v is string => typeof v === "string",
          )
        : [],
      dependsOn: Array.isArray(rawRelations.dependsOn)
        ? rawRelations.dependsOn.filter(
            (v): v is string => typeof v === "string",
          )
        : [],
    },
  };

  return { decision };
}

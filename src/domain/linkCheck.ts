import { isIsolated } from "./graph";
import type { DecisionGraph } from "./types";
import type { Finding as ContractFinding } from "../contracts/types";

type FindingOut = ContractFinding;

const EVIDENCE_URL_PATTERN = /^(https?:\/\/[^\s]+|\/[^\s]*)$/i;

function isValidEvidenceUrl(url: string): boolean {
  return EVIDENCE_URL_PATTERN.test(url.trim());
}

/**
 * Detects three kinds of broken references, so "detectar enlaces rotos" is a
 * real, testable check instead of a decorative label:
 *  - an ADR relation (supersedes/relatesTo/dependsOn) pointing to an id that
 *    doesn't exist in the loaded decision set;
 *  - a requirement/risk link pointing to an id absent from the registries;
 *  - an evidence link whose URL is not well-formed.
 */
export function detectBrokenLinks(graph: DecisionGraph): FindingOut[] {
  const findings: FindingOut[] = [];

  for (const edge of graph.edges) {
    if (!graph.byId.has(edge.to)) {
      findings.push({
        ruleId: "BROKEN_RELATION",
        severity: "error",
        message: `${edge.from} declara ${edge.type} -> ${edge.to}, pero ${edge.to} no existe en el conjunto de decisiones cargado.`,
        evidencePath: `${edge.from}.relations.${edge.type}`,
        suggestion: `Corrige el id en el front-matter de ${edge.from} o crea la decisión ${edge.to}.`,
      });
    }
  }

  for (const decision of graph.decisions) {
    for (const requirementId of decision.links.requirements) {
      if (!graph.requirementIds.has(requirementId)) {
        findings.push({
          ruleId: "BROKEN_LINK",
          severity: "error",
          message: `${decision.id} enlaza el requisito ${requirementId}, que no existe en el registro de requisitos.`,
          evidencePath: `${decision.id}.links.requirements`,
          suggestion: `Añade ${requirementId} al registro o corrige el id en ${decision.id}.`,
        });
      }
    }
    for (const riskId of decision.links.risks) {
      if (!graph.riskIds.has(riskId)) {
        findings.push({
          ruleId: "BROKEN_LINK",
          severity: "error",
          message: `${decision.id} enlaza el riesgo ${riskId}, que no existe en el registro de riesgos.`,
          evidencePath: `${decision.id}.links.risks`,
          suggestion: `Añade ${riskId} al registro o corrige el id en ${decision.id}.`,
        });
      }
    }
    for (const evidence of decision.links.evidence) {
      if (!isValidEvidenceUrl(evidence.url)) {
        findings.push({
          ruleId: "INVALID_EVIDENCE_URL",
          severity: "warning",
          message: `${decision.id} enlaza evidencia "${evidence.label}" con una URL con formato inválido: "${evidence.url}".`,
          evidencePath: `${decision.id}.links.evidence`,
          suggestion:
            "Usa una URL absoluta http(s) o una ruta relativa que empiece por /.",
        });
      }
    }
  }

  return findings;
}

/** A decision with zero ADR-to-ADR edges, in either direction, is orphaned. */
export function detectOrphanDecisions(graph: DecisionGraph): FindingOut[] {
  return graph.decisions
    .filter((decision) => isIsolated(graph, decision.id))
    .map((decision) => ({
      ruleId: "ORPHAN_DECISION",
      severity: "warning" as ContractFinding["severity"],
      message: `${decision.id} ("${decision.title}") no tiene relaciones (supersedes/relatesTo/dependsOn) hacia ni desde ninguna otra decisión.`,
      evidencePath: `${decision.id}.relations`,
      suggestion:
        "Relaciona esta decisión con otra existente o documenta explícitamente por qué es independiente.",
    }));
}

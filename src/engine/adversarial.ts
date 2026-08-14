import type { DecisionRecord } from "../domain/types";
import type { Finding } from "../contracts/types";

const HOSTILE_PATTERNS = [/<script/i, /javascript:/i, /on[a-z]+\s*=/i];

function containsHostileMarkup(text: string): boolean {
  return HOSTILE_PATTERNS.some((pattern) => pattern.test(text));
}

/**
 * Scans decision text fields for markup that would be dangerous if ever
 * rendered with innerHTML. The engine never executes or injects this
 * content (React renders it as an escaped text node, see ADR-006); this
 * rule exists purely to surface the fact explicitly as an audit trail,
 * satisfying the "adversarial" fixture from 10-estrategia-pruebas.md.
 */
export function detectAdversarialContent(decision: DecisionRecord): Finding[] {
  const fields: Array<[string, string]> = [
    ["title", decision.title],
    ["context", decision.context],
    ...decision.consequences.map((c, i): [string, string] => [
      `consequences[${i}]`,
      c,
    ]),
    ...decision.links.evidence.map((e, i): [string, string] => [
      `links.evidence[${i}].url`,
      e.url,
    ]),
  ];

  const findings: Finding[] = [];
  for (const [field, value] of fields) {
    if (containsHostileMarkup(value)) {
      findings.push({
        ruleId: "ADVERSARIAL_CONTENT_NEUTRALIZED",
        severity: "info",
        message: `${decision.id}.${field} contiene marcado potencialmente hostil; se muestra como texto literal, nunca se ejecuta ni se inserta con innerHTML.`,
        evidencePath: `${decision.id}.${field}`,
        suggestion:
          "Ninguna acción requerida: el contenido queda neutralizado por diseño.",
      });
    }
  }
  return findings;
}

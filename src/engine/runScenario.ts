import { buildGraph } from "../domain/graph";
import { detectBrokenLinks, detectOrphanDecisions } from "../domain/linkCheck";
import type { DecisionRecord } from "../domain/types";
import { validateInput } from "../contracts/validate";
import type {
  EngineInput,
  EngineOutput,
  Finding,
  RunStatus,
} from "../contracts/types";
import type { Catalog } from "./catalog";
import { detectAdversarialContent } from "./adversarial";
import { parsePayloadDecision } from "./payloadDecisions";
import { RULES_VERSION } from "./rulesVersion";

export const MAX_DECISIONS_PER_RUN = 400;
export const MAX_FINDINGS = 1000;

function mergeDecisions(
  base: DecisionRecord[],
  extra: DecisionRecord[],
): DecisionRecord[] {
  const byId = new Map<string, DecisionRecord>();
  for (const decision of base) byId.set(decision.id, decision);
  for (const decision of extra) byId.set(decision.id, decision); // payload overrides catalog
  return [...byId.values()];
}

function statusFor(findings: Finding[]): RunStatus {
  if (findings.some((f) => f.severity === "critical")) return "failed";
  if (findings.some((f) => f.severity === "error")) return "partial";
  return "completed";
}

function summaryFor(
  status: RunStatus,
  findings: Finding[],
  decisionCount: number,
): string {
  if (
    status === "failed" &&
    findings.length === 1 &&
    findings[0].ruleId === "DEPENDENCY_UNAVAILABLE"
  ) {
    return findings[0].message;
  }
  if (
    status === "failed" &&
    findings.every((f) => f.ruleId === "INPUT_INVALID")
  ) {
    return `La entrada no cumple el contrato (${findings.length} ${findings.length === 1 ? "problema" : "problemas"}). No se procesó ninguna decisión.`;
  }
  const errors = findings.filter(
    (f) => f.severity === "error" || f.severity === "critical",
  ).length;
  const warnings = findings.filter((f) => f.severity === "warning").length;
  if (findings.length === 0) {
    return `Ejecución determinista completada sobre ${decisionCount} decisiones sin hallazgos.`;
  }
  return `Ejecución determinista completada sobre ${decisionCount} decisiones: ${errors} error(es), ${warnings} advertencia(s).`;
}

/**
 * Pure, synchronous, deterministic run of the envelope described in
 * 07-contratos-interfaces.md. Same input + same catalog always produce the
 * same output (including runId), which is what "modo determinista" means
 * for this project — no timestamps, no randomness, no network.
 */
export function runScenario(
  input: EngineInput,
  catalog: Catalog,
): EngineOutput {
  const runId = `run_${input.scenarioId}`;
  const inputValidation = validateInput(input);

  if (!inputValidation.valid) {
    const findings: Finding[] = inputValidation.issues.map((issue) => ({
      ruleId: "INPUT_INVALID",
      severity: "error",
      message: `${issue.path}: ${issue.message}`,
      evidencePath: issue.path,
      suggestion:
        "Corrige el campo señalado y conserva el resto de la edición.",
    }));
    return {
      schemaVersion: "1.0.0",
      runId,
      status: "failed",
      summary: summaryFor("failed", findings, 0),
      findings,
      evidence: { rulesVersion: RULES_VERSION, scenarioId: input.scenarioId },
    };
  }

  if (!input.options.deterministic) {
    const findings: Finding[] = [
      {
        ruleId: "DEPENDENCY_UNAVAILABLE",
        severity: "error",
        message:
          "El adaptador real no está disponible en esta demo (kill switch activo, ver ADR-012). Usa el modo determinista.",
        evidencePath: "options.deterministic",
        suggestion: "Vuelve a ejecutar con options.deterministic = true.",
      },
    ];
    return {
      schemaVersion: "1.0.0",
      runId,
      status: "failed",
      summary: summaryFor("failed", findings, 0),
      findings,
      evidence: { rulesVersion: RULES_VERSION, scenarioId: input.scenarioId },
    };
  }

  const payloadDecisionsRaw = Array.isArray(
    (input.payload as { decisions?: unknown }).decisions,
  )
    ? (input.payload as { decisions: unknown[] }).decisions
    : [];

  const extraDecisions: DecisionRecord[] = [];
  const parseFindings: Finding[] = [];
  payloadDecisionsRaw.forEach((raw, index) => {
    const result = parsePayloadDecision(raw, index);
    if ("decision" in result) extraDecisions.push(result.decision);
    else parseFindings.push(result.finding);
  });

  const totalDecisionCount = catalog.decisions.length + extraDecisions.length;
  if (totalDecisionCount > MAX_DECISIONS_PER_RUN) {
    const findings: Finding[] = [
      {
        ruleId: "LIMIT_EXCEEDED",
        severity: "error",
        message: `La ejecución incluiría ${totalDecisionCount} decisiones; el máximo por ejecución es ${MAX_DECISIONS_PER_RUN}.`,
        evidencePath: "payload.decisions",
        suggestion: "Reduce el número de decisiones en el payload.",
      },
    ];
    return {
      schemaVersion: "1.0.0",
      runId,
      status: "failed",
      summary: summaryFor("failed", findings, 0),
      findings,
      evidence: { rulesVersion: RULES_VERSION, scenarioId: input.scenarioId },
    };
  }

  const decisions = mergeDecisions(catalog.decisions, extraDecisions);
  const graph = buildGraph(decisions, catalog.requirements, catalog.risks);

  const adversarialFindings = decisions.flatMap((d) =>
    detectAdversarialContent(d),
  );

  let findings: Finding[] = [
    ...parseFindings,
    ...detectBrokenLinks(graph),
    ...detectOrphanDecisions(graph),
    ...adversarialFindings,
  ];

  let summarySuffix = "";
  if (findings.length > MAX_FINDINGS) {
    const total = findings.length;
    findings = findings.slice(0, MAX_FINDINGS);
    summarySuffix = ` Se truncó a ${MAX_FINDINGS} de ${total} hallazgos totales.`;
  }

  const status = statusFor(findings);
  return {
    schemaVersion: "1.0.0",
    runId,
    status,
    summary: summaryFor(status, findings, decisions.length) + summarySuffix,
    findings,
    evidence: { rulesVersion: RULES_VERSION, scenarioId: input.scenarioId },
  };
}

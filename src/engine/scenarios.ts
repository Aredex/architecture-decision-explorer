import type { ScenarioId } from "../contracts/types";
import { generateSyntheticDecisions } from "./synthetic";

export const SCENARIO_IDS: ScenarioId[] = [
  "happy-path",
  "invalid-input",
  "boundary",
  "adversarial",
  "dependency-down",
];

export const SCENARIO_LABELS: Record<ScenarioId, string> = {
  "happy-path": "Camino feliz (catálogo completo)",
  "invalid-input": "Entrada inválida (varios campos)",
  boundary: "Límite (300 decisiones sintéticas)",
  adversarial: "Adversarial (contenido hostil)",
  "dependency-down": "Adaptador no disponible",
};

export const SCENARIO_DESCRIPTIONS: Record<ScenarioId, string> = {
  "happy-path":
    "Ejecuta el motor sobre los ADR reales del repositorio. Ya incluye una decisión superseded con un enlace roto (ADR-010) y una decisión huérfana (ADR-011), para que veas la detección funcionando sin datos inventados en caliente.",
  "invalid-input":
    "Envía un envoltorio de entrada que no cumple contracts/input.schema.json (scenarioId con caracteres inválidos y options.deterministic con el tipo incorrecto). El motor debe rechazarlo con errores tipados y paths concretos, sin procesar nada.",
  boundary:
    "Añade 300 decisiones sintéticas al catálogo (40 con una relación rota a propósito) para ejercitar el límite de decisiones por ejecución y dar tiempo real de procesamiento en el Web Worker, con opción de cancelar.",
  adversarial:
    "Añade decisiones con marcado potencialmente hostil (<script>, javascript:) en título, contexto y evidencia. El motor debe señalarlo como neutralizado, sin ejecutarlo ni insertarlo con innerHTML.",
  "dependency-down":
    "Pide el modo no determinista (adaptador real). Como no existe ningún adaptador activo en v1 (ADR-012), el motor responde con DEPENDENCY_UNAVAILABLE y sugiere el modo determinista.",
};

interface ScenarioPayload {
  input: {
    schemaVersion: "1.0.0";
    scenarioId: string;
    payload: Record<string, unknown>;
    options: { deterministic: boolean };
  };
}

export function buildScenarioInput(
  scenarioId: ScenarioId,
): ScenarioPayload["input"] {
  switch (scenarioId) {
    case "happy-path":
      return {
        schemaVersion: "1.0.0",
        scenarioId: "happy-path",
        payload: {},
        options: { deterministic: true },
      };
    case "invalid-input":
      return {
        schemaVersion: "1.0.0",
        // Deliberately invalid: uppercase + spaces break the ^[a-z0-9-]+$ pattern.
        scenarioId: "Invalid Scenario!!",
        payload: {},
        // Deliberately invalid: must be boolean.
        options: { deterministic: "yes" as unknown as boolean },
      };
    case "boundary":
      return {
        schemaVersion: "1.0.0",
        scenarioId: "boundary",
        payload: { decisions: generateSyntheticDecisions(300, 40) },
        options: { deterministic: true },
      };
    case "adversarial":
      return {
        schemaVersion: "1.0.0",
        scenarioId: "adversarial",
        payload: {
          decisions: [
            {
              id: "adversarial-001",
              title: "<script>alert(1)</script> Decisión con marcado hostil",
              status: "proposed",
              date: "2026-08-01",
              context:
                "Contiene onerror=alert(1) dentro del texto para probar la neutralización.",
              consequences: ["javascript:alert(document.cookie)"],
              alternatives: [],
              links: {
                requirements: [],
                risks: [],
                evidence: [
                  { label: "evidencia hostil", url: "javascript:alert(1)" },
                ],
              },
              relations: { supersedes: [], relatesTo: [], dependsOn: [] },
            },
          ],
        },
        options: { deterministic: true },
      };
    case "dependency-down":
      return {
        schemaVersion: "1.0.0",
        scenarioId: "dependency-down",
        payload: {},
        options: { deterministic: false },
      };
    default: {
      const exhaustive: never = scenarioId;
      throw new Error(`Unknown scenario: ${String(exhaustive)}`);
    }
  }
}

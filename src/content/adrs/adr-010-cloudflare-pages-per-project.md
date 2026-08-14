---
id: adr-010
title: "(Histórico) Desplegar cada proyecto como Cloudflare Pages independiente"
status: superseded
date: 2026-07-01
context: >
  Decisión original tomada al inicio del portafolio: cada proyecto se
  desplegaría como su propio Cloudflare Pages project, con `wrangler pages
  project create <slug>` y `wrangler pages deploy dist`. Funcionó para los
  primeros dieciocho proyectos.
alternatives:
  - name: "Un único Pages project con rutas por proyecto"
    rejectedBecause: "Mezclaría el historial de despliegue y los dominios de proyectos que deben poder iterar de forma independiente."
consequences:
  - "Cada proyecto obtiene un dominio `<slug>.pages.dev` propio de forma automática."
  - "La cuenta acumula un proyecto Pages por cada demo publicada, sin límite de re-uso entre proyectos."
links:
  requirements: ["REQ-099"]
  risks: ["RISK-003"]
  evidence:
    - label: "Documentación de límites (enlace roto a propósito para la demo)"
      url: "not-a-valid-url"
relations:
  supersedes: []
  relatesTo: []
  dependsOn: []
---

## Contexto ampliado

Esta ficha se conserva deliberadamente con dos inconsistencias para que la
detección de calidad del propio explorador tenga algo real que encontrar:

1. `links.requirements` referencia `REQ-099`, que no existe en el registro
   de requisitos (`src/content/registry/requirements.json`). El validador de
   enlaces debe marcarlo como **enlace roto**.
2. `links.evidence[0].url` no es una URL válida. El validador de evidencia
   debe marcarlo como **evidencia malformada**.

## Decisión

Superseded por ADR-001 y ADR-009 el 2026-08-14, cuando la cuenta alcanzó el
límite de veinte proyectos Pages. Esta ficha permanece en el repositorio
como registro histórico y como fixture adversarial del propio explorador.

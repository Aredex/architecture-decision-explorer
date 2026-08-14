---
id: adr-004
title: "Astro con React islands en vez de una SPA React pura"
status: accepted
date: 2026-08-14
context: >
  El resto del portafolio usa Vite + React puro como plantilla por defecto,
  porque la mayoría de proyectos son "workbench" de una sola pantalla donde
  casi todo el DOM es interactivo. Architecture Decision Explorer es distinto:
  la mayor parte del contenido (ADRs individuales, "cómo funciona", caso de
  estudio) es texto navegable que no necesita hidratación, y solo el
  buscador/filtro/trazador de impacto es realmente interactivo.
alternatives:
  - name: "Vite + React puro (plantilla por defecto del portafolio)"
    rejectedBecause: "Hidrataría toda la página como una sola SPA aunque el 80% del contenido es texto estático navegable, inflando el bundle inicial sin necesidad."
  - name: "HTML estático a mano sin ningún framework de UI"
    rejectedBecause: "El buscador/filtro/trazador de impacto necesita estado de interacción real; reimplementarlo sin un framework habría costado más que aislarlo en una isla."
consequences:
  - "Las páginas de cada ADR (`/adr/[id]`) se generan como HTML estático en build time desde la colección de contenido."
  - "Solo el componente `Workbench` (buscar, filtrar, trazar impacto, exportar) se hidrata con `client:load`; el resto de la página no envía JavaScript de React."
  - "El bundle inicial de JavaScript se mantiene bajo el presupuesto de 180 KB gzip porque no se hidrata contenido que no lo necesita."
links:
  requirements: ["REQ-005"]
  risks: ["RISK-007"]
  evidence:
    - label: "Astro — Islands architecture"
      url: "https://docs.astro.build/en/concepts/islands/"
relations:
  supersedes: []
  relatesTo: ["adr-005"]
  dependsOn: []
---

## Contexto ampliado

`16-plan-maestro.md` señala explícitamente que este es el único proyecto del
portafolio con este patrón: "modo estático (Astro, no SPA React pura)". La
razón de negocio es que la promesa central del producto —navegar el grafo de
ADRs y encontrar la decisión relevante— es sobre todo lectura y navegación,
no un formulario largo de entrada como en otros proyectos del portafolio.

## Decisión

`pnpm create astro@latest` con la integración `@astrojs/react`. Astro
renderiza el shell, el listado y el detalle de cada ADR como HTML estático;
React hidrata únicamente `<Workbench client:load />`.

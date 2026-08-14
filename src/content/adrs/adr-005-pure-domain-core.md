---
id: adr-005
title: "Núcleo de dominio como funciones puras, separado de React"
status: accepted
date: 2026-08-14
context: >
  Las reglas de negocio (buscar, filtrar por estado/fecha, trazar impacto,
  detectar enlaces rotos y decisiones huérfanas) deben poder probarse sin
  montar un componente y deben poder ejecutarse tanto en el hilo principal
  como en un Web Worker sin duplicar lógica.
alternatives:
  - name: "Poner las reglas dentro de hooks de React (useSearch, useFilter...)"
    rejectedBecause: "Acoplaría el dominio al ciclo de vida de React y obligaría a montar componentes para testear reglas puras."
  - name: "Un store global (Redux/Zustand) con la lógica dentro de los reducers"
    rejectedBecause: "Añade una dependencia y una capa de indirección que este alcance (buscar/filtrar/trazar sobre ~10-20 nodos) no necesita."
consequences:
  - "`src/domain/*.ts` exporta funciones puras: `searchDecisions`, `filterByStatus`, `filterByDateRange`, `traceImpact`, `detectBrokenLinks`, `detectOrphanDecisions`."
  - "El componente `Workbench` y el Web Worker llaman a las mismas funciones; no hay una segunda implementación en el worker."
  - "Los tests unitarios cubren el dominio sin renderizar React ni el DOM."
links:
  requirements: []
  risks: []
  evidence: []
relations:
  supersedes: []
  relatesTo: []
  dependsOn: ["adr-004"]
---

## Contexto ampliado

Esta decisión reproduce el ADR-002 documentado en `05-arquitectura-tecnica.md`
del propio paquete de especificación: "las reglas del dominio serán funciones
puras con entradas/salidas tipadas. React orquesta interacción; no contiene
decisiones del dominio."

## Decisión

React (`Workbench.tsx` y componentes hijos) solo orquesta estado de UI y
llama a `src/domain` y `src/engine/runScenario`. Ninguna regla de negocio
vive dentro de un componente `.tsx`.

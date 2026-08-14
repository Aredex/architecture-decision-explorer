---
id: adr-003
title: "Escribir el validador de contrato a mano en vez de compilar ajv en runtime"
status: accepted
date: 2026-08-14
context: >
  El motor de dominio valida la entrada contra `contracts/input.schema.json`
  antes de ejecutar cualquier escenario. `ajv.compile()` genera el validador
  llamando a `new Function(...)` en tiempo de ejecución, lo que requiere
  `unsafe-eval` en la Content-Security-Policy del navegador (y del Worker de
  Cloudflare, si lo hubiera). Este proyecto quiere una CSP estricta sin
  `unsafe-eval` (ADR-006).
alternatives:
  - name: "Compilar ajv en el navegador en tiempo de ejecución"
    rejectedBecause: "ajv.compile() usa new Function(), incompatible con script-src sin unsafe-eval."
  - name: "Precompilar ajv a un módulo estático con ajv/dist/standalone"
    rejectedBecause: "Añade un paso de build adicional y una dependencia de runtime solo para cinco campos de entrada; el validador manual es más simple de auditar."
consequences:
  - "`src/contracts/validate.ts` valida `input.schema.json` y `output.schema.json` con funciones TypeScript planas, sin generar código en runtime."
  - "ajv se mantiene solo como devDependency: los tests de contrato comprueban que el validador manual no diverge del schema JSON."
  - "La CSP de producción puede omitir `unsafe-eval` en `script-src`."
links:
  requirements: ["REQ-003"]
  risks: ["RISK-002"]
  evidence:
    - label: "Ajv — Compile to standalone code"
      url: "https://ajv.js.org/standalone.html"
    - label: "MDN — Content-Security-Policy: script-src"
      url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy/script-src"
relations:
  supersedes: []
  relatesTo: ["adr-006"]
  dependsOn: []
---

## Contexto ampliado

Un proyecto hermano del portafolio detectó este problema en producción: la
CSP estricta bloqueaba silenciosamente la validación porque `ajv.compile()`
depende de `unsafe-eval`. La corrección aplicada allí, y adoptada aquí desde
el inicio, es no usar ajv en el navegador: el propio schema es corto (cinco
campos de nivel superior) y un validador manual es a la vez más legible y
compatible con la CSP.

## Decisión

`validateInput` y `validateOutput` en `src/contracts/validate.ts` son
funciones TypeScript que replican las reglas de `contracts/*.schema.json`
sin `eval` ni `new Function`. Los tests de contrato usan ajv únicamente en
Node, en tiempo de test, para confirmar que ambas validaciones coinciden.

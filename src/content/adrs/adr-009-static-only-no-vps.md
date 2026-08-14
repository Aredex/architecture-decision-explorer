---
id: adr-009
title: "Sitio 100% estático sin VPS; todo el cómputo corre en el navegador"
status: accepted
date: 2026-08-14
context: >
  El portafolio completo se compromete a "0-5€/mes" de coste agregado y a no
  mantener procesos encendidos. Un backend propio para este proyecto —aunque
  fuera pequeño— implicaría un proceso que vigilar, actualizar y pagar
  indefinidamente por un caso de uso que no lo necesita: analizar Markdown
  local no requiere estado del lado servidor.
alternatives:
  - name: "VPS con un proceso Node siempre encendido"
    rejectedBecause: "Coste y mantenimiento recurrente por una carga de trabajo que cabe entera en el navegador."
  - name: "Contenedor permanente en un PaaS (Render, Fly.io...)"
    rejectedBecause: "Mismo problema que el VPS: procesos encendidos con coste y actualizaciones que gestionar fuera del presupuesto del portafolio."
consequences:
  - "Toda la lógica de dominio, el análisis del grafo y la validación corren en TypeScript dentro del navegador o en un Web Worker."
  - "El único 'servidor' es un Cloudflare Worker que sirve assets estáticos (ADR-001); no ejecuta lógica de negocio."
  - "No existen credenciales de base de datos ni variables de entorno secretas que proteger en producción."
links:
  requirements: ["REQ-002"]
  risks: []
  evidence: []
relations:
  supersedes: ["adr-010"]
  relatesTo: ["adr-001", "adr-007"]
  dependsOn: []
---

## Contexto ampliado

Esta decisión reproduce el ADR-001 documentado en `05-arquitectura-tecnica.md`
del paquete de especificación de este mismo proyecto: "Cloudflare Pages;
GitHub Pages como salida alternativa... Consecuencia: menor carga operativa;
algunas capacidades reales se demuestran mediante fixtures."

## Decisión

No se crea ningún servicio con estado propio. El "adaptador real" opcional
mencionado en el modelo de arquitectura permanece deshabilitado por defecto
(ADR-012) y no forma parte de la demo pública.

---
id: adr-012
title: "Adaptador real opcional, desactivado por defecto (kill switch)"
status: accepted
date: 2026-08-14
context: >
  `05-arquitectura-tecnica.md` reserva un componente `adapter` para
  "integración externa opcional y sustituible". El playbook del portafolio
  prohíbe crear o usar API keys reales de terceros en esta fase: cualquier
  adaptador real debe quedar desactivado por defecto.
alternatives:
  - name: "Implementar un adaptador real contra un proveedor externo"
    rejectedBecause: "El playbook del portafolio prohíbe explícitamente crear o usar credenciales reales de terceros en esta fase de implementación."
  - name: "No dejar ningún punto de extensión y cerrar la posibilidad"
    rejectedBecause: "07-contratos-interfaces.md ya modela DEPENDENCY_UNAVAILABLE como error tipado; conviene que el motor sepa responder a esa rama aunque el adaptador no exista todavía."
consequences:
  - "El escenario `dependency-down` del motor simula un adaptador real no disponible y responde con el código tipado `DEPENDENCY_UNAVAILABLE`, sugiriendo el modo determinista."
  - "No hay ninguna variable `PUBLIC_*` con secretos; un adaptador real, si se añadiera, leería credenciales solo desde el Worker de despliegue, nunca desde el bundle del navegador."
  - "El modo determinista con fixtures es el único que se demuestra en producción."
links:
  requirements: ["REQ-009"]
  risks: []
  evidence: []
relations:
  supersedes: []
  relatesTo: ["adr-009"]
  dependsOn: []
---

## Contexto ampliado

Esta decisión documenta por qué el escenario adversarial `dependency-down`
existe en la suite de pruebas sin que exista un adaptador real detrás: sirve
para probar que el sistema falla de forma tipada y recuperable (ofreciendo
el modo determinista) en vez de fallar en silencio.

## Decisión

`options.deterministic: false` en la entrada del motor siempre resuelve en
`DEPENDENCY_UNAVAILABLE`, nunca en un intento real de red, porque no existe
ningún adaptador activo en v1.

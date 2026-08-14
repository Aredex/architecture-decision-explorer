---
id: adr-008
title: "Playwright E2E como sustituto de las cinco pruebas observadas"
status: accepted
date: 2026-08-14
context: >
  El plan de lanzamiento del portafolio pide validar el recorrido principal
  con cinco pruebas observadas de usuarios reales antes de promover a
  producción. No hay usuarios humanos disponibles en este entorno autónomo
  para ejecutar esa validación.
alternatives:
  - name: "Publicar sin ninguna validación de recorrido"
    rejectedBecause: "Dejaría sin verificar precisamente el objetivo de producto (tiempo a primera acción, finalización del escenario) que el PRD define como métrica de éxito."
  - name: "Simular usuarios y reportar 'pruebas observadas' inventadas"
    rejectedBecause: "Sería una afirmación no medida; 08-seguridad-privacidad.md y 12-plan-lanzamiento.md exigen no publicar métricas no obtenidas."
consequences:
  - "Un test E2E de Playwright recorre el camino feliz de 30/90s: abrir demo, buscar, filtrar, abrir una decisión, trazar impacto y exportar evidencia."
  - "Dos casos límite/adversariales adicionales (payload inválido, enlace roto) se cubren como E2E, no solo como unit test."
  - "El caso de estudio documenta explícitamente que esto es un sustituto automático, no que cinco personas probaron la demo."
links:
  requirements: ["REQ-007"]
  risks: []
  evidence: []
relations:
  supersedes: []
  relatesTo: []
  dependsOn: []
---

## Contexto ampliado

El playbook compartido del portafolio es explícito sobre este punto: "no hay
usuarios humanos disponibles para probar la demo. En su lugar, escribe un
test E2E (Playwright) que recorra el camino feliz... y documéntalo como
sustituto automático de esa validación humana en el caso de estudio (sé
honesto: no inventes 'usuarios probaron esto')."

## Decisión

`e2e/happy-path.spec.ts` y `e2e/adversarial-and-errors.spec.ts` se ejecutan
en CI contra el preview de Astro, con Chromium, en `127.0.0.1:20100`.

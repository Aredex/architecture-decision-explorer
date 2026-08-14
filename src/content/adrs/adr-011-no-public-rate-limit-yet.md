---
id: adr-011
title: "Sin rate limiting propio: no hay endpoint público que proteger"
status: proposed
date: 2026-08-14
context: >
  08-seguridad-privacidad.md exige "rate limit y kill switch para cualquier
  función pública". Este proyecto no expone ningún endpoint HTTP propio: el
  Worker de despliegue solo sirve assets estáticos (ADR-001) y todo el
  cómputo ocurre en el navegador del visitante.
alternatives:
  - name: "Añadir un rate limiter en el Worker igualmente, por si acaso"
    rejectedBecause: "Protegería una superficie que no existe hoy; añadiría complejidad sin un endpoint real que defender."
consequences:
  - "No se implementa rate limiting en v1 porque no hay una función pública que limitar."
  - "Si en el futuro se añade un adaptador real (ADR-012) con un endpoint propio, ese endpoint sí deberá incorporar rate limit y body limit antes de activarse."
links:
  requirements: ["REQ-009"]
  risks: ["RISK-006"]
  evidence: []
relations:
  supersedes: []
  relatesTo: []
  dependsOn: []
---

## Contexto ampliado

Esta ficha se deja intencionalmente sin relaciones hacia otras decisiones:
es un ejemplo de **decisión huérfana** dentro del grafo (ningún ADR la
referencia y ella no referencia a ningún otro ADR), para que el detector de
huérfanos del propio explorador tenga un caso real que señalar sin necesidad
de datos inventados en tiempo de ejecución.

## Decisión

Revisar esta decisión en cuanto exista un endpoint público real que
proteger; hasta entonces permanece en estado `proposed` y sin dependencias
declaradas hacia el resto del grafo.

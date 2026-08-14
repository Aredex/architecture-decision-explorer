---
id: adr-001
title: "Desplegar como Cloudflare Worker con assets estáticos, no Cloudflare Pages"
status: accepted
date: 2026-08-14
context: >
  El portafolio despliega cada proyecto como un sitio estático independiente en
  Cloudflare. Los primeros dieciocho proyectos ya usan Cloudflare Pages y la
  cuenta alcanzó el límite de veinte proyectos Pages (error `[code: 8000027]`
  al intentar crear uno más). El visitante final debe seguir viendo un sitio
  estático servido desde el borde, sin percibir diferencia.
alternatives:
  - name: "Seguir usando Cloudflare Pages"
    rejectedBecause: "La cuenta ya está en el límite de 20 proyectos Pages; crear uno nuevo falla en `wrangler pages project create`."
  - name: "Migrar a un VPS con Nginx"
    rejectedBecause: "Introduce mantenimiento continuo y coste recurrente que el portafolio quiere evitar (ADR-009)."
consequences:
  - "El mismo `wrangler deploy` sirve el build de Astro (`./dist`) desde `env.ASSETS.fetch`, sin backend adicional."
  - "La cuota de Workers usada es independiente de la de Pages, con mucho margen disponible."
  - "El nombre público pasa a ser `<slug>.<subdominio>.workers.dev` en vez de `<slug>.pages.dev` hasta que se asocie el dominio propio."
links:
  requirements: ["REQ-002", "REQ-004"]
  risks: ["RISK-003"]
  evidence:
    - label: "Cloudflare Workers — Limits"
      url: "https://developers.cloudflare.com/workers/platform/limits/"
    - label: "Cloudflare Pages — Limits"
      url: "https://developers.cloudflare.com/pages/platform/limits/"
relations:
  supersedes: ["adr-010"]
  relatesTo: ["adr-009"]
  dependsOn: []
---

## Contexto ampliado

`wrangler pages project create` devuelve un error de cuota (`8000027`) cuando
la cuenta ya tiene veinte proyectos Pages activos. En vez de introducir una
plataforma nueva, el proyecto usa un Worker mínimo con un binding `[assets]`
que sirve el directorio de build de Astro (`./dist`) y delega en
`env.ASSETS.fetch(request)` para cualquier ruta que no sea lógica de
servidor propia. Como este proyecto no necesita endpoints propios, el
`fetch` del Worker es un stub trivial.

## Decisión

Usar `wrangler deploy` (Workers) con `[assets] directory = "./dist"` en vez de
`wrangler pages deploy`. El `compatibility_date` y el binding quedan
documentados en `wrangler.toml`.

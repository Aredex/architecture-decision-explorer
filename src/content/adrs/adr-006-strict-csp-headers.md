---
id: adr-006
title: "CSP estricta sin unsafe-eval ni unsafe-inline en script-src"
status: accepted
date: 2026-08-14
context: >
  El sitio no tiene backend propio ni recoge credenciales, pero sí procesa
  Markdown y payloads de escenario en el navegador. Una CSP laxa (con
  `unsafe-inline`/`unsafe-eval`) reduciría el coste de un XSS a casi cero;
  una CSP estricta obliga a que cualquier script sea propio y estático.
alternatives:
  - name: "CSP por defecto de Cloudflare (sin cabecera propia)"
    rejectedBecause: "No aplica ninguna restricción real; deja abierta la carga de script de cualquier origen."
  - name: "CSP con unsafe-inline para simplificar estilos en línea"
    rejectedBecause: "Los estilos en línea generados por Astro se resuelven con hojas propias; no vale la pena debilitar la política por comodidad."
consequences:
  - "`public/_headers` define `Content-Security-Policy` con `default-src 'self'`, `script-src 'self'` y `frame-ancestors 'none'`."
  - "Ningún validador puede depender de ajv en runtime (ver ADR-003), porque necesitaría unsafe-eval."
  - "Cualquier evidencia externa enlazada desde un ADR se abre en una pestaña nueva, nunca se incrusta en un iframe."
links:
  requirements: ["REQ-003"]
  risks: []
  evidence:
    - label: "Cloudflare Pages — _headers file"
      url: "https://developers.cloudflare.com/pages/configuration/headers/"
relations:
  supersedes: []
  relatesTo: ["adr-003"]
  dependsOn: []
---

## Contexto ampliado

`08-seguridad-privacidad.md` exige "CSP restrictiva, `frame-ancestors 'none'`,
`nosniff` y Referrer-Policy" como control base obligatorio, aplicable a los
29 proyectos del portafolio por igual.

## Decisión

`public/_headers` aplica la política a todas las rutas (`/*`) e incluye
`X-Content-Type-Options: nosniff`, `Referrer-Policy:
strict-origin-when-cross-origin` y `X-Frame-Options: DENY` además de la CSP.

---
id: adr-002
title: "Usar remoto SSH para git desde el primer commit, nunca HTTPS"
status: accepted
date: 2026-08-14
context: >
  El entorno de despliegue del portafolio usa `gh` autenticado con un token
  OAuth que no tiene el scope `workflow`. Cualquier `git push` por HTTPS que
  incluya archivos bajo `.github/workflows/` es rechazado por GitHub con un
  error de permisos, incluso si el repositorio es propio.
alternatives:
  - name: "Push por HTTPS con el credential helper de `gh`"
    rejectedBecause: "GitHub rechaza el push en cuanto el commit toca .github/workflows/ porque el token no tiene scope workflow."
  - name: "Pedir un token personal con scope workflow"
    rejectedBecause: "Añade un secreto adicional que gestionar y rotar solo para evitar un problema que SSH resuelve sin credenciales nuevas."
consequences:
  - "El remoto se configura como `git@github.com:Aredex/<repo>.git` antes del primer push."
  - "La clave SSH de la cuenta ya está autorizada en el entorno, así que no hay paso de login adicional."
  - "Se evita descubrir el bloqueo a mitad de camino, después de haber hecho commits con el workflow de CI incluido."
links:
  requirements: ["REQ-001"]
  risks: ["RISK-001"]
  evidence:
    - label: "GitHub — About remote repositories"
      url: "https://docs.github.com/en/get-started/getting-started-with-git/about-remote-repositories"
relations:
  supersedes: []
  relatesTo: []
  dependsOn: []
---

## Contexto ampliado

El primer proyecto del portafolio ejecutado en este entorno descubrió el
bloqueo de HTTPS a mitad de implementación: el CI ya estaba commiteado
cuando el `git push` fue rechazado. Corregirlo implicó reescribir el remoto
y volver a autenticar. Para el resto de proyectos, incluido este, el remoto
se define en SSH desde `git init`, evitando el problema por completo.

## Decisión

`git remote add origin git@github.com:Aredex/architecture-decision-explorer.git`
antes del primer `git push -u origin main`. Ningún paso del flujo usa
`https://github.com/...` como remoto.

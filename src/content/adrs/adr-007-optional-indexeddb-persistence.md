---
id: adr-007
title: "Persistencia local opt-in en IndexedDB, memoria por defecto"
status: accepted
date: 2026-08-14
context: >
  El visitante puede cambiar filtros y ejecutar distintos escenarios durante
  una sesión. Nada de eso necesita sobrevivir a un cierre de pestaña para que
  la demo funcione, y persistir por defecto sin avisar sería una decisión de
  privacidad tomada en nombre del visitante.
alternatives:
  - name: "Persistir siempre en IndexedDB sin preguntar"
    rejectedBecause: "El visitante no dio consentimiento explícito y la herramienta promete que 'el modo local no envía datos a ningún servidor', no que los retenga sin avisar."
  - name: "Guardar en localStorage en vez de IndexedDB"
    rejectedBecause: "localStorage es síncrono y bloquea el hilo principal con payloads más grandes; IndexedDB además permite borrar por clave sin recorrer todo el almacén."
consequences:
  - "El estado de sesión (filtros, último escenario ejecutado) vive en memoria de React por defecto."
  - "Guardar en IndexedDB requiere una acción explícita del visitante; existe un botón visible 'Eliminar datos locales'."
  - "Recargar la página sin haber activado la persistencia vuelve al fixture inicial, no a un estado guardado silenciosamente."
links:
  requirements: ["REQ-006"]
  risks: ["RISK-006"]
  evidence: []
relations:
  supersedes: []
  relatesTo: ["adr-009"]
  dependsOn: []
---

## Contexto ampliado

`06-modelo-datos.md` fija la regla: "la configuración puede guardarse en
IndexedDB bajo consentimiento; por defecto la sesión vive en memoria y se
puede borrar con una acción visible."

## Decisión

v1 implementa el modo memoria (que cubre el recorrido de demo completo). El
opt-in a IndexedDB queda documentado como límite honesto en el README hasta
que haya demanda real de persistencia entre sesiones.

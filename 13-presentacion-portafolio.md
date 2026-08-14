<!-- generated-by: $proyecto-portafolio; date: 2026-08-14 -->
# 13 · Presentación de portafolio

**Proyecto:** Architecture Decision Explorer  
**Decisión:** GO  
**Versión del paquete:** 0.1 · 2026-08-14

## Titular

**Architecture Decision Explorer: Convierte documentación estática en una vista trazable sin ocultar incertidumbre.**

## Caso de estudio

1. Problema: los ADR aislados no muestran qué requisito, riesgo o evidencia originó cada decisión ni qué depende de ella.
2. Restricción: demostrarlo sin VPS, datos privados ni dependencia permanente.
3. Decisión: La aplicación es estática: lógica en TypeScript dentro del navegador, procesamiento pesado en Web Worker y persistencia opcional local. No existe backend público ni datos enviados fuera del dispositivo.
4. Prueba: acción pública, fixtures adversariales, contratos y suite reproducible.
5. Resultado: publicar solo métricas obtenidas después de pruebas reales.

## Guion de demo (60–90 s)

- **0–10 s:** “Este proyecto hace visible un fallo que normalmente aparece tarde.”
- **10–30 s:** ejecutar fixture: navegar un grafo de decisiones y abrir contexto, alternativas, consecuencias y evidencia.
- **30–55 s:** abrir una decisión, su evidencia y corrección.
- **55–75 s:** cambiar un parámetro y demostrar resultado distinto.
- **75–90 s:** mostrar contratos, pruebas y arquitectura sin VPS.

## Estado real de la implementación (2026-08-14)

- **Producción:** <https://architecture-decision-explorer.alexcuesta-dev.workers.dev> (Cloudflare
  Worker `architecture-decision-explorer` + assets estáticos — no Cloudflare Pages, ver `adr-001`).
  `https://architecture-decision-explorer.alexcuesta.dev` quedará activo cuando el orquestador del
  portafolio adjunte el dominio; hasta entonces la URL de `workers.dev` de arriba es la enlazable.
- **Repositorio:** <https://github.com/Aredex/architecture-decision-explorer>, rama `main`,
  tag `v1.0.0`.
- **CI:** GitHub Actions en verde (`quality` + `e2e`) en el primer push a `main`.
- **Sustituto de las "cinco pruebas observadas":** no hubo usuarios humanos disponibles en este
  entorno de implementación autónoma. En su lugar, `e2e/happy-path.spec.ts` (camino feliz de 30/90 s:
  cargar demo, buscar, filtrar por estado, abrir una decisión, trazar impacto, ejecutar el escenario
  por defecto y exportar) y `e2e/adversarial-and-errors.spec.ts` (entrada inválida, adaptador no
  disponible, contenido adversarial y cancelación de una ejecución larga) se ejecutaron contra
  Chromium real, en local y en CI: **9/9 pruebas en verde**. Esto es honesto como sustituto
  automático de la validación funcional — no equivale a observar a cinco personas usando la demo, y
  no se reportan aquí métricas de "primera acción" o "finalización" porque esas sí requieren
  sesiones humanas reales que no se hicieron.
- **Hallazgo real de seguridad durante la implementación:** la CSP estricta (`script-src 'self'`,
  sin `unsafe-inline`) bloqueaba en silencio los scripts en línea que Astro inyecta para hidratar la
  isla `client:load` — el HTML se veía completo porque Astro lo pre-renderiza, pero ningún evento se
  llegaba a enlazar. Se detectó exactamente así: la suite E2E pasaba visualmente pero el buscador no
  filtraba nada en un navegador real. La corrección (`scripts/generateHeaders.mjs`) calcula el hash
  SHA-256 de los scripts en línea que emitió el build actual y los añade a `script-src`, sin recurrir
  a `unsafe-inline`.
- **Desviaciones del plan documentado:**
  - Persistencia en IndexedDB (06-modelo-datos.md) queda como opt-in pendiente; v1 vive en memoria de
    sesión (ver `adr-007`), documentado como límite honesto en el README.
  - No se realizó publicación en Malt/Contra ni la muestra en redes (12-plan-lanzamiento.md); esa
    decisión corresponde al usuario, no a esta implementación autónoma.
  - El despliegue usa un Cloudflare Worker con `[assets]` en vez de Cloudflare Pages, porque la
    cuenta del portafolio alcanzó el límite de 20 proyectos Pages (ver `adr-001`).

## Capturas

1. Workbench antes de ejecutar.
2. Resultado con evidencia abierta.
3. Caso adversarial o comparación.
4. Diagrama de arquitectura.
5. Test/contrato que prueba la promesa central.

## README público

Problema, demo, inicio local, arquitectura, fixtures, comandos, seguridad, accesibilidad, límites honestos y decisiones. Evitar badges sin valor y listas de tecnologías sin explicar decisiones.

## Textos reutilizables

### Malt

“Diseñé Architecture Decision Explorer, una demo interactiva para los ADR aislados no muestran qué requisito, riesgo o evidencia originó cada decisión ni qué depende de ella. Incluye Astro, React islands, TypeScript, escenarios reproducibles y despliegue sin servidor dedicado.”

### Upwork

“Tengo una muestra pública relacionada: Architecture Decision Explorer. Permite navegar un grafo de decisiones y abrir contexto, alternativas, consecuencias y evidencia e incluye contratos, casos adversariales y pruebas. Puedo compartir el enlace y explicar qué parte se adapta a su alcance.”

### LinkedIn

“Convertí un problema difícil de enseñar —los ADR aislados no muestran qué requisito, riesgo o evidencia originó cada decisión ni qué depende de ella— en una demo que se puede probar en menos de 90 segundos. Próximamente publicaré decisiones, fallos encontrados y evidencia reproducible; no métricas inventadas.”

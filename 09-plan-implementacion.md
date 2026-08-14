<!-- generated-by: $proyecto-portafolio; date: 2026-08-14 -->
# 09 · Plan de implementación

**Proyecto:** Architecture Decision Explorer  
**Decisión:** GO  
**Versión del paquete:** 0.1 · 2026-08-14

## Ruta crítica

Contrato → motor puro → fixture adversarial → experiencia 30/90 s → accesibilidad/pruebas → publicación → caso de estudio.

## Fases

### F0 — Base y contratos (2 h)

- <code>P30-T01</code> crear repositorio, TypeScript estricto, lint y tests.
- <code>P30-T02</code> implementar schemas de entrada/salida y fixtures mínimos.
- <code>P30-T03</code> montar shell visual y tokens.

### F1 — Corte vertical principal (35% de 8–12 h)

- `P30-T04` implementar P30-R1: importar ADR Markdown.
- `P30-T05` implementar P30-R2: navegar relaciones.
- Añadir caso feliz, error tipado y evidencia exportable.

### F2 — Robustez del dominio (25%)

- `P30-T06` implementar P30-R3: filtrar estado y fecha.
- `P30-T07` implementar P30-R4: detectar enlaces y decisiones huérfanas.
- Añadir límites, cancelación, fixture adversarial y fallback.

### F3 — Experiencia pública (20%)

- Implementar recorrido 30/90 segundos y copy definitivo.
- Responsive, navegación por teclado, foco, estados y alternativa textual.
- Capturas automatizadas y guion de demo.

### F4 — Producción (20%)

- CI, pruebas completas, budgets de rendimiento y seguridad.
- Preview, smoke test, producción, rollback y caso de estudio.

## Dependencias

F1 depende de contratos; F2 puede avanzar junto a la UI únicamente después de estabilizar interfaces. Máximo tres workers: dominio, UI y calidad, sin compartir archivos en paralelo.

## Definición de listo

Requisito con ID, aceptación, fixture, contrato y diseño identificado.

## Definición de terminado

Código revisado, pruebas verdes, error/empty/loading, accesibilidad manual, evidencia generada, documentación y preview verificadas.

## Riesgos de ejecución

- **grafo demasiado decorativo:** disparador observable; mitigación: fixture adversarial, validación explícita, mensaje accionable y prueba de regresión.
- **documentos inconsistentes:** disparador observable; mitigación: fixture adversarial, validación explícita, mensaje accionable y prueba de regresión.
- **enlaces rotos:** disparador observable; mitigación: fixture adversarial, validación explícita, mensaje accionable y prueba de regresión.
- **información sensible:** disparador observable; mitigación: procesamiento local, aviso previo, no telemetría de payloads y borrado explícito.
- **sobrecarga visual:** disparador observable; mitigación: semántica nativa primero, pruebas de teclado/lector y alternativa textual.

## Primera tarea exacta

Crear el repositorio de <code>architecture-decision-explorer</code>, configurar TypeScript estricto y convertir <code>contracts/input.schema.json</code> y <code>contracts/output.schema.json</code> en tipos validados con un fixture feliz y uno inválido.

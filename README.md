# Architecture Decision Explorer

Navega el grafo de decisiones de arquitectura de este mismo portafolio: contexto, alternativas,
consecuencias y evidencia por decisión, con detección de enlaces rotos y decisiones huérfanas.

## Problema

Los ADR aislados (un archivo Markdown por decisión, sin más) no muestran qué requisito o riesgo
originó cada decisión, ni qué otras decisiones dependen de ella. El resultado son documentos que
se vuelven inconsistentes con el tiempo sin que nadie lo note: enlaces a requisitos que ya no
existen, decisiones "supersedidas" que nadie marcó como tales, decisiones que quedaron aisladas del
resto del grafo. Este proyecto convierte esa colección de archivos en una vista trazable y verifica
su propia consistencia al importar.

## Demo

- **30 segundos:** abre la demo, ves el catálogo de 12 ADR reales de este portafolio precargado,
  buscas o filtras por estado/fecha y abres una decisión para ver su contexto, alternativas,
  consecuencias y evidencia.
- **90 segundos:** trazas el impacto de una decisión (qué depende de ella / de qué depende),
  ejecutas el escenario por defecto y ves los hallazgos reales que ya contiene el propio
  catálogo — un enlace roto (`adr-010`) y una decisión huérfana (`adr-011`), puestos ahí a
  propósito — y exportas el resultado en JSON o Markdown.

El escenario por defecto no usa datos inventados en caliente: los dos hallazgos que muestra existen
porque dos de los ADR de ejemplo se escribieron deliberadamente con esos defectos, para que la
detección tenga algo real que encontrar la primera vez que abres la demo.

## Inicio local

```sh
pnpm install
pnpm dev            # http://localhost:4321
```

```sh
pnpm build           # build estático en ./dist (y genera dist/_headers con los hashes de CSP)
pnpm preview          # sirve ./dist en http://127.0.0.1:20100
```

## Arquitectura

Astro + islas de React (el único proyecto del portafolio con este patrón — ver `adr-004`): el sitio
es estático y se genera en build time; solo el **Workbench** (buscar, filtrar, trazar impacto,
ejecutar un escenario, exportar) se hidrata como una isla de React con `client:load`. El resto de la
página, incluida cada ficha `/adr/[id]/`, no envía JavaScript de React.

```text
Visitante → Workbench (isla React) → Web Worker (motor determinista) → fixtures/contenido versionado
                                    → contracts/*.schema.json (validación)
```

- `src/content/adrs/*.md` — los ADR, con front-matter tipado (`id`, `title`, `status`, `date`,
  `context`, `alternatives`, `consequences`, `links`, `relations`) validado por Zod en
  `src/content.config.ts`.
- `src/domain/` — reglas puras: `searchDecisions`, `filterByStatus`/`filterByDateRange`,
  `traceImpact`, `detectBrokenLinks`, `detectOrphanDecisions` (ver `adr-005`). Sin React, sin DOM.
- `src/engine/runScenario.ts` — motor determinista: valida la entrada contra
  `contracts/input.schema.json`, construye el grafo y devuelve el envoltorio de
  `contracts/output.schema.json`. Misma entrada + mismo catálogo → mismo resultado, siempre.
- `src/worker/analysisWorker.ts` — ejecuta el motor en un Web Worker, con cancelación real.
- `src/contracts/validate.ts` — validadores escritos a mano (no `ajv` en runtime, ver `adr-003`).
- No hay backend propio. El único servidor es un Cloudflare Worker que sirve los archivos estáticos
  del build (ver `adr-001`, `adr-009`).

## Fixtures y escenarios

El selector de escenario en el Workbench ejercita el motor con cinco entradas distintas
(`src/engine/scenarios.ts`), alineadas con `10-estrategia-pruebas.md`:

| Escenario | Qué demuestra |
|---|---|
| `happy-path` | catálogo real completo, incluyendo el enlace roto y la decisión huérfana ya presentes |
| `invalid-input` | varios campos de la entrada no cumplen el contrato → errores tipados con path concreto |
| `boundary` | 300 decisiones sintéticas (40 con relación rota) → límite de decisiones y cancelación real |
| `adversarial` | contenido con `<script>`/`javascript:` → se neutraliza, nunca se ejecuta ni se inyecta |
| `dependency-down` | pide el modo no determinista → `DEPENDENCY_UNAVAILABLE` (no hay adaptador real activo) |

## Comandos

| Comando | Acción |
|---|---|
| `pnpm dev` | servidor de desarrollo |
| `pnpm build` | build estático + genera `dist/_headers` con los hashes de CSP del build |
| `pnpm preview` | sirve `./dist` en `127.0.0.1:20100` (servidor propio, ver nota abajo) |
| `pnpm typecheck` | `astro check` (TypeScript estricto, `.astro` y `.ts`) |
| `pnpm lint` | ESLint |
| `pnpm test` | Vitest — unitarias, contrato e integración de UI |
| `pnpm test:e2e` | Playwright — recorrido principal + casos límite/adversariales |

`pnpm preview` no usa `astro preview`: ese comando gestiona su propio proceso en segundo plano
(`astro preview stop|status|logs`), lo que rompe el ciclo de vida que Playwright espera de su
`webServer`. `scripts/staticServer.mjs` es un servidor estático mínimo, sin dependencias, que sirve
`./dist` en primer plano y aplica las mismas cabeceras que `dist/_headers`.

## Seguridad

- **CSP sin `unsafe-inline` ni `unsafe-eval`.** Astro hidrata las islas `client:load` con un par de
  `<script>` en línea propios; en vez de debilitar la CSP, `scripts/generateHeaders.mjs` calcula el
  hash SHA-256 exacto de esos scripts tras cada build y los añade a `script-src` en `dist/_headers`
  (Cloudflare Workers Static Assets respeta este archivo igual que Cloudflare Pages). Sin este paso,
  la CSP estricta rompe la isla en silencio — el HTML se ve completo porque Astro lo pre-renderiza,
  pero ningún evento se llega a enlazar. Se detectó exactamente así, con la suite E2E en un
  navegador real.
- **Sin `ajv` en runtime.** `src/contracts/validate.ts` valida a mano; `ajv` solo se usa en
  `src/contracts/validate.test.ts`, en Node, para confirmar que el validador manual no diverge del
  JSON Schema (ver `adr-003`).
- **Nunca `innerHTML` con datos del visitante.** El escenario `adversarial` prueba que contenido con
  `<script>`/`javascript:` se detecta y se muestra como texto, nunca se ejecuta.
- **Sin datos que salgan del navegador.** Todo el cómputo es local; la exportación descarga un
  archivo con `Blob` + `<a download>` (equivalente de `Content-Disposition: attachment` para un sitio
  sin endpoint de exportación propio) y redacta cualquier valor con forma de credencial antes de
  escribirlo.
- Cabeceras: CSP, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `X-Frame-Options: DENY`.

## Accesibilidad

HTML nativo y landmarks antes que ARIA; foco visible; `aria-live` moderado para el conteo de
resultados y el estado de ejecución; el grafo de decisiones se controla con botones reales
(no solo SVG) y tiene una tabla equivalente (`<details>`) para quien no pueda leerlo visualmente;
`prefers-reduced-motion` desactiva transiciones no esenciales.

## Límites honestos

- El motor procesa como máximo 400 decisiones por ejecución y trunca a 1.000 hallazgos visibles
  (con el total real indicado en el resumen).
- No hubo usuarios humanos disponibles para las "cinco pruebas observadas" del proceso de
  lanzamiento del portafolio. En su lugar, `e2e/happy-path.spec.ts` y
  `e2e/adversarial-and-errors.spec.ts` recorren el camino feliz de 30/90 s más los casos límite y
  adversariales en un navegador real, como sustituto automático — ver `13-presentacion-portafolio.md`
  para el resultado real de esa suite.
- La persistencia local (IndexedDB) queda como opt-in explícito pendiente de implementar; v1 vive en
  memoria de sesión (ver `adr-007`).
- No hay adaptador real a ningún proveedor externo: `options.deterministic: false` siempre devuelve
  `DEPENDENCY_UNAVAILABLE` (ver `adr-012`).

## Decisiones

Los ADR de este mismo proyecto — incluida la decisión de usar Astro + islas en vez de la plantilla
SPA estándar del portafolio, Worker+assets en vez de Pages, SSH en vez de HTTPS para git, y un
validador manual en vez de `ajv` en runtime — están en `src/content/adrs/` y son navegables desde la
propia demo. El paquete de especificación original (investigación, PRD, arquitectura, modelo de
datos, contratos, seguridad, pruebas, despliegue, trazabilidad) sigue en los documentos `00`–`16` de
esta misma carpeta; empieza por [`16-plan-maestro.md`](./16-plan-maestro.md) y
[`13-presentacion-portafolio.md`](./13-presentacion-portafolio.md) para el caso de estudio completo.

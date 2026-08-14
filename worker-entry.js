// No lógica de servidor propia: este proyecto es 100% estático (ver ADR-009).
// El único trabajo del Worker es servir el build de Astro desde el binding
// de assets, con el mismo comportamiento que Cloudflare Pages pero dentro de
// la cuota de Workers (ver ADR-001).
export default {
  fetch: (request, env) => env.ASSETS.fetch(request),
};

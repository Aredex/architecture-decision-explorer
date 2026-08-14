import { defineCollection } from "astro:content";
import { file, glob } from "astro/loaders";
import { z } from "astro/zod";

// Front-matter contract for every ADR fixture: id, título, estado, fecha,
// contexto, alternativas, consecuencias y enlaces a requisitos/riesgos/evidencia.
// `id` is the stable domain identifier used by the graph engine (independent
// from Astro's filename-derived collection id, which we only use for the
// filesystem glob itself).
const adrs = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/adrs" }),
  schema: z.object({
    id: z.string().regex(/^adr-[0-9]{3}$/, "id must match adr-###"),
    title: z.string().min(1).max(140),
    status: z.enum([
      "proposed",
      "accepted",
      "rejected",
      "deprecated",
      "superseded",
    ]),
    date: z.coerce.date(),
    context: z.string().min(1),
    alternatives: z
      .array(
        z.object({
          name: z.string().min(1),
          rejectedBecause: z.string().min(1),
        }),
      )
      .default([]),
    consequences: z.array(z.string().min(1)).default([]),
    links: z
      .object({
        requirements: z.array(z.string()).default([]),
        risks: z.array(z.string()).default([]),
        evidence: z
          .array(
            z.object({
              label: z.string().min(1),
              url: z.string().min(1),
            }),
          )
          .default([]),
      })
      .default({ requirements: [], risks: [], evidence: [] }),
    relations: z
      .object({
        supersedes: z.array(z.string()).default([]),
        relatesTo: z.array(z.string()).default([]),
        dependsOn: z.array(z.string()).default([]),
      })
      .default({ supersedes: [], relatesTo: [], dependsOn: [] }),
  }),
});

// Registries used to validate that requirement/risk links quoted by an ADR
// actually resolve to something real, so "detectar enlaces rotos" is a
// genuine check and not a decorative one.
const requirements = defineCollection({
  loader: file("./src/content/registry/requirements.json"),
  schema: z.object({ id: z.string(), label: z.string() }),
});

const risks = defineCollection({
  loader: file("./src/content/registry/risks.json"),
  schema: z.object({ id: z.string(), label: z.string() }),
});

export const collections = { adrs, requirements, risks };

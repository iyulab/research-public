import { defineCollection } from "astro:content";
import { glob, file } from "astro/loaders";
import { z } from "astro/zod";

const lang = z.enum(["ko", "en"]);
const area = z.enum(["ai-oversight", "automl", "knowledge", "ai-apps", "industrial"]);

// One research page per question; one file per language (<slug>/<lang>.md).
// A page is published only when `approved` (the date the publication reviewer approved it) is set.
const research = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/research", generateId: ({ entry }) => entry.replace(/\.md$/, "") }),
  schema: z.object({
    slug: z.string(),
    lang,
    title: z.string(),
    summary: z.string(),
    type: z.enum(["research-note", "technical-report", "preprint", "paper"]),
    status: z.string().optional(),
    published: z.coerce.date(),
    updated: z.coerce.date(),
    approved: z.coerce.date().optional(),
    retracted: z.object({ date: z.coerce.date(), reason: z.string() }).optional(),
    areas: z.array(area),
    authors: z.array(z.string()).default([]),
    affiliation: z.string().optional(),
    outputs: z
      .array(z.object({ kind: z.string(), title: z.string(), date: z.coerce.date().optional(), doi: z.string().optional(), url: z.string().optional() }))
      .default([]),
    related_tech: z.array(z.string()).default([]),
    cite_doi: z.string().optional(),
    bibtex: z.string().optional(),
    has_page: z.boolean().default(true),
  }),
});

const tech = defineCollection({
  loader: file("./src/content/tech.json"),
  schema: z.object({
    id: z.string(),
    // What the technology is called. Shown once, on its page; titles and summaries say what it does.
    name: z.string(),
    date: z.coerce.date(),
    area,
    // One or more public repositories; a page that covers several libraries lists each.
    repos: z.array(z.url()).min(1),
    approved: z.coerce.date().optional(),
    ko: z.object({ title: z.string(), summary: z.string() }),
    en: z.object({ title: z.string(), summary: z.string() }),
  }),
});

// An explainer page for a published technology; one file per language (<id>/<lang>.md).
// Title and list summary stay in tech.json; the page carries its own approval date.
const techPages = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/tech", generateId: ({ entry }) => entry.replace(/\.md$/, "") }),
  schema: z.object({
    id: z.string(),
    lang,
    dek: z.string(),
    approved: z.coerce.date().optional(),
    // SPDX ids; one per repository when they differ.
    license: z.union([z.string(), z.array(z.string())]).transform((v) => [v].flat()),
    docs: z.array(z.object({ label: z.string(), url: z.url() })).default([]),
    related_tech: z.array(z.string()).default([]),
  }),
});

// How the technologies connect, shown above the technology list; one file per language.
// An item says what a technology does, not what it is called; it links to its explainer page when one
// is published, else to `url`.
const overview = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/overview" }),
  schema: z.object({
    lang,
    title: z.string(),
    lead: z.string(),
    approved: z.coerce.date().optional(),
    stages: z.array(z.object({
      title: z.string(),
      text: z.string(),
      items: z.array(z.object({ id: z.string(), label: z.string(), url: z.url() })).min(1),
    })),
  }),
});

const patents = defineCollection({
  loader: file("./src/content/patents.json"),
  schema: z.object({
    id: z.string(),
    application: z.string().regex(/^10\d{11}$/),
    registered: z.coerce.date(),
    area,
    approved: z.coerce.date().optional(),
    ko: z.string(),
    en: z.string(),
    // Other applicants exactly as the registration gazette lists them.
    coApplicants: z.array(z.string()).optional(),
  }),
});

export const collections = { research, tech, techPages, overview, patents };

// Collections de contenu : les 10 pages terrains (Markdown) et les FAQ des deux publics (JSON).
import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

const terrains = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/terrains' }),
  schema: z.object({
    code: z.string().regex(/^T\d{2}$/),
    titreSeo: z.string().max(60),
    descriptionSeo: z.string().min(70).max(155),
    accroche: z.string(),
    missions: z
      .array(z.object({ titre: z.string(), contexte: z.string(), livrables: z.string(), format: z.string() }))
      .min(2)
      .max(5),
    attentes: z.array(z.object({ titre: z.string(), texte: z.string() })).min(4).max(6),
    // TJM optionnel : sans source publique fiable (cas de l'outbound), on n'affiche pas de fourchette inventée.
    tarifs: z
      .object({
        tjmMin: z.number().int().positive().optional(),
        tjmMax: z.number().int().positive().optional(),
        tjmNote: z.string(),
        forfaits: z.array(z.object({ livrable: z.string(), prix: z.string() })).max(4),
        forfaitsNote: z.string().optional(),
        sources: z.array(z.object({ nom: z.string(), url: z.string().url().optional() })).min(1),
        maj: z.string().regex(/^\d{2}\/\d{2}\/\d{4}$/),
      })
      .refine(
        (t) => (t.tjmMin === undefined) === (t.tjmMax === undefined) && (t.tjmMin === undefined || t.tjmMin < (t.tjmMax ?? 0)),
        { message: 'tjmMin et tjmMax vont ensemble, avec tjmMin < tjmMax' },
      ),
    faq: z.array(z.object({ q: z.string(), a: z.string() })).min(3).max(6),
  }),
});

const faq = defineCollection({
  loader: file('src/content/faq.json'),
  schema: z.object({ public: z.enum(['entreprises', 'freelances']), q: z.string(), a: z.string() }),
});

export const collections = { terrains, faq };

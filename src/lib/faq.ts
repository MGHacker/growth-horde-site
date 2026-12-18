// FAQ : lecture de la collection « faq » (src/content/faq.json), par public et dans l'ordre demandé.
import { getCollection } from 'astro:content';
import type { QA } from '../components/FAQ.astro';

export async function faqs(publicCible: 'entreprises' | 'freelances', cles: string[]): Promise<QA[]> {
  const all = await getCollection('faq');
  const byId = new Map(all.map((e) => [e.id, e.data]));
  return cles.map((c) => byId.get(`${publicCible}-${c}`)).filter((x): x is NonNullable<typeof x> => Boolean(x)).map(({ q, a }) => ({ q, a }));
}

// sitemap.xml : pages indexables uniquement (les pages merci et la 404 n'y figurent pas).
import type { APIRoute } from 'astro';
import { PAGES } from '../data/pages';
import { SITE } from '../config';

export const GET: APIRoute = () => {
  const lastmod = new Date().toISOString().slice(0, 10);
  const urls = PAGES.filter((p) => p.index)
    .map((p) => `  <url><loc>${SITE.url}${p.path === '/' ? '' : p.path}</loc><lastmod>${lastmod}</lastmod></url>`)
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};

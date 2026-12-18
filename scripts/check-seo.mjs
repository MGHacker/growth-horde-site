// Contrôle SEO du site construit : title, description, canonical, Open Graph, H1, lang, JSON-LD,
// noindex des pages merci, alt des images, liens internes, cohérence du sitemap.
// Usage : npm run check:seo (après npm run build). Code de sortie 1 si un problème est trouvé.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { createHash } from 'node:crypto';

const SITE = 'https://growth-horde.com';
const dist = new URL('../dist', import.meta.url).pathname;
const walk = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') ? [p] : [];
});
const pathOf = (file) => {
  const rel = relative(dist, file).replace(/\\/g, '/');
  if (rel === 'index.html') return '/';
  return '/' + rel.replace(/\/index\.html$/, '').replace(/\.html$/, '');
};
const decode = (s) => s.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const attr = (html, re) => { const m = html.match(re); return m ? decode(m[1]) : null; };

// Empreintes sha256 autorisées par la CSP de vercel.json (script-src) : seul un script inline
// dont l'empreinte y figure peut s'exécuter en production.
const vercel = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
const csp = vercel.headers.flatMap((h) => h.headers).find((h) => h.key === 'Content-Security-Policy')?.value ?? '';
const scriptSrc = csp.split(';').map((d) => d.trim()).find((d) => d.startsWith('script-src')) ?? '';
const hashes = new Set([...scriptSrc.matchAll(/'(sha256-[^']+)'/g)].map((m) => m[1]));
const sha = (s) => 'sha256-' + createHash('sha256').update(s, 'utf8').digest('base64');

const pages = walk(dist).map((f) => ({ file: f, path: pathOf(f), html: readFileSync(f, 'utf8') }));
const known = new Set(pages.map((p) => p.path));
const problemes = [];
const ko = (p, msg) => problemes.push(`${p} : ${msg}`);
const titles = new Map();
const descs = new Map();
const indexables = [];

for (const { path, html } of pages) {
  const noindex = /<meta name="robots" content="noindex/.test(html);
  const isPrivate = /\/merci|^\/404$/.test(path);
  if (isPrivate && !noindex) ko(path, 'page merci ou 404 sans noindex');
  if (!noindex) indexables.push(path);

  if (!/<html lang="fr-FR"/.test(html)) ko(path, 'lang fr-FR absent');
  const title = attr(html, /<title>([^<]*)<\/title>/);
  if (!title) ko(path, 'title absent');
  else {
    if (title.length > 60) ko(path, `title trop long (${title.length} > 60) : ${title}`);
    if (titles.has(title)) ko(path, `title en double avec ${titles.get(title)}`);
    titles.set(title, path);
  }
  const desc = attr(html, /<meta name="description" content="([^"]*)"/);
  if (!desc) ko(path, 'meta description absente');
  else {
    if (desc.length > 155 || desc.length < 70) ko(path, `description hors 70-155 caractères (${desc.length})`);
    if (descs.has(desc)) ko(path, `description en double avec ${descs.get(desc)}`);
    descs.set(desc, path);
  }
  const canonical = attr(html, /<link rel="canonical" href="([^"]*)"/);
  const expected = SITE + (path === '/' ? '' : path);
  if (path !== '/404' && canonical !== expected) ko(path, `canonical ${canonical} ≠ ${expected}`);
  const og = attr(html, /<meta property="og:image" content="([^"]*)"/);
  if (!og) ko(path, 'og:image absente');
  else if (!existsSync(join(dist, og.replace(SITE, '')))) ko(path, `og:image introuvable : ${og}`);
  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) ko(path, `${h1} balises h1`);
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(m[1]); } catch (e) { ko(path, `JSON-LD invalide : ${e.message}`); }
  }
  for (const img of html.matchAll(/<img\b[^>]*>/g)) {
    if (!/\salt="/.test(img[0])) ko(path, `image sans alt : ${img[0].slice(0, 80)}`);
  }
  for (const a of html.matchAll(/<a\b[^>]*href="(\/[^"#?]*)/g)) {
    const target = a[1].replace(/\/$/, '') || '/';
    if (/\.(png|svg|txt|xml|jpg|webp)$/.test(target)) { if (!existsSync(join(dist, target))) ko(path, `lien cassé : ${target}`); continue; }
    if (!known.has(target)) ko(path, `lien interne cassé : ${target}`);
  }
  // Pas de script inline exécutable hors empreintes de la CSP (pas de 'unsafe-inline')
  for (const s of html.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/g)) {
    if (!hashes.has(sha(s[1]))) ko(path, `script inline non autorisé par la CSP : ${s[0].slice(0, 60)}`);
  }
  if (/\sstyle="/.test(html)) ko(path, 'attribut style inline');
}

const sitemap = readFileSync(join(dist, 'sitemap.xml'), 'utf8');
const inMap = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(SITE, '') || '/'));
for (const p of indexables) if (p !== '/404' && !inMap.has(p)) ko(p, 'indexable mais absente du sitemap');
for (const p of inMap) if (!known.has(p)) ko(p, 'dans le sitemap mais pas construite');
for (const p of inMap) if (known.has(p) && !indexables.includes(p)) ko(p, 'dans le sitemap mais en noindex');
for (const f of ['robots.txt', 'llms.txt', 'sitemap.xml']) if (!existsSync(join(dist, f))) ko('/', `${f} absent`);

if (problemes.length) {
  console.error(`✗ check:seo : ${problemes.length} problème(s)\n` + problemes.map((p) => `  - ${p}`).join('\n'));
  process.exit(1);
}
console.log(`✓ check:seo : ${pages.length} pages, ${indexables.length} indexables, sitemap cohérent, liens internes OK.`);

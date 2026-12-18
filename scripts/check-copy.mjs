// Contrôle éditorial (CLAUDE.md) : tirets cadratin/demi-cadratin, mots interdits, emojis,
// et toute mention d'agents IA ou d'algorithme qui pourrait laisser croire que la Horde n'est pas humaine.
// Usage : npm run check:copy (après npm run build). Code de sortie 1 si un problème est trouvé.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, extname } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const walk = (dir, exts) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  if (statSync(p).isDirectory()) return walk(p, exts);
  return exts.includes(extname(p)) ? [p] : [];
});

// Texte visible d'une page HTML (sans scripts, styles ni balises)
const visible = (html) => html
  .replace(/<script[\s\S]*?<\/script>/g, ' ')
  .replace(/<style[\s\S]*?<\/style>/g, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&')
  .replace(/\s+/g, ' ');

const INTERDITS = [
  [/[\u2014\u2013]/u, 'tiret cadratin ou demi-cadratin'],
  [/révolution(n|na)/iu, '« révolutionner »'],
  [/dans un monde où/iu, '« dans un monde où »'],
  [/\bplongeons\b/iu, '« plongeons »'],
  [/que vous soyez\b/iu, '« que vous soyez X ou Y »'],
  [/hack miracle/iu, '« hack miracle »'],
  [/\bsecrets?\b/iu, '« secret »'],
  [/explosez vos ventes/iu, '« explosez vos ventes »'],
  [/\ben (résumé|conclusion)\b/iu, 'conclusion « en résumé / en conclusion »'],
  [/algorithm/iu, '« algorithme » (la sélection est humaine)'],
  [/matching automatique|sélection automatique/iu, 'sélection automatique'],
  [/équipe d'agents|agents? (IA )?(qui )?(sélectionn|tri|match|choisi)/iu, 'agents IA présentés comme sélectionneurs ou membres'],
];
const EMOJI = /(?![\u00A9\u00AE\u2122\u2190-\u21FF])\p{Extended_Pictographic}/u; // hors ©, ®, ™ et flèches
// « agents IA » n'est permis que comme outil du terrain Automatisation et IA
const AGENTS_OK = /n8n, agents IA, workflows/g;

const problemes = [];
const report = (file, label, ctx) => problemes.push(`${file} : ${label}${ctx ? ` → « ${ctx.trim()} »` : ''}`);
const ctxOf = (txt, idx) => txt.slice(Math.max(0, idx - 50), idx + 60);

// 1) Pages construites (texte visible)
const dist = join(root, 'dist');
for (const f of walk(dist, ['.html', '.txt', '.xml'])) {
  const rel = relative(dist, f);
  const raw = readFileSync(f, 'utf8');
  const txt = extname(f) === '.html' ? visible(raw) : raw;
  for (const [re, label] of INTERDITS) {
    const m = txt.match(new RegExp(re.source, re.flags + 'g'));
    if (m) { const i = txt.search(re); report(rel, `${label} (${m.length})`, ctxOf(txt, i)); }
  }
  const e = txt.search(EMOJI);
  if (e >= 0) report(rel, 'emoji', ctxOf(txt, e));
  const sansOutil = txt.replace(AGENTS_OK, '');
  if (!rel.startsWith('terrains/automatisation-ia') && /agents? IA/iu.test(sansOutil)) {
    report(rel, '« agents IA » hors du terrain Automatisation et IA', ctxOf(sansOutil, sansOutil.search(/agents? IA/iu)));
  }
}

// 2) Sources (contenus, composants, scripts) : tirets et mots interdits, commentaires compris
const sources = [...walk(join(root, 'src'), ['.astro', '.ts', '.md', '.json', '.css', '.mjs']), ...walk(join(root, 'scripts'), ['.mjs'])];
for (const f of sources) {
  const rel = relative(root, f);
  if (rel === 'scripts/check-copy.mjs') continue;
  const txt = readFileSync(f, 'utf8');
  for (const [re, label] of INTERDITS.slice(0, 9)) {
    const i = txt.search(re);
    if (i >= 0) report(rel, label, ctxOf(txt, i));
  }
}

if (problemes.length) {
  console.error(`✗ check:copy : ${problemes.length} problème(s)\n` + problemes.map((p) => `  - ${p}`).join('\n'));
  process.exit(1);
}
console.log(`✓ check:copy : ${walk(dist, ['.html']).length} pages et ${sources.length} sources propres (tirets, mots interdits, emojis, agents IA).`);

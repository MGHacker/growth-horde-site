// Typographie française du HTML construit : une espace insécable (U+00A0) remplace l'espace
// ordinaire devant ? ! ; et : et à l'intérieur des guillemets « », pour que la ponctuation ne parte
// jamais seule en début de ligne (« senior » / « ? Des missions » dans un grand titre). Même chose
// dans les nombres (« 1 400 € », « 80 % ») pour qu'un montant ne se coupe pas en fin de ligne.
// U+00A0 plutôt que l'espace fine U+202F : nos polices n'ont pas le glyphe de l'espace fine, et la
// police de secours peut décaler la hauteur de ligne. Rendu identique à l'espace ordinaire.
// Les balises, leurs attributs, les blocs <script>, <style>, <pre>, <code> et <textarea> restent
// intacts : les empreintes CSP ne bougent pas.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const NBSP = '\u00A0';
const SKIP = /(<(script|style|pre|code|textarea)\b[\s\S]*?<\/\2>|<!--[\s\S]*?-->|<[^>]*>)/gi;

/** Remplace l'espace devant ? ! ; : dans le texte d'un fragment (hors balises), lie les chiffres
 * (« 1 400 », « 650 € », « 80 % », « 500 à 650 », « 12 mois ») et pose l'apostrophe typographique. */
export function bindPunctuation(text) {
  return text
    .replace(/(\S)[ \u00A0]([?!;:])(?=[\s<"'»)\]]|$)/g, `$1${NBSP}$2`)
    .replace(/(?<=\d) (?=\d{3}(?!\d))/g, NBSP)
    .replace(/(?<=\d) (?=[€%])/g, NBSP)
    // Fourchettes et unités : « 650 à 1 400 € », « 12 mois », « 450 € HT », « (un projet) » restent d'un bloc.
    .replace(/(?<=\d) à (?=\d)/g, `${NBSP}à${NBSP}`)
    .replace(/(?<=\d) (?=(?:ans?|mois|jours?|semaines?|heures?|minutes?)(?![\p{L}\d]))/gu, NBSP)
    .replace(/€ (?=(?:HT|TTC)(?![\p{L}\d]))/gu, `€${NBSP}`)
    .replace(/\(un projet\)/g, `(un${NBSP}projet)`)
    // Apostrophe typographique entre deux lettres (les chaînes du frontmatter arrivent en ' ou &#39;).
    .replace(/(?<=\p{L})(?:'|&#39;)(?=\p{L})/gu, '\u2019')
    .replace(/«[ \u00A0]/g, `«${NBSP}`)
    .replace(/[ \u00A0]»/g, `${NBSP}»`);
}

/** Applique bindPunctuation au texte d'une page HTML, sans toucher aux balises ni aux blocs exclus. */
export function typoFrHtml(html) {
  let out = '';
  let last = 0;
  for (const m of html.matchAll(SKIP)) {
    out += bindPunctuation(html.slice(last, m.index)) + m[0];
    last = m.index + m[0].length;
  }
  return out + bindPunctuation(html.slice(last));
}

const walk = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') ? [p] : [];
});

/** Intégration Astro : passe toutes les pages HTML de dist/ à la fin du build. */
export default function typoFr() {
  return {
    name: 'growth-horde:typo-fr',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        let n = 0;
        for (const file of walk(fileURLToPath(dir))) {
          const html = readFileSync(file, 'utf8');
          const fixed = typoFrHtml(html);
          if (fixed !== html) { writeFileSync(file, fixed); n++; }
        }
        logger.info(`espaces insécables posées dans ${n} page(s)`);
      },
    },
  };
}

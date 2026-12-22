// Signale les pages du site aux moteurs compatibles IndexNow (Bing, qui alimente aussi Copilot, Yandex, Seznam…).
// Google n'utilise pas IndexNow : pour lui, c'est la Search Console et le sitemap.
// Usage : npm run indexnow            envoie toutes les pages du sitemap de production
//         npm run indexnow -- --dry   affiche ce qui partirait, sans rien envoyer
// La clé est publique par conception : le fichier /<clé>.txt prouve que l'envoi vient du propriétaire du site.
import { readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = 'https://growth-horde.com';
const HOST = new URL(SITE).host;
const dry = process.argv.includes('--dry');
const publicDir = fileURLToPath(new URL('../public', import.meta.url));

const stop = (msg) => { console.error(`✗ indexnow : ${msg}`); process.exit(1); };

// La clé est le nom du seul fichier <32 caractères hexadécimaux>.txt de public/.
const keyFiles = readdirSync(publicDir).filter((f) => /^[0-9a-f]{32}\.txt$/.test(f));
if (keyFiles.length !== 1) stop(`il faut exactement un fichier de clé dans public/ (trouvés : ${keyFiles.length})`);
const key = basename(keyFiles[0], '.txt');
if (readFileSync(join(publicDir, keyFiles[0]), 'utf8').trim() !== key) stop('le fichier de clé doit contenir la clé elle-même');

const get = async (url) => {
  const r = await fetch(url);
  if (!r.ok) stop(`${url} répond ${r.status}`);
  return r.text();
};

const served = (await get(`${SITE}/${key}.txt`)).trim();
if (served !== key) stop('la clé en ligne ne correspond pas : déployer le site avant d\'envoyer');

const urlList = [...(await get(`${SITE}/sitemap.xml`)).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const foreign = urlList.filter((u) => new URL(u).host !== HOST);
if (!urlList.length || foreign.length) stop(`sitemap vide ou URL d'un autre domaine : ${foreign.join(', ')}`);

if (dry) {
  console.log(`${urlList.length} page(s) partiraient :\n${urlList.join('\n')}`);
  process.exit(0);
}

const r = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key, keyLocation: `${SITE}/${key}.txt`, urlList }),
});
// 200 = accepté, 202 = accepté, clé en cours de vérification.
if (![200, 202].includes(r.status)) stop(`refus ${r.status} : ${(await r.text()).slice(0, 200)}`);
console.log(`✓ indexnow : ${urlList.length} page(s) signalées (${r.status})`);

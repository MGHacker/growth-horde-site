// Génère vercel.json (en-têtes de sécurité, CSP, cache, anciennes adresses, redirection www → apex).
// La CSP est écrite ici en clair, source par source, pour rester relisible : node scripts/build-vercel-json.mjs
import { writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { THEME_INIT } from '../src/lib/theme.mjs';

// Seul script inline du site : l'initialisation du thème clair/sombre, autorisée par son empreinte.
const themeHash = `'sha256-${createHash('sha256').update(THEME_INIT).digest('base64')}'`;

const csp = {
  'default-src': ["'self'"],
  // Pas de 'unsafe-inline' pour les scripts : Astro sort tout en fichiers (sauf l'init du thème, autorisée par empreinte), le consentement charge les outils.
  // Conséquence pour GTM : ses balises « HTML personnalisé » ne s'exécutent pas, les modèles Google (GA4) oui.
  'script-src': [
    "'self'",
    themeHash,
    'https://www.googletagmanager.com',
    // Hotjar classique (static/script.hotjar.com) et compte migré chez Contentsquare (t.cs.hotjar.io)
    'https://static.hotjar.com', 'https://script.hotjar.com', 'https://*.hotjar.io',
    // Clarity : www.clarity.ms (balise), scripts.clarity.ms et [a-z].clarity.ms (doc Microsoft Learn)
    'https://*.clarity.ms',
  ],
  // Styles inline : CSS critique d'Astro (inlineStylesheets) et feuilles injectées par Hotjar
  'style-src': ["'self'", "'unsafe-inline'", 'https://*.hotjar.com'],
  'img-src': [
    "'self'", 'data:',
    'https://www.googletagmanager.com', 'https://*.google-analytics.com',
    'https://*.hotjar.com', 'https://*.hotjar.io', 'https://*.clarity.ms', 'https://c.bing.com',
  ],
  'font-src': ["'self'", 'https://script.hotjar.com'],
  'connect-src': [
    "'self'",
    'https://mdn.app.n8n.cloud',
    'https://*.google-analytics.com', 'https://*.analytics.google.com', 'https://www.googletagmanager.com', 'https://www.google.com',
    'https://*.hotjar.com', 'https://*.hotjar.io', 'wss://*.hotjar.com',
    'https://*.clarity.ms', 'https://c.bing.com',
  ],
  'frame-src': ['https://calendly.com', 'https://vars.hotjar.com'],
  'form-action': ["'self'", 'https://mdn.app.n8n.cloud'],
  'frame-ancestors': ["'none'"],
  'base-uri': ["'self'"],
  'object-src': ["'none'"],
  'upgrade-insecure-requests': [],
};
const cspValue = Object.entries(csp).map(([k, v]) => [k, ...v].join(' ')).join('; ');

const SITE = 'https://growth-horde.com';
const ANCIENNES_ADRESSES = {
  '/recrutement-freelance': '/rejoindre',
  '/tarifs': '/formules',
  '/a-propos': '/manifeste',
  '/missions-pour-:cible': '/entreprises', // /missions-pour-eti-ge-scaleup et ses variantes
};

const config = {
  $schema: 'https://openapi.vercel.sh/vercel.json',
  framework: 'astro',
  // Un contrôle SEO ou éditorial en échec arrête la mise en ligne : la version précédente reste en place.
  buildCommand: 'npm run build && npm run check:seo && npm run check:copy',
  outputDirectory: 'dist',
  cleanUrls: true,
  trailingSlash: false,
  redirects: [
    // Pages de l'ancien site (Strikingly) encore connues des moteurs. Avant la règle www : une seule redirection, pas deux.
    ...Object.entries(ANCIENNES_ADRESSES).map(([source, page]) => ({ source, destination: SITE + page, permanent: true })),
    // Une seule adresse publique : growth-horde.com. Les déploiements d'aperçu gardent la leur.
    ...['www.growth-horde.com', 'growth-horde.vercel.app'].map((value) => ({ source: '/:path*', has: [{ type: 'host', value }], destination: `${SITE}/:path*`, permanent: true })),
  ],
  headers: [
    {
      source: '/(.*)',
      headers: [
        { key: 'Content-Security-Policy', value: cspValue },
        // Sans includeSubDomains ni preload tant que les sous-domaines (emailing, tracking) ne sont pas vérifiés en HTTPS
        { key: 'Strict-Transport-Security', value: 'max-age=63072000' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=("https://calendly.com")' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
      ],
    },
    { source: '/_assets/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
    { source: '/fonts/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
    { source: '/images/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=86400' }] },
    { source: '/og/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }] },
  ],
};

writeFileSync(new URL('../vercel.json', import.meta.url), JSON.stringify(config, null, 2) + '\n');
console.log('vercel.json écrit, CSP :', cspValue.length, 'caractères');

// Les 10 terrains : libellés et outils repris mot pour mot de growthconsult.net/growth-horde (CLAUDE.md).
export interface TerrainBase {
  code: string; // T01 à T10
  slug: string;
  nom: string;
  outils: string;
  terme: string; // forme courte, pour les boutons : « Trouver mon freelance {terme} »
  metier: string; // nom du métier tel que les entreprises le cherchent, pour les titres : « {metier} senior »
  h1?: string; // titre de la page, quand le métier est trop long
}

export const TERRAINS: TerrainBase[] = [
  { code: 'T01', slug: 'paid-ads', nom: 'Paid ads', outils: 'Google, Meta, LinkedIn, TikTok Ads', terme: 'paid ads', metier: 'freelance paid ads' },
  { code: 'T02', slug: 'seo-geo', nom: 'SEO et GEO', outils: 'Google et moteurs de réponse IA', terme: 'SEO et GEO', metier: 'freelance SEO et GEO' },
  { code: 'T03', slug: 'outbound', nom: 'Outbound', outils: 'cold email, LinkedIn, séquences, prise de RDV', terme: 'outbound', metier: 'freelance outbound' },
  { code: 'T04', slug: 'growth-engineering', nom: 'Growth engineering', outils: "expériences, scraping, boucles d'acquisition", terme: 'growth engineering', metier: 'growth engineer freelance' },
  { code: 'T05', slug: 'automatisation-ia', nom: 'Automatisation et IA', outils: 'n8n, agents IA, workflows', terme: 'automatisation et IA', metier: 'freelance automatisation et IA' },
  { code: 'T06', slug: 'contenu-copywriting', nom: 'Contenu et copywriting', outils: 'copy de conversion, contenu SEO, newsletters', terme: 'contenu et copywriting', metier: 'copywriter freelance' },
  { code: 'T07', slug: 'crea-video', nom: 'Créa et vidéo', outils: 'créas pub, motion, montage, thumbnails', terme: 'créa et vidéo', metier: 'monteur vidéo ou motion designer freelance', h1: 'Monteur vidéo et motion designer' },
  { code: 'T08', slug: 'data-cro', nom: 'Data et CRO', outils: 'tracking, dashboards, A/B tests, funnels', terme: 'data et CRO', metier: 'consultant data et CRO freelance' },
  { code: 'T09', slug: 'social-media', nom: 'Social media', outils: 'LinkedIn, Instagram, TikTok, communauté', terme: 'social media', metier: 'social media manager freelance' },
  { code: 'T10', slug: 'developpement-web', nom: 'Développement web', outils: 'Webflow, Next.js, intégrations API', terme: 'développement web', metier: 'développeur web freelance' },
];

// Majuscule initiale, sauf pour les noms d'outils écrits en minuscules (n8n).
export const cap = (s: string) => (/^n8n/.test(s) ? s : s.charAt(0).toUpperCase() + s.slice(1));

export const terrainBySlug = (slug: string) => TERRAINS.find((t) => t.slug === slug);

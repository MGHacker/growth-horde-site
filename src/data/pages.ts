// Registre des pages : sitemap, images Open Graph (une par page indexable).
import { TERRAINS } from './terrains';

// Majuscule initiale, sauf pour les noms d'outils écrits en minuscules (n8n).
const cap = (s: string) => (/^n8n/.test(s) ? s : s.charAt(0).toUpperCase() + s.slice(1));

export type Piste = 'entreprises' | 'freelances' | 'les-deux';
export interface PageInfo {
  path: string;
  og: string;
  ogTitle: string;
  ogRed?: string; // fragment du titre en rouge
  ogSub: string;
  piste: Piste;
  kicker?: string;
  index: boolean;
}

export const PAGES: PageInfo[] = [
  { path: '/', og: 'accueil', ogTitle: 'Des freelances growth seniors,', ogRed: 'sélectionnés un par un.', ogSub: 'Sur fiche, puis en visio, sur 10 terrains. Par Mehdi Naceri.', piste: 'les-deux', index: true },
  { path: '/entreprises', og: 'entreprises', ogTitle: 'Un freelance growth senior,', ogRed: 'choisi pour vous.', ogSub: '20 minutes en visio, zéro engagement. Réponse sous deux jours ouvrés.', piste: 'entreprises', index: true },
  { path: '/rejoindre', og: 'rejoindre', ogTitle: 'Freelance growth senior ?', ogRed: 'Des missions qui collent.', ogSub: 'Une fiche de deux minutes. Entrée gratuite, zéro exclusivité.', piste: 'freelances', index: true },
  { path: '/terrains', og: 'terrains', ogTitle: '10 terrains', ogRed: 'de chasse.', ogSub: 'Paid ads, SEO et GEO, outbound, automatisation et IA, data et CRO…', piste: 'les-deux', index: true },
  ...TERRAINS.map((t): PageInfo => ({
    path: `/terrains/${t.slug}`,
    og: `terrain-${t.slug}`,
    ogTitle: 'Freelance',
    ogRed: `${t.nom} senior`,
    ogSub: `Sélectionnés sur fiche, puis en visio. ${cap(t.outils)}.`,
    piste: 'les-deux',
    kicker: `Terrain ${t.code.slice(1)} / 10`,
    index: true,
  })),
  { path: '/formules', og: 'formules', ogTitle: 'Deux formules,', ogRed: "zéro frais d'entrée.", ogSub: 'Pilotée ou placée, au TJM ou au forfait. La commission est écrite dans le contrat.', piste: 'les-deux', index: true },
  { path: '/manifeste', og: 'manifeste', ogTitle: 'Le manifeste', ogRed: 'de la Horde.', ogSub: 'Cinq règles, les mêmes des deux côtés. Signé Mehdi Naceri.', piste: 'les-deux', index: true },
  { path: '/mentions-legales', og: 'accueil', ogTitle: '', ogSub: '', piste: 'les-deux', index: true },
  { path: '/confidentialite', og: 'accueil', ogTitle: '', ogSub: '', piste: 'les-deux', index: true },
];

export const ogPages = () => {
  const seen = new Set<string>();
  return PAGES.filter((p) => p.ogTitle && !seen.has(p.og) && seen.add(p.og));
};

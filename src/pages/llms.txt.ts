// llms.txt : résumé du site pour les moteurs de réponse IA (format https://llmstxt.org).
import type { APIRoute } from 'astro';
import { TERRAINS, cap } from '../data/terrains';
import { SITE, LIENS } from '../config';

export const GET: APIRoute = () => {
  const u = SITE.url;
  const txt = `# Growth Horde

> Collectif de freelances growth seniors, humains, sélectionnés un par un par Mehdi Naceri (Growth Consult), sur fiche puis en visio. Pas une plateforme, pas une marketplace : chaque mise en relation est décidée par Mehdi.

Garant : Mehdi Naceri, freelance growth depuis 2012, CEO de Growth Consult (280+ clients accompagnés, 2 750+ personnes formées).
Promesse entreprise : un profil fiable, vite. Promesse freelance : des missions qui collent.
Zone : à distance par défaut, France, Belgique, Suisse, Luxembourg ou full remote.

## Entreprises
- [Trouver un freelance growth senior](${u}/entreprises) : 20 minutes en visio pour décrire le besoin (terrain, périmètre, budget, rythme), sélection parmi des profils déjà vus en visio, rencontre à trois avant signature, cadre écrit avant le premier jour. Zéro engagement, réponse sous deux jours ouvrés.
- [Décrire son besoin par écrit](${u}/entreprises/besoin) : trois minutes, sans appel, lu par Mehdi, réponse sous deux jours ouvrés.
- [Formules et tarifs](${u}/formules) : formule pilotée (Growth Consult facture le client, le freelance touche 80 % du prix HT) ou placée (contrat direct, 10 % HT des factures versés à Growth Consult pendant 12 mois, 50 € HT par jour pour une ESN). Au TJM ou au forfait. Zéro frais d'entrée, non-contournement de 12 mois.

## Freelances
- [Rejoindre la Horde](${u}/rejoindre) : fiche de deux minutes, visio, réponse sous deux jours ouvrés avec la raison. Entrée gratuite, zéro exclusivité, le freelance garde son statut, ses clients et son TJM.
- [Le manifeste](${u}/manifeste) : cinq règles (franchise, preuve avant promesse, l'argent sur la table, système plutôt que hack, loyauté).

## Les 10 terrains
${TERRAINS.map((t) => `- [${cap(t.metier)} senior](${u}/terrains/${t.slug}) : ${t.outils}.`).join('\n')}

## Contact
- Email : ${SITE.email}
- Site mère : [Growth Consult](${LIENS.growthConsult})
`;
  return new Response(txt, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};

// Constantes du site : liens, intégrations et identifiants de mesure.
// Les identifiants viennent des variables d'environnement (Vercel) : sans valeur, rien ne se charge.

const env = import.meta.env;

export const SITE = {
  name: 'Growth Horde',
  url: 'https://growth-horde.com',
  locale: 'fr-FR',
  signature: 'La croissance ne se hacke pas. Elle se construit.',
  promesseEntreprise: 'Un profil fiable, vite.',
  promesseFreelance: 'Des missions qui collent.',
  email: 'contact@growthconsult.net',
  telephone: '06 23 69 18 56',
  telephoneE164: '+33623691856',
  adresse: '122 rue Ambroise Croizat, 93700 Drancy',
} as const;

export const LIENS = {
  growthConsult: 'https://growthconsult.net',
  growthConsultAPropos: 'https://growthconsult.net/a-propos',
  avisClients: 'https://growthconsult.net/avis-clients',
  linkedinMehdi: 'https://www.linkedin.com/in/mehdi-naceri-dali-growthmarketer/',
  youtube: 'https://www.youtube.com/@GrowthLoupe',
  ledGrowth: 'https://ledgrowth.substack.com/',
  formations: 'https://growthloupe.com',
  ressources: 'https://growthconsult.net/ressources/',
  blog: 'https://growthconsult.net/blog',
} as const;

const CALENDLY_BASE =
  'https://calendly.com/growth-consult-mehdi/growth-horde-votre-besoin-en-freelance-20-min';

// Paramètres d'embed : bannière RGPD Calendly masquée (notre bannière gère le consentement),
// couleurs alignées sur la palette (texte rouge #C21A12 qui passe l'AA).
export const CALENDLY = {
  url: CALENDLY_BASE,
  embedParams: {
    hide_gdpr_banner: '1',
    hide_event_type_details: '1',
    primary_color: 'c21a12',
    text_color: '15120b',
    background_color: 'fbf9f1',
    embed_domain: 'growth-horde.com',
    embed_type: 'Inline',
  },
} as const;

// Fermeture de l'agenda, relevée dans Calendly le 22/12/2026 (aucun créneau du 24/12 au 03/01, entreprises et freelances).
// À changer ici à la prochaine fermeture : les avis disparaissent d'eux-mêmes à la date de reprise.
export const FERMETURE = {
  reprise: '2027-01-04T00:00:00+01:00',
  entreprises: 'Agenda fermé du 24 décembre au 3 janvier. Premiers créneaux ensuite : lundi 4 janvier.',
  freelances: 'Les prochaines visios ont lieu à partir du lundi 4 janvier.',
} as const;

export const FORMULAIRES = {
  // Webhook du workflow n8n « Growth Horde · Candidature site ».
  candidature:
    env.PUBLIC_N8N_WEBHOOK_URL || 'https://mdn.app.n8n.cloud/webhook/growth-horde-candidature',
} as const;

// Besoin d'entreprise par écrit : un email à trous. Il ne dépend d'aucun robot, donc il marche même quand n8n est à l'arrêt.
export const BESOIN_PAR_EMAIL = `mailto:${SITE.email}?subject=${encodeURIComponent('Mon besoin en freelance growth')}&body=${encodeURIComponent([
  'Bonjour Mehdi,', '',
  'Voici mon besoin en freelance growth.', '',
  'Mon entreprise :',
  'Le terrain (paid ads, SEO, outbound, automatisation…) :',
  'Ce que je veux obtenir :',
  'Le budget (TJM ou forfait) :',
  'Le rythme et la durée :',
  'La date de début :', '',
].join('\r\n'))}`;

// Identifiant mal collé (espaces, adresse, balise entière) : on garde la partie utile, sinon le build s'arrête.
// Sans ce contrôle, la mesure resterait muette sans aucune erreur visible.
function identifiant(nom: string, valeur: string | undefined, motif: RegExp): string {
  const brut = (valeur || '').trim();
  if (!brut) return '';
  const trouve = brut.match(motif);
  if (!trouve) throw new Error(`${nom} : format inattendu (« ${brut.slice(0, 60)} »)`);
  return trouve[1] ?? trouve[0];
}

const gtm = identifiant('PUBLIC_GTM_ID', env.PUBLIC_GTM_ID, /GTM-[A-Z0-9]{4,12}/);
const ga4 = identifiant('PUBLIC_GA4_ID', env.PUBLIC_GA4_ID, /G-[A-Z0-9]{6,14}/);

export const MESURE = {
  gtm,
  // GTM charge lui-même GA4 : les deux ensemble compteraient chaque page deux fois.
  ga4: gtm ? '' : ga4,
  hotjar: identifiant('PUBLIC_HOTJAR_ID', env.PUBLIC_HOTJAR_ID, /^\d{5,9}$/),
  clarity: identifiant('PUBLIC_CLARITY_ID', env.PUBLIC_CLARITY_ID, /(?:^|\/tag\/)([a-z0-9]{8,14})$/),
  gscVerification: identifiant('PUBLIC_GSC_VERIFICATION', env.PUBLIC_GSC_VERIFICATION, /(?:content=["'])?([\w-]{6,})["']?\s*(?:\/?>)?$/),
} as const;

// Production = déploiement de production Vercel. En preview, les [À FOURNIR : …] restent visibles.
export const IS_PROD = process.env.VERCEL_ENV === 'production';

export const NAV = [
  { href: '/terrains', label: 'Terrains' },
  { href: '/formules', label: 'Formules' },
  { href: '/manifeste', label: 'Manifeste' },
] as const;

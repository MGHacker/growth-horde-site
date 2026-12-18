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
    hide_event_type_details: '0',
    primary_color: 'c21a12',
    text_color: '15120b',
    background_color: 'fbf9f1',
    embed_domain: 'growth-horde.com',
    embed_type: 'Inline',
  },
} as const;

export const FORMULAIRES = {
  // Webhook du workflow n8n « Growth Horde · Candidature site ».
  candidature:
    env.PUBLIC_N8N_WEBHOOK_URL || 'https://mdn.app.n8n.cloud/webhook/growth-horde-candidature',
  // Formulaire n8n « Déposer une mission » : le lien n'apparaît que s'il est renseigné.
  brief: env.PUBLIC_BRIEF_FORM_URL || '',
} as const;

export const MESURE = {
  gtm: env.PUBLIC_GTM_ID || '',
  ga4: env.PUBLIC_GA4_ID || '',
  hotjar: env.PUBLIC_HOTJAR_ID || '',
  clarity: env.PUBLIC_CLARITY_ID || '',
  gscVerification: env.PUBLIC_GSC_VERIFICATION || '',
} as const;

// Production = déploiement de production Vercel. En preview, les [À FOURNIR : …] restent visibles.
export const IS_PROD = process.env.VERCEL_ENV === 'production';

export const NAV = [
  { href: '/terrains', label: 'Terrains' },
  { href: '/formules', label: 'Formules' },
  { href: '/manifeste', label: 'Manifeste' },
] as const;

// Données structurées JSON-LD (Organization, WebSite, Person, Service, FAQPage, BreadcrumbList).
import { SITE, LIENS } from '../config';

const ORG_ID = `${SITE.url}/#organisation`;
const SITE_ID = `${SITE.url}/#site`;
const GC_ID = 'https://growthconsult.net/#org';
const MEHDI_ID = 'https://growthconsult.net/a-propos#mehdi';

// Texte brut pour le JSON-LD : une espace à la place des balises de bloc, rien à la place des
// balises en ligne (sinon « formules</a>. » devient « formules . »).
const stripHtml = (html: string) =>
  html
    .replace(/<br\s*\/?>|<\/(?:p|li|ul|ol|div|h[1-6])>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();

export const organization = () => ({
  '@type': 'Organization',
  '@id': ORG_ID,
  name: 'Growth Horde',
  alternateName: 'La Growth Horde',
  url: SITE.url,
  logo: { '@type': 'ImageObject', url: `${SITE.url}/images/logo-512.png`, width: 512, height: 512 },
  description: 'Collectif de freelances growth seniors, humains, sélectionnés un par un par Mehdi Naceri (Growth Consult), sur fiche puis en visio.',
  slogan: SITE.signature,
  foundingDate: '2022',
  founder: { '@id': MEHDI_ID },
  parentOrganization: { '@type': 'Organization', '@id': GC_ID, name: 'Growth Consult', url: LIENS.growthConsult },
  areaServed: ['FR', 'BE', 'CH', 'LU'],
  knowsLanguage: 'fr',
  contactPoint: { '@type': 'ContactPoint', contactType: 'customer service', email: SITE.email, telephone: SITE.telephoneE164, availableLanguage: 'fr' },
});

export const website = () => ({
  '@type': 'WebSite',
  '@id': SITE_ID,
  url: SITE.url,
  name: 'Growth Horde',
  inLanguage: SITE.locale,
  publisher: { '@id': ORG_ID },
});

export const person = () => ({
  '@type': 'Person',
  '@id': MEHDI_ID,
  name: 'Mehdi Naceri',
  jobTitle: 'Freelance growth, CEO de Growth Consult',
  image: `${SITE.url}/images/mehdi-600.jpg`,
  url: LIENS.growthConsultAPropos,
  worksFor: { '@id': GC_ID },
  sameAs: [LIENS.linkedinMehdi, LIENS.youtube],
});

export const service = (o: { name: string; description: string; path: string; audience: string; serviceType?: string }) => ({
  '@type': 'Service',
  '@id': `${SITE.url}${o.path}#service`,
  name: o.name,
  description: o.description,
  url: `${SITE.url}${o.path}`,
  serviceType: o.serviceType ?? 'Sélection de freelances growth seniors',
  provider: { '@id': ORG_ID },
  areaServed: ['FR', 'BE', 'CH', 'LU'],
  audience: { '@type': 'Audience', audienceType: o.audience },
});

export const faqPage = (path: string, items: { q: string; a: string }[]) => ({
  '@type': 'FAQPage',
  '@id': `${SITE.url}${path}#faq`,
  mainEntity: items.map((it) => ({
    '@type': 'Question',
    name: it.q,
    acceptedAnswer: { '@type': 'Answer', text: stripHtml(it.a) },
  })),
});

export const breadcrumb = (items: { name: string; href: string }[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: it.name,
    item: `${SITE.url}${it.href === '/' ? '' : it.href}`,
  })),
});

export const graph = (nodes: object[]) => JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).replace(/</g, '\\u003c');

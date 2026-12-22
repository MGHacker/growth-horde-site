// Attribution : UTM gardés pendant la visite et canal d'arrivée déduit (support payé, source, puis site d'où vient le visiteur).
export type Utm = Partial<Record<'utm_source' | 'utm_medium' | 'utm_campaign' | 'utm_content' | 'utm_term', string>>;

export function getUtm(): Utm {
  const p = new URLSearchParams(location.search);
  if (p.get('utm_source')) {
    const out: Utm = {};
    (['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const).forEach((k) => {
      const v = p.get(k);
      if (v) out[k] = v.slice(0, 120);
    });
    return out;
  }
  try { return JSON.parse(sessionStorage.getItem('gh_utm') || '{}') as Utm; } catch { return {}; }
}

// Référent externe : celui gardé en session (si la mesure est acceptée), sinon celui de la page courante.
// Un référent interne (navigation sur le site) ne compte pas.
export function getReferrer(): string {
  const externe = document.referrer && !document.referrer.startsWith(location.origin) ? document.referrer : '';
  try { return sessionStorage.getItem('gh_ref') || externe || 'direct'; } catch { return externe || 'direct'; }
}

// L'ordre compte : gemini.google.com est une IA, mail.google.com un email, et « google » seul un moteur de recherche.
const CANAUX: [string, RegExp][] = [
  ['linkedin', /linkedin|lnkd/],
  ['youtube', /youtu\.?be/],
  ['ia', /chatgpt|openai|perplexity|claude|gemini|copilot|mistral/],
  ['email', /emelia|newsletter|substack|ledgrowth|brevo|e-?mail|\bmail\.|outlook\./],
  ['seo', /google|bing|duckduck|qwant|ecosia|yahoo|organic/],
  ['social', /instagram|facebook|\bfb\b|\bmeta\b|tiktok|twitter|threads|\bt\.co\b|\bx\.com\b/],
];
const canalDe = (texte: string): string | undefined => CANAUX.find(([, re]) => re.test(texte))?.[0];

export function getCanal(): string {
  const utm = getUtm();
  const source = (utm.utm_source || '').toLowerCase();
  const support = (utm.utm_medium || '').toLowerCase();
  if (source) {
    // Un clic payé reste une publicité, même quand la source est Google ou LinkedIn.
    if (/cpc|ppc|paid|\bads?\b|display/.test(support) || /\bads?\b|cpc|paid/.test(source)) return 'ads';
    if (/e-?mail|newsletter/.test(support)) return 'email';
    return canalDe(source) ?? 'referral';
  }
  // Canal transmis par la page précédente du site (?src=linkedin), quand rien n'est stocké.
  const src = new URLSearchParams(location.search).get('src') || '';
  if (src === 'ads' || src === 'referral' || CANAUX.some(([nom]) => nom === src)) return src;
  const ref = getReferrer().toLowerCase();
  if (ref === 'direct') return 'inconnu';
  let hote = ref;
  try { hote = new URL(ref).host; } catch { /* référent illisible : on teste le texte entier */ }
  return canalDe(hote) ?? 'referral';
}

// Au clic sur un lien interne :
// 1) vers la page déjà ouverte, on garde son adresse : elle défile au lieu de se recharger, et une fiche commencée n'est pas vidée ;
// 2) vers une autre page, la source d'arrivée suit dans l'adresse quand rien n'est stocké (pas d'accord pour la mesure).
export function suivreLesLiens(porterLaSource: boolean): void {
  const utm = getUtm();
  const canal = getCanal();
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="/"]');
    if (!a) return;
    const u = new URL(a.href);
    if (u.pathname === location.pathname) {
      if (u.search) return;
      if (!u.hash) u.hash = 'contenu'; // lien sans ancre : retour en haut de la page, sans la recharger
      u.search = location.search;
      a.href = u.toString();
      a.closest('details')?.removeAttribute('open'); // menu mobile : il se referme, comme lors d'un changement de page
      return;
    }
    // Le terrain d'où vient l'entreprise suit jusqu'au besoin par écrit, où il est présélectionné.
    const terrain = new URLSearchParams(location.search).get('terrain');
    if (terrain && u.pathname === '/entreprises/besoin') { u.searchParams.set('terrain', terrain); a.href = u.toString(); }
    if (!porterLaSource) return;
    if (utm.utm_source) Object.entries(utm).forEach(([k, v]) => { if (v && !u.searchParams.has(k)) u.searchParams.set(k, v); });
    else if (canal !== 'inconnu' && !u.searchParams.has('src')) u.searchParams.set('src', canal);
    else return;
    a.href = u.toString();
  }, true);
}

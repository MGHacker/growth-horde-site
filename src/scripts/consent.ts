// Consentement (Consent Mode v2, mode basique) : aucun outil de mesure ne se charge avant un oui.
// Deux catégories : « mesure d'audience » (GA4, GTM) et « analyse des sessions » (Hotjar, Microsoft Clarity).
import { track } from './track';
import { oublierAttribution, persistAttribution } from './utm';

type Choice = { analytics: boolean; sessions: boolean; tools?: string; ts: number };
type Config = { ga4?: string; gtm?: string; hotjar?: string; clarity?: string };

const KEY = 'gh_consent_v1';
const MAX_AGE_MS = 1000 * 60 * 60 * 24 * 182; // le choix est redemandé au bout de 6 mois

window.dataLayer = window.dataLayer || [];
function gtag(..._args: unknown[]) {
  // gtag attend l'objet arguments, pas un tableau
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer.push(arguments);
}
window.gtag = window.gtag || gtag;
window.gtag('consent', 'default', {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  analytics_storage: 'denied',
  functionality_storage: 'denied',
  personalization_storage: 'denied',
  security_storage: 'granted',
});

const root = document.querySelector<HTMLElement>('[data-consent]');
const cfg: Config = root ? { ...root.dataset } : {};
let loaded = { analytics: false, sessions: false };
// Seuls les outils réellement branchés comptent : un accord ne vaut que pour ce que la bannière a présenté.
const has = { analytics: Boolean(cfg.ga4 || cfg.gtm), sessions: Boolean(cfg.hotjar || cfg.clarity) };
const outils = (['ga4', 'gtm', 'hotjar', 'clarity'] as const).filter((t) => cfg[t]);
let declencheur: HTMLElement | null = null;

function readChoice(): Choice | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const c = JSON.parse(raw) as Choice;
    if (!c.ts || Date.now() - c.ts > MAX_AGE_MS) return null;
    // Outil ajouté depuis l'accord : on redemande (CNIL : accord requis pour chaque nouvelle finalité).
    const connus = (c.tools || '').split(',');
    if ((c.analytics || c.sessions) && outils.some((t) => !connus.includes(t))) return null;
    return c;
  } catch {
    return null;
  }
}

function saveChoice(analytics: boolean, sessions: boolean): Choice {
  const c = { analytics, sessions, tools: outils.join(','), ts: Date.now() };
  try { localStorage.setItem(KEY, JSON.stringify(c)); } catch { /* stockage indisponible : choix valable pour la page */ }
  return c;
}

function loadScript(src: string): void {
  const s = document.createElement('script');
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

function enableAnalytics(): void {
  if (loaded.analytics) return;
  loaded.analytics = true;
  persistAttribution();
  window.gtag?.('consent', 'update', { analytics_storage: 'granted' });
  if (cfg.ga4) {
    loadScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(cfg.ga4)}`);
    window.gtag?.('js', new Date());
    // Durée de vie des cookies GA4 limitée à 13 mois (recommandation CNIL)
    window.gtag?.('config', cfg.ga4, { cookie_expires: 60 * 60 * 24 * 395 });
  }
  if (cfg.gtm) {
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    loadScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(cfg.gtm)}`);
  }
}

function enableSessions(): void {
  if (loaded.sessions) return;
  loaded.sessions = true;
  if (cfg.hotjar) {
    const hj = function (...args: unknown[]) { (hj.q = hj.q || []).push(args); } as NonNullable<Window['hj']>;
    window.hj = window.hj || hj;
    window._hjSettings = { hjid: Number(cfg.hotjar), hjsv: 6 };
    loadScript(`https://static.hotjar.com/c/hotjar-${encodeURIComponent(cfg.hotjar)}.js?sv=6`);
  }
  if (cfg.clarity) {
    const cl = function (...args: unknown[]) { (cl.q = cl.q || []).push(args); } as NonNullable<Window['clarity']>;
    window.clarity = window.clarity || cl;
    loadScript(`https://www.clarity.ms/tag/${encodeURIComponent(cfg.clarity)}`);
    window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
  }
}

// Refus ou retrait : on efface ce que les outils de la catégorie refusée ont déposé sur le site.
const TRACES = {
  analytics: { cookies: ['_ga', '_gid', '_gat'], session: [] as string[] },
  sessions: { cookies: ['_hj', '_clck', '_clsk'], session: ['_cltk', 'hjViewportId'] },
};
function clearTraces(cat: keyof typeof TRACES): void {
  const prefixes = TRACES[cat].cookies;
  try { TRACES[cat].session.forEach((k) => sessionStorage.removeItem(k)); } catch { /* stockage indisponible */ }
  const host = location.hostname;
  const domains = [host, `.${host}`, `.${host.split('.').slice(-2).join('.')}`];
  document.cookie.split(';').forEach((c) => {
    const name = c.split('=')[0].trim();
    if (!prefixes.some((p) => name.startsWith(p))) return;
    domains.forEach((d) => { document.cookie = `${name}=; Max-Age=0; path=/; domain=${d}`; });
    document.cookie = `${name}=; Max-Age=0; path=/`;
  });
}

function apply(c: Choice): void {
  if (c.analytics) enableAnalytics();
  if (c.sessions) enableSessions();
}

function show(customize = false, depuis: HTMLElement | null = null): void {
  if (!root) return;
  declencheur = depuis;
  const c = readChoice();
  const a = root.querySelector<HTMLInputElement>('[name="consent-analytics"]');
  const s = root.querySelector<HTMLInputElement>('[name="consent-sessions"]');
  if (a) a.checked = c?.analytics ?? false;
  if (s) s.checked = c?.sessions ?? false;
  root.hidden = false;
  root.toggleAttribute('open', true);
  const panel = root.querySelector<HTMLElement>('[data-consent-panel]');
  if (panel) panel.hidden = !customize;
  root.querySelector('[data-consent-action="customize"]')?.setAttribute('aria-expanded', String(customize));
  // À l'arrivée, on ne prend pas le focus : Espace ou Entrée vaudrait refus. Il n'y entre que si le visiteur ouvre lui-même le panneau.
  if (depuis) root.querySelector<HTMLElement>('[data-consent-panel] input')?.focus({ preventScroll: true });
}

function hide(): void {
  if (!root) return;
  root.hidden = true;
  root.removeAttribute('open');
  declencheur?.focus({ preventScroll: true });
  declencheur = null;
}

function decide(analytics: boolean, sessions: boolean): void {
  const c = saveChoice(analytics && has.analytics, sessions && has.sessions);
  hide();
  if (!c.analytics) {
    // Coupe GA4 avant tout : sans cela, il envoie encore un signal « G100 » au rechargement.
    [cfg.ga4, ...Object.keys((window as { google_tag_manager?: object }).google_tag_manager || {})]
      .forEach((id) => { if (id?.startsWith('G-')) (window as unknown as Record<string, unknown>)[`ga-disable-${id}`] = true; });
    window.gtag?.('consent', 'update', { analytics_storage: 'denied' });
    clearTraces('analytics');
    oublierAttribution();
  }
  if (!c.sessions) clearTraces('sessions');
  if ((loaded.analytics && !c.analytics) || (loaded.sessions && !c.sessions)) { location.reload(); return; }
  apply(c);
  track('consent_update', { analytics: c.analytics, sessions: c.sessions });
}

if (root) {
  root.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-consent-action]');
    if (!btn) return;
    const action = btn.dataset.consentAction;
    if (action === 'accept') decide(true, true);
    else if (action === 'refuse') decide(false, false);
    else if (action === 'customize') {
      const panel = root.querySelector<HTMLElement>('[data-consent-panel]');
      if (panel) { panel.hidden = false; btn.setAttribute('aria-expanded', 'true'); panel.querySelector<HTMLInputElement>('input')?.focus(); }
    } else if (action === 'save') {
      const a = root.querySelector<HTMLInputElement>('[name="consent-analytics"]')?.checked ?? false;
      const s = root.querySelector<HTMLInputElement>('[name="consent-sessions"]')?.checked ?? false;
      decide(a, s);
    }
  });
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && readChoice()) hide();
  });
  const existing = readChoice();
  if (existing) apply(existing);
  else show(false);
}

document.querySelectorAll<HTMLElement>('[data-consent-open]').forEach((el) => {
  el.addEventListener('click', () => show(true, el));
});

// Page rendue par le retour arrière du navigateur : on applique le choix fait entre-temps.
window.addEventListener('pageshow', (e) => {
  if (!e.persisted || !root) return;
  const c = readChoice();
  if ((loaded.analytics && !c?.analytics) || (loaded.sessions && !c?.sessions)) location.reload();
  else if (c) { hide(); apply(c); }
});

// Clics mesurés : tout lien ou bouton portant data-event.
document.addEventListener('click', (e) => {
  const el = (e.target as HTMLElement).closest<HTMLElement>('[data-event]');
  if (!el) return;
  const href = el.getAttribute('href') || undefined;
  track(el.dataset.event as string, { link_url: href, link_text: el.textContent?.trim().slice(0, 80) });
});

import { suivreLesLiens } from './attribution';

// Attribution : garde les UTM et le référent de la page d'arrivée pendant la visite (sessionStorage),
// uniquement si le visiteur a accepté la mesure d'audience. Sans accord, rien n'est stocké :
// l'attribution se fait alors sur l'URL et le référent de la page courante, au moment de l'envoi.
const KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const;
const CONSENT_KEY = 'gh_consent_v1';

function mesureAcceptee(): boolean {
  try {
    const c = JSON.parse(localStorage.getItem(CONSENT_KEY) || 'null') as { analytics?: boolean; ts?: number } | null;
    return Boolean(c && c.analytics && c.ts && Date.now() - c.ts < 1000 * 60 * 60 * 24 * 182);
  } catch {
    return false;
  }
}

export function persistAttribution(): void {
  try {
    const p = new URLSearchParams(location.search);
    if (p.get('utm_source')) {
      const kept: Record<string, string> = {};
      KEYS.forEach((k) => { const v = p.get(k); if (v) kept[k] = v.slice(0, 120); });
      sessionStorage.setItem('gh_utm', JSON.stringify(kept));
    }
    if (!sessionStorage.getItem('gh_ref') && document.referrer && !document.referrer.startsWith(location.origin)) {
      sessionStorage.setItem('gh_ref', document.referrer.slice(0, 300));
    }
  } catch { /* stockage indisponible */ }
}

// Retrait ou refus : la source gardée pendant la visite disparaît aussi.
export function oublierAttribution(): void {
  try { sessionStorage.removeItem('gh_utm'); sessionStorage.removeItem('gh_ref'); } catch { /* stockage indisponible */ }
}

const mesure = mesureAcceptee();
if (mesure) persistAttribution();
suivreLesLiens(!mesure);

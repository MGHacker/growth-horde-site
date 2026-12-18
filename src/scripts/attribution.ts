// Attribution : UTM gardés pendant la visite et canal déduit comme sur growthconsult.net.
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

// Même règle que le site mère : UTM d'abord, puis référent.
export function getCanal(): string {
  const utm = (getUtm().utm_source || '').toLowerCase();
  const ref = getReferrer().toLowerCase();
  if (utm) {
    if (/(linkedin|lnkd)/.test(utm)) return 'linkedin';
    if (/(google|bing|duckduck|organic)/.test(utm)) return 'seo';
    if (/(ads|cpc|paid|meta|facebook|instagram|tiktok)/.test(utm)) return 'ads';
    return 'inconnu';
  }
  if (ref && ref !== 'direct') {
    if (/linkedin/.test(ref)) return 'linkedin';
    if (/(google|bing|duckduck)/.test(ref)) return 'seo';
    return 'referral';
  }
  return 'inconnu';
}

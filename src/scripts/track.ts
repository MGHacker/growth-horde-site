// Mesure : envoie un événement à GTM (dataLayer) et à GA4 (gtag) s'ils sont chargés.
// Sans consentement, rien n'est chargé : l'événement reste dans dataLayer et n'est envoyé nulle part.

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag?: (...args: unknown[]) => void;
    hj?: ((...args: unknown[]) => void) & { q?: unknown[] };
    _hjSettings?: { hjid: number; hjsv: number };
    clarity?: ((...args: unknown[]) => void) & { q?: unknown[] };
  }
}

export function track(event: string, params: Record<string, unknown> = {}): void {
  const payload = { page_path: location.pathname, ...params };
  // Un seul chemin : GTM lit aussi gtag('event') dans dataLayer, les deux ensemble déclenchent chaque balise deux fois.
  if (document.querySelector<HTMLElement>('[data-consent]')?.dataset.gtm) (window.dataLayer = window.dataLayer || []).push({ event, ...payload });
  else window.gtag?.('event', event, payload);
}

export {};

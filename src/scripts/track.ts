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
  window.dataLayer = window.dataLayer || [];
  const payload = { page_path: location.pathname, ...params };
  window.dataLayer.push({ event, ...payload });
  if (typeof window.gtag === 'function') window.gtag('event', event, payload);
}

export {};

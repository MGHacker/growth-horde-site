// Calendly : façade légère. L'iframe, et donc les traceurs de Calendly, ne se charge qu'au clic
// sur « Voir les créneaux disponibles ». La façade informe juste avant : ce clic vaut accord (CNIL, contenus tiers).
// Événements : book_call_click (clic sur le bouton, mesuré via data-event), calendly_booked (créneau réservé), puis page merci.
import { track } from './track';
import { getCanal, getUtm } from './attribution';

const ORIGIN = 'https://calendly.com';

document.querySelectorAll<HTMLElement>('[data-calendly]').forEach((box) => {
  const base = box.dataset.src as string;
  const merci = box.dataset.merci || '/entreprises/merci';
  const holder = box.querySelector<HTMLElement>('[data-calendly-frame]');
  let iframe: HTMLIFrameElement | null = null;
  let reserve = false;

  const buildUrl = () => {
    const url = new URL(base);
    const utm = getUtm();
    const canal = getCanal();
    // Sans UTM, le canal déduit du référent (linkedin, seo…) vaut mieux qu'un « growth-horde.com » identique pour tous.
    url.searchParams.set('utm_source', utm.utm_source || (canal !== 'inconnu' ? canal : 'growth-horde.com'));
    url.searchParams.set('utm_medium', utm.utm_medium || 'site');
    url.searchParams.set('utm_campaign', utm.utm_campaign || 'growth-horde');
    url.searchParams.set('utm_content', utm.utm_content || location.pathname.replace(/^\//, '') || 'accueil');
    // Terrain d'origine (?terrain=slug depuis une page terrain) : Mehdi voit quelle page remplit son agenda
    const terrain = new URLSearchParams(location.search).get('terrain');
    if (utm.utm_term) url.searchParams.set('utm_term', utm.utm_term);
    else if (terrain && /^[a-z-]+$/.test(terrain)) url.searchParams.set('utm_term', `terrain-${terrain}`);
    return url.toString();
  };

  const load = () => {
    if (iframe || !holder) return;
    iframe = document.createElement('iframe');
    iframe.src = buildUrl();
    iframe.title = 'Réserver 20 minutes avec Mehdi Naceri (agenda Calendly)';
    iframe.loading = 'eager';
    iframe.setAttribute('allow', 'payment');
    holder.appendChild(iframe);
    box.classList.add('is-loaded');
    // La façade disparaît avec le bouton qui avait le focus : on le confie à l'agenda (navigation clavier).
    iframe.focus({ preventScroll: true });
  };

  box.querySelectorAll<HTMLElement>('[data-calendly-load]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return; // le visiteur demande un nouvel onglet : on le laisse faire
      e.preventDefault();
      load();
    });
  });
  // Lien « nouvel onglet » : mêmes repères de source que l'agenda intégré, sans les réglages d'affichage de l'iframe.
  box.querySelectorAll<HTMLAnchorElement>('a[data-calendly-direct]').forEach((a) => {
    const u = new URL(buildUrl());
    ['hide_gdpr_banner', 'hide_event_type_details', 'primary_color', 'text_color', 'background_color', 'embed_domain', 'embed_type'].forEach((k) => u.searchParams.delete(k));
    a.href = u.toString();
  });

  window.addEventListener('message', (e) => {
    if (e.origin !== ORIGIN || !iframe) return;
    box.querySelector('[data-calendly-secours]')?.remove(); // l'agenda répond : le message de secours s'efface
    const data = e.data as { event?: string; payload?: { height?: string } };
    if (!data || typeof data.event !== 'string') return;
    if (data.event === 'calendly.page_height' && data.payload?.height) {
      const h = parseInt(data.payload.height, 10);
      if (h > 400) iframe.style.height = `${Math.min(h + 20, 1400)}px`;
    }
    if (data.event === 'calendly.event_scheduled' && !reserve) {
      reserve = true;
      track('calendly_booked', { calendly_event: 'growth-horde-20-min', terrain: new URLSearchParams(location.search).get('terrain') || 'non précisé', canal: getCanal() });
      window.setTimeout(() => location.assign(merci), 1500);
    }
  });
});

// Liens « Réserver » de la même page : le navigateur défile jusqu'à l'agenda, le focus va au bouton qui l'ouvre.
// Ils ne chargent pas Calendly eux-mêmes : le visiteur lit d'abord l'information sur ses cookies.
document.querySelectorAll<HTMLAnchorElement>('a[href$="#reserver"]').forEach((a) => {
  a.addEventListener('click', () => {
    window.setTimeout(() => {
      document.querySelector<HTMLElement>('#reserver [data-calendly-load]')?.focus({ preventScroll: true });
    }, 0);
  });
});

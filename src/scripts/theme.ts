// Bouton « Mode sombre / Mode clair » du bandeau : bascule data-theme sur <html> et garde le choix (localStorage).
// Le libellé visible change en CSS selon le thème actif : il est juste dès le premier rendu, sans attendre ce script.
import { THEME_KEY, THEME_COLORS } from '../lib/theme.mjs';

type Theme = 'light' | 'dark';
const root = document.documentElement;
const systeme = window.matchMedia('(prefers-color-scheme: dark)');

const actif = (): Theme => {
  const t = root.dataset.theme;
  if (t === 'light' || t === 'dark') return t;
  return systeme.matches ? 'dark' : 'light';
};

const appliquer = (theme: Theme) => {
  root.dataset.theme = theme;
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((m) => { m.content = THEME_COLORS[theme]; });
  try { localStorage.setItem(THEME_KEY, theme); } catch { /* stockage indisponible : le choix vaut pour cette page */ }
};

document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]').forEach((bouton) => {
  bouton.addEventListener('click', () => appliquer(actif() === 'dark' ? 'light' : 'dark'));
});

// Thème clair ou sombre. Sans choix du visiteur, le site suit la préférence du système.
// Le choix fait avec le bouton du bandeau est gardé dans localStorage (clé gh_theme), jamais envoyé ailleurs.
// THEME_INIT s'exécute dans le <head>, avant le premier rendu, pour éviter un flash du mauvais thème.
// Son empreinte SHA-256 est autorisée dans la CSP par scripts/build-vercel-json.mjs :
// après toute modification, relancer `node scripts/build-vercel-json.mjs`.
export const THEME_KEY = 'gh_theme';
export const THEME_COLORS = { light: '#F1ECDF', dark: '#0E0C07' };
export const THEME_INIT = `try{var t=localStorage.getItem('${THEME_KEY}');if(t==='light'||t==='dark'){document.documentElement.dataset.theme=t;document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){m.content=t==='dark'?'${THEME_COLORS.dark}':'${THEME_COLORS.light}'})}}catch(e){}`;

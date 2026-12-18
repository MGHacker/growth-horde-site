// Génère les icônes PNG (favicon, apple-touch-icon, logo carré pour les données structurées).
// Usage : node scripts/make-icons.mjs (à relancer seulement si le logo change).
import { Resvg } from '@resvg/resvg-js';
import { writeFileSync } from 'node:fs';

const mark = (bg, pole, flag) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="${bg}"/><path d="M9.6 4H28l-6 7 6 7H9.6z" fill="${flag}"/><rect x="6" y="4" width="4" height="24" fill="${pole}"/></svg>`;

const render = (svg, size, out) => {
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: size } }).render().asPng();
  writeFileSync(out, png);
  console.log(out, png.length);
};

render(mark('#F1ECDF', '#15120B', '#C21A12'), 32, 'public/favicon-32.png');
render(mark('#F1ECDF', '#15120B', '#C21A12'), 180, 'public/apple-touch-icon.png');
render(mark('#F1ECDF', '#15120B', '#C21A12'), 512, 'public/images/logo-512.png');

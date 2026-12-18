// Génère les icônes PNG (favicon, apple-touch-icon, logo carré pour les données structurées).
// Usage : node scripts/make-icons.mjs (à relancer seulement si le logo change).
import { Resvg } from '@resvg/resvg-js';
import { writeFileSync } from 'node:fs';

const mark = (bg, pole, flag) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="${bg}"/><rect x="7" y="4" width="3.5" height="24" fill="${pole}"/><path d="M10.5 5.5h15l-5 6.25 5 6.25h-15z" fill="${flag}"/></svg>`;
const transparent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="5" y="2" width="4" height="28" fill="#15120B"/><path d="M9 4h19l-6 7.5L28 19H9z" fill="#E12C22"/></svg>`;

const render = (svg, size, out) => {
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: size } }).render().asPng();
  writeFileSync(out, png);
  console.log(out, png.length);
};

render(transparent, 32, 'public/favicon-32.png');
render(mark('#F1ECDF', '#15120B', '#E12C22'), 180, 'public/apple-touch-icon.png');
render(mark('#F1ECDF', '#15120B', '#E12C22'), 512, 'public/images/logo-512.png');

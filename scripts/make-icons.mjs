// Génère les icônes PNG à partir du logo 02 (monogramme GH dans le guidon).
// Usage : node scripts/make-icons.mjs (à relancer seulement si le logo change).
// - favicon-32.png : la version dessinée au pixel (grille de 16), identique à public/favicon.svg.
// - apple-touch-icon.png et logo-512.png : le monogramme vectoriel (lettres Anton) sur fond papier.
import { Resvg } from '@resvg/resvg-js';
import { writeFileSync } from 'node:fs';

const RED = '#C21A12';
const PAPER = '#F1ECDF';

// Grille de 16 : chaque trait tombe sur un pixel entier, net à 16 et 32 px.
const PIXEL = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path fill="${RED}" d="M0 0H16L14 8L16 16H0Z"/><path fill="${PAPER}" d="M2 3H7V5H4V11H5V8H7V13H2Z M8 3H10V7H11V3H13V13H11V9H10V13H8Z"/></svg>`;

// Monogramme vectoriel (viewBox 204.66 × 160), centré sur un carré papier avec une marge.
const GUIDON = 'M0 0L204.66 0L150.26 80L204.66 160L0 160Z';
const GH = 'M51.42 130.91Q30 130.91 30 100.23V57.1Q30 29.09 54.55 29.09Q64.66 29.09 70.06 33.15Q75.45 37.22 77.5 45Q79.55 52.78 79.55 63.98H60V55.11Q60 51.88 59.12 49.69Q58.24 47.5 55.45 47.5Q51.99 47.5 50.88 49.83Q49.77 52.16 49.77 54.94V103.41Q49.77 107.44 50.82 109.97Q51.88 112.5 54.94 112.5Q58.12 112.5 59.18 109.97Q60.23 107.44 60.23 103.3V89.03H54.89V71.76H79.32V130H71.31L67.9 121.59Q62.67 130.91 51.42 130.91Z M86.05 130V30H105.94V65.74H115.37V30H135.26V130H115.37V84.66H105.94V130Z';
const square = (size, markWidth) => {
  const scale = markWidth / 204.66;
  const x = (size - markWidth) / 2;
  const y = (size - 160 * scale) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" fill="${PAPER}"/><g transform="translate(${x} ${y}) scale(${scale})"><path fill="${RED}" d="${GUIDON}"/><path fill="${PAPER}" d="${GH}"/></g></svg>`;
};

const render = (svg, size, out) => {
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: size } }).render().asPng();
  writeFileSync(out, png);
  console.log(out, png.length);
};

render(PIXEL, 32, 'public/favicon-32.png');
// iOS arrondit les coins : le monogramme reste dans la zone sûre (environ 70 % de la largeur).
render(square(180, 124), 180, 'public/apple-touch-icon.png');
render(square(512, 360), 512, 'public/images/logo-512.png');

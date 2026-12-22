// Génère les icônes PNG à partir du logo 02 (monogramme GH dans le guidon).
// Usage : node scripts/make-icons.mjs (à relancer seulement si le logo change).
// - favicon.ico (16, 32 et 48 px) et favicon-96.png : la version dessinée au pixel (grille de 16), identique à public/favicon.svg.
//   Google affiche dans ses résultats une icône d'au moins 48 px, et demande /favicon.ico d'office.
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

const toPng = (svg, size) => new Resvg(svg, { fitTo: { mode: 'width', value: size } }).render().asPng();
const save = (out, buffer) => { writeFileSync(out, buffer); console.log(out, buffer.length); };
const render = (svg, size, out) => save(out, toPng(svg, size));

// Conteneur ICO : un en-tête de 6 octets, 16 octets par taille, puis les PNG à la suite.
const toIco = (sizes) => {
  const pngs = sizes.map((size) => toPng(PIXEL, size));
  const head = Buffer.alloc(6 + 16 * sizes.length);
  head.writeUInt16LE(1, 2); // type : icône
  head.writeUInt16LE(sizes.length, 4);
  let offset = head.length;
  pngs.forEach((png, i) => {
    const at = 6 + 16 * i;
    head.writeUInt8(sizes[i], at); // largeur
    head.writeUInt8(sizes[i], at + 1); // hauteur
    head.writeUInt16LE(1, at + 4); // plans de couleur
    head.writeUInt16LE(32, at + 6); // bits par pixel
    head.writeUInt32LE(png.length, at + 8);
    head.writeUInt32LE(offset, at + 12);
    offset += png.length;
  });
  return Buffer.concat([head, ...pngs]);
};

save('public/favicon.ico', toIco([16, 32, 48]));
render(PIXEL, 96, 'public/favicon-96.png');
// iOS arrondit les coins : le monogramme reste dans la zone sûre (environ 70 % de la largeur).
render(square(180, 124), 180, 'public/apple-touch-icon.png');
render(square(512, 360), 512, 'public/images/logo-512.png');

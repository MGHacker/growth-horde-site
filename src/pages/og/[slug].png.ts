// Images Open Graph 1200×630 générées au build (satori + resvg), une par page indexable.
// Ligne graphique « mix A+B » (même système que le hero) : papier et courbes de niveau, logo 02,
// titre Anton avec fragment rouge, portrait tamponné « Sélection Mehdi Naceri », deux bandes rouge et navy.
import type { APIRoute, GetStaticPaths } from 'astro';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ogPages, type PageInfo } from '../../data/pages';
import { bindPunctuation } from '../../lib/typo-fr.mjs';
import { logoSvg, LOGO_RATIO } from '../../lib/logo.mjs';

const root = process.cwd();
const font = (f: string) => readFileSync(join(root, 'src/assets/og-fonts', f));
const FONTS = [
  { name: 'Anton', data: font('anton-400.ttf'), weight: 400 as const, style: 'normal' as const },
  { name: 'Space Grotesk', data: font('space-grotesk-500.ttf'), weight: 500 as const, style: 'normal' as const },
  { name: 'Space Grotesk', data: font('space-grotesk-700.ttf'), weight: 700 as const, style: 'normal' as const },
  { name: 'Space Mono', data: font('space-mono-400.ttf'), weight: 400 as const, style: 'normal' as const },
  { name: 'Space Mono', data: font('space-mono-700.ttf'), weight: 700 as const, style: 'normal' as const },
];
const b64 = (data: string | Buffer, mime: string) => `data:${mime};base64,${Buffer.from(data).toString('base64')}`;
const contoursUri = b64(readFileSync(join(root, 'public/images/contours.svg'), 'utf8').replace(/currentColor/g, '#15120B'), 'image/svg+xml');
const logoUri = b64(logoSvg(), 'image/svg+xml');
const portraitUri = b64(readFileSync(join(root, 'src/assets/og/mehdi-og.png')), 'image/png');

const INK = '#15120B', PAPER = '#F1ECDF', PANEL = '#FBF9F1', RED = '#C21A12', NAVY = '#1E3A5F', MUTED = '#5B5648';
const W = 1200, H = 630, PAD = 64;
const LOGO_H = 58;
const PHOTO_W = 240, PHOTO_H = 276;
// colonne du titre : s'arrête avant le tampon, qui déborde de 60 px à gauche du portrait
const TITLE_W = W - 2 * PAD - PHOTO_W - 60 - 16;
// sous-titre plus étroit : il ne touche jamais la légende du portrait
const SUB_W = 640;
const BAND_H = 66;
// halo couleur papier autour des textes posés sur les courbes de niveau, comme une carte
const HALO = `0 0 3px ${PAPER}, 0 0 5px ${PAPER}, 0 0 7px ${PAPER}`;
const HALO_S = `0 0 2px ${PAPER}, 0 0 4px ${PAPER}`;

type Node = { type: string; props: Record<string, unknown> };
const h = (type: string, style: Record<string, unknown>, children?: unknown, extra: Record<string, unknown> = {}): Node => ({ type, props: { style, children, ...extra } });

// Guidon à queue d'aronde : la découpe est un triangle couleur papier posé sur le bord droit.
const guidon = (text: string, bg: string) =>
  h('div', { display: 'flex', position: 'relative', alignItems: 'center', backgroundColor: bg, color: PAPER, fontFamily: 'Space Mono', fontWeight: 700, fontSize: 16, letterSpacing: 1.9, textTransform: 'uppercase', padding: '9px 30px 9px 12px' }, [
    text,
    h('div', { position: 'absolute', right: 0, top: 0, width: 0, height: 0, borderTop: '17px solid transparent', borderBottom: '17px solid transparent', borderRight: `13px solid ${PAPER}` }),
  ]);

const tags = (p: PageInfo) => {
  if (p.kicker) return [guidon(p.kicker, INK)];
  if (p.piste === 'entreprises') return [guidon('Entreprises', RED)];
  if (p.piste === 'freelances') return [guidon('Freelances', NAVY)];
  return [guidon('Entreprises', RED), guidon('Freelances', NAVY)];
};

// Estimation du nombre de lignes d'Anton capitales (0,446 em par signe en moyenne), pour choisir la taille du titre.
const lines = (text: string, fs: number) => {
  const max = TITLE_W / (fs * 0.446);
  let n = 1, cur = 0;
  for (const w of text.split(/\s+/)) {
    const len = w.length + (cur ? 1 : 0);
    if (cur + len > max && cur) { n++; cur = w.length; } else cur += len;
  }
  return n;
};
const titleSize = (p: PageInfo) => {
  const sizes = p.ogSub ? [76, 68, 62] : [83, 76, 68];
  for (const fs of sizes) {
    const n = lines(p.ogTitle, fs) + (p.ogRed ? lines(p.ogRed, fs) : 0);
    if (n <= 3) return fs;
  }
  return sizes[sizes.length - 1];
};

const tampon = () =>
  // double filet du tampon : cadre extérieur fin, cadre intérieur épais, incliné de 4 degrés
  h('div', { position: 'absolute', left: -60, top: 190, display: 'flex', border: `2px solid ${RED}`, padding: 3, backgroundColor: PANEL, transform: 'rotate(-4deg)' }, [
    h('div', { display: 'flex', flexDirection: 'column', border: `3px solid ${RED}`, padding: '6px 11px 5px', color: RED, fontFamily: 'Space Mono', fontWeight: 700, fontSize: 18, lineHeight: 1.3, letterSpacing: 2.5, textTransform: 'uppercase' }, [
      h('span', {}, 'Sélection'), h('span', {}, 'Mehdi Naceri'),
    ]),
  ]);

// bandes en guidon : encoche en queue d'aronde de 25 px à droite (proportions des étiquettes)
const NOTCH = 25;
const band = (label: string, phrase: string, bg: string) =>
  h('div', { display: 'flex', alignItems: 'center', height: BAND_H, padding: `0 ${PAD}px`, backgroundColor: bg, color: PAPER,
    clipPath: `polygon(0px 0px, ${W}px 0px, ${W - NOTCH}px ${BAND_H / 2}px, ${W}px ${BAND_H}px, 0px ${BAND_H}px)` }, [
    h('span', { fontFamily: 'Space Mono', fontWeight: 700, fontSize: 19, letterSpacing: 2.7, textTransform: 'uppercase' }, label),
    h('span', { fontFamily: 'Space Mono', fontWeight: 700, fontSize: 19, margin: '0 16px' }, '·'),
    h('span', { fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 30 }, phrase),
  ]);

const card = (p: PageInfo): Node => {
  const fs = titleSize(p);
  return h('div', { width: W, height: H, display: 'flex', position: 'relative', overflow: 'hidden', backgroundColor: PAPER, fontFamily: 'Space Grotesk', color: INK }, [
    h('img', { position: 'absolute', right: 0, top: 0, width: 1200, height: 750, opacity: 0.13 }, undefined, { src: contoursUri, width: 1200, height: 750 }),
    // en-tête : logo 02 et public visé, filet de 3 px
    h('div', { position: 'absolute', left: PAD, right: PAD, top: 42, display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 22, borderBottom: `3px solid ${INK}` }, [
      h('img', { width: Math.round(LOGO_H * LOGO_RATIO), height: LOGO_H }, undefined, { src: logoUri, width: Math.round(LOGO_H * LOGO_RATIO), height: LOGO_H }),
      h('div', { display: 'flex', gap: 12 }, tags(p)),
    ]),
    // titre (dernier fragment en rouge) et sous-titre
    h('div', { position: 'absolute', left: PAD, top: 152, width: TITLE_W, display: 'flex', flexDirection: 'column', gap: 18 }, [
      h('div', { display: 'flex', flexDirection: 'column', fontFamily: 'Anton', fontSize: fs, lineHeight: 1.04, textTransform: 'uppercase', letterSpacing: 0.5, textShadow: HALO }, [
        h('span', {}, bindPunctuation(p.ogTitle)),
        p.ogRed ? h('span', { color: RED }, bindPunctuation(p.ogRed)) : h('span', {}, ''),
      ]),
      p.ogSub ? h('div', { display: 'flex', width: SUB_W, fontSize: 25, fontWeight: 500, color: MUTED, lineHeight: 1.3, textShadow: HALO_S }, bindPunctuation(p.ogSub)) : h('div', {}, ''),
    ]),
    // portrait tamponné
    h('div', { position: 'absolute', right: PAD, top: 160, width: PHOTO_W, display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }, [
      h('div', { display: 'flex', width: PHOTO_W, height: PHOTO_H, border: `3px solid ${INK}`, backgroundColor: PANEL }, [
        h('img', { width: PHOTO_W - 6, height: PHOTO_H - 6 }, undefined, { src: portraitUri, width: PHOTO_W - 6, height: PHOTO_H - 6 }),
      ]),
      tampon(),
      h('div', { display: 'flex', marginTop: 12, fontFamily: 'Space Mono', fontSize: 15, letterSpacing: 0.3, color: MUTED, whiteSpace: 'nowrap', textShadow: HALO_S }, [
        h('span', { fontWeight: 700, color: INK }, 'Mehdi Naceri'), h('span', {}, '\u00a0· Freelance growth depuis 2012'),
      ]),
    ]),
    // les deux promesses, pleine largeur
    h('div', { position: 'absolute', left: 0, right: 0, bottom: 0, display: 'flex', flexDirection: 'column' }, [
      band('Entreprises', 'Un profil fiable, vite.', RED),
      band('Freelances', 'Des missions qui collent.', NAVY),
    ]),
  ]);
};

export const getStaticPaths: GetStaticPaths = () => ogPages().map((p) => ({ params: { slug: p.og }, props: { page: p } }));

export const GET: APIRoute = async ({ props }) => {
  const svg = await satori(card((props as { page: PageInfo }).page) as never, { width: W, height: H, fonts: FONTS });
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: W } }).render().asPng();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};

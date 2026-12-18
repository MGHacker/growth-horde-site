// Images Open Graph 1200×630 générées au build (satori + resvg), une par page indexable.
import type { APIRoute, GetStaticPaths } from 'astro';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ogPages, type PageInfo } from '../../data/pages';

const root = process.cwd();
const font = (f: string) => readFileSync(join(root, 'src/assets/og-fonts', f));
const FONTS = [
  { name: 'Anton', data: font('anton-400.ttf'), weight: 400 as const, style: 'normal' as const },
  { name: 'Space Grotesk', data: font('space-grotesk-500.ttf'), weight: 500 as const, style: 'normal' as const },
  { name: 'Space Grotesk', data: font('space-grotesk-700.ttf'), weight: 700 as const, style: 'normal' as const },
  { name: 'Space Mono', data: font('space-mono-700.ttf'), weight: 700 as const, style: 'normal' as const },
];
const contours = readFileSync(join(root, 'public/images/contours.svg'), 'utf8').replace(/currentColor/g, '#15120B');
const contoursUri = `data:image/svg+xml;base64,${Buffer.from(contours).toString('base64')}`;
const fanionUri = `data:image/svg+xml;base64,${Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 95 100"><path d="M19.4 0H95L73 27.5L95 55H19.4z" fill="#C21A12"/><rect width="20" height="100" fill="#15120B"/></svg>').toString('base64')}`;

const INK = '#15120B', PAPER = '#F1ECDF', RED = '#C21A12', NAVY = '#1E3A5F', MUTED = '#5B5648';

type Node = { type: string; props: Record<string, unknown> };
const h = (type: string, style: Record<string, unknown>, children?: unknown, extra: Record<string, unknown> = {}): Node => ({ type, props: { style, children, ...extra } });

const guidon = (text: string, bg: string) =>
  h('div', { display: 'flex', position: 'relative', alignItems: 'center', backgroundColor: bg, color: PAPER, fontFamily: 'Space Mono', fontWeight: 700, fontSize: 22, letterSpacing: 2, textTransform: 'uppercase', padding: '10px 40px 10px 16px' }, [
    text,
    h('div', { position: 'absolute', right: 0, top: 0, width: 0, height: 0, borderTop: '23px solid transparent', borderBottom: '23px solid transparent', borderRight: `16px solid ${PAPER}` }),
  ]);

const audience = (p: PageInfo) => {
  if (p.kicker) return guidon(p.kicker, INK);
  if (p.piste === 'entreprises') return guidon('Entreprises', RED);
  if (p.piste === 'freelances') return guidon('Freelances', NAVY);
  return h('div', { display: 'flex', gap: 10 }, [guidon('Entreprises', RED), guidon('Freelances', NAVY)]);
};

const card = (p: PageInfo): Node =>
  h('div', { width: 1200, height: 630, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden', backgroundColor: PAPER, padding: '52px 64px 44px', fontFamily: 'Space Grotesk', color: INK }, [
    h('img', { position: 'absolute', right: 0, top: 0, width: 1200, height: 750, opacity: 0.13 }, undefined, { src: contoursUri, width: 1200, height: 750 }),
    h('div', { display: 'flex', justifyContent: 'space-between', alignItems: 'center' }, [
      h('div', { display: 'flex', alignItems: 'center', gap: 13 }, [
        // fanion à la hauteur de capitale d'Anton 44 px (0,859 em)
        h('img', { width: 36, height: 38 }, undefined, { src: fanionUri, width: 36, height: 38 }),
        h('div', { display: 'flex', fontFamily: 'Anton', fontSize: 44, textTransform: 'uppercase', letterSpacing: 0.5 }, [
          h('span', {}, 'Growth\u00a0'), h('span', { color: RED }, 'Horde'),
        ]),
      ]),
      audience(p),
    ]),
    h('div', { display: 'flex', flexDirection: 'column', flexGrow: 1, justifyContent: 'center', gap: 22 }, [
      h('div', { display: 'flex', flexDirection: 'column', fontFamily: 'Anton', fontSize: 92, lineHeight: 0.98, textTransform: 'uppercase', maxWidth: 1040 }, [
        h('span', {}, p.ogTitle),
        p.ogRed ? h('span', { color: RED }, p.ogRed) : h('span', {}, ''),
      ]),
      h('div', { display: 'flex', fontSize: 30, fontWeight: 500, color: MUTED, maxWidth: 980, lineHeight: 1.3 }, p.ogSub),
    ]),
    h('div', { display: 'flex', justifyContent: 'space-between', borderTop: `3px solid ${INK}`, paddingTop: 16, fontFamily: 'Space Mono', fontWeight: 700, fontSize: 22, textTransform: 'uppercase', letterSpacing: 1.5 }, [
      h('span', {}, 'growth-horde.com · par Growth Consult'),
      h('span', { color: MUTED }, p.path === '/' ? '/' : p.path),
    ]),
  ]);

export const getStaticPaths: GetStaticPaths = () => ogPages().map((p) => ({ params: { slug: p.og }, props: { page: p } }));

export const GET: APIRoute = async ({ props }) => {
  const svg = await satori(card((props as { page: PageInfo }).page) as never, { width: 1200, height: 630, fonts: FONTS });
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};

import { h } from '../utils/dom.js';
import { ghostTitle } from '../utils/ghostTitle.js';
import { media } from '../utils/media.js';
import {
  C30, LINE, F_TOP, F_LEFT, F_RIGHT, F_DEEP, NAVY, NAVY_T, NAVY_T2, ORANGE, OR_T, OR_T2, kit, part,
} from '../utils/isoArt.js';

/**
 * A bento panel — the Executive Summary's Profile and Vision & Mission tabs
 * (2026-09-24), built to a reference the user supplied: a heading over a grid
 * of white cards of unequal size, each with a title, a short line and a large
 * drawn figure in a field of faint dots, one card running the full height on
 * the right and one the full width underneath.
 *
 * Only the important facts are on it, each carried by a figure that stands for
 * it, drawn in the same isometric kit and the same five colours as Academic
 * Programmes (`utils/isoArt.js`), and assembled piece by piece as its card
 * arrives:
 *
 *   college      Autonomous College       a colonnade under a navy roof
 *   certificate  NBA Accredited           a sheet with an orange seal
 *   medal        NAAC A+                  an A+ medal on a plinth, both ribbons
 *   layers       Recognised & Certified   three stacked tiles, an orange tick
 *   podium       Vision                   three steps and an orange flag
 *   compass      Mission                  a compass, navy north, orange south
 *   gear         Quality Policy           a gear inside a turning navy arrow
 *
 * A cell is `one`, `wide` (two columns) or `tall` (two rows); the grid places
 * them in order, so the order in the data is the layout.
 */

const f1 = (v) => v.toFixed(1);

/* ---------- the figures ---------- */

function college() {
  const k = kit(125, 100);
  const pillars = [20, 50, 80, 110, 140].map((x) => k.box(x, 98, 10, 12, 10, 48)).join('');
  return {
    w: 290, h: 250,
    art: [
      part('shade', 0, k.shadow(0, 0, 170, 110)),
      part('drop', 0, k.box(0, 0, 0, 170, 110, 10) + k.box(12, 8, 10, 146, 86, 48)),
      part('rise', 1, pillars),
      part('drop', 2, k.box(4, 2, 58, 162, 108, 9, { top: NAVY_T })),
      part('drop', 3, [
        k.poly([[4, 110, 67], [166, 110, 67], [166, 55, 103], [4, 55, 103]], NAVY),
        k.poly([[166, 2, 67], [166, 110, 67], [166, 55, 103]], NAVY_T2),
      ].join('')),
    ].join(''),
  };
}

function certificate() {
  const k = kit(120, 70);
  const [sx, sy] = k.P(140, 88, 5);
  const seal = [
    `<path d="M${f1(sx - 16)},${f1(sy + 8)} L${f1(sx - 26)},${f1(sy + 52)} L${f1(sx - 14)},${f1(sy + 44)} L${f1(sx - 6)},${f1(sy + 56)} L${f1(sx + 2)},${f1(sy + 12)} Z" fill="${OR_T2}" stroke="${ORANGE}"/>`,
    `<path d="M${f1(sx + 16)},${f1(sy + 8)} L${f1(sx + 26)},${f1(sy + 52)} L${f1(sx + 14)},${f1(sy + 44)} L${f1(sx + 6)},${f1(sy + 56)} L${f1(sx - 2)},${f1(sy + 12)} Z" fill="${OR_T2}" stroke="${ORANGE}"/>`,
    `<circle cx="${f1(sx)}" cy="${f1(sy)}" r="30" fill="${ORANGE}" stroke="${ORANGE}"/>`,
    `<circle cx="${f1(sx)}" cy="${f1(sy)}" r="21" fill="${OR_T}" stroke="${ORANGE}" stroke-width="2.5"/>`,
    `<path d="M${f1(sx - 9)},${f1(sy + 1)} L${f1(sx - 2)},${f1(sy + 8)} L${f1(sx + 10)},${f1(sy - 7)}" fill="none" stroke="${ORANGE}" stroke-width="4.5"/>`,
  ].join('');
  return {
    w: 290, h: 245,
    art: [
      part('shade', 0, k.shadow(0, 0, 180, 120)),
      part('drop', 0, k.box(0, 0, 0, 180, 120, 5, { top: F_LEFT })),
      part('pop', 1, [
        k.plate(22, 18, 5, 90, 12, NAVY_T),
        k.plate(22, 42, 5, 120, 6, F_DEEP),
        k.plate(22, 58, 5, 104, 6, F_DEEP),
        k.plate(22, 74, 5, 112, 6, F_DEEP),
      ].join('')),
      part('pop', 2, seal),
    ].join(''),
  };
}

function medal() {
  const k = kit(150, 212);
  const cx = 150, cy = 116;
  const spark = (x, y, s) => `<path class="bn-twinkle" d="M${x},${y - s} L${x + s * 0.28},${y - s * 0.28} L${x + s},${y} L${x + s * 0.28},${y + s * 0.28} L${x},${y + s} L${x - s * 0.28},${y + s * 0.28} L${x - s},${y} L${x - s * 0.28},${y - s * 0.28} Z" fill="${ORANGE}" stroke="none"/>`;
  return {
    w: 300, h: 290,
    art: [
      part('shade', 0, k.shadow(-50, -50, 100, 100)),
      part('drop', 0, k.box(-50, -50, 0, 100, 100, 34, { top: NAVY_T })),
      part('unfurl', 1, [
        `<polygon points="100,10 134,10 166,100 132,100" fill="${NAVY}" stroke="${NAVY}"/>`,
        `<polygon points="200,10 166,10 134,100 168,100" fill="${ORANGE}" stroke="${ORANGE}"/>`,
      ].join('')),
      part('pop', 2, [
        `<circle cx="${cx}" cy="${cy}" r="60" fill="${ORANGE}" stroke="${ORANGE}"/>`,
        `<circle cx="${cx}" cy="${cy}" r="47" fill="${OR_T}" stroke="${ORANGE}" stroke-width="3"/>`,
        `<text x="${cx}" y="${cy + 2}" text-anchor="middle" dominant-baseline="central" font-family="var(--display, 'Open Sans', sans-serif)" font-weight="800" font-size="46" fill="${NAVY}" stroke="none">A+</text>`,
      ].join('')),
      part('pop', 3, spark(64, 70, 11) + spark(238, 150, 8) + spark(226, 44, 6)),
    ].join(''),
  };
}

function layers() {
  const k = kit(120, 124);
  const tick = [[-20, 4], [-4, 20], [22, -14]].map(([x, y]) => k.P(x, y, 56).map(f1).join(',')).join(' ');
  return {
    w: 240, h: 200,
    art: [
      part('shade', 0, k.shadow(-45, -45, 90, 90)),
      part('drop', 0, k.box(-45, -45, 0, 90, 90, 10)),
      part('drop', 1, k.box(-45, -45, 23, 90, 90, 10, { top: NAVY_T, right: NAVY_T2 })),
      part('drop', 2, k.box(-45, -45, 46, 90, 90, 10, { top: F_LEFT })),
      part('pop', 3, `<polyline points="${tick}" fill="none" stroke="${ORANGE}" stroke-width="8"/>`),
    ].join(''),
  };
}

function podium() {
  /* The steps rise AWAY from the viewer — tallest at the back — so each one
     is seen whole in front of the next, and the flag stands on the summit. */
  const k = kit(112, 150);
  const [px, py] = k.P(25, 35, 72);
  const top = py - 100;
  return {
    w: 300, h: 280,
    art: [
      part('shade', 0, k.shadow(0, 0, 150, 70)),
      part('drop', 0, k.box(0, 0, 0, 50, 70, 72, { top: OR_T })),
      part('drop', 1, k.box(50, 0, 0, 50, 70, 46)),
      part('drop', 2, k.box(100, 0, 0, 50, 70, 22)),
      part('rise', 3, [
        `<line x1="${f1(px)}" y1="${f1(py)}" x2="${f1(px)}" y2="${f1(top)}" stroke="${LINE}" stroke-width="4"/>`,
        `<g class="bn-wave" style="transform-origin:${f1(px)}px ${f1(top)}px"><path d="M${f1(px)},${f1(top)} C${f1(px + 22)},${f1(top - 8)} ${f1(px + 40)},${f1(top + 8)} ${f1(px + 64)},${f1(top)} L${f1(px + 64)},${f1(top + 38)} C${f1(px + 40)},${f1(top + 46)} ${f1(px + 22)},${f1(top + 30)} ${f1(px)},${f1(top + 38)} Z" fill="${ORANGE}" stroke="${ORANGE}"/></g>`,
        `<circle cx="${f1(px)}" cy="${f1(top - 3)}" r="5" fill="${F_LEFT}"/>`,
      ].join('')),
    ].join(''),
  };
}

function compass() {
  const cx = 150, cy = 150;
  const rx = (r) => r * 1.2247, ry = (r) => r * 0.7071;
  const on = (x, y) => [cx + (x - y) * C30, cy + (x + y) * 0.5];
  const ticks = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    const [x1, y1] = on(56 * Math.cos(a), 56 * Math.sin(a));
    const [x2, y2] = on(64 * Math.cos(a), 64 * Math.sin(a));
    return `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${i % 3 === 0 ? NAVY : NAVY_T2}" stroke-width="${i % 3 === 0 ? 3 : 2}"/>`;
  }).join('');
  const pt = (x, y) => on(x, y).map(f1).join(',');
  const needle = [
    `<polygon points="${pt(-40, -40)} ${pt(7, -7)} ${pt(0, 0)} ${pt(-7, 7)}" fill="${NAVY}" stroke="${NAVY}"/>`,
    `<polygon points="${pt(40, 40)} ${pt(7, -7)} ${pt(0, 0)} ${pt(-7, 7)}" fill="${ORANGE}" stroke="${ORANGE}"/>`,
    `<circle cx="${cx}" cy="${cy}" r="6" fill="${F_LEFT}" stroke="${NAVY}" stroke-width="2.5"/>`,
  ].join('');
  const R = 80, T = 18;
  return {
    w: 300, h: 270,
    art: [
      `<ellipse class="pgc-part pgc-m-shade" style="--k:0" cx="${cx + 6}" cy="${cy + T + 10}" rx="${f1(rx(R))}" ry="${f1(ry(R))}" fill="#000000" opacity="0.06" stroke="none"/>`,
      part('drop', 0, [
        `<path d="M${f1(cx - rx(R))},${cy} A${f1(rx(R))} ${f1(ry(R))} 0 0 0 ${f1(cx + rx(R))},${cy} L${f1(cx + rx(R))},${cy + T} A${f1(rx(R))} ${f1(ry(R))} 0 0 1 ${f1(cx - rx(R))},${cy + T} Z" fill="${F_RIGHT}"/>`,
        `<ellipse cx="${cx}" cy="${cy}" rx="${f1(rx(R))}" ry="${f1(ry(R))}" fill="${F_TOP}"/>`,
      ].join('')),
      part('pop', 1, `<ellipse cx="${cx}" cy="${cy}" rx="${f1(rx(66))}" ry="${f1(ry(66))}" fill="${F_LEFT}" stroke="${NAVY_T2}"/>${ticks}`),
      `<g class="pgc-part pgc-m-spin" style="--k:2"><g class="bn-sway">${needle}</g></g>`,
    ].join(''),
  };
}

function gear() {
  const k = kit(150, 118);
  const N = 10, Ro = 74, Ri = 60;
  const ring = (z) => Array.from({ length: N * 4 }, (_, i) => {
    const a = (i / (N * 4)) * Math.PI * 2 + 0.08;
    const r = i % 4 < 2 ? Ro : Ri;
    return k.P(r * Math.cos(a), r * Math.sin(a), z).map(f1).join(',');
  }).join(' ');
  const on = (r, a, z) => k.P(r * Math.cos(a), r * Math.sin(a), z);
  const a0 = 0.35, a1 = Math.PI * 2 - 0.55, RA = 100, Z = 22;
  /* The arrow runs round the gear, so half of it is behind: a point on the
     ring is nearer the viewer the larger x + y is, which is the arc from −45°
     to 135°. The back stretch is drawn before the gear, the front after it. */
  const arcPts = (from, to) => Array.from({ length: 28 }, (_, i) => on(RA, from + ((to - from) * i) / 27, Z).map(f1).join(',')).join(' ');
  const BACK0 = (3 * Math.PI) / 4, BACK1 = (7 * Math.PI) / 4;
  const arcLine = (pts, k2) => `<polyline class="pgc-part pgc-m-draw" style="--k:${k2}" pathLength="1" points="${pts}" fill="none" stroke="${NAVY}" stroke-width="5"/>`;
  const tip = (() => {
    const c = [RA * Math.cos(a1), RA * Math.sin(a1)];
    const t = [-Math.sin(a1), Math.cos(a1)];
    const n = [Math.cos(a1), Math.sin(a1)];
    const pts = [
      [c[0] + t[0] * 18, c[1] + t[1] * 18],
      [c[0] + n[0] * 11, c[1] + n[1] * 11],
      [c[0] - n[0] * 11, c[1] - n[1] * 11],
    ];
    return pts.map(([x, y]) => k.P(x, y, Z).map(f1).join(',')).join(' ');
  })();
  const [hx, hy] = k.P(0, 0, 22);
  return {
    w: 300, h: 210,
    art: [
      arcLine(arcPts(BACK0, BACK1), 1.6),
      part('drop', 0, [
        `<polygon points="${ring(4)}" fill="${F_DEEP}"/>`,
        `<polygon points="${ring(22)}" fill="${OR_T}"/>`,
        `<ellipse cx="${f1(hx)}" cy="${f1(hy)}" rx="${f1(22 * 1.2247)}" ry="${f1(22 * 0.7071)}" fill="${F_RIGHT}"/>`,
        `<ellipse cx="${f1(hx)}" cy="${f1(hy)}" rx="${f1(36 * 1.2247)}" ry="${f1(36 * 0.7071)}" fill="none" stroke="${OR_T2}" stroke-width="2"/>`,
      ].join('')),
      arcLine(arcPts(a0, BACK0), 1),
      arcLine(arcPts(BACK1, a1), 2.4),
      part('pop', 3, `<polygon points="${tip}" fill="${NAVY}" stroke="${NAVY}"/>`),
    ].join(''),
  };
}

export const FIGURES = { college, certificate, medal, layers, podium, compass, gear };

export function figure(icon) {
  const f = (FIGURES[icon] || layers)();
  return `<svg class="bn-svg" viewBox="0 0 ${f.w} ${f.h}" role="img" aria-hidden="true">`
    + `<g stroke="${LINE}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${f.art}</g></svg>`;
}

/* `**bold**` in the copy is set in navy, the way the old sheet set it in
   orange — orange is never text on white here. */
function rich(text) {
  const out = [];
  String(text || '').split(/(\*\*[^*]+\*\*)/).forEach((bit) => {
    if (!bit) return;
    if (bit.startsWith('**') && bit.endsWith('**')) out.push(h('strong', { text: bit.slice(2, -2) }));
    else out.push(document.createTextNode(bit));
  });
  return out;
}

/* An awarding body's mark on a plate (2026-09-25: "every logo need to look
   exactly same size"). Every plate is the same box, and the mark inside is
   sized by AREA, not by its bounding box: width x height is held at LOGO_K
   squared, so a round emblem and a wide wordmark carry the same visual weight
   instead of the wordmark shrinking to fit a square. The files are cropped to
   their ink first, so no padding baked into one makes it read smaller. */
const LOGO_K = 122;      // a square mark is 122 x 122
const LOGO_MAX_W = 190;  // the plate's inner box
const LOGO_MAX_H = 130;

function logoPlate(c) {
  const img = h('img', { class: 'bn-logo__img', src: media(`/uploads/${c.logo}`), alt: c.logoAlt || c.title, decoding: 'async' });
  const fit = () => {
    const w = img.naturalWidth, hh = img.naturalHeight;
    if (!w || !hh) return;
    const ar = w / hh;
    let W = LOGO_K * Math.sqrt(ar), H = LOGO_K / Math.sqrt(ar);
    const s = Math.min(1, LOGO_MAX_W / W, LOGO_MAX_H / H);
    img.style.width = `${(W * s).toFixed(1)}px`;
    img.style.height = `${(H * s).toFixed(1)}px`;
  };
  /* On load AND at once when cached: a cached image fires no load event. */
  if (img.complete) fit(); else img.addEventListener('load', fit, { once: true });
  return h('div', { class: 'bn-art bn-art--logo' }, h('div', { class: 'bn-logo' }, img));
}

export function BentoPanel(bento = {}) {
  const cells = (bento.cells || []).filter((c) => c.title);
  const root = h('div', { class: 'bn-root' });

  /* The name is set the way Academic Programmes sets its own: very large,
     faint, navy into orange, fading toward the foot, lying behind the cards —
     the same `.pgc-heading`, so the two can never drift apart. The eyebrow is
     still stored and not drawn; that page has none. */
  root.appendChild(h('header', { class: 'bn-head' },
    ...(bento.title ? ghostTitle(bento.title) : [])));

  const grid = h('div', { class: 'bn-grid' });
  cells.forEach((c, i) => {
    const span = c.span || 'one';
    const chips = (c.chips || []).filter(Boolean);
    const line = (t, el) => { el.classList.add('bn-in'); el.style.setProperty('--t', String(t)); return el; };
    const text = h('div', { class: 'bn-text' },
      line(0, h('h3', { class: 'bn-cell-title', text: c.title })),
      /* A statement short enough to be a motto is set as one. */
      c.body ? line(1, h('p', { class: `bn-cell-body${c.body.replace(/\*/g, '').length <= 60 && span === 'wide' ? ' bn-cell-body--lead' : ''}` }, ...rich(c.body))) : null);
    const art = c.logo ? logoPlate(c) : h('div', { class: 'bn-art', html: figure(c.icon) });

    let stage = art;
    if (chips.length && span === 'wide') {
      /* The reference's first card: the figure in the middle, its labels to
         either side on hairlines running in to it. */
      const half = Math.ceil(chips.length / 2);
      const col = (list, side, from) => h('ul', { class: `bn-chips bn-chips--${side}` },
        ...list.map((t, j) => line(2 + from + j, h('li', { class: 'bn-chip', text: t }))));
      stage = h('div', { class: 'bn-stage' }, col(chips.slice(0, half), 'left', 0), art, col(chips.slice(half), 'right', half));
    } else if (chips.length) {
      stage = h('div', { class: 'bn-stage bn-stage--stack' }, art,
        h('ul', { class: 'bn-chips bn-chips--row' }, ...chips.map((t, j) => line(2 + j, h('li', { class: 'bn-chip', text: t })))));
    }

    grid.appendChild(h('article', {
      class: `bn-cell bn-cell--${span}${c.logo ? ' has-logo' : ''}`,
      'data-accent': c.accent || 'navy',
      style: { '--pgc-base': `${(0.25 + i * 0.22).toFixed(2)}s`, '--i': String(i) },
    }, text, stage));
  });
  root.appendChild(grid);
  return root;
}

import {
  C30, LINE, F_TOP, F_LEFT, F_RIGHT, F_DEEP, NAVY, NAVY_T, NAVY_T2, ORANGE, OR_T, OR_T2, kit, part,
} from './isoArt.js';

/**
 * The figures Torii Minds needs for what has no photographs yet (2026-09-28):
 * students' AI films, the VR and Xbox game setups, and the hostel gate-pass
 * app. Drawn in the shared isometric kit, so they have the deck's one line
 * weight and light, and built from `part()` pieces so they assemble.
 * Each returns { w, h, art } like BentoPanel's FIGURES.
 */
const f1 = (v) => v.toFixed(1);
const NAVY_L = '#454C6D';  // navy, 20% toward white
const OR_D = '#D27320';    // orange, 12% toward black

/* An ellipse lying on a front-left face (the plane y = y0): x and z vary. */
function faceEllipse(k, cx, y0, cz, rx, rz, fill, extra = '') {
  const pts = [];
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    pts.push(k.P(cx + Math.cos(a) * rx, y0, cz + Math.sin(a) * rz).map(f1).join(','));
  }
  return `<polygon points="${pts.join(' ')}" fill="${fill}" ${extra}/>`;
}
/* A rectangle on a front-left face. */
const faceRect = (k, x0, x1, y0, z0, z1, fill, extra = '') => k.poly([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], fill, extra);

/* A VR headset on a plinth, a game controller beside it. */
function vr() {
  const k = kit(150, 92);
  const Y = 60; // the headset's front face
  const lenses = [36, 94].map((cx) => faceEllipse(k, cx, Y, 58, 20, 17, NAVY_L) + faceEllipse(k, cx, Y, 58, 12, 10, ORANGE, 'stroke="none"')).join('');
  const [s1x, s1y] = k.P(6, 30, 92), [s2x, s2y] = k.P(124, 30, 92), [smx, smy] = k.P(65, 20, 130);
  const strap = `<path d="M${f1(s1x)},${f1(s1y)} Q${f1(smx)},${f1(smy)} ${f1(s2x)},${f1(s2y)}" fill="none" stroke="${ORANGE}" stroke-width="7" stroke-linecap="round"/>`;
  return {
    w: 320, h: 260,
    art: [
      part('shade', 0, k.shadow(-10, -4, 160, 120)),
      part('drop', 0, k.box(-10, -4, 0, 160, 120, 12)),
      part('drop', 1, k.box(0, 0, 12, 130, Y, 26, { top: NAVY_T })),
      part('drop', 1.6, k.box(0, 10, 38, 130, Y - 10, 46, { left: NAVY, right: NAVY_L, top: NAVY_L })),
      part('pop', 2.4, lenses),
      part('unfurl', 3, strap),
      /* The controller: a low orange slab with two navy buttons. */
      part('slide', 3.4, k.box(96, 78, 12, 52, 30, 12, { top: OR_T2, left: ORANGE, right: OR_D })
        + faceEllipse(k, 110, 108, 18, 5, 3.6, NAVY, 'stroke="none"') + faceEllipse(k, 134, 108, 18, 5, 3.6, NAVY, 'stroke="none"')),
    ].join(''),
  };
}

/* The gate-pass app: a phone standing on a plinth, a shield and a tick on
   its screen over the lines of a log, and a small gate beside it. */
function phone() {
  const k = kit(150, 110);
  const Y = 14; // the phone's front face
  const rows = [70, 56, 42].map((z, i) => faceRect(k, 16, i === 2 ? 44 : 60, Y, z, z + 5, NAVY_T2, 'stroke="none"')
    + faceEllipse(k, 10, Y, z + 2.5, 3, 3, i === 0 ? ORANGE : NAVY_T2, 'stroke="none"')).join('');
  const [a1, a2] = k.P(26, Y, 108), [b1, b2] = k.P(34, Y, 100), [c1, c2] = k.P(48, Y, 120);
  const tick = `<polyline points="${f1(a1)},${f1(a2)} ${f1(b1)},${f1(b2)} ${f1(c1)},${f1(c2)}" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
  const shield = k.poly([[22, Y, 126], [56, Y, 126], [56, Y, 108], [39, Y, 94], [22, Y, 108]], ORANGE, 'stroke="none"');
  return {
    w: 320, h: 270,
    art: [
      part('shade', 0, k.shadow(-10, -10, 170, 70)),
      part('drop', 0, k.box(-10, -10, 0, 170, 70, 10)),
      /* The phone: navy body, white screen on its face. */
      part('rise', 1, k.box(0, 0, 10, 70, Y, 138, { left: NAVY, right: NAVY_L, top: NAVY_L })
        + faceRect(k, 5, 65, Y, 20, 140, F_LEFT)),
      part('unfurl', 2, rows),
      part('pop', 2.8, shield + tick),
      /* The gate: two posts and a bar, orange. */
      part('rise', 3.2, k.box(96, 30, 10, 12, 12, 70) + k.box(140, 30, 10, 12, 12, 70)),
      part('slide', 3.8, k.box(96, 32, 62, 56, 8, 8, { top: OR_T2, left: ORANGE, right: OR_D })),
    ].join(''),
  };
}

/* An AI film: a screen with a play mark, a clapperboard's striped bar
   swinging open over it, and a spark of orange for the AI. */
function film() {
  const k = kit(140, 100);
  const Y = 18;
  const [px, py] = k.P(70, Y, 62);
  const play = `<polygon points="${f1(px - 11)},${f1(py - 16)} ${f1(px - 11)},${f1(py + 16)} ${f1(px + 17)},${f1(py)}" fill="${ORANGE}" stroke="none"/>`;
  const stripes = [0, 1, 2, 3, 4].map((i) => k.poly([[6 + i * 26, Y, 116], [18 + i * 26, Y, 116], [30 + i * 26, Y, 130], [18 + i * 26, Y, 130]], i % 2 ? NAVY : F_LEFT, 'stroke="none"')).join('');
  const [sx, sy] = k.P(150, 30, 150);
  const spark = `<path d="M${f1(sx)},${f1(sy - 18)} L${f1(sx + 5)},${f1(sy - 5)} L${f1(sx + 18)},${f1(sy)} L${f1(sx + 5)},${f1(sy + 5)} L${f1(sx)},${f1(sy + 18)} L${f1(sx - 5)},${f1(sy + 5)} L${f1(sx - 18)},${f1(sy)} L${f1(sx - 5)},${f1(sy - 5)} Z" fill="${ORANGE}" stroke="none"/>`;
  return {
    w: 320, h: 270,
    art: [
      part('shade', 0, k.shadow(-10, -10, 170, 80)),
      part('drop', 0, k.box(-10, -10, 0, 170, 80, 10)),
      part('rise', 1, k.box(0, 0, 10, 140, Y, 100, { left: NAVY, right: NAVY_L, top: NAVY_L })
        + faceRect(k, 8, 132, Y, 20, 104, NAVY_T)),
      part('pop', 2, play),
      part('swing', 2.6, k.box(0, 0, 112, 140, Y, 20, { left: F_LEFT, right: F_RIGHT, top: F_TOP }) + stripes),
      part('pop', 3.4, spark),
    ].join(''),
  };
}

export const TORII_FIGURES = { vr, phone, film };

/* One SVG string, the kit's stroke set on the group as every figure is. */
export function figureMarkup(fig, cls) {
  return `<svg class="${cls}" viewBox="0 0 ${fig.w} ${fig.h}" role="img" aria-hidden="true">`
    + `<g stroke="${LINE}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${fig.art}</g></svg>`;
}

/**
 * The isometric drawing kit the deck's icons are built with — shared by
 * Academic Programmes (ProgramCards) and the Executive Summary's bento tabs
 * (BentoPanel), so every figure has one line weight, one light and one grid.
 * Every colour here is black, white, a true grey, or the NGI navy (#171F48)
 * or orange (#EF8324) mixed with white.
 */
/* ---------- the palette, and nothing outside it ---------- */
export const LINE = '#8E8E8E';
export const F_TOP = '#F6F6F6';
export const F_LEFT = '#FFFFFF';
export const F_RIGHT = '#E2E2E2';
export const F_DEEP = '#CFCFCF';
export const NAVY = '#171F48';
export const NAVY_T = '#D1D2DA';  // navy, 80% toward white
export const NAVY_T2 = '#A2A5B6'; // navy, 60% toward white
export const ORANGE = '#EF8324';
export const OR_T = '#FCE6D3';    // orange, 80% toward white
export const OR_T2 = '#F9CDA7';   // orange, 60% toward white

export const C30 = 0.8660254;

/* ---------- a tiny isometric kit ---------- */
export function kit(ox, oy) {
  const P = (x, y, z) => [ox + (x - y) * C30, oy + (x + y) * 0.5 - z];
  const pts = (list) => list.map((p) => P(...p).map((v) => v.toFixed(1)).join(',')).join(' ');
  const poly = (list, fill, extra = '') => `<polygon points="${pts(list)}" fill="${fill}" ${extra}/>`;

  /* A cuboid: only the three faces a viewer above and in front can see —
     the top, the +y face (front left) and the +x face (front right). */
  const box = (x, y, z, w, d, hh, f = {}) => [
    poly([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + hh], [x, y + d, z + hh]], f.left || F_LEFT),
    poly([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + hh], [x + w, y, z + hh]], f.right || F_RIGHT),
    poly([[x, y, z + hh], [x + w, y, z + hh], [x + w, y + d, z + hh], [x, y + d, z + hh]], f.top || F_TOP),
  ].join('');

  /* A book lying flat: two boards, the page block recessed between them on the
     front-left face with two ruled lines, and the spine closing the right. */
  const book = (x, y, z, w, d, hh, f = {}) => {
    const b = 5;
    const inner = hh - 2 * b;
    const px1 = x + w - 9;
    const py1 = y + d - 5;
    const lines = [0.34, 0.68].map((t) => {
      const zz = z + b + inner * t;
      const [a1, a2] = P(x + 6, py1, zz);
      const [b1, b2] = P(px1 - 4, py1, zz);
      return `<line x1="${a1.toFixed(1)}" y1="${a2.toFixed(1)}" x2="${b1.toFixed(1)}" y2="${b2.toFixed(1)}" stroke="${F_DEEP}" stroke-width="1.6"/>`;
    }).join('');
    return [
      box(x, y, z, w, d, b, f),
      box(x + 2, y, z + b, w - 11, d - 5, inner, { left: F_LEFT, right: F_RIGHT, top: F_TOP }),
      lines,
      box(x + w - 9, y, z, 9, d, hh, { left: f.spineLeft || F_RIGHT, right: f.spine || F_DEEP, top: F_TOP }),
      box(x, y, z + hh - b, w, d, b, f),
    ].join('');
  };

  /* A flat rectangle lying on a top face, and a word printed on it. */
  const plate = (x, y, z, w, d, fill) => poly([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]], fill, 'stroke="none"');
  const word = (x, y, z, str, size, fill) => {
    const [X, Y] = P(x, y, z);
    return `<text transform="matrix(${C30} 0.5 ${-C30} 0.5 ${X.toFixed(1)} ${Y.toFixed(1)})" text-anchor="middle" dominant-baseline="central" font-family="var(--display, 'Open Sans', sans-serif)" font-weight="800" font-size="${size}" letter-spacing="1" fill="${fill}" stroke="none">${str}</text>`;
  };

  /* The construction lines the reference draws round its figures: the box's
     nine visible edges drawn solid (they draw themselves in), its three hidden
     ones dashed, and a handle at every visible corner. */
  const guides = (x0, y0, z0, x1, y1, z1) => {
    const v = {
      a: P(x0, y0, z1), b: P(x1, y0, z1), c: P(x1, y1, z1), d: P(x0, y1, z1),
      e: P(x1, y0, z0), f: P(x1, y1, z0), g: P(x0, y1, z0), k: P(x0, y0, z0),
    };
    const seg = (p, q, cls) => `<line class="${cls}" pathLength="1" x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}"/>`;
    const solid = [['a', 'b'], ['b', 'c'], ['c', 'd'], ['d', 'a'], ['b', 'e'], ['c', 'f'], ['d', 'g'], ['e', 'f'], ['f', 'g']]
      .map(([p, q]) => seg(v[p], v[q], 'pgc-g-edge')).join('');
    const hidden = [['k', 'e'], ['k', 'g'], ['k', 'a']].map(([p, q]) => seg(v[p], v[q], 'pgc-g-back')).join('');
    const knobs = ['a', 'b', 'c', 'd', 'e', 'f', 'g']
      .map((k) => `<circle class="pgc-g-knob" cx="${v[k][0].toFixed(1)}" cy="${v[k][1].toFixed(1)}" r="3.6"/>`).join('');
    return `<g class="pgc-guides">${hidden}${solid}${knobs}</g>`;
  };

  /* A soft footprint under the figure, so it stands on the card. */
  const shadow = (x, y, w, d) => poly([[x, y, 0], [x + w, y, 0], [x + w, y + d, 0], [x, y + d, 0]], '#000000', 'stroke="none" opacity="0.06" transform="translate(6 10)"');

  return { P, box, book, plate, word, guides, shadow, poly };
}

/* A figure is built in pieces that arrive in order: `m` names how a piece
   enters (drop, pop, slide, unfurl, swing, rise, fill, swoop — each a keyframe
   in the stylesheet) and `k` is its place in that figure's sequence. The card
   publishes the figure's start as `--pgc-base`, so the three books assemble
   one after another. */
export const part = (m, k, s) => `<g class="pgc-part pgc-m-${m}" style="--k:${k}">${s}</g>`;

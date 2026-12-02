import { h } from '../utils/dom.js';
import { media } from '../utils/media.js';
import { icon } from '../utils/icons.js';
import { registerStepper } from '../utils/slideSteps.js';
import { kit, C30, NAVY, NAVY_T, ORANGE, OR_T, F_RIGHT, F_DEEP } from '../utils/isoArt.js';

/**
 * The group's hierarchy as three stacked layers (2026-09-24), built to the
 * reference the user supplied ("Inside a Template System"): a heading and a
 * line on the left, and on the right three isometric plates standing one over
 * another on dashed construction lines — Nagarjuna Construction Company on
 * top, Nagarjuna Group of Institutions under it, the group's institutions on
 * the bottom plate. It replaced a flat tree of cards.
 *
 * A press on a layer (or on its row in the legend, or →) opens that layer
 * large: the sheet grows out of the plate it was pressed on.
 *   - NCC: the company's mark large, what the block's `about` says, and the
 *     two layers under it as ways in.
 *   - NGI (its plate, or the institutions' plate): the group's mark centred
 *     in a disc, its institutions' marks coming out of it. Only a card whose
 *     institution carries an `href` is a button — NCET, which opens the
 *     Profile of NCET tab, and the deck carries on from there.
 * Two views, so two tabs (2026-09-24: "two tabs would be enough").
 * Back, Escape or ← closes it; → walks NCC → NGI and then spills into the
 * next tab.
 *
 * The stack is drawn in the board's nominal pixels with the deck's own
 * isometric kit, so it shares one line weight and one light with every other
 * figure on the deck.
 */

const W = 280;      // a plate along x
const D = 190;      // a plate along y
const T = 16;       // its thickness
const GAP = 220;    // one plate's height above the next
const OX = 1020;
const OY = 476;
const NAVY_DEEP = '#0E132C';    // navy toward black
const ORANGE_DEEP = '#B8651C';  // orange toward black
/* Two views: the parent company, and the group with its institutions coming
   out of its mark. The bottom plate opens the group's view. */
const VIEWS = 2;
const viewOf = (i) => Math.min(i, VIEWS - 1);

export function NccHero(block) {
  const g = block.group || {};
  const kids = (block.institutions || []).filter((x) => x.name);
  const { P, box, poly } = kit(OX, OY);
  const f1 = (v) => v.toFixed(1);

  /* The three layers, top first — the order they are read and walked in. */
  const layers = [
    { key: 'ncc', num: '01', title: block.logoAlt || 'NCC', sub: block.kicker || 'The parent company', z: 2 * GAP,
      faces: { top: '#FFFFFF', left: NAVY, right: NAVY_DEEP } },
    { key: 'ngi', num: '02', title: 'NGI', sub: g.kicker || 'The group', z: GAP,
      faces: { top: '#FFFFFF', left: ORANGE, right: ORANGE_DEEP } },
    { key: 'inst', num: '03', title: 'Institutions', sub: `${kids.length} under the group`, z: 0,
      faces: { top: '#FFFFFF', left: F_RIGHT, right: F_DEEP } },
  ];

  /* An image lying on a plate: the plane's own matrix, so the picture sits on
     the surface the way the reference's pieces do. */
  const onPlane = (src, x, y, z, w, hh) => {
    const [X, Y] = P(0, 0, z);
    return `<g transform="matrix(${C30} 0.5 ${-C30} 0.5 ${f1(X)} ${f1(Y)})"><image href="${media(`/uploads/${src}`)}" x="${x}" y="${y}" width="${w}" height="${hh}" preserveAspectRatio="xMidYMid meet"/></g>`;
  };
  const inset = (z, m) => poly([[m, m, z], [W - m, m, z], [W - m, D - m, z], [m, D - m, z]], 'none', `stroke="${NAVY_T}" stroke-width="1.2" stroke-dasharray="5 5"`);
  const knobs = (z) => [[0, 0], [W, 0], [W, D], [0, D]]
    .map(([x, y]) => { const [a, b] = P(x, y, z); return `<circle class="nl-knob" cx="${f1(a)}" cy="${f1(b)}" r="3.6"/>`; }).join('');

  const plate = (L, i) => {
    const top = L.z + T;
    let items = '';
    if (L.key === 'ncc' && block.logo) items = onPlane(block.logo, 24, 34, top, W - 48, D - 68);
    if (L.key === 'ngi' && g.logo) items = onPlane(g.logo, 46, 18, top, W - 92, D - 36);
    if (L.key === 'inst') {
      /* Five tiles, three behind and two in front, each a little slab with its
         institution's mark lying on it. Drawn back to front. */
      const S = 78, GP = 12;
      const cells = kids.slice(0, 6).map((k, n) => {
        const row = n < 3 ? 0 : 1;
        const inRow = row ? Math.min(kids.length - 3, 3) : Math.min(kids.length, 3);
        const col = row ? n - 3 : n;
        const x0 = (W - (inRow * S + (inRow - 1) * GP)) / 2;
        return { k, x: x0 + col * (S + GP), y: 11 + row * (S + GP) };
      }).sort((a, b) => (a.x + a.y) - (b.x + b.y));
      items = cells.map((c) => box(c.x, c.y, top, S, S, 8, { top: '#FFFFFF', left: '#FFFFFF', right: F_RIGHT })
        + (c.k.logo ? onPlane(c.k.logo, c.x + 7, c.y + 7, top + 8, S - 14, S - 14) : '')).join('');
    }
    return `<g class="nl-layer" data-i="${i}" data-v="${viewOf(i)}" style="--i:${i}"><g class="nl-in">
      <g class="nl-slab" stroke="${F_RIGHT}" stroke-width="1" stroke-linejoin="round">${box(0, 0, L.z, W, D, T, L.faces)}</g>
      ${inset(top, 12)}${items}${knobs(top)}
    </g></g>`;
  };

  /* The construction lines between two plates, drawn after the lower plate
     and before the upper one: a vertical at each corner, dashed, and a slow
     orange light running down the front one. */
  const gap = (zLow, zHigh, n) => {
    const lines = [[0, 0, 'back'], [0, D, ''], [W, 0, ''], [W, D, '']].map(([x, y, cls]) => {
      const [a, b] = P(x, y, zHigh);
      const [, c] = P(x, y, zLow + T);
      return `<line class="nl-guide ${cls ? 'nl-guide--back' : ''}" x1="${f1(a)}" y1="${f1(b)}" x2="${f1(a)}" y2="${f1(c)}"/>`;
    }).join('');
    const [fa, fb] = P(W, D, zHigh);
    const [, fc] = P(W, D, zLow + T);
    const light = `<line class="nl-light" style="--n:${n}" x1="${f1(fa)}" y1="${f1(fb)}" x2="${f1(fa)}" y2="${f1(fc)}" pathLength="100"/>`;
    return `<g class="nl-gap" style="--n:${n}">${lines}${light}</g>`;
  };

  const svg = `<svg class="nl-stack" viewBox="0 0 1600 780" aria-hidden="true">
    <defs><filter id="nl-glow" x="-200%" y="-20%" width="500%" height="140%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    <g class="nl-shadow">${poly([[0, 0, 0], [W, 0, 0], [W, D, 0], [0, D, 0]], '#000000', 'opacity="0.07" transform="translate(10 22)"')}</g>
    ${plate(layers[2], 2)}${gap(0, GAP, 1)}${plate(layers[1], 1)}${gap(GAP, 2 * GAP, 0)}${plate(layers[0], 0)}
  </svg>`;

  /* The labels, off the right corner of each plate on a hairline. */
  const labels = layers.map((L, i) => {
    const [x, y] = P(W, 0, L.z + T);
    return h('button', {
      type: 'button', class: 'nl-label', 'data-i': String(i), 'data-v': String(viewOf(i)),
      style: { left: `${Math.round(x)}px`, top: `${Math.round(y)}px`, '--i': String(i) },
      'aria-label': `Open ${L.title}`,
    },
    h('span', { class: 'nl-label__rule' }),
    h('span', { class: 'nl-label__text' },
      h('span', { class: 'nl-label__num', text: L.num }),
      h('span', { class: 'nl-label__title', text: L.title }),
      h('span', { class: 'nl-label__sub', text: L.sub })));
  });

  /* The left column's index: the two ways in, set on a dashed construction
     line with a knob at each stop, the way the plates stand on theirs. Each
     carries a small drawn plate in its layer's colours. */
  const glyph = (faces, tiles) => {
    const m = kit(34, 13);
    const body = m.box(0, 0, 0, 40, 28, 9, faces)
      + (tiles
        ? [3, 15, 27].map((x) => m.box(x, 7, 9, 10, 14, 4, { top: '#FFFFFF', left: '#FFFFFF', right: F_RIGHT })).join('')
        : m.plate(13, 8, 9, 14, 12, ORANGE));
    return `<svg class="nl-step__glyph" viewBox="0 0 80 52" aria-hidden="true"><g stroke="${F_RIGHT}" stroke-width="0.8" stroke-linejoin="round">${body}</g></svg>`;
  };
  const steps = [
    { kicker: block.kicker || 'The parent company', title: block.title || 'Nagarjuna Construction Company', faces: { ...layers[0].faces, top: NAVY_T } },
    { kicker: `${g.kicker || 'The group'} and its ${kids.length} institutions`, title: g.name || 'Nagarjuna Group of Institutions', faces: { ...layers[1].faces, top: OR_T }, tiles: true },
  ];
  const legend = steps.map((S, v) => h('button', { type: 'button', class: 'nl-step', 'data-v': String(v), style: { '--i': String(v) } },
    h('span', { class: 'nl-step__knob' }),
    h('span', { class: 'nl-step__art', html: glyph(S.faces, S.tiles) }),
    h('span', { class: 'nl-step__body' },
      h('span', { class: 'nl-step__kicker' }, h('b', { text: String(v + 1).padStart(2, '0') }), h('span', { text: S.kicker })),
      h('span', { class: 'nl-step__title', text: S.title }),
      h('span', { class: 'nl-step__rule' })),
    h('span', { class: 'nl-step__go' }, icon('arrow-right', { size: 20 }))));

  const head = h('div', { class: 'nl-head' },
    h('p', { class: 'nl-kicker', text: 'The hierarchy' }),
    h('h2', { class: 'nl-title' },
      h('span', { class: 'nl-title__a', text: 'Inside the' }),
      h('span', { class: 'nl-title__b', text: block.heading || 'Nagarjuna Group' })),
    block.lead ? h('p', { class: 'nl-lead', text: block.lead }) : null,
    h('div', { class: 'nl-index' }, ...legend));

  const stackWrap = h('div', { class: 'nl-stack-wrap', html: svg });
  const board = h('div', { class: 'nl-board' }, head, stackWrap, ...labels);

  /* ---------- the sheet a layer opens into ---------- */
  const content = h('div', { class: 'nl-sheet__content' });
  const tabs = [block.logoAlt || 'NCC', 'NGI'].map((t, v) => h('button', { type: 'button', class: 'nl-tab', 'data-v': String(v), text: t }));
  const back = h('button', { type: 'button', class: 'nl-back' }, icon('arrow-left', { size: 18 }), h('span', { text: 'Back' }));
  const sheet = h('div', { class: 'nl-sheet' }, h('div', { class: 'nl-sheet__bar' }, back, h('div', { class: 'nl-tabs' }, ...tabs)), content);
  const scrim = h('div', { class: 'nl-scrim' });
  const detail = h('div', { class: 'nl-detail', 'aria-hidden': 'true' }, scrim, sheet);

  const root = h('div', { class: 'nl-root' }, h('div', { class: 'nl-ground', 'aria-hidden': 'true' }), board, detail);

  const img = (src, alt, cls) => h('img', { class: cls, src: media(`/uploads/${src}`), alt: alt || '', decoding: 'async' });

  const views = [
    () => h('div', { class: 'nl-view nl-view--ncc' },
      h('div', { class: 'nl-ncc__mark' }, block.logo ? img(block.logo, block.logoAlt || 'NCC', 'nl-ncc__logo') : null),
      h('div', { class: 'nl-ncc__copy' },
        h('p', { class: 'nl-view__kicker', text: `01  ${block.kicker || 'The parent company'}` }),
        h('h3', { class: 'nl-view__title', text: block.title || 'Nagarjuna Construction Company' }),
        block.about ? h('p', { class: 'nl-view__lead', text: block.about }) : null,
        h('p', { class: 'nl-view__small', text: 'Under it' }),
        h('div', { class: 'nl-ncc__under' },
          h('button', { type: 'button', class: 'nl-chip', 'data-go': '1' },
            g.logo ? img(g.logo, '', 'nl-chip__logo') : null,
            h('span', { class: 'nl-chip__body' },
              h('span', { class: 'nl-chip__text', text: g.name || 'Nagarjuna Group of Institutions' }),
              h('span', { class: 'nl-chip__sub', text: `${kids.length} institutions under it` })),
            icon('arrow-right', { size: 18 }))))),

    () => {
      /* The hierarchy alone (2026-09-30: "I don't want you to show those
         photos… just cleanly, neatly show the hierarchy… NGI and under NGI
         the colleges… change the theme of that page"). societyView stays in
         the file, unused; the leaders are still stored on the block. */
      return hierarchyView();
      /* The group's mark in the middle, and its institutions coming out of it:
         each card starts on the mark and travels out to its seat on an
         ellipse, along a dashed line that draws itself from the mark, with a
         slow orange light running down it after. Only an institution with an
         `href` is a button — NCET, which opens its profile. */
      const n = kids.length;
      const seats = kids.map((_, i) => {
        /* From the top left, clockwise: the first card, NCET, is where the eye
           starts, and no seat lands under the sheet's Back or its tabs. */
        const a = (-126 + (360 / n) * i) * Math.PI / 180;
        return { x: 50 + 36 * Math.cos(a), y: 50 + 38 * Math.sin(a) };
      });
      const links = `<svg class="nl-links" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${seats.map((p, i) =>
        `<line class="nl-link" style="--i:${i}" pathLength="100" x1="50" y1="50" x2="${p.x.toFixed(2)}" y2="${p.y.toFixed(2)}"/><line class="nl-link-light" style="--i:${i}" pathLength="100" x1="50" y1="50" x2="${p.x.toFixed(2)}" y2="${p.y.toFixed(2)}"/>`).join('')}</svg>`;
      const cards = kids.map((k, i) => {
        const seat = { left: `${seats[i].x}%`, top: `${seats[i].y}%`, '--i': String(i) };
        const plate = h('span', { class: 'nl-inst__plate' }, k.logo ? img(k.logo, k.name, 'nl-inst__logo') : h('span', { class: 'nl-inst__name', text: k.name }));
        if (!k.href) return h('div', { class: 'nl-inst', style: seat }, h('span', { class: 'nl-inst__face' }, plate));
        const card = h('button', { type: 'button', class: 'nl-inst is-link', style: seat, 'aria-label': `Open ${k.name}` },
          h('span', { class: 'nl-inst__face' }, plate,
            h('span', { class: 'nl-inst__go' }, h('span', { text: 'Open profile' }), icon('arrow-right', { size: 16 }))));
        card.addEventListener('click', () => { window.location.hash = k.href; });
        return card;
      });
      return h('div', { class: 'nl-view nl-view--ngi' },
        h('div', { class: 'nl-links-wrap', html: links }),
        h('div', { class: 'nl-ngi__disc' },
          h('span', { class: 'nl-ngi__ring' }),
          h('p', { class: 'nl-view__kicker', text: `02  ${g.kicker || 'The group'}` }),
          g.logo ? img(g.logo, g.name || 'NGI', 'nl-ngi__logo') : h('span', { class: 'nl-view__title', text: g.name || '' }),
          h('p', { class: 'nl-ngi__count', text: `${n} institutions` })),
        ...cards);
    },
  ];

  /* NGI's view with its leadership (2026-09-28: "the four members' photos
     highlighted with the NGI logo, and the sub branches the second highlighted
     thing"). The group's mark stands in the middle of the society's four
     members, two either side, as the first thing on the sheet; under them a
     drawn tree branches down to the five institutions, the second. The tree
     draws itself from the mark and an orange light runs down its branches, as
     the old orbit's lines did. Only an institution with an `href` is a
     button — NCET, which opens its profile. */
  function societyView() {
    const leaders = block.leaders;
    const half = Math.ceil(leaders.length / 2);
    const person = (m, i, order) => h('figure', { class: 'nl-ldr', style: { '--o': String(order), '--i': String(i) } },
      h('span', { class: 'nl-ldr__photo' }, m.photo ? img(m.photo, m.name, 'nl-ldr__img') : null),
      h('figcaption', { class: 'nl-ldr__band' },
        h('span', { class: 'nl-ldr__role', text: m.role }),
        h('span', { class: 'nl-ldr__name', text: m.name })));
    /* They arrive from the mark outward: the two beside it first. */
    const left = leaders.slice(0, half).map((m, i) => person(m, i, half - 1 - i));
    const right = leaders.slice(half).map((m, i) => person(m, half + i, i));
    const disc = h('div', { class: 'nl-soc__disc' },
      h('span', { class: 'nl-ngi__ring' }),
      h('p', { class: 'nl-view__kicker', text: `02  ${g.kicker || 'The group'}` }),
      g.logo ? img(g.logo, g.name || 'NGI', 'nl-soc__logo') : h('span', { class: 'nl-view__title', text: g.name || '' }));

    const n = kids.length;
    /* The tree is plain lines, not a stretched SVG: a dash on a stretched
       stroke cannot be drawn evenly. Each drop stands on the exact centre of
       its card's column (the grid's own gap included), so the lines land on
       the cards whatever the sheet's width. */
    const tree = h('div', { class: 'nl-tree', style: { '--n': String(n) }, 'aria-hidden': 'true' },
      h('span', { class: 'nl-tree__trunk' }, h('span', { class: 'nl-tree__spark' })),
      h('span', { class: 'nl-tree__rail' }),
      ...kids.map((_, i) => h('span', { class: 'nl-tree__drop', style: { '--i': String(i) } }, h('span', { class: 'nl-tree__spark' }))));
    const cards = kids.map((k, i) => {
      const plate = h('span', { class: 'nl-br__plate' }, k.logo ? img(k.logo, k.name, 'nl-br__logo') : h('span', { class: 'nl-inst__name', text: k.name }));
      if (!k.href) return h('div', { class: 'nl-br', style: { '--i': String(i) } }, plate);
      const card = h('button', { type: 'button', class: 'nl-br is-link', style: { '--i': String(i) }, 'aria-label': `Open ${k.name}` },
        plate, h('span', { class: 'nl-br__go' }, h('span', { text: 'Open profile' }), icon('arrow-right', { size: 14 })));
      card.addEventListener('click', () => { window.location.hash = k.href; });
      return card;
    });

    return h('div', { class: 'nl-view nl-view--society' },
      h('div', { class: 'nl-soc__council' }, ...left, disc, ...right),
      block.society ? h('p', { class: 'nl-soc__label', text: block.society }) : null,
      h('div', { class: 'nl-soc__tree' }, tree),
      h('div', { class: 'nl-soc__branches', style: { '--n': String(n) } }, ...cards));
  }

  /* NGI as an organisation chart: the group on one navy card at the head,
     a line that draws down from it and opens across, and one white card per
     college hanging from it, each with its own mark and its name. The line
     draws in, the colleges drop in along it one after another, and a slow
     orange light then runs down the tree. Only a college with an `href` is a
     button (NCET, which opens its profile). */
  function hierarchyView() {
    const n = kids.length;
    const head = h('div', { class: 'nh-head' },
      h('span', { class: 'nh-head__plate' }, g.logo ? img(g.logo, g.name || 'NGI', 'nh-head__logo') : null),
      h('span', { class: 'nh-head__copy' },
        h('span', { class: 'nh-head__kicker', text: g.kicker || 'The group' }),
        h('span', { class: 'nh-head__name', text: g.name || 'Nagarjuna Group of Institutions' }),
        h('span', { class: 'nh-head__count', text: `${n} institutions` })));
    const cols = kids.map((k, i) => {
      const body = [
        h('span', { class: 'nh-card__n', text: String(i + 1).padStart(2, '0') }),
        h('span', { class: 'nh-card__plate' }, k.logo ? img(k.logo, k.name, 'nh-card__logo') : null),
        h('span', { class: 'nh-card__name', text: k.name }),
      ];
      if (k.href) body.push(h('span', { class: 'nh-card__go' }, h('span', { text: 'Open profile' }), icon('arrow-right', { size: 14 })));
      const card = k.href
        ? h('button', { type: 'button', class: 'nh-card is-link', 'aria-label': `Open ${k.name}` }, ...body)
        : h('div', { class: 'nh-card' }, ...body);
      if (k.href) card.addEventListener('click', () => { window.location.hash = k.href; });
      return h('div', { class: 'nh-col', style: { '--i': String(i) } },
        h('span', { class: 'nh-drop', 'aria-hidden': 'true' }, h('span', { class: 'nh-spark' })),
        card);
    });
    return h('div', { class: 'nl-view nl-view--tree' },
      head,
      h('span', { class: 'nh-trunk', 'aria-hidden': 'true' }, h('span', { class: 'nh-spark' })),
      h('div', { class: 'nh-row', style: { '--n': String(n) } },
        h('span', { class: 'nh-rail', 'aria-hidden': 'true' }),
        ...cols));
  }

  let open = -1;

  function render(i) {
    content.replaceChildren(views[i]());
    tabs.forEach((t, n) => t.classList.toggle('is-on', n === i));
    content.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => show(Number(b.dataset.go))));
  }

  /* The sheet grows out of the plate that was pressed: laid out full size,
     mapped back onto the plate's rectangle, and released a frame later. */
  function show(i, src) {
    if (i === open) return;
    const wasOpen = open >= 0;
    open = i;
    render(i);
    if (wasOpen) return;
    detail.setAttribute('aria-hidden', 'false');
    /* Full screen, not a card (2026-09-28: "remove that and use full
       screen"): the view takes the whole slide on the slide's own ground and
       the landing fades away under it. It used to grow out of the pressed
       plate as a card (a FLIP); with no card there is nothing to grow. */
    root.classList.add('is-open');
    void src;
  }

  function hide() {
    if (open < 0) return;
    open = -1;
    detail.setAttribute('aria-hidden', 'true');
    root.classList.remove('is-open');
  }

  /* Pointing: the layers of one view, their labels and its index stop light
     together — the NGI stop lights both the group's plate and the institutions'. */
  const hot = (v) => {
    root.classList.toggle('is-pointing', v >= 0);
    root.querySelectorAll('.nl-layer, .nl-label, .nl-step').forEach((e) => e.classList.toggle('is-hot', Number(e.dataset.v) === v));
  };
  const wire = (el) => {
    el.addEventListener('pointerenter', () => hot(Number(el.dataset.v)));
    el.addEventListener('pointerleave', () => hot(-1));
    el.addEventListener('click', () => { hot(-1); show(Number(el.dataset.v), el); });
  };
  stackWrap.querySelectorAll('.nl-layer').forEach(wire);
  labels.forEach(wire);
  legend.forEach(wire);
  tabs.forEach((t) => t.addEventListener('click', () => show(Number(t.dataset.v))));
  back.addEventListener('click', hide);
  scrim.addEventListener('click', hide);

  /* Escape closes the sheet and nothing else. Bound in the capture phase and
     stopped, so the deck stays presenting; unbinds itself with the slide. */
  const onKey = (e) => {
    if (!root.isConnected) { document.removeEventListener('keydown', onKey, true); return; }
    if (open < 0 || e.key !== 'Escape' || document.querySelector('.lightbox')) return;
    e.preventDefault();
    e.stopPropagation();
    hide();
  };
  document.addEventListener('keydown', onKey, true);

  /* → opens NCC, then NGI, then the next tab; ← walks
     back and closes the sheet from NCC. */
  registerStepper((delta) => {
    if (!root.isConnected) return false;
    if (delta > 0) {
      if (open >= VIEWS - 1) return false;
      show(open + 1);
      return true;
    }
    if (open < 0) return false;
    if (open === 0) hide(); else show(open - 1);
    return true;
  });

  return root;
}

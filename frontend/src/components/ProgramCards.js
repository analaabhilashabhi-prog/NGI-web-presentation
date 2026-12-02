import { h } from '../utils/dom.js';
import { ghostTitle } from '../utils/ghostTitle.js';
import { registerStepper } from '../utils/slideSteps.js';
import { icon } from '../utils/icons.js';

/**
 * Academic Programmes as cards (2026-09-24), built to a reference the user
 * supplied: a row of white cards, each with a large isometric figure standing
 * out of its top edge, the name and a short description under it, and a pill
 * at the foot. The figures follow a second reference — grey line art on pale
 * faces, a book with a mortarboard — redrawn three times, not copied: each
 * programme gets its own figure and its own signature colour off the NGI
 * wordmark.
 *
 *   UG        one thick book, a pencil across it, a ribbon      navy
 *   PG        two books stacked off-centre, a mortarboard        orange
 *   Research  a slab of a book, a flask, a magnifier            navy + orange
 *
 * The figures are drawn here, in code, through one isometric projection, so the
 * three share a line weight, a light and a grid and nothing has to be kept in
 * step with an image file. Every colour is black, white, a true grey, or the
 * logo's navy (#171F48) or orange (#EF8324) mixed with white.
 *
 * The selected card is the highlighted one: its figure lifts and the
 * reference's construction lines — the bounding box, its corner handles, the
 * dashed back edges — draw themselves round it. Hover selects, and so does the
 * right arrow, through `slideSteps`, so the deck's four keys walk the three
 * cards and then spill into the next tab. "Learn more" opens the programme's
 * own table, which is the data the old bookshelf carried.
 */

import {
  LINE, F_TOP, F_LEFT, F_RIGHT, F_DEEP, NAVY, NAVY_T, NAVY_T2, ORANGE, OR_T, OR_T2, kit, part,
} from '../utils/isoArt.js';

/* ---------- the three figures ---------- */
const VIEW = { w: 340, h: 300 };


function figureUG() {
  const k = kit(150, 92);
  const W = 200, D = 140, H = 46;
  /* A navy ribbon hanging out of the pages, on the front-left face. */
  const ribbon = k.poly([[150, D, H - 4], [166, D, H - 4], [166, D, -16], [158, D, -7], [150, D, -16]], NAVY, `stroke="${NAVY}"`);
  /* The pencil lies along the book's depth, eraser at the back. */
  const px = 150, pw = 13, pz = H, ph = 13;
  const pencil = [
    k.box(px, 14, pz, pw, 14, ph, { left: NAVY_T, right: NAVY_T2, top: NAVY_T }),
    k.box(px, 28, pz, pw, 78, ph, { left: F_LEFT, right: F_RIGHT, top: F_TOP }),
    k.poly([[px, 106, pz + ph], [px + pw, 106, pz + ph], [px + pw / 2, 128, pz + ph / 2]], F_TOP),
    k.poly([[px + pw, 106, pz], [px + pw, 106, pz + ph], [px + pw / 2, 128, pz + ph / 2]], F_RIGHT),
    k.poly([[px, 106, pz], [px + pw, 106, pz], [px + pw / 2, 128, pz + ph / 2]], F_LEFT),
    k.poly([[px + pw / 2 - 3, 121, pz + ph / 2 + 1], [px + pw / 2 + 3, 121, pz + ph / 2 + 1], [px + pw / 2, 128, pz + ph / 2]], NAVY, `stroke="${NAVY}"`),
  ].join('');
  return {
    art: [
      part('shade', 0, k.shadow(0, 0, W, D)),
      part('drop', 0, k.book(0, 0, 0, W, D, H)),
      part('pop', 1, k.plate(18, 24, H, 112, 86, NAVY_T) + k.word(74, 67, H, 'UG', 40, NAVY)),
      part('unfurl', 2, ribbon),
      part('slide', 3, pencil),
    ].join(''),
    guides: k.guides(-8, -8, -18, W + 8, D + 8, H + 30),
  };
}

function figurePG() {
  const k = kit(150, 104);
  const cap = (() => {
    /* The cap stands taller than the board is wide, so its body shows
       under the board's front corner rather than hiding behind it. */
    const cx = 120, cy = 50, top = 112;
    const [bx, by] = k.P(cx, cy, top);
    const [ex, ey] = k.P(cx + 42, cy, top);
    return part('drop', 3, [
      k.box(cx - 27, cy - 27, 72, 54, 54, 34, { left: F_LEFT, right: F_RIGHT, top: F_TOP }),
      k.box(cx - 44, cy - 44, 106, 88, 88, 6, { left: F_RIGHT, right: F_DEEP, top: F_LEFT }),
    ].join('')) + part('swing', 4, [
      /* The tassel: a cord from the button to the edge, then hanging. It
         swings in from the button, which is its pivot. */
      `<polyline points="${bx.toFixed(1)},${by.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)} ${ex.toFixed(1)},${(ey + 44).toFixed(1)}" fill="none" stroke="${ORANGE}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,
      `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="6" fill="${ORANGE}" stroke="${ORANGE}"/>`,
      `<path d="M${(ex - 6).toFixed(1)},${(ey + 44).toFixed(1)} L${(ex + 6).toFixed(1)},${(ey + 44).toFixed(1)} L${(ex + 9).toFixed(1)},${(ey + 70).toFixed(1)} L${(ex - 9).toFixed(1)},${(ey + 70).toFixed(1)} Z" fill="${OR_T2}" stroke="${ORANGE}"/>`,
    ].join(''));
  })();
  return {
    art: [
      part('shade', 0, k.shadow(0, 0, 190, 135)),
      part('drop', 0, k.book(0, 0, 0, 190, 135, 36, { spine: F_DEEP })),
      part('drop', 1, k.book(16, 8, 36, 158, 116, 36, { spine: OR_T2, spineLeft: OR_T })),
      part('pop', 2, k.plate(22, 70, 72, 62, 48, OR_T) + k.word(53, 94, 72, 'PG', 30, ORANGE)),
      cap,
    ].join(''),
    guides: k.guides(-8, -8, 0, 198, 143, 150),
  };
}

function figureResearch() {
  const k = kit(158, 112);
  const W = 196, D = 150, H = 32;
  const [bx, by] = k.P(70, 62, H);
  const flask = (() => {
    const neck = 12, bodyW = 52;
    const top = by - 128, shoulder = by - 84, bottom = by - 4;
    const body = `M${bx - neck},${top} L${bx - neck},${shoulder} L${bx - bodyW},${bottom} A${bodyW} 16 0 0 0 ${bx + bodyW},${bottom} L${bx + neck},${shoulder} L${bx + neck},${top} Z`;
    const liquidTop = by - 42;
    const half = neck + (bodyW - neck) * ((liquidTop - shoulder) / (bottom - shoulder));
    const liquid = `M${bx - half},${liquidTop} L${bx - bodyW},${bottom} A${bodyW} 16 0 0 0 ${bx + bodyW},${bottom} L${bx + half},${liquidTop} Z`;
    /* The glass rises onto the book, the liquid fills it from the bottom, and
       the bubbles then keep rising — the one piece of the slide that never
       stops, and small enough not to compete with anything. */
    return part('rise', 2, [
      `<path d="${body}" fill="${F_LEFT}"/>`,
      part('fill', 3, `<path d="${liquid}" fill="${NAVY}" stroke="none"/>`
        + `<ellipse cx="${bx}" cy="${liquidTop}" rx="${half}" ry="${half * 0.32}" fill="${NAVY_T}" stroke="${NAVY}" stroke-width="2"/>`),
      `<path d="${body}" fill="none"/>`,
      `<ellipse cx="${bx}" cy="${top}" rx="${neck + 4}" ry="5" fill="${F_TOP}"/>`,
      `<circle class="pgc-bubble" style="--b:0" cx="${bx - 6}" cy="${liquidTop - 16}" r="5" fill="${OR_T}" stroke="${ORANGE}" stroke-width="2"/>`,
      `<circle class="pgc-bubble" style="--b:1" cx="${bx + 5}" cy="${liquidTop - 38}" r="3.6" fill="${OR_T}" stroke="${ORANGE}" stroke-width="2"/>`,
      `<circle class="pgc-bubble" style="--b:2" cx="${bx - 1}" cy="${liquidTop - 58}" r="2.6" fill="${ORANGE}" stroke="${ORANGE}" stroke-width="1.5"/>`,
    ].join(''));
  })();
  const lens = (() => {
    const [cx, cy] = k.P(150, 70, H + 52);
    const hx = cx + 42, hy = cy + 46;
    return part('swoop', 4, [
      `<line x1="${cx + 20}" y1="${cy + 22}" x2="${hx}" y2="${hy}" stroke="${LINE}" stroke-width="15" stroke-linecap="round"/>`,
      `<line x1="${cx + 20}" y1="${cy + 22}" x2="${hx}" y2="${hy}" stroke="${F_RIGHT}" stroke-width="9" stroke-linecap="round"/>`,
      `<circle cx="${cx}" cy="${cy}" r="33" fill="${F_LEFT}" fill-opacity="0.7" stroke="${ORANGE}" stroke-width="7"/>`,
      `<path d="M${cx - 16},${cy - 10} A20 20 0 0 1 ${cx - 4},${cy - 20}" fill="none" stroke="${OR_T2}" stroke-width="4" stroke-linecap="round"/>`,
    ].join(''));
  })();
  return {
    art: [
      part('shade', 0, k.shadow(0, 0, W, D)),
      part('drop', 0, k.book(0, 0, 0, W, D, H, { spine: NAVY_T2, spineLeft: NAVY_T })),
      part('pop', 1, k.plate(20, 98, H, 90, 42, NAVY_T) + k.word(65, 119, H, 'PhD', 26, NAVY)),
      flask,
      lens,
    ].join(''),
    guides: k.guides(-8, -8, 0, W + 8, D + 8, 170),
  };
}

const FIGURES = { ug: figureUG, pg: figurePG, research: figureResearch };

function figureSvg(icon) {
  const f = (FIGURES[icon] || figureUG)();
  return `<svg class="pgc-svg" viewBox="0 0 ${VIEW.w} ${VIEW.h}" role="img" aria-hidden="true">`
    + `${f.guides}<g class="pgc-figure" stroke="${LINE}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${f.art}</g></svg>`;
}

/* "Since 2001 · Intake 900" is drawn as its parts with a space between them,
   no separator mark (on request: "just use space"). The stored text is left as
   it came, so the table and anything else reading it are unchanged. */
function metaLine(meta) {
  const parts = String(meta).split(/\s*[·•|]\s*/).filter(Boolean);
  return h('p', { class: 'pgc-meta' }, ...parts.map((t) => h('span', { text: t })));
}

/* ---------- a course's glass figure ----------
   Three translucent rounded tiles stacked in the isometric kit, filled with
   soft navy-into-orange gradients over a blurred glow, the course's symbol from
   the deck's line library set into the top tile — the reference's glassy
   objects, in the deck's own drawing and its own two colours. Every other card
   has a small glass orb floating beside the stack. */
let artUid = 0;
function courseArt(iconName, accent, seed) {
  const id = `pca${++artUid}`;
  const C = 0.8660254;
  const ox = 138, oy = 150;
  const plane = (z) => `matrix(${C} 0.5 ${-C} 0.5 ${ox} ${oy - z})`;
  const warm = accent === 'orange' || seed % 2 === 1;
  const [a, b] = warm ? [OR_T2, NAVY_T] : [NAVY_T2, OR_T];
  const glyph = (() => { try { return icon(iconName || 'book').innerHTML; } catch { return ''; } })();
  const W = 124;
  const tile = (z, n, alpha) => `
    <g transform="${plane(z)}">
      <rect x="${-W / 2 + 6}" y="${-W / 2 + 6}" width="${W}" height="${W}" rx="26" fill="url(#${id}e)" opacity="${alpha}"/>
      <rect x="${-W / 2}" y="${-W / 2}" width="${W}" height="${W}" rx="26" fill="url(#${id}f${n})" opacity="${alpha}" stroke="#FFFFFF" stroke-opacity="0.9" stroke-width="2"/>
    </g>`;
  const orb = seed % 2 === 0 ? `
    <circle class="pgc-orb" cx="214" cy="64" r="24" fill="url(#${id}o)"/>
    <circle cx="206" cy="56" r="7" fill="#FFFFFF" opacity="0.8"/>` : '';
  return `<svg class="pgc-course__svg" viewBox="0 0 260 250" aria-hidden="true">
    <defs>
      <radialGradient id="${id}g" cx="0.55" cy="0.45" r="0.6"><stop offset="0" stop-color="${warm ? ORANGE : NAVY}" stop-opacity="0.26"/><stop offset="1" stop-color="${warm ? ORANGE : NAVY}" stop-opacity="0"/></radialGradient>
      <linearGradient id="${id}f0" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0.9"/><stop offset="1" stop-color="${a}"/></linearGradient>
      <linearGradient id="${id}f1" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></linearGradient>
      <linearGradient id="${id}f2" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="${b}"/></linearGradient>
      <linearGradient id="${id}e" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${warm ? ORANGE : NAVY}" stop-opacity="0.55"/></linearGradient>
      <radialGradient id="${id}o" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#FFFFFF"/><stop offset="0.6" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></radialGradient>
    </defs>
    <ellipse cx="140" cy="120" rx="130" ry="110" fill="url(#${id}g)"/>
    <g class="pgc-stack">
      ${tile(0, 1, 0.62)}
      ${tile(30, 0, 0.78)}
      ${tile(60, 2, 0.96)}
      <g transform="${plane(60)}"><g transform="translate(-36 -36) scale(3)" fill="none" stroke="${NAVY}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${glyph}</g></g>
    </g>
    ${orb}
  </svg>`;
}

/* ---------- the slide ---------- */
export function ProgramCards(block) {
  const programs = (block.programs || []).filter((p) => p.title);
  const root = h('div', { class: 'pgc-root', tabindex: '-1' });
  if (!programs.length) return root;

  let active = 0;
  let open = -1;

  if (block.title || block.eyebrow) {
    root.appendChild(h('header', { class: 'pgc-head' },
      block.eyebrow ? h('p', { class: 'pgc-eyebrow', text: block.eyebrow }) : null,
      ...(block.title ? ghostTitle(block.title) : []),
      block.lead ? h('p', { class: 'pgc-lead', text: block.lead }) : null));
  }

  const row = h('div', { class: 'pgc-row', style: { '--pgc-n': String(programs.length) } });
  const cards = programs.map((p, i) => {
    const cta = h('button', { class: 'pgc-cta', type: 'button' },
      h('span', { text: p.cta || 'Learn more' }), h('span', { class: 'pgc-arrow', 'aria-hidden': 'true', text: '→' }));
    /* The card's words arrive after its figure, one line at a time. */
    const line = (t, el) => { el.classList.add('pgc-in'); el.style.setProperty('--t', String(t)); return el; };
    const card = h('article', {
      class: 'pgc-card',
      'data-accent': p.accent || 'navy',
      style: { '--pgc-i': String(i) },
      'aria-label': p.title,
    },
    h('div', { class: 'pgc-art', html: figureSvg(p.icon) }),
    h('div', { class: 'pgc-body' },
      p.kicker ? line(0, h('p', { class: 'pgc-kicker', text: p.kicker })) : null,
      line(1, h('h3', { class: 'pgc-title', text: p.title })),
      p.meta ? line(2, metaLine(p.meta)) : null,
      p.description ? line(3, h('p', { class: 'pgc-desc', text: p.description })) : null,
      p.rows?.length ? line(4, cta) : null));
    card.addEventListener('pointerenter', () => select(i));
    card.addEventListener('click', (e) => {
      if (e.target.closest('.pgc-cta') || (active === i && e.target.closest('.pgc-art'))) openSheet(i);
      else select(i);
    });
    row.appendChild(card);
    return card;
  });
  root.appendChild(row);

  function select(i) {
    clearTimeout(firstLight);
    active = Math.max(0, Math.min(programs.length - 1, i));
    cards.forEach((c, j) => c.classList.toggle('is-active', j === active));
  }
  /* The first card is lit once its own figure has landed, so the highlight
     draws in over a finished book rather than over pieces still arriving.
     A hover or a key press before then lights what was chosen instead.
     `isConnected` is read when the timer fires, never when it is set. */
  const firstLight = setTimeout(() => { if (root.isConnected) select(active); }, 1500);

  /* ---------- the programme's own table, behind "Learn more" ---------- */
  const sheet = h('section', { class: 'pgc-sheet', 'aria-hidden': 'true' });
  root.appendChild(sheet);

  /* ---------- a programme's courses, as cards (2026-09-24) ----------
     Built to a reference the user supplied: a heading over a grid of soft
     cards, each a number, a name, a line and a glassy figure bleeding off its
     right edge. Press one and it grows to the middle of the slide and turns
     over; its back carries one figure — the intake — and nothing else. Press
     again, or anywhere around it, and it turns back and returns to its place. */
  let focus = null;       // the card currently grown and turned, if any
  function closeFocus() {
    if (!focus || focus.closing) return;
    const f = focus;
    f.closing = true;
    f.flip.classList.remove('is-turned');
    setTimeout(() => {
      f.flip.style.transform = 'none';
      f.veil.classList.remove('is-on');
      setTimeout(() => {
        f.layer.remove();
        f.card.classList.remove('is-away');
        if (focus === f) focus = null;
      }, 620);
    }, 560);
  }
  function openFocus(card, course, p) {
    if (focus) return;
    /* Where the card is, in the sheet's own unscaled pixels — FitSlide scales
       the slide, so screen rectangles are divided back by that scale. */
    const sr = sheet.getBoundingClientRect();
    const k = sr.width / sheet.offsetWidth || 1;
    const r = card.getBoundingClientRect();
    const left = (r.left - sr.left) / k, top = (r.top - sr.top) / k;
    const w = r.width / k, hgt = r.height / k;
    const front = card.querySelector('.pgc-course__front').cloneNode(true);
    const back = h('div', { class: 'pgc-course__face pgc-course__back' },
      h('div', { class: 'pgc-course__art pgc-course__art--back', html: courseArt(course.icon, p.accent, 99) }),
      h('p', { class: 'pgc-course__back-name', text: course.name }),
      h('p', { class: 'pgc-course__figure', text: course.figure || '—' }),
      h('p', { class: 'pgc-course__figure-label', text: course.figureLabel || '' }));
    const flip = h('div', { class: 'pgc-flip', 'data-accent': card.dataset.accent,
      style: { left: `${left}px`, top: `${top}px`, width: `${w}px`, height: `${hgt}px` } },
      h('div', { class: 'pgc-flip__inner' }, front, back));
    const veil = h('div', { class: 'pgc-veil' });
    const layer = h('div', { class: 'pgc-focus' }, veil, flip);
    sheet.appendChild(layer);
    card.classList.add('is-away');
    focus = { card, flip, veil, layer };
    const cx = sheet.clientWidth / 2;
    const cy = (sheet.clientHeight - barClear()) / 2 + 10;
    const scale = Math.min(700 / w, 470 / hgt);
    const dx = cx - (left + w / 2), dy = cy - (top + hgt / 2);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      veil.classList.add('is-on');
      flip.style.transform = `translate(${dx}px, ${dy}px) scale(${scale})`;
      /* The turn begins once the card has arrived, so the two movements read
         as two beats rather than one tumble. */
      setTimeout(() => {
        if (focus && focus.flip === flip && !focus.closing) flip.classList.add('is-turned');
      }, 640);
    }));
    layer.addEventListener('click', (e) => { e.stopPropagation(); closeFocus(); });
  }
  /* The presenter bar's clearance as a number: a CSS calc() cannot be read back
     with parseFloat, so a probe resolves it. */
  const barClear = () => {
    const probe = h('div', { style: { position: 'absolute', height: 'var(--deck-bar-clear, 0px)', width: '0', visibility: 'hidden' } });
    sheet.appendChild(probe);
    const v = probe.offsetHeight;
    probe.remove();
    return v;
  };

  function renderCourses(p) {
    sheet.classList.add('is-courses');
    const courses = p.courses;
    const cards = courses.map((c, n) => {
      const card = h('button', {
        class: 'pgc-course', type: 'button',
        'data-accent': n % 3 === 1 ? 'orange' : (n % 3 === 2 ? 'both' : 'navy'),
        style: { '--c': String(n) }, 'aria-label': `${c.name}: ${c.figure} ${c.figureLabel}`,
      },
      /* The icon and the short name, and nothing else (2026-09-28: "not a
         full form… a shortcut… with the icon, that's it… no descriptions").
         The full name is the card's label and is on its back. */
      h('div', { class: 'pgc-course__face pgc-course__front is-mini' },
        h('div', { class: 'pgc-course__art', html: courseArt(c.icon, p.accent, n) }),
        h('h4', { class: 'pgc-course__short', text: c.short || c.code || c.name })));
      card.addEventListener('click', () => openFocus(card, c, p));
      return card;
    });
    sheet.replaceChildren(
      h('button', { class: 'pgc-back', type: 'button', onclick: closeSheet },
        h('span', { 'aria-hidden': 'true', text: '←' }), h('span', { text: 'All programmes' })),
      h('header', { class: 'pgc-sheet__head' },
        h('div', {},
          p.kicker ? h('p', { class: 'pgc-kicker', text: p.kicker }) : null,
          h('h3', { class: 'pgc-sheet__title' }, h('span', { text: p.title.split(' ')[0] }), ' ',
            h('em', { text: p.title.split(' ').slice(1).join(' ') }))),
        p.description ? h('p', { class: 'pgc-sheet__lead', text: p.description }) : null),
      h('div', { class: 'pgc-courses', style: { '--cols': String(Math.min(4, courses.length)) } }, ...cards),
    );
  }

  function renderSheet(i) {
    const p = programs[i];
    sheet.dataset.accent = p.accent || 'navy';
    if (focus) { focus.layer.remove(); focus.card.classList.remove('is-away'); focus = null; }
    if (p.courses?.length) { renderCourses(p); return; }
    sheet.classList.remove('is-courses');
    sheet.replaceChildren(
      h('button', { class: 'pgc-back', type: 'button', onclick: closeSheet },
        h('span', { 'aria-hidden': 'true', text: '←' }), h('span', { text: 'All programmes' })),
      h('div', { class: 'pgc-sheet__side' },
        h('div', { class: 'pgc-sheet__art', html: figureSvg(p.icon) }),
        p.kicker ? h('p', { class: 'pgc-kicker', text: p.kicker }) : null,
        h('h3', { class: 'pgc-sheet__title', text: p.title }),
        p.meta ? metaLine(p.meta) : null,
        p.description ? h('p', { class: 'pgc-desc', text: p.description }) : null),
      h('div', { class: 'pgc-sheet__main' },
        h('table', { class: 'pgc-table', style: { '--pgc-cols': String(p.columns.length || 1) } },
          p.columns.length ? h('thead', {}, h('tr', {}, ...p.columns.map((c) => h('th', { text: c })))) : null,
          h('tbody', {}, ...p.rows.map((r, n) => h('tr', { class: r.total ? 'is-total' : '', style: { '--pgc-r': String(n) } },
            /* An empty cell is "—" in a row of data, and simply empty on the
               total, where there is nothing to be missing. */
            ...r.cells.map((c) => h('td', { text: c || (r.total ? '' : '—') }))))))),
    );
  }

  function openSheet(i) {
    if (!programs[i]?.rows?.length) return;
    open = i;
    select(i);
    renderSheet(i);
    sheet.setAttribute('aria-hidden', 'false');
    root.classList.add('is-open');
  }
  function closeSheet() {
    if (focus) { focus.layer.remove(); focus.card.classList.remove('is-away'); focus = null; }
    open = -1;
    sheet.setAttribute('aria-hidden', 'true');
    root.classList.remove('is-open');
  }

  /* Escape closes the sheet and nothing else: bound in the capture phase and
     stopped, so the deck does not also leave presenting. It unbinds itself
     once the slide is gone. */
  const onKey = (e) => {
    if (!root.isConnected) { document.removeEventListener('keydown', onKey, true); return; }
    if (open < 0 || e.key !== 'Escape') return;
    e.preventDefault();
    e.stopPropagation();
    /* A turned card goes back first; the sheet closes on the next Escape. */
    if (focus) closeFocus();
    else closeSheet();
  };
  document.addEventListener('keydown', onKey, true);

  /* The four keys, through `slideSteps`. On the cards → walks the highlight
     and spills into the next tab after the last; ← mirrors it. With a sheet
     open the arrows turn the sheet to the neighbouring programme, and past
     either end they close it rather than leave the tab. */
  registerStepper((delta) => {
    if (!root.isConnected) return false;
    if (open >= 0) {
      if (focus) { closeFocus(); return true; }
      const next = open + delta;
      if (next < 0 || next >= programs.length || !programs[next].rows?.length) closeSheet();
      else { open = next; select(next); renderSheet(next); }
      return true;
    }
    const next = active + delta;
    if (next < 0 || next >= programs.length) return false;
    select(next);
    return true;
  });

  return root;
}

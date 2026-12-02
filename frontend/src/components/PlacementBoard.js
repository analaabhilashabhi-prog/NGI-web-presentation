import { h } from '../utils/dom.js';
import { media } from '../utils/media.js';
import { icon } from '../utils/icons.js';
import { ghostTitle } from '../utils/ghostTitle.js';
import { registerStepper } from '../utils/slideSteps.js';
import { openLightbox } from './Lightbox.js';

/**
 * Placements in the deck's own theme (2026-09-28: "I don't like the
 * placements… redesign… it should follow our theme but it should be
 * elegant… we are portraying our college based on these placements… clean,
 * neat… full screen… premium").
 *
 *   - the pale dotted ground, "Placements" as the ghost title behind;
 *   - on the left a statement, a line and the stat cards;
 *   - on the right, full height, the placement cards themselves in white
 *     frames, whole (nothing cropped), a page at a time: as many as stand
 *     side by side at the stage's height;
 *   - along the foot, a strip of company pills: Highlights, All companies,
 *     then every company. A pill shows that company's cards.
 *
 * Pages turn on their own (HOLD) and hold while the pointer is on the stage;
 * a card opens full size. → walks the pages, then the next company, then
 * turns the tab; ← walks back. Hover lifts a card and dims the rest.
 */
const HOLD = 3500;
const GAP = 22;
const WIDE = 1.9; // a banner this wide takes a page of its own

export function PlacementBoard(block) {
  const base = block.base ? `${String(block.base).replace(/^\/+|\/+$/g, '')}/` : '';
  const url = (src) => media(`/uploads/${base}${src}`);
  const groups = (block.groups || []).filter((g) => g.name && g.items?.length);
  const arOf = (it) => (it.w && it.h ? it.w / it.h : 0.8);
  const root = h('div', { class: 'pb-root' });
  if (!groups.length) return root;

  root.appendChild(h('header', { class: 'pb-head' }, ...ghostTitle(block.title || 'Placements')));

  /* ---------- the words ---------- */
  const stats = (block.stats || []).map((s, i) => h('div', { class: 'pb-stat', style: { '--k': String(i) } },
    h('span', { class: 'pb-stat__value', text: s.value }),
    h('span', { class: 'pb-stat__label', text: s.label })));
  const now = h('p', { class: 'pb-now' });
  root.appendChild(h('div', { class: 'pb-copy' },
    block.kicker ? h('p', { class: 'pb-kicker', text: block.kicker }) : null,
    h('h2', { class: 'pb-heading', text: block.heading || '' }),
    block.lead ? h('p', { class: 'pb-lead', text: block.lead }) : null,
    stats.length ? h('div', { class: 'pb-stats' }, ...stats) : null,
    now));

  /* ---------- the stage ---------- */
  const box = h('div', { class: 'pb-box' });
  const dots = h('div', { class: 'pb-dots' });
  root.appendChild(h('div', { class: 'pb-stage' }, box, dots));

  /* ---------- the company strip ---------- */
  const track = h('div', { class: 'pb-track' });
  const strip = h('div', { class: 'pb-strip' },
    h('button', { type: 'button', class: 'pb-arrow', 'aria-label': 'Previous company', onclick: () => pick(current - 1) }, icon('chevron-left', { size: 18 })),
    h('div', { class: 'pb-rail' }, track),
    h('button', { type: 'button', class: 'pb-arrow', 'aria-label': 'Next company', onclick: () => pick(current + 1) }, icon('chevron-right', { size: 18 })));
  root.appendChild(strip);
  const pills = groups.map((g, i) => {
    const p = h('button', { type: 'button', class: 'pb-pill', style: { '--k': String(i) } },
      h('span', { text: g.name }),
      h('span', { class: 'pb-pill__n', text: String(g.items.length) }));
    p.addEventListener('click', () => pick(i));
    return p;
  });
  track.append(...pills);

  /* Pages in the box's own pixels: cards side by side at the box's height,
     as many as fit its width; a banner alone. */
  let W = 0, H = 0;
  function pagesOf(g) {
    const pages = [];
    let cur = [];
    const width = (list) => list.reduce((n, it) => n + arOf(it) * H, 0) + GAP * (list.length - 1);
    for (const it of g.items) {
      if (arOf(it) >= WIDE) { if (cur.length) pages.push(cur); pages.push([it]); cur = []; continue; }
      if (cur.length && width([...cur, it]) > W) { pages.push(cur); cur = []; }
      cur.push(it);
    }
    if (cur.length) pages.push(cur);
    return pages;
  }

  let current = 0;
  let pages = [];
  let at = 0;
  let timer = 0;
  let held = false;

  function paint() {
    const g = groups[current];
    const list = pages[at] || [];
    /* One height for the page: the box's, or less if the row would be wider
       than the box (a banner). */
    const natural = list.reduce((n, it) => n + arOf(it), 0);
    const hh = Math.min(H, (W - GAP * (list.length - 1)) / natural);
    const rowW = natural * hh + GAP * (list.length - 1);
    let x = (W - rowW) / 2;
    const y = (H - hh) / 2;
    const all = g.items;
    const cards = list.map((it, k) => {
      const w = arOf(it) * hh;
      const c = h('button', {
        type: 'button', class: 'pb-card', 'aria-label': `${g.name}, open full size`,
        style: { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${hh}px`, '--k': String(k) },
      }, h('img', { src: url(it.src), alt: '', decoding: 'async' }));
      c.addEventListener('click', () => openLightbox(all.map((p) => ({ url: url(p.src), name: g.name })), all.indexOf(it)));
      x += w + GAP;
      return c;
    });
    const next = h('div', { class: 'pb-page' }, ...cards);
    const old = box.querySelector('.pb-page:not(.is-leaving)');
    if (old) { old.classList.add('is-leaving'); setTimeout(() => old.remove(), 500); next.classList.add('is-turn'); }
    box.appendChild(next);
    dots.replaceChildren(...(pages.length > 1 ? pages.map((_, i) => {
      const d = h('button', { type: 'button', class: `pb-dot${i === at ? ' is-on' : ''}`, 'aria-label': `Page ${i + 1}` });
      d.addEventListener('click', () => { at = i; paint(); });
      return d;
    }) : []));
    schedule();
  }

  function words() {
    const g = groups[current];
    now.replaceChildren(
      h('span', { class: 'pb-now__label', text: g.kicker || 'Now showing' }),
      h('span', { class: 'pb-now__name', text: g.name }));
    now.classList.remove('is-in');
    void now.offsetWidth;
    now.classList.add('is-in');
    pills.forEach((p, i) => p.classList.toggle('is-on', i === current));
    const p = pills[current];
    const rail = track.parentElement;
    const left = p.offsetLeft - (rail.clientWidth - p.offsetWidth) / 2;
    track.style.transform = `translate3d(${-Math.max(0, Math.min(track.scrollWidth - rail.clientWidth, left))}px,0,0)`;
  }

  function pick(i) {
    current = (i + groups.length) % groups.length;
    pages = pagesOf(groups[current]);
    at = 0;
    words();
    paint();
  }

  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (!root.isConnected) return;
      if (held || pages.length < 2) { schedule(); return; }
      at = (at + 1) % pages.length;
      paint();
    }, HOLD);
  }

  box.addEventListener('pointerenter', () => { held = true; });
  box.addEventListener('pointerleave', () => { held = false; });

  /* Laid out once the box has its size, and again if it changes. */
  function layout() {
    const w = box.clientWidth, hh = box.clientHeight;
    if (!w || !hh || (Math.abs(w - W) < 2 && Math.abs(hh - H) < 2)) return;
    W = w; H = hh;
    pages = pagesOf(groups[current]);
    at = Math.min(at, pages.length - 1);
    words();
    paint();
  }
  new ResizeObserver(() => { if (root.isConnected) layout(); }).observe(box);
  requestAnimationFrame(() => requestAnimationFrame(layout));

  registerStepper((delta) => {
    if (!root.isConnected || !pages.length) return false;
    const i = at + delta;
    if (i >= 0 && i < pages.length) { at = i; paint(); return true; }
    const c = current + delta;
    if (c < 0 || c >= groups.length) return false;
    current = c;
    pages = pagesOf(groups[current]);
    at = delta > 0 ? 0 : pages.length - 1;
    words();
    paint();
    return true;
  });

  return root;
}

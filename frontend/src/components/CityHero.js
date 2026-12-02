import { h } from '../utils/dom.js';
import { media } from '../utils/media.js';
import { icon } from '../utils/icons.js';
import { registerStepper } from '../utils/slideSteps.js';

/**
 * Where the college stands (2026-09-25): "Located in Bengaluru, the IT hub of
 * India, more than 25 thousand MNC companies", from the user's old slide, made
 * cinematic. A photograph fills the slide, graded into the deck's navy and
 * pushed in slowly; letterbox bars close in top and bottom like a film's
 * opening; the big name rises letter by letter out of a blur and the figure
 * counts up.
 *
 * Scenes (same day, on request: a sub tab, "130 acres of campus"): the block
 * itself is the first scene and `scenes[]` adds more, each with its own
 * photograph and words. → walks the scenes and then turns the tab; the pills
 * top right name them and jump to one. A scene is rebuilt each time it is
 * shown, so its entrance plays again; the bars close once and stay.
 *
 * Every word is the block's; a figure is the user's own and is never computed.
 */
export function CityHero(block) {
  const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmt = (n) => Math.round(n).toLocaleString('en-IN');
  const scenes = [block, ...(block.scenes || [])].filter((s) => s && s.title);

  const root = h('div', { class: 'ch-root' });

  function scene(s) {
    const stat = s.stat || {};
    const word = h('span', { class: 'ch-name__word', 'aria-label': s.title || '' },
      ...[...(s.title || '')].map((ch, i) => h('span', {
        class: 'ch-name__ch', 'aria-hidden': 'true', text: ch === ' ' ? ' ' : ch, style: { '--c': String(i) },
      })));
    const tagline = (() => {
      const t = s.tagline || '';
      if (!t) return null;
      const a = s.accent || '';
      const at = a ? t.indexOf(a) : -1;
      if (at < 0) return h('p', { class: 'ch-tagline', text: t });
      return h('p', { class: 'ch-tagline' }, t.slice(0, at), h('em', { text: a }), t.slice(at + a.length));
    })();
    const count = h('span', { class: 'ch-stat__num', text: reduce ? fmt(stat.value || 0) : '0' });
    const statRow = stat.value ? h('div', { class: 'ch-stat' },
      h('p', { class: 'ch-stat__figure' }, count, stat.suffix ? h('span', { class: 'ch-stat__suffix', text: stat.suffix }) : null),
      h('p', { class: 'ch-stat__label', text: stat.label || '' })) : null;

    const el = h('div', { class: 'ch-scene' },
      h('div', { class: 'ch-photo', 'aria-hidden': 'true' },
        s.photo ? h('img', { src: media(`/uploads/${s.photo}`), alt: '', decoding: 'async' }) : null),
      h('div', { class: 'ch-grade', 'aria-hidden': 'true' }),
      h('div', { class: 'ch-grain', 'aria-hidden': 'true' }),
      h('div', { class: 'ch-copy' },
        s.kicker ? h('p', { class: 'ch-kicker' }, h('span', { class: 'ch-kicker__rule' }), h('span', { text: s.kicker })) : null,
        h('h2', { class: 'ch-name' }, s.lead ? h('span', { class: 'ch-name__lead', text: s.lead }) : null, word),
        h('span', { class: 'ch-rule', 'aria-hidden': 'true' }),
        tagline),
      (statRow || s.place) ? h('div', { class: 'ch-foot' },
        statRow,
        s.place ? h('p', { class: 'ch-place' }, h('span', { class: 'ch-place__pin' }, icon('map-pin', { size: 20 })), h('span', { text: s.place })) : null) : null);

    /* Optical alignment, measured rather than fixed: a font's side-bearing
       grows with its size and differs by letter (the B of Bengaluru and the 1
       of 130 sit differently), so each line's first glyph is measured with
       measureText in its own font and the line pulled back by exactly that,
       putting every line's ink on the same left edge. */
    const align = () => {
      if (!el.isConnected) return;
      const cv = document.createElement('canvas').getContext('2d');
      const lines = [
        [el.querySelector('.ch-name__lead'), s.lead || ''],
        [word, s.title || ''],
        [el.querySelector('.ch-tagline'), s.tagline || ''],
        [el.querySelector('.ch-stat__figure'), fmt(stat.value || 0)],
      ];
      for (const [node, str] of lines) {
        if (!node || !str) continue;
        const cs = getComputedStyle(node.classList.contains('ch-name__word') ? node.firstElementChild || node : node);
        cv.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        const abl = cv.measureText(str.trim().charAt(0)).actualBoundingBoxLeft;
        node.style.marginLeft = `${abl.toFixed(2)}px`;
      }
    };
    requestAnimationFrame(() => (document.fonts?.ready || Promise.resolve()).then(() => requestAnimationFrame(align)));

    /* The count: eased out over two seconds, starting as its row arrives.
       Checked when the timer FIRES — the scene may not be on the page yet,
       or may have been replaced by the next one. */
    if (!reduce && stat.value) {
      setTimeout(() => {
        if (!el.isConnected) return;
        const t0 = performance.now(), dur = 2200;
        const tick = (now) => {
          if (!el.isConnected) return;
          const p = Math.min(1, (now - t0) / dur);
          count.textContent = fmt(stat.value * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }, 2500);
    }
    return el;
  }

  let current = -1;
  let live = null;
  const tabs = scenes.length > 1
    ? scenes.map((s, i) => {
      const b = h('button', { type: 'button', class: 'ch-tab', text: s.tabLabel || s.title });
      b.addEventListener('click', () => show(i));
      return b;
    })
    : [];

  function show(i) {
    if (i === current || i < 0 || i >= scenes.length) return;
    current = i;
    const next = scene(scenes[i]);
    /* The scene going out fades over the one coming in, then is removed. */
    if (live) {
      const old = live;
      old.classList.add('is-leaving');
      setTimeout(() => old.remove(), 700);
    }
    root.insertBefore(next, root.firstChild);
    live = next;
    tabs.forEach((t, n) => t.classList.toggle('is-on', n === i));
  }

  show(0);
  root.append(
    h('div', { class: 'ch-bar ch-bar--top', 'aria-hidden': 'true' }),
    h('div', { class: 'ch-bar ch-bar--bottom', 'aria-hidden': 'true' }),
    tabs.length ? h('div', { class: 'ch-tabs', role: 'tablist' }, ...tabs) : null,
  );

  /* → walks the scenes, then the deck turns the tab; ← walks back. */
  if (scenes.length > 1) {
    registerStepper((delta) => {
      if (!root.isConnected) return false;
      const n = current + delta;
      if (n < 0 || n >= scenes.length) return false;
      show(n);
      return true;
    });
  }
  return root;
}

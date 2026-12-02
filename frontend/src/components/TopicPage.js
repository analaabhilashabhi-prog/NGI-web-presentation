import { h } from '../utils/dom.js';
import { media } from '../utils/media.js';
import { icon } from '../utils/icons.js';
import { ghostTitle } from '../utils/ghostTitle.js';
import { registerStepper } from '../utils/slideSteps.js';
import { openLightbox } from './Lightbox.js';
import { TORII_FIGURES, figureMarkup } from '../utils/toriiFigures.js';
import { FIGURES } from './BentoPanel.js';
import { AE_FIGURES } from './AiEngineer.js';
import { StreamGallery } from './StreamGallery.js';

/**
 * A topic page in the deck's own theme (Torii Minds, 2026-09-28: "separate
 * tabs for them with the videos and the photos with our theme… I don't want
 * everything in one Netflix kind of theme"). One tab, one topic:
 *
 *   - the pale dotted ground, the tab's name as the ghost title behind;
 *   - on the left a statement in navy, one line under it, and a few points,
 *     each a white card with a line icon on a navy disc;
 *   - on the right the topic's photographs and films as white-framed cards,
 *     laid out in justified rows so every one is whole (nothing cropped), a
 *     page at a time; a film is a page of its own and plays, muted, with a
 *     sound button; a photograph opens full screen when pressed;
 *   - or, for what has no pictures yet, `cards`: drawn isometric figures in
 *     white cards.
 *
 * Hover lifts a card and dims the rest. Pages turn on their own (a film when
 * it ends, photographs after HOLD), hold while the pointer is over them, and
 * → / ← walk them before the tab turns. The dots jump to a page.
 */
/* 2026-09-28: "maximum one to two seconds for photos to change". */
const HOLD = 2000;
const GAP = 16;
const WIDE = 2.2;    // a picture this wide takes a row of its own

export function TopicPage(block) {
  const base = block.base ? `${String(block.base).replace(/^\/+|\/+$/g, '')}/` : '';
  const url = (src) => media(`/uploads/${base}${src}`);
  const isFilm = (src) => /\.(mp4|webm)$/i.test(src);
  const arOf = (it) => (it.w && it.h ? it.w / it.h : 1.5);
  const items = block.items || [];
  const cards = block.cards || [];

  const root = h('div', { class: `tp-root${cards.length && !items.length ? ' is-cards' : ''}` });
  root.appendChild(h('header', { class: 'tp-head' }, ...(block.title ? ghostTitle(block.title) : [])));

  /* ---------- the words ---------- */
  const points = (block.points || []).map((p, i) => h('li', { class: 'tp-point', style: { '--k': String(i) } },
    h('span', { class: 'tp-point__ic' }, icon(p.icon || 'check', { size: 22, strokeWidth: 1.8 })),
    h('span', { class: 'tp-point__txt' },
      h('strong', { text: p.title || '' }),
      p.text ? h('span', { text: p.text }) : null)));
  /* The tab's own marks on white plates (a lone wordmark set larger). */
  const logos = (block.logos || []).map((l, i) => h('span', { class: 'tp-logo', style: { '--k': String(i) } },
    h('img', { src: media(`/uploads/${l.src}`), alt: l.alt || '', decoding: 'async' })));
  root.appendChild(h('div', { class: 'tp-copy' },
    logos.length ? h('div', { class: `tp-logos${logos.length === 1 ? ' is-one' : ''}${logos.length > 3 ? ' is-many' : ''}` }, ...logos) : null,
    block.kicker ? h('p', { class: 'tp-kicker', text: block.kicker }) : null,
    h('h2', { class: 'tp-heading', text: block.heading || block.title || '' }),
    block.lead ? h('p', { class: 'tp-lead', text: block.lead }) : null,
    points.length ? h('ul', { class: 'tp-points' }, ...points) : null));

  /* ---------- drawn cards (nothing to photograph yet) ---------- */
  if (!items.length) {
    const grid = h('div', { class: 'tp-cards', style: { '--n': String(Math.max(1, cards.length)) } },
      ...cards.map((c, i) => {
        const make = TORII_FIGURES[c.figure] || AE_FIGURES[c.figure] || FIGURES[c.figure];
        const films = c.films || [];
        const card = h('article', { class: `tp-card${films.length ? ' has-films' : ''}`, style: { '--k': String(i), '--pgc-base': `${(0.5 + i * 0.25).toFixed(2)}s` } },
          c.kicker ? h('p', { class: 'tp-card__kicker', text: c.kicker }) : null,
          /* A card carries a partner's own lockup (`logo`, AI Partners) or a
             drawn figure. */
          c.logo
            ? h('div', { class: 'tp-card__art tp-card__art--logo' }, h('img', { src: media(`/uploads/${c.logo}`), alt: c.title || '', decoding: 'async' }))
            : h('div', { class: 'tp-card__art', html: make ? figureMarkup(make(), 'tp-card__svg') : '' }),
          h('h3', { class: 'tp-card__title', text: c.title || '' }),
          c.text ? h('p', { class: 'tp-card__text', text: c.text }) : null,
          films.length ? h('span', { class: 'tp-card__watch' },
            h('span', { class: 'tp-card__play', 'aria-hidden': 'true' }),
            /* No count on the card (2026-09-29: "don't show the count of the
               videos on the card"). */
            h('span', { text: films.length > 1 ? 'Watch the films' : 'Watch the film' })) : null);
        /* A card with films opens them in the deck's streaming player
           (2026-09-29, AI Films: "if I click that card the films need to play
           like our Netflix theme"). */
        if (films.length) {
          card.setAttribute('role', 'button');
          card.tabIndex = 0;
          card.setAttribute('aria-label', `${c.title}: watch the films`);
          card.addEventListener('click', () => watch(c));
          card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); watch(c); } });
        }
        return card;
      }));
    root.appendChild(grid);

    /* The films, one category each, in the streaming player over the page;
       each plays whole and hands on to the next (`chain`). Back or Escape
       returns to the cards. */
    function watch(c) {
      const gallery = StreamGallery({
        type: 'stream-gallery', brand: c.title, kicker: c.title, chain: true, base: '',
        groups: c.films.map((f) => ({
          name: f.title || c.title, kicker: c.title, lead: f.text || '', poster: f.poster,
          items: [{ src: f.src, w: f.w || 1920, h: f.h || 1080, zoom: 1 }],
        })),
      });
      const back = h('button', { type: 'button', class: 'tp-watch__back' },
        icon('chevron-left', { size: 18, strokeWidth: 2 }), h('span', { text: 'Back' }));
      const layer = h('div', { class: c.films.length > 1 ? 'tp-watch' : 'tp-watch is-one' }, gallery, back);
      const onKey = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } };
      function close() {
        window.removeEventListener('keydown', onKey, true);
        layer.querySelectorAll('video').forEach((v) => v.pause());
        layer.classList.add('is-leaving');
        setTimeout(() => layer.remove(), 400);
      }
      back.addEventListener('click', close);
      window.addEventListener('keydown', onKey, true);
      root.appendChild(layer);
    }
    return root;
  }

  /* ---------- the pictures ---------- */
  const box = h('div', { class: 'tp-box' });
  const dots = h('div', { class: 'tp-dots' });
  const count = h('span', { class: 'tp-count' });
  root.appendChild(h('div', { class: 'tp-media' }, box, h('div', { class: 'tp-foot' }, dots, count)));
  const photos = items.filter((it) => !isFilm(it.src));

  /* Pages in the box's own pixels (2026-09-28: "four or five photos should
     be collaged… never show a single photo… every layout should start with
     16:9 photos"). Photographs come in collages of five, two on top and
     three below (the publisher puts the large 16:9 ones first, so they lead);
     a last collage short of four borrows from the start so it is never thin.
     Every row on a page is justified to one shared width (photoPage), so
     nothing is cropped. Films follow the photographs, a page each. */
  function pack() {
    const pages = [];
    const pics = items.filter((it) => !isFilm(it.src));
    const films = items.filter((it) => isFilm(it.src));
    const PER = 5;
    /* A film plays first wherever a tab has one (2026-09-28: "wherever we
       have a video available… play the video first"), then the collages. */
    for (const f of films) pages.push({ film: f });
    for (let i = 0; i < pics.length; i += PER) {
      let chunk = pics.slice(i, i + PER);
      if (chunk.length < 4 && pics.length >= 4) chunk = [...chunk, ...pics.filter((p) => !chunk.includes(p)).slice(0, 4 - chunk.length)];
      const top = chunk.length >= 4 ? 2 : chunk.length;
      const rows = [chunk.slice(0, top), chunk.slice(top)].filter((r) => r.length).map((list) => ({ list, h: 0 }));
      pages.push({ rows });
    }
    return pages;
  }

  let pages = [];
  let at = 0;
  let timer = 0;
  let held = false;
  let W = 0, H = 0;

  function filmCard(it) {
    const ar = arOf(it);
    const w = Math.min(W, H * ar), hh = w / ar;
    const v = h('video', { class: 'tp-film', src: url(it.src), muted: true, autoplay: true, playsinline: true, preload: 'auto' });
    v.muted = true;
    const sound = h('button', { type: 'button', class: 'tp-sound', 'aria-label': 'Sound on' }, icon('volume-off', { size: 18 }));
    sound.addEventListener('click', (e) => {
      e.stopPropagation();
      v.muted = !v.muted;
      sound.replaceChildren(icon(v.muted ? 'volume-off' : 'volume', { size: 18 }));
      sound.setAttribute('aria-label', v.muted ? 'Sound on' : 'Sound off');
      v.play?.().catch(() => {});
    });
    v.addEventListener('ended', () => {
      if (!root.isConnected || pages[at]?.film !== it) return;
      if (pages.length > 1) go(at + 1); else { v.currentTime = 0; v.play?.().catch(() => {}); }
    });
    return h('figure', { class: 'tp-shot tp-shot--film', style: { left: `${(W - w) / 2}px`, top: `${(H - hh) / 2}px`, width: `${w}px`, height: `${hh}px`, '--k': '0' } }, v, sound);
  }

  function photoPage(p) {
    /* Every row on the page justified to ONE width, the widest that lets the
       rows stack inside the box, so the page is a clean rectangle rather than
       rows of different lengths each centred on its own. */
    const s = p.rows.map((r) => r.list.reduce((n, it) => n + arOf(it), 0));
    const g = p.rows.map((r) => GAP * (r.list.length - 1));
    const avail = H - GAP * (p.rows.length - 1);
    const Wp = Math.min(W, (avail + g.reduce((n, gi, k) => n + gi / s[k], 0)) / s.reduce((n, sk) => n + 1 / sk, 0));
    p.rows.forEach((r, k) => { r.h = (Wp - g[k]) / s[k]; });
    const total = p.rows.reduce((n, r) => n + r.h, 0) + GAP * (p.rows.length - 1);
    let y = (H - total) / 2;
    const out = [];
    let k = 0;
    for (const r of p.rows) {
      const widths = r.list.map((it) => arOf(it) * r.h);
      const rowW = widths.reduce((a, b) => a + b, 0) + GAP * (r.list.length - 1);
      let x = (W - rowW) / 2;
      r.list.forEach((it, j) => {
        const fig = h('button', {
          type: 'button', class: 'tp-shot', 'aria-label': 'Open photograph',
          style: { left: `${x}px`, top: `${y}px`, width: `${widths[j]}px`, height: `${r.h}px`, '--k': String(k++) },
        }, h('img', { src: url(it.src), alt: '', decoding: 'async' }));
        fig.addEventListener('click', () => openLightbox(photos.map((ph) => ({ url: url(ph.src), name: block.title || '' })), photos.indexOf(it)));
        out.push(fig);
        x += widths[j] + GAP;
      });
      y += r.h + GAP;
    }
    return out;
  }

  function paint() {
    const p = pages[at];
    const next = h('div', { class: 'tp-page' }, ...(p.film ? [filmCard(p.film)] : photoPage(p)));
    const old = box.querySelector('.tp-page:not(.is-leaving)');
    if (old) { old.classList.add('is-leaving'); old.querySelector('video')?.pause(); setTimeout(() => old.remove(), 600); }
    /* After the first page, a page turns quickly: at a two-second hold the
       arrival must be over in about half a second. */
    if (old) next.classList.add('is-turn');
    box.appendChild(next);
    dots.replaceChildren(...(pages.length > 1 ? pages.map((_, i) => {
      const d = h('button', { type: 'button', class: `tp-dot${i === at ? ' is-on' : ''}`, 'aria-label': `Page ${i + 1}` });
      d.addEventListener('click', () => go(i));
      return d;
    }) : []));
    count.textContent = pages.length > 1 ? `${String(at + 1).padStart(2, '0')} / ${String(pages.length).padStart(2, '0')}` : '';
    schedule();
  }

  function schedule() {
    clearTimeout(timer);
    if (pages.length < 2 || pages[at]?.film) return;
    timer = setTimeout(() => {
      if (!root.isConnected) return;
      if (held) { schedule(); return; }
      go(at + 1);
    }, HOLD);
  }

  function go(i) {
    at = (i + pages.length) % pages.length;
    paint();
  }

  box.addEventListener('pointerenter', () => { held = true; });
  box.addEventListener('pointerleave', () => { held = false; });

  /* Laid out once the box has a size, and again if it changes (the slide
     learns its real height a frame after it is drawn). */
  function layout() {
    const w = box.clientWidth, hh = box.clientHeight;
    if (!w || !hh || (Math.abs(w - W) < 2 && Math.abs(hh - H) < 2)) return;
    W = w; H = hh;
    const film = pages[at]?.film;
    pages = pack();
    at = Math.max(0, film ? pages.findIndex((p) => p.film === film) : Math.min(at, pages.length - 1));
    paint();
  }
  const ro = new ResizeObserver(() => { if (root.isConnected) layout(); });
  ro.observe(box);
  requestAnimationFrame(() => requestAnimationFrame(layout));

  registerStepper((delta) => {
    if (!root.isConnected || !pages.length) return false;
    const i = at + delta;
    if (i < 0 || i >= pages.length) return false;
    go(i);
    return true;
  });

  return root;
}

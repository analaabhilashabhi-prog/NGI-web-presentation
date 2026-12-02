import { h } from '../utils/dom.js';
import { media } from '../utils/media.js';
import { registerStepper } from '../utils/slideSteps.js';
import { TORII_FIGURES, figureMarkup } from '../utils/toriiFigures.js';
import { FIGURES } from './BentoPanel.js';

/**
 * Legacy & Infrastructure as a streaming service's home page (2026-09-25),
 * built to a reference the user supplied: one category playing full screen,
 * its photographs crossfading one into the next, its name large at the left
 * with the category it belongs to, and a row of the other categories along
 * the foot, edge to edge.
 *
 * Press a card and the two trade places: the card's category fades up on the
 * big screen, and the category that was playing fades into the card's slot.
 * Nothing slides and nothing jumps; both halves are crossfades. → walks the
 * row card by card (each press trades with the next slot along) and then
 * turns the tab; ← undoes the last trade.
 *
 * An item is a photograph, or a film if its path ends in .mp4/.webm.
 */
/* Slowed (2026-09-25: "moving a bit fast, slow them"). */
const HOLD = 5000;     // each photograph's time on the big screen
const FADE = 1800;     // the crossfade between them (in the stylesheet too)
const RAIL_IDLE = 2600; // how long a → trade shows the row (no pointer to follow)

export function StreamGallery(block) {
  const base = block.base ? `${String(block.base).replace(/^\/+|\/+$/g, '')}/` : '';
  const url = (src) => media(`/uploads/${base}${src}`);
  const isFilm = (src) => /\.(mp4|webm)$/i.test(src);
  /* A category may be a drawn scene instead of photographs (Torii Minds,
     2026-09-28): `figure` names a figure of the isometric kit, for something
     with no pictures yet. */
  const groups = (block.groups || []).filter((g) => g.name && (g.items?.length || g.figure));
  const figureOf = (key) => { const f = TORII_FIGURES[key] || FIGURES[key]; return f ? f() : null; };
  /* 'rows' (Placements and Student Achievements, 2026-09-25: "if we are
     having vertical photos… arrange those side by side till it fills our
     screen… with a nice decent gap… the remaining photos we'll show later"):
     a screen is a PAGE of photographs standing side by side at one height,
     filling the width, and the pages crossfade as the photographs do in
     'cover'. A landscape photograph (1.4:1 or wider) stands alone. Nothing is
     cropped: every photograph is its own shape. */
  const rows = block.fit === 'rows';
  const full = rows && block.full;
  /* A category may set its own `fit` (Torii Minds mixes films, which fill the
     screen, with square posters, which stand whole in rows). */
  const isRows = (g) => (g.fit || block.fit) === 'rows' && Boolean(g.items?.length);
  const soloFilm = (it) => isFilm(it.src) && arOf(it) >= 1;
  /* `is-rowsblock` marks a tab built of photo pages for its whole life (the
     row is lower there, so the pages keep their height); `is-rows` follows
     the category showing. */
  const root = h('div', { class: `sg-root${rows ? ' is-rows is-rowsblock' : ''}${full ? ' is-full' : ''}${block.single ? ' is-single' : ''}${block.bleed ? ' is-bleed' : ''}${rows ? '' : ' is-nobars'}` });
  if (!groups.length) return root;

  /* Packed in the page box's nominal size (the slide is 1600 wide; the box is
     that less 70px a side, and about 510 tall presenting). Photographs join a
     page until, justified to the full width, the row is no taller than the
     box. A last page that cannot fill borrows from the start of the category,
     so the screen is full every time; a category too small to fill even once
     stands centred at the box's height. */
  /* Full: the page box is the whole slide between the top line and the
     bottom bar, 1560 x 676 presenting. */
  const PAGE_W = full ? 1560 : 1460, PAGE_H = full ? 676 : 494, GAP = 18;
  const WIDE = 1.9;       // a banner this wide stands alone, set large
  const arOf = (it) => (it.w && it.h ? it.w / it.h : 0.8);
  /* The height a page's row takes when justified to the full width. */
  const hOf = (page) => (PAGE_W - GAP * (page.length - 1)) / page.reduce((n, it) => n + arOf(it), 0);
  /* What a page covers on screen: full width at hOf, or, when that is taller
     than the box, the box's height at a proportionally narrower width. */
  const area = (page) => { const hh = hOf(page); return hh <= PAGE_H ? hh : (PAGE_H * PAGE_H) / hh; };
  function pack(items) {
    const pages = [];
    let cur = [];
    for (const it of items) {
      /* A film is a page of its own, and plays full screen. */
      if (soloFilm(it) || arOf(it) >= WIDE) { if (cur.length) pages.push(cur); pages.push([it]); cur = []; continue; }
      const cand = [...cur, it];
      if (hOf(cand) > PAGE_H) { cur = cand; continue; }
      /* The row would now fill the width. Close the page on whichever of
         the two covers more of the screen: without this photograph (taller,
         a little narrow) or with it (full width, shorter). */
      if (cur.length && area(cur) > area(cand)) { pages.push(cur); cur = [it]; } else { pages.push(cand); cur = []; }
    }
    if (cur.length) {
      /* A last page that cannot fill borrows from the start of the category,
         while borrowing makes it cover more. */
      if (pages.length) {
        for (const it of items) {
          if (hOf(cur) <= PAGE_H) break;
          if (cur.includes(it) || soloFilm(it) || arOf(it) >= WIDE) continue;
          const cand = [...cur, it];
          if (area(cand) < area(cur)) break;
          cur = cand;
        }
      }
      pages.push(cur);
    }
    return pages;
  }
  const pageCache = new Map();
  const pagesOf = (g) => {
    if (!pageCache.has(g)) {
      /* `single`: one photograph to a page, as large as the page box allows
         (Student Achievements, 2026-09-29: "shown individually in big
         screen"). */
      pageCache.set(g, !g.items?.length ? [[{ figure: g.figure }]] : isRows(g) && !block.single ? pack(g.items) : g.items.map((it) => [it]));
    }
    return pageCache.get(g);
  };
  const firstAt = (g, i) => pagesOf(g)[i][0];
  /* A landscape film fills the screen on a page of its own. A vertical reel
     in a rows category stands in the row like a photograph, so two reels
     play side by side (Campus Events › Sports, 2026-09-28). */
  const filmAt = (g, i) => { const p = pagesOf(g)[i]; return p.length === 1 && Boolean(p[0].src && isFilm(p[0].src)) && !(isRows(g) && arOf(p[0]) < 1); };
  const reelsAt = (g, i) => isRows(g) && pagesOf(g)[i].some((it) => it.src && isFilm(it.src)) && !filmAt(g, i);

  const stage = h('div', { class: 'sg-stage', 'aria-hidden': 'true' });
  const info = h('div', { class: 'sg-info' });
  const count = h('span', { class: 'sg-count' });
  const track = h('div', { class: 'sg-track' });
  const rail = h('div', { class: 'sg-rail' }, track);

  /* The Located in Bengaluru opening on every tab that uses this layout
     (2026-09-25: "that entrance animation for everything… whenever a video
     starting, whenever a photo is entering, whenever we are changing… one
     category to another"): the letterbox bars close in once and stay, a film
     grain lies over the picture, every photograph, page and film fades up and
     pushes in, and every category's name arrives letter by letter out of a
     blur (words(), below). */
  root.append(stage,
    h('div', { class: 'sg-grade', 'aria-hidden': 'true' }),
    h('div', { class: 'ch-grain', 'aria-hidden': 'true' }),
    h('div', { class: 'ch-bar ch-bar--top', 'aria-hidden': 'true' }),
    h('div', { class: 'ch-bar ch-bar--bottom', 'aria-hidden': 'true' }),
    h('div', { class: 'sg-top' },
      h('p', { class: 'sg-brand', text: block.brand || '' }),
      count),
    info, rail);

  let current = 0;       // the category on the big screen
  let item = 0;          // its photograph showing
  let layer = null;
  let timer = 0;
  /* The row: every category, in order, the one playing among them and lit
     (2026-10-01: "whatever is playing on the screen, that category needs to
     be highlighted"). It used to hold every category but the one playing,
     traded in and out, so the playing one could never be pointed at. Card j
     is category j. */
  const slots = groups.map((_, i) => i);

  /* A trailer: short cuts from one or more films played as one film
     (2026-09-29, HR Conclave: "play those 2 videos… like a trailer… some bits
     from the 1st video and some from the 2nd"). One <video> per source,
     stacked; each cut seeks its film, waits for the frame, crossfades it up
     and plays for `dur`. While one cut plays, the next is seeked in the
     other film, so the join is a crossfade and never a frozen frame. After
     the last cut it fires `ended`, like a film. */
  function trailer(cuts, cls, it) {
    const box = h('div', { class: `${cls} sg-trailer` });
    if (it.zoom) box.style.scale = String(it.zoom);
    const vids = new Map();
    for (const c of cuts) {
      if (vids.has(c.src)) continue;
      const v = h('video', { src: url(c.src), muted: true, playsinline: true, preload: 'auto' });
      v.muted = true;
      vids.set(c.src, v);
      box.appendChild(v);
    }
    const seek = (c) => new Promise((resolve) => {
      const v = vids.get(c.src);
      const go = () => {
        if (Math.abs(v.currentTime - c.from) < 0.05) { resolve(v); return; }
        v.addEventListener('seeked', () => resolve(v), { once: true });
        v.currentTime = c.from;
      };
      if (v.readyState >= 1) go(); else v.addEventListener('loadedmetadata', go, { once: true });
    });
    let n = 0;
    let ready = seek(cuts[0]);
    const run = async () => {
      const c = cuts[n];
      const v = await ready;
      if (!box.isConnected && n > 0) return;
      await v.play().catch(() => {});
      vids.forEach((o) => o.classList.toggle('is-on', o === v));
      /* The next cut is readied now, in whichever film it is in. A cut from
         the same film seeks when this one is done. */
      const nextCut = cuts[n + 1];
      if (nextCut && nextCut.src !== c.src) ready = seek(nextCut);
      setTimeout(() => {
        if (!box.isConnected) return;
        n += 1;
        if (n >= cuts.length) { vids.forEach((o) => o.pause()); box.dispatchEvent(new Event('ended')); return; }
        if (cuts[n].src === c.src) ready = seek(cuts[n]);
        /* The film going out keeps playing under the fade, then stops. */
        const out = v;
        run().then(() => setTimeout(() => { if (out !== vids.get(cuts[n]?.src)) out.pause(); }, 500));
      }, c.dur * 1000);
    };
    run();
    return box;
  }

  function media1(src, cls, it = {}) {
    if (it.cuts?.length) return trailer(it.cuts, cls, it);
    if (isFilm(src)) {
      /* A film plays once, whole, then hands on to the photographs
         (2026-09-25: "if any video is there, prefer the video to play
         first"); `muted` is set as a property too, or autoplay is refused. */
      /* `start`: the film opens at that second; a #t= fragment is what the
         browser opens on, and a seek behind it because a fragment is
         advisory. */
      const at = Number(it.start) || 0;
      const v = h('video', { class: cls, src: at ? `${url(src)}#t=${at}` : url(src), muted: true, autoplay: true, playsinline: true, preload: 'auto' });
      v.muted = true;
      if (at) v.addEventListener('loadedmetadata', () => { if (v.currentTime < at - 0.5) v.currentTime = at; }, { once: true });
      /* `zoom` replaces the 1.33 that hides the infrastructure films' baked
         bars; a clean 16:9 film carries 1. */
      if (it.zoom) v.style.scale = String(it.zoom);
      return v;
    }
    return h('img', { class: cls, src: url(src), alt: '', decoding: 'async' });
  }
  /* A card shows a still: thirteen films decoding in a row would cost
     frames for nothing. The category's first photograph, else its film. */
  const cover = (g) => g.poster || (g.items.find((it) => !isFilm(it.src)) || g.items[0]).src;
  /* A drawn scene: the figure large on a navy ground with the deck's dots. */
  const figureScene = (g, cls) => {
    const fig = figureOf(g.figure);
    return h('div', { class: cls, style: { '--pgc-base': '0.5s' }, html: fig ? figureMarkup(fig, 'sg-fig__svg') : '' });
  };

  /* The big screen: a new layer over the last, faded up; the last goes once
     the new one is fully up. */
  function page(list) {
    const sum = list.reduce((n, it) => n + arOf(it), 0);
    return h('div', { class: 'sg-page' },
      h('div', { class: 'sg-page__row', style: { '--sum': sum.toFixed(4), '--n': String(list.length) } },
        ...list.map((it, k) => h('figure', { class: `sg-shot${isFilm(it.src) ? ' is-reel' : ''}`, style: { '--ar': arOf(it).toFixed(4), '--k': String(k) } },
          isFilm(it.src)
            ? (() => { const v = h('video', { src: url(it.src), muted: true, autoplay: true, playsinline: true, preload: 'auto' }); v.muted = true; return v; })()
            : h('img', { src: url(it.src), alt: '', decoding: 'async' })))));
  }

  function paint() {
    const g = groups[current];
    const first = firstAt(g, item);
    const src = first.src;
    const film = filmAt(g, item);
    let m;
    if (!src) m = figureScene(g, 'sg-layer__media sg-fig');
    else if (film) m = media1(src, 'sg-layer__media', first);
    else if (isRows(g)) {
      /* The blurred ground is the page's first photograph; a page of reels
         alone stands on the plain dark ground. */
      const still = pagesOf(g)[item].find((it) => !isFilm(it.src));
      m = h('div', { class: 'sg-layer__media sg-layer__rows' },
        ...(still ? [h('img', { class: 'sg-ambient', src: url(still.src), alt: '', decoding: 'async' })] : []),
        page(pagesOf(g)[item]));
    } else m = media1(src, 'sg-layer__media');
    const next = h('div', { class: `sg-layer${film ? ' is-film' : ''}${film && first.fit ? ` is-${first.fit}` : ''}${!src ? ' is-figure' : ''}` }, m);
    if (film) {
      /* The film holds the screen until it ends; a film that cannot play
         gives way after one photograph's hold. Both checked when they fire:
         the category may have been traded away meanwhile. */
      const mine = { current, item };
      const onward = () => {
        if (!root.isConnected || layer !== next || mine.current !== current || mine.item !== item) return;
        advance();
        tick();
      };
      m.addEventListener('ended', onward);
      m.addEventListener('error', () => setTimeout(onward, HOLD));
      m.play?.().catch(() => {});
    }
    if (reelsAt(g, item)) {
      /* Reels side by side: the shorter ones loop while the longest plays,
         and the longest ending moves the gallery on. */
      const vids = [...m.querySelectorAll('video')];
      const mine = { current, item };
      const onward = () => {
        if (!root.isConnected || layer !== next || mine.current !== current || mine.item !== item) return;
        advance();
        tick();
      };
      let known = 0;
      vids.forEach((v) => v.addEventListener('loadedmetadata', () => {
        if (++known < vids.length) return;
        const longest = vids.reduce((a, b) => (b.duration > a.duration ? b : a));
        vids.forEach((v2) => { v2.loop = v2 !== longest; });
        longest.addEventListener('ended', onward);
      }, { once: true }));
      vids.forEach((v) => { v.addEventListener('error', () => setTimeout(onward, HOLD)); v.play?.().catch(() => {}); });
    }
    stage.appendChild(next);
    requestAnimationFrame(() => requestAnimationFrame(() => next.classList.add('is-on')));
    const old = layer;
    layer = next;
    if (old) setTimeout(() => { old.querySelectorAll('video').forEach((v) => v.pause()); old.remove(); }, FADE + 80);
    info.querySelectorAll('.sg-dot').forEach((s, n) => s.classList.toggle('is-on', n === item));
    /* A page of reels takes the right 80% of the screen and the words the
       left 20% (2026-09-28: "80 percent of the screen need to be filled
       with the videos… 20 percent… a small title and description"). */
    root.classList.toggle('is-reels', reelsAt(g, item));
    /* Each new page shows everything, then a film lets it fade (above). */
    root.classList.toggle('is-filmpage', film || reelsAt(g, item));
    /* A new film shows everything, then lets it fade. A new photograph
       leaves things as they are, so a row hidden by a click stays hidden. */
    if (film || reelsAt(g, item)) { wake(); settle(); } else settle();
  }

  function advance() {
    const g = groups[current];
    const n = pagesOf(g).length;
    if (n > 1) { item = (item + 1) % n; paint(); }
    else if (reelsAt(g, 0)) {
      layer?.querySelectorAll('video').forEach((v) => { v.currentTime = 0; v.play?.().catch(() => {}); });
    } else if (filmAt(g, 0) && block.chain && groups.length > 1) {
      /* `chain`: a lone film hands on to the next category's (AI Films). */
      play((current + 1) % groups.length);
    } else if (filmAt(g, 0)) {
      /* A lone film plays again, from its own start. */
      const v = layer?.querySelector('video');
      if (v) { v.currentTime = Number(firstAt(g, 0).start) || 0; v.play?.().catch(() => {}); }
    }
  }

  /* A photograph holds for HOLD; a film sets no timer and moves on from its
     own `ended` (paint, above). */
  function tick() {
    clearTimeout(timer);
    if (filmAt(groups[current], item) || reelsAt(groups[current], item)) return;
    timer = setTimeout(() => {
      if (!root.isConnected) return;
      advance();
      tick();
    }, HOLD);
  }

  /* The name as letters in words (a word never breaks), each letter rising
     out of a blur as Bengaluru's do. The step shrinks for a long name so the
     whole of it lands within about 1.3s. */
  let firstWords = true;
  function lettered(name) {
    const chars = [...name];
    const step = Math.min(0.07, 1.3 / Math.max(1, chars.length));
    let c = 0;
    const out = [];
    name.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) { out.push(' '); c += part.length; return; }
      out.push(h('span', { class: 'sg-title__word' },
        ...[...part].map((ch) => h('span', { class: 'sg-title__ch', 'aria-hidden': 'true', text: ch, style: { '--d': `${(c++ * step).toFixed(3)}s` } }))));
    });
    return out;
  }

  /* The words, rebuilt so their entrance plays again for each category. The
     first time they wait for the bars to close; afterwards they follow the
     crossfade at once. */
  function words() {
    const g = groups[current];
    info.style.setProperty('--sg-t0', firstWords ? '1.1s' : '0.25s');
    firstWords = false;
    /* No count in words (2026-09-25: "don't say how many photographs… just
       small dots"): one dot a photograph, the lit one moving along. */
    const n = pagesOf(g).length;
    root.classList.toggle('is-rows', isRows(g));
    info.replaceChildren(...[
      h('p', { class: 'sg-kicker', text: g.kicker || block.kicker || '' }),
      h('h2', { class: 'sg-title', 'aria-label': g.name }, ...lettered(g.name)),
      g.lead ? h('p', { class: 'sg-lead', text: g.lead }) : null,
      n > 1 ? h('div', { class: 'sg-dots', 'aria-hidden': 'true' }, ...pagesOf(g).map((_, i) => h('span', { class: `sg-dot${i === item ? ' is-on' : ''}` }))) : null,
    /* replaceChildren prints a null as the word "null": a one-page category
       has no dots. */
    ].filter(Boolean));
    count.textContent = `${String(current + 1).padStart(2, '0')} / ${String(groups.length).padStart(2, '0')}`;
  }

  function cardBody(gi) {
    const g = groups[gi];
    return [
      g.items?.length ? media1(cover(g), 'sg-card__media') : figureScene(g, 'sg-card__media sg-fig'),
      h('span', { class: 'sg-card__shade' }),
      h('span', { class: 'sg-card__text' },
        h('span', { class: 'sg-card__name', text: g.name })),
    ];
  }

  const cards = slots.map((gi, j) => {
    const card = h('button', { type: 'button', class: 'sg-card', 'aria-label': groups[gi].name, style: { '--i': String(j) } }, ...cardBody(gi));
    card.addEventListener('click', () => play(gi));
    return card;
  });
  track.append(...cards);

  /* Which card is "on" (2026-10-01: "whenever I'm scrolling through the
     categories, I'm not getting which one I'm on… that one scaled up a little
     and the rest a little dimmer… while scrolling, with the mouse or the
     hand, or hovering"). A pointer over a card wins. Otherwise, once the row
     has been scrolled, it is the card nearest the middle of the row, so a
     scroll always shows where it is. It is worked out from the row's TARGET
     offset, not its eased position, so the highlight leads the glide instead
     of trailing it; and a card must be clearly nearer the middle than the
     current one to take over, so one sitting between two does not flicker.
     A scroll clears the hover, because the cards move under a pointer that
     has not: the next pointer move sets it again. */
  /* At rest, the card lit is the category PLAYING (2026-10-01: "whatever the
     last thing I scrolled was highlighting… whatever is playing on the screen
     needs to be highlighted"). A scroll or a hover only previews: PREVIEW ms
     after the last scroll, with no pointer on a card, the highlight goes back
     to the playing card and the row brings it into view. */
  const PREVIEW = 1600;
  let focusJ = -1;
  let hoverJ = -1;
  let scrolled = false;
  let previewTimer = 0;
  function updateFocus() {
    if (!rail.clientWidth || !cards.length) return;
    let want = hoverJ;
    if (want < 0 && !scrolled) want = current;
    if (want < 0 && scrolled) {
      /* The point being read slides from the first card's centre (row at its
         start) to the last card's centre (row at its end). The plain middle of
         the row never reaches the first and last two or three cards, because
         the row stops before they get there (2026-10-01: "it stops at the last
         third… it's not going to the last two"). */
      const cs0 = cards[0], csN = cards[cards.length - 1];
      const first = cs0.offsetLeft + cs0.offsetWidth / 2;
      const last = csN.offsetLeft + csN.offsetWidth / 2;
      const span = maxOffset();
      const mid = span > 0 ? first + (offset / span) * (last - first) : first;
      let best = -1, bestD = Infinity, curD = Infinity;
      cards.forEach((c, j) => {
        if (c.classList.contains('is-out')) return;
        const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid);
        if (d < bestD) { bestD = d; best = j; }
        if (j === focusJ) curD = d;
      });
      want = focusJ >= 0 && curD - bestD < 14 ? focusJ : best;
    }
    if (want === focusJ) return;
    if (focusJ >= 0) cards[focusJ]?.classList.remove('is-focus');
    focusJ = want;
    if (focusJ >= 0) cards[focusJ]?.classList.add('is-focus');
    rail.classList.toggle('has-focus', focusJ >= 0);
  }

  /* Keep a slot in view: the row is wider than the slide. */
  let offset = 0;
  const maxOffset = () => Math.max(0, track.scrollWidth - rail.clientWidth);
  const setOffset = (x) => {
    offset = Math.max(0, Math.min(maxOffset(), x));
    track.style.transform = `translate3d(${-offset}px,0,0)`;
    updateFocus();
  };
  const backToPlaying = () => {
    clearTimeout(previewTimer);
    previewTimer = setTimeout(() => {
      if (!root.isConnected || hoverJ >= 0) return;
      scrolled = false;
      reveal(current);
      updateFocus();
    }, PREVIEW);
  };
  const scrollRow = (dx) => { scrolled = true; hoverJ = -1; setOffset(offset + dx); backToPlaying(); };
  rail.addEventListener('pointermove', (e) => {
    const j = cards.indexOf(e.target.closest?.('.sg-card'));
    if (j !== hoverJ) { hoverJ = j; updateFocus(); }
  });
  rail.addEventListener('pointerleave', () => { hoverJ = -1; updateFocus(); if (scrolled) backToPlaying(); });
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => updateFocus()).observe(rail);
  function reveal(j) {
    const c = cards[j];
    if (!c) return;
    /* A little air either side, or a lit card (scaled up) is clipped at the
       row's edge. */
    const AIR = 28;
    const left = c.offsetLeft - AIR, right = c.offsetLeft + c.offsetWidth + AIR;
    if (left < offset) setOffset(left);
    else if (right > offset + rail.clientWidth) setOffset(right - rail.clientWidth);
  }
  rail.addEventListener('wheel', (e) => {
    e.preventDefault();
    scrollRow(Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY);
  }, { passive: false });

  /* The row is hidden below the frame so the photographs are full screen
     (2026-09-25); the words drop with it, so nothing floats where it was. */
  /* Responsive, not timed (2026-09-25: "after I'm removing my hover… it's
     not hiding faster… if I move my mouse to that, it will appear"): the row
     follows the pointer. In the bottom band (the bottom fifth, or anywhere
     over the row itself once it is up) it rises at once; anywhere else, or off
     the slide, it goes at once. Only a → trade, which has no pointer to
     follow, shows the row for RAIL_IDLE and then lets it go. */
  let railTimer = 0;
  let overRail = false;
  const showRail = () => { clearTimeout(railTimer); root.classList.add('is-rail'); };
  const hideRail = () => { clearTimeout(railTimer); root.classList.remove('is-rail'); };
  /* While a film plays, the row, the words, the grade and the bars fade away
     after QUIET, so the film has the whole screen (2026-09-30: "whenever
     we're showing any videos… I want them to go away after one to two
     seconds with the fade out… whenever we are hovering in that place, they
     should come again"). The bottom band, or the row itself, brings them
     back at once; leaving it starts the count again. A photograph never
     goes quiet. */
  /* Second pass (2026-09-30: "not fading that smoothly… if I'm scrolling
     [the row] should fade in and scroll… from the touchpad also… clicking on
     the video… the categories should hide itself"):
       - the band has hysteresis (in below 80%, out above 70%), so a pointer
         resting on its edge no longer flickers the row in and out;
       - a wheel or touchpad scroll anywhere on the slide, either axis, brings
         the row back and scrolls it, then lets it go QUIET after the last one;
       - a click on the picture itself (anything but a control) hides it at
         once, on photographs as well as films, and it stays hidden on
         photographs until the band or a scroll brings it back. */
  const QUIET = 1500;
  let quietTimer = 0;
  let inBand = false;
  let hiddenByHand = false;
  /* Photographs go quiet too now (2026-10-01: "it should hide automatically
     like every other video was doing, even if photos or videos"). A new photo
     page leaves the row as it is, so once hidden it stays hidden through the
     photographs' turns; a new category or a new film shows it, then lets it
     go. */
  const onFilm = () => true;
  const wake = () => { clearTimeout(quietTimer); hiddenByHand = false; root.classList.remove('is-quiet'); };
  const settle = () => {
    clearTimeout(quietTimer);
    if (!onFilm()) { if (!hiddenByHand) root.classList.remove('is-quiet'); return; }
    quietTimer = setTimeout(() => {
      if (root.isConnected && onFilm() && !overRail && !inBand) root.classList.add('is-quiet');
    }, QUIET);
  };
  const hush = () => { clearTimeout(quietTimer); hiddenByHand = true; root.classList.add('is-quiet'); };
  root.addEventListener('pointermove', (e) => {
    if (root.classList.contains('is-intro')) return;
    const r = root.getBoundingClientRect();
    const y = (e.clientY - r.top) / r.height;
    const band = inBand ? y > 0.7 : y > 0.8;
    if (band || overRail) showRail(); else if (root.classList.contains('is-rail')) hideRail();
    const was = inBand;
    inBand = band || overRail;
    if (inBand && !was) wake();
    else if (!inBand && was) settle();
  });
  root.addEventListener('wheel', (e) => {
    if (root.classList.contains('is-intro') || rail.contains(e.target)) return;
    e.preventDefault();
    wake();
    scrollRow(Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY);
    if (!inBand) settle();
  }, { passive: false });
  root.addEventListener('click', (e) => {
    if (root.classList.contains('is-intro')) return;
    if (e.target.closest('button, a, input, .sg-rail, .sg-card, .sg-dots, [role="button"]')) return;
    if (root.classList.contains('is-quiet')) return;
    hush();
  });
  root.addEventListener('pointerleave', () => { overRail = false; inBand = false; hideRail(); settle(); });
  rail.addEventListener('pointerenter', () => { overRail = true; inBand = true; showRail(); wake(); });
  rail.addEventListener('pointerleave', (e) => {
    overRail = false;
    const r = root.getBoundingClientRect();
    if ((e.clientY - r.top) / r.height <= 0.8) { inBand = false; hideRail(); settle(); }
  });

  /* A category to the big screen, as a crossfade; its card in the row lights
     and comes into view. The row shows so the move is seen, then goes quiet
     as usual. Pressing the card already playing only brings the row back. */
  function play(gi) {
    if (!overRail) {
      showRail();
      railTimer = setTimeout(() => { if (root.isConnected && !overRail) root.classList.remove('is-rail'); }, RAIL_IDLE);
    }
    wake();
    clearTimeout(previewTimer);
    scrolled = false;
    if (gi === current && layer) { reveal(gi); updateFocus(); settle(); return; }
    current = gi;
    item = 0;
    words();
    paint();
    tick();
    reveal(gi);
    updateFocus();
  }

  /* The landing (2026-09-25, Legacy & Infrastructure: "every photo to scroll
     on the screen… like entering into a cinematic movie… premium and
     minimal… if I click that button then only I should be able to get into
     this tab"). Rows of photographs drift across a tilted plane, alternate
     rows the other way; the name rises letter by letter over them, and one
     button enters. Entering flies the plane toward the viewer as it fades,
     and the gallery is only started then, so its own entrance plays on
     arrival rather than behind the landing. */
  let entered = !block.intro;
  const start = () => { words(); paint(); tick(); };
  if (entered) start();
  else {
    const intro = block.intro;
    const pics = intro.photos?.length ? intro.photos : groups.flatMap((g) => (g.items || []).map((it) => it.src)).filter((src) => !isFilm(src));
    const ROWS = 4;
    const rowsOf = Array.from({ length: ROWS }, (_, r) => pics.filter((_, i) => i % ROWS === r));
    const field = h('div', { class: 'si-field', 'aria-hidden': 'true' },
      ...rowsOf.map((list, r) => {
        /* A row drawn twice so the drift can wrap on half its length. */
        const tiles = [...list, ...list].map((src) => h('span', { class: 'si-tile' },
          h('img', { src: url(src), alt: '', decoding: 'async', loading: 'eager' })));
        return h('div', { class: 'si-row', style: { '--r': String(r) } }, h('div', { class: 'si-track' }, ...tiles));
      }));
    const button = h('button', { type: 'button', class: 'si-enter' },
      h('span', { class: 'si-enter__play', 'aria-hidden': 'true' }),
      h('span', { text: intro.button || 'Explore' }));
    const landing = h('div', { class: 'si-root' },
      field,
      h('div', { class: 'si-grade', 'aria-hidden': 'true' }),
      h('div', { class: 'si-copy' },
        intro.kicker ? h('p', { class: 'si-kicker', text: intro.kicker }) : null,
        h('h2', { class: 'si-title', 'aria-label': intro.title }, ...lettered(intro.title)),
        intro.lead ? h('p', { class: 'si-lead', text: intro.lead }) : null,
        button));
    root.classList.add('is-intro');
    root.insertBefore(landing, root.querySelector('.ch-bar'));
    const enter = () => {
      if (entered) return;
      entered = true;
      landing.classList.add('is-leaving');
      root.classList.remove('is-intro');
      /* The gallery starts under the plane as it flies away, so its first
         photograph is already fading up when the landing clears. */
      firstWords = false; // the bars have long closed: the name follows at once
      setTimeout(() => { if (root.isConnected) start(); }, 650);
      setTimeout(() => landing.remove(), 1500);
    };
    button.addEventListener('click', enter);
    button.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); enter(); } });
  }

  registerStepper((delta) => {
    if (!root.isConnected) return false;
    /* On the landing, → enters; ← leaves the tab as usual. */
    if (!entered) {
      if (delta > 0) { root.querySelector('.si-enter')?.click(); return true; }
      return false;
    }
    /* → plays the next category, ← the previous; past either end the tab
       turns. */
    const next = current + (delta > 0 ? 1 : -1);
    if (next < 0 || next >= groups.length) return false;
    play(next);
    return true;
  });

  return root;
}

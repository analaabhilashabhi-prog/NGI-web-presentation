import { h } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { media } from '../utils/media.js';
import { ghostTitle } from '../utils/ghostTitle.js';
import { videoControls, withPlayerApi } from '../utils/videoControls.js';

/**
 * Centers of Excellence: a wall of accredited academies and partner practices,
 * and opening one shows its photos and videos.
 *
 * The detail view lives inside this block rather than as a child section. The
 * deck is a fixed set of sections and this is deliberately one page — nineteen
 * centres as nineteen nav rows would bury the story — so "open a centre" is a
 * state of the slide, the same way the Platforms stage works. Prev/Next still
 * moves through the deck; Escape and the back button return to the wall.
 *
 * Two things the source design does that this cannot. It loads Space Grotesk
 * and IBM Plex from Google Fonts, and the deck is presented with no internet,
 * so the page's own type carries it. And it paints drifting radial gradients
 * behind everything; white is the major surface here and the brand colour is
 * reserved for the one card you are pointing at.
 */

const LOGO_DIR = '/uploads/coe';
/* Gallery paths are stored relative to /uploads, so the manifest names the
   folder it came from and this file does not care which one that was. */
const UPLOADS = '/uploads';
const REDUCED = window.matchMedia?.('(prefers-reduced-motion: reduce)');

/** #rrggbb -> rgba(), for the one-card-deep tint and shadow. */
function tint(hex, alpha) {
  const n = parseInt(String(hex).slice(1), 16);
  if (Number.isNaN(n)) return `rgba(22, 24, 33, ${alpha})`;
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

/**
 * The brand mark, or the centre's initials in its own colour when no file has
 * been supplied. Never a drawn approximation of someone else's logo.
 */
function brandMark(center, { full = false } = {}) {
  // Whichever file exists serves both places; a centre that only supplied a
  // wide wordmark still gets a mark on its card, and vice versa.
  const src = full ? (center.logoFull || center.logo) : (center.logo || center.logoFull);
  const chip = () => h('span', {
    class: full ? 'coe-mono coe-mono--lg' : 'coe-mono',
    style: { background: center.color, color: center.ink },
  }, center.mono || center.name.slice(0, 2).toUpperCase());

  if (!src) return chip();

  const holder = h('span', { class: full ? 'coe-logo coe-logo--lg' : 'coe-logo' });
  const img = h('img', {
    // The drop uses spaces in filenames, so the path has to be encoded.
    src: media(`/uploads/coe/${encodeURI(src)}`),
    alt: center.name,
    loading: 'lazy',
    decoding: 'async',
  });
  img.addEventListener('error', () => holder.replaceWith(chip()));
  holder.appendChild(img);
  return holder;
}

/* ------------------------------------------------------------ the pillars */

/**
 * The page opens on a field of pillars (2026-09-24, built to a reference the
 * user supplied: white columns of different heights in a grid, each carrying
 * an app-icon tile). Drawn in the deck's own isometric style and colours — the
 * pale navy tints and hairlines of `utils/isoArt.js` — with each centre's mark
 * on a rounded tile on top of a pillar, the field filling the whole slide.
 *
 * Every pillar breathes slowly up and down, each at its own pace; about once a
 * second and a half a centre is picked at random, and its pillar rises well
 * clear of the rest, lit orange, with its name in the top-right corner on a
 * dark veil. A pointer on a tile lights that one and holds the choice.
 *
 * One rAF loop, and the geometry is a pure function of each pillar's current
 * height: the two side faces are polygons rewritten every frame, and everything
 * on the top face — the face, the tile, the mark — lives in one group whose
 * transform maps plane coordinates onto the top, so a frame changes one
 * matrix per pillar rather than re-laying out a tile.
 */
const PF = {
  /* One pillar per centre, each mark once (2026-09-24: "I don't want any logo
     to be repeated… remove some pillars… increase the pillar size"): a block
     `cols` wide and as many rows as the centres need, pillars close together
     (`size` of `cell`), the whole block scaled to fill the band between the
     name and the presenter bar (`band`), measured rather than set by hand. */
  cols: 5, cell: 150, size: 134,
  ox: 0, oy: 0,
  band: { left: 70, right: 1530, top: 212, bottom: 786 },
  beat: 1600,       // ms between highlights
  lift: 118,        // how far the lit pillar rises above its rest
};

function pillarStage(centers, block, onEnter) {
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs = {}) => {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
    return n;
  };
  const C30 = 0.8660254;
  const P = (x, y, z) => [PF.ox + (x - y) * C30, PF.oy + (x + y) * 0.5 - z];
  const pts = (list) => list.map(([x, y, z]) => P(x, y, z).map((v) => v.toFixed(1)).join(',')).join(' ');

  const stage = h('div', { class: 'coe-orbit coe-pillars', role: 'button', tabindex: '0',
    title: 'Click to see every center' });
  /* Each pillar is its own small SVG, drawn ONCE, standing at rest with its
     sides running 400 units below its top — and its height is then a
     translateY of the whole element. Because the sides run below the floor
     line either way, sliding a pillar up is exactly the same picture as
     growing it, and a translate is the compositor's job: nothing is laid out
     or repainted per frame. Rewriting the geometry of 66 pillars in one
     shared SVG repainted the whole field every frame (20.8ms a frame against
     a 7ms floor). */
  const field = h('div', { class: 'coe-orbit__field coe-pf__field', 'aria-hidden': 'true' });

  /* The cells: exactly one per centre, filled row by row, back to front —
     painter's order for an isometric grid is the sum of the two indices, so a
     pillar nearer the viewer is always drawn later. */
  /* A square block of the grid is a diamond on screen, as tall as it is wide
     over 1.73, so fitted under the name it came out 610px across the middle
     of a 1600px slide. The pillars are laid instead as a band that runs
     ACROSS the screen: on an isometric grid, screen x follows i − j and
     screen y follows i + j, so rows of constant i + j with i − j stepping by
     two are rows on screen, and alternate rows are offset by one like
     brickwork — a screen-aligned rectangle of pillars, as wide as the slide. */
  const n = centers.length;
  const rows = Math.ceil(n / PF.cols);
  const cells = [];
  for (let k = 0; k < n; k++) {
    const r = Math.floor(k / PF.cols), c = k % PF.cols;
    const d = (r % 2 === 0 ? -4 : -3) + c * 2;   // i − j: across the screen
    const t = 10 + r;                            // i + j: down the screen
    cells.push({ i: (t + d) / 2, j: (t - d) / 2, r, center: centers[k], index: k });
  }
  cells.sort((a, b) => (a.i + a.j) - (b.i + b.j) || a.i - b.i);

  const rnd = (seed) => { const x = Math.sin(seed * 9301 + 49297) * 233280; return x - Math.floor(x); };
  /* Heights step down row by row toward the viewer, a little unevenly — each
     row stands clear of the one in front, so no pillar hides the mark on the
     pillar behind it. */
  const AMP = 16;
  const baseOf = (c, k) => 120 + (rows - 1 - c.r) * 56 + rnd(k) * 14;

  /* Scale and place the block to fill the band: every tile's top face at its
     highest (breathing plus the lit lift) and its lowest, measured in world
     units, then fitted. */
  let bx0 = Infinity, bx1 = -Infinity, by0 = Infinity, by1 = -Infinity;
  cells.forEach((c, k) => {
    const x = c.i * PF.cell, y = c.j * PF.cell, s = PF.cell, b = baseOf(c, k);
    [[x, y + s], [x + s, y]].forEach(([px, py]) => { const [sx] = P(px, py, 0); bx0 = Math.min(bx0, sx); bx1 = Math.max(bx1, sx); });
    /* The resting tops set the band; a lit pillar may rise past it, in front
       of the faded foot of the name behind, which is the point of lighting it. */
    by0 = Math.min(by0, P(x, y, b + AMP)[1]);
    by1 = Math.max(by1, P(x + s, y + s, b - AMP)[1]);
  });
  const B = PF.band;
  const scale = Math.min((B.right - B.left) / (bx1 - bx0), (B.bottom - B.top) / (by1 - by0));
  const cx = (B.left + B.right) / 2, cy = (B.top + B.bottom) / 2;
  const toScreen = ([wx, wy]) => [cx + (wx - (bx0 + bx1) / 2) * scale, cy + (wy - (by0 + by1) / 2) * scale];

  /* How far a pillar's sides run below its top — far enough that even the
     front row runs off the bottom of the slide rather than ending in a base. */
  const DEEP = 1100;
  const pillars = cells.map((c, k) => {
    const x = c.i * PF.cell + (PF.cell - PF.size) / 2;
    const y = c.j * PF.cell + (PF.cell - PF.size) / 2;
    const s = PF.size;
    const base = baseOf(c, k);
    /* The pillar's own box, in world units, at rest (z = 0). */
    const minX = P(x, y + s, 0)[0] - 3, maxX = P(x + s, y, 0)[0] + 3;
    const minY = P(x, y, 0)[1] - 3, maxY = P(x + s, y + s, -DEEP)[1] + 3;
    const [sl, st] = toScreen([minX, minY]);
    const g = el('svg', {
      class: `coe-pf__pillar${c.center ? ' has-mark' : ''}`,
      viewBox: `${minX.toFixed(1)} ${minY.toFixed(1)} ${(maxX - minX).toFixed(1)} ${(maxY - minY).toFixed(1)}`,
      width: ((maxX - minX) * scale).toFixed(1), height: ((maxY - minY) * scale).toFixed(1),
    });
    g.style.left = `${sl.toFixed(1)}px`;
    g.style.top = `${st.toFixed(1)}px`;
    g.style.zIndex = String(k + 1);
    const left = el('polygon', { class: 'coe-pf__left', points: pts([[x, y + s, -DEEP], [x + s, y + s, -DEEP], [x + s, y + s, 0], [x, y + s, 0]]) });
    const right = el('polygon', { class: 'coe-pf__right', points: pts([[x + s, y, -DEEP], [x + s, y + s, -DEEP], [x + s, y + s, 0], [x + s, y, 0]]) });
    const top = el('g', { class: 'coe-pf__top', transform: `matrix(${C30} 0.5 ${-C30} 0.5 ${PF.ox} ${PF.oy})` });
    top.appendChild(el('rect', { class: 'coe-pf__face', x, y, width: s, height: s }));
    if (c.center) {
      /* The tile: a rounded slab — its edge drawn as the same rounded square
         set 12px lower on screen, the face above it — and the mark printed on
         the face. Rounded corners survive because the rect is drawn in the
         top plane and the whole group is mapped onto it. */
      const t = 16, ts = s - t * 2;
      const tile = el('g', { class: 'coe-pf__tile' });
      tile.appendChild(el('rect', { class: 'coe-pf__tile-edge', x: x + t + 7, y: y + t + 7, width: ts, height: ts, rx: 18 }));
      tile.appendChild(el('rect', { class: 'coe-pf__tile-face', x: x + t, y: y + t, width: ts, height: ts, rx: 18 }));
      const src = c.center.logo || c.center.logoFull;
      if (src) {
        const pad = 16;
        tile.appendChild(el('image', {
          href: media(`${LOGO_DIR}/${encodeURI(src)}`), x: x + t + pad, y: y + t + pad,
          width: ts - pad * 2, height: ts - pad * 2, preserveAspectRatio: 'xMidYMid meet',
        }));
      }
      top.appendChild(tile);
    }
    g.append(left, right, top);
    field.appendChild(g);
    return {
      c, g, left, right, top, x, y, s, base,
      phase: rnd(k + 3) * Math.PI * 2, speed: 0.55 + rnd(k + 11) * 0.5, amp: AMP * (0.55 + rnd(k + 5) * 0.45),
      z: 0, delay: (c.i + c.j) * 70 + rnd(k + 2) * 160,
    };
  });

  /* A pillar's height is where the element stands: up by z world units. */
  const paint = (p, z = p.z) => {
    p.g.style.transform = `translate3d(0, ${(-z * scale).toFixed(2)}px, 0)`;
  };

  /* The section's name lies behind the field, in the deck's big faint type —
     the same three layers as Academic Programmes' (fill, shadow outline, the
     light running round each letter). The name-in-the-corner panel that stood
     here for a cut was taken off on request. */
  const head = h('header', { class: 'pgc-head coe-pf__head' },
    ...ghostTitle(block.stageTitle || 'Centers of Excellence'));
  stage.append(head, field);

  /* ---------- who is lit ----------
     Only a pillar the room can see whole: its tile inside the frame and clear
     of the presenter bar, measured off the pillar's resting top in slide
     coordinates. A light on a tile cut by the edge is a light nobody sees. */
  /* Every pillar is on screen and every mark is different, so any may be lit. */
  const marked = pillars;
  let lit = null;
  let order = [];
  const light = (p) => {
    if (lit === p) return;
    if (lit) lit.g.classList.remove('is-lit');
    lit = p;
    p.g.classList.add('is-lit');
  };
  const next = () => {
    if (!order.length) {
      order = marked.slice().sort(() => Math.random() - 0.5);
      if (order[0] === lit && order.length > 1) order.push(order.shift());
    }
    light(order.shift());
  };

  let holdUntil = 0;
  pillars.forEach((p) => {
    p.top.addEventListener('pointerenter', () => { holdUntil = Infinity; light(p); });
    p.top.addEventListener('pointerleave', () => { holdUntil = performance.now() + 1800; });
  });

  /* ---------- the loop ---------- */
  const t0 = performance.now();
  let lastBeat = t0 + 1400;
  let last = t0;
  const reduced = REDUCED?.matches;
  const frame = (now) => {
    if (!stage.isConnected && now - t0 > 3000) return;
    const dt = Math.min(64, now - last) / 1000;
    last = now;
    if (now > lastBeat + PF.beat && now > holdUntil) { lastBeat = now; next(); }
    const secs = (now - t0) / 1000;
    for (const p of pillars) {
      const risen = reduced || now - t0 > p.delay;
      let target = risen ? p.base + (reduced ? 0 : Math.sin(secs * p.speed + p.phase) * p.amp) : 0;
      if (p === lit) target += PF.lift;
      /* A slow, even approach — the cinematic part — for the travel, and the
         same constant everywhere so the field moves as one piece of film. */
      const k = reduced ? 1 : 1 - Math.exp(-dt / 0.55);
      p.z += (target - p.z) * k;
      /* Moved every frame at its exact height — a translate costs nothing to
         change, so there is no reason to round it to a pixel and step. */
      paint(p);
    }
    requestAnimationFrame(frame);
  };
  pillars.forEach(paint);
  requestAnimationFrame(frame);
  setTimeout(() => { if (stage.isConnected && !lit) next(); }, 1400);

  const go = () => onEnter();
  stage.addEventListener('click', go);
  stage.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); }
  });
  return stage;
}

/* The orbit this replaced (2026-09-24). Kept, unused, for the day it is
   wanted back: swap `pillarStage` for `orbitStage` where the stage is built. */
// eslint-disable-next-line no-unused-vars
function orbitStage(centers, block, onEnter) {
  const stage = h('div', { class: 'coe-orbit', role: 'button', tabindex: '0',
    title: 'Click to see every center' });

  // The inner ring is the shorter one, so it takes the smaller share.
  const inner = centers.slice(0, 8);
  const outer = centers.slice(8);

  const ring = (list, radius, seconds, reverse) => {
    const wheel = h('div', {
      class: `coe-ring${reverse ? ' coe-ring--rev' : ''}`,
      style: { width: `${radius * 2}px`, height: `${radius * 2}px`, 'animation-duration': `${seconds}s` },
    });
    wheel.appendChild(h('span', { class: 'coe-ring__path' }));
    list.forEach((center, i) => {
      const angle = (360 / list.length) * i;
      /* Three nested transforms, and they have to be three. The seat places
         the mark on the ring; the fix undoes that placement angle so the mark
         is upright at rest; the spin undoes the ring's rotation frame by frame.
         Folding the fix into the spin does not work — a running animation
         overrides the inline transform, and every mark ends up tilted by its
         own seat angle. */
      const seat = h('span', {
        class: 'coe-seat',
        style: { transform: `rotate(${angle}deg) translateY(-${radius}px)` },
      },
        h('span', { class: 'coe-seat__fix', style: { transform: `rotate(${-angle}deg)` } },
          h('span', {
            class: `coe-seat__spin${reverse ? ' coe-seat__spin--rev' : ''}`,
            style: { 'animation-duration': `${seconds}s` },
          }, brandMark(center)),
        ),
      );
      wheel.appendChild(seat);
    });
    return wheel;
  };

  // The line leads, the wheel follows — it reads as a headline, not a caption.
  stage.appendChild(h('p', { class: 'coe-orbit__cue coe-shine' },
    block.title || 'Click anywhere to explore every center'));

  stage.appendChild(h('div', { class: 'coe-orbit__field' },
    ring(outer, 300, 64, false),
    ring(inner, 180, 46, true),
    h('span', { class: 'coe-hub' },
      block.hubLogo
        ? h('img', { src: media(block.hubLogo), alt: block.hubName || '', loading: 'eager' })
        : h('b', {}, (block.hubName || 'Hub').slice(0, 2).toUpperCase()),
    ),
  ));

  const go = () => onEnter();
  stage.addEventListener('click', go);
  stage.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); }
  });
  return stage;
}

/* --------------------------------------------------------------- the wall */

function centerCard(center, index, onOpen) {
  const card = h('button', {
    class: 'coe-card',
    type: 'button',
    style: {
      '--coe-color': center.color,
      '--coe-wash': tint(center.color, 0.10),
      '--coe-edge': tint(center.color, 0.42),
      '--coe-glow': tint(center.color, 0.30),
      'transition-delay': REDUCED?.matches ? '0ms' : `${Math.min(index * 26, 420)}ms`,
    },
    onclick: () => onOpen(center),
  },
    h('span', { class: 'coe-card__top' }, brandMark(center, { size: 52 })),
    h('span', { class: 'coe-card__name' }, center.name),
    center.tagline ? h('span', { class: 'coe-card__tag' }, center.tagline) : null,
    /* The foot used to say "Photos & videos" (or the count); that option was
       removed from this section on request (2026-09-17). */
    h('span', { class: 'coe-card__foot' },
      h('span', {}),
      h('span', { class: 'coe-card__go' }, 'Open', icon('arrow-right', { class: 'ic ic--xs' })),
    ),
  );
  return card;
}

/* ------------------------------------------------------------- the detail */

/* The vendor academies publish their films on YouTube rather than as files, so a
   centre's strip has to hold both. A frame is on another origin and cannot be
   read or called, which is why the hover bar drives it by postMessage — the same
   arrangement every other player in the deck uses. */
const YT_PARAMS = withPlayerApi('autoplay=1&mute=1&controls=0&modestbranding=1&rel=0'
  + '&iv_load_policy=3&playsinline=1&disablekb=1&fs=0&color=white');

function youtubeTile(item, center) {
  /* Mounted on click, not on open. Four Pega films that all start the instant a
     centre is opened is four soundtracks at once, and an iframe cannot be told to
     wait once it is in the document. */
  const box = h('div', { class: 'coe-tile__media coe-tile__yt' });
  const start = h('button', {
    class: 'coe-tile__play', type: 'button',
    'aria-label': `Play ${item.label || center.name}`,
    onclick: () => {
      const frame = h('iframe', {
        class: 'coe-tile__frame',
        src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(item.youtube)}?${YT_PARAMS}`,
        title: item.label || center.name, frameborder: '0',
        allow: 'autoplay; encrypted-media; picture-in-picture', allowfullscreen: '',
      });
      box.replaceChildren(frame, videoControls(frame));
      box.classList.add('is-live');
    },
  }, icon('play', { class: 'ic' }));
  /* A poster is a nicety: it comes from i.ytimg.com and there is no network at
     presentation time, so it removes itself on error and the plate carries the
     caption instead. */
  const shot = h('img', {
    class: 'coe-tile__poster', alt: '', loading: 'lazy', decoding: 'async',
    src: `https://i.ytimg.com/vi/${encodeURIComponent(item.youtube)}/hqdefault.jpg`,
  });
  shot.addEventListener('error', () => shot.remove());
  box.append(shot, start);
  return h('figure', { class: 'coe-tile coe-tile--yt has-vc' }, box,
    item.label ? h('figcaption', {}, item.label) : null);
}

function mediaTile(item, center) {
  if (item.youtube) return youtubeTile(item, center);
  const src = media(`/uploads/${encodeURI(item.src)}`);
  if (item.kind === 'video') {
    const video = h('video', {
      class: 'coe-tile__media',
      controls: true, preload: 'metadata', playsinline: true,
      src,
    });
    return h('figure', { class: 'coe-tile has-vc' }, video, videoControls(video),
      item.label ? h('figcaption', {}, item.label) : null);
  }
  const img = h('img', {
    class: 'coe-tile__media', src, alt: item.label || center.name,
    loading: 'lazy', decoding: 'async',
  });
  return h('figure', { class: 'coe-tile' }, img,
    item.label ? h('figcaption', {}, item.label) : null);
}

export function CentersOfExcellence(block, { editing = false } = {}) {
  const centers = (block.centers || []).filter((c) => c.key && c.name);
  if (!centers.length) {
    return h('div', { class: 'coe-root coe-root--empty ph-root' }, 'No centers yet.');
  }

  const root = h('div', { class: 'coe-root ph-root' });
  const grid = h('div', { class: 'coe-grid' });
  const detail = h('div', { class: 'coe-detail' });

  const cards = [];
  const OPEN_MS = REDUCED?.matches ? 0 : 460;

  /**
   * Opening a centre is not a cut. The card you pressed scales up and fades
   * through, everything else drops back a little, nearest first, and the
   * detail rises into the space they left. Closing runs it backwards.
   */
  const settleCards = () => cards.forEach((el) => {
    el.style.transitionDelay = '0ms';
    el.style.transform = '';
    el.style.opacity = '';
  });

  const scatterFrom = (index) => cards.forEach((el, i) => {
    const gap = Math.abs(i - index);
    el.style.transitionDelay = `${Math.min(gap * 20, 220)}ms`;
    el.style.transform = i === index ? 'scale(1.14)' : 'translateY(26px) scale(.94)';
    el.style.opacity = '0';
  });

  const close = () => {
    root.classList.remove('is-open');
    detail.replaceChildren();
    root.querySelector('.coe-wall')?.scrollTo({ top: 0, behavior: 'auto' });
    requestAnimationFrame(settleCards);
  };

  /* The detail is the centre's mark, name and line, and under the rule the
     centre's own photographs and films. The gallery was taken off this section
     on 2026-09-17 and asked for again: a card that opens on a wordmark and
     nothing else is a page that says nothing the wall had not already said.
     Only the pictures filed against that centre are shown — never another
     centre's — and a centre with none says so rather than drawing an empty
     masonry. */
  const paintDetail = (center) => {
    const shots = (center.media || []).filter((m) => m && (m.src || m.youtube));
    /* The masonry is a column layout, so the number of columns is the one thing
       it needs told. Two pictures in three columns leaves a hole; the count is
       capped at three and never exceeds what there is to put in it. */
    const cols = Math.max(1, Math.min(3, shots.length));

    detail.replaceChildren(
      h('button', { class: 'coe-back', type: 'button', onclick: close },
        icon('chevron-left', { class: 'ic ic--xs' }), h('span', {}, 'All centers')),
      h('div', { class: 'coe-hero' },
        brandMark(center, { full: true }),
        h('div', { class: 'coe-hero__id' },
          h('h3', { class: 'coe-hero__name' }, center.name),
          center.tagline ? h('p', { class: 'coe-hero__tag' }, center.tagline) : null,
        ),
      ),
      h('div', { class: 'coe-rule', style: { background: center.color } }),
      shots.length
        ? h('div', { class: 'coe-gal__head' },
            h('h4', {}, 'Photos & films'),
            h('span', {}, `${shots.length} item${shots.length === 1 ? '' : 's'}`))
        : null,
      shots.length
        ? h('div', { class: 'coe-gal', style: { 'column-count': String(cols) } },
            ...shots.map((item) => mediaTile(item, center)))
        : h('p', { class: 'coe-gal__none' }, 'No photographs filed for this center yet.'),
    );
    root.classList.add('is-open');
    detail.scrollTop = 0;
  };

  let opening = false;
  const open = (center, index) => {
    if (opening || root.classList.contains('is-open')) return;
    if (!OPEN_MS) { paintDetail(center); return; }
    opening = true;
    scatterFrom(index);
    setTimeout(() => { paintDetail(center); opening = false; }, OPEN_MS);
  };

  centers.forEach((c, i) => {
    const card = centerCard(c, i, () => open(c, i));
    cards.push(card);
    grid.appendChild(card);
  });

  /* Three states, not three pages: orbit -> wall -> a centre. Back from a
     centre lands on the wall, so a presenter can open one after another
     without the wheel replaying between each. */
  const wall = h('div', { class: 'coe-wall' },
    /* One line, and nothing else. The eyebrow, the standfirst and the
       counters were four competing pieces of furniture above a wall that
       already says what it is — twenty marks a room recognises on sight. */
    h('div', { class: 'coe-head' },
      block.title ? h('h2', { class: 'coe-title coe-shine' }, block.title) : null,
    ),
    grid,
  );

  /**
   * Leaving the orbit: the rings draw in towards the mark and fade, and the
   * wall is only revealed once they have gone — so the cards look like they
   * settled out of the wheel rather than replacing it.
   */
  let entered = false;
  const enterWall = () => {
    if (entered) return;
    entered = true;
    root.classList.add('is-collapsing');
    setTimeout(() => {
      root.classList.remove('is-collapsing');
      root.classList.add('is-wall');
      revealCards();
    }, REDUCED?.matches ? 0 : 620);
  };

  const orbit = pillarStage(centers, block, enterWall);
  root.appendChild(orbit);
  root.appendChild(wall);
  root.appendChild(detail);

  /**
   * The wheel hands over on its own after seven seconds.
   *
   * It is the slide's first impression and it is worth watching, but nobody is
   * going to walk to a laptop to press it in front of a room — so the orbit
   * holds, collapses into the mark, and the wall of centres settles out of it
   * unasked. Opening a centre from there is still a press: that is the part a
   * presenter is choosing, and it is never done for them.
   *
   * Four things, the same four Torii Connect's folder had to learn:
   *   - It happens once and it never goes back. Nothing puts the wheel up
   *     again while somebody is talking about a centre.
   *   - A hand yields it. Any press, key or wheel on the slide before the
   *     timer runs cancels it outright, so a presenter who has already entered
   *     — or who is deliberately holding on the wheel to talk about it — is
   *     not overruled a second later.
   *   - It takes no focus. `enterWall` is the answer to a press and there has
   *     been no press; pulling the focus ring onto a card nobody asked for is
   *     the kind of thing a room notices.
   *   - `isConnected` is checked when the timer FIRES, never when it is set.
   *     The schedule is made while this component is still being built, before
   *     the caller has appended it, so at schedule time it is always false —
   *     that exact mistake left the Events wheel sitting on photograph one.
   */
  /* Long enough for every centre to have its turn under the light — the
     pillars light one every PF.beat, the first after 1.4s — so the opening is
     not cut off a third of the way round. It was 7000 for the orbit. */
  const HOLD_MS = 1400 + centers.length * PF.beat + 1200;
  if (!REDUCED?.matches) {
    let hold = setTimeout(() => {
      hold = 0;
      if (root.isConnected) enterWall();
    }, HOLD_MS);
    const yieldToHand = () => {
      if (!hold) return;
      clearTimeout(hold);
      hold = 0;
    };
    root.addEventListener('pointerdown', yieldToHand);
    root.addEventListener('keydown', yieldToHand);
    root.addEventListener('wheel', yieldToHand, { passive: true });
  }

  /**
   * The wall assembles itself in reading order rather than appearing all at
   * once. This runs when the orbit hands over, not on mount — the cards are
   * behind the wheel until then and animating them there would spend the whole
   * effect on nobody.
   */
  cards.forEach((el) => el.classList.add('is-waiting'));
  const revealCards = () => {
    if (REDUCED?.matches) {
      cards.forEach((el) => el.classList.remove('is-waiting'));
      return;
    }
    cards.forEach((el, i) => {
      setTimeout(() => el.classList.remove('is-waiting'), 40 + Math.min(i * 32, 620));
    });
  };

  // Escape returns to the wall, matching every other overlay in the deck.
  root.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && root.classList.contains('is-open')) {
      event.stopPropagation();
      close();
    }
  });

  return root;
}

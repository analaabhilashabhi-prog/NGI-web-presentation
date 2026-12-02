import { h } from '../utils/dom.js';
import { media } from '../utils/media.js';
import { icon } from '../utils/icons.js';
import { ghostTitle } from '../utils/ghostTitle.js';
import { registerStepper } from '../utils/slideSteps.js';
import { FIGURES } from './BentoPanel.js';
import {
  C30, LINE, F_TOP, F_LEFT, F_RIGHT, F_DEEP, NAVY, NAVY_T, NAVY_T2, ORANGE, OR_T, OR_T2, kit, part,
} from '../utils/isoArt.js';

/**
 * AI Ready Engineer in the deck's own theme (2026-09-25: "redesign that AI
 * ready engineer tab entirely… same information… based on our color theme…
 * the icons… entrance animations, hover effects"). The content is the
 * course-deck block as stored — cover, then six chapters — and this draws it
 * the way the rest of the NGI deck is drawn:
 *
 *   - the pale ground and white cards of the bento pages, with the field of
 *     faint dots behind each figure;
 *   - every fact carried by a drawn isometric figure from the shared kit
 *     (`utils/isoArt.js`), BentoPanel's figures where one already stands for
 *     it, assembling piece by piece as its card arrives;
 *   - each chapter's name as the ghost title behind its cards (`ghostTitle`),
 *     its heading crisp in navy in front;
 *   - hover lifts a card and dims the rest; the numbers count up;
 *   - navy, orange, black, white and grey only; orange is never text on white.
 *
 * → walks cover → six chapters, then turns the tab; ← walks back. The dots on
 * the right name each chapter and jump to it. `theme: 'ngi'` on the block
 * selects this; without it the original CourseDeck draws the same data.
 */

const f1 = (v) => v.toFixed(1);
/* Navy and orange mixed toward black or white — still the two brand colours. */
const NAVY_L = '#454C6D';  // navy, 20% toward white
const OR_D = '#D27320';    // orange, 12% toward black

/* ---------- the figures this page needs that the deck did not have ---------- */

/* The cover: an AI chip on a board — navy package, orange core, pins down
   every side and traces running out to the board's edge. */
function chip() {
  const k = kit(250, 118);
  const pins = (side) => Array.from({ length: 6 }, (_, i) => {
    const t = 58 + i * 21;
    if (side === 'back') return k.box(t, 26, 18, 8, 16, 5, { top: F_DEEP });
    if (side === 'left') return k.box(26, t, 18, 16, 8, 5, { top: F_DEEP });
    if (side === 'front') return k.box(t, 178, 18, 8, 16, 5, { top: F_TOP });
    return k.box(178, t, 18, 16, 8, 5, { top: F_TOP });
  }).join('');
  const trace = (pts, n) => `<polyline class="pgc-part pgc-m-draw" style="--k:${n}" pathLength="1" points="${pts.map((p) => k.P(...p).map(f1).join(',')).join(' ')}" fill="none" stroke="${ORANGE}" stroke-width="3"/>`;
  return {
    w: 500, h: 400,
    art: [
      part('shade', 0, k.shadow(0, 0, 236, 236)),
      part('drop', 0, k.box(0, 0, 0, 236, 236, 18)),
      trace([[190, 72, 18], [214, 72, 18], [214, 30, 18]], 2.4),
      trace([[190, 134, 18], [226, 134, 18]], 2.8),
      trace([[92, 190, 18], [92, 222, 18]], 3.2),
      trace([[134, 190, 18], [134, 212, 18], [180, 212, 18]], 3.6),
      part('rise', 1, pins('back') + pins('left')),
      part('drop', 1.4, k.box(42, 42, 18, 152, 152, 22, { top: NAVY, left: NAVY_L, right: NAVY })),
      part('rise', 2, pins('front') + pins('right')),
      part('drop', 2.2, k.box(84, 84, 40, 68, 68, 10, { top: ORANGE, left: OR_T2, right: OR_D })),
      part('pop', 3, k.word(118, 118, 50, 'AI', 34, '#FFFFFF')),
      part('pop', 3.2, k.guides(42, 42, 18, 194, 194, 40)),
    ].join(''),
  };
}

/* A clock lying on its back: a puck, twelve ticks, navy hour and orange minute. */
function clock() {
  const cx = 150, cy = 130, R = 78, T = 16;
  const rx = (r) => r * 1.2247, ry = (r) => r * 0.7071;
  const on = (x, y) => [cx + (x - y) * C30, cy + (x + y) * 0.5];
  const ticks = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    const [x1, y1] = on(54 * Math.cos(a), 54 * Math.sin(a));
    const [x2, y2] = on(62 * Math.cos(a), 62 * Math.sin(a));
    return `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${i % 3 === 0 ? NAVY : NAVY_T2}" stroke-width="${i % 3 === 0 ? 3 : 2}"/>`;
  }).join('');
  const hand = (len, a, col, w) => { const [x, y] = on(len * Math.cos(a), len * Math.sin(a)); return `<line x1="${cx}" y1="${cy}" x2="${f1(x)}" y2="${f1(y)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`; };
  return {
    w: 300, h: 240,
    art: [
      `<ellipse class="pgc-part pgc-m-shade" style="--k:0" cx="${cx + 6}" cy="${cy + T + 10}" rx="${f1(rx(R))}" ry="${f1(ry(R))}" fill="#000000" opacity="0.06" stroke="none"/>`,
      part('drop', 0, `<path d="M${f1(cx - rx(R))},${cy} A${f1(rx(R))} ${f1(ry(R))} 0 0 0 ${f1(cx + rx(R))},${cy} L${f1(cx + rx(R))},${cy + T} A${f1(rx(R))} ${f1(ry(R))} 0 0 1 ${f1(cx - rx(R))},${cy + T} Z" fill="${NAVY_T2}"/><ellipse cx="${cx}" cy="${cy}" rx="${f1(rx(R))}" ry="${f1(ry(R))}" fill="${F_TOP}"/>`),
      part('pop', 1, `<ellipse cx="${cx}" cy="${cy}" rx="${f1(rx(66))}" ry="${f1(ry(66))}" fill="${F_LEFT}" stroke="${NAVY_T2}"/>${ticks}`),
      `<g class="pgc-part pgc-m-spin" style="--k:2">${hand(36, -Math.PI * 0.62, NAVY, 5)}${hand(52, -Math.PI * 0.05, ORANGE, 4)}<circle cx="${cx}" cy="${cy}" r="5" fill="${F_LEFT}" stroke="${NAVY}" stroke-width="2.5"/></g>`,
    ].join(''),
  };
}

/* A letter: a sheet on a sheet, ruled, an orange signature and a navy seal. */
function documentFig() {
  const k = kit(118, 64);
  const rules = [34, 58, 82, 106].map((y, i) => {
    const [a1, a2] = k.P(18, y, 12), [b1, b2] = k.P(i === 3 ? 70 : 104, y, 12);
    return `<line x1="${f1(a1)}" y1="${f1(a2)}" x2="${f1(b1)}" y2="${f1(b2)}" stroke="${F_DEEP}" stroke-width="3"/>`;
  }).join('');
  const sig = [[20, 132], [34, 124], [44, 138], [58, 126], [72, 136], [86, 128]].map((p) => k.P(p[0], p[1], 12).map(f1).join(',')).join(' ');
  const [sx, sy] = k.P(104, 140, 12);
  return {
    w: 280, h: 250,
    art: [
      part('shade', 0, k.shadow(0, 0, 130, 170)),
      part('drop', 0, k.box(8, -8, 0, 130, 170, 6, { top: NAVY_T })),
      part('drop', 1, k.box(0, 0, 6, 130, 170, 6)),
      part('unfurl', 2, rules),
      `<polyline class="pgc-part pgc-m-draw" style="--k:3" pathLength="1" points="${sig}" fill="none" stroke="${ORANGE}" stroke-width="3.2"/>`,
      part('pop', 3.6, `<ellipse cx="${f1(sx)}" cy="${f1(sy)}" rx="20" ry="12" fill="${NAVY}" stroke="${NAVY}"/><ellipse cx="${f1(sx)}" cy="${f1(sy - 2)}" rx="11" ry="6.5" fill="none" stroke="${NAVY_T2}" stroke-width="2"/>`),
    ].join(''),
  };
}

/* Three people standing on a plate: a column for a body, a ball for a head;
   the middle one navy. */
function users() {
  const k = kit(150, 96);
  const person = (x, y, body, head, tall) => {
    const [bx, by] = k.P(x, y, 0);
    const r = 20, rx = r * 1.2247, ry = r * 0.7071, H = tall;
    return [
      `<path d="M${f1(bx - rx)},${f1(by - H)} L${f1(bx - rx)},${f1(by)} A${f1(rx)} ${f1(ry)} 0 0 0 ${f1(bx + rx)},${f1(by)} L${f1(bx + rx)},${f1(by - H)} Z" fill="${body}"/>`,
      `<ellipse cx="${f1(bx)}" cy="${f1(by - H)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${F_TOP}"/>`,
      `<circle cx="${f1(bx)}" cy="${f1(by - H - 30)}" r="17" fill="${head}"/>`,
    ].join('');
  };
  return {
    w: 300, h: 250,
    art: [
      part('shade', 0, k.shadow(-10, -10, 140, 110)),
      part('drop', 0, k.box(-10, -10, 0, 140, 110, 10)),
      /* Back left, back right, then the navy one in front between them —
         each at its own screen x, so nobody stands behind anybody. */
      part('rise', 1, person(4, 64, F_RIGHT, F_DEEP, 58)),
      part('rise', 2, person(84, 4, F_RIGHT, F_DEEP, 58)),
      part('rise', 1.5, person(72, 72, NAVY, NAVY_T2, 74)),
    ].join(''),
  };
}

/* A platform: a board of tiles at different heights, one orange. */
function grid() {
  const k = kit(150, 78);
  const heights = [[16, 30, 10], [42, 22, 36], [24, 54, 18]];
  const tiles = [];
  heights.forEach((row, r) => row.forEach((hh, c) => {
    const lit = r === 1 && c === 1;
    tiles.push(part('drop', 1 + (r + c) * 0.4, k.box(8 + c * 44, 8 + r * 44, 10, 36, 36, hh, lit
      ? { top: ORANGE, left: OR_T2, right: OR_D }
      : (r + c) % 2 ? { top: NAVY_T } : {})));
  }));
  return {
    w: 300, h: 250,
    art: [
      part('shade', 0, k.shadow(0, 0, 140, 140)),
      part('drop', 0, k.box(0, 0, 0, 140, 140, 10)),
      ...tiles,
    ].join(''),
  };
}

/* A laptop with code on its screen: `</>` in orange on navy. */
function code() {
  const k = kit(138, 120);
  const [tx, ty] = k.P(75, 6, 58);
  const lines = [[16, 30, 70], [16, 48, 104], [30, 30, 86]].map(([x, z, x2]) => {
    const [a1, a2] = k.P(x, 6, z), [b1, b2] = k.P(x2, 6, z);
    return `<line x1="${f1(a1)}" y1="${f1(a2)}" x2="${f1(b1)}" y2="${f1(b2)}" stroke="${NAVY_T2}" stroke-width="3"/>`;
  }).join('');
  return {
    w: 300, h: 250,
    art: [
      part('shade', 0, k.shadow(0, 0, 160, 110)),
      part('drop', 0, k.box(0, 0, 0, 160, 110, 9)),
      part('rise', 1, k.box(4, 0, 9, 152, 6, 100, { left: NAVY, right: NAVY_L, top: NAVY_L })),
      part('unfurl', 2, lines),
      part('pop', 2.6, `<text transform="matrix(${C30} 0.5 0 1 ${f1(tx)} ${f1(ty)})" text-anchor="middle" dominant-baseline="central" font-family="var(--display, sans-serif)" font-weight="800" font-size="30" fill="${ORANGE}" stroke="none">&lt;/&gt;</text>`),
    ].join(''),
  };
}

const MINE = { chip, clock, document: documentFig, users, grid, code };
/* Shared with TopicPage's drawn cards (Torii › In-house IT, 2026-09-28). */
export const AE_FIGURES = MINE;
/* The stored icon names, onto the figure that stands for each. */
const FIG_FOR = {
  clock: 'clock', certificate: 'certificate', document: 'document', users: 'users', 'grid-4': 'grid',
  code: 'code', beaker: 'college', trophy: 'medal', layers: 'layers',
};

function figureSvg(name, cls = 'ae-svg') {
  const key = FIG_FOR[name] || name;
  const f = (MINE[key] || FIGURES[key] || FIGURES.layers)();
  return `<svg class="${cls}" viewBox="0 0 ${f.w} ${f.h}" role="img" aria-hidden="true">`
    + `<g stroke="${LINE}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${f.art}</g></svg>`;
}

/* The sixteen modules, each with the line icon that stands for it. */
const MODULE_ICON = [
  [/llm foundation/i, 'brain'], [/generative/i, 'sparkles'], [/ai tools/i, 'tools'], [/prompt/i, 'message'],
  [/github|version/i, 'workflow'], [/vibe/i, 'code'], [/database/i, 'server'], [/api/i, 'link'],
  [/rag/i, 'search'], [/agents/i, 'chip'], [/claude|codex|copilot/i, 'terminal'], [/security/i, 'shield'],
  [/agentic/i, 'route'], [/deploy/i, 'rocket'], [/llm creation/i, 'cube'], [/cloud/i, 'globe'],
];
const moduleIcon = (t) => (MODULE_ICON.find(([re]) => re.test(t)) || [0, 'spark'])[1];

/* A figure like "16,000+" counts up to its number and keeps its punctuation. */
function counter(value) {
  const el = h('span', { class: 'ae-count', text: value });
  const m = String(value).match(/^([^\d]*)([\d,]+)(.*)$/);
  if (!m || matchMedia('(prefers-reduced-motion: reduce)').matches) return el;
  const target = Number(m[2].replace(/,/g, ''));
  const fmt = (n) => `${m[1]}${Math.round(n).toLocaleString('en-IN')}${m[3]}`;
  el.textContent = fmt(0);
  el.start = (delay) => setTimeout(() => {
    if (!el.isConnected) return;
    const t0 = performance.now(), dur = 1800;
    const step = (now) => {
      if (!el.isConnected) return;
      const p = Math.min(1, (now - t0) / dur);
      el.textContent = fmt(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, delay);
  return el;
}

/* A line of type as letters in unbreakable words, each rising out of a blur
   (the Located in Bengaluru entrance). */
function lettered(text, cls, t0 = 0.2) {
  const chars = [...text];
  const step = Math.min(0.055, 1.1 / Math.max(1, chars.length));
  let c = 0;
  return h('span', { class: cls, 'aria-label': text },
    ...text.split(/(\s+)/).filter(Boolean).map((w) => (/^\s+$/.test(w)
      ? (c += w.length, ' ')
      : h('span', { class: 'ae-word' }, ...[...w].map((ch) => h('span', {
        class: 'ae-lt', 'aria-hidden': 'true', text: ch, style: { '--d': `${(t0 + c++ * step).toFixed(3)}s` },
      }))))));
}

/* Staggered entrance on anything: `--t` is its place in the chapter. */
const inn = (el, t) => { el.classList.add('ae-in'); el.style.setProperty('--t', String(t)); return el; };

export function AiEngineer(block) {
  const root = h('div', { class: 'ae-root' });
  const frames = (block.frames || []).filter((f) => f.title || f.items?.length || f.chips?.length);
  const chapters = [{ kind: 'cover' }, ...frames];
  let current = -1;
  let live = null;

  /* ---------- the chapters ---------- */

  function head(f) {
    return [
      f.eyebrow ? h('header', { class: 'ae-ghost' }, ...ghostTitle(f.eyebrow)) : null,
      h('div', { class: 'ae-head' },
        inn(h('h2', { class: 'ae-title', text: f.title || '' }), 0),
        f.subtitle ? inn(h('p', { class: 'ae-sub', text: f.subtitle }), 1) : null),
    ];
  }

  function cover() {
    const lines = (block.titleLines?.length ? block.titleLines : ['AI Ready', 'Engineer']);
    const stats = (block.stats || []).map((s, i) => {
      const n = counter(s.value);
      n.start?.(1300 + i * 150);
      return inn(h('div', { class: 'ae-stat' }, n, h('span', { class: 'ae-stat__label', text: s.label })), 6 + i);
    });
    const cred = block.credential?.name
      ? inn(h('div', { class: 'ae-cred' },
        h('span', { class: 'ae-cred__seal', html: icon('certificate', { size: 26 }).outerHTML }),
        h('span', { class: 'ae-cred__text' },
          block.credential.ring ? h('span', { class: 'ae-cred__ring', text: block.credential.ring }) : null,
          h('span', { class: 'ae-cred__name', text: block.credential.name }))), 8)
      : null;
    const partners = (block.partners || []).map((p, i) => inn(h('div', { class: 'ae-partner' },
      p.logo ? h('img', { src: media(`/uploads/${p.logo}`), alt: p.name, decoding: 'async' })
        : h('span', { class: 'ae-partner__name', text: p.name }),
      p.note && !p.logo ? h('span', { class: 'ae-partner__note', text: p.note }) : null), 9 + i));
    return h('section', { class: 'ae-ch ae-cover' },
      h('div', { class: 'ae-cover__copy' },
        block.logo ? inn(h('img', { class: 'ae-cover__logo', src: media(`/uploads/${block.logo}`), alt: 'AI Ready Engineer', decoding: 'async' }), 0) : null,
        block.eyebrow ? inn(h('p', { class: 'ae-eyebrow', text: block.eyebrow }), 1) : null,
        h('h1', { class: 'ae-cover__title' }, ...lines.map((l, i) => lettered(l, 'ae-cover__line', 0.35 + i * 0.35))),
        h('span', { class: 'ae-rule', 'aria-hidden': 'true' }),
        block.standfirst ? inn(h('p', { class: 'ae-standfirst', text: block.standfirst }), 5) : null,
        stats.length || cred ? h('div', { class: 'ae-stats' }, ...stats, cred) : null,
        partners.length ? h('div', { class: 'ae-partners' }, ...partners) : null),
      h('div', { class: 'ae-cover__art', style: { '--pgc-base': '0.5s' }, html: figureSvg('chip', 'ae-svg ae-svg--hero') }));
  }

  /* The credentials a chapter is about (2026-09-28: the Claude Certified
     Associate and the GitHub badge, "reflected in the modules" and on "Why it
     stands out"). One white panel down the right of the chapter, each badge
     rising in turn and floating a little; hover lifts one. */
  const badgesOf = (f) => (f.badges?.length ? f.badges : (f.badge ? [{ src: f.badge, alt: f.badgeAlt || '' }] : []));
  function certs(f) {
    const list = badgesOf(f);
    if (!list.length) return null;
    return h('aside', { class: 'ae-certs', 'aria-label': 'Certifications' },
      inn(h('p', { class: 'ae-certs__label', text: 'Certifications' }), 2),
      ...list.map((b, i) => h('figure', { class: 'ae-badge', style: { '--i': String(i) } },
        h('img', { src: media(`/uploads/${b.src}`), alt: b.alt, decoding: 'async' }),
        b.alt ? h('figcaption', { text: b.alt }) : null)));
  }
  /* A chapter's body beside its certifications panel, or alone. */
  const withCerts = (f, body) => { const c = certs(f); return c ? h('div', { class: 'ae-withcerts' }, body, c) : body; };

  function cards(f) {
    const items = f.items || [];
    const wide = items.length > 4;
    const hasCerts = badgesOf(f).length > 0;
    return h('section', { class: `ae-ch ae-cards${wide ? ' is-wide' : ' is-tall'}${hasCerts ? ' has-certs' : ''}` }, ...head(f),
      withCerts(f, h('div', { class: 'ae-grid', style: { '--n': String(items.length) } },
        ...items.map((it, i) => h('article', {
          class: 'ae-card', style: { '--pgc-base': `${(0.35 + i * 0.14).toFixed(2)}s`, '--i': String(i) },
        },
        h('div', { class: 'ae-card__art', html: figureSvg(it.icon) }),
        h('div', { class: 'ae-card__text' },
          h('span', { class: 'ae-card__num', text: String(i + 1).padStart(2, '0') }),
          h('h3', { class: 'ae-card__title', text: it.title }),
          it.body ? h('p', { class: 'ae-card__body', text: it.body }) : null))))));
  }

  function modules(f) {
    const hasCerts = badgesOf(f).length > 0;
    return h('section', { class: `ae-ch ae-modules${hasCerts ? ' has-certs' : ''}` }, ...head(f),
      withCerts(f, h('div', { class: 'ae-mods' },
        ...(f.items || []).map((it, i) => h('div', { class: 'ae-mod', style: { '--i': String(i) } },
          h('span', { class: 'ae-mod__icon', html: icon(moduleIcon(it.title), { size: 26 }).outerHTML }),
          h('span', { class: 'ae-mod__num', text: String(i + 1).padStart(2, '0') }),
          h('span', { class: 'ae-mod__title', text: it.title }))))));
  }

  function split(f) {
    return h('section', { class: 'ae-ch ae-split' }, ...head(f),
      h('div', { class: 'ae-split__body' },
        h('ul', { class: 'ae-benefits' },
          ...(f.items || []).map((it, i) => h('li', {
            class: 'ae-benefit', style: { '--pgc-base': `${(0.35 + i * 0.16).toFixed(2)}s`, '--i': String(i) },
          },
          h('span', { class: 'ae-benefit__art', html: figureSvg(it.icon) }),
          h('span', { class: 'ae-benefit__text' },
            h('strong', { class: 'ae-benefit__title', text: it.title }),
            it.body ? h('span', { class: 'ae-benefit__body', text: it.body }) : null)))),
        f.figure ? h('figure', { class: 'ae-cert' },
          h('img', { src: media(`/uploads/${f.figure}`), alt: f.figureAlt || '', decoding: 'async' })) : null));
  }

  function people(f) {
    const [hd, crisp] = head(f);
    const b = badgesOf(f)[0];
    if (b && crisp) {
      crisp.classList.add('has-badge');
      crisp.prepend(h('img', { class: 'ae-head__badge', src: media(`/uploads/${b.src}`), alt: b.alt, decoding: 'async' }));
    }
    return h('section', { class: 'ae-ch ae-people' }, hd, crisp,
      h('div', { class: 'ae-team' },
        ...(f.items || []).map((p, i) => h('article', { class: 'ae-person', style: { '--i': String(i) } },
          h('span', { class: 'ae-person__plate', 'aria-hidden': 'true' }),
          p.photo ? h('img', { class: 'ae-person__photo', src: media(`/uploads/${p.photo}`), alt: p.title, decoding: 'async' }) : null,
          h('span', { class: 'ae-person__name', text: p.title })))));
  }

  function close(f) {
    const stats = (f.stats || []).map((s, i) => {
      const n = counter(s.value);
      n.start?.(1400 + i * 200);
      return inn(h('div', { class: 'ae-stat ae-stat--big' }, n, h('span', { class: 'ae-stat__label', text: s.label })), 4 + i);
    });
    return h('section', { class: 'ae-ch ae-close' },
      f.eyebrow ? inn(h('p', { class: 'ae-eyebrow', text: f.eyebrow }), 0) : null,
      h('h2', { class: 'ae-close__title' }, lettered(f.title || '', 'ae-close__line', 0.3)),
      ...(f.lines || []).map((l, i) => inn(h('p', { class: 'ae-sub', text: l }), 2 + i)),
      stats.length ? h('div', { class: 'ae-close__stats' }, ...stats) : null,
      (f.chips || []).length ? h('ul', { class: 'ae-tools' }, ...f.chips.map((c, i) => h('li', { class: 'ae-tool', style: { '--i': String(i) }, text: c }))) : null,
      (f.contact || []).length ? h('div', { class: 'ae-contact' }, ...f.contact.map((c, i) => inn(h('span', { class: 'ae-contact__item' },
        h('span', { class: 'ae-contact__icon', html: icon(c.icon || 'link', { size: 18 }).outerHTML }), c.label), 8 + i))) : null);
  }

  const BUILD = { cover, cards, modules, split, people, close };

  /* ---------- moving between them ---------- */

  const dots = chapters.map((c, i) => {
    const label = i === 0 ? 'AI Ready Engineer' : (c.eyebrow || c.title || `Chapter ${i}`);
    const b = h('button', { type: 'button', class: 'ae-dot', 'aria-label': label, title: label },
      h('span', { class: 'ae-dot__label', text: label }));
    b.addEventListener('click', () => show(i));
    return b;
  });

  function show(i) {
    if (i === current || i < 0 || i >= chapters.length) return;
    current = i;
    const c = chapters[i];
    const next = (BUILD[c.kind] || cards)(c);
    if (live) {
      const old = live;
      old.classList.add('is-leaving');
      setTimeout(() => old.remove(), 520);
    }
    root.insertBefore(next, rail);
    live = next;
    dots.forEach((d, n) => d.classList.toggle('is-on', n === i));
    count.textContent = `${String(i + 1).padStart(2, '0')} / ${String(chapters.length).padStart(2, '0')}`;
  }

  const count = h('span', { class: 'ae-rail__count' });
  const rail = h('nav', { class: 'ae-rail', 'aria-label': 'Chapters' }, count, ...dots);
  root.append(rail);
  show(0);

  registerStepper((delta) => {
    if (!root.isConnected) return false;
    const n = current + delta;
    if (n < 0 || n >= chapters.length) return false;
    show(n);
    return true;
  });
  return root;
}

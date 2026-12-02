import { h } from '../utils/dom.js';
import { media } from '../utils/media.js';
import { icon } from '../utils/icons.js';
import { ghostTitle } from '../utils/ghostTitle.js';
import { registerStepper } from '../utils/slideSteps.js';

/**
 * AI Partners in the deck's own theme (2026-09-28: "redesign the AI partners
 * also"). One partner at a time, in a spotlight:
 *
 *   - the pale dotted ground, "AI Partners" as the ghost title behind;
 *   - on the left the statement, a line, and an index of the partners, each
 *     row its brand mark, its name and the standing it is held at; the one
 *     showing is a white card with a navy edge and a line that fills as its
 *     time runs;
 *   - on the right one large white card: the lockup the partner issued on a
 *     dotted plate inside drawn construction lines, the brand mark in the
 *     corner; beside it the standing, the name, its line and the points,
 *     each an icon on a navy disc.
 *
 * Plays itself (HOLD a partner), holds while the pointer is on the slide;
 * a row jumps to its partner; → walks the partners, then turns the tab.
 */
const HOLD = 6500;

export function PartnerSpotlight(block) {
  const url = (src) => media(`/uploads/${src}`);
  const partners = (block.partners || []).filter((p) => p.name);
  const root = h('div', { class: 'psl-root', style: { '--psl-hold': `${HOLD}ms` } });
  root.appendChild(h('header', { class: 'psl-head' }, ...ghostTitle(block.title || 'AI Partners')));
  if (!partners.length) return root;

  /* ---------- the words and the index ---------- */
  const rows = partners.map((p, i) => {
    const r = h('button', { type: 'button', class: 'psl-row', style: { '--k': String(i) }, 'aria-label': p.name },
      h('span', { class: 'psl-row__n', text: String(i + 1).padStart(2, '0') }),
      h('span', { class: 'psl-row__mark' }, p.mark ? h('img', { src: url(p.mark), alt: '', decoding: 'async' }) : icon('sparkles', { size: 20 })),
      h('span', { class: 'psl-row__txt' },
        h('strong', { text: p.name }),
        p.standing ? h('span', { text: p.standing }) : null),
      h('span', { class: 'psl-row__go' }, icon('arrow-right', { size: 16, strokeWidth: 2 })),
      h('span', { class: 'psl-row__time' }));
    r.addEventListener('click', () => show(i, true));
    return r;
  });
  root.appendChild(h('div', { class: 'psl-copy' },
    block.logo ? h('span', { class: 'psl-logo' }, h('img', { src: url(block.logo), alt: '', decoding: 'async' })) : null,
    block.kicker ? h('p', { class: 'psl-kicker', text: block.kicker }) : null,
    h('h2', { class: 'psl-heading', text: block.heading || '' }),
    block.lead ? h('p', { class: 'psl-lead', text: block.lead }) : null,
    h('div', { class: 'psl-index' }, ...rows)));

  /* ---------- the spotlight ---------- */
  const stage = h('div', { class: 'psl-stage' });
  root.appendChild(stage);

  function card(p, i) {
    const art = p.logo
      ? h('img', { class: 'psl-lockup', src: url(p.logo), alt: p.logoAlt || p.name, decoding: 'async' })
      : p.mark ? h('img', { class: 'psl-lockup is-mark', src: url(p.mark), alt: p.name, decoding: 'async' }) : null;
    const points = (p.points || []).map((pt, k) => h('li', { class: 'psl-point', style: { '--k': String(k) } },
      h('span', { class: 'psl-point__ic' }, icon(pt.icon || 'check', { size: 20, strokeWidth: 1.8 })),
      h('span', { class: 'psl-point__txt' },
        h('strong', { text: pt.title }),
        pt.text ? h('span', { text: pt.text }) : null)));
    return h('article', { class: 'psl-card' },
      h('div', { class: 'psl-plate' },
        art ? h('span', { class: 'psl-art' }, art, h('span', { class: 'psl-guide' }, h('i'), h('i'), h('i'), h('i'))) : null,
        h('span', { class: 'psl-count', text: `${String(i + 1).padStart(2, '0')} / ${String(partners.length).padStart(2, '0')}` })),
      h('div', { class: 'psl-body' },
        p.mark ? h('img', { class: 'psl-mark', src: url(p.mark), alt: '', decoding: 'async' }) : null,
        p.standing ? h('p', { class: 'psl-standing', text: p.standing }) : null,
        h('h3', { class: 'psl-name', text: p.name }),
        p.tagline ? h('p', { class: 'psl-tagline', text: p.tagline }) : null,
        points.length ? h('ul', { class: `psl-points${points.length > 4 ? ' is-six' : ''}` }, ...points) : null));
  }

  let current = -1;
  let timer = 0;
  let held = false;

  function show(i) {
    i = (i + partners.length) % partners.length;
    if (i === current) return;
    const first = current < 0;
    current = i;
    const next = card(partners[i], i);
    if (!first) next.classList.add('is-turn');
    const old = stage.querySelector('.psl-card:not(.is-leaving)');
    if (old) { old.classList.add('is-leaving'); setTimeout(() => old.remove(), 600); }
    stage.appendChild(next);
    rows.forEach((r, k) => r.classList.toggle('is-on', k === i));
    restartLine();
    schedule();
  }

  /* The open row's time line fills over HOLD; restarted with the timer. */
  function restartLine() {
    const t = rows[current]?.querySelector('.psl-row__time');
    if (!t) return;
    t.style.animation = 'none'; void t.offsetWidth; t.style.animation = '';
  }

  function schedule(ms = HOLD) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (!root.isConnected) return;
      if (held) { schedule(); return; }
      show(current + 1);
    }, ms);
  }

  root.addEventListener('pointerenter', () => { held = true; root.classList.add('is-held'); });
  root.addEventListener('pointerleave', () => { held = false; root.classList.remove('is-held'); restartLine(); schedule(); });

  show(0);

  registerStepper((delta) => {
    if (!root.isConnected) return false;
    const i = current + delta;
    if (i < 0 || i >= partners.length) return false;
    show(i, true);
    return true;
  });

  return root;
}

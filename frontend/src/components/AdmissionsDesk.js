import { h } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { ghostTitle } from '../utils/ghostTitle.js';
import { registerStepper } from '../utils/slideSteps.js';
import { FIGURES } from './BentoPanel.js';
import {
  LINE, F_LEFT, F_RIGHT, F_TOP, NAVY, NAVY_T, NAVY_T2, ORANGE, OR_T, OR_T2, kit, part,
} from '../utils/isoArt.js';

/**
 * Admissions 2027–28 (2026-10-05: "add these after Academic Programmes…
 * the design like the NCET profile… dummy data for now… all the sections in
 * one tab… if I click on any section it needs to expand and show the full
 * details").
 *
 * The page is the Profile of NCET bento in the same vocabulary — the faint
 * ghost name behind, white cards on the pale ground, each fact carried by a
 * figure drawn in the isometric kit and assembled as its card arrives — with
 * one difference: every card is a door. A press grows the card into a sheet
 * over the grid (a FLIP from the card's own rectangle) that carries the full
 * detail: tables, scholarship cards, steps, contacts. Pills on the sheet move
 * between sections; Back, Escape or the veil return to the grid.
 *
 *   → opens the first section, then walks the sections, then turns the tab;
 *   ← walks back, closes the sheet from the first, then leaves the tab.
 *
 * The figures in the block are SAMPLE data until the college's own arrive;
 * `note` is shown as a badge on the page and on every sheet so nobody can
 * present them as real by mistake.
 */

const f1 = (v) => v.toFixed(1);

/* ---------- two figures of its own ---------- */

/* Fees: three stacks of coins on a plate, the tallest orange. */
function coins() {
  const k = kit(118, 118);
  const stack = (x, y, n, top, side) => Array.from({ length: n }, (_, i) => {
    const [cx, cy] = k.P(x, y, i * 11);
    const rx = 24 * 1.2247, ry = 24 * 0.7071;
    return `<path d="M${f1(cx - rx)},${f1(cy)} A${f1(rx)} ${f1(ry)} 0 0 0 ${f1(cx + rx)},${f1(cy)} L${f1(cx + rx)},${f1(cy - 9)} A${f1(rx)} ${f1(ry)} 0 0 1 ${f1(cx - rx)},${f1(cy - 9)} Z" fill="${side}"/>`
      + `<ellipse cx="${f1(cx)}" cy="${f1(cy - 9)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${top}"/>`;
  }).join('');
  const [rx0, ry0] = k.P(78, 22, 11 * 6 + 2);
  return {
    w: 300, h: 250,
    art: [
      part('shade', 0, k.shadow(-10, -10, 150, 90)),
      part('drop', 0, k.box(-10, -10, 0, 150, 90, 8)),
      part('rise', 1, stack(18, 22, 3, F_TOP, F_RIGHT)),
      part('rise', 2, stack(78, 22, 6, OR_T, OR_T2)),
      part('rise', 3, stack(48, 62, 4, NAVY_T, NAVY_T2)),
      part('pop', 4, `<text x="${f1(rx0)}" y="${f1(ry0 - 2)}" text-anchor="middle" font-family="var(--display, 'Open Sans', sans-serif)" font-weight="800" font-size="22" fill="${ORANGE}" stroke="none">&#8377;</text>`),
    ].join(''),
  };
}

/* Contact: an envelope standing on its edge, the flap open, a card rising. */
function envelope() {
  const k = kit(150, 150);
  const W = 120, D = 10, H = 76;
  const [ax, ay] = k.P(-W / 2, 0, H);
  const [bx, by] = k.P(W / 2, 0, H);
  const [mx, my] = k.P(0, 0, H + 34);
  return {
    w: 300, h: 240,
    art: [
      part('shade', 0, k.shadow(-W / 2, -6, W, 28)),
      part('rise', 1, k.box(-W / 2 + 12, -2, 22, W - 24, 4, H + 10, { left: F_LEFT, top: F_TOP })
        + k.plate(-W / 2 + 22, -2.5, 66, 50, 0, NAVY_T)),
      part('drop', 0, k.box(-W / 2, 0, 0, W, D, H, { left: '#FFFFFF', right: F_RIGHT, top: F_TOP })),
      part('pop', 2, `<polygon points="${f1(ax)},${f1(ay)} ${f1(bx)},${f1(by)} ${f1(mx)},${f1(my)}" fill="${OR_T}" stroke="${ORANGE}"/>`),
      part('pop', 3, `<circle cx="${f1(k.P(W / 2 - 10, 0, H - 8)[0])}" cy="${f1(k.P(W / 2 - 10, 0, H - 8)[1])}" r="9" fill="${ORANGE}" stroke="${ORANGE}"/>`),
    ].join(''),
  };
}

const ALL = { ...FIGURES, coins, envelope };
function figure(name) {
  const f = (ALL[name] || FIGURES.layers)();
  return `<svg class="bn-svg" viewBox="0 0 ${f.w} ${f.h}" role="img" aria-hidden="true">`
    + `<g stroke="${LINE}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${f.art}</g></svg>`;
}

/* `**bold**` is navy, as on the bento pages. */
function rich(text) {
  const out = [];
  String(text || '').split(/(\*\*[^*]+\*\*)/).forEach((bit) => {
    if (!bit) return;
    if (bit.startsWith('**') && bit.endsWith('**')) out.push(h('strong', { text: bit.slice(2, -2) }));
    else out.push(document.createTextNode(bit));
  });
  return out;
}

export function AdmissionsDesk(block) {
  const sections = (block.sections || []).filter((s) => s.title);
  const root = h('div', { class: 'ad-root' });
  if (!sections.length) return root;

  root.appendChild(h('header', { class: 'ad-head' }, ...ghostTitle(block.title || 'Admissions')));
  if (block.note) {
    root.appendChild(h('p', { class: 'ad-note' }, icon('pencil-test', { size: 15 }), h('span', { text: block.note })));
  }

  /* ---------- the grid of doors ---------- */
  const grid = h('div', { class: 'ad-grid' });
  const cards = sections.map((s, i) => {
    const span = s.span || 'one';
    const line = (t, el) => { el.classList.add('bn-in'); el.style.setProperty('--t', String(t)); return el; };
    const text = h('div', { class: 'bn-text' },
      s.kicker ? line(0, h('p', { class: 'ad-kicker', text: s.kicker })) : null,
      line(0, h('h3', { class: 'bn-cell-title', text: s.title })),
      s.line ? line(1, h('p', { class: 'bn-cell-body' }, ...rich(s.line))) : null);
    const more = line(3, h('span', { class: 'ad-more' }, h('span', { text: 'View details' }), icon('arrow-right', { size: 16 })));

    let stage;
    if (span === 'tall' && s.code) {
      /* The KCET code, set as large as the card allows, inside the
         construction lines the deck draws round a chosen figure. */
      stage = h('div', { class: 'ad-code' },
        h('span', { class: 'ad-code__h ad-code__h--tl' }), h('span', { class: 'ad-code__h ad-code__h--tr' }),
        h('span', { class: 'ad-code__h ad-code__h--bl' }), h('span', { class: 'ad-code__h ad-code__h--br' }),
        h('span', { class: 'ad-code__label', text: s.codeLabel || 'College code' }),
        h('span', { class: 'ad-code__value', text: s.code }));
    } else if (span === 'strip') {
      stage = h('div', { class: 'ad-strip__facts' },
        ...(s.detail?.contacts || []).slice(0, 3).map((c, j) => line(2 + j, h('span', { class: 'ad-fact' },
          h('span', { class: 'ad-fact__ic' }, icon(c.icon || 'dot', { size: 16 })),
          h('span', { text: c.value })))));
    } else {
      const art = h('div', { class: 'bn-art', html: figure(s.figure) });
      const chips = (s.chips || []).filter(Boolean);
      if (chips.length && span === 'wide') {
        const half = Math.ceil(chips.length / 2);
        const col = (list, side, from) => h('ul', { class: `bn-chips bn-chips--${side}` },
          ...list.map((t, j) => line(2 + from + j, h('li', { class: 'bn-chip', text: t }))));
        stage = h('div', { class: 'bn-stage' }, col(chips.slice(0, half), 'left', 0), art, col(chips.slice(half), 'right', half));
      } else stage = art;
    }

    const card = h('button', {
      type: 'button',
      class: `bn-cell bn-cell--${span} ad-card ad-card--${span}`,
      'aria-label': `${s.title}: view details`,
      'data-accent': s.accent || 'navy',
      style: { '--pgc-base': `${(0.25 + i * 0.2).toFixed(2)}s`, '--i': String(i) },
    }, text, stage, more);
    card.addEventListener('click', () => open(i, card));
    grid.appendChild(card);
    return card;
  });
  root.appendChild(grid);

  /* ---------- the sheet ---------- */
  const veil = h('div', { class: 'ad-veil' });
  const pills = sections.map((s, i) => {
    const p = h('button', { type: 'button', class: 'ad-pill' }, s.icon ? icon(s.icon, { size: 16 }) : null, h('span', { text: s.short || s.title }));
    p.addEventListener('click', () => open(i));
    return p;
  });
  const back = h('button', { type: 'button', class: 'ad-back', 'aria-label': 'Back to all sections' },
    icon('chevron-left', { size: 18 }), h('span', { text: 'All sections' }));
  const body = h('div', { class: 'ad-body' });
  const sheet = h('section', { class: 'ad-sheet', 'aria-hidden': 'true' },
    h('div', { class: 'ad-sheet__bar' }, back, h('div', { class: 'ad-pills' }, ...pills),
      block.note ? h('span', { class: 'ad-sheet__note', text: 'Sample data' }) : null),
    body);
  root.append(veil, sheet);

  let current = -1;

  function table(t) {
    const cols = t.columns || [];
    /* The columns that carry the answer (intake, fees) are set large. */
    const big = new Set(t.strong || []);
    const tpl = `minmax(0, 1.5fr) repeat(${Math.max(1, cols.length - 1)}, minmax(0, 1fr))`;
    return h('div', { class: 'ad-table', style: { '--tpl': tpl } },
      h('div', { class: 'ad-tr ad-tr--head' }, ...cols.map((c, k) => h('span', { class: `ad-td${big.has(k) ? ' ad-td--big' : ''}`, text: c }))),
      ...(t.rows || []).map((r, j) => h('div', { class: 'ad-tr ad-rise', style: { '--t': String(j + 2) } },
        ...cols.map((_, k) => (k === 0
          ? h('span', { class: 'ad-td ad-td--lead' },
            t.icons?.[j] ? h('span', { class: 'ad-td__ic' }, icon(t.icons[j], { size: 17 })) : null,
            h('span', { text: r[k] ?? '' }))
          : h('span', { class: `ad-td${big.has(k) ? ' ad-td--big' : ''}`, text: r[k] ?? '' }))))));
  }

  function detail(s) {
    const d = s.detail || {};
    const steps = d.steps || [];
    const left = h('div', { class: 'ad-detail__left' },
      s.kicker ? h('p', { class: 'ad-kicker ad-rise', style: { '--t': '0' }, text: s.kicker }) : null,
      h('h2', { class: 'ad-detail__title ad-rise', style: { '--t': '0' }, text: s.title }),
      d.lead ? h('p', { class: 'ad-detail__lead ad-rise', style: { '--t': '1' } }, ...rich(d.lead)) : null,
      d.deadline ? h('p', { class: 'ad-deadline ad-rise', style: { '--t': '2' } },
        icon('calendar', { size: 18 }), h('span', { text: d.deadline })) : null,
      (d.notes || []).length ? h('ul', { class: 'ad-notes' },
        ...d.notes.map((n, j) => {
          const note = typeof n === 'string' ? { text: n } : n;
          return h('li', { class: `ad-rise${note.icon ? ' has-ic' : ''}`, style: { '--t': String(3 + j) } },
            note.icon ? h('span', { class: 'ad-note__ic' }, icon(note.icon, { size: 16 })) : null,
            h('span', {}, ...rich(note.text)));
        })) : null,
      /* The section's own drawing fills the foot of the column. */
      !s.code && s.figure ? h('div', { class: 'ad-detail__art ad-rise', style: { '--t': '4' }, html: figure(s.figure) }) : null);

    const right = h('div', { class: 'ad-detail__right' });
    /* A section whose answer is a code shows the code as the hero of the
       sheet, as large as the column allows. */
    if (s.code) {
      right.appendChild(h('div', { class: 'ad-code ad-code--hero ad-rise', style: { '--t': '1' } },
        h('span', { class: 'ad-code__h ad-code__h--tl' }), h('span', { class: 'ad-code__h ad-code__h--tr' }),
        h('span', { class: 'ad-code__h ad-code__h--bl' }), h('span', { class: 'ad-code__h ad-code__h--br' }),
        h('span', { class: 'ad-code__label', text: s.codeLabel || 'College code' }),
        h('span', { class: 'ad-code__value', text: s.code }),
        s.line ? h('span', { class: 'ad-code__line' }, ...rich(s.line)) : null));
    }
    if ((d.contacts || []).length) {
      right.appendChild(h('div', { class: 'ad-contacts' },
        ...d.contacts.map((c, j) => h('div', { class: 'ad-contact ad-rise', style: { '--t': String(j + 2) } },
          h('span', { class: 'ad-mini__ic' }, icon(c.icon || 'dot', { size: 20 })),
          h('span', { class: 'ad-contact__label', text: c.label }),
          h('span', { class: 'ad-contact__value', text: c.value })))));
    }
    if (d.table?.rows?.length) right.appendChild(table(d.table));
    if ((d.cards || []).length) {
      if (d.cardsTitle) right.appendChild(h('p', { class: 'ad-steps__title ad-cards__title ad-rise', style: { '--t': '3' }, text: d.cardsTitle }));
      right.appendChild(h('div', { class: `ad-cards${s.code ? ' ad-cards--compact' : ''}`, style: { '--n': String(d.cards.length === 4 ? 4 : Math.min(3, d.cards.length)) } },
        ...d.cards.map((c, j) => h('div', { class: 'ad-mini ad-rise', style: { '--t': String(j + 2) } },
          h('span', { class: 'ad-mini__ic' }, icon(c.icon || 'star', { size: 20 })),
          h('p', { class: 'ad-mini__title', text: c.title }),
          c.value ? h('p', { class: 'ad-mini__value', text: c.value }) : null,
          c.text ? h('p', { class: 'ad-mini__text' }, ...rich(c.text)) : null))));
    }
    if (steps.length) {
      right.appendChild(h('div', { class: 'ad-steps', style: { '--n': String(steps.length) } },
        h('p', { class: 'ad-steps__title ad-rise', style: { '--t': '4' }, text: d.stepsTitle || 'How it works' }),
        h('ol', { class: 'ad-steps__row' },
          ...steps.map((st, j) => h('li', { class: 'ad-step ad-rise', style: { '--t': String(5 + j) } },
            h('span', { class: 'ad-step__n', text: String(j + 1) }),
            h('span', { class: 'ad-step__title', text: st.title }),
            st.text ? h('span', { class: 'ad-step__text', text: st.text }) : null)))));
    }
    return h('div', { class: 'ad-detail' }, left, right);
  }

  /* Screen rectangles are in FitSlide's scaled pixels; the transform is in the
     slide's own. */
  const scale = () => (root.getBoundingClientRect().width / root.offsetWidth) || 1;

  function paint(i) {
    current = i;
    pills.forEach((p, j) => p.classList.toggle('is-on', j === i));
    body.replaceChildren(detail(sections[i]));
  }

  function open(i, from) {
    if (i < 0 || i >= sections.length) return;
    if (root.classList.contains('is-open')) {
      /* Already open: the content crossfades to the other section. */
      body.classList.add('is-swap');
      setTimeout(() => { if (!root.isConnected) return; paint(i); body.classList.remove('is-swap'); }, 160);
      return;
    }
    paint(i);
    const card = from || cards[i];
    sheet.setAttribute('aria-hidden', 'false');
    sheet.style.transition = 'none';
    root.classList.add('is-open', 'is-growing');
    const s = scale();
    const a = card.getBoundingClientRect(), b = sheet.getBoundingClientRect();
    const sx = a.width / b.width, sy = a.height / b.height;
    sheet.style.transform = `translate(${(a.left - b.left) / s}px, ${(a.top - b.top) / s}px) scale(${sx}, ${sy})`;
    card.classList.add('is-source');
    void sheet.offsetWidth;
    sheet.style.transition = '';
    requestAnimationFrame(() => {
      sheet.style.transform = 'none';
      setTimeout(() => { if (root.isConnected) root.classList.remove('is-growing'); }, 380);
    });
  }

  function close() {
    if (!root.classList.contains('is-open')) return;
    const card = cards[current];
    root.classList.add('is-growing');
    const s = scale();
    sheet.style.transform = 'none';
    const a = card.getBoundingClientRect(), b = sheet.getBoundingClientRect();
    setTimeout(() => {
      if (!root.isConnected) return;
      sheet.style.transform = `translate(${(a.left - b.left) / s}px, ${(a.top - b.top) / s}px) scale(${a.width / b.width}, ${a.height / b.height})`;
      root.classList.remove('is-open');
      setTimeout(() => {
        if (!root.isConnected) return;
        root.classList.remove('is-growing');
        sheet.setAttribute('aria-hidden', 'true');
        cards.forEach((c) => c.classList.remove('is-source'));
      }, 560);
    }, 120);
  }

  back.addEventListener('click', close);
  veil.addEventListener('click', close);

  /* Escape closes the sheet and nothing else: capture phase, stopped, so the
     deck stays presenting. Unbinds itself with the slide. */
  const onKey = (e) => {
    if (!root.isConnected) { document.removeEventListener('keydown', onKey, true); return; }
    if (e.key !== 'Escape' || !root.classList.contains('is-open') || document.querySelector('.lightbox')) return;
    e.preventDefault();
    e.stopPropagation();
    close();
  };
  document.addEventListener('keydown', onKey, true);

  /* → opens the first section, then walks them, then turns the tab; ←
     walks back and closes the sheet from the first. */
  registerStepper((delta) => {
    if (!root.isConnected) return false;
    const isOpen = root.classList.contains('is-open');
    if (delta > 0) {
      if (!isOpen) { open(0); return true; }
      if (current + 1 < sections.length) { open(current + 1); return true; }
      return false;
    }
    if (!isOpen) return false;
    if (current > 0) { open(current - 1); return true; }
    close();
    return true;
  });

  return root;
}

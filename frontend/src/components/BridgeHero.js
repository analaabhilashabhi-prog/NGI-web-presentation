import { h } from '../utils/dom.js';
import { media } from '../utils/media.js';
import { icon } from '../utils/icons.js';
import { ghostTitle } from '../utils/ghostTitle.js';
import { registerStepper } from '../utils/slideSteps.js';
import { figureMarkup } from '../utils/toriiFigures.js';
import { FIGURES } from './BentoPanel.js';
import { AE_FIGURES } from './AiEngineer.js';

/**
 * Bridging the gap as a journey of three cards (2026-09-29: "I don't want
 * this kind of bridge and pillars… change the entire theme… very premium,
 * but our theme should be there… your decision").
 *
 *   - the pale dotted ground, "Torii Minds" as the ghost title behind;
 *   - the statement centred under it;
 *   - three cards in a row: 01 Academics, 02 Torii Minds, 03 Industry. The
 *     outer two are white, each with its drawn figure, number, name and one
 *     line; Torii's, in the middle, stands taller in navy with its mark on a
 *     white tile and a warm glow behind: the step that joins the other two;
 *   - between the cards, a thin connector with an arrow, a light travelling
 *     along it and one small label.
 *
 * Entrance: the words, the cards rising in turn, the connectors drawing
 * across, the labels; then only the lights travel. Hover lifts a card and
 * dims the rest; → highlights the cards one at a time, then turns the tab.
 */
export function BridgeHero(block) {
  const sides = [block.left || {}, block.middle || {}, block.right || {}];
  const links = (block.planks || []).slice(0, 2);
  const root = h('div', { class: 'jr-root' });
  root.appendChild(h('header', { class: 'jr-ghost' }, ...ghostTitle(block.title || '')));

  root.appendChild(h('div', { class: 'jr-copy' },
    block.kicker ? h('p', { class: 'jr-kicker', text: block.kicker }) : null,
    h('h2', { class: 'jr-heading', text: block.heading || '' }),
    block.lead ? h('p', { class: 'jr-lead', text: block.lead }) : null));

  const fig = (make, cls) => h('span', { class: `jr-fig ${cls}`, html: make ? figureMarkup(make(), 'jr-fig__svg') : '' });
  const DEF = ['Academics', 'Torii Minds', 'Industry'];
  const cards = sides.map((s, i) => {
    const hero = i === 1;
    const art = hero
      ? h('span', { class: 'jr-markwrap' }, h('span', { class: 'jr-mark__glow', 'aria-hidden': 'true' }),
        h('span', { class: 'jr-mark' }, block.logo ? h('img', { src: media(`/uploads/${block.logo}`), alt: '' }) : null))
      : fig(i === 0 ? FIGURES.college : AE_FIGURES.code, i === 0 ? 'is-a' : 'is-c');
    return h('article', { class: `jr-card${hero ? ' is-hero' : ''}`, style: { '--k': String(i), '--pgc-base': `${(0.9 + i * 0.25).toFixed(2)}s` } },
      h('span', { class: 'jr-card__n', text: `0${i + 1}` }),
      h('div', { class: 'jr-card__art' }, art),
      h('h3', { class: 'jr-card__title', text: s.title || DEF[i] }),
      s.kicker ? h('p', { class: 'jr-card__line', text: s.kicker }) : null,
      s.logo ? h('span', { class: 'jr-card__logo' }, h('img', { src: media(`/uploads/${s.logo}`), alt: '' })) : null);
  });

  const link = (l, k) => h('div', { class: 'jr-link', style: { '--k': String(k) } },
    l ? h('span', { class: 'jr-link__label' }, h('span', { class: 'jr-link__ic' }, icon(l.icon || 'sparkles', { size: 15, strokeWidth: 2 })), h('span', { text: l.title })) : null,
    h('span', { class: 'jr-link__track' }, h('span', { class: 'jr-link__light' })),
    h('span', { class: 'jr-link__arrow', 'aria-hidden': 'true' }));

  root.appendChild(h('div', { class: 'jr-row' }, cards[0], link(links[0], 0), cards[1], link(links[1], 1), cards[2]));

  let lit = -1;
  const light = (i) => { lit = i; cards.forEach((c, k) => c.classList.toggle('is-lit', k === i)); root.classList.toggle('is-stepping', i >= 0); };
  cards.forEach((c, k) => c.addEventListener('click', () => light(lit === k ? -1 : k)));
  registerStepper((delta) => {
    if (!root.isConnected) return false;
    const i = lit + delta;
    if (i < -1 || i >= cards.length) return false;
    light(i);
    return true;
  });
  return root;
}

import { h } from '../utils/dom.js';
import { media } from '../utils/media.js';
import { ghostTitle } from '../utils/ghostTitle.js';
import { TORII_FIGURES, figureMarkup } from '../utils/toriiFigures.js';
import { FIGURES } from './BentoPanel.js';
import { AE_FIGURES } from './AiEngineer.js';

/**
 * Everything on one page (2026-09-29, Torii at a Glance). Second cut, same
 * day: "I want the icons not used in the nav bar… the icons that we are
 * using inside [each tab]… displayed in large scale… I don't want any
 * description, just the icon and the title".
 *
 *   - the pale dotted ground, the page's name as the ghost title behind;
 *   - a grid of white cards, one per tab: the tab's own mark from inside the
 *     page (`logos`, up to four set as a cluster) or its drawn figure
 *     (`figure`, the shared isometric kit), large on a dotted plate with an
 *     orange light breathing behind it, and the tab's name under it. A press
 *     opens that tab (`key`, in the organization the deck is showing).
 *
 * Hover lifts a card, lifts its art, draws an orange line along its foot and
 * dims the rest. The cards arrive in reading order; a figure assembles.
 */
export function IconHub(block) {
  const items = (block.items || []).filter((it) => it.title);
  const org = (location.hash.match(/#\/o\/([^/]+)/) || [])[1] || 'technical-hub';
  const root = h('div', { class: 'ih-root', style: { '--ih-cols': String(block.cols || 6) } });
  root.appendChild(h('header', { class: 'ih-ghost' }, ...ghostTitle(block.title || '')));

  const grid = h('div', { class: 'ih-grid' });
  items.forEach((it, i) => {
    const logos = it.logos || [];
    const make = it.figure && (TORII_FIGURES[it.figure] || AE_FIGURES[it.figure] || FIGURES[it.figure]);
    const art = logos.length
      ? h('span', { class: `ih-art ih-art--logo${logos.length > 1 ? ' is-many' : ''}` },
        ...logos.map((src) => h('img', { src: media(`/uploads/${src}`), alt: '', decoding: 'async' })))
      : h('span', { class: 'ih-art ih-art--fig', html: make ? figureMarkup(make(), 'ih-fig') : '' });
    const card = h('button', {
      type: 'button', class: 'ih-card', 'aria-label': `Open ${it.title}`,
      style: { '--k': String(i), '--pgc-base': `${(0.6 + i * 0.05).toFixed(2)}s` },
    },
    h('span', { class: 'ih-plate' }, h('span', { class: 'ih-halo', 'aria-hidden': 'true' }), art),
    h('span', { class: 'ih-card__title', text: it.title }));
    if (it.key) card.addEventListener('click', () => { window.location.hash = `#/o/${org}/${it.key}`; });
    grid.appendChild(card);
  });
  root.appendChild(grid);
  return root;
}

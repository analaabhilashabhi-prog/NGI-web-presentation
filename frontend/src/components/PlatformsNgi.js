import { h } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { media } from '../utils/media.js';
import { ghostTitle } from '../utils/ghostTitle.js';
import { registerStepper } from '../utils/slideSteps.js';
import { toastSuccess, toastError } from './Toast.js';

/**
 * Platforms in the deck's own theme (2026-09-28: "only those projects… I don't
 * want the colour thing [of the HR Conclave showcase]… redesign that using our
 * theme"). The five products the tab always carried, drawn the way the rest of
 * the NGI deck is drawn:
 *
 *   - the pale dotted ground, the row's title as the ghost name behind it;
 *   - the products as white cards down the left, numbered, each with its own
 *     logo; the chosen one takes a navy edge and lifts, hover lifts the rest;
 *   - on the right one browser window in navy, playing the product's own screen
 *     recording, whole (contain), crossfading as the product changes;
 *   - under it the product's name and line, its Portal / Admin views where it
 *     has two, "Open website" to put the live site in the window (laid out at
 *     a laptop's 1280 and scaled into it), and the demo logins as roles with
 *     copy buttons: a password on a three-metre screen is a password given
 *     away, so the values go to the clipboard and never onto the slide.
 *
 * → walks the products, then turns the tab; ← walks back.
 */

const SITE_W = 1280;
const hostOf = (url) => String(url || '').replace(/^https?:\/\//, '').replace(/\/$/, '');

async function copy(value, label) {
  try {
    if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(value);
    else {
      const scratch = h('textarea', { style: { position: 'fixed', opacity: '0' } }, value);
      document.body.appendChild(scratch);
      scratch.select();
      document.execCommand('copy');
      scratch.remove();
    }
    toastSuccess(`${label} copied`);
  } catch {
    toastError(`Could not copy the ${label.toLowerCase()}`);
  }
}

export function PlatformsNgi(block) {
  const items = (block.items || []).filter((p) => p.name);
  const root = h('div', { class: 'pn-root' });
  if (!items.length) return root;

  let cur = -1;
  let view = 0;
  let live = false;

  /* ---------- the list ---------- */
  const cards = items.map((p, i) => {
    const b = h('button', { type: 'button', class: 'pn-item', style: { '--i': String(i) }, 'aria-label': p.name },
      h('span', { class: 'pn-item__num', text: String(i + 1).padStart(2, '0') }),
      h('span', { class: 'pn-item__plate' },
        p.logo ? h('img', { class: 'pn-item__logo', src: media(`/uploads/${p.logo}`), alt: '', decoding: 'async' })
          : icon(p.icon || 'grid-4', { size: 28 })),
      h('span', { class: 'pn-item__text' },
        h('span', { class: 'pn-item__name', text: p.name }),
        p.blurb ? h('span', { class: 'pn-item__blurb', text: p.blurb }) : null),
      h('span', { class: 'pn-item__go' }, icon('arrow-right', { size: 18 })));
    b.addEventListener('click', () => select(i));
    return b;
  });

  /* ---------- the window ---------- */
  const address = h('span', { class: 'pn-win__url' });
  const screen = h('div', { class: 'pn-win__screen' });
  const win = h('div', { class: 'pn-win' },
    h('div', { class: 'pn-win__bar' },
      h('span', { class: 'pn-win__dots', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')),
      h('span', { class: 'pn-win__addr' }, icon('lock', { size: 13 }), address)),
    screen);
  const info = h('div', { class: 'pn-info' });

  root.append(
    h('header', { class: 'pn-ghost' }, ...ghostTitle(block.title || 'Platforms to Learn On')),
    h('div', { class: 'pn-body' },
      h('nav', { class: 'pn-list', 'aria-label': 'Platforms' }, ...cards),
      h('div', { class: 'pn-stage' }, win, info)));

  const facesOf = (p) => (p.views?.length ? p.views : [{ label: '', shot: p.shot, url: p.url, logins: p.logins || [] }]);

  /* The recording for the current face, crossfading over the one before. */
  function paintScreen() {
    const p = items[cur];
    const face = facesOf(p)[view] || facesOf(p)[0];
    address.textContent = hostOf(face.url || p.url) || p.name;
    let next;
    if (live && (face.url || p.url)) {
      const frame = h('iframe', { class: 'pn-site', src: face.url || p.url, title: p.name, loading: 'eager', referrerpolicy: 'strict-origin-when-cross-origin' });
      next = h('div', { class: 'pn-layer is-site' }, frame);
      requestAnimationFrame(() => {
        const w = screen.clientWidth, hh = screen.clientHeight;
        if (!w || !hh) return;
        frame.style.width = `${SITE_W}px`;
        frame.style.height = `${Math.round((SITE_W * hh) / w)}px`;
        frame.style.transform = `scale(${w / SITE_W})`;
      });
    } else if (face.shot) {
      const v = h('video', { class: 'pn-rec', src: media(`/uploads/platforms/${face.shot}.mp4`), muted: true, autoplay: true, loop: true, playsinline: true, preload: 'auto' });
      v.muted = true;
      next = h('div', { class: 'pn-layer' }, v);
      v.play?.().catch(() => {});
    } else {
      next = h('div', { class: 'pn-layer is-empty' },
        p.logo ? h('img', { src: media(`/uploads/${p.logo}`), alt: '' }) : h('span', { text: p.name }));
    }
    const old = [...screen.children];
    screen.appendChild(next);
    requestAnimationFrame(() => requestAnimationFrame(() => next.classList.add('is-on')));
    setTimeout(() => old.forEach((o) => { o.querySelector('video')?.pause(); o.remove(); }), 650);
  }

  /* The words under the window, rebuilt so their entrance plays again. */
  function paintInfo() {
    const p = items[cur];
    const faces = facesOf(p);
    const face = faces[view] || faces[0];
    const url = face.url || p.url;
    const pills = faces.length > 1 ? h('div', { class: 'pn-views', role: 'tablist' },
      ...faces.map((f, n) => {
        const b = h('button', { type: 'button', class: `pn-view${n === view ? ' is-on' : ''}`, text: f.label || `View ${n + 1}` });
        b.addEventListener('click', () => { if (n !== view) { view = n; paintScreen(); paintInfo(); } });
        return b;
      })) : null;
    const open = url ? h('button', { type: 'button', class: `pn-open${live ? ' is-live' : ''}` },
      icon(live ? 'play' : 'globe', { size: 17 }), h('span', { text: live ? 'Show recording' : 'Open website' })) : null;
    open?.addEventListener('click', () => { live = !live; paintScreen(); paintInfo(); });
    const logins = (face.logins || []).filter((l) => l.user);
    info.replaceChildren(
      h('div', { class: 'pn-info__head' },
        h('div', { class: 'pn-info__words' },
          h('p', { class: 'pn-info__kicker', text: `${String(cur + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}` }),
          h('h3', { class: 'pn-info__name', text: p.name }),
          p.blurb ? h('p', { class: 'pn-info__blurb', text: p.blurb }) : null),
        h('div', { class: 'pn-info__actions' }, pills, open)),
      logins.length ? h('div', { class: 'pn-logins' },
        h('span', { class: 'pn-logins__label', text: 'Demo logins' }),
        ...logins.map((l, n) => h('span', { class: 'pn-login', style: { '--n': String(n) } },
          h('span', { class: 'pn-login__role', text: l.role || 'Login' }),
          h('button', { type: 'button', class: 'pn-login__copy', title: 'Copy username', 'aria-label': `Copy ${l.role} username`, onclick: () => copy(l.user, 'Username') }, icon('user', { size: 15 })),
          h('button', { type: 'button', class: 'pn-login__copy', title: 'Copy password', 'aria-label': `Copy ${l.role} password`, onclick: () => copy(l.pass, 'Password') }, icon('lock', { size: 15 }))))) : null);
  }

  function select(i) {
    if (i === cur || i < 0 || i >= items.length) return;
    cur = i;
    view = 0;
    live = false;
    cards.forEach((c, n) => c.classList.toggle('is-on', n === i));
    paintScreen();
    paintInfo();
  }

  select(0);

  registerStepper((delta) => {
    if (!root.isConnected) return false;
    const n = cur + delta;
    if (n < 0 || n >= items.length) return false;
    select(n);
    return true;
  });
  return root;
}

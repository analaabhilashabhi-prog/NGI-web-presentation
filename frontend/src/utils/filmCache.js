/**
 * Every film in the deck, downloaded whole before the deck opens
 * (2026-09-30: "I want every video to be loaded before the website is coming…
 * every video should play instantly if I click on it").
 *
 * A <video> pointed at a server URL starts cold: it asks for the first bytes,
 * parses the header, buffers, and only then shows a frame — and a jump to a
 * start offset (`#t=40`) or a trailer cut asks the server again. On a laptop
 * that reads as the film arriving late, a stutter on every change of film.
 *
 * So the deck waits behind a loading screen while each film is fetched into a
 * Blob, and `filmSrc` hands every video the Blob's object URL instead. The
 * bytes are then in the browser already: a film shows its first frame at once
 * and a seek has nothing to wait for. `h('video', { src })` in utils/dom.js
 * calls `filmSrc`, so every component that builds a video through `h` gets
 * this without knowing it.
 *
 * Chrome keeps large Blobs on disk in its own profile rather than all in RAM,
 * which is what makes holding the whole set safe. The download repeats on each
 * full page load (a Blob does not outlive its page); from the local server
 * that is a few seconds.
 */
import { h } from './dom.js';
import { media } from './media.js';
import { authed } from './tabSession.js';

const CONCURRENCY = 2;
/** '/uploads/…' (no fragment) -> object URL */
const ready = new Map();
let gate = null;

const keyOf = (src) => {
  let s = String(src || '').split('#')[0].split('?')[0];
  const i = s.indexOf('/uploads/');
  return i >= 0 ? s.slice(i) : s;
};

/** The in-memory URL for a film when it has been downloaded, else `src` as it was.
    A `#t=` fragment is carried across, so a film still opens at its offset. */
export function filmSrc(src) {
  if (typeof src !== 'string' || !src || src.startsWith('blob:')) return src;
  const hit = ready.get(keyOf(src));
  if (!hit) return src;
  const frag = src.includes('#') ? src.slice(src.indexOf('#')) : '';
  return hit + frag;
}

async function fetchOne(url, onBytes) {
  const res = await fetch(media(url), { credentials: 'same-origin' });
  if (!res.ok) throw new Error(String(res.status));
  const type = res.headers.get('content-type') || 'video/mp4';
  if (!res.body || typeof TransformStream !== 'function') {
    const blob = await res.blob();
    onBytes(blob.size);
    return URL.createObjectURL(blob);
  }
  /* Counted on the way through, and the Blob built by the browser, not from
     an array of chunks held in script: a 250MB film would otherwise sit in the
     JS heap twice over. */
  const counted = res.body.pipeThrough(new TransformStream({
    transform(chunk, ctl) { onBytes(chunk.byteLength); ctl.enqueue(chunk); },
  }));
  const blob = await new Response(counted, { headers: { 'content-type': type } }).blob();
  return URL.createObjectURL(blob);
}

function overlay() {
  const bar = h('span', { class: 'fl-bar__fill' });
  const count = h('span', { class: 'fl-count', text: '' });
  const skip = h('button', { class: 'fl-skip', type: 'button', text: 'Start now' });
  const el = h('div', { class: 'fl-root', role: 'status', 'aria-live': 'polite' },
    h('div', { class: 'fl-card' },
      h('p', { class: 'fl-kicker', text: 'NGI and NCET' }),
      h('h1', { class: 'fl-title', text: 'Preparing the presentation' }),
      h('span', { class: 'fl-bar' }, bar),
      count),
    skip);
  return { el, bar, count, skip };
}

/**
 * Downloads every film in the deck behind a loading screen, once per page
 * load. Resolves when all are in memory (a film that fails is skipped and
 * plays from the server as before). Never throws.
 */
export function prepareFilms(orgId) {
  if (gate) return gate;
  gate = (async () => {
    let manifest;
    try {
      const res = await fetch(`/api/orgs/${encodeURIComponent(orgId)}/media-manifest`, authed());
      if (!res.ok) throw new Error(String(res.status));
      manifest = await res.json();
    } catch { return; }

    const films = [];
    for (const s of manifest.sections || []) for (const f of s.films || []) if (!films.includes(f)) films.push(f);
    if (!films.length) return;

    const total = manifest.filmBytes || 1;
    let got = 0;
    let doneCount = 0;
    const ui = overlay();
    document.body.appendChild(ui.el);
    const paint = () => {
      ui.bar.style.transform = `scaleX(${Math.min(1, got / total).toFixed(4)})`;
      ui.count.textContent = `${doneCount} of ${films.length} films ready`;
    };
    paint();

    let skipped = false;
    let release;
    const skipPromise = new Promise((r) => { release = r; });
    ui.skip.addEventListener('click', () => { skipped = true; release(); });
    /* A way past it, but only once it has had a fair chance to finish. */
    setTimeout(() => ui.el.classList.add('can-skip'), 20000);

    const queue = films.slice();
    const worker = async () => {
      while (queue.length) {
        const url = queue.shift();
        try {
          ready.set(url, await fetchOne(url, (n) => { got += n; paint(); }));
        } catch { /* plays from the server instead */ }
        doneCount += 1;
        paint();
      }
    };
    const all = Promise.all(Array.from({ length: CONCURRENCY }, worker));
    await Promise.race([all, skipPromise]);
    if (!skipped) {
      ui.bar.style.transform = 'scaleX(1)';
      await new Promise((r) => setTimeout(r, 250));
    }
    ui.el.classList.add('is-done');
    setTimeout(() => ui.el.remove(), 700);
  })();
  return gate;
}

import { h, svg } from './dom.js';

/**
 * The big faint name that lies behind a slide's cards (Academic Programmes,
 * Profile of NCET, Vision & Mission): the faint navy-into-orange fill
 * (`.pgc-heading`), and behind it an echo of the same name — a thin
 * light-orange outline the same size, nudged a few pixels up and to the right
 * like a shadow cast the other way, with a small neon line running slowly round
 * every letter.
 *
 * The echo is SVG text because the running light has to follow each letter's
 * own shape: a dash on an SVG text stroke travels along each glyph's outline,
 * so animating the dash offset sends a light round every letter at once, each
 * from its own starting point. An HTML text stroke cannot be dashed.
 *
 * SVG and HTML lay a line of type out by different rules, so the echo is not
 * placed by arithmetic: once both are laid out it measures the name's text box
 * and its own, and moves its baseline until the two coincide. The shadow offset
 * is then a transform on top of an exact register, which is what makes it
 * read as deliberate rather than as misprinted.
 *
 * Only the fill is read by a screen reader.
 */
const WIDTH = 1600;
const HEIGHT = 156;
const FIT = 1540;
/* The shadow's offset, in px (= user units: the echo is 1600 wide in a
   1600px head). Small, up and to the right (2026-09-24: "behind the text…
   a small thing, like a shadow"). */
const DX = 6;
const DY = -7;

let uid = 0;

export function ghostTitle(text) {
  const mk = (cls) => svg('text', {
    class: cls, x: String(WIDTH / 2), y: '125', 'text-anchor': 'middle',
  }, text);
  const line = mk('pgc-echo__line');
  const spark = mk('pgc-echo__spark');
  /* Truly BEHIND the name: the name's fill is translucent, so an outline
     under it would still show straight through its letters and read as
     printed on top. A mask knocks out exactly the name's own letters — the
     same text at the name's true position, the shadow offset undone — so the
     orange shows only where it peeks out from behind them, as a shadow does. */
  const knock = svg('text', {
    class: 'pgc-echo__knock', x: String(WIDTH / 2), y: '125', 'text-anchor': 'middle',
    transform: `translate(${-DX} ${-DY})`,
  }, text);
  const maskId = `pgc-echo-knock-${++uid}`;
  const mask = svg('mask', { id: maskId, maskUnits: 'userSpaceOnUse', x: '-200', y: '-200', width: String(WIDTH + 400), height: String(HEIGHT + 400) },
    svg('rect', { x: '-200', y: '-200', width: String(WIDTH + 400), height: String(HEIGHT + 400), fill: '#FFFFFF' }),
    knock);
  const echo = svg('svg', {
    class: 'pgc-echo', viewBox: `0 0 ${WIDTH} ${HEIGHT}`, 'aria-hidden': 'true', focusable: 'false',
  }, svg('defs', {}, mask), svg('g', { mask: `url(#${maskId})` }, line, spark));
  echo.style.transform = `translate(${DX}px, ${DY}px)`;
  const heading = h('h2', { class: 'pgc-heading', text });

  const register = () => {
    if (!echo.isConnected) return;
    [line, spark, knock].forEach((t) => { t.removeAttribute('textLength'); t.removeAttribute('lengthAdjust'); });
    try {
      if (line.getComputedTextLength() > FIT) {
        [line, spark, knock].forEach((t) => { t.setAttribute('textLength', String(FIT)); t.setAttribute('lengthAdjust', 'spacingAndGlyphs'); });
      }
      /* Screen rectangles are scaled by FitSlide; divide by the echo's own
         scale to get back to its user units. Measured with the transform
         cleared, so the shadow offset is not mistaken for misregister. */
      const range = document.createRange();
      range.selectNodeContents(heading);
      const want = range.getBoundingClientRect();
      const saved = echo.style.transform;
      echo.style.transform = 'none';
      const box = echo.getBoundingClientRect();
      const got = line.getBoundingClientRect();
      echo.style.transform = saved;
      const scale = box.width / WIDTH;
      if (!scale || !want.height || !got.height) return;
      const dy = (want.top + want.height / 2 - (got.top + got.height / 2)) / scale;
      const y = Number(line.getAttribute('y')) + dy;
      [line, spark, knock].forEach((t) => t.setAttribute('y', y.toFixed(1)));
    } catch { /* not laid out yet; the fonts-ready pass will do it */ }
  };
  requestAnimationFrame(() => requestAnimationFrame(register));
  document.fonts?.ready?.then(register);

  return [echo, heading];
}

#!/usr/bin/env node
/**
 * Five colours for the whole site (2026-09-23, on request: "the NGI logo
 * colours, orange and blue — black, white, grey. Only these five colours for
 * the entire website").
 *
 *   navy    #171F48   measured off the NGI wordmark's N and I (10,363 px mean)
 *   orange  #EF8324   measured off its G (7,627 px mean)
 *   black, white, and grey — grey meaning a TRUE neutral, r = g = b
 *
 * Every colour literal in the stylesheet, the front-end modules, the palette
 * config, the favicon and the colour fields stored on sections is rewritten:
 *
 *   - black and white stay as they are;
 *   - a colour with next to no chroma (max − min < 40 of 255, which takes in
 *     every Tailwind-style blue-grey the stylesheet was built on) becomes the
 *     neutral grey of the SAME luminance;
 *   - the brand colours of the old palettes go straight to navy or orange;
 *   - anything else is a warm hue (reds, oranges, golds, pinks, browns) or a
 *     cool one (greens, teals, blues, purples), and becomes the point on the
 *     orange or navy line — the brand colour mixed toward white or toward
 *     black — with the SAME relative luminance as the colour it replaces.
 *
 * Matching luminance is the point of the last two rules: a contrast ratio is a
 * function of luminance alone, so every pairing that was legible stays exactly
 * as legible, and a pale tint stays a pale tint. Alpha is carried through.
 *
 * db.json is edited directly, so the server must be stopped — the store is held
 * in memory and written back on every change. It is always backed up first.
 *
 *   node tools/apply-ngi-five-colours.cjs --dry    report, write nothing
 *   node tools/apply-ngi-five-colours.cjs          apply
 *
 * Running it twice changes nothing the second time: every output is already
 * black, white, a neutral grey or on one of the two brand lines.
 */
const fs = require('fs');
const path = require('path');
const net = require('net');

const ROOT = path.resolve(__dirname, '..');
const DRY = process.argv.includes('--dry');
const NAVY = [0x17, 0x1f, 0x48];
const ORANGE = [0xef, 0x83, 0x24];

/* The old palettes' own brand colours, which go to the brand exactly rather
   than to a luminance match: NGI's green and gold, NCET's green and saffron,
   Torii's orange as stored and as measured, the leaf greens. */
const DIRECT = {
  '008638': NAVY, '047738': NAVY, '005c27': NAVY, '003c19': NAVY,
  'ffbb00': ORANGE, '71bd1f': ORANGE, '9ab537': ORANGE, 'd6ab30': ORANGE,
  'e95a22': ORANGE, 'f05d29': ORANGE, 'f45c23': ORANGE, 'ef8324': ORANGE,
};

const FILES = [
  'frontend/public/styles/app.css',
  'frontend/public/styles/bookshelf.css',
  'frontend/public/styles/paper.css',
  'frontend/public/index.html',
  'frontend/public/favicon.svg',
  'backend/src/config/themes.js',
  'backend/src/services/section.service.js',
  ...walk(path.join(ROOT, 'frontend/src')).filter((f) => f.endsWith('.js')).map((f) => path.relative(ROOT, f).replace(/\\/g, '/')),
];

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);
}

const lin = (v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

/** The grey, or the point on a brand's line, whose luminance is `target`. */
function onLine(base, target) {
  const white = [255, 255, 255], black = [0, 0, 0];
  const L = lum(base);
  const toward = target >= L ? white : black;
  let lo = 0, hi = 1;
  for (let i = 0; i < 30; i++) {
    const m = (lo + hi) / 2;
    const l = lum(mix(base, toward, m));
    if ((toward === white) === (l < target)) lo = m; else hi = m;
  }
  return mix(base, toward, (lo + hi) / 2);
}
function grey(target) {
  let lo = 0, hi = 255;
  for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; if (lum([m, m, m]) < target) lo = m; else hi = m; }
  const v = Math.round((lo + hi) / 2);
  return [v, v, v];
}

function hue([r, g, b]) {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  if (!d) return 0;
  let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h *= 60; return h < 0 ? h + 360 : h;
}

const stats = { neutral: 0, direct: 0, orange: 0, navy: 0, kept: 0 };
function convert(rgb) {
  const [r, g, b] = rgb;
  const key = rgb.map((v) => v.toString(16).padStart(2, '0')).join('');
  if ((r === 0 && g === 0 && b === 0) || (r === 255 && g === 255 && b === 255)) { stats.kept++; return rgb; }
  if (DIRECT[key]) { stats.direct++; return DIRECT[key]; }
  if (r === g && g === b) { stats.kept++; return rgb; }
  // Already on a brand line (a second run): leave it exactly as it is. Checked
  // before the grey rule, because a pale navy tint has under 40 of chroma.
  const L = lum(rgb);
  for (const base of [NAVY, ORANGE]) {
    if (onLine(base, L).every((v, i) => Math.abs(v - rgb[i]) <= 2)) { stats.kept++; return rgb; }
  }
  const chroma = Math.max(r, g, b) - Math.min(r, g, b);
  if (chroma < 40) { stats.neutral++; return grey(L); }
  const warm = hue(rgb) < 75 || hue(rgb) >= 285;
  stats[warm ? 'orange' : 'navy']++;
  return onLine(warm ? ORANGE : NAVY, L);
}

const toHex = (rgb, upper) => { const s = rgb.map((v) => v.toString(16).padStart(2, '0')).join(''); return '#' + (upper ? s.toUpperCase() : s); };

function rewrite(src) {
  let n = 0;
  // #rgb, #rgba, #rrggbb, #rrggbbaa — not followed by more word characters
  src = src.replace(/#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![0-9a-zA-Z_-])/g, (m, hex, off, whole) => {
    // a hash-route or an id selector is not a colour: require a colour context
    const before = whole.slice(Math.max(0, off - 1), off);
    if (/[\w/]/.test(before)) return m;
    let h = hex.length <= 4 ? hex.split('').map((c) => c + c).join('') : hex;
    const alpha = h.length === 8 ? h.slice(6) : '';
    const rgb = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
    const out = convert(rgb);
    if (out.every((v, i) => v === rgb[i])) return m;
    n++;
    const upper = hex === hex.toUpperCase();
    return toHex(out, upper) + (alpha ? (upper ? alpha.toUpperCase() : alpha) : '');
  });
  // three.js colours in the modules: 0xRRGGBB (lights and materials tint the scene)
  src = src.replace(/\b0x([0-9a-fA-F]{6})\b/g, (m, hex) => {
    const rgb = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
    const out = convert(rgb);
    if (out.every((v, i) => v === rgb[i])) return m;
    n++;
    return '0x' + out.map((v) => v.toString(16).padStart(2, '0')).join('');
  });
  // rgb()/rgba() with literal numbers, comma or space syntax
  // only the three numbers are replaced; separators and alpha stay as written
  src = src.replace(/\b(rgba?\(\s*)(\d{1,3})(\s*[, ]\s*)(\d{1,3})(\s*[, ]\s*)(\d{1,3})(\s*(?:[,/]\s*[\d.]+%?\s*)?\))/g,
    (m, open, r, s1, g, s2, b, close) => {
      const rgb = [+r, +g, +b];
      if (rgb.some((v) => v > 255)) return m;
      const out = convert(rgb);
      if (out.every((v, i) => v === rgb[i])) return m;
      n++;
      return `${open}${out[0]}${s1}${out[1]}${s2}${out[2]}${close}`;
    });
  return { src, n };
}

function portOpen(port) {
  return new Promise((res) => {
    const s = net.connect(port, '127.0.0.1');
    s.on('connect', () => { s.destroy(); res(true); });
    s.on('error', () => res(false));
  });
}

(async () => {
  const port = +(process.env.PORT || 4174);
  if (!DRY && await portOpen(port)) {
    console.error(`The server is running on ${port}. Stop it first — it holds db.json in memory and would write the old colours back.`);
    process.exit(1);
  }

  let total = 0;
  for (const rel of FILES) {
    const file = path.join(ROOT, rel);
    const before = fs.readFileSync(file, 'utf8');
    const { src, n } = rewrite(before);
    if (n) { console.log(`${String(n).padStart(5)}  ${rel}`); total += n; }
    if (!DRY && src !== before) fs.writeFileSync(file, src);
  }

  // The colour fields the sections store.
  const dbFile = path.join(ROOT, 'backend/data/db.json');
  const raw = fs.readFileSync(dbFile, 'utf8');
  const db = JSON.parse(raw);
  const FIELDS = new Set(['color', 'ink', 'tint', 'coverColor', 'accent', 'glow', 'plate', 'bg', 'background']);
  let dbN = 0;
  (function visit(o) {
    if (Array.isArray(o)) return o.forEach(visit);
    if (!o || typeof o !== 'object') return;
    for (const k of Object.keys(o)) {
      const v = o[k];
      if (typeof v === 'string' && FIELDS.has(k) && /^(#[0-9a-fA-F]{3,8}|rgba?\()/.test(v.trim())) {
        const { src, n } = rewrite(v);
        if (n) { o[k] = src; dbN += n; }
      } else visit(v);
    }
  })(db.sections);
  /* Then the stored FILLS snap to the brand itself. A luminance match is right
     for a stylesheet, where it keeps every contrast pairing as it was; for a
     plate of colour it turns a dark red into brown and a mid blue into a muddy
     grey-blue, which is two more colours on the screen. So a stored fill is
     navy or orange exactly, and a true grey or black stays as it is:
       - a Centre of Excellence plate: warm → orange with navy lettering
         (5.6:1), otherwise navy with white (16.4:1);
       - a Platforms row or an alliance panel carries white type → navy;
       - a book's cover colour: warm → orange, otherwise navy. */
  const hexOf = (v) => { const m = /^#([0-9a-fA-F]{6})$/.exec(String(v || '').trim()); return m && [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)); };
  const isGrey = (c) => Math.max(...c) - Math.min(...c) <= 3;
  const isWarm = (c) => { const L = lum(c); return lineDistance(ORANGE, c, L) < lineDistance(NAVY, c, L); };
  function lineDistance(base, c, L) { return Math.max(...onLine(base, L).map((v, i) => Math.abs(v - c[i]))); }
  const snap = (v) => { const c = hexOf(v); if (!c || isGrey(c)) return null; return isWarm(c) ? 'orange' : 'navy'; };
  let snapped = 0;
  for (const s of db.sections) for (const b of s.blocks || []) {
    for (const c of b.centers || []) {
      const k = snap(c.color); if (!k) continue;
      const [color, ink] = k === 'orange' ? ['#EF8324', '#171F48'] : ['#171F48', '#FFFFFF'];
      if (c.color !== color || c.ink !== ink) { c.color = color; c.ink = ink; snapped++; }
    }
    for (const x of [...(b.items || []), ...(b.panels || [])]) {
      if (snap(x.tint) && x.tint !== '#171F48') { x.tint = '#171F48'; snapped++; }
    }
    for (const x of b.books || []) {
      const k = snap(x.coverColor); const to = k === 'orange' ? '#EF8324' : '#171F48';
      if (k && x.coverColor !== to) { x.coverColor = to; snapped++; }
    }
  }
  dbN += snapped;
  console.log(`${String(dbN).padStart(5)}  backend/data/db.json (section colour fields, ${snapped} fills snapped to the brand)`);
  total += dbN;

  if (!DRY && dbN) {
    const dir = path.join(ROOT, 'backend/data/backups');
    fs.mkdirSync(dir, { recursive: true });
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    fs.writeFileSync(path.join(dir, `db-before-five-colours-${stamp}.json`), raw);
    fs.writeFileSync(dbFile, JSON.stringify(db, null, 2));
  }
  console.log(`\n${total} colours ${DRY ? 'would change' : 'changed'}:`, stats);
})();

#!/usr/bin/env node
/**
 * The clearest photographs first, everywhere (2026-09-28, on request: "the
 * photos having clarity need to be in the first place… whatever photos don't
 * have the clarity need to be in the last… in the entire website… if you show
 * low quality photos first it won't be visually appealing").
 *
 * Clarity is MEASURED, not guessed from a file size. Every photograph is drawn
 * through headless Chrome's canvas at one width (1200px, about the size a
 * photograph is shown at), turned grey, and scored by the variance of its
 * Laplacian, the standard measure of how much sharp edge detail an image
 * carries. A small photograph drawn up to 1200 goes soft and scores low, which
 * is exactly how it looks on the projector; a sharp camera original scores
 * high. Scores are cached in backend/data/clarity.json by path, size and
 * mtime, so a re-run only measures what changed.
 *
 * What it reorders, in every stream-gallery block on the NGI deck (Legacy &
 * Infrastructure, Placements, Student Achievements, Campus Events):
 *   - inside every category: films stay first (the user's rule, 2026-09-25),
 *     then the photographs clearest first; the card a category shows in the
 *     row is its first photograph, so that is its clearest too;
 *   - the categories themselves, by their clearest photograph, on the three
 *     rows whose category order was never set by hand. Legacy &
 *     Infrastructure keeps the order the user dictated; Placements keeps
 *     Placement Journeys and All Placements first;
 *   - the landing's drifting photographs (Legacy & Infrastructure), so its
 *     rows begin with the clearest.
 * The store before it is in backups/db-before-clarity-order-*. Run it again
 * after any of the stream publishers, which write their own order.
 *
 *   node tools/order-by-clarity.cjs          # measure and reorder
 *   node tools/order-by-clarity.cjs --dry    # measure and report only
 */
const fs = require('fs');
const path = require('path');
const http = require('http');
const { connect, evaluate } = require('./lib/cdp.cjs');

const ROOT = path.resolve(__dirname, '..');
const DB = path.join(ROOT, 'backend/data/db.json');
const UP = path.join(ROOT, 'backend/uploads');
const CACHE = path.join(ROOT, 'backend/data/clarity.json');
const BACKUPS = path.join(ROOT, 'backend/data/backups');
const HOST = { host: '127.0.0.1', port: Number(process.env.PORT) || 4174 };
const CDP_PORT = Number(process.env.CDP_PORT) || 9333;
const DRY = process.argv.includes('--dry');
const WIDTH = 1200;
/* Rows whose category order the user set by hand, and categories that stay
   at the front of a row. */
/* Torii Minds (2026-09-28) keeps the order its categories tell the story in. */
const KEEP_CATEGORY_ORDER = new Set(['history-milestones', 'torii']);
const PINNED = { placements: ['Placement Journeys', 'All Placements'], achievements: ['IKYA 2026', 'HR Conclave', 'Smart India Hackathon 2025', 'IKYA 2018', 'Sports', 'Dasara Movie Promotion', 'Ganesh Chaturthi Celebrations'] };

const isFilm = (src) => /\.(mp4|webm)$/i.test(src);
const joinBase = (base, src) => (base ? `${String(base).replace(/^\/+|\/+$/g, '')}/${src}` : src);

function request(method, p, body, cookie) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const headers = {};
    if (payload) { headers['content-type'] = 'application/json'; headers['content-length'] = Buffer.byteLength(payload); }
    if (cookie) headers.cookie = `op_session=${cookie}`;
    const req = http.request({ ...HOST, path: p, method, headers }, (res) => {
      let b = '';
      res.on('data', (d) => { b += d; });
      res.on('end', () => {
        if (res.statusCode >= 400) return reject(new Error(`${method} ${p} -> ${res.statusCode} ${b.slice(0, 300)}`));
        let json = null;
        try { json = JSON.parse(b); } catch { /* 204 */ }
        resolve({ json, setCookie: (res.headers['set-cookie'] || []).join(';') });
      });
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

/* The page-side measurement: load, draw at WIDTH, grey, Laplacian variance. */
const MEASURE = (urls, width) => `(async () => {
  const out = {};
  for (const u of ${JSON.stringify(urls)}) {
    try {
      const img = new Image();
      img.src = u;
      await img.decode();
      const w = ${width}, h = Math.max(1, Math.round(${width} * img.naturalHeight / img.naturalWidth));
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, w, h);
      const d = ctx.getImageData(0, 0, w, h).data;
      const g = new Float32Array(w * h);
      for (let i = 0, p = 0; i < g.length; i++, p += 4) g[i] = 0.299 * d[p] + 0.587 * d[p + 1] + 0.114 * d[p + 2];
      let sum = 0, sq = 0, n = 0;
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        const l = g[i - 1] + g[i + 1] + g[i - w] + g[i + w] - 4 * g[i];
        sum += l; sq += l * l; n++;
      }
      const mean = sum / n;
      out[u] = { w: img.naturalWidth, h: img.naturalHeight, sharp: +(sq / n - mean * mean).toFixed(1) };
    } catch (e) { out[u] = { error: String(e && e.message || e) }; }
  }
  return out;
})()`;

(async () => {
  const db = JSON.parse(fs.readFileSync(DB, 'utf8'));
  const sections = db.sections.filter((s) => s.orgId === 'technical-hub' && s.blocks?.some((b) => b.type === 'stream-gallery'));
  const cache = fs.existsSync(CACHE) ? JSON.parse(fs.readFileSync(CACHE, 'utf8')) : {};

  /* Every photograph the galleries show, and the intro thumbnails' originals. */
  const need = new Set();
  const stampOf = (rel) => { try { const st = fs.statSync(path.join(UP, rel)); return `${st.size}:${Math.round(st.mtimeMs)}`; } catch { return null; } };
  for (const s of sections) for (const b of s.blocks.filter((x) => x.type === 'stream-gallery')) {
    for (const g of b.groups || []) for (const it of g.items || []) {
      if (isFilm(it.src)) continue;
      const rel = joinBase(b.base, it.src);
      const st = stampOf(rel);
      if (st && cache[rel]?.stamp !== st) need.add(rel);
    }
  }
  if (need.size) {
    console.log(`  measuring ${need.size} photographs…`);
    const cdp = await connect(CDP_PORT);
    await cdp.send('Runtime.enable');
    await cdp.send('Page.enable');
    await cdp.send('Page.navigate', { url: `http://${HOST.host}:${HOST.port}/` });
    await new Promise((r) => setTimeout(r, 1500));
    const list = [...need];
    for (let i = 0; i < list.length; i += 12) {
      const chunk = list.slice(i, i + 12);
      const urls = chunk.map((rel) => `/uploads/${rel.split('/').map(encodeURIComponent).join('/')}`);
      const res = await evaluate(cdp, MEASURE(urls, WIDTH));
      chunk.forEach((rel, k) => {
        const r = res?.[urls[k]];
        if (!r || r.error) { console.warn(`  could not measure ${rel}: ${r?.error || 'no result'}`); return; }
        cache[rel] = { ...r, stamp: stampOf(rel) };
      });
    }
    cdp.close();
    fs.writeFileSync(CACHE, JSON.stringify(cache, null, 1));
  }

  const score = (rel) => cache[rel]?.sharp ?? -1;
  /* Two tiers, not a league table. Raw sharpness ranks a poster of crisp
     printed text above a fine photograph, and would reshuffle the camera
     originals whose openers were chosen by eye. What the room notices is a
     SOFT photograph shown early, so a photograph is "clear" when its own
     pixels cover the size it is shown at (the full 1600 width on a 'cover'
     gallery, a 500px-tall page on a 'rows' one) to at least 75%, and it is
     not blurred (sharpness at 1200 wide ≥ 40). Clear photographs keep their
     order; the rest go to the back, the least clear last. */
  const quality = (rel, fit) => {
    const c = cache[rel];
    if (!c || typeof c.sharp !== 'number') return 0;
    const cover = fit === 'rows' ? Math.min(1, c.h / 500, c.w / 400) : Math.min(1, c.w / 1600);
    return cover * Math.min(1, c.sharp / 40);
  };
  const CLEAR = 0.75;
  const changes = [];
  const updates = [];
  for (const s of sections) {
    const blocks = JSON.parse(JSON.stringify(s.blocks));
    let touched = false;
    for (const b of blocks.filter((x) => x.type === 'stream-gallery')) {
      const q = (src) => quality(joinBase(b.base, src), b.fit);
      /* Clear first in their own order (a stable sort), then the soft ones,
         clearest of them first. */
      const tiered = (list, qOf) => [
        ...list.filter((x) => qOf(x) >= CLEAR),
        ...list.filter((x) => qOf(x) < CLEAR).sort((a, c) => qOf(c) - qOf(a)),
      ];
      for (const g of b.groups || []) {
        /* A category may set its own fit (Torii Minds); judge it by that. */
        const q = (src) => quality(joinBase(b.base, src), g.fit || b.fit);
        const before = g.items.map((it) => it.src).join('|');
        const films = g.items.filter((it) => isFilm(it.src));
        const photos = tiered(g.items.filter((it) => !isFilm(it.src)), (it) => q(it.src));
        g.items = [...films, ...photos];
        const soft = photos.filter((it) => q(it.src) < CLEAR).length;
        if (g.items.map((it) => it.src).join('|') !== before) { touched = true; changes.push(`${s.title} › ${g.name}: ${soft} soft of ${photos.length} moved to the back; first is ${photos[0]?.src}`); }
      }
      if (!KEEP_CATEGORY_ORDER.has(s.key)) {
        /* A category leads with its clearest photograph; one whose best is
           soft goes to the back of the row. */
        const pinned = PINNED[s.key] || [];
        const best = (g) => Math.max(...g.items.filter((it) => !isFilm(it.src)).map((it) => q(it.src)), 0);
        const head = pinned.map((n) => b.groups.find((g) => g.name === n)).filter(Boolean);
        const rest = tiered(b.groups.filter((g) => !head.includes(g)), best);
        const before = b.groups.map((g) => g.name).join('|');
        b.groups = [...head, ...rest];
        if (b.groups.map((g) => g.name).join('|') !== before) { touched = true; changes.push(`${s.title}: categories now ${b.groups.map((g) => `${g.name}${best(g) < CLEAR ? ' (soft)' : ''}`).join(' · ')}`); }
      }
      if (b.intro?.photos?.length) {
        /* thumbs/<path> is a copy of <path>; judge it by the original. */
        const orig = (p) => joinBase(b.base, p.replace(/^thumbs\//, ''));
        const before = b.intro.photos.join('|');
        b.intro.photos = tiered(b.intro.photos, (p) => quality(orig(p), b.fit));
        if (b.intro.photos.join('|') !== before) { touched = true; changes.push(`${s.title}: landing photographs, soft ones to the back`); }
      }
    }
    if (touched) updates.push({ s, blocks });
  }

  /* A report of the softest photographs, which are the ones sent to the back. */
  const all = Object.entries(cache).filter(([, v]) => typeof v.sharp === 'number').sort((a, c) => a[1].sharp - c[1].sharp);
  console.log(`  ${all.length} photographs scored; softest: ${all.slice(0, 6).map(([k, v]) => `${k} (${v.w}px, ${v.sharp})`).join(', ')}`);
  changes.forEach((c) => console.log(`  ${c}`));
  if (DRY || !updates.length) { console.log(DRY ? '\n  dry run — nothing written' : '  already in order'); return; }

  fs.mkdirSync(BACKUPS, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  fs.copyFileSync(DB, path.join(BACKUPS, `db-before-clarity-order-${stamp}.json`));
  const admin = (await request('POST', '/api/auth/login', {
    email: process.env.ADMIN_EMAIL || 'ngi@admin.com',
    password: process.env.ADMIN_PASSWORD || 'ngi@123',
  })).setCookie.match(/op_session=([^;]+)/)[1];
  for (const { s, blocks } of updates) await request('PATCH', `/api/sections/${s.id}`, { blocks }, admin);
  console.log(`  wrote ${updates.length} rows`);
})().catch((e) => { console.error('  ERROR ' + e.message); process.exitCode = 1; });

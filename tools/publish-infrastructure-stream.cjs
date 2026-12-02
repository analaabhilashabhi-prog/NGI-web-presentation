#!/usr/bin/env node
/**
 * Legacy & Infrastructure as a streaming home page (2026-09-25, on request:
 * "this Netflix theme… same as this"): block `stream-gallery`
 * (StreamGallery.js). One category plays full screen, its photographs
 * crossfading; the rest stand in a row along the foot; a card and the big
 * screen trade places.
 *
 * The categories are the tilted wall's twelve, their photographs as they were
 * filed under uploads/Infrastructure/, plus two new ones first: the user's own
 * high-resolution folders in Downloads/ncet infrastructure, "College Blocks"
 * (10) and "ncet infrastructure" (9), re-encoded from 4032–7008px to 2400 and
 * named after their folders. The tilted wall it replaced is one restore away
 * in backups/db-before-infra-stream-*.
 *
 *   node tools/publish-infrastructure-stream.cjs
 */
const fs = require('fs');
const path = require('path');
const http = require('http');

const ROOT = path.resolve(__dirname, '..');
const DB = path.join(ROOT, 'backend/data/db.json');
const BACKUPS = path.join(ROOT, 'backend/data/backups');
const HOST = { host: '127.0.0.1', port: Number(process.env.PORT) || 4174 };
const KEY = 'history-milestones';
const KICKER = 'Life at NCET';

/* The user's own categorised folders, Downloads/NCET UPDATED (2026-09-25):
   "put all those photos there by category wise… if any video is there, prefer
   the video to play first… if only photos, whatever photo has the clarity and
   looks great and premium first". Photographs re-encoded to at most 2400 wide,
   films re-muxed fast-start by tools/mp4-faststart.cjs, all under
   uploads/Infrastructure/ncet-updated/ (map.txt there names each source file).
   Each list is the chosen opener, then the rest in folder order; the small,
   captioned posters (hostels 12–15, canteens 05–08) come last. AI Labs 08 was
   a byte-for-byte duplicate of 07 and is left out. These six replace the
   fourteen earlier categories, which overlapped with them at lower
   resolution; the earlier list is in backups/db-before-infra-stream-*. */
/* The order the user set (2026-09-25): Campus Infrastructure (their College
   Blocks folder, the aerial first), Labs, Wi-Fi Enabled Campus, AI Labs,
   Refreshments (the canteens), Sports, Gym, Hostel Life — "don't merge hostel
   life and infrastructure". Hostel Life is the hostel film, the rooms, the
   evening shot and the four hostel posters. Wi-Fi Enabled Campus has no
   photographs yet; a category with none is left off the slide until they
   arrive, then it takes this place. */
const GROUPS = [
  {
    "name": "Campus Infrastructure",
    "items": [
      "college-blocks/03.jpg",
      "college-blocks/01.jpg",
      "college-blocks/02.jpg",
      "college-blocks/04.jpg",
      "college-blocks/05.jpg",
      "college-blocks/06.jpg",
      "college-blocks/07.jpg",
      "college-blocks/08.jpg",
      "college-blocks/09.jpg",
      "college-blocks/10.jpg"
    ]
  },
  /* Campus Life (2026-09-28: "a new category that is campus life… this
     video… after the campus infrastructure… later I will add more videos
     and photos"): the Mixed Zolo film from Downloads/NGI/NGI/2026 new videos,
     848x480 with no baked-in bars, so it plays at zoom 1. Add photographs and
     films to its items as they arrive. */
  {
    "name": "Campus Life",
    "items": [
      { "src": "campus-life/mixed-zolo-from8.mp4", "w": 848, "h": 480, "zoom": 1 }
    ]
  },
  /* NCC (2026-09-28: "in the same legacy and infrastructure… a new tab that
     is called NCC… this video"): the National Cadet Corps film from
     Downloads/NGI/NGI/NCC video.mp4, 832x464, no baked-in bars. The NCC
     CAMPS folder beside it holds photographs, not yet added. */
  {
    "name": "NCC",
    "items": [
      { "src": "ncc/ncc-film.mp4", "w": 832, "h": 464, "zoom": 1 }
    ]
  },
  {
    "name": "Labs",
    "items": [
      "ncet-updated/ai-labs/film.mp4",
      "ncet-updated/labs/16.jpg",
      "ncet-updated/labs/09.jpg",
      "ncet-updated/labs/13.jpg",
      "ncet-updated/labs/05.jpg",
      "ncet-updated/labs/01.jpg",
      "ncet-updated/labs/02.jpg",
      "ncet-updated/labs/03.jpg",
      "ncet-updated/labs/04.jpg",
      "ncet-updated/labs/06.jpg",
      "ncet-updated/labs/07.jpg",
      "ncet-updated/labs/08.jpg",
      "ncet-updated/labs/10.jpg",
      "ncet-updated/labs/11.jpg",
      "ncet-updated/labs/12.jpg",
      "ncet-updated/labs/14.jpg",
      "ncet-updated/labs/15.jpg",
      "ncet-updated/labs/17.jpg",
      "ncet-updated/labs/18.jpg",
      "ncet-updated/labs/19.jpg",
      "ncet-updated/labs/20.jpg",
      "ncet-updated/labs/21.jpg",
      "ncet-updated/labs/22.jpg",
      "ncet-updated/labs/23.jpg"
    ]
  },
  {
    "name": "Wi-Fi Enabled Campus",
    "items": []
  },
  {
    "name": "AI Labs",
    "items": [
      "ncet-updated/ai-labs/02.jpg",
      "ncet-updated/ai-labs/10.jpg",
      "ncet-updated/ai-labs/03.jpg",
      "ncet-updated/ai-labs/12.jpg",
      "ncet-updated/ai-labs/01.jpg",
      "ncet-updated/ai-labs/04.jpg",
      "ncet-updated/ai-labs/05.jpg",
      "ncet-updated/ai-labs/06.jpg",
      "ncet-updated/ai-labs/07.jpg",
      "ncet-updated/ai-labs/09.jpg",
      "ncet-updated/ai-labs/11.jpg",
      "ncet-updated/ai-labs/13.jpg"
    ]
  },
  {
    "name": "Refreshments",
    "items": [
      "ncet-updated/canteens/02.jpg",
      "ncet-updated/canteens/01.jpg",
      "ncet-updated/canteens/03.jpg",
      "ncet-updated/canteens/04.jpg",
      "ncet-updated/canteens/05.jpg",
      "ncet-updated/canteens/06.jpg",
      "ncet-updated/canteens/07.jpg",
      "ncet-updated/canteens/08.jpg"
    ]
  },
  {
    "name": "Sports",
    "items": [
      "ncet-updated/sports/03.jpg",
      "ncet-updated/sports/01.jpg",
      "ncet-updated/sports/02.jpg"
    ]
  },
  {
    "name": "Gym",
    "items": [
      "ncet-updated/gym/03.jpg",
      "ncet-updated/gym/02.jpg",
      "ncet-updated/gym/01.jpg",
      "ncet-updated/gym/04.jpg"
    ]
  },
  {
    "name": "Hostel Life",
    "items": [
      "ncet-updated/campus-hostels/film.mp4",
      "ncet-updated/campus-hostels/05.jpg",
      "ncet-updated/campus-hostels/06.jpg",
      "ncet-updated/campus-hostels/03.jpg",
      "ncet-updated/campus-hostels/12.jpg",
      "ncet-updated/campus-hostels/13.jpg",
      "ncet-updated/campus-hostels/14.jpg",
      "ncet-updated/campus-hostels/15.jpg"
    ]
  }
];

const INTRO = (() => {
  const lists = GROUPS.map((g) => g.items.map((it) => (typeof it === 'string' ? it : it.src)).filter((src) => !/\.mp4$/.test(src))
    .map((src) => `thumbs/${src}`)
    .filter((src) => fs.existsSync(path.join(ROOT, 'backend/uploads/Infrastructure', src))));
  const out = [];
  for (let i = 0; lists.some((l) => i < l.length); i++) for (const l of lists) if (l[i]) out.push(l[i]);
  return out;
})();

const BLOCK = {
  type: 'stream-gallery',
  layout: { x: 0, y: 0, w: 12, h: 15 },
  brand: 'Legacy & Infrastructure',
  kicker: KICKER,
  base: 'Infrastructure',
  /* The landing (2026-09-25): every photograph, as a 720px thumbnail under
     uploads/Infrastructure/thumbs/, dealt round the categories in turn so no
     row is one subject. The small captioned posters are left out. */
  intro: { kicker: 'Legacy & Infrastructure', title: 'Life at NCET', button: 'Explore the campus', photos: INTRO },
  /* An item is a path, or { src, w, h, zoom } for a film that needs its own
     scale. */
  groups: GROUPS.filter((g) => g.items.length).map((g) => ({ name: g.name, kicker: KICKER, items: g.items.map((it) => (typeof it === 'string' ? { src: it } : it)) })),
};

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

(async () => {
  for (const g of GROUPS) for (const it of g.items) {
    const src = typeof it === 'string' ? it : it.src;
    if (!fs.existsSync(path.join(ROOT, 'backend/uploads/Infrastructure', src))) throw new Error(`missing Infrastructure/${src}`);
  }
  const db = JSON.parse(fs.readFileSync(DB, 'utf8'));
  const section = db.sections.find((s) => s.orgId === 'technical-hub' && s.key === KEY);
  if (!section) throw new Error('no Legacy & Infrastructure section');
  fs.mkdirSync(BACKUPS, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  fs.copyFileSync(DB, path.join(BACKUPS, `db-before-infra-stream-${stamp}.json`));
  const admin = (await request('POST', '/api/auth/login', {
    email: process.env.ADMIN_EMAIL || 'ngi@admin.com',
    password: process.env.ADMIN_PASSWORD || 'ngi@123',
  })).setCookie.match(/op_session=([^;]+)/)[1];
  const back = (await request('PATCH', `/api/sections/${section.id}`, { blocks: [BLOCK] }, admin)).json;
  const got = (back.section || back).blocks[0];
  if (got?.type !== 'stream-gallery') throw new Error('normalised away: restart the server');
  console.log(`  ${got.groups.length} categories, ${got.groups.reduce((n, g) => n + g.items.length, 0)} photographs`);
  /* The clearest photographs first (2026-09-28): this tool writes its own
     order, so the clarity pass runs after it every time. */
  require('child_process').execFileSync(process.execPath, [path.join(__dirname, 'order-by-clarity.cjs')], { stdio: 'inherit' });
})().catch((e) => { console.error('  ERROR ' + e.message); process.exitCode = 1; });

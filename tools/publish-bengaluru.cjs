#!/usr/bin/env node
/**
 * Located in Bengaluru — a tab of its own straight after Vision & Mission
 * (2026-09-25, on request): the user's old slide ("Located in Bangalore —
 * IT hub of India — more than 25 thousand MNC companies") made cinematic, over
 * their own photograph of the city's skyline (Downloads/
 * software-companies-bangalore.webp, filed as uploads/Bengaluru/skyline.webp).
 * Block `city-hero` (CityHero.js). The figure is the user's own, never
 * computed. Creates the row if it is missing and updates it if not; places it
 * after vision-mission with the rest of the order read as it stands.
 *
 *   node tools/publish-bengaluru.cjs --dry
 *   node tools/publish-bengaluru.cjs
 */
const fs = require('fs');
const path = require('path');
const http = require('http');

const ROOT = path.resolve(__dirname, '..');
const DB = path.join(ROOT, 'backend/data/db.json');
const BACKUPS = path.join(ROOT, 'backend/data/backups');
const HOST = { host: '127.0.0.1', port: Number(process.env.PORT) || 4174 };
const ORG = 'technical-hub';
const KEY = 'bengaluru';
/* Straight after Executive Summary (2026-09-25: Executive Summary, then where
   we are, then the hierarchy). */
const AFTER = 'company-profile';
const DRY = process.argv.includes('--dry');

const ROW = {
  title: 'Located in Bengaluru',
  iconKey: 'map-pin',
  status: 'published',
  blocks: [{
    type: 'city-hero',
    layout: { x: 0, y: 0, w: 12, h: 15 },
    /* No kicker and no accent word (2026-09-25: plain text, a gradient, no
       orange lines). */
    kicker: '',
    lead: 'Located in',
    title: 'Bengaluru',
    tagline: 'The IT Hub of India',
    accent: '',
    /* Swapped on request (2026-09-25) for an iStock preview the user linked:
       business-towers.jpg, 612x408, copyright Nikada. The first photograph,
       the Bengaluru skyline, stays as Bengaluru/skyline.webp. */
    /* Then the user's own higher-resolution copy of the same towers
       (Downloads/new img.png, re-encoded to JPEG, 2026-09-25). */
    photo: 'Bengaluru/business-towers-hd.jpg',
    place: 'Bengaluru, Karnataka',
    /* The user's own words: "more than 25 thousand MNC companies". */
    stat: { value: 25000, suffix: '+', label: 'MNC companies' },
    tabLabel: 'Bengaluru',
    /* A sub tab (2026-09-25, on request): "130 acres of campus", over the
       user's own aerial photograph of it (ncet infrastructure/College Blocks/
       DJI_0806_2.jpg, re-encoded to 2400 as Backdrops/ncet-campus-aerial.jpg).
       → walks from the city to the campus, then turns the tab. */
    scenes: [{
      lead: 'Spread across',
      title: '130 Acres',
      tagline: 'of campus',
      photo: 'Backdrops/ncet-campus-aerial.jpg',
      place: 'NCET, Bengaluru',
      tabLabel: '130-Acre Campus',
    }],
  }],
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
  if (!fs.existsSync(path.join(ROOT, 'backend/uploads', ROW.blocks[0].photo))) throw new Error('the skyline photograph is missing');
  const db = JSON.parse(fs.readFileSync(DB, 'utf8'));
  const existing = db.sections.find((s) => s.orgId === ORG && s.key === KEY);
  console.log(`  ${existing ? 'update' : 'create'}  "${ROW.title}" (key ${KEY}) after ${AFTER}`);
  if (DRY) { console.log('\n  dry run — nothing written'); return; }

  fs.mkdirSync(BACKUPS, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  fs.copyFileSync(DB, path.join(BACKUPS, `db-before-bengaluru-${stamp}.json`));

  const admin = (await request('POST', '/api/auth/login', {
    email: process.env.ADMIN_EMAIL || 'ngi@admin.com',
    password: process.env.ADMIN_PASSWORD || 'ngi@123',
  })).setCookie.match(/op_session=([^;]+)/)[1];

  let id = existing?.id;
  if (id) await request('PATCH', `/api/sections/${id}`, ROW, admin);
  else id = ((await request('POST', `/api/orgs/${ORG}/sections`, { ...ROW, key: KEY }, admin)).json.section || {}).id;
  if (!id) throw new Error('no id back from create');

  const all = (await request('GET', `/api/orgs/${ORG}/sections`, null, admin)).json.sections
    .filter((s) => !s.parentId).sort((a, b) => a.order - b.order);
  const rest = all.filter((s) => s.id !== id).map((s) => s.id);
  const after = all.find((s) => s.key === AFTER);
  const at = rest.indexOf(after.id) + 1;
  await request('POST', `/api/orgs/${ORG}/sections/reorder`, { order: [...rest.slice(0, at), id, ...rest.slice(at)] }, admin);

  const back = (await request('GET', `/api/orgs/${ORG}/sections`, null, admin)).json.sections
    .filter((s) => !s.parentId).sort((a, b) => a.order - b.order);
  console.log(`  order     ${back.slice(0, 5).map((s) => s.title).join(' · ')} …`);
  const got = back.find((s) => s.id === id);
  console.log(`  read back ${got.blocks[0]?.type}${got.blocks[0]?.type === 'city-hero' ? '' : '  !! NORMALISED AWAY — restart the server'}, photo ${got.blocks[0]?.photo}`);
})().catch((e) => { console.error('  ERROR ' + e.message); process.exitCode = 1; });

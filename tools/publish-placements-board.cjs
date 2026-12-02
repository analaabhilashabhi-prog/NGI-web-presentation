#!/usr/bin/env node
/**
 * Placements in the deck's own theme (2026-09-28: "I don't like the
 * placements… redesign… follow our theme… elegant… clean, neat… full
 * screen… premium"): block `placement-board` (PlacementBoard.js) in place of
 * the streaming gallery, which is whole in backups/db-before-placements-board-*.
 *
 * The content is read, not retyped: the categories of the Placements block as
 * it stands (Placement Journeys, All Placements, one per company), or, on a
 * re-run once the board is in place, of the earliest such backup.
 *
 *   node tools/publish-placements-board.cjs
 */
const fs = require('fs');
const path = require('path');
const http = require('http');

const ROOT = path.resolve(__dirname, '..');
const DB = path.join(ROOT, 'backend/data/db.json');
const BACKUPS = path.join(ROOT, 'backend/data/backups');
const HOST = { host: '127.0.0.1', port: Number(process.env.PORT) || 4174 };
const KEY = 'placements';

function source(db) {
  const now = db.sections.find((s) => s.orgId === 'technical-hub' && s.key === KEY);
  if (now.blocks[0]?.type === 'stream-gallery') return now.blocks[0];
  const first = fs.readdirSync(BACKUPS).filter((f) => f.startsWith('db-before-placements-board-')).sort()[0];
  if (!first) throw new Error('no stream-gallery to read the placements from');
  const old = JSON.parse(fs.readFileSync(path.join(BACKUPS, first), 'utf8'));
  return old.sections.find((s) => s.orgId === 'technical-hub' && s.key === KEY).blocks[0];
}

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
  const db = JSON.parse(fs.readFileSync(DB, 'utf8'));
  const old = source(db);
  const section = db.sections.find((s) => s.orgId === 'technical-hub' && s.key === KEY);
  const byName = (n) => old.groups.find((g) => g.name === n);
  const companies = old.groups.filter((g) => !['Placement Journeys', 'All Placements'].includes(g.name));
  const item = (it) => ({ src: it.src, w: it.w, h: it.h });
  const groups = [
    /* The #2026 banners open the page; then every card; then company by
       company, in the order they were filed. */
    { name: 'Highlights', kicker: 'Placement journeys', items: (byName('Placement Journeys')?.items || []).map(item) },
    { name: 'All Companies', kicker: 'Every placement', items: (byName('All Placements')?.items || []).map(item) },
    ...companies.map((g) => ({ name: g.name, kicker: 'Placed at', items: g.items.map(item) })),
  ].filter((g) => g.items.length);

  const BLOCK = {
    type: 'placement-board',
    layout: { x: 0, y: 0, w: 12, h: 15 },
    title: 'Placements',
    kicker: 'Career outcomes',
    heading: 'Our students, placed.',
    lead: 'The 2026 batch, company by company. Every card announces students placed there.',
    base: old.base || 'Placements',
    /* 22 companies: the company folders, less Arshith, which is a student's
       own card rather than a company. The batch is the one the cards print. */
    stats: [
      { value: String(companies.filter((g) => g.name !== 'Arshith').length), label: 'Companies' },
      { value: '2026', label: 'Batch' },
    ],
    groups,
  };

  fs.mkdirSync(BACKUPS, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  fs.copyFileSync(DB, path.join(BACKUPS, `db-before-placements-board-${stamp}.json`));
  const admin = (await request('POST', '/api/auth/login', {
    email: process.env.ADMIN_EMAIL || 'ngi@admin.com',
    password: process.env.ADMIN_PASSWORD || 'ngi@123',
  })).setCookie.match(/op_session=([^;]+)/)[1];
  const back = (await request('PATCH', `/api/sections/${section.id}`, { blocks: [BLOCK] }, admin)).json;
  const got = (back.section || back).blocks[0];
  if (got?.type !== 'placement-board') throw new Error('normalised away: restart the server');
  console.log(`  ${got.groups.length} views, ${got.groups.reduce((n, g) => n + g.items.length, 0)} cards; stats ${got.stats.map((s) => `${s.value} ${s.label}`).join(', ')}`);
})().catch((e) => { console.error('  ERROR ' + e.message); process.exitCode = 1; });

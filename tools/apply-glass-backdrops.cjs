#!/usr/bin/env node
/**
 * The liquid-glass slides (2026-09-24): sets a `backdrop` photograph on each
 * row from Nagarjuna Construction to Centers of Excellence, and SlideView draws
 * that row's cards as frosted glass over it (`.slide--glass` in app.css).
 *
 * These are DEMO photographs — the college's own pictures already in
 * uploads/, chosen for being large, landscape and free of burned-in captions —
 * until the user supplies the images meant for each row. Change a path in
 * BACKDROPS and re-run; `--clear` takes every backdrop off, which puts the
 * slides back exactly as they were.
 *
 *   node tools/apply-glass-backdrops.cjs [--dry] [--clear]
 */
const fs = require('fs');
const path = require('path');
const http = require('http');

const ROOT = path.resolve(__dirname, '..');
const DB = path.join(ROOT, 'backend/data/db.json');
const BACKUPS = path.join(ROOT, 'backend/data/backups');
const HOST = { host: '127.0.0.1', port: Number(process.env.PORT) || 4174 };
const ORG = 'technical-hub';
const DRY = process.argv.includes('--dry');
const CLEAR = process.argv.includes('--clear');

/* Keyed by section key, which is not the title: Centers of Excellence is `team`. */
const BACKDROPS = {
  /* The user's own: DJI_0806_2.jpg from "ncet infrastructure/College Blocks",
     the campus from the air, 5696 wide re-encoded to 2400 (2026-09-24). The
     gate and clock tower (DSC08862) was tried and rolled back on request; it
     stays in uploads/Backdrops/ncet-gate-clock-tower.jpg. */
  ncc: 'Backdrops/ncet-campus-aerial.jpg',
  'ncet-profile': 'Workspace/hall-rows.jpg',             // a full hall of students
  'vision-mission': 'Workspace/lab-girls.jpg',           // students at their laptops
  programs: 'Workspace/hall-screen.jpg',                 // a lecture in the hall
  team: 'Workspace/coe-visit.jpg',                       // a visit to a centre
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
  const db = JSON.parse(fs.readFileSync(DB, 'utf8'));
  const rows = Object.entries(BACKDROPS).map(([key, file]) => {
    const section = db.sections.find((s) => s.orgId === ORG && s.key === key && !s.parentId);
    if (!section) throw new Error(`no section keyed ${key}`);
    if (!CLEAR && !fs.existsSync(path.join(ROOT, 'backend/uploads', file))) throw new Error(`missing uploads/${file}`);
    return { section, file: CLEAR ? '' : file };
  });
  for (const r of rows) console.log(`  ${r.section.title.padEnd(26)} ${r.file || '(cleared)'}`);
  if (DRY) { console.log('\n  dry run — nothing written'); return; }

  fs.mkdirSync(BACKUPS, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  fs.copyFileSync(DB, path.join(BACKUPS, `db-before-glass-${stamp}.json`));

  const admin = (await request('POST', '/api/auth/login', {
    email: process.env.ADMIN_EMAIL || 'ngi@admin.com',
    password: process.env.ADMIN_PASSWORD || 'ngi@123',
  })).setCookie.match(/op_session=([^;]+)/)[1];

  for (const r of rows) {
    const back = (await request('PATCH', `/api/sections/${r.section.id}`, { backdrop: r.file }, admin)).json;
    const got = (back.section || back).backdrop;
    if ((got || '') !== r.file) throw new Error(`${r.section.key}: read back "${got}" — restart the server so the schema knows \`backdrop\``);
  }
  console.log(`\n  ${rows.length} rows ${CLEAR ? 'cleared' : 'set'}`);
})().catch((e) => { console.error('  ERROR ' + e.message); process.exitCode = 1; });

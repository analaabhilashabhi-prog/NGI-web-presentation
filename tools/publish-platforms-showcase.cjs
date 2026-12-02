#!/usr/bin/env node
/**
 * Platforms as the HR Conclave deck's IT Development tab (2026-09-28, on
 * request: "whatever we use for HR Conclave for the platforms… named IT
 * Development… I want that theme, the entire theme, here"). Block
 * `project-showcase` (ProjectShowcase.js, identical in both decks):
 *   - paper files on the left that open one at a time;
 *   - a desk rig whose monitor plays each product's screen recording;
 *   - "Open website", which puts the live site in the monitor;
 *   - the open product's name set large behind the rig.
 * The stylesheet's `.ps-` rules are the same in both decks except for colour:
 * this deck's copy went through the five-colours pass, so it wears navy and
 * orange.
 *
 * The eight products, their copy, logos, recordings, sites and demo logins are
 * read from HR Conclave's own store (Torii's IT Development row), so nothing is
 * retyped; every logo and film is already in this deck's uploads. The brand in
 * the corner is this deck's: the Nagarjuna emblem the pane's rail uses, with
 * the row's own title "Built to Deliver" behind the rig when no file is open.
 * The platforms block it replaces is whole in backups/db-before-platforms-showcase-*.
 *
 *   node tools/publish-platforms-showcase.cjs
 */
const fs = require('fs');
const path = require('path');
const http = require('http');

const ROOT = path.resolve(__dirname, '..');
const DB = path.join(ROOT, 'backend/data/db.json');
const HRC_DB = path.resolve(ROOT, '../HR Conclave Presentation/backend/data/db.json');
const BACKUPS = path.join(ROOT, 'backend/data/backups');
const HOST = { host: '127.0.0.1', port: Number(process.env.PORT) || 4174 };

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
  const hrc = JSON.parse(fs.readFileSync(HRC_DB, 'utf8'))
    .sections.find((s) => s.orgId === 'torii' && s.key === 'it-development')
    ?.blocks.find((b) => b.type === 'project-showcase');
  if (!hrc) throw new Error('no IT Development showcase in the HR Conclave deck');
  for (const p of hrc.projects) {
    for (const f of [p.logo, p.media?.src].filter(Boolean)) {
      if (!fs.existsSync(path.join(ROOT, 'backend/uploads', f))) throw new Error(`missing uploads/${f}`);
    }
  }
  const db = JSON.parse(fs.readFileSync(DB, 'utf8'));
  const section = db.sections.find((s) => s.orgId === 'technical-hub' && s.key === 'platforms');
  if (!section) throw new Error('no Platforms section');

  const { id, ...rest } = hrc;
  const block = {
    ...rest,
    layout: { x: 0, y: 0, w: 12, h: 15 },
    brand: 'Nagarjuna Group',
    logo: 'ngi-mark-9aef6887fa474ef2.png',
    defaultTitle: section.title || 'Built to Deliver',
  };

  fs.mkdirSync(BACKUPS, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  fs.copyFileSync(DB, path.join(BACKUPS, `db-before-platforms-showcase-${stamp}.json`));
  const admin = (await request('POST', '/api/auth/login', {
    email: process.env.ADMIN_EMAIL || 'ngi@admin.com',
    password: process.env.ADMIN_PASSWORD || 'ngi@123',
  })).setCookie.match(/op_session=([^;]+)/)[1];
  const back = (await request('PATCH', `/api/sections/${section.id}`, { blocks: [block] }, admin)).json;
  const got = (back.section || back).blocks[0];
  if (got?.type !== 'project-showcase') throw new Error('normalised away');
  console.log(`  ${section.title}: project-showcase, ${got.projects.length} products: ${got.projects.map((p) => p.name).join(', ')}`);
  console.log(`  brand ${got.brand} (${got.logo}), idle title "${got.defaultTitle}"`);
})().catch((e) => { console.error('  ERROR ' + e.message); process.exitCode = 1; });

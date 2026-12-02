#!/usr/bin/env node
/**
 * Platforms in the deck's own theme (2026-09-28, on request: "you have copy
 * pasted the entire thing… I want only those projects [we showed before]… I
 * don't want the colour thing… redesign that using our theme").
 *
 * Restores the Platforms row's own `platforms` block, the five products it
 * always carried (MYNA, OwlCoder, Torii Minds & JPath, AI Engineer LMS, TAG)
 * with their lines, recordings, sites, views and demo logins, from the backup
 * taken before the HR Conclave showcase went on (db-before-platforms-showcase-*),
 * and sets `theme: 'ngi'`, which PlatformsNgi.js draws. The one change to the
 * content: each product's logo is the product's own file supplied for the
 * showcase (uploads/Showcase/logos/), because three of the old
 * platform-logos paths never matched a file on disk.
 * The showcase it replaces is whole in backups/db-before-platforms-ngi-*.
 *
 *   node tools/publish-platforms-ngi.cjs
 */
const fs = require('fs');
const path = require('path');
const http = require('http');

const ROOT = path.resolve(__dirname, '..');
const DB = path.join(ROOT, 'backend/data/db.json');
const BACKUPS = path.join(ROOT, 'backend/data/backups');
const HOST = { host: '127.0.0.1', port: Number(process.env.PORT) || 4174 };
const LOGOS = {
  MYNA: 'Showcase/logos/myna.png',
  OwlCoder: 'Showcase/logos/owlcoder.png',
  'Torii Minds & JPath': 'Showcase/logos/jpath.png',
  'AI Engineer LMS': 'Showcase/logos/ai-ready-engineer.png',
  TAG: 'Showcase/logos/tag.png',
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
  const section = db.sections.find((s) => s.orgId === 'technical-hub' && s.key === 'platforms');
  if (!section) throw new Error('no Platforms section');
  const file = fs.readdirSync(BACKUPS).filter((f) => f.startsWith('db-before-platforms-showcase-')).sort()[0];
  if (!file) throw new Error('no db-before-platforms-showcase-* backup to restore from');
  const old = JSON.parse(fs.readFileSync(path.join(BACKUPS, file), 'utf8'))
    .sections.find((s) => s.id === section.id)?.blocks.find((b) => b.type === 'platforms');
  if (!old) throw new Error(`${file} holds no platforms block`);

  const block = {
    ...old,
    theme: 'ngi',
    items: old.items.map((p) => {
      const logo = LOGOS[p.name];
      if (logo && !fs.existsSync(path.join(ROOT, 'backend/uploads', logo))) throw new Error(`missing uploads/${logo}`);
      return { ...p, logo: logo || p.logo };
    }),
  };
  for (const p of block.items) {
    for (const f of [p.shot, ...(p.views || []).map((v) => v.shot)].filter(Boolean)) {
      if (!fs.existsSync(path.join(ROOT, 'backend/uploads/platforms', `${f}.mp4`))) console.warn(`  no recording platforms/${f}.mp4`);
    }
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  fs.copyFileSync(DB, path.join(BACKUPS, `db-before-platforms-ngi-${stamp}.json`));
  const admin = (await request('POST', '/api/auth/login', {
    email: process.env.ADMIN_EMAIL || 'ngi@admin.com',
    password: process.env.ADMIN_PASSWORD || 'ngi@123',
  })).setCookie.match(/op_session=([^;]+)/)[1];
  const back = (await request('PATCH', `/api/sections/${section.id}`, { blocks: [block] }, admin)).json;
  const got = (back.section || back).blocks[0];
  if (got?.type !== 'platforms' || got.theme !== 'ngi') throw new Error('theme normalised away: restart the server');
  console.log(`  restored from ${file}: ${got.items.map((p) => `${p.name}${p.views.length ? ` (${p.views.map((v) => v.label).join('/')})` : ''}`).join(', ')}`);
})().catch((e) => { console.error('  ERROR ' + e.message); process.exitCode = 1; });

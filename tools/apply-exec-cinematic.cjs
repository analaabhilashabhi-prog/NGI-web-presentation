#!/usr/bin/env node
/**
 * Executive Summary's brand film gets the Bengaluru tab's opening (2026-09-25,
 * on request: "that exact kind of entrance animation and the text animation…
 * and the black box"). Sets `cinematic: true` on the film tab's hero, which
 * HeroBox and `.hero--cinematic` turn into letterbox bars, grain, a slow
 * push-in, the kicker rising, the heading letter by letter and the paragraph
 * last. `--clear` sets it back to false and the hero is as it was.
 *
 *   node tools/apply-exec-cinematic.cjs [--clear]
 */
const fs = require('fs');
const path = require('path');
const http = require('http');

const ROOT = path.resolve(__dirname, '..');
const DB = path.join(ROOT, 'backend/data/db.json');
const BACKUPS = path.join(ROOT, 'backend/data/backups');
const HOST = { host: '127.0.0.1', port: Number(process.env.PORT) || 4174 };
const ON = !process.argv.includes('--clear');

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
  const section = db.sections.find((s) => s.orgId === 'technical-hub' && s.key === 'company-profile');
  if (!section) throw new Error('no Executive Summary section');
  const blocks = JSON.parse(JSON.stringify(section.blocks));
  const tab = (blocks[0].tabs || []).find((t) => t.kind === 'hero' && t.hero);
  if (!tab) throw new Error('no film tab on Executive Summary');
  tab.hero.cinematic = ON;

  fs.mkdirSync(BACKUPS, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  fs.copyFileSync(DB, path.join(BACKUPS, `db-before-exec-cinematic-${stamp}.json`));

  const admin = (await request('POST', '/api/auth/login', {
    email: process.env.ADMIN_EMAIL || 'ngi@admin.com',
    password: process.env.ADMIN_PASSWORD || 'ngi@123',
  })).setCookie.match(/op_session=([^;]+)/)[1];
  const back = (await request('PATCH', `/api/sections/${section.id}`, { blocks }, admin)).json;
  const got = (back.section || back).blocks[0].tabs.find((t) => t.kind === 'hero').hero.cinematic;
  if (got !== ON) throw new Error(`read back cinematic=${got} — restart the server so the schema knows it`);
  console.log(`  Executive Summary film: cinematic ${ON ? 'on' : 'off'}`);
})().catch((e) => { console.error('  ERROR ' + e.message); process.exitCode = 1; });

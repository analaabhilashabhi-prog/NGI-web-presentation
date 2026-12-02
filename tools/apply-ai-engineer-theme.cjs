#!/usr/bin/env node
/**
 * AI Ready Engineer in the deck's own theme (2026-09-25, on request: "redesign
 * that AI ready engineer tab entirely… same information… based on our color
 * theme… icons… entrance animations, hover effects"). Sets `theme: 'ngi'` on
 * the course-deck block, which AiEngineer.js draws; every word, figure, photo
 * and chapter stays exactly as stored. The one addition is the two partners'
 * official lockups, already in uploads/Claude/ (supplied 2026-09-18), in
 * place of their names in type.
 *
 *   node tools/apply-ai-engineer-theme.cjs          # the new theme
 *   node tools/apply-ai-engineer-theme.cjs --clear  # back to the original
 */
const fs = require('fs');
const path = require('path');
const http = require('http');

const ROOT = path.resolve(__dirname, '..');
const DB = path.join(ROOT, 'backend/data/db.json');
const BACKUPS = path.join(ROOT, 'backend/data/backups');
const HOST = { host: '127.0.0.1', port: Number(process.env.PORT) || 4174 };
const CLEAR = process.argv.includes('--clear');
const LOGOS = {
  'Claude Partner Network': 'Claude/claude-partner-network.jpeg',
  'OpenAI Select Partner': 'Claude/openai-select-partner.jpeg',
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
  const section = db.sections.find((s) => s.orgId === 'technical-hub' && s.key === 'ai-ready-engineer');
  if (!section) throw new Error('no AI Ready Engineer section');
  const blocks = JSON.parse(JSON.stringify(section.blocks));
  const deck = blocks.find((b) => b.type === 'course-deck');
  if (!deck) throw new Error('no course-deck block');
  deck.theme = CLEAR ? '' : 'ngi';
  /* The programme's mark: the first run of this tool lost it, because the
     schema did not carry `logo` yet. */
  if (!deck.logo && fs.existsSync(path.join(ROOT, 'backend/uploads/are/ai-ready-engineer-logo.png'))) deck.logo = 'are/ai-ready-engineer-logo.png';
  if (!CLEAR) {
    for (const p of deck.partners || []) {
      if (LOGOS[p.name] && fs.existsSync(path.join(ROOT, 'backend/uploads', LOGOS[p.name]))) p.logo = LOGOS[p.name];
    }
  }
  fs.mkdirSync(BACKUPS, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  fs.copyFileSync(DB, path.join(BACKUPS, `db-before-ai-engineer-theme-${stamp}.json`));
  const admin = (await request('POST', '/api/auth/login', {
    email: process.env.ADMIN_EMAIL || 'ngi@admin.com',
    password: process.env.ADMIN_PASSWORD || 'ngi@123',
  })).setCookie.match(/op_session=([^;]+)/)[1];
  const back = (await request('PATCH', `/api/sections/${section.id}`, { blocks }, admin)).json;
  const got = (back.section || back).blocks.find((b) => b.type === 'course-deck');
  if ((got.theme || '') !== deck.theme) throw new Error('theme normalised away: restart the server');
  console.log(`  theme '${got.theme}', ${got.frames.length} chapters, partners: ${got.partners.map((p) => p.logo || p.name).join(', ')}`);
})().catch((e) => { console.error('  ERROR ' + e.message); process.exitCode = 1; });

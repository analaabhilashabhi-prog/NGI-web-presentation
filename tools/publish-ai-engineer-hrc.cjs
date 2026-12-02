#!/usr/bin/env node
/**
 * AI Ready Engineer as the HR Conclave deck has it, in this deck's theme, plus
 * "Why it stands out" (2026-09-28, on request: "whatever stuff we have shown in
 * the AI Ready Engineer [of the HR Conclave presentation] I want reflected
 * here… in our theme… only four slides: the AI Ready Engineer first slide, the
 * curriculum, why it stands out… and the Claude Certified Architect team… the
 * certification badge in the modules… add the GitHub badge also").
 *
 * The four views, in order:
 *   1. the cover, as HR Conclave's: Offline · Classroom Training, 50+ AI tools
 *      & platforms, 300+ Hours of Training; the Claude, OpenAI and Sarvam
 *      partner lockups; no credential plate (HR Conclave moved it to the
 *      modules frame);
 *   2. the curriculum, 16 modules, carrying the Claude Certified Associate and
 *      the GitHub badge;
 *   3. Why it stands out, the six cards, carrying the same two badges;
 *   4. the Claude Certified Architect Team, the ten trainers, the Architect
 *      badge beside the heading (HR Conclave's title and badge).
 * "What a student walks away with", "What the campus gains" and the close are
 * gone; the whole block before this is in backups/db-before-ai-engineer-hrc-*.
 *
 * The cover's figures and partners are read from HR Conclave's own store, so
 * nothing is retyped. Every badge file was already in both decks' uploads.
 * The GitHub badge is certifications/badges/github-foundations-certification
 * .png, the only GitHub credential badge in either deck; it reads "GitHub
 * Admin · Certification Program".
 *
 *   node tools/publish-ai-engineer-hrc.cjs
 */
const fs = require('fs');
const path = require('path');
const http = require('http');

const ROOT = path.resolve(__dirname, '..');
const DB = path.join(ROOT, 'backend/data/db.json');
const HRC_DB = path.resolve(ROOT, '../HR Conclave Presentation/backend/data/db.json');
const BACKUPS = path.join(ROOT, 'backend/data/backups');
const HOST = { host: '127.0.0.1', port: Number(process.env.PORT) || 4174 };

const CLAUDE_ASSOCIATE = { src: 'Claude/claude-certified-associate.png', alt: 'Claude Certified Associate' };
const GITHUB = { src: 'certifications/badges/github-foundations-certification.png', alt: 'GitHub Certification' };
const ARCHITECT = 'Claude/claude-certified-architect.png';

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
  for (const f of [CLAUDE_ASSOCIATE.src, GITHUB.src, ARCHITECT]) {
    if (!fs.existsSync(path.join(ROOT, 'backend/uploads', f))) throw new Error(`missing uploads/${f}`);
  }
  const db = JSON.parse(fs.readFileSync(DB, 'utf8'));
  const section = db.sections.find((s) => s.orgId === 'technical-hub' && s.key === 'ai-ready-engineer');
  if (!section) throw new Error('no AI Ready Engineer section');
  const cur = section.blocks.find((b) => b.type === 'course-deck');

  /* HR Conclave's shown deck is Torii's; its cover and frames are the source. */
  const hrc = JSON.parse(fs.readFileSync(HRC_DB, 'utf8'))
    .sections.find((s) => s.orgId === 'torii' && s.key === 'ai-ready-engineer').blocks.find((b) => b.type === 'course-deck');
  const hrcModules = hrc.frames.find((f) => f.kind === 'modules');
  const hrcPeople = hrc.frames.find((f) => f.kind === 'people');

  /* "Why it stands out" is ours; if a re-run finds it gone, the backup has it. */
  let why = cur.frames.find((f) => f.eyebrow === 'Why it stands out');
  if (!why) {
    const files = fs.readdirSync(BACKUPS).filter((f) => f.startsWith('db-before-ai-engineer-hrc-')).sort();
    for (const file of files) {
      const s = JSON.parse(fs.readFileSync(path.join(BACKUPS, file), 'utf8')).sections.find((x) => x.id === section.id);
      why = s?.blocks[0]?.frames?.find((f) => f.eyebrow === 'Why it stands out');
      if (why) break;
    }
  }
  if (!why) throw new Error('no "Why it stands out" frame to keep');

  const block = {
    ...cur,
    theme: 'ngi',
    eyebrow: hrc.eyebrow,
    titleLines: hrc.titleLines,
    standfirst: hrc.standfirst,
    stats: hrc.stats,
    credential: null,
    partners: hrc.partners,
    frames: [
      { ...hrcModules, badge: '', badgeAlt: '', badges: [CLAUDE_ASSOCIATE, GITHUB] },
      { ...why, badges: [CLAUDE_ASSOCIATE, GITHUB] },
      { ...hrcPeople, badge: ARCHITECT, badgeAlt: 'Claude Certified Architect', badges: [] },
    ],
  };

  fs.mkdirSync(BACKUPS, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  fs.copyFileSync(DB, path.join(BACKUPS, `db-before-ai-engineer-hrc-${stamp}.json`));
  const admin = (await request('POST', '/api/auth/login', {
    email: process.env.ADMIN_EMAIL || 'ngi@admin.com',
    password: process.env.ADMIN_PASSWORD || 'ngi@123',
  })).setCookie.match(/op_session=([^;]+)/)[1];
  const blocks = section.blocks.map((b) => (b.type === 'course-deck' ? block : b));
  const back = (await request('PATCH', `/api/sections/${section.id}`, { blocks }, admin)).json;
  const got = (back.section || back).blocks.find((b) => b.type === 'course-deck');
  if (got.frames[0]?.badges?.length !== 2) throw new Error('badges normalised away: restart the server');
  console.log(`  stats: ${got.stats.map((s) => `${s.value} ${s.label}`).join(' · ')}`);
  console.log(`  partners: ${got.partners.map((p) => p.logo || p.name).join(', ')}`);
  console.log(`  frames: ${got.frames.map((f) => `${f.kind} "${f.title}" [${(f.badges.length ? f.badges.map((b) => b.alt) : [f.badge]).join(', ')}]`).join(' | ')}`);
  console.log(`  logo ${got.logo}, theme ${got.theme}`);
})().catch((e) => { console.error('  ERROR ' + e.message); process.exitCode = 1; });

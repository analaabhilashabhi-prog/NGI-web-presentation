#!/usr/bin/env node
/**
 * NGI's Executive Summary, tabs two and three as bento grids (2026-09-24, on
 * request): Profile of NCET and Vision & Mission, each a heading over white
 * cards with a drawn figure on each, "important information only". Tab one,
 * the brand film, is not touched.
 *
 * Every fact is taken from the two sheets those tabs carried, and nothing is
 * added. Profile's twelve lines become four cards: Autonomous, NBA, NAAC A+,
 * and one card for the recognitions and certifications as labels. Two lines
 * are left off as the least important — the CSI institutional membership and
 * the IEEE student chapter — and stay in the stored sheet, which is kept beside
 * the bento (`kind` back to 'sheet' restores the paper exactly).
 *
 *   node tools/publish-exec-summary-bento.cjs --dry
 *   node tools/publish-exec-summary-bento.cjs
 *
 * The server must have been restarted since `bento` was added to the schema.
 */
const fs = require('fs');
const path = require('path');
const http = require('http');

const ROOT = path.resolve(__dirname, '..');
const DB = path.join(ROOT, 'backend/data/db.json');
const BACKUPS = path.join(ROOT, 'backend/data/backups');
const HOST = { host: '127.0.0.1', port: Number(process.env.PORT) || 4174 };
const ORG = 'technical-hub';
const KEY = 'company-profile';
const DRY = process.argv.includes('--dry');

const BENTOS = {
  'Profile of NCET': {
    eyebrow: 'Accreditation & Recognition',
    title: 'Profile of NCET',
    cells: [
      {
        span: 'one', icon: 'college', accent: 'navy',
        title: 'Autonomous College',
        body: 'Autonomous under **VTU** since 2015-16, renewed for **10 years** to 2031-32.',
      },
      {
        span: 'one', icon: 'certificate', accent: 'orange',
        title: 'NBA Accredited',
        body: 'For **BE CSE** and **BE ECE**.',
      },
      {
        span: 'tall', icon: 'medal', accent: 'both',
        title: 'NAAC A+ Grade',
        body: 'Accredited by NAAC under **Cycle II**.',
      },
      {
        span: 'wide', icon: 'layers', accent: 'both',
        title: 'Recognised & Certified',
        body: 'UGC recognition, three ISO certifications, a **NIRF Innovation** ranking (151 to 300, 2022-23) and a **3 Star** IIC rating (2023-24).',
        chips: ['UGC 2(f)', 'UGC 12(B)', 'IIC 3 Star', 'ISO 9001:2015 QMS', 'ISO 14001:2015 EMS', 'ISO 22000:2018 FSMS'],
      },
    ],
  },
  'Vision & Mission': {
    eyebrow: 'Quality Framework',
    title: 'Vision, Mission and Quality Policy',
    cells: [
      {
        span: 'wide', icon: 'podium', accent: 'orange',
        title: 'Vision',
        body: '**Leadership and Excellence** in Education.',
      },
      {
        span: 'tall', icon: 'compass', accent: 'navy',
        title: 'Mission',
        body: 'To fulfil the vision by imparting **total quality education**, blending **human values** and **academic professionalism**.',
        chips: ['Total quality education', 'Human values', 'Academic professionalism'],
      },
      {
        span: 'wide', icon: 'gear', accent: 'both',
        title: 'Quality Policy',
        body: 'NCET shall be maintained as an **Institution of Excellence** in Engineering, Technology and Management, through **continual improvement** of systems, processes and academic professionalism.',
      },
    ],
  },
};

function request(method, p, body, cookie) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const headers = {};
    if (payload) {
      headers['content-type'] = 'application/json';
      headers['content-length'] = Buffer.byteLength(payload);
    }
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
  /* The stored blocks, off disk — the API's copy is hydrated. */
  const db = JSON.parse(fs.readFileSync(DB, 'utf8'));
  const section = db.sections.find((s) => s.orgId === ORG && s.key === KEY && !s.parentId)
    || db.sections.find((s) => s.key === KEY && !s.parentId);
  if (!section) throw new Error(`no ${KEY} row`);
  const blocks = JSON.parse(JSON.stringify(section.blocks));
  const tabsBlock = blocks.find((b) => b.type === 'paper-tabs');
  if (!tabsBlock) throw new Error(`${section.title} has no paper-tabs block`);

  let changed = 0;
  for (const tab of tabsBlock.tabs) {
    const bento = BENTOS[tab.label];
    if (!bento) { console.log(`  keep      ${tab.label} (${tab.kind})`); continue; }
    tab.kind = 'bento';
    tab.bento = bento;
    changed++;
    console.log(`  bento     ${tab.label}: ${bento.cells.map((c) => `${c.title} [${c.span}/${c.icon}]`).join(' · ')}`);
  }
  if (changed !== 2) throw new Error(`expected to change 2 tabs, changed ${changed}`);
  if (DRY) { console.log('\n  dry run — nothing written'); return; }

  fs.mkdirSync(BACKUPS, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const saved = path.join(BACKUPS, `db-before-exec-bento-${stamp}.json`);
  fs.copyFileSync(DB, saved);
  console.log(`  backup    backend/data/backups/${path.basename(saved)}`);

  const admin = (await request('POST', '/api/auth/login', {
    email: process.env.ADMIN_EMAIL || 'ngi@admin.com',
    password: process.env.ADMIN_PASSWORD || 'ngi@123',
  })).setCookie.match(/op_session=([^;]+)/)[1];

  await request('PATCH', `/api/sections/${section.id}`, { blocks }, admin);

  const back = (await request('GET', `/api/orgs/${ORG}/sections`, null, admin)).json.sections.find((s) => s.id === section.id);
  const got = back.blocks.find((b) => b.type === 'paper-tabs');
  console.log(`  read back ${got.tabs.map((t) => `${t.label}:${t.kind}${t.bento ? `(${t.bento.cells.length})` : ''}${t.sheet ? '+sheet' : ''}`).join('  ')}`);
})().catch((e) => { console.error('  ERROR ' + e.message); process.exitCode = 1; });

#!/usr/bin/env node
/**
 * NGI's Executive Summary becomes three rows of the deck (2026-09-24, on
 * request: "divide these three into three separate tabs… while I'm clicking
 * next they can come… remove that three buttons in the top").
 *
 *   Executive Summary   the brand film, as it was
 *   Profile of NCET     the bento grid        (new row, key ncet-profile)
 *   Vision & Mission    the bento grid        (new row, key vision-mission)
 *
 * Each row holds a `paper-tabs` block with ONE panel, and a single-panel
 * paper-tabs draws no tab bar, so every panel keeps exactly the look it had and
 * the presenter's Next, the arrows and the pane move between them. The new rows
 * go straight after Executive Summary; the rest of the order is read as it
 * stands, never written out here. Re-running finds the new rows by key and
 * updates them rather than adding two more.
 *
 *   node tools/split-exec-summary.cjs --dry
 *   node tools/split-exec-summary.cjs
 */
const fs = require('fs');
const path = require('path');
const http = require('http');

const ROOT = path.resolve(__dirname, '..');
const DB = path.join(ROOT, 'backend/data/db.json');
const BACKUPS = path.join(ROOT, 'backend/data/backups');
const HOST = { host: '127.0.0.1', port: Number(process.env.PORT) || 4174 };
const ORG = 'technical-hub';
const SOURCE = 'company-profile';
const DRY = process.argv.includes('--dry');

/* Which panel becomes which row. The bento's own title is the name set large
   behind its cards, so it is the row's short name. */
const ROWS = [
  { label: 'Profile of NCET', key: 'ncet-profile', title: 'Profile of NCET', iconKey: 'seal-check' },
  { label: 'Vision & Mission', key: 'vision-mission', title: 'Vision & Mission', iconKey: 'compass' },
];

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
  const tops = db.sections.filter((s) => s.orgId === ORG && !s.parentId);
  const source = tops.find((s) => s.key === SOURCE);
  if (!source) throw new Error(`no ${SOURCE} row`);
  const block = JSON.parse(JSON.stringify(source.blocks.find((b) => b.type === 'paper-tabs') || null));
  if (!block) throw new Error('Executive Summary holds no paper-tabs block');

  /* The panels, from the source — or, on a re-run, from the rows made last time. */
  const panel = (label) => block.tabs.find((t) => t.label === label)
    || tops.find((s) => s.key === ROWS.find((r) => r.label === label).key)?.blocks?.[0]?.tabs?.[0];
  const film = block.tabs.find((t) => t.kind === 'hero');
  if (!film) throw new Error('no brand film panel');
  const one = (tab) => ({ type: 'paper-tabs', layout: block.layout || { x: 0, y: 0, w: 12, h: 22 }, wordmark: block.wordmark, tabs: [tab] });

  const plan = ROWS.map((r) => {
    const tab = JSON.parse(JSON.stringify(panel(r.label) || null));
    if (!tab || tab.kind !== 'bento') throw new Error(`no bento panel "${r.label}" — run tools/publish-exec-summary-bento.cjs first`);
    tab.bento.title = r.title;
    return { ...r, block: one(tab), existing: tops.find((s) => s.key === r.key) };
  });

  console.log(`  ${source.title.padEnd(18)} → the brand film alone (${block.tabs.length} panels → 1)`);
  for (const r of plan) console.log(`  ${r.title.padEnd(18)} → ${r.existing ? 'update' : 'create'} row "${r.key}", ${r.block.tabs[0].bento.cells.length} cards, icon ${r.iconKey}`);
  if (DRY) { console.log('\n  dry run — nothing written'); return; }

  fs.mkdirSync(BACKUPS, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const saved = path.join(BACKUPS, `db-before-split-exec-${stamp}.json`);
  fs.copyFileSync(DB, saved);
  console.log(`  backup    backend/data/backups/${path.basename(saved)}`);

  const admin = (await request('POST', '/api/auth/login', {
    email: process.env.ADMIN_EMAIL || 'ngi@admin.com',
    password: process.env.ADMIN_PASSWORD || 'ngi@123',
  })).setCookie.match(/op_session=([^;]+)/)[1];

  const ids = {};
  for (const r of plan) {
    const body = { title: r.title, iconKey: r.iconKey, status: 'published', blocks: [r.block] };
    if (r.existing) {
      await request('PATCH', `/api/sections/${r.existing.id}`, body, admin);
      ids[r.key] = r.existing.id;
    } else {
      const made = (await request('POST', `/api/orgs/${ORG}/sections`, { ...body, key: r.key }, admin)).json;
      ids[r.key] = (made.section || made).id;
    }
  }
  await request('PATCH', `/api/sections/${source.id}`, { blocks: [one(film)] }, admin);

  /* Order: the two new rows straight after Executive Summary, everything else
     where it stands. */
  const all = (await request('GET', `/api/orgs/${ORG}/sections`, null, admin)).json.sections
    .filter((s) => !s.parentId).sort((a, b) => a.order - b.order);
  const newIds = ROWS.map((r) => ids[r.key]);
  const rest = all.filter((s) => !newIds.includes(s.id)).map((s) => s.id);
  const at = rest.indexOf(source.id) + 1;
  const order = [...rest.slice(0, at), ...newIds, ...rest.slice(at)];
  await request('POST', `/api/orgs/${ORG}/sections/reorder`, { order }, admin);

  const back = (await request('GET', `/api/orgs/${ORG}/sections`, null, admin)).json.sections
    .filter((s) => !s.parentId).sort((a, b) => a.order - b.order);
  console.log(`  order     ${back.map((s) => s.title).join(' · ')}`);
  for (const s of back.filter((x) => [source.id, ...newIds].includes(x.id))) {
    const t = s.blocks[0]?.tabs || [];
    console.log(`  read back ${s.title.padEnd(18)} ${s.status} · ${t.length} panel · ${t.map((x) => x.kind).join(',')}`);
  }
})().catch((e) => { console.error('  ERROR ' + e.message); process.exitCode = 1; });

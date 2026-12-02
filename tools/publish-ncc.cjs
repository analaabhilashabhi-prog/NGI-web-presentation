#!/usr/bin/env node
/**
 * Nagarjuna Construction Company — a tab of its own straight after the
 * Executive Summary film (2026-09-24, on request). It is the top of the group's
 * hierarchy — NCC, under it NGI, under NGI the colleges — and this slide is
 * its first beat: the company's mark on the top slab of an isometric stack,
 * its name beside it. What a press on it opens is still to come.
 *
 * Creates the row if it is missing and updates it if not, so a re-run adds
 * nothing; places it after Executive Summary with the rest of the order read
 * as it stands. The mark is the user's own file, filed as
 * uploads/ncc/ncc-logo.png (1582x597, transparent).
 *
 *   node tools/publish-ncc.cjs --dry
 *   node tools/publish-ncc.cjs
 */
const fs = require('fs');
const path = require('path');
const http = require('http');

const ROOT = path.resolve(__dirname, '..');
const DB = path.join(ROOT, 'backend/data/db.json');
const BACKUPS = path.join(ROOT, 'backend/data/backups');
const HOST = { host: '127.0.0.1', port: Number(process.env.PORT) || 4174 };
const ORG = 'technical-hub';
const KEY = 'ncc';
/* After Located in Bengaluru (2026-09-25: Executive Summary, then where we
   are, then the hierarchy). */
const AFTER = 'bengaluru';
const DRY = process.argv.includes('--dry');

const ROW = {
  title: 'Nagarjuna Construction',
  iconKey: 'building',
  status: 'published',
  blocks: [{
    type: 'ncc-hero',
    layout: { x: 0, y: 0, w: 12, h: 15 },
    kicker: 'The parent company',
    title: 'Nagarjuna Construction Company',
    logo: 'ncc/ncc-logo.png',
    logoAlt: 'NCC',
    /* The layered view: the heading and line beside the stack. `about` states
       the hierarchy and nothing more; no facts about the company have been
       supplied yet, so replace it when the user's own words arrive. */
    heading: 'Nagarjuna Group',
    lead: 'One company, one group and every institution in it. Press a layer to open it.',
    about: 'The parent company of the Nagarjuna Group of Institutions. The group, and every college in it, stands under Nagarjuna Construction Company.',
    /* No photographs: the group's view shows its institutions coming out of
       its mark instead (2026-09-24). The schema still takes `photos`. */
    /* The hierarchy under it: the group, and the group's institutions — every
       mark the institution's own file, already in uploads/TrustedBy/. */
    group: { kicker: 'The group', name: 'Nagarjuna Group of Institutions', logo: 'TrustedBy/nagarjuna-group-of-institutions.png' },
    /* The society's leadership beside the group's mark (2026-09-28), from the
       Governance Council's "Profile of the Society" page in the HR Conclave
       deck: the same four members, names and roles as that page sets them.
       The portraits are those assets re-encoded under ncc/leaders/. */
    society: 'Nagarjuna Education Society',
    leaders: [
      { name: 'Sri J V Ranga Raju', role: 'Chairman', photo: 'ncc/leaders/ranga-raju.jpg' },
      { name: 'Smt Sridevi Ranga Raju', role: 'Founder Member', photo: 'ncc/leaders/sridevi-ranga-raju.jpg' },
      { name: 'Sri J Chaitanya Varma', role: 'Secretary', photo: 'ncc/leaders/chaitanya-varma.jpg' },
      { name: 'Smt Bhanu Chaitanya', role: 'COO', photo: 'ncc/leaders/bhanu-chaitanya.jpg' },
    ],
    institutions: [
      { name: 'Nagarjuna College of Engineering & Technology', logo: 'TrustedBy/nagarjuna-college-of-engineering-and-technology.png', href: '#/o/technical-hub/ncet-profile' },
      { name: 'Nagarjuna College of Management Studies', logo: 'TrustedBy/nagarjuna-college-of-management-studies.png' },
      { name: 'Nagarjuna Degree College', logo: 'TrustedBy/nagarjuna-degree-college.png' },
      { name: 'Nagarjuna Pre-University College', logo: 'TrustedBy/nagarjuna-pre-university-college.png' },
      { name: 'Nagarjuna Vidyaniketan', logo: 'TrustedBy/nagarjuna-vidyaniketan.png' },
    ],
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
  if (!fs.existsSync(path.join(ROOT, 'backend/uploads/ncc/ncc-logo.png'))) throw new Error('uploads/ncc/ncc-logo.png is missing');
  const db = JSON.parse(fs.readFileSync(DB, 'utf8'));
  const existing = db.sections.find((s) => s.orgId === ORG && s.key === KEY);
  console.log(`  ${existing ? 'update' : 'create'}  "${ROW.title}" (key ${KEY}) after ${AFTER}`);
  if (DRY) { console.log('\n  dry run — nothing written'); return; }

  fs.mkdirSync(BACKUPS, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  fs.copyFileSync(DB, path.join(BACKUPS, `db-before-ncc-${stamp}.json`));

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
  console.log(`  read back ${got.blocks[0]?.type}${got.blocks[0]?.type === 'ncc-hero' ? '' : '  !! NORMALISED AWAY — restart the server'}, logo ${got.blocks[0]?.logo}`);
})().catch((e) => { console.error('  ERROR ' + e.message); process.exitCode = 1; });

#!/usr/bin/env node
/**
 * Profile of NCET: the four awarding bodies' own marks on its cards
 * (2026-09-25, on request: "this information to be shown by logos… every logo
 * need to look exactly same size… good placement over the cards").
 *
 * The files are the user's, from Downloads, filed under uploads/accreditation/
 * (the untouched originals beside them as raw-*.png). NBA was cropped to its
 * ink and NAAC to its round seal, with crop-image.cjs so the transparency
 * survives; AICTE and UGC were already tight. One mark per card:
 *   Autonomous College      AICTE  (its line gains "Approved by AICTE", the
 *                                    fact the user's own slide states)
 *   NBA Accredited          NBA
 *   NAAC A+ Grade           NAAC   (the seal)
 *   Recognised & Certified  UGC
 * The card draws the mark on a plate in place of its figure (BentoPanel
 * logoPlate); `--clear` takes the marks off and the figures come back.
 *
 *   node tools/apply-profile-logos.cjs [--dry] [--clear]
 */
const fs = require('fs');
const path = require('path');
const http = require('http');

const ROOT = path.resolve(__dirname, '..');
const DB = path.join(ROOT, 'backend/data/db.json');
const BACKUPS = path.join(ROOT, 'backend/data/backups');
const HOST = { host: '127.0.0.1', port: Number(process.env.PORT) || 4174 };
const DRY = process.argv.includes('--dry');
const CLEAR = process.argv.includes('--clear');

/* By card title, which is what the cards are told apart by. */
const LOGOS = {
  'Autonomous College': { logo: 'accreditation/aicte.png', logoAlt: 'AICTE, All India Council for Technical Education' },
  'NBA Accredited': { logo: 'accreditation/nba.png', logoAlt: 'NBA, National Board of Accreditation' },
  'NAAC A+ Grade': { logo: 'accreditation/naac-seal.png', logoAlt: 'NAAC, National Assessment and Accreditation Council' },
  'Recognised & Certified': { logo: 'accreditation/ugc.png', logoAlt: 'UGC, University Grants Commission' },
};
const AICTE_LINE = ' Approved by **AICTE**.';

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
  const section = db.sections.find((s) => s.orgId === 'technical-hub' && s.key === 'ncet-profile');
  if (!section) throw new Error('no Profile of NCET section');
  const blocks = JSON.parse(JSON.stringify(section.blocks));
  const tab = (blocks[0].tabs || []).find((t) => t.kind === 'bento');
  if (!tab) throw new Error('no bento tab on Profile of NCET');

  for (const cell of tab.bento.cells) {
    const want = LOGOS[cell.title];
    if (!want) continue;
    if (!CLEAR && !fs.existsSync(path.join(ROOT, 'backend/uploads', want.logo))) throw new Error(`missing uploads/${want.logo}`);
    cell.logo = CLEAR ? '' : want.logo;
    cell.logoAlt = CLEAR ? '' : want.logoAlt;
    if (cell.title === 'Autonomous College') {
      cell.body = cell.body.replace(AICTE_LINE, '');
      if (!CLEAR) cell.body += AICTE_LINE;
    }
    console.log(`  ${cell.title.padEnd(24)} ${cell.logo || '(figure)'}`);
  }
  if (DRY) { console.log('\n  dry run — nothing written'); return; }

  fs.mkdirSync(BACKUPS, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  fs.copyFileSync(DB, path.join(BACKUPS, `db-before-profile-logos-${stamp}.json`));

  const admin = (await request('POST', '/api/auth/login', {
    email: process.env.ADMIN_EMAIL || 'ngi@admin.com',
    password: process.env.ADMIN_PASSWORD || 'ngi@123',
  })).setCookie.match(/op_session=([^;]+)/)[1];
  const back = (await request('PATCH', `/api/sections/${section.id}`, { blocks }, admin)).json;
  const got = ((back.section || back).blocks[0].tabs.find((t) => t.kind === 'bento').bento.cells || []).filter((c) => c.logo).length;
  if (!CLEAR && got !== Object.keys(LOGOS).length) throw new Error(`read back ${got} logos — restart the server so the schema knows \`logo\``);
  console.log(`\n  ${CLEAR ? 'cleared' : `${got} logos set`}`);
})().catch((e) => { console.error('  ERROR ' + e.message); process.exitCode = 1; });

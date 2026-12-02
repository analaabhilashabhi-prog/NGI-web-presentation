/**
 * Removes the Torii organization from THIS copy of the deck.
 *
 *   node tools/drop-torii.cjs [--dry]
 *
 * This folder is the NGI deck, split off from the shared repository on
 * 2026-09-23 so it can be handed to Nagarjuna on its own ("NGI code stays
 * there, Torii stays here"). The store it was cloned with holds both decks;
 * this takes Torii's organization and all of its sections out, so that what
 * Nagarjuna receives is NGI's deck and nothing else. It is `drop-ncet.cjs`
 * with the organization changed and no rename — NGI's tab already says what
 * it should.
 *
 * **Stop the server first.** The store is held in memory and written back on
 * every change, so an edit made to `db.json` under a running server is lost
 * the next time anything is published. This edits the file directly because
 * there is no DELETE route for an organization.
 *
 * WHAT STAYS
 * ----------
 * The backup, which is the way back. Torii's palette stays in
 * `config/themes.js`, unused. And Torii's photographs stay in `uploads/`:
 * assets are shared across organizations and there is no delete route for
 * them; a wrong guess deleting media is unrecoverable and an unused file is
 * only bytes. The count of files no NGI section references is printed so the
 * decision can be made deliberately later, not by accident now.
 */
const fs = require('fs');
const path = require('path');
const http = require('http');

const ROOT = path.resolve(__dirname, '..');
const DB = path.join(ROOT, 'backend/data/db.json');
const BACKUPS = path.join(ROOT, 'backend/data/backups');

const DRY = process.argv.includes('--dry');
const DROP = 'torii';
const KEEP = 'technical-hub';

/** Every assetId reachable from a set of sections. */
function assetsOf(sections) {
  const ids = new Set();
  const walk = (v) => {
    if (!v) return;
    if (Array.isArray(v)) return v.forEach(walk);
    if (typeof v !== 'object') return;
    for (const [k, x] of Object.entries(v)) {
      if (k === 'assetId' && typeof x === 'string') ids.add(x);
      else if (k === 'assetIds' && Array.isArray(x)) x.forEach((i) => ids.add(i));
      else walk(x);
    }
  };
  sections.forEach((s) => walk(s.blocks));
  return ids;
}

(async () => {
  /* A running server would write its own copy back over this one. */
  const up = await new Promise((resolve) => {
    const req = http.get({ host: '127.0.0.1', port: Number(process.env.PORT) || 4174, path: '/', timeout: 1500 }, (r) => { r.resume(); resolve(true); });
    req.on('error', () => resolve(false));
    req.on('timeout', () => { req.destroy(); resolve(false); });
  });
  if (up && !DRY) throw new Error('the server is running — stop it first, or this edit will be overwritten');

  const db = JSON.parse(fs.readFileSync(DB, 'utf8'));
  const org = db.organizations.find((o) => o.id === DROP);
  const keep = db.organizations.find((o) => o.id === KEEP);
  if (!keep) throw new Error(`no "${KEEP}" organization to keep`);
  if (!org) console.log(`  "${DROP}" is already gone`);

  const doomed = db.sections.filter((s) => s.orgId === DROP);
  const top = doomed.filter((s) => !s.parentId);
  console.log(`  ${DROP}: ${doomed.length} sections (${top.length} rows + ${doomed.length - top.length} pages under them)`);
  top.sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .forEach((s) => console.log(`     ${String(s.order).padStart(3)}  ${JSON.stringify(s.title)}`));

  /* Nothing else may point at it. Sessions are runtime state and are simply
     cleared — a fresh copy signs everyone out, which is right for a hand-over. */
  db.sessions = [];
  const blob = JSON.stringify({ users: db.users, templates: db.templates });
  if (blob.includes(`"orgId":"${DROP}"`) || blob.includes(`"${DROP}"`)) throw new Error('a user or template still references it — stopping');

  const mine = assetsOf(doomed);
  const others = assetsOf(db.sections.filter((s) => s.orgId !== DROP));
  const orphaned = [...mine].filter((id) => !others.has(id));
  console.log(`  assets: ${mine.size} referenced by Torii, ${orphaned.length} of them by no other deck — left in the library, see the note above`);
  console.log(`  organizations after: ${db.organizations.filter((o) => o.id !== DROP).map((o) => o.id).join(', ')}`);
  if (DRY) { console.log('\n  dry run — nothing written'); return; }

  fs.mkdirSync(BACKUPS, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const saved = path.join(BACKUPS, `db-before-drop-torii-${stamp}.json`);
  fs.copyFileSync(DB, saved);
  JSON.parse(fs.readFileSync(saved, 'utf8'));
  console.log(`\n  backup  backend/data/backups/${path.basename(saved)}`);

  db.organizations = db.organizations.filter((o) => o.id !== DROP);
  db.sections = db.sections.filter((s) => s.orgId !== DROP);
  keep.updatedAt = new Date().toISOString();
  db.organizations.sort((a, b) => (a.order ?? 0) - (b.order ?? 0)).forEach((o, i) => { o.order = i; });

  fs.writeFileSync(DB, `${JSON.stringify(db, null, 2)}\n`);
  const back = JSON.parse(fs.readFileSync(DB, 'utf8'));
  console.log(`  written: ${back.organizations.length} organization(s) (${back.organizations.map((o) => `${o.id} "${o.shortName}" order ${o.order}`).join(' · ')})`);
  console.log(`  sections: ${back.sections.length} left, ${back.sections.filter((s) => s.orgId === DROP).length} still on "${DROP}"`);
})().catch((e) => { console.error('  ERROR ' + e.message); process.exitCode = 1; });

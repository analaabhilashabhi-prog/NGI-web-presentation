#!/usr/bin/env node
/**
 * Builds a clean, browsable folder structure at the project root:
 *
 *   Videos/<NN Section Name>/<optional category>/<file>.mp4
 *   Photos/<NN Section Name>/<optional category>/<file>.jpg
 *
 * one row per numbered slide, in the order the deck actually presents them,
 * with a subfolder per category on any slide that has named categories
 * (a stream-gallery's groups, a topic-page card's own films, and so on).
 *
 * These are NOT copies. Each entry is a Windows hard link — a second name for
 * the same bytes already sitting in `backend/uploads/`. Nothing is duplicated
 * on disk, and the live deck is completely untouched: it still reads
 * `backend/uploads/` by the exact paths stored in `backend/data/db.json`,
 * and this script never writes to that file or that folder.
 *
 * Only media the deck actually shows is linked — walked the same way
 * `backend/src/services/media-manifest.service.js` walks a section, so a
 * leftover or unreferenced file (there are hundreds, mostly Torii's) never
 * appears here. That is what keeps this readable rather than a second copy
 * of the whole uploads folder.
 *
 * Safe to re-run any time content is republished: it deletes only the
 * Videos/, Photos/ and Code/ folders it created itself (each carries a
 * `.media-library-generated` marker, and the script refuses to touch a
 * folder of that name that lacks one) and rebuilds them from scratch.
 *
 *   node tools/build-media-library.cjs
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const DB_FILE = path.join(ROOT, 'backend', 'data', 'db.json');
const UPLOADS_DIR = path.join(ROOT, 'backend', 'uploads');
const VIDEOS_DIR = path.join(ROOT, 'Videos');
const PHOTOS_DIR = path.join(ROOT, 'Photos');
const CODE_DIR = path.join(ROOT, 'Code');
const MARKER = '.media-library-generated';
const ORG_ID = 'technical-hub';

const IMAGE = /\.(png|jpe?g|webp|gif|svg|avif)$/i;
const VIDEO = /\.(mp4|webm|mov|avi|mkv)$/i;
/* Same fallback folders the server tries when a stored path resolves
   against neither the uploads root nor the block's own `base` — kept in
   step with media-manifest.service.js. */
const PREFIXES = ['coe', 'certifications', 'coepics', 'platform-logos', 'platforms'];
/* A field the walker never enters: a stream-gallery's landing carries small
   thumbnail copies of photos already linked under their real categories, and
   walking it would link every one a second time as a fake "intro" category. */
const SKIP_KEYS = new Set(['intro']);
/* An array under one of these keys marks its parent object as a genuine
   group of media — worth a subfolder of its own — rather than a data card
   that merely carries one accompanying picture (a leader's portrait, an
   institution's logo). Distinguishing the two is what keeps the library from
   growing a subfolder for every four-line "leaders" or "institutions" array. */
const GROUP_KEYS = ['items', 'photos', 'films', 'tiles', 'groups', 'cards', 'kids'];

function safe(name) {
  const s = String(name ?? '').replace(/[<>:"/\\|?*\x00-\x1F]/g, ' ').replace(/\s+/g, ' ').trim().replace(/[. ]+$/, '');
  return s || 'Untitled';
}

/* ---- the same file index and reference resolver the server uses ---- */
function buildFileIndex() {
  const files = new Set();
  (function walk(dir, prefix) {
    let entries = [];
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const entry of entries) {
      const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) { if (rel === 'originals') continue; walk(path.join(dir, entry.name), rel); }
      else files.add(rel);
    }
  })(UPLOADS_DIR, '');
  return files;
}

function resolveRef(files, ref, base) {
  const raw = String(ref || '').replace(/^\/?uploads\//, '').replace(/^\/+/, '').split(/[#?]/)[0];
  if (!raw) return null;
  const tries = [raw];
  if (base) tries.push(`${base}/${raw}`);
  for (const p of PREFIXES) tries.push(`${p}/${raw}`);
  for (const candidate of tries) if (files.has(candidate)) return candidate;
  return null;
}

/* ---- collect every referenced file in a section, with a folder path ---- */
function collectSection(files, assetsById, section, sectionName) {
  const found = []; // { rel, folder: string[] }
  const seen = new Set();
  const add = (ref, base, folder) => {
    if (!ref || typeof ref !== 'string') return;
    const clean = ref.split(/[#?]/)[0];
    const isMedia = IMAGE.test(clean) || VIDEO.test(clean);
    if (!isMedia) return;
    const hit = resolveRef(files, ref, base);
    if (!hit) return;
    const key = folder.join('/') + '|' + hit;
    if (seen.has(key)) return;
    seen.add(key);
    found.push({ rel: hit, folder: folder.slice() });
  };

  const walk = (node, base, folder) => {
    if (typeof node === 'string') return add(node, base, folder);
    if (Array.isArray(node)) { node.forEach((n) => walk(n, base, folder)); return; }
    if (!node || typeof node !== 'object') return;
    const base2 = typeof node.base === 'string' && node.base ? node.base.replace(/^\/+|\/+$/g, '') : base;
    const isGroup = GROUP_KEYS.some((k) => Array.isArray(node[k]) && node[k].length);
    const label = typeof node.name === 'string' && node.name ? node.name : (typeof node.title === 'string' && node.title ? node.title : null);
    /* A block's own title is often the same word as its section's — a
       topic page's block is titled "Torii Minds" on the "Torii Minds" row —
       and pushing it as a subfolder would just repeat the folder it is
       already in. Only a genuinely different name earns a new segment. */
    const cleanLabel = label ? safe(label) : null;
    /* Compared against whichever folder this media would actually land in —
       the nearest group above it, or (at the top of a block) the section's
       own row name, which is the folder main() will place it under. */
    const ambient = folder.length ? folder[folder.length - 1] : sectionName;
    const repeatsFolder = cleanLabel && ambient && ambient.toLowerCase() === cleanLabel.toLowerCase();
    const folder2 = isGroup && cleanLabel && !repeatsFolder ? [...folder, cleanLabel] : folder;
    for (const [key, value] of Object.entries(node)) {
      if (SKIP_KEYS.has(key)) continue;
      if (/assetId$/i.test(key) && typeof value === 'string') {
        const asset = assetsById.get(value);
        const url = asset && (asset.path || asset.fileName || asset.file || asset.url);
        if (url) add(url, base2, folder2);
      } else if (/assetIds$/i.test(key) && Array.isArray(value)) {
        for (const id of value) {
          const asset = assetsById.get(id);
          const url = asset && (asset.path || asset.fileName || asset.file || asset.url);
          if (url) add(url, base2, folder2);
        }
      } else {
        walk(value, base2, folder2);
      }
    }
  };

  if (section.backdrop) add(section.backdrop, null, []);
  for (const block of section.blocks || []) {
    const base = typeof block.base === 'string' && block.base ? block.base.replace(/^\/+|\/+$/g, '')
      : (block.type === 'placement-wall' ? 'Placements' : null);
    walk(block, base, []);
  }
  return found;
}

/* ---- link one file, without ever overwriting something already there ---- */
function linkOne(destRoot, rel, folder, stats) {
  const src = path.join(UPLOADS_DIR, ...rel.split('/'));
  const dir = path.join(destRoot, ...folder);
  const base = path.basename(rel);
  fs.mkdirSync(dir, { recursive: true });
  let dest = path.join(dir, base);
  let n = 2;
  const ext = path.extname(base);
  const stem = base.slice(0, base.length - ext.length);
  while (fs.existsSync(dest)) {
    try {
      const a = fs.statSync(src), b = fs.statSync(dest);
      if (a.dev === b.dev && a.ino === b.ino) return; // same file, already linked here
    } catch { /* fall through to a new name */ }
    dest = path.join(dir, `${stem} (${n++})${ext}`);
  }
  try {
    fs.linkSync(src, dest);
    stats.linked += 1;
  } catch (err) {
    stats.failed.push(`${rel} -> ${dest}: ${err.message}`);
  }
}

/* ---- refuse to remove anything this script did not create itself ---- */
function clearGenerated(dir) {
  if (!fs.existsSync(dir)) return;
  if (!fs.existsSync(path.join(dir, MARKER))) {
    console.error(`! ${dir} already exists and was not made by this script — left untouched. Move or rename it first.`);
    return false;
  }
  fs.rmSync(dir, { recursive: true, force: true });
  return true;
}

function main() {
  const db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  const assetsById = new Map((db.assets || []).map((a) => [a.id, a]));
  const sections = db.sections.filter((s) => s.orgId === ORG_ID).sort((a, b) => a.order - b.order);
  const files = buildFileIndex();

  for (const dir of [VIDEOS_DIR, PHOTOS_DIR, CODE_DIR]) {
    if (fs.existsSync(dir) && clearGenerated(dir) === false) return;
  }
  fs.mkdirSync(VIDEOS_DIR, { recursive: true }); fs.writeFileSync(path.join(VIDEOS_DIR, MARKER), '');
  fs.mkdirSync(PHOTOS_DIR, { recursive: true }); fs.writeFileSync(path.join(PHOTOS_DIR, MARKER), '');
  fs.mkdirSync(CODE_DIR, { recursive: true }); fs.writeFileSync(path.join(CODE_DIR, MARKER), '');

  const stats = { linked: 0, failed: [], sections: 0 };
  const folderNameOf = new Map(); // section.id -> its own numbered folder name
  let n = 0;
  for (const section of sections) {
    if (section.parentId) continue;
    n += 1;
    folderNameOf.set(section.id, `${String(n).padStart(2, '0')} ${safe(section.title || section.key)}`);
  }
  for (const section of sections) {
    if (section.parentId && !folderNameOf.has(section.parentId)) {
      // an orphaned child (its parent is not in this organisation) — file it under its own name
      folderNameOf.set(section.id, safe(section.title || section.key));
    }
  }

  for (const section of sections) {
    const top = section.parentId ? [folderNameOf.get(section.parentId), safe(section.title || section.key)] : [folderNameOf.get(section.id)];
    const items = collectSection(files, assetsById, section, safe(section.title || section.key));
    if (!items.length) continue;
    stats.sections += 1;
    for (const item of items) {
      const isVideo = VIDEO.test(item.rel);
      linkOne(isVideo ? VIDEOS_DIR : PHOTOS_DIR, item.rel, [...top, ...item.folder], stats);
    }
  }

  execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command',
    `New-Item -ItemType Junction -Path "${path.join(CODE_DIR, 'Backend')}" -Target "${path.join(ROOT, 'backend')}" | Out-Null;` +
    `New-Item -ItemType Junction -Path "${path.join(CODE_DIR, 'Frontend')}" -Target "${path.join(ROOT, 'frontend')}" | Out-Null;`]);

  const readme = `HOW THIS PROJECT IS LAID OUT
=============================

Three folders at the top, so anyone opening this can see at a glance what
is going on:

  Code/      the whole application — Code/Backend and Code/Frontend are the
             real backend/ and frontend/ folders (Windows folder junctions:
             they open and browse exactly like folders, and are not copies).

  Videos/    every video the presentation uses, one folder per slide, in the
             order the deck presents them (01 Executive Summary, 02 Located
             in Bengaluru, and so on). A slide with named categories inside
             it (a "Netflix" tab, say) gets one subfolder per category.

  Photos/    the same, for every photograph.

IMPORTANT — these are not copies, and they are not the real files
-------------------------------------------------------------------
Every file inside Videos/ and Photos/ is a Windows hard link: a second name
for the exact same bytes that live in backend/uploads/, which is the ONLY
place the presentation itself reads from. Nothing here takes extra disk
space, and nothing here can ever go stale in a way that breaks the deck —
but the reverse is also true: renaming, moving or deleting something in
Videos/ or Photos/ does NOT add it to, or remove it from, the presentation.
To change what the deck shows, see CLAUDE.md — that is still done through
the admin panel or the tools/ scripts, never by editing these two folders.

Only what the deck actually uses is linked here. backend/uploads/ itself
holds a lot more — mostly leftover photographs from an earlier, related
deck that this one no longer shows — and none of that clutter appears in
Videos/ or Photos/.

Keeping this up to date
------------------------
Whenever new content is published, run this from the project folder:

    node tools/build-media-library.cjs

It rebuilds Videos/, Photos/ and Code/ from what is stored right now. It
never touches backend/uploads/ or backend/data/db.json, so re-running it
is always safe.
`;
  fs.writeFileSync(path.join(ROOT, 'HOW THIS PROJECT IS LAID OUT.txt'), readme);

  const gi = path.join(ROOT, '.gitignore');
  const cur = fs.existsSync(gi) ? fs.readFileSync(gi, 'utf8') : '';
  if (!cur.includes('/Videos/')) {
    fs.appendFileSync(gi, `\n# A generated, browsable view of the media the deck uses (tools/build-media-library.cjs).\n# Hard links / junctions into backend/ and backend/uploads/, not source of their own.\n/Videos/\n/Photos/\n/Code/\n`);
  }

  console.log(`${stats.sections} of ${sections.length} sections had media; ${stats.linked} files linked.`);
  if (stats.failed.length) { console.log('Could not link:'); stats.failed.forEach((f) => console.log(' ', f)); }
}

main();

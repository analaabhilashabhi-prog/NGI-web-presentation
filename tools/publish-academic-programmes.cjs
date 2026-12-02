#!/usr/bin/env node
/**
 * NGI's Academic Programmes as cards (2026-09-24, on request): a large
 * isometric figure standing out of the top of each card, the programme's name
 * and description under it, its table behind "Learn more". Replaces the
 * `book-shelf` that stood there; the whole store is backed up first, so the
 * shelf is one restore away.
 *
 * Nothing is retyped. The tables, the kicker ("Undergraduate") and the line
 * under the name ("Since 2001 · Intake 900") are read off the stored shelf —
 * or, on a second run, off the cards this wrote — so no figure can drift from
 * what was supplied. The descriptions are written from those tables and from
 * nothing else: they name the programmes and departments the tables list, and
 * state no count, rank or outcome the tables do not. Replace them in COPY when
 * the college's own words arrive.
 *
 *   node tools/publish-academic-programmes.cjs --dry
 *   node tools/publish-academic-programmes.cjs
 *
 * The server must have been restarted since `program-cards` was added to the
 * schema, or the block is normalised away — the read-back says so.
 */
const fs = require('fs');
const path = require('path');
const http = require('http');

const ROOT = path.resolve(__dirname, '..');
const DB = path.join(ROOT, 'backend/data/db.json');
const BACKUPS = path.join(ROOT, 'backend/data/backups');
const HOST = { host: '127.0.0.1', port: Number(process.env.PORT) || 4174 };
const ORG = 'technical-hub';
const KEY = 'programs';
const DRY = process.argv.includes('--dry');

/* Which figure, which signature colour, and the words — by the shelf's own
   book titles. */
const COPY = {
  'UG Programmes': {
    icon: 'ug', accent: 'navy',
    description: 'Engineering in CSE, ECE, ISE and Civil, with specialisations in AI & ML, Data Science and IoT & Cyber Security, and a BCA.',
  },
  'PG Programmes': {
    icon: 'pg', accent: 'orange',
    description: 'Postgraduate study in management, computer applications and engineering: an MBA, an MCA and Structural Engineering.',
  },
  'Research Centers': {
    icon: 'research', accent: 'both',
    description: 'Doctoral research in seven departments, from Civil, Mechanical, ECE and CSE to MBA, Physics and Chemistry.',
  },
};

/* `short` is what the card shows (2026-09-28: "not a full form… a shortcut,
   with the icon, that's it"): the college's own short form, CSE or MBA, and
   the CSE specialisations as CSE-AIML, CSE-DS and CSE-IoT. The full name
   stays as the card's label and on its back. */
/* The courses as cards (2026-09-24): each table row by its own code, given a
   full name, one line on what the discipline is, and an icon from the deck's
   line library. The lines describe the subject itself and state nothing about
   the college the tables do not. The figure on the back of each card is read
   from the table, never typed here: the intake column for UG and PG (under its
   own header, which for PG reads 2026-27), and the number of research guides
   for the research departments, which carry no intake. */
const COURSES = {
  'BE-CSE': { short: 'CSE', name: 'Computer Science & Engineering', icon: 'code', blurb: 'Programming, algorithms, systems and software engineering: the core of computing.' },
  'BE-ECE': { short: 'ECE', name: 'Electronics & Communication Engineering', icon: 'chip', blurb: 'Circuits, signals, embedded systems and the networks that carry them.' },
  'BE-ISE': { short: 'ISE', name: 'Information Science & Engineering', icon: 'server', blurb: 'Data, information systems and the software that manages them.' },
  'BE-CV': { short: 'Civil', name: 'Civil Engineering', icon: 'building', blurb: 'Structures, construction, transport and the infrastructure cities run on.' },
  'BE-CSE (AI & ML)': { short: 'CSE-AIML', name: 'CSE: AI & Machine Learning', icon: 'brain', blurb: 'Machine learning, neural networks and intelligent systems.' },
  'BE-CSE (DS)': { short: 'CSE-DS', name: 'CSE: Data Science', icon: 'bar-chart', blurb: 'Statistics, analytics and machine learning to turn data into decisions.' },
  'BE-CSE (IoT & Cyber Security, incl. Blockchain)': { short: 'CSE-IoT', name: 'CSE: IoT & Cyber Security', icon: 'shield', blurb: 'Connected devices, security and blockchain: systems that can be trusted.' },
  'BCA': { short: 'BCA', name: 'Bachelor of Computer Applications', icon: 'terminal', blurb: 'Programming and application development for a career in software.' },
  'MBA': { short: 'MBA', name: 'Master of Business Administration', icon: 'briefcase', blurb: 'Management, finance, marketing and strategy for business leadership.' },
  'MCA': { short: 'MCA', name: 'Master of Computer Applications', icon: 'layers', blurb: 'Advanced programming and application development at postgraduate level.' },
  'Structural Engineering': { short: 'Structural', name: 'Structural Engineering', icon: 'cube', blurb: 'The analysis and design of structures that stand safely.' },
  'Civil Engineering': { short: 'Civil', name: 'Civil Engineering', icon: 'building', blurb: 'Doctoral research in civil and structural engineering.' },
  'Electronics & Communication Engineering': { short: 'ECE', name: 'Electronics & Communication', icon: 'chip', blurb: 'Doctoral research in electronics and communication.' },
  'Mechanical Engineering': { short: 'Mechanical', name: 'Mechanical Engineering', icon: 'gear', blurb: 'Doctoral research in mechanical engineering.' },
  'Physics': { short: 'Physics', name: 'Physics', icon: 'atom', blurb: 'Doctoral research in physics.' },
  'Computer Science & Engineering': { short: 'CSE', name: 'Computer Science & Engineering', icon: 'code', blurb: 'Doctoral research in computer science.' },
  'Chemistry': { short: 'Chemistry', name: 'Chemistry', icon: 'beaker', blurb: 'Doctoral research in chemistry.' },
};
/* The one research department whose code is also a PG programme. */
const RESEARCH_MBA = { short: 'Management', name: 'Management Studies', icon: 'briefcase', blurb: 'Doctoral research in management.' };

function coursesOf(s) {
  const research = /department/i.test(s.columns[0] || '');
  const col = research
    ? s.columns.findIndex((c) => /guides/i.test(c))
    : s.columns.findIndex((c) => /intake/i.test(c));
  const label = research ? 'Research Guides' : s.columns[col];
  return s.rows.filter((r) => !r.total).map((r) => {
    const code = r.cells[0];
    const copy = research && code === 'MBA' ? RESEARCH_MBA : COURSES[code];
    if (!copy) throw new Error(`no COURSES copy for "${code}"`);
    const raw = String(r.cells[col] || '').trim();
    return { code, ...copy, figure: raw.replace(/^0+(?=\d)/, ''), figureLabel: label };
  });
}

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
  /* The stored blocks, off disk — not the API's hydrated copy. */
  const db = JSON.parse(fs.readFileSync(DB, 'utf8'));
  const section = db.sections.find((s) => s.orgId === ORG && s.key === KEY && !s.parentId)
    || db.sections.find((s) => s.key === KEY && !s.parentId);
  if (!section) throw new Error(`no ${KEY} row`);
  const current = section.blocks?.[0] || {};

  let sources;
  if (current.type === 'book-shelf') {
    sources = current.books.map((b) => ({
      title: b.title, kicker: b.subtitle, meta: b.footer, columns: b.columns, rows: b.rows,
    }));
  } else if (current.type === 'program-cards') {
    sources = current.programs.map((p) => ({
      title: p.title, kicker: p.kicker, meta: p.meta, columns: p.columns, rows: p.rows,
    }));
  } else {
    throw new Error(`${section.title} holds a ${current.type}, not the shelf or the cards — refusing to guess`);
  }

  const programs = sources.map((s) => {
    const copy = COPY[s.title];
    if (!copy) throw new Error(`no COPY for "${s.title}"`);
    return {
      key: copy.icon, icon: copy.icon, accent: copy.accent,
      title: s.title, kicker: s.kicker, meta: s.meta,
      description: copy.description, cta: 'Learn more',
      courses: coursesOf(s),
      columns: s.columns, rows: s.rows,
    };
  });

  const BLOCK = {
    type: 'program-cards',
    layout: { x: 0, y: 0, w: 12, h: 15 },
    title: section.title || 'Academic Programmes',
    programs,
  };

  console.log(`  row       ${section.title} (${section.id}), was ${current.type}`);
  for (const p of programs) {
    const n = p.rows.filter((r) => !r.total).length;
    console.log(`  card      ${p.title.padEnd(18)} ${p.icon.padEnd(9)} ${p.accent.padEnd(7)} ${p.meta}  · ${n} rows`);
  }
  if (DRY) { console.log('\n  dry run — nothing written'); return; }

  fs.mkdirSync(BACKUPS, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const saved = path.join(BACKUPS, `db-before-program-cards-${stamp}.json`);
  fs.copyFileSync(DB, saved);
  console.log(`  backup    backend/data/backups/${path.basename(saved)}`);

  const admin = (await request('POST', '/api/auth/login', {
    email: process.env.ADMIN_EMAIL || 'ngi@admin.com',
    password: process.env.ADMIN_PASSWORD || 'ngi@123',
  })).setCookie.match(/op_session=([^;]+)/)[1];

  await request('PATCH', `/api/sections/${section.id}`, { blocks: [BLOCK] }, admin);

  const back = (await request('GET', `/api/orgs/${ORG}/sections`, null, admin)).json.sections.find((s) => s.id === section.id);
  const got = back.blocks[0] || {};
  console.log(`  read back type ${got.type}${got.type === 'program-cards' ? '' : '  !! NORMALISED AWAY — restart the server'}`
    + `, ${(got.programs || []).length} cards, rows ${(got.programs || []).map((p) => p.rows.length).join('/')}`);
})().catch((e) => { console.error('  ERROR ' + e.message); process.exitCode = 1; });

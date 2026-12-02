#!/usr/bin/env node
/**
 * Admissions 2027–28 — a tab straight after Academic Programmes
 * (2026-10-05: "add these after the academic programs… the design like the
 * NCET profile… dummy data for now… all the sections in one tab… if I click
 * on any section it needs to expand and show the full details").
 *
 * Block `admission-desk` (AdmissionsDesk.js): a bento of five doors —
 * Programmes & Intake, Fees, Scholarships, the KCET code, Contact — each
 * opening a sheet of detail.
 *
 * EVERY FIGURE BELOW IS SAMPLE DATA. Intake, fees, scholarship amounts, the
 * KCET code, the deadline and the contact details are placeholders until the
 * college's own arrive; `note` says so on the slide and on every sheet. When
 * the real data comes, replace it here and re-run. Creates the row if it is
 * missing, updates it if not, and places it after `programs`.
 *
 *   node tools/publish-admissions.cjs --dry
 *   node tools/publish-admissions.cjs
 */
const fs = require('fs');
const path = require('path');
const http = require('http');

const ROOT = path.resolve(__dirname, '..');
const DB = path.join(ROOT, 'backend/data/db.json');
const BACKUPS = path.join(ROOT, 'backend/data/backups');
const HOST = { host: '127.0.0.1', port: Number(process.env.PORT) || 4174 };
const ORG = 'technical-hub';
const KEY = 'admissions';
const AFTER = 'programs';
const DRY = process.argv.includes('--dry');

/* The seven B.E. branches, named as Academic Programmes names them. */
const ICONS = { CSE: 'code', ECE: 'chip', ISE: 'server', Civil: 'building', 'CSE-AIML': 'brain', 'CSE-DS': 'bar-chart', 'CSE-IoT': 'shield' };
const BRANCHES = [
  ['CSE', 'Computer Science & Engineering', '180', '1,10,000', '2,75,000'],
  ['ECE', 'Electronics & Communication', '120', '1,05,000', '2,25,000'],
  ['ISE', 'Information Science & Engineering', '60', '1,05,000', '2,40,000'],
  ['Civil', 'Civil Engineering', '60', '95,000', '1,60,000'],
  ['CSE-AIML', 'CSE: AI & Machine Learning', '120', '1,10,000', '2,90,000'],
  ['CSE-DS', 'CSE: Data Science', '60', '1,10,000', '2,60,000'],
  ['CSE-IoT', 'CSE: IoT & Cyber Security', '60', '1,10,000', '2,50,000'],
];

const ROW = {
  title: 'Admissions 2027–28',
  iconKey: 'clipboard-check',
  status: 'published',
  blocks: [{
    type: 'admission-desk',
    layout: { x: 0, y: 0, w: 12, h: 15 },
    title: 'Admissions',
    note: 'Sample figures — to be confirmed by the Admissions office',
    sections: [
      {
        key: 'programmes', short: 'Programmes', icon: 'graduation', kicker: 'B.E. 2027–28',
        title: 'Programmes & Intake',
        line: '**7 B.E. branches**, their seats for 2027–28 and who can apply.',
        span: 'wide', figure: 'college', accent: 'navy',
        chips: BRANCHES.map((b) => b[0]),
        detail: {
          lead: 'Seven B.E. programmes, admitted through **KCET**, **COMEDK** and the **management quota**.',
          table: {
            columns: ['Programme', 'Intake 2027–28', 'Eligibility'],
            rows: BRANCHES.map((b) => [b[1], b[2], 'PUC / 12th PCM · 45%']),
            icons: BRANCHES.map((b) => ICONS[b[0]]),
            strong: [1],
          },
          notes: [
            { icon: 'book', text: 'PUC / 12th with **Physics and Mathematics**, plus Chemistry, Biology, Computer Science or Electronics.' },
            { icon: 'gauge', text: '**45%** aggregate in those subjects (**40%** for reserved categories).' },
            { icon: 'route', text: 'Diploma holders can join the 2nd year through **DCET** (lateral entry).' },
          ],
        },
      },
      {
        key: 'fees', short: 'Fees', icon: 'briefcase', kicker: 'Per year',
        title: 'Fees',
        line: 'Tuition by branch, **KCET quota** and **management quota** side by side.',
        span: 'one', figure: 'coins', accent: 'orange',
        detail: {
          lead: 'Annual tuition for each branch. **KCET** seats follow the fee fixed by the Government of Karnataka; **management quota** seats follow the college fee.',
          table: {
            columns: ['Programme', 'KCET quota / year', 'Management quota / year'],
            rows: BRANCHES.map((b) => [b[1], `₹ ${b[3]}`, `₹ ${b[4]}`]),
            icons: BRANCHES.map((b) => ICONS[b[0]]),
            strong: [1, 2],
          },
          notes: [
            { icon: 'calendar', text: 'Fees are **per year** and cover tuition.' },
            { icon: 'building', text: 'Hostel, food and transport are charged separately.' },
            { icon: 'checklist', text: 'Fees can be paid in **two instalments** each year.' },
          ],
        },
      },
      {
        key: 'scholarships', short: 'Scholarships', icon: 'trophy', kicker: 'Merit & support',
        title: 'Scholarships',
        line: 'Merit, sports and government schemes, and **how to apply**.',
        span: 'one', figure: 'medal', accent: 'both',
        detail: {
          lead: 'Scholarships reward strong marks and ranks, and help students apply for **state and central schemes**.',
          deadline: 'Apply by 31 August 2027',
          cards: [
            { icon: 'trophy', title: 'KCET Rank Merit', value: 'Up to 50%', text: 'Tuition waiver for a KCET rank **under 10,000**.' },
            { icon: 'star', title: 'PUC Toppers', value: '₹ 25,000', text: 'For **95% and above** in PUC / 12th PCM.' },
            { icon: 'medal', title: 'Sports Excellence', value: 'Up to 25%', text: 'For **state or national** level players.' },
            { icon: 'users', title: 'Girl Students', value: '₹ 10,000', text: 'For girl students with **85% and above**.' },
            { icon: 'heart', title: 'Siblings', value: '10%', text: 'When a brother or sister **studies at NCET**.' },
            { icon: 'shield', title: 'Government Schemes', value: 'SSP · NSP', text: 'Help applying for **state and central** scholarships.' },
          ],
          stepsTitle: 'How to apply',
          steps: [
            { title: 'Apply', text: 'Ask for the form at admission.' },
            { title: 'Submit', text: 'Marks cards, rank card, certificates.' },
            { title: 'Review', text: 'The committee checks the documents.' },
            { title: 'Benefit', text: 'The waiver is applied to the fee.' },
          ],
        },
      },
      {
        key: 'kcet', short: 'KCET Code', icon: 'clipboard-check', kicker: 'KCET counselling',
        title: 'KCET College Code',
        line: 'Enter this code to choose **NCET** in KCET option entry.',
        span: 'tall', code: 'E-XXX', codeLabel: 'NCET college code',
        detail: {
          lead: 'In KCET counselling on the **KEA** portal, students list the colleges they want in order. This code puts **NCET** on that list.',
          cards: [
            { icon: 'trophy', title: 'KCET', value: 'By rank', text: 'Government quota seats, allotted by **KEA** on KCET rank.' },
            { icon: 'target', title: 'COMEDK', value: 'By rank', text: 'Seats through the **COMEDK UGET** exam.' },
            { icon: 'briefcase', title: 'Management', value: 'Direct', text: 'Seats applied for **directly** at the college.' },
            { icon: 'route', title: 'Lateral entry', value: 'DCET', text: 'Diploma holders join the **2nd year**.' },
          ],
          stepsTitle: 'From KCET to NCET',
          steps: [
            { title: 'Register', text: 'Apply for KCET on the KEA portal.' },
            { title: 'Write KCET', text: 'Take the exam and get a rank.' },
            { title: 'Verify', text: 'Documents are checked by KEA.' },
            { title: 'Option entry', text: 'Add NCET with its college code.' },
            { title: 'Report', text: 'Join NCET after the seat is allotted.' },
          ],
          notes: [
            { icon: 'trend-up', text: 'Seats are allotted by **rank and preference** order.' },
            { icon: 'partners', text: '**COMEDK** and **management quota** seats are also available.' },
          ],
        },
      },
      {
        key: 'contact', short: 'Contact', icon: 'phone', kicker: '2027–28 intake',
        title: 'Admissions are open',
        line: 'Call, write or visit the campus.',
        span: 'strip', figure: 'envelope',
        detail: {
          lead: 'The admissions office answers questions on **courses, fees, scholarships and hostels**, and arranges campus visits.',
          contacts: [
            { icon: 'phone', label: 'Call', value: '+91 00000 00000' },
            { icon: 'mail', label: 'Email', value: 'admissions@ncet.example' },
            { icon: 'globe', label: 'Website', value: 'www.ncet.example' },
            { icon: 'map-pin', label: 'Visit', value: 'NCET, Bengaluru, Karnataka' },
          ],
          cardsTitle: 'Documents to bring',
          cards: [
            { icon: 'document', title: 'PUC / 12th marks card', text: 'And the **10th** marks card.' },
            { icon: 'certificate', title: 'KCET / COMEDK rank card', text: 'With the **seat allotment** letter.' },
            { icon: 'clipboard-check', title: 'Transfer & conduct', text: 'From the **last school or college**.' },
            { icon: 'user-badge', title: 'ID & photographs', text: '**Aadhaar** and passport-size photos.' },
          ],
          stepsTitle: 'Your admission, step by step',
          steps: [
            { title: 'Enquire', text: 'Call or write to the office.' },
            { title: 'Visit', text: 'See the campus and the hostels.' },
            { title: 'Documents', text: 'Marks cards, rank card, ID.' },
            { title: 'Confirm', text: 'Pay the fee and take your seat.' },
          ],
        },
      },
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
  const db = JSON.parse(fs.readFileSync(DB, 'utf8'));
  const existing = db.sections.find((s) => s.orgId === ORG && s.key === KEY);
  console.log(`  ${existing ? 'update' : 'create'}  "${ROW.title}" (key ${KEY}) after ${AFTER}`);
  if (DRY) { console.log('\n  dry run — nothing written'); return; }

  fs.mkdirSync(BACKUPS, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  fs.copyFileSync(DB, path.join(BACKUPS, `db-before-admissions-${stamp}.json`));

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
  const i = back.findIndex((s) => s.id === id);
  console.log(`  order     … ${back.slice(Math.max(0, i - 1), i + 2).map((s) => s.title).join(' · ')} …`);
  const got = back[i].blocks[0];
  console.log(`  read back ${got?.type}${got?.type === 'admission-desk' ? '' : '  !! NORMALISED AWAY — restart the server'}, ${got?.sections?.length} sections`);
})().catch((e) => { console.error('  ERROR ' + e.message); process.exitCode = 1; });

#!/usr/bin/env node
/**
 * Torii Minds, a tab of its own (2026-09-28): "a special tab for the Torii…
 * our AI labs… our students went to Google, Deloitte, ServiceNow summits,
 * hackathons… in-house IT… a dedicated team… classrooms… Project Week,
 * Project Street, NT Square… AI videos… a hostel app… VR experiences and Xbox
 * VR setups… with our theme… our kind of photo and video presentations."
 *
 * A `stream-gallery` (the deck's streaming layout, with the Located in
 * Bengaluru entrance) behind a landing, "Torii Minds", whose categories are the
 * sub tabs. The photographs and films are the HR Conclave deck's Torii
 * material (already in this deck's uploads: Events/, ProjectWeek/,
 * ProjectStreet/, NTSquare/, Team/, platforms/) and the user's own folders in
 * Downloads/TORII and Downloads/NGI, copied under uploads/Torii/ with plain
 * names (camera originals re-encoded to 2400 wide; films re-muxed fast-start).
 * The three things with no photographs yet (the students' AI films, the VR
 * and Xbox setups, the hostel gate-pass app) are drawn scenes (`figure`), and
 * take photographs the moment they arrive: give the category `items`.
 *
 * The row is keyed `torii`, placed after the Video Gallery (`testimonials`),
 * before AI Ready Engineer. The clarity pass runs at the end, keeping the
 * category order (order-by-clarity.cjs, KEEP_CATEGORY_ORDER).
 *
 *   node tools/publish-torii.cjs            (Chrome's debug port 9333 up)
 */
const fs = require('fs');
const path = require('path');
const http = require('http');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const UP = path.join(ROOT, 'backend/uploads');
const DB = path.join(ROOT, 'backend/data/db.json');
const BACKUPS = path.join(ROOT, 'backend/data/backups');
const HOST = { host: '127.0.0.1', port: Number(process.env.PORT) || 4174 };
const CDP = process.env.CDP_PORT || '9333';
const ORG = 'technical-hub';
const KEY = 'torii';
const AFTER = 'testimonials';
const DL = path.join(process.env.USERPROFILE || 'C:/Users/HP', 'Downloads');
const T = path.join(DL, 'TORII/Torii/Torii');

/* A source is either a path under uploads (a string) or [downloadsFile,
   'Torii/<cat>/<name>'] to be copied in first. */
const dl = (from, to) => ({ from, to });
const dir = (d, ...names) => names.map((n) => path.join(d, n));
const each = (files, cat) => files.map((f, i) => dl(f, `Torii/${cat}/${String(i + 1).padStart(2, '0')}${path.extname(f).toLowerCase().replace('.jpeg', '.jpg')}`));

const FILMS = {
  'torii-brand-film-2-5804e8888948486d.mp4': [1280, 720],
  'Torii/torii-minds/heads.mp4': [1138, 640],
  'Torii/hackathons/sih.mp4': [640, 1138],
  'ProjectStreet/film.mp4': [1280, 720],
  'Torii/success/01.mp4': [1280, 720],
  'Torii/success/02.mp4': [873, 480],
  'Torii/success/03.mp4': [873, 480],
};
['myna', 'owlcoder', 'torii-minds', 'ai-engineer-lms', 'tag'].forEach((n) => { FILMS[`platforms/${n}.mp4`] = [1280, 660]; });

const CATS = [
  {
    name: 'Torii Minds', kicker: 'In-house at NCET',
    lead: 'The college’s own technology company, closing the gap between academics and the industry.',
    items: [
      'torii-brand-film-2-5804e8888948486d.mp4',
      dl(path.join(T, 'Events/Toriiminds intro/torii_heads_share_vision__experiences_with_enginee.mp4'), 'Torii/torii-minds/heads.mp4'),
      dl(path.join(DL, 'TORII/classroom/WhatsApp Image 2026-09-21 at 1.16.57 PM.jpeg'), 'Torii/torii-minds/building.jpg'),
      ...['13', '14', '19', '01', '10', '07', '16', '17', '18'].map((n) => `Events/torii-minds-intro/${n}.jpg`),
    ],
  },
  {
    name: 'Classrooms', kicker: 'Where Torii teaches', fit: 'cover',
    lead: 'Training halls on campus, a laptop at every seat.',
    items: each([...dir(path.join(DL, 'TORII/classroom'), '_MG_0236.JPG', '_MG_0240.JPG', '_MG_0221.JPG', '_MG_0223.JPG', '_MG_0241.JPG',
      '1 (1).jpeg', '1 (2).jpeg', '1 (3).jpeg', '1 (4).jpeg', '1 (5).jpeg')], 'classrooms'),
  },
  {
    name: 'AI Labs', kicker: 'AI Centre of Excellence',
    lead: 'An AI-powered lab open around the clock, with its own NVIDIA DGX Spark.',
    items: each([
      ...dir(path.join(T, '𝐀𝐈 𝐂𝐞𝐧𝐭𝐫𝐞 𝐨𝐟 𝐄𝐱𝐜𝐞𝐥𝐥𝐞𝐧𝐜𝐞'), '1782552607209.jpg', '1782552607401.jpg'),
      path.join(DL, 'TORII/classroom/WhatsApp Image 2026-09-21 at 1.18.30 PM.jpeg'),
      ...dir(path.join(T, '𝐀𝐈 𝐂𝐞𝐧𝐭𝐫𝐞 𝐨𝐟 𝐄𝐱𝐜𝐞𝐥𝐥𝐞𝐧𝐜𝐞'), '1782558369670.jpg', '1782552607369.jpg', '1782709773430.jpg', '1782552606963.jpg', '1782709773810.jpg'),
      path.join(T, 'Nvidia/1782386031824.jpg'),
    ], 'ai-labs'),
  },
  {
    name: 'Trainings', kicker: 'Beyond the degree',
    lead: 'AI Ready Engineer, PwC LaunchPad and more: industry training on top of the curriculum.',
    items: each([
      ...dir(path.join(T, 'Trainings/AI READY ENGINEER'), '1778924192828.jpg', '1778924192833.jpg', '1778924193026.jpg', '1778924193586.jpg'),
      ...dir(path.join(T, 'Trainings/PwC 𝐋𝐚𝐮𝐧𝐜𝐡𝐩𝐚𝐝 𝐏𝐫𝐨𝐠𝐫𝐚𝐦'), '1777108203800.jpg', '1777108203801.jpg', '1777108205388.jpg'),
      ...dir(path.join(T, 'Trainings/LaunchPad'), '1784264689976.jpg', '1784264690280.jpg'),
    ], 'trainings'),
  },
  {
    name: 'The Torii Team', kicker: 'Trainers and mentors',
    lead: 'A dedicated team, ten of them Claude Certified Architects.',
    /* The ten certified trainers first (HR Conclave's list), then the rest. */
    items: ['sudhir', 'bhargava', 'harshavardhini', 'naveen', 'akhilesh', 'azarunnisa', 'bobby', 'manikanta', 'peter', 'prasanth',
      'abraham', 'abhilash', 'abhishek', 'harika', 'hemavathi', 'jayanth', 'kiran-chaithu', 'kiran', 'prasanth-sir', 'rahul',
      'sampath', 'satish', 'suneetha', 'veera-babu'].map((n) => `Team/${n}.webp`),
  },
  {
    name: 'In-house IT', kicker: 'Built on campus', fit: 'cover',
    lead: 'Our own IT team builds the college’s platforms, with students on the projects.',
    items: ['myna', 'owlcoder', 'torii-minds', 'ai-engineer-lms', 'tag'].map((n) => ({ ref: `platforms/${n}.mp4`, fit: 'screen' })),
  },
  {
    name: 'Industry Summits', kicker: 'Out in the industry',
    lead: 'At the AWS Summit, the ServiceNow AI Skills Summit, Red Hat Academy Day and Snowflake’s Data & AI FastTrack.',
    items: [
      ...['05', '04', '06', '03'].map((n) => `Events/aws-summit-2026/${n}.jpg`),
      ...['05', '06', '03', '01', '02', '04'].map((n) => `Events/servicenow-ai-skills-summit/${n}.jpg`),
      'Events/redhat-academy-day/01.jpg', 'Events/data-ai-fasttrack-webinar/01.jpg',
    ],
  },
  {
    name: 'Deloitte & Google', kicker: 'Placed and selected',
    lead: '12 students placed at Deloitte, and 8 selected as Google Student Ambassadors.',
    items: each([
      ...dir(path.join(T, 'placements/Deloitte'), '1766823936380.jpg', '1766823936098.jpg', '1766823936137.jpg', '1766823936532.jpg'),
      ...dir(path.join(DL, 'NGI/NGI/GOOGLE STUDENT AMBESSDOR'), '1778829475000.jpg', '1778829474477.jpg', '1778829474825.jpg', '1778829475421.jpg'),
    ], 'deloitte-google'),
  },
  {
    name: 'Hackathons', kicker: 'Build in 48 hours',
    lead: 'Smart India Hackathon 2025, hosted at NCET, and Torii’s own internal hackathons.',
    items: [
      { ...dl(path.join(DL, 'NGI/NGI/SIH/sih2025__smartindiahackathon__ncet___nagarjuna_co.mp4'), 'Torii/hackathons/sih.mp4'), fit: 'contain' },
      ...each(dir(path.join(T, 'SIH 2025'), '1765467249077.jpg', '1765467254394.jpg', '1765467254874.jpg', '1765467254950.jpg', '1765467255119.jpg', '1765467255235.jpg'), 'hackathons'),
      ...['02', '03', '04', '05', '06'].map((n) => `Events/internal-team-hackathon/${n}.jpg`),
      'Events/ai-cinema/01.jpg',
    ],
  },
  {
    name: 'Project Week', kicker: 'Torii programmes',
    lead: 'A week of team projects: planned on chart paper, built on laptops, mentored by Torii.',
    items: [...['01', '02', '03', '04', '05', '06', '07', '08', '09'].map((n) => `ProjectWeek/${n}.jpg`), ...['01', '02', '03', '04', '05', '06', '07', '08'].map((n) => `ProjectWeek/m${n}.jpg`)],
  },
  {
    name: 'Project Street', kicker: 'Torii programmes',
    lead: 'Teams set their projects up along the campus walkway and explain them to everyone who stops.',
    items: ['ProjectStreet/film.mp4', ...Array.from({ length: 16 }, (_, i) => `ProjectStreet/${String(i + 1).padStart(2, '0')}.jpg`)],
  },
  {
    name: 'NT Square', kicker: 'Torii programmes',
    lead: 'Torii’s open-air pavilion on campus, and its GitHub Experience Center.',
    items: [...Array.from({ length: 13 }, (_, i) => `NTSquare/${String(i + 1).padStart(2, '0')}.jpg`), ...Array.from({ length: 10 }, (_, i) => `NTSquare/gh${String(i + 1).padStart(2, '0')}.jpg`)],
  },
  {
    name: 'AI Films', kicker: 'Made by students', figure: 'film',
    lead: 'Students write, generate and edit short films with AI, and screen them at AI Cinema.',
    items: [],
  },
  {
    name: 'VR & Gaming', kicker: 'Advanced technologies', figure: 'vr',
    lead: 'AI and VR experiences, and Xbox VR setups where students build their own games.',
    items: [],
  },
  {
    name: 'Hostel Gate Pass', kicker: 'In development', figure: 'phone',
    lead: 'A hostel app in the making: students sign out and back in securely, and every movement is logged.',
    items: [],
  },
  {
    name: 'Success Stories', kicker: 'In their own words', fit: 'cover',
    lead: 'Students placed through Torii’s training, telling it themselves.',
    items: each(dir(path.join(T, 'Sucess story'), 'toriiminds__ncet__deloitte__studentsuccess__testi.mp4',
      'toriiminds__ncet__studentsuccess__studenttestimon.mp4', 'toriiminds__ncet__studenttestimonial__placementsu.mp4'), 'success'),
  },
];

/* ---------- image sizes, read from the file headers ---------- */
function sizeOf(file) {
  const b = fs.readFileSync(file);
  if (b[0] === 0x89 && b[1] === 0x50) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
    const kind = b.toString('ascii', 12, 16);
    if (kind === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
    if (kind === 'VP8L') { const v = b.readUInt32LE(21); return [1 + (v & 0x3FFF), 1 + ((v >> 14) & 0x3FFF)]; }
    return [b.readUInt16LE(26) & 0x3FFF, b.readUInt16LE(28) & 0x3FFF];
  }
  let i = 2;
  while (i < b.length) {
    if (b[i] !== 0xFF) { i++; continue; }
    const m = b[i + 1];
    if (m >= 0xC0 && m <= 0xCF && ![0xC4, 0xC8, 0xCC].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    i += 2 + b.readUInt16BE(i + 2);
  }
  throw new Error(`no size in ${file}`);
}

function bring(src) {
  const { from, to } = src;
  const dst = path.join(UP, to);
  if (fs.existsSync(dst)) return to;
  if (!fs.existsSync(from)) throw new Error(`missing ${from}`);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  if (/\.mp4$/i.test(to)) {
    execFileSync(process.execPath, [path.join(__dirname, 'mp4-faststart.cjs'), from, dst], { stdio: 'inherit' });
  } else if (sizeOf(from)[0] > 2400 || fs.statSync(from).size > 1.5e6) {
    execFileSync(process.execPath, [path.join(__dirname, 'crop-image.cjs'), '--port', CDP, '--in', from, '--out', dst, '--max-width', '2400', '--quality', '0.88'], { stdio: 'inherit' });
  } else fs.copyFileSync(from, dst);
  return to;
}

function thumb(rel) {
  const to = `Torii/thumbs/${rel.split('/').join('-').replace(/\.(png|webp)$/i, '.jpg')}`;
  const dst = path.join(UP, to);
  if (!fs.existsSync(dst)) {
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    execFileSync(process.execPath, [path.join(__dirname, 'crop-image.cjs'), '--port', CDP, '--in', path.join(UP, rel), '--out', dst, '--max-width', '720', '--quality', '0.82'], { stdio: 'ignore' });
  }
  return to;
}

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
  const groups = CATS.map((c) => ({
    name: c.name, kicker: c.kicker, lead: c.lead, fit: c.fit || '', figure: c.figure || '',
    items: c.items.map((src) => {
      /* A string is a path under uploads; { ref, fit } the same with a fit;
         { from, to } a file to copy in. */
      const rel = typeof src === 'string' ? src : src.ref || bring(src);
      if (!fs.existsSync(path.join(UP, rel))) throw new Error(`missing uploads/${rel}`);
      if (/\.mp4$/i.test(rel)) {
        const [w, h] = FILMS[rel] || [1280, 720];
        return { src: rel, w, h, zoom: 1, fit: src.fit || '' };
      }
      const [w, h] = sizeOf(path.join(UP, rel));
      return { src: rel, w, h };
    }),
  }));
  /* The landing: photographs dealt round the categories in turn (no team
     cut-outs, no posters), as 720px thumbnails. */
  const pools = groups.filter((g) => !['The Torii Team', 'Deloitte & Google'].includes(g.name))
    .map((g) => g.items.filter((it) => !/\.mp4$/i.test(it.src)).map((it) => it.src));
  const picks = [];
  for (let i = 0; picks.length < 44 && pools.some((l) => i < l.length); i++) for (const l of pools) if (l[i] && picks.length < 44) picks.push(l[i]);
  console.log(`  ${groups.length} categories, ${groups.reduce((n, g) => n + g.items.length, 0)} items; ${picks.length} landing photographs`);
  const photos = picks.map(thumb);

  const ROW = {
    title: 'Torii Minds',
    iconKey: 'rocket',
    status: 'published',
    intro: '',
    blocks: [{
      type: 'stream-gallery',
      layout: { x: 0, y: 0, w: 12, h: 15 },
      brand: 'Torii Minds',
      kicker: 'Torii Minds',
      base: '',
      fit: 'rows',
      intro: {
        kicker: 'In-house at NCET',
        title: 'Torii Minds',
        lead: 'Closing the gap between academics and the technology industry.',
        button: 'Step inside',
        photos,
      },
      groups,
    }],
  };

  const db = JSON.parse(fs.readFileSync(DB, 'utf8'));
  const existing = db.sections.find((s) => s.orgId === ORG && s.key === KEY);
  fs.mkdirSync(BACKUPS, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  fs.copyFileSync(DB, path.join(BACKUPS, `db-before-torii-${stamp}.json`));
  const admin = (await request('POST', '/api/auth/login', {
    email: process.env.ADMIN_EMAIL || 'ngi@admin.com',
    password: process.env.ADMIN_PASSWORD || 'ngi@123',
  })).setCookie.match(/op_session=([^;]+)/)[1];

  let id = existing?.id;
  if (id) await request('PATCH', `/api/sections/${id}`, ROW, admin);
  else id = ((await request('POST', `/api/orgs/${ORG}/sections`, { ...ROW, key: KEY }, admin)).json.section || {}).id;
  if (!id) throw new Error('no id back from create');
  console.log(`  ${existing ? 'updated' : 'created'} "Torii Minds" (${id})`);

  const all = (await request('GET', `/api/orgs/${ORG}/sections`, null, admin)).json.sections
    .filter((s) => !s.parentId).sort((a, b) => a.order - b.order);
  const rest = all.filter((s) => s.id !== id).map((s) => s.id);
  const at = rest.indexOf(all.find((s) => s.key === AFTER).id) + 1;
  await request('POST', `/api/orgs/${ORG}/sections/reorder`, { order: [...rest.slice(0, at), id, ...rest.slice(at)] }, admin);

  const got = (await request('GET', `/api/orgs/${ORG}/sections`, null, admin)).json.sections.find((s) => s.id === id);
  const b = got.blocks[0];
  if (b?.type !== 'stream-gallery' || !b.groups.some((g) => g.figure) || !b.intro?.lead) throw new Error('fields normalised away: restart the server');
  console.log(`  read back ${b.groups.length} categories, ${b.groups.filter((g) => g.figure).length} drawn`);
  execFileSync(process.execPath, [path.join(__dirname, 'order-by-clarity.cjs')], { stdio: 'inherit' });
})().catch((e) => { console.error('  ERROR ' + e.message); process.exitCode = 1; });

#!/usr/bin/env node
/**
 * Torii Minds as separate tabs in the deck's own theme (2026-09-28: "I want a
 * separate tabs for them with the videos and the photos with our theme… I
 * don't want everything in one Netflix kind of theme… highlight those
 * things"). Thirteen rows, each a `topic-page` (TopicPage.js), straight after
 * the Video Gallery (`testimonials`) and before AI Ready Engineer. The first
 * reuses the key `torii`, so the streaming gallery that held all of them is
 * replaced in place (whole in backups/db-before-torii-tabs-*).
 *
 * The media is what tools/publish-torii.cjs copied in (uploads/Torii/…) and
 * what was already here from the HR Conclave deck (Events/, ProjectWeek/,
 * ProjectStreet/, NTSquare/, Team/, platforms/). Within a tab, films come
 * first and photographs follow clearest first: the deck's clarity rule, read
 * from backend/data/clarity.json (order-by-clarity.cjs fills that cache).
 * Every line is the user's brief, the posters themselves, or the HR
 * Conclave deck's copy.
 *
 *   node tools/publish-torii-tabs.cjs
 */
const fs = require('fs');
const path = require('path');
const http = require('http');

const ROOT = path.resolve(__dirname, '..');
const UP = path.join(ROOT, 'backend/uploads');
const DB = path.join(ROOT, 'backend/data/db.json');
const CLARITY = path.join(ROOT, 'backend/data/clarity.json');
const BACKUPS = path.join(ROOT, 'backend/data/backups');
const HOST = { host: '127.0.0.1', port: Number(process.env.PORT) || 4174 };
const ORG = 'technical-hub';
const AFTER = 'testimonials';

const FILMS = {
  'torii-brand-film-2-5804e8888948486d.mp4': [1280, 720],
  'Torii/torii-minds/heads.mp4': [1138, 640],
  'Torii/hackathons/sih.mp4': [640, 1138],
  'ProjectStreet/film.mp4': [1280, 720],
  'Torii/success/01.mp4': [1280, 720],
  'Torii/success/02.mp4': [873, 480],
  'Torii/success/03.mp4': [873, 480],
};
const PLATFORMS = ['myna', 'owlcoder', 'torii-minds', 'ai-engineer-lms', 'tag'];
PLATFORMS.forEach((n) => { FILMS[`platforms/${n}.mp4`] = [1280, 660]; });
const n2 = (a, b, f) => Array.from({ length: b - a + 1 }, (_, i) => f(String(a + i).padStart(2, '0')));

const TABS = [
  {
    key: 'torii', logos: ["snapshot/torii-logo.png"], title: 'Torii Minds', icon: 'rocket',
    kicker: 'In-house at NCET', heading: 'Bridging academics and industry.',
    lead: 'The college’s own technology company: industry training, real projects and an AI lab, on campus.',
    points: [
      { icon: 'building', title: 'An in-house IT company', text: 'Founded by the college, on the NCET campus.' },
      { icon: 'graduation', title: 'Training beyond the degree', text: 'AI Ready Engineer and industry programmes.' },
      { icon: 'code', title: 'Students on real projects', text: 'Platforms built for the college’s departments.' },
      { icon: 'chip', title: 'An AI lab, open 24/7', text: 'The AI Centre of Excellence.' },
    ],
    items: ['torii-brand-film-2-5804e8888948486d.mp4', 'Torii/torii-minds/heads.mp4', 'Torii/torii-minds/building.jpg',
      ...['13', '14', '19', '01', '10', '07', '16', '17', '18'].map((n) => `Events/torii-minds-intro/${n}.jpg`)],
  },
  {
    key: 'torii-classrooms', logos: ["snapshot/torii-logo.png"], title: 'Classrooms', icon: 'users',
    kicker: 'Torii Minds', heading: 'Where Torii teaches.',
    lead: 'Training halls on the NCET campus, a laptop at every seat.',
    points: [
      { icon: 'code', title: 'Hands-on, on laptops', text: 'Every session is built, not just heard.' },
      { icon: 'users', title: 'Whole batches together', text: 'Taught in the room by the Torii team.' },
      { icon: 'building', title: 'On campus', text: 'Classrooms inside the college.' },
    ],
    items: n2(1, 10, (n) => `Torii/classrooms/${n}.jpg`),
  },
  {
    key: 'torii-ai-labs', logos: ["snapshot/torii-logo.png","Torii/logos/claude.png"], title: 'AI Labs', icon: 'chip',
    kicker: 'AI Centre of Excellence', heading: 'An AI lab that never closes.',
    lead: 'The AI Centre of Excellence: an AI-powered lab open around the clock, where students build with AI.',
    points: [
      { icon: 'chip', title: 'NVIDIA DGX Spark', text: 'Torii’s own machine for AI exploration.' },
      { icon: 'clock', title: 'Open 24/7', text: 'An AI-powered lab, any hour.' },
      { icon: 'sparkles', title: 'Built with Claude', text: 'The tools students build with, every day.' },
    ],
    items: n2(1, 9, (n) => `Torii/ai-labs/${n}.jpg`),
  },
  {
    /* From HR Conclave's AI Partners (2026-09-28: "just add AI partners"),
       redesigned the same day ("redesign the AI partners also") as a
       spotlight (PartnerSpotlight.js): one partner at a time, its issued
       lockup inside drawn construction lines, its brand mark, and the points
       HR Conclave's cards carry. GitHub has no lockup, so its wordmark. */
    key: 'torii-partners', title: 'AI Partners', icon: 'handshake-check', items: [],
    block: {
      type: 'partner-spotlight',
      kicker: 'Partnered with', heading: 'Built with the leaders in AI.',
      lead: 'Torii works with Claude, OpenAI, GitHub and Sarvam AI, on campus and in the curriculum.',
      logo: 'snapshot/torii-logo.png',
      partners: [
        { name: 'Claude', standing: 'Partner Network · Member', tagline: 'Applied AI, agents and assistants.',
          logo: 'Claude/claude-partner-network.jpeg', logoAlt: 'Claude Partner Network, Member', mark: 'partners/claude-mark.svg',
          points: [
            { icon: 'handshake-check', title: 'Partner Network', text: 'Member tier of the Claude Partner Network.' },
            { icon: 'users', title: 'Certified Architects', text: 'Ten Claude Certified Architect trainers on the team.' },
            { icon: 'certificate', title: 'Student Certification', text: 'Claude Certified Associate, earned by students.' },
            { icon: 'building', title: 'Centre of Excellence', text: 'A Centre of Excellence partner on campus.' },
            { icon: 'book', title: 'In the Curriculum', text: 'Carried through the AI Ready Engineer programme.' },
            { icon: 'code', title: 'The 3 C’s', text: 'Claude taught beside Codex and Copilot.' },
          ] },
        { name: 'OpenAI', standing: 'Select Partner', tagline: 'Generative AI and large language models.',
          logo: 'Claude/openai-select-partner.jpeg', logoAlt: 'OpenAI Select Partner', mark: 'partners/openai-mark.webp',
          points: [
            { icon: 'handshake-check', title: 'Select Partner', text: 'The tier printed on the OpenAI lockup.' },
            { icon: 'building', title: 'Centre of Excellence', text: 'A Centre of Excellence partner on campus.' },
            { icon: 'book', title: 'In the Curriculum', text: 'Generative AI runs through the AI Ready Engineer programme.' },
            { icon: 'code', title: 'The 3 C’s', text: 'Codex taught beside Claude and Copilot.' },
          ] },
        { name: 'GitHub', standing: 'Campus Program', tagline: 'DevOps, source control and collaboration.',
          logo: 'coe/github full.png', logoAlt: 'GitHub', mark: 'partners/github-mark.png',
          points: [
            { icon: 'handshake-check', title: 'Campus Program', text: 'GitHub Campus Program, named on the NT Square signage.' },
            { icon: 'map-pin', title: 'Experience Center', text: 'A GitHub Experience Center at NT Square.' },
            { icon: 'building', title: 'Centre of Excellence', text: 'A Centre of Excellence partner on campus.' },
            { icon: 'cube', title: 'Student Developer Pack', text: 'The Student Developer Pack on campus.' },
            { icon: 'code', title: 'In the Curriculum', text: 'GitHub & Version Control, a module of its own.' },
          ] },
        { name: 'Sarvam AI', standing: 'Partnership', tagline: 'Foundation models for India’s languages.',
          logo: 'Claude/sarvam-ai.jpeg', logoAlt: 'sarvam', mark: 'partners/sarvam-mark.png',
          points: [
            { icon: 'globe', title: 'Indian Languages', text: 'Foundation models built for India’s languages, made in India.' },
            { icon: 'volume', title: 'Voice AI', text: 'Speech recognition and synthesis for Indian languages.' },
            { icon: 'flag', title: 'Sovereign AI', text: 'Selected under the IndiaAI Mission to build India’s own model.' },
            { icon: 'code', title: 'Open Weights', text: 'Models published for developers to run and fine-tune.' },
            { icon: 'tap-network', title: 'Developer Platform', text: 'APIs and agent tooling for Indic-language apps.' },
            { icon: 'handshake-check', title: 'AI Partner', text: 'An AI partner of Torii Minds, beside Claude, OpenAI and GitHub.' },
          ] },
      ],
    },
  },
  {
    key: 'torii-trainings', logos: ["are/ai-ready-engineer-logo.png"], title: 'Trainings', icon: 'graduation',
    kicker: 'Beyond the degree', heading: 'Training on top of the curriculum.',
    lead: 'Industry programmes that run alongside the degree, taught in person on campus.',
    points: [
      { icon: 'brain', title: 'AI Ready Engineer', text: '16 modules, offline, in the classroom.' },
      { icon: 'briefcase', title: 'PwC LaunchPad', text: 'A programme run with PwC.' },
      { icon: 'rocket', title: 'LaunchPad', text: 'From campus to career.' },
    ],
    items: n2(1, 9, (n) => `Torii/trainings/${n}.jpg`),
  },
  {
    key: 'torii-team', logos: ["snapshot/torii-logo.png","Claude/claude-certified-architect.png"], title: 'Torii Team', icon: 'user-badge',
    kicker: 'Trainers and mentors', heading: 'A dedicated team.',
    lead: 'The trainers and mentors behind every Torii programme, on campus with the students.',
    points: [
      { icon: 'certificate', title: '10 Claude Certified Architects', text: 'Certified by Anthropic, teaching AI.' },
      { icon: 'users', title: '24 trainers and mentors', text: 'One team, across every programme.' },
    ],
    /* The ten certified trainers first (HR Conclave's list), then the rest. */
    items: ['sudhir', 'bhargava', 'harshavardhini', 'naveen', 'akhilesh', 'azarunnisa', 'bobby', 'manikanta', 'peter', 'prasanth',
      'abraham', 'abhilash', 'abhishek', 'harika', 'hemavathi', 'jayanth', 'kiran-chaithu', 'kiran', 'prasanth-sir', 'rahul',
      'sampath', 'satish', 'suneetha', 'veera-babu'].map((n) => `Team/${n}.webp`),
  },
  {
    /* A slide about the in-house IT team, not its products (2026-09-28: "delete
       that in-house IT projects… we are already showing those projects in
       platforms… add a slide that represents… we have in-house IT where we
       include our students for doing the projects"). Drawn cards, no media. */
    key: 'torii-it', logos: ["snapshot/torii-logo.png"], title: 'In-house IT', icon: 'code',
    kicker: 'Built on campus', heading: 'An IT company inside the college.',
    lead: 'Torii’s in-house IT team takes students onto its projects: they learn by building software the college really uses.',
    points: [],
    cards: [
      { figure: 'code', kicker: 'In-house', title: 'Our own IT team', text: 'A software team on campus, building and running the college’s own platforms.' },
      { figure: 'users', kicker: 'Students on the team', title: 'Students build with us', text: 'Students join live projects alongside the developers: real work, not classroom exercises.' },
      { figure: 'grid', kicker: 'For the departments', title: 'Used every day', text: 'Tools made for the college’s departments, and used by them every day.' },
    ],
    items: [],
  },
  {
    key: 'torii-summits', logos: ["coe/aws full.png","coe/servicenow full.png","coe/redhat full.png","coe/snowflake full.webp"], title: 'Industry Summits', icon: 'globe',
    kicker: 'Out in the industry', heading: 'Where the industry meets.',
    lead: 'Students taken to the summits where the technology companies meet.',
    points: [
      { icon: 'cube', title: 'AWS Summit', text: 'Bengaluru, 2026.' },
      { icon: 'spark', title: 'ServiceNow AI Skills Summit', text: 'Hyderabad.' },
      { icon: 'star', title: 'Red Hat Academy Day', text: 'On open source and the cloud.' },
      { icon: 'flag', title: 'Snowflake FastTrack', text: 'The Data & AI webinar series.' },
    ],
    items: [
      ...['05', '04', '06', '03'].map((n) => `Events/aws-summit-2026/${n}.jpg`),
      ...['05', '06', '03', '01', '02', '04'].map((n) => `Events/servicenow-ai-skills-summit/${n}.jpg`),
      'Events/redhat-academy-day/01.jpg', 'Events/data-ai-fasttrack-webinar/01.jpg',
    ],
  },
  {
    /* The events HR Conclave shows that this deck did not (2026-09-28: "add
       additional events"): Achievers Day, SCINOVA 2026 and IKYA 2026, from
       uploads/Events/ (already here). */
    key: 'torii-events', logos: ['snapshot/torii-logo.png'], title: 'Torii Events', icon: 'event-sign',
    kicker: 'On campus', heading: 'Days worth celebrating.',
    lead: 'Achievers Day, the SCINOVA 2026 exhibition and IKYA 2026: the days Torii and NCET celebrate together.',
    points: [
      { icon: 'trophy', title: 'Achievers Day', text: 'Students and staff recognised on stage.' },
      { icon: 'atom', title: 'SCINOVA 2026', text: 'A science and innovation project exhibition, with its winners.' },
      { icon: 'sparkles', title: 'IKYA 2026', text: 'Students showing the AI products they built, stall by stall.' },
    ],
    items: [...n2(1, 16, (n) => `Events/achievers-day/${n}.jpg`), ...n2(1, 16, (n) => `Events/scinova-2026/${n}.jpg`), ...n2(1, 13, (n) => `Events/ikya-2026/${n}.jpg`)],
  },
  /* Success Stories was removed on request (2026-09-28); its media stays in
     uploads/Torii/success and Torii/deloitte-google. */
  {
    key: 'torii-hackathons', logos: ["snapshot/torii-logo.png"], title: 'Hackathons', icon: 'flame',
    kicker: 'Build it in 48 hours', heading: 'Ideas, built against the clock.',
    lead: 'The Smart India Hackathon 2025, hosted at NCET, and Torii’s own internal hackathons.',
    points: [
      { icon: 'trophy', title: 'Smart India Hackathon 2025', text: 'Hosted at NCET.' },
      { icon: 'clock', title: '48-hour builds', text: 'Torii’s internal team hackathons.' },
      { icon: 'play-circle', title: 'AI Cinema', text: 'A blockbuster hackathon of AI films.' },
    ],
    items: ['Torii/hackathons/sih.mp4', ...n2(1, 6, (n) => `Torii/hackathons/${n}.jpg`),
      ...['02', '03', '04', '05', '06'].map((n) => `Events/internal-team-hackathon/${n}.jpg`), 'Events/ai-cinema/01.jpg'],
  },
  {
    key: 'torii-project-week', logos: ["ProjectWeek/project-week-wordmark.png"], title: 'Project Week', icon: 'calendar',
    kicker: 'Torii programmes', heading: 'A week, one project.',
    lead: 'Teams plan a real project on chart paper and build it on laptops in a week, mentored by Torii.',
    points: [
      { icon: 'pencil', title: 'Planned on paper', text: 'Blueprints first, code after.' },
      { icon: 'code', title: 'Built on laptops', text: 'From idea to working project.' },
      { icon: 'users', title: 'Mentored', text: 'Torii mentors at every table.' },
    ],
    items: [...n2(1, 9, (n) => `ProjectWeek/${n}.jpg`), ...n2(1, 8, (n) => `ProjectWeek/m${n}.jpg`)],
  },
  {
    key: 'torii-project-street', logos: ["ProjectStreet/project-street-wordmark.png"], title: 'Project Street', icon: 'route',
    kicker: 'Torii programmes', heading: 'Every project, out in the open.',
    lead: 'Teams set their work up on easels along the campus walkway and explain it to everyone who stops.',
    points: [
      { icon: 'route', title: 'Along the walkway', text: 'The whole campus walks through.' },
      { icon: 'message', title: 'Explained, not submitted', text: 'Students present to mentors and faculty.' },
    ],
    items: ['ProjectStreet/film.mp4', ...n2(1, 16, (n) => `ProjectStreet/${n}.jpg`)],
  },
  {
    key: 'torii-nt-square', logos: ["NTSquare/nt-square-wordmark.png"], title: 'NT Square', icon: 'cube',
    kicker: 'Torii programmes', heading: 'Torii’s pavilion on campus.',
    lead: 'An open-air pavilion at the college, and the GitHub Experience Center inside it.',
    points: [
      { icon: 'building', title: 'An open-air pavilion', text: 'Programmes, certifications and partners on its walls.' },
      { icon: 'code', title: 'GitHub Experience Center', text: 'Where students meet GitHub.' },
    ],
    items: [...n2(1, 13, (n) => `NTSquare/${n}.jpg`), ...n2(1, 10, (n) => `NTSquare/gh${n}.jpg`)],
  },
  {
    key: 'torii-emerging', logos: ["snapshot/torii-logo.png"], title: 'Emerging Tech', icon: 'sparkles',
    kicker: 'Built by students', heading: 'What students build next.',
    lead: 'AI films, VR and games, and an app for the hostels: new technology in students’ hands.',
    points: [],
    cards: [
      /* The four films from Downloads/NGI/NGI/ai films (2026-09-29: "insert
         them in the AI films card… if I click that card the films need to
         play like our Netflix theme"): IMG_5866–5869.MP4, 848x480, already
         fast-start, copied as they are (uploads/Torii/ai-films/map.txt).
         Titles from what each film shows; posters are frames drawn off the
         films. */
      { figure: 'film', kicker: 'Made by students', title: 'AI Films', text: 'Students write, generate and edit short films with AI, and screen them at AI Cinema.',
        films: [
          { src: 'Torii/ai-films/film-1.mp4', poster: 'Torii/ai-films/poster-1.jpg', w: 848, h: 478, title: 'India’s Tech Future', text: 'From Bengaluru’s skyline to the students who will build what comes next.' },
          { src: 'Torii/ai-films/film-2.mp4', poster: 'Torii/ai-films/poster-2.jpg', w: 848, h: 480, title: 'A Legacy Since 1978', text: 'Every great legacy begins with a single vision.' },
          { src: 'Torii/ai-films/film-3.mp4', poster: 'Torii/ai-films/poster-3.jpg', w: 848, h: 480, title: 'Welcome to NCET', text: 'A walk through the campus, from the gate to the admission office.' },
          { src: 'Torii/ai-films/film-4.mp4', poster: 'Torii/ai-films/poster-4.jpg', w: 848, h: 478, title: 'Inside the Classroom', text: 'Classrooms, labs and mentors, as the students see them.' },
        ] },
      /* Maya, the AI anchor from HR Conclave's IT Development (2026-09-29:
         "one project in the IT development called Maya… put it in the VR
         game section… play that video if I click"): platforms/ai-anchor.mp4,
         1918x1078, 67s, already in uploads (its corner is signed "Maya"). */
      { figure: 'vr', kicker: 'Advanced technologies', title: 'VR & Gaming', text: 'AI and VR experiences, and Xbox VR setups where students build their own games.',
        films: [
          { src: 'platforms/ai-anchor.mp4', poster: 'Torii/vr/maya-poster.jpg', w: 1918, h: 1078, title: 'Maya, the AI Anchor', text: 'An AI anchor presenting from a virtual studio, built in-house by Torii.' },
        ] },
      { figure: 'phone', kicker: 'In development', title: 'Hostel Gate Pass', text: 'Students sign out and back in securely, and every movement is logged.' },
    ],
    items: [],
  },
];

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

/* The deck's clarity rule, as order-by-clarity.cjs states it for a 'rows'
   page: clear when its pixels cover a 500px-tall card and it is sharp. */
const cache = fs.existsSync(CLARITY) ? JSON.parse(fs.readFileSync(CLARITY, 'utf8')) : {};
const quality = (rel) => {
  const c = cache[rel];
  if (!c || typeof c.sharp !== 'number') return 1; // unmeasured: keep its place
  return Math.min(1, c.h / 500, c.w / 400) * Math.min(1, c.sharp / 40);
};
const tiered = (list) => [...list.filter((r) => quality(r) >= 0.75), ...list.filter((r) => quality(r) < 0.75).sort((a, b) => quality(b) - quality(a))];
/* Every tab opens on its large 16:9 photographs (2026-09-28: "every layout
   should start with 16:9 photos… whatever the larger photos we have"): clear
   landscape photographs first, largest first, then the rest in clarity
   order. */
const sizeCache = new Map();
const dims = (rel) => { if (!sizeCache.has(rel)) sizeCache.set(rel, sizeOf(path.join(UP, rel))); return sizeCache.get(rel); };
const wideFirst = (list) => {
  const clear = tiered(list);
  const wide = clear.filter((r) => { const [w, h] = dims(r); return w / h >= 1.55 && quality(r) >= 0.75; })
    .sort((a, b) => dims(b)[0] * dims(b)[1] - dims(a)[0] * dims(a)[1]);
  return [...wide, ...clear.filter((r) => !wide.includes(r))];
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
  const rows = TABS.map((t) => {
    for (const rel of t.items) if (!fs.existsSync(path.join(UP, rel))) throw new Error(`missing uploads/${rel}`);
    const films = t.items.filter((r) => /\.mp4$/i.test(r));
    const photos = wideFirst(t.items.filter((r) => !/\.mp4$/i.test(r)));
    /* Films first wherever a tab has one (2026-09-28), then the photographs,
       16:9 first. */
    const items = [...films, ...photos].map((rel) => {
      const [w, h] = FILMS[rel] || sizeOf(path.join(UP, rel));
      return { src: rel, w, h };
    });
    return {
      key: t.key,
      row: {
        title: t.title, iconKey: t.icon, status: 'published', intro: '',
        /* A tab may carry a block of its own (AI Partners' spotlight). */
        blocks: [t.block ? { layout: { x: 0, y: 0, w: 12, h: 15 }, title: t.title, ...t.block } : {
          type: 'topic-page', layout: { x: 0, y: 0, w: 12, h: 15 },
          title: t.title, kicker: t.kicker, heading: t.heading, lead: t.lead, base: '',
          points: t.points, items, cards: t.cards || [], logos: (t.logos || []).map((src) => ({ src, alt: '' })),
        }],
      },
    };
  });

  const db = JSON.parse(fs.readFileSync(DB, 'utf8'));
  fs.mkdirSync(BACKUPS, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  fs.copyFileSync(DB, path.join(BACKUPS, `db-before-torii-tabs-${stamp}.json`));
  const admin = (await request('POST', '/api/auth/login', {
    email: process.env.ADMIN_EMAIL || 'ngi@admin.com',
    password: process.env.ADMIN_PASSWORD || 'ngi@123',
  })).setCookie.match(/op_session=([^;]+)/)[1];

  const ids = [];
  for (const { key, row } of rows) {
    const existing = db.sections.find((s) => s.orgId === ORG && s.key === key);
    let id = existing?.id;
    if (id) await request('PATCH', `/api/sections/${id}`, row, admin);
    else id = ((await request('POST', `/api/orgs/${ORG}/sections`, { ...row, key }, admin)).json.section || {}).id;
    if (!id) throw new Error(`no id for ${key}`);
    ids.push(id);
    const b0 = row.blocks[0];
    console.log(`  ${existing ? 'updated' : 'created'}  ${row.title.padEnd(18)} ${b0.partners ? `${b0.partners.length} partners` : `${(b0.items || []).length} items`}${b0.cards?.length ? `, ${b0.cards.length} drawn cards` : ''}`);
  }

  const all = (await request('GET', `/api/orgs/${ORG}/sections`, null, admin)).json.sections
    .filter((s) => !s.parentId).sort((a, b) => a.order - b.order);
  const rest = all.filter((s) => !ids.includes(s.id)).map((s) => s.id);
  /* Torii at a Glance (publish-torii-hub.cjs) leads the run when it exists; the Torii pages stay behind it (card-only, CARD_PAGES in appStore.js). */
  const at = rest.indexOf((all.find((s) => s.key === 'torii-hub') || all.find((s) => s.key === AFTER)).id) + 1;
  await request('POST', `/api/orgs/${ORG}/sections/reorder`, { order: [...rest.slice(0, at), ...ids, ...rest.slice(at)] }, admin);

  const back = (await request('GET', `/api/orgs/${ORG}/sections`, null, admin)).json.sections
    .filter((s) => !s.parentId).sort((a, b) => a.order - b.order);
  const bad = back.filter((s) => ids.includes(s.id) && !['topic-page', 'partner-spotlight'].includes(s.blocks[0]?.type));
  if (bad.length) throw new Error('topic-page normalised away: restart the server');
  console.log(`  order     … ${back.slice(back.findIndex((s) => s.key === AFTER), back.findIndex((s) => s.key === AFTER) + ids.length + 2).map((s) => s.title).join(' · ')}`);
})().catch((e) => { console.error('  ERROR ' + e.message); process.exitCode = 1; });

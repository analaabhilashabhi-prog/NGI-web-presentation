#!/usr/bin/env node
/**
 * Placements and Student Achievements in the streaming layout (2026-09-25, on
 * request: "apply the Netflix theme for the students achievements and
 * placements… if we are having vertical photos… side by side till it fills
 * our screen… with a nice decent gap"). Block `stream-gallery` with
 * `fit: 'rows'` (StreamGallery.js): one category on the big screen as pages
 * of photographs standing side by side, the rest in the row along the foot.
 *
 * Nothing is retyped. The categories are read off the blocks as they stand
 * (the placement wall's chapters and companies, the story wall's
 * achievements), so the photographs, names and order are the ones already
 * filed. Only the new arrangement is written:
 *   - Placements: Placement Journeys, then All Placements (every company's
 *     cards together, so the screen fills), then one category per company.
 *   - Student Achievements: one category per achievement, the ones with the
 *     most photographs first.
 * The blocks they replace are kept whole in backups/db-before-stream-rows-*,
 * and each old block's JSON is also kept beside this tool's output there.
 *
 *   node tools/publish-stream-rows.cjs
 */
const fs = require('fs');
const path = require('path');
const http = require('http');

const ROOT = path.resolve(__dirname, '..');
const DB = path.join(ROOT, 'backend/data/db.json');
const UP = path.join(ROOT, 'backend/uploads');
const BACKUPS = path.join(ROOT, 'backend/data/backups');
const HOST = { host: '127.0.0.1', port: Number(process.env.PORT) || 4174 };
const ORG = 'technical-hub';

function dim(file) {
  const b = fs.readFileSync(file);
  if (b[0] === 0x89) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  for (let i = 2; i < b.length;) {
    if (b[i] !== 0xff) { i++; continue; }
    const m = b[i + 1];
    const len = b.readUInt16BE(i + 2);
    if (m >= 0xc0 && m <= 0xc2) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    i += 2 + len;
  }
  return [0, 0];
}
const item = (base, src, w, h) => {
  const file = path.join(UP, base, src);
  if (!fs.existsSync(file)) throw new Error(`missing ${base}/${src}`);
  if (!w || !h) [w, h] = dim(file);
  return { src, w, h };
};

function placements(old) {
  const base = old.base || 'Placements';
  const chapters = old.chapters || [];
  const journeys = chapters.find((c) => c.key === 'journeys');
  const company = chapters.find((c) => c.key === 'companywise');
  const groups = [];
  if (journeys) {
    groups.push({ name: 'Placement Journeys', kicker: 'Career Outcomes',
      items: journeys.groups.flatMap((g) => g.images).map((i) => item(base, i.src, i.w, i.h)) });
  }
  if (company) {
    groups.push({ name: 'All Placements', kicker: 'Career Outcomes',
      items: company.groups.flatMap((g) => g.images).map((i) => item(base, i.src, i.w, i.h)) });
    for (const g of company.groups) {
      groups.push({ name: g.name, kicker: 'Placed at', items: g.images.map((i) => item(base, i.src, i.w, i.h)) });
    }
  }
  /* full: the cards take the whole slide (2026-09-28). */
  return { type: 'stream-gallery', layout: { x: 0, y: 0, w: 12, h: 15 }, fit: 'rows', full: true,
    brand: 'Placements', kicker: 'Career Outcomes', base, groups };
}

function achievements(old) {
  const tidy = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const groups = (old.stories || []).map((s, n) => ({
    name: tidy(s.name), kicker: 'Achievement', n,
    items: [s.photo, ...(s.backdrop || [])].filter(Boolean).map((src) => item('', src)),
  }));
  /* The achievements with the most photographs open; ties keep their order.
     The folder named "Student Achievements" is not first, because the brand
     top left already says that. */
  const score = (g) => (g.name === 'Student Achievements' ? 1.5 : g.items.length);
  groups.sort((a, b) => score(b) - score(a) || a.n - b.n);
  /* The new photographs (2026-09-29: "new achievements of the students…
     replace old photos with these… the categories we don't have [new photos
     for], leave them… every photo is 16:9… shown individually in big
     screen"). Downloads/SStudent Achievements (2)/…/Student Achievements, one
     folder per achievement, re-encoded to JPEG under new names (new-NN.jpg,
     so no browser serves an old copy). A folder that matches a category
     replaces its photographs; a folder with no category adds one. */
  const NEW = [
    ['Certifications completed', [['certifications-completed/new-01.jpg', 1672, 941]]],
    ['CSE(AIML) student passed NCC ‘C’ Certificate', [['cse-aiml-student-passed-ncc-c-certificate/new-01.jpg', 1672, 941]]],
    ['DS Student Won First Prize in Coding Contest', [['ds-student-won-first-prize-in-coding-contest/new-01.jpg', 1672, 941]]],
    ['ECE students secured Runner Up Position in the Inter Departmental Throw ball Competition', [['ece-students-secured-runner-up-position-in-the-inter-departm/new-01.jpg', 1254, 1254]]],
    ['ECE students won First Place in Poster Presentation', [['ece-students-won-first-place-in-poster-presentation/new-01.jpg', 1672, 941], ['ece-students-won-first-place-in-poster-presentation/new-02.jpg', 1672, 941]]],
    ['International Summer Internship', [['international-summer-internship/new-01.jpg', 1672, 941], ['international-summer-internship/new-02.jpg', 1672, 941], ['international-summer-internship/new-03.jpg', 1672, 940]]],
    ['National Workshop at RVCE', [['national-work-shop-at-rvce/new-01.jpg', 1321, 1191], ['national-work-shop-at-rvce/new-02.jpg', 1672, 941]]],
    ['Participation in Ideathon 3.0 as part of Kalpavikas 1.0 by Students of ECE', [['participation-in-ideathon-3-0-as-part-of-kalpavikas-1-0-by-s/new-01.jpg', 1672, 941]]],
    ['Students Published Research Papers in IEEE Xplore', [['student-published-research-pappers-in-iee-xplore/new-01.jpg', 1672, 941]]],
    ['Students participated in ServiceNow AI Skill Summit at Hyderabad', [['students-participated-in-servicenow-ai-skill-summit-at-hyder/new-01.jpg', 1672, 941], ['students-participated-in-servicenow-ai-skill-summit-at-hyder/new-02.jpg', 1671, 941]]],
  ];
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  const added = [];
  for (const [name, photos] of NEW) {
    const items = photos.map(([src, w, h]) => ({ src: `achievements/${src}`, w, h }));
    const g = groups.find((x) => norm(x.name) === norm(name));
    if (g) g.items = items; else added.push({ name, kicker: 'Achievement', items });
  }
  groups.push(...added);
  /* Each photograph covers the whole screen (2026-09-29: "I don't want empty
     spaces… cover the entire screen"): cover mode, no letterbox bars. */
  return { type: 'stream-gallery', layout: { x: 0, y: 0, w: 12, h: 15 }, fit: 'cover', bleed: true,
    brand: 'Student Achievements', kicker: 'Achievement', base: '',
    groups: groups.map(({ n, ...g }) => g) };
}

/* Campus Events (2026-09-28: "the Netflix theme… to the events also"): one
   category per event, in the wall's own order, with the wall's own short
   names. The photographs are small (125–960px), so this is the Student
   Achievements layout (a page with the name under it), not full screen. */
function events(old) {
  const base = old.base || 'Events';
  const groups = (old.chapters || []).flatMap((c) => c.groups || [])
    .filter((g) => g.name && g.images?.length)
    .map((g) => ({ name: g.name, kicker: 'Campus Event', items: g.images.map((i) => item(base, i.src, i.w, i.h)) }));
  /* Smart India Hackathon 2025 first, its film first (2026-09-28: "in the
     campus events I want SIH video in the first place"): Downloads/NGI/NGI/
     SIH 2025.mp4, 1920x1080, no baked-in bars (zoom 1), already fast-start.
     order-by-clarity.cjs pins the category first (PINNED). */
  const sih = groups.find((g) => g.name === 'Smart India Hackathon 2025');
  if (sih) {
    /* Then the user's three photographs, "sih 1–3" (Downloads/NGI and
       Downloads), ahead of the event's older ones. */
    sih.items.unshift({ src: 'smart-india-hackathon-2025/sih-2025.mp4', w: 1920, h: 1080, zoom: 1, start: 12 },
      ...['sih-1.jpg', 'sih-2.jpg', 'sih-3.jpg'].map((f) => item(base, `smart-india-hackathon-2025/${f}`)));
    groups.splice(groups.indexOf(sih), 1);
    groups.unshift(sih);
  }
  /* IKYA 2018 second (2026-09-28: "another video… IKYA… Allu Arjun talk… to
     the second event… start the video from the 40 seconds"): Downloads/NGI/
     NGI/2026 new videos/14. IKYA_Allu Arjun talk.mp4, 1280x720, 5m34s, no
     bars, already fast-start. Pinned second in order-by-clarity.cjs. */
  groups.splice(sih ? 1 : 0, 0, { name: 'IKYA 2018', kicker: 'Campus Event',
    items: [{ src: 'ikya-2018/allu-arjun-talk.mp4', w: 1280, h: 720, zoom: 1 }] });
  /* Sports third (2026-09-28: "third event as a sports events… two vertical
     videos… played side by side with some decent spacing"): NCET HOWZZAT
     CORRECTION (4).mp4 (1080x1920, 52s, already fast-start) and sports.mp4
     (720x1280, 26s, re-muxed fast-start), from 2026 new videos. Vertical
     reels in a rows category share one page, side by side; the shorter loops
     until the longer ends. Pinned third in order-by-clarity.cjs. */
  groups.splice(sih ? 2 : 1, 0, { name: 'Sports', kicker: 'Campus Event', fit: 'rows',
    lead: 'Cricket on the grounds and Spike & Shoot on the court: sport at NCET.',
    items: [{ src: 'sports/howzzat.mp4', w: 1080, h: 1920 }, { src: 'sports/sports.mp4', w: 720, h: 1280 }] });
  /* Dasara Movie Promotion fourth (2026-09-28: "9. Nani Dasara Movie event
     promotion… start the video from 23 seconds"): 1280x720, 12m35s, already
     fast-start, with about 70 rows of black baked in top and bottom, so it
     plays at zoom 1.25. Pinned fourth in order-by-clarity.cjs. */
  groups.splice(sih ? 3 : 2, 0, { name: 'Dasara Movie Promotion', kicker: 'Campus Event',
    items: [{ src: 'dasara-promotion/nani-dasara.mp4', w: 1280, h: 720, zoom: 1.25 }] });
  /* Ganesh Chaturthi fifth (2026-09-28: "7. Ganesh Chathurthi celebrations…
     add this video"): 1920x1080, 5m56s, no bars, re-muxed fast-start (654MB,
     its moov was at the end). Pinned fifth in order-by-clarity.cjs. */
  groups.splice(sih ? 4 : 3, 0, { name: 'Ganesh Chaturthi Celebrations', kicker: 'Campus Event',
    items: [{ src: 'ganesh-chaturthi/celebrations.mp4', w: 1920, h: 1080, zoom: 1 }] });
  /* HR Conclave first (2026-09-29: "this is new event… add the two videos
     and rest of the photos… this event need to be in the first… play those
     2 videos 10 sec each… like a trailer… some bits from the 1st video and
     some from the 2nd"). D:/HR CONCLAVE: C0055.MP4 (the meeting, 66s) and
     C0068.MP4 (a speaker at her desk, 90s), both 1920x1080 and re-muxed
     fast-start as film-1/film-2; the trailer alternates four 2.5s cuts from
     each, 20s in all, moments picked off contact sheets. The twenty
     photographs are 7008px camera originals re-encoded to 2400 (map.txt
     names each source), the group photograph at the Administrative Block
     first. Pinned first in order-by-clarity.cjs. */
  /* IKYA 2026 first, HR Conclave second (2026-09-29: "IKYA 2026… add that to
     the events… this needs to be first, next HR Conclave, after that the
     videos we have added recently"). The film is Downloads/NGI/NGI/IKYA
     2026.mp4, copied to Events/ikya-2026/ikya-2026.mp4 once it is a real
     file (the copy that arrived was 0 bytes); until then the category opens
     on its photographs, the thirteen already filed for Torii Events. Pinned
     first in order-by-clarity.cjs. */
  const IKYA_FILM = 'ikya-2026/ikya-2026.mp4';
  const filmReady = (() => { try { return fs.statSync(path.join(ROOT, 'backend/uploads', base, IKYA_FILM)).size > 1024; } catch { return false; } })();
  /* The film alone (same day: "I'll have a video, I want you to play that
     video, not the photos"). Until the file is real the category is left
     out rather than shown with photographs. */
  const ikya = filmReady ? { name: 'IKYA 2026', kicker: 'Campus Event', items: [{ src: IKYA_FILM, w: 1920, h: 1080, zoom: 1 }] } : null;
  if (!filmReady) console.log(`  IKYA 2026: no film yet (backend/uploads/Events/${IKYA_FILM}), category left out`);
  const F1 = 'hr-conclave/film-1-web.mp4', F2 = 'hr-conclave/film-2-web.mp4';
  const cut = (src, from) => ({ src, from, dur: 2.5 });
  groups.unshift({ name: 'HR Conclave', kicker: 'Campus Event',
    items: [
      { src: F1, w: 1920, h: 1080, zoom: 1,
        cuts: [cut(F1, 2), cut(F2, 17), cut(F1, 14), cut(F2, 41), cut(F1, 26), cut(F2, 57), cut(F1, 44), cut(F2, 65)] },
      ...['04', '08', '07', '06', '10', '09', '05', '01', '02', '03', '12', '13', '14', '11', '15', '16', '17', '18', '19', '20']
        .map((n) => ({ src: `hr-conclave/${n}.jpg`, w: 2400, h: 1351 })),
    ] });
  if (ikya) groups.unshift(ikya);
  /* Every photograph full screen, one at a time (2026-09-30: "for the photos… we have so much empty space… the entire screen… every photo every video"), as Student Achievements is. Sports keeps its page of two reels side by side. */
  return { type: 'stream-gallery', layout: { x: 0, y: 0, w: 12, h: 15 }, fit: 'cover', bleed: true,
    brand: 'Campus Events', kicker: 'Campus Event', base, groups };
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
  const db = JSON.parse(fs.readFileSync(DB, 'utf8'));
  const find = (key) => db.sections.find((s) => s.orgId === ORG && s.key === key);
  const jobs = [
    /* Placements is a placement-board now (publish-placements-board.cjs,
       2026-09-28); this tool no longer rebuilds it. */
    { key: 'success-stories', build: achievements, from: 'story-wall' },
    { key: 'achievements', build: events, from: 'placement-wall' },
  ];
  fs.mkdirSync(BACKUPS, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  fs.copyFileSync(DB, path.join(BACKUPS, `db-before-stream-rows-${stamp}.json`));
  const admin = (await request('POST', '/api/auth/login', {
    email: process.env.ADMIN_EMAIL || 'ngi@admin.com',
    password: process.env.ADMIN_PASSWORD || 'ngi@123',
  })).setCookie.match(/op_session=([^;]+)/)[1];

  for (const job of jobs) {
    const section = find(job.key);
    if (!section) throw new Error(`no section ${job.key}`);
    /* Read the source block: the old one on a first run, and on a re-run the
       copy kept in the earliest backup that still has it. */
    let old = section.blocks.find((b) => b.type === job.from);
    if (!old) {
      const files = fs.readdirSync(BACKUPS).filter((f) => f.startsWith('db-before-stream-rows-')).sort();
      for (const f of files) {
        const s = JSON.parse(fs.readFileSync(path.join(BACKUPS, f), 'utf8')).sections.find((x) => x.id === section.id);
        old = s?.blocks.find((b) => b.type === job.from);
        if (old) break;
      }
    }
    if (!old) throw new Error(`${job.key}: no ${job.from} block to read`);
    const block = job.build(old);
    const back = (await request('PATCH', `/api/sections/${section.id}`, { blocks: [block] }, admin)).json;
    const got = (back.section || back).blocks[0];
    if (got?.type !== 'stream-gallery' || got.fit !== block.fit) throw new Error('normalised away: restart the server');
    console.log(`  ${section.title}: ${got.groups.length} categories, ${got.groups.reduce((n, g) => n + g.items.length, 0)} photographs`);
  }
  /* The clearest photographs first (2026-09-28): this tool writes its own
     order, so the clarity pass runs after it every time. */
  require('child_process').execFileSync(process.execPath, [path.join(__dirname, 'order-by-clarity.cjs')], { stdio: 'inherit' });
})().catch((e) => { console.error('  ERROR ' + e.message); process.exitCode = 1; });

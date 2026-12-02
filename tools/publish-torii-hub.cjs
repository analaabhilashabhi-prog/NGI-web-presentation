#!/usr/bin/env node
/**
 * Torii at a Glance (2026-09-29: "whatever the stuff we are showing, those
 * all need to be in one page only… small cards… for everything one icon… if
 * we click on that icon we go to that tab… small description… don't miss any
 * stuff… every little page as a card… if we already have the icon use that
 * one, if not create one… highlighted… our theme").
 *
 * Block `icon-hub` (IconHub.js): one card per Torii tab, plus the three things
 * Emerging Tech holds (AI Films, VR & Gaming, Hostel Gate Pass) and AI Ready
 * Engineer, Torii's programme. A tab's card takes the tab's own icon, read off
 * the row as it stands, so the page and the pane never disagree. The three
 * inside Emerging Tech take `clapper` and two icons drawn for them,
 * `vr-headset` and `gate-pass`. Creates or updates the row `torii-hub` and
 * places it after the Video Gallery, first in the Torii run.
 *
 *   node tools/publish-torii-hub.cjs
 */
const http = require('http');

const HOST = { host: '127.0.0.1', port: Number(process.env.PORT) || 4174 };
const ORG = 'technical-hub';
const KEY = 'torii-hub';
const AFTER = 'testimonials';

/* [target key, title, line, icon override]. Lines from each tab's own words. */
/* [target key, title, art]. Art is the tab's own mark from inside the page
   (its wordmark, logo or badge; a cluster for partners and summits), else
   the page's own drawn figure, else a figure from the shared kit that
   stands for it (2026-09-29, second cut: "the icons that we are using
   inside… just the icon and the title"). */
const L = (...logos) => ({ logos }), F = (figure) => ({ figure });
const CARDS = [
  ['torii', 'Torii Minds', L('snapshot/torii-logo.png')],
  ['torii-classrooms', 'Classrooms', F('users')],
  ['torii-ai-labs', 'AI Labs', L('Torii/logos/claude.png')],
  ['torii-partners', 'AI Partners', L('partners/claude-mark.svg', 'partners/openai-mark.webp', 'partners/github-mark.png', 'partners/sarvam-mark.png')],
  ['torii-trainings', 'Trainings', L('are/ai-ready-engineer-logo.png')],
  ['torii-team', 'Torii Team', L('Claude/claude-certified-architect.png')],
  ['torii-it', 'In-house IT', F('code')],
  ['torii-summits', 'Industry Summits', L('coe/aws full.png', 'coe/servicenow full.png', 'coe/redhat full.png', 'coe/snowflake full.webp')],
  ['torii-events', 'Torii Events', F('medal')],
  ['torii-hackathons', 'Hackathons', F('podium')],
  ['torii-project-week', 'Project Week', L('ProjectWeek/project-week-wordmark.png')],
  ['torii-project-street', 'Project Street', L('ProjectStreet/project-street-wordmark.png')],
  ['torii-nt-square', 'NT Square', L('NTSquare/nt-square-wordmark.png')],
  ['torii-emerging', 'Emerging Tech', F('chip')],
  ['torii-emerging', 'AI Films', F('film')],
  ['torii-emerging', 'VR & Gaming', F('vr')],
  ['torii-emerging', 'Hostel Gate Pass', F('phone')],
  ['ai-ready-engineer', 'AI Ready Engineer', L('are/ai-ready-engineer-logo.png')],
];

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
  const admin = (await request('POST', '/api/auth/login', {
    email: process.env.ADMIN_EMAIL || 'ngi@admin.com',
    password: process.env.ADMIN_PASSWORD || 'ngi@123',
  })).setCookie.match(/op_session=([^;]+)/)[1];
  const all = (await request('GET', `/api/orgs/${ORG}/sections`, null, admin)).json.sections
    .filter((s) => !s.parentId).sort((a, b) => a.order - b.order);
  const byKey = (k) => all.find((s) => s.key === k);

  const items = CARDS.map(([key, title, art]) => {
    if (!byKey(key)) throw new Error(`no row ${key}`);
    for (const src of art.logos || []) if (!require('fs').existsSync(require('path').join(__dirname, '../backend/uploads', src))) throw new Error(`missing uploads/${src}`);
    return { key, title, ...art };
  });
  const row = {
    title: 'Torii at a Glance', iconKey: 'layers', status: 'published', intro: '',
    blocks: [{
      type: 'icon-hub', layout: { x: 0, y: 0, w: 12, h: 15 }, cols: 6,
      title: 'Torii at a Glance', kicker: 'Everything Torii, on one page',
      heading: 'Torii Minds at NCET.',
      lead: 'Every part of Torii on the campus. Press a card to open it.',
      logo: 'snapshot/torii-logo.png', items,
    }],
  };
  /* Bridging the Gap (2026-09-29: "one is how we are filling the gap between
     academics and industries using in-house IT company called Torii… a
     special slide… with icons and entrance animations… after that this Torii
     one"): block `bridge-hero` (BridgeHero.js), the first of the Torii run's
     two slides. Every plank's words are the Torii tabs' own facts. */
  const bridge = {
    title: 'Bridging the Gap', iconKey: 'link', status: 'published', intro: '',
    blocks: [{
      type: 'bridge-hero', layout: { x: 0, y: 0, w: 12, h: 15 },
      /* Third cut (2026-09-29: "bridging the gap between academics and
         industry through Torii… not that much information… clean lines,
         small major details"): two pillars, the gap between them, Torii
         the keystone of the bridge, four small tags. */
      /* Fifth cut (2026-09-29: 'change the entire theme… very premium, our
         theme… your decision'): three cards joined by connectors. */
      /* Fourth cut (2026-09-29: 'from class to Torii, Torii to industry…
         very clean and minimal'): three pillars, two bridges, two tags. */
      title: 'Torii Minds', kicker: 'The bridge',
      heading: 'From the classroom, through Torii, to industry.',
      lead: 'Torii Minds, the college’s own IT company, is the step between.',
      logo: 'snapshot/torii-logo.png',
      left: { title: 'Academics', kicker: 'Where students learn', logo: 'TrustedBy/nagarjuna-group-of-institutions.png', items: [] },
      middle: { title: 'Torii Minds', kicker: 'Where learning meets work', items: [] },
      right: { title: 'Industry', kicker: 'Where careers begin', items: [] },
      planks: [
        { icon: 'graduation', title: 'Training' },
        { icon: 'code', title: 'Real projects' },
      ],
    }],
  };
  const upsert = async (key, r) => {
    let rid = byKey(key)?.id;
    if (rid) await request('PATCH', `/api/sections/${rid}`, r, admin);
    else rid = ((await request('POST', `/api/orgs/${ORG}/sections`, { ...r, key }, admin)).json.section || {}).id;
    if (!rid) throw new Error(`no id for ${key}`);
    return rid;
  };
  const bid = await upsert('torii-bridge', bridge);
  const id = await upsert(KEY, row);

  const now = (await request('GET', `/api/orgs/${ORG}/sections`, null, admin)).json.sections
    .filter((s) => !s.parentId).sort((a, b) => a.order - b.order);
  const rest = now.filter((s) => s.id !== id && s.id !== bid).map((s) => s.id);
  const at = rest.indexOf(now.find((s) => s.key === AFTER).id) + 1;
  await request('POST', `/api/orgs/${ORG}/sections/reorder`, { order: [...rest.slice(0, at), bid, id, ...rest.slice(at)] }, admin);
  const bback = (await request('GET', `/api/orgs/${ORG}/sections`, null, admin)).json.sections.find((s) => s.id === bid);
  if (bback.blocks[0]?.type !== 'bridge-hero') throw new Error('bridge-hero normalised away: restart the server');
  const back = (await request('GET', `/api/orgs/${ORG}/sections`, null, admin)).json.sections.find((s) => s.id === id);
  if (back.blocks[0]?.type !== 'icon-hub') throw new Error('normalised away: restart the server');
  console.log(`  ${items.length} cards: ${items.map((i) => `${i.title} (${i.figure || i.logos.length + ' logo'})`).join(', ')}`);
})().catch((e) => { console.error('  ERROR ' + e.message); process.exitCode = 1; });

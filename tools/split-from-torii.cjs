/**
 * One-off, 2026-09-23: the code edits that turn the shared repository into the
 * NGI deck on its own. Run once after cloning; every replacement asserts the
 * text it expects, so a second run fails loudly rather than doing anything.
 *
 *   node tools/split-from-torii.cjs
 *
 * What it changes, and why each one:
 *   - `HIDDEN_ORGS` in appStore.js hid NGI so Torii's deck showed alone. Here
 *     Torii's organization is removed from the store outright (drop-torii.cjs),
 *     so nothing needs hiding and the list is empty.
 *   - `HIDDEN_ROWS.torii` is gone for the same reason — there is no Torii.
 *   - The sign-in page's tiles and headline named three organizations; this
 *     deck is one.
 *   - render.yaml / package.json name the service, so a Render deploy of this
 *     folder does not collide with the Torii one.
 *   - README's credential table shows the NGI addresses.
 * Port and addresses in the tools were changed with sed and are recorded in
 * CLAUDE.md.
 */
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');

function patch(rel, pairs) {
  const file = path.join(ROOT, rel);
  let s = fs.readFileSync(file, 'utf8');
  /* The clone checked out with CRLF (core.autocrlf); match in the file's own line ending. */
  const CR = String.fromCharCode(13);
  const LF = String.fromCharCode(10);
  const eol = s.includes(CR + LF) ? CR + LF : LF;
  for (let [from, to] of pairs) {
    from = from.split(LF).join(eol); to = to.split(LF).join(eol);
    if (!s.includes(from)) throw new Error(`${rel}: expected text not found:\n${from}`);
    s = s.replace(from, to);
  }
  fs.writeFileSync(file, s);
  console.log(`  patched  ${rel}  (${pairs.length})`);
}

patch('frontend/src/context/appStore.js', [
  [
`export const HIDDEN_ORGS = [
  'technical-hub',        // NGI and NCET
];`,
`export const HIDDEN_ORGS = [
  /* Nothing. This folder is the NGI deck on its own (2026-09-23): Torii's
     organization was removed from the store by tools/drop-torii.cjs rather
     than hidden here, so what the pane offers is what the store holds. */
];`,
  ],
  [
`  /* Torii, on request 2026-09-16; Placements added 2026-09-17. */
  torii: [
    'industry-alliances',   // Industry Alliances
    'history-milestones',   // History & Milestones
    'success-stories',      // Success Stories
    'testimonials',         // Video Resumes  (the key is not the title)
    'placements',           // Placements
  ],
};`,
`  /* Torii's list went with Torii's organization (2026-09-23) — it lives on
     in the Torii repository, not here. */
};`,
  ],
]);

patch('frontend/src/pages/LoginPage.js', [
  [
`const ORG_TILES = [
  { mark: 'NGI', name: 'NGI', tag: 'Engineering depth, industry ready.', bg: '#008638', fg: '#FFBB00' },
  { mark: 'T', name: 'Torii', tag: 'Step in. Stand out.', bg: '#000000', fg: '#E95A22' },
  { mark: 'N', name: 'NCET', tag: 'Nagarjuna College of Engineering & Technology', bg: '#047738', fg: '#D6AB30' },
];`,
`const ORG_TILES = [
  /* One deck in this copy (2026-09-23): NGI, presenting for NCET too. */
  { mark: 'NGI', name: 'NGI and NCET', tag: 'Nagarjuna Group of Institutions', bg: '#008638', fg: '#FFBB00' },
];`,
  ],
  [
`              'Three organizations. One projector-ready story.',`,
`              'Nagarjuna Group of Institutions. One projector-ready story.',`,
  ],
]);

patch('render.yaml', [[`    name: webpresentation`, `    name: ngi-webpresentation`]]);
patch('package.json', [[`  "name": "webpresentation",`, `  "name": "ngi-webpresentation",`]]);
patch('README.md', [
  ['| Admin | `Torii@123.com` | `ngi@123` |', '| Admin | `ngi@admin.com` | `ngi@123` |'],
  ['| Presenter | `Torii@present.com` | `ngi@123` |', '| Presenter | `ngi@present.com` | `ngi@123` |'],
]);
console.log('  done');

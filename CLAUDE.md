# Organization Presentation Portal — working brief

A projector-ready digital brochure a presenter walks through live, built to attract
colleges and universities into MOUs and academic partnerships. Three organizations
sharing one pane, fifteen sections each, role-based login.

## This folder is the NGI deck on its own — read this first

**Split off from the shared repository on 2026-09-23** ("I want that code
separately so that I have to give that NGI to the Nagarjuna universities…
Torii stays here without any changes"). `C:\Users\HP\Downloads\HR Conclave
Presentation` is the Torii deck and its GitHub repository; **this folder is a
clone of it at commit `5a7baca` with Torii taken out**, and the two have
diverged from that moment. Nothing done here reaches Torii and nothing done
there reaches here — a change wanted on both has to be made twice.

Everything below this section was written for the shared repository and
describes both decks. Read it with these differences in mind:

| | Torii repository | this folder |
| --- | --- | --- |
| organizations in the store | Torii and NGI (NGI hidden by `HIDDEN_ORGS`) | **NGI only** — Torii removed by `tools/drop-torii.cjs`, backup in `backend/data/backups/db-before-drop-torii-*` |
| sections | 40 | **19**, all NGI's (Profile of NCET and Vision & Mission became rows of their own on 2026-09-24). `HIDDEN_ROWS` switches off Certifications and, since 2026-09-24 ("for now"), **Governance Council** (key `leadership-journey`) together with its four pages, which are only reached through it — so the pane and the deck show **13**. Delete the line to bring them back. |
| port | 4173 | **4174**, so both servers run on one machine; every tool's default port was changed with it |
| admin | `Torii@123.com` / `Admin@123` | **`ngi@admin.com`** / `ngi@123` |
| presenter | `Torii@present.com` / `Present@123` | **`ngi@present.com`** / `ngi@123` |
| sign-in page | opens on Presenter, prefilled | the same, with the ngi presenter; one tile, "NGI and NCET" |
| git remote | `analaabhilashabhi-prog/web-presentations` | **none** — deliberately, so a push from here can never land on Torii's repository; add NGI's own when it exists |
| Render service name | `webpresentation` | `ngi-webpresentation` |

**The addresses.** The user said "the email is ngi@123.com… for the presenter
and the normal one also". Two accounts cannot share one address, since the
address is what a sign-in is looked up by, so the presenter follows the same
pattern Torii's did: `ngi@present.com`. `ensureSeedUsers` reconciles by role,
so on first boot the existing Torii-addressed accounts were renamed rather than
duplicated — measured: `ngi@123.com` and `ngi@present.com` sign in, the old
`Torii@123.com` is refused with 401, and `db.json` holds two users.


**Changed again on 2026-09-30** (on request): admin `ngi@admin.com` / `ngi@123`, presenter `ngi@present.com` / `ngi@123`. The defaults in `env.js`, every tool's fallback, the docs and `HOW TO START.txt` carry them. The stored accounts were rotated once by booting with `ADMIN_PASSWORD`/`PRESENTER_PASSWORD` set, since a default alone never overwrites a stored hash. Measured: both sign in with 200, and the old `ngi@123.com` / `Admin@123` and `Present@123` get 401. `runtime/node.exe` (portable Node, gitignored) and `START PRESENTATION.bat` let a colleague run the deck by double-click with nothing installed.

**What was done, in order**, so it can be repeated on a fresh clone:

1. `git clone` of the Torii repository; `git remote remove origin`.
2. `sed` 4173 → 4174 in every file that names the port (50 files: the server's
   default, every tool, the docs), and `Torii@123.com` / `Torii@present.com`
   → the ngi addresses in the 43 files that carry the fallback credentials.
3. `node tools/drop-torii.cjs` with no server running — 23 Torii sections and
   the organization out, sessions cleared, 391 Torii-referenced assets counted
   (385 used by no NGI section) and **left in `uploads/`**: assets are shared,
   there is no delete route, and a wrong guess deleting media is unrecoverable.
   That is also the one thing to know before handing this folder over —
   `backend/uploads/` still holds Torii's photographs as files, unreferenced.
   Pruning them is a deliberate job for another day, not a side effect.
4. `node tools/split-from-torii.cjs` — the code edits: `HIDDEN_ORGS` emptied,
   `HIDDEN_ROWS.torii` removed, the sign-in page's three tiles made one, the
   service renamed in `render.yaml` and `package.json`, README's table. Every
   replacement asserts the text it expects, so it cannot run twice; it also
   has to match in the clone's own line ending, because the checkout came out
   CRLF and the first attempt found nothing.

**The sign-in page wears NGI's colours.** `applyTheme(null)` used to clear the
inline brand variables and let the stylesheet's `:root` defaults show, and those
defaults are Torii's black and orange — so the one green-and-gold tile sat over an
orange Sign in button. In this copy `theme.js` carries `SIGN_IN_PALETTE`, NGI's
values from `config/themes.js`, put through the same `applyPalette` every deck's
palette goes through. Measured: the button is #FFBB00 with #111827 text (the
computed on-colour), `--accent-ink` #8C6700, 0 console errors. Keep the two
palettes in step if NGI's ever changes.

**Measured on 4174, headless Chrome, fresh session:** `/api/auth/me` serves
the ngi presenter as `prefill`; the sign-in page opens on Presenter with both
boxes filled and focus on the button; Enter lands on the deck's landing page,
"Start the presentation" opens NGI's first slide; the org strip holds one tab;
the down arrow walks **16 distinct slides** and comes back round; `/api/orgs`
lists `technical-hub` alone and `/api/orgs/torii/sections` is 404; 0 console
errors; the Torii server on 4173 unaffected and its repository clean.

**Not yet live anywhere.** There is no GitHub repository for this folder and
no host; `render.yaml` is ready for one. The Deploy-to-Render link in
`DEPLOY.md` still names Torii's repository and must be repointed once NGI's
exists. `https://profile.technicalhub.io` is the host that has been serving the
shared deck — on an old commit — and is the natural home for this one.



## Five colours, and nothing else (2026-09-23)

"The NGI logo colours, orange and blue — black, white, grey. Only these five
colours for the entire website." The palette is now the NGI wordmark's own,
measured off `uploads/ngi-wordmark-*.jpg` through the canvas: **navy
`#171F48`** (the N and the I, 10,363 px mean) and **orange `#EF8324`** (the G,
7,627 px). The green and gold in the tables further down this file are history.

`tools/apply-ngi-five-colours.cjs` did it and can be re-run (a second run
changes nothing). It rewrites every colour literal in `app.css`,
`bookshelf.css`, `paper.css`, `index.html`, the favicon, `config/themes.js`,
`section.service.js`, every module under `frontend/src` (hex, `rgb()`,
`rgba()`, and three.js `0xRRGGBB`), and the colour fields stored on sections.
It refuses to run while the server is up and backs `db.json` up first.
- **Black and white stay as they are.** A colour with almost no chroma
  (max − min < 40, which covers all the blue-tinted Tailwind greys) becomes the
  true grey (r = g = b) of the same luminance.
- **The old brand colours go straight to navy or orange.**
- **Anything else goes to navy or orange by hue.** Warm hues (red, orange,
  gold, pink, brown) become orange and cool hues (green, teal, blue, purple)
  become navy. Each lands on the brand colour mixed toward white or black at
  the same relative luminance, so every contrast pairing is exactly as legible
  as it was.
- **Stored fills snap to the brand exactly, not by luminance.** A luminance
  match turns a dark red plate brown and a mid blue muddy. Centers of
  Excellence plates are orange with navy lettering or navy with white;
  Platforms rows and alliance panels are navy; book cover colours are orange
  or navy.

**Orange is never text on white.** It measures 2.6:1 there, and stepping it
toward black until it reaches 4.5:1 comes out brown, which is a sixth colour.
`theme.js` now gives `--accent-ink` the primary (navy, 15.6:1) whenever the
accent is too light to be text. Orange keeps the jobs it has in the logo:
fills, rules and marks, and type on a dark ground (Executive Summary's film).
**`isNeutralHex` judges chroma as well as darkness.** Navy is as dark as a
near-black (luminance 0.015). The old luminance-only test called it neutral
and handed the pane to the orange, which is why the pane briefly came out
brown. Navy leads the pane now, and the collapsed rail is navy with the
selected glyph in orange.

**Measured:** an in-page audit read every painted colour on the sign-in page
and all 17 sections: text, background, borders, outline, fill, stroke, shadows
and gradients, pseudo-elements included. 0 colours were outside black, white,
true grey or a navy or orange mix with white and black, and there were 0
console errors. Photographs and third-party logos keep their own colours;
they are pictures, not the site's palette.

## Academic Programmes is three cards with drawn icons (2026-09-24)

Built to two reference images the user supplied. The first was a row of white
cards, each with a large isometric figure standing out of its top edge and its
name, text and a pill button under it. The second was grey isometric line art
of books under a mortarboard, the icon style wanted. A new block type,
`program-cards` (`ProgramCards.js`, `tools/publish-academic-programmes.cjs`),
replaced the `book-shelf` block, which is one restore away in
`backups/db-before-program-cards-*`.

- **The figures are drawn in code, not image files.** One small isometric kit
  (`box`, `book`, `plate`, `word`, `guides`), three figures, one line weight.
  UG is a book with a pencil and a ribbon, in **navy**. PG is two stacked books
  under a mortarboard, in **orange**. Research is a slab book, a flask and a
  magnifier, in **both** colours. Each carries its signature colour, and the
  audit reads their SVG fills: 0 colours outside the five.
- **The highlight is the reference's construction lines.** On the selected card
  the bounding box draws itself in, with dashed back edges and corner handles
  (orange on PG). The figure lifts, the title and button take the signature
  colour, and a bar draws along the foot. Hover selects a card. So does →
  through `slideSteps`: it walks 0 → 1 → 2, and a fourth press turns the tab.
- **"Learn more" opens the programme's own table**, the same columns and rows
  the shelf carried: 9, 4 and 7 rows. In the table, ← → turn to the
  neighbouring programme and close it past either end. Escape closes it without
  leaving presenting; it is bound in the capture phase and stopped.
- **Nothing is retyped.** The kicker and the line under each name ("Since 2001 ·
  Intake 900") are read from the stored data. The descriptions in `COPY` are
  written from the tables and state nothing the tables don't. Replace them when
  the college's own words arrive.
- **The name is the ground, not a heading** (same day, on request). "Academic
  Programmes" is 156px and spans the whole 1600px slide behind the figures,
  96px from the top. Its fill is a navy-into-orange gradient via
  `background-clip: text` at 0.16 opacity, and a mask fades it out toward the
  foot. The cards stand in front of it, and `.pgc-row` reserves a 130px band so
  only the figures rise into the name and it reads whole. This is the one
  gradient on the deck, and it was asked for. The orange rule under the old
  heading, the bar along the foot of the selected card and the dot before
  "Since 2001 · Intake 900" were removed on the same request; the line itself
  stays. Measured presenting: name 96–252, cards 300–746, bar 806, 0 overflow.
- **Each figure assembles itself, one book after another** (same day, on
  request). The name behind the cards fades up first. Each card starts
  `--pgc-base` = 0.35s + i × 0.5s after that, and its figure is built from
  `<g class="pgc-part pgc-m-…" style="--k:n">` pieces arriving 130ms apart:
  - UG: the book drops, the label pops in, the ribbon unrolls, the pencil
    slides on.
  - PG: two books drop, the label pops in, the cap drops, the tassel swings in
    from its button.
  - Research: the book drops, the label pops in, the flask rises, the liquid
    fills from the bottom, the magnifier swoops in, and then the bubbles keep
    rising.

  The card's words follow its figure a line at a time. The first highlight
  waits 1.5s so it draws over a finished book; a hover or key press before
  then lights what was chosen. Measured: UG whole at 1.5s, PG at 1.9s,
  Research at 2.4s. **Hovering one card dims the other two** to 0.5, via
  `.pgc-row:has(.pgc-card:hover)`. **No separator marks:** `metaLine` splits
  "Since 2001 · Intake 900" on the dot and sets the parts with a space; the
  stored text is untouched. The dash was taken out of UG's description.
- **A glow behind the name was tried and rolled back** (same day: "it's not looking that good"). It was a blurred copy of the name at 0.5 opacity, fading in after the books, with the letters raised to 0.30. The name is back to 0.16 with no glow; try something else before trying that again.
- **Inside a programme, its courses are cards that turn over** (2026-09-24, built to a reference: a heading over a grid of soft cards, each a number, a name, a line and a glassy figure). "Learn more" now opens a grid of the programme's courses rather than its table: UG 8, PG 3, Research 7. Each card carries a full name ("Computer Science & Engineering", not "BE-CSE"), one line on what the discipline is, and `courseArt`: three translucent rounded tiles in the isometric kit, filled with navy-into-orange gradients (asked for), the course's symbol from `icons.js` set into the top tile, and a glass orb on every other card. **Press a card and it grows, then turns:** a clone is placed on the card's rectangle in the sheet's own unscaled pixels (screen rectangles divided by the FitSlide scale), moved and scaled to the middle in 0.62s, then `rotateY(180deg)` in 0.8s once it has arrived. **The back carries one figure:** the intake from the table under the table's own header, so PG reads **Intake 2026-27**, which is what its column says. Research departments have no intake, so their back shows the number of **Research Guides**. A press, the veil, Escape or an arrow turns it back and returns it to its place (measured landing to the pixel); a second Escape closes the sheet, and presenting is never left. Cards are a fixed 294px tall, so PG's single row is the same shape as UG's two and is centred. `courses` is a schema field on each programme, written by `publish-academic-programmes.cjs` from the table rows through its `COURSES` copy map. The lines describe the subjects and state nothing about the college the tables do not. The table stays as the source. 0 off-palette colours, no console errors.
- **A closed overlay must not add height.** The hidden sheet waited 18px lower
  (`translateY(18px)`), which added 18px of overflow that FitSlide measures. It
  waits at `scale(0.985)` instead.

Measured presenting at 1600×900: root 900 = `--slide-h`, 0 overflow, cards end
at 710 against a deck bar at 806, UG's 9-row table ends at 673, no second
section head, no console errors.

## Executive Summary's Profile and Vision tabs are bento grids (2026-09-24)

Built to a reference the user supplied: a heading over white cards of
unequal size, each with a title, a short line and a large drawn figure in a
field of faint dots, one card running the full height on the right and one
the full width underneath. "Important information only", each fact carried
by a figure that stands for it. `paper-tabs` gained a third tab `kind`,
`bento` (`BentoPanel.js`, `tools/publish-exec-summary-bento.cjs`). The Brand
Film tab is untouched.

- **The drawing kit is shared now.** `utils/isoArt.js` holds the palette,
  `kit()` and `part()`. `ProgramCards.js` and `BentoPanel.js` both import it,
  so every figure on the deck has one line weight, one light and one grid.
  Seven new figures:
  - college: a colonnade under a navy roof;
  - certificate: a sheet with an orange seal;
  - medal: A+ on a plinth, with navy and orange ribbons and sparkles;
  - layers: three tiles and an orange tick;
  - podium: steps rising away from the viewer to an orange flag;
  - compass: navy north, orange south;
  - gear: inside a navy arrow whose back stretch is drawn before the gear, so
    it passes behind.
- **Figures assemble as their card arrives** with the kit's `.pgc-part`
  motions, plus four new ones: a needle spin (`pgc-m-spin`), an arrow drawing
  itself (`pgc-m-draw`), a waving flag and twinkling sparkles. Cards are
  0.22s apart. The panel comes back from `display: none`, so the entrance
  replays each time the tab is shown. Hover dims the other cards.
- **A cell is `one`, `wide` or `tall`**, placed in data order:
  - Profile: one, one, tall, wide.
  - Vision: wide, tall, wide.

  A `wide` card with `chips` sets them either side of its figure on
  hairlines, as the reference's first card does. A `tall` card sets its chips
  in a row under the figure. A body of 60 characters or fewer is set as a
  motto (Vision).
- **The copy is the sheets', trimmed, and nothing is added.** Profile's
  twelve lines became four cards. CSI and IEEE were left off as the least
  important. The old sheet is kept beside each bento, so setting `kind` back
  to 'sheet' restores the paper exactly. Backup:
  `db-before-exec-bento-*`.
- **The tab bar is light over a bento panel** (`.paper-tabs.is-light`,
  toggled in `show()`), and dark over the film.

Measured presenting at 1600×900: both panels 900 tall with 0 overflow, no
card overflowing, cards end at 782 against a deck bar at 806. ← → walk film,
Profile, Vision, then turn the tab. 0 off-palette colours on either tab, no
console errors. Academic Programmes still renders all 17 pieces after the
kit moved.

**Then the three panels became three rows** (same day: "divide these three into three separate tabs… while I'm clicking next they can come… remove that three buttons in the top"). `tools/split-exec-summary.cjs` leaves Executive Summary holding the brand film alone and creates **Profile of NCET** (key `ncet-profile`, icon `seal-check`) and **Vision & Mission** (key `vision-mission`, icon `compass`) straight after it. It reads the rest of the order as it stands, and a re-run updates the rows by key instead of adding more. Each row is a `paper-tabs` block with **one** panel, and a single-panel `paper-tabs` draws no tab bar (`is-single`), so each panel keeps its look and Next, the arrows and the pane move between them. Backup: `db-before-split-exec-*`. The bento heading is now the Academic Programmes treatment, the same `.pgc-heading` class: 156px, faint, navy into orange, fading toward the foot, lying behind the cards. The grid starts at 176 so the name reads whole above it; the eyebrow is stored and not drawn. The motto style applies to **wide** cards only; it had caught NAAC's tall card. Measured presenting: Next walks Executive Summary 1/13, Profile 2/13, Vision 3/13, then Academic Programmes. No tab bar on any of the three, both panels 900 with 0 overflow, 0 off-palette colours.

**Behind the big faint name, a shadow outline with a light running slowly round each letter** (2026-09-24, fourth pass: "align with our text but not too perfect… like some shadow… the glow a bit slow, cinematic… the same fade-in as the text behind"). `utils/ghostTitle.js` builds the faint fill (`.pgc-heading`, unchanged) and, behind it, `.pgc-echo`: the same name as **SVG text**, the same size, a 1.2px outline in the brand orange at 0.4. It is **registered on the letters by measurement**: once both are laid out, it compares the name's text box (a Range) with its own and moves its baseline until the centres coincide, because SVG and HTML lay out a line of type by different rules. Only then does `translate(9px, -11px)` offset it like a shadow. Measured: the same 1408px width, offset exactly 9, -11. It uses **the fill's own entrance and fade**: `pgc-ghost`, and the same mask over the same 156px box. **The running light follows each letter's own shape:** a 64px orange dash every 420px of stroke with a soft neon bloom, its `stroke-dashoffset` travelling 420px in 11s (it was 3.2s: "too fast… cinematic"), fading in at 2.2s after the books. A dash on SVG text runs round each glyph's outline, so a light circles every letter at once; an HTML text stroke cannot be dashed. **Fifth pass, truly behind** ("behind the text… a small thing, like a shadow"): the name's fill is translucent, so an outline under it still showed through its letters and read as printed on top. An SVG mask on the echo knocks out the name's own letters (the same text at the name's true position, the shadow offset undone), so the orange shows only where it peeks out from behind them. The offset came down to 6, -7, set by `ghostTitle.js` beside the mask that undoes it (`DX`/`DY`), not in CSS. Measured on all three pages: offset exactly 6, -7, 0 off-palette colours. Earlier passes, all rolled into this one: a trace on the letters, an echo 4% larger and lower, and one larger and higher. The bento name sits at 52 with its grid at 190. 0 off-palette colours, no console errors.

## Centers of Excellence opens on a field of pillars (2026-09-24)

Built to a reference the user supplied: white columns of different heights in a grid, each carrying an app-icon tile. It replaced the **orbit** on the slide's opening only; the card wall and the centre detail are untouched. `pillarStage` in `CentersOfExcellence.js` draws it; `orbitStage` is kept, unused, and swapping the two names brings the orbit back.

- **In the deck's own drawn style.** It is an isometric SVG in pale navy tints with hairlines, like the `isoArt` figures. The grid is 9×8, wider than the slide so it runs off every edge. The 20 marks sit on rounded tiles on a checkerboard of the cells nearest the middle, with plain pillars between. Everything on a top face (the face, the tile, the mark) is one group whose `matrix()` maps plane coordinates onto the top, so the rounded corners survive and a frame changes one transform per pillar.
- **Slow, cinematic motion.** Every pillar breathes on its own sine (random phase, speed and amplitude), eased with one 0.55s time constant, and on arrival the pillars rise out of the floor back to front. Every 1.6s (`PF.beat`) a centre is picked in shuffled order, so each gets a turn before any repeats. Its pillar rises 118 units, its sides warm to orange tints and its tile takes an orange rim. Its name, line and "n / 20" appear top right in white on a dark veil (`rgba(0,0,0,.72)`, blurred). Hovering a tile lights that one and holds; leaving resumes after 1.8s.
- **Then every pillar carries a mark, and the name panel came off** (same day). The 20 marks repeat over every pillar on a lattice, index `(i×7 + j×3) mod 20`, so no mark stands beside or diagonally next to itself. The top-right name panel is gone, and the random light only picks pillars whose tile is wholly on screen and clear of the bar. **"Centers of Excellence" lies behind the field** in the deck's ghost-title treatment (`ghostTitle`: faint fill, orange shadow outline, the light round each letter), via `block.stageTitle` with that as the default. The back corner of the grid (`i + j < PF.backCut`, 3) is left as floor and the field lowered (`rise` −130), because those pillars stood up through the middle of the name. Measured: 66 pillars, 66 marks, 0% of the name's middle band covered.
- **Each pillar is its own layer, moved by a transform.** With a tile on every pillar, rewriting the geometry in one shared SVG repainted the whole field every frame: 20.8ms against a 7ms floor, and ablating the title light, the echo and the images each changed nothing. A pillar is now its own small `<svg>`, drawn once at rest with its sides running 400 units below its top, placed absolutely and raised with `translate3d`. Because the sides run below the floor line either way, sliding a pillar up is the same picture as growing it. Measured: 6.9ms median, 7.1 p90, which is the blank-page floor. The pillar SVGs are `pointer-events: none` and only their top groups take the pointer, or each box would block the pillars behind it; 57 of 66 tiles are hittable, and the rest sit at the frame's edges or behind taller pillars in front.
- **Then one pillar per centre, no mark twice, and bigger** (same day: "I don't want any logo to be repeated… remove some pillars… increase the pillar size… same position"). There are 20 pillars, one per centre. A square block is a diamond on screen, 1.73 times as wide as tall, and fitted under the name it came out 610px across. So the pillars are laid as a band ACROSS the screen instead: screen x follows i − j and screen y follows i + j, so each row keeps i + j constant with i − j stepping by two, alternate rows are offset by one like brickwork, and there are four rows of five (`PF.cols`). Heights step down 56 units a row toward the viewer, so no pillar hides the mark behind it. The block is scaled from its own resting-top bounds to fill `PF.band`; a lit pillar may rise past the band, in front of the name's faded foot. The sides run 1100 units down (`DEEP`) so even the front row runs off the slide. Measured: tiles 173px wide (from 100), the block spanning 142 to 1458, tiles ending at 757 against a bar at 806, 20 of 20 hittable, 0% of the name covered at rest, 6.9ms a frame, 0 off-palette colours.
- **The hand-over waits for a full round.** It was 7s for the orbit and is now 1.4s plus 20 × 1.6s plus 1.2s, about 34s. A click still enters the wall at once.
- **Measured, not guessed:** `PF.scale` 0.84, `rise` −24 and `shift` −64 keep every tile clear of the presenter bar (tiles end at 796, bar at 806) and clear of the widest name label ("Cisco Networking Academy"). **A pillar is redrawn only when it has moved a whole unit:** rewriting all 72 every frame cost p90 20.8ms against a 7.1ms floor, and skipping sub-pixel moves brought it to 14.1ms (60fps), because the breathing moves well under a pixel a frame. Highlights measured at 0, 1587, 3151, 4823 and 6435ms; hover holds; the click reaches the wall with 20 cards; 0 off-palette colours, no console errors.

## Nagarjuna Construction Company, the top of the hierarchy (2026-09-24)

A new tab straight after the Executive Summary film, key `ncc`, titled "Nagarjuna Construction" in the pane (`tools/publish-ncc.cjs`, which creates or updates the row and places it after `company-profile`). The group's hierarchy runs NCC, then NGI, then the colleges, and this slide is its first beat. What a press on it opens is **still to be specified by the user**, so nothing listens for one yet.

- **It is the group's hierarchy, on one slide** (second cut, same day: "it's not looking that good… highlight this hierarchy, this is where I want the entire website to be highlighted"). The first cut, the NCC mark alone on an isometric stack, is gone. Block `ncc-hero` (`NccHero.js`) now draws three tiers of white plinth-cards (a card with a 10px lower edge, the drawn figures' slab seen from the front) on a pale ground with a faint isometric grid:
  - the head, **NCC**: largest, with an orange rule across its top and a breathing navy halo; its name is set under the mark because the mark does not print it;
  - **NGI**, kicker "The group";
  - NGI's five institutions: Engineering & Technology, Management Studies, the Degree College, the Pre-University College and Vidyaniketan.

  Every mark is the institution's own file, reused from `uploads/TrustedBy/` and `uploads/ncc/`, and those marks print their own names, so no other card repeats one. The cards are placed in nominal pixels and the connectors are drawn from the same numbers: a trunk, then a rail with soft corners down to each card. On arrival the head rises, the trunk draws, NGI rises, the branches draw and the five rise in turn. Then an orange light runs down the trunk, and a moment later down every branch, on a 5.2s loop; the dash gap is 2000, so a long branch carries one light and not three. A pointer on an institution lifts it, dims the others and turns its branch navy. The schema gained `group` and `institutions`, and `publish-ncc.cjs` writes them. A press on the head still does nothing, because what it opens is the user's to say.
- **Measured:** 7 of 7 marks loaded, cards from 51 to 753 against a bar at 806, the slide 900 with 0 overflow, 0 off-palette colours outside the marks, no console errors.

## The working agreement

**The user supplies content and images. Claude does all the design and all the code.**

- The user never opens a builder, never arranges a layout, never adds a section.
- There is **no section-creation UI** and no free-hand editor. Do not add either back.
- Every section starts blank. It gets content only when the user hands it over.
- The user drops files in `incoming/<Section>/<Subsection>/` with a `content.txt`.
  Read the folder, design the page, publish it via the API.
- Deliver a finished, designed page — layout, image treatment, typography, motion.
  Do not hand back a half-built page for the user to finish.

## Run it

```bash
cd backend && node src/server.js      # http://127.0.0.1:4174
```

Zero runtime dependencies — no `npm install`, no build step, no CDN, no internet at
presentation time. Node 20+.

| Role | Email | Password |
| --- | --- | --- |
| Admin | `ngi@admin.com` | `ngi@123` |
| Presenter | `ngi@present.com` | `ngi@123` |

The addresses were `admin@org.local` and `presenter@org.local` until 2026-09-18.
Neither is a mailbox; they are login identifiers and nothing is ever sent to
them. `ensureSeedUsers` reconciles the account holding each **role**, not each
address, so changing `ADMIN_EMAIL` renames the existing account rather than
creating a second admin beside it — which is what it did before, leaving the
old address live with its old password. The 31 publish tools read
`ADMIN_EMAIL`/`ADMIN_PASSWORD` from the environment and fall back to these.

## Shape of the thing

- `backend/` — plain Node HTTP server, JSON store at `backend/data/db.json`,
  media in `backend/uploads/`. Serves the API *and* the frontend.
- `frontend/src/` — vanilla ES modules, no framework. Built with a tiny `h()`
  helper in `utils/dom.js` (and `svg()` for vector nodes — SVG needs the
  namespace, `document.createElement('svg')` renders nothing).
- `frontend/public/styles/app.css` — the whole design system, one file.
- `incoming/` — raw user drops. Not served; not live until Claude places it.

**Two** orgs, each with its own palette applied at runtime as CSS custom
properties. There were three until 2026-09-17, when NCET was removed on request
and NGI's tab took both names:

| Tab | id | Primary | Accent | What it is |
| --- | --- | --- | --- | --- |
| NGI and NCET | `technical-hub` | `#008638` | `#FFBB00` | Nagarjuna Group of Institutions, presenting for both. The id stayed `technical-hub` because every tool and the palette table key on it; the display name has now changed twice — Technical Hub → NGI (2026-09-14) → NGI and NCET (2026-09-17) — and nothing but `name`/`shortName` moved either time. Its wordmark and rail mark were swapped off Technical Hub's on 2026-09-14: the pane shows the NGI letterform cut out of `uploads/Placements/Journeys/banner-1.jpg`, the rail the Nagarjuna emblem cut out of `Downloads/Claude Technical Hub/.../assets/logo-ngi.png`. The full stacked NGI lockup is not used — the pane's logo slot is 38px tall and its third line would land at about 4px. |
| Torii | `torii` | `#000000` | `#E95A22` | Torii Minds. A mirror of NGI as of 2026-09-14, edited into its own deck ever since. |

**NCET's deck was deleted** (2026-09-17, `tools/drop-ncet.cjs`): the
organization and all nineteen of its sections — the fifteen rows that mirrored
NGI plus the four pages under Governance Council. The one structure that remains
is NGI's, which is what the tab now announces. Three things about that removal:

  - **There is no DELETE route for an organization.** `org.routes.js` has list,
    get, create and update and nothing else, so the tool edits `db.json`
    directly — and *refuses to run while the server is up*, because the store is
    held in memory and written back on every change, so the edit would be lost
    the next time anything was published. Stop the server, run it, start again.
  - **The backup is the way back.** `db-before-drop-ncet-*` holds all nineteen
    sections whole, and NCET's palette is deliberately left in
    `config/themes.js`, unused, so a restore needs nothing but the backup.
  - **Its photographs stay in `uploads/`.** Assets are shared across
    organizations and there is no delete route for them either; 73 of the 85
    NCET referenced are used by no other deck and are left where they are. A
    wrong guess deleting media is unrecoverable; an unused file is only bytes.

Checked before writing: no user, session or template mentioned `ncet`, and the
router sends a stale `/o/ncet/...` URL to `#/orgs` rather than to an error —
verified after, along with the tab measuring 130px for a label that fits whole.

The two are tabs in the pane head — `.sidenav__orgs`, one filled in its own ink
for the current deck, stacked short names on the rail. They are a control, so
they are the one filled element in a pane whose rows are colour rather than fill.
The strip is `grid-auto-columns: 1fr`, so the tabs share the width however many
there are; the tab draws `shortName || name`, which is why the rename sets both.
`POST /api/orgs` creates an organization; add its palette to `config/themes.js`
alongside, or it falls back to Torii's. `PATCH /api/orgs/:id` takes `order`, which is
the tab order — NGI is 0 because it is the deck the room is shown first. Torii and NCET are meant to diverge: a
change asked for on one is not mirrored to the others unless asked.

The deck is **flat**: every navigation row is a slide, none of them is a folder.
A row is named by the section's **stored title**; the curated list in
`NAVIGATION_GROUPS` (`frontend/src/components/SideNav.js`) is only the fallback for a
section with no title, plus the icon for each key. It used to be the other way round,
until three decks shared one set of keys and NGI asked for names Torii did not — so
renaming a tab is a `PATCH` of `title` on that one organization's section, nothing
in the code. Each section also carries its own `iconKey`, which outranks the curated
one — keep the two in step or the pane and the data disagree.

The subsection machinery is still there and still enforced one level deep
server-side; nothing currently uses it.

## Publishing a designed section

Sections hold `blocks[]` on a 12-column canvas. Write a Node script that PATCHes
`/api/sections/:id` with the block list. Block types and their fields are defined
in `backend/src/services/section.service.js` — that file is the schema.

```js
{ type: 'image', layout: { x: 0, y: 0, w: 7, h: 10 }, assetId, fit: 'cover', radius: 'lg' }
```

Upload media first via `POST /api/assets` (`{files:[{name, dataUrl}]}`), then
reference the returned asset ids.

## Hard-won layout rules — read before designing

- **A row span includes the gaps.** `ROW_HEIGHT` is 28 and `GAP` is 16, so `h: 7`
  reserves `7×28 + 6×16 = 292px`, not 196. Oversized spans leave dead white.
- **One slide is 16:9 at a nominal 1600×900.** After the head and gutters the
  canvas budget is **~654px**. Design to it: a section that exceeds it cannot fill
  the screen and gets letterboxed instead.
- **Blocks stretch, they do not shrink.** A block's content decides its real height;
  the span is a minimum.
- Card and gallery grids use `auto-fit`, never `auto-fill` — `auto-fill` leaves a
  phantom empty column and three cards end up filling 60% of the width.
- Presentation mode fills the display edge to edge when the content fits, and falls
  back to fitting (with margins) when it does not. Never clip content to fill.
- Do not widen the presenting side gutters. Row counts are measured at that exact
  canvas width; a wider gutter rewraps text onto rows that do not exist.

## Design rules

- **Accent as text must use `--accent-ink`.** Raw brand accent on white measures
  1.7:1 for Technical Hub's gold. The ink is the readable derivative. Raw accent is
  fine on a dark ground (e.g. a hero scrim over an image).
- **No gradients.** White is the major surface; the accent is reserved for what is
  active or primary.
- **Never place a raw poster.** Crop away burned-in headlines and logos so the
  page's own typography carries the message — unless the user asks to keep it.
- **Never invent a metric.** "Thousands of students" stays as words; it does not
  become a fabricated number.
- **Never hand-draw a third-party brand logo.** No clean vendor logos exist in the
  library. Use typographic chips and ask for official files.
- Icons come from `frontend/src/utils/icons.js` — one 24×24 line family, resolved
  by keyword. Add to it rather than importing an icon set.
- Motion: blocks arrive in reading order, counters count up, the accent rule draws
  itself. Everything is off under `prefers-reduced-motion`.

## Verifying work — do not skip

Screenshot and measure before reporting done. Headless Chrome over CDP:

```bash
chrome --headless=new --remote-debugging-port=9222 --user-data-dir=<tmp> about:blank
```

Drive it with a small WebSocket client: set the session cookie, `Page.navigate`,
then **`Page.reload {ignoreCache:true}`** — a hash-only navigation does not reload
ES modules and you will test stale code. Then `Runtime.evaluate` to measure and
`Page.captureScreenshot` to look.

**Never `taskkill /IM chrome.exe`.** It kills every Chrome on the machine, and the
user keeps their own open beside this work to refresh the deck by hand — it took
their windows down several times in one session before they said so. Start the
headless instance once on its own `--user-data-dir` and its own debug port, check
`/json/version` on that port before starting another, and leave it running when
the checks are done. If one really has to be stopped, stop the PID that was
launched, never the name.

Measure, don't eyeball: contrast ratios, letterbox bars, whether a block clips.
When comparing a transformed element, `getBoundingClientRect()` is scaled but
`scrollHeight` is not — mixing them invents bugs that are not there.

Layout settles late: entrance animations and counters measure up to 30px taller
than the final layout, which is enough to flip a fill/fit decision. Re-measure
after the motion finishes.

**Later than you think, on a section with an intro card.** `slide--intro` sets
`--intro-hold: 3s`, and every entrance on the slide adds that to its own delay —
so a screenshot taken three seconds after entering presentation catches the
content at the *start* of its arrival, not the end. On the Trainings shelf that
read as six covers washed out to nothing and sent a colour investigation off
after a bug that did not exist: the books were at opacity 0.50, 0.18, 0, 0, 0, 0
because their animations had barely begun. Add the hold, the stagger and the run
before sampling — there, 3s + 790ms + 780ms, so 6.4s.

## Subsections are real pages

A section may carry `parentId`, making it a page inside a group. The tree is one
level deep and that is enforced server-side. Selectors live in
`context/appStore.js`: `visibleSections()` returns groups only,
`childSections(parentId)` returns the pages inside one, and `deckSections()` walks
the tree so Prev/Next moves group → its pages → next group.

The navigation prefers real child sections; the curated label lists in
`NAVIGATION_GROUPS` are only placeholders for groups whose pages do not exist yet.
Build the pages and the labels are replaced automatically.

A detail page (a single success story, say) is just another child section. Link to
it from a `buttons` block with `href: '#/o/<org>/<sectionId>'` — the pane stays
put, and browser Back returns.

## Current state

Fifteen sections in Torii and NCET, thirteen in NGI, all with content. Nothing is a placeholder and nothing is half
built; the empty ones were deleted rather than left for a presenter to walk into.
Organization Overview and Leadership used to be groups whose rows opened a list
instead of a slide — Leadership held no blocks at all, so its row opened an empty
page. Their pages came up a level and both wrappers went, along with CEO Vision.

| # | Section | Icon | Block | Source |
| --- | --- | --- | --- | --- |
| 1 | Executive Summary | `team-cycle` | `hero` | authored |
| 2 | Organization Snapshot | `camera-photo` | `drift-wall` | authored — **Torii and NCET only**; removed from NGI on request 2026-09-14 (backup in `backups/db-before-remove-snapshot-ngi-*`) |
| 3 | History & Milestones | `roadmap` | `milestone-timeline` | authored — **Torii and NCET**. On NGI the row is **Legacy & Infrastructure** and holds a `tilted-tiles` wall built from `uploads/Infrastructure/` |
| 4 | CEO Profile | `ceo-podium` | `leader-hero` | Babji Neelam portfolio — **Torii and NCET only**; removed from NGI on request 2026-09-14 (backup in `backups/db-before-remove-ceo-profile-ngi-*`) |
| 5 | Leadership Journey | `climb-steps` | | Babji Neelam portfolio |
| 6 | Success Stories | `rosette` | `story-wall` | Babji Neelam portfolio |
| 7 | Programs | `www-globe` | `program-deck` | `uploads/Programs*`, `Videos.xlsx` |
| 8 | Centers of Excellence | `handshake-check` | `coe-wall` | `uploads/coepics/`, `Videos.xlsx` |
| 9 | Industry Alliances | `partners` | `alliance-accordion` | `uploads/mou/`, six MOUs |
| 10 | Certifications | `seal-check` | `certification-wall` | see below |
| 11 | Placements | `job-pin` | `placement-wall` | `uploads/Placements/` |
| 12 | Events | `event-sign` | `event-reel` | `uploads/Videos.xlsx` |
| 13 | Video Resumes | `clapper` | `video-resume` | `uploads/Video Resumes.xlsx` |
| 14 | AI Ready Engineer | `ai-figure` | `course-deck` | authored |
| 15 | Platforms | `tap-network` | `platforms` | `uploads/platform-logos/` |

The glyphs are the user's own SVGs in `backend/uploads/navicons/`, one file per row
plus `Signout`, `collapse` and `expand`. They are solid-fill artwork at mixed
viewBoxes with no fill attributes, so `SideNav.artworkGlyph` paints each one as a CSS
mask over `background: currentColor` — the glyph then takes whatever colour the row
already has, with no second copy of the file and nothing to keep in step. Mapping
lives in `NAV_ARTWORK`, keyed by section key. **The pane reads `navicons/`, the
files as supplied** — `artworkUrl` in `SideNav.js` is the one place that says so.
There was a pass that wrote weight-evened copies into `navicons-fit/` (the originals
come from several sets at 0.44 to 1.40 px of stroke at 21px, a 3.2x spread, and
`tools/normalise-navicons.cjs` scaled the thin ones up), and it ruined them: Events is
a banner with EVENT lettered across it and the added stroke filled the letters in.
An uneven column beats a column of blobs, so the pane went back to the originals.
Corrected here 2026-09-22 — an earlier version of this paragraph said the pane read
`navicons-fit/` and that losing it blanked every icon, and a whole folder was
regenerated on the strength of it before `SideNav.js` was read. The folder is unused,
is not in git, and can be deleted; the tool stays for a future set that needs it.

A key with no file falls through to the line library in `utils/icons.js`, which
still holds a drawn glyph for every row as a fallback.

Distinct on purpose: collapsed, the pane is an icon rail and the glyph is the only
thing identifying a row.

Torii has begun to diverge (2026-09-14): Governance Council is **Team** and now
holds the team itself rather than a `hub` of four doors, Programmes
is **Trainings**, and six new rows were added with no content yet — Project Week,
Project Street, NT Square, Beyond, IT Development, Torii Connect. (By 2026-09-15
Project Week, Project Street and NT Square have content; Beyond, IT Development
and Torii Connect are still blank.) They were created as
drafts so a presenter would not be walked into a blank slide, but the user works in
the presenter view and could not see them, so they are **published and blank**: each
opens on the "This section is blank" card until its content arrives. Hide them again
(`tools/presenter-visibility.cjs --hide ...`) before any real presentation if content
has not landed. Two of the names were dictated by voice and may be misheard —
"Project Street" and "NT Square" — check before designing them. **NT Square is
confirmed** (2026-09-15): the signage and the filenames both read NT SQUARE, and
that row now has content.

Torii and NCET each hold a copy of NGI's fifteen sections, made with
`tools/mirror-deck.cjs` on 2026-09-14. Torii's earlier, half-built deck (twenty-one
sections, six with content, among them a CEO Vision and a testimonial wall NGI never
had) was replaced on request; the whole store as it stood is in
`backend/data/backups/db-before-mirror-torii-*.json`. The mirror reads the *stored*
blocks off disk rather than the API, because the API hands back hydrated sections —
films merged in from Videos.xlsx — and pushing those back through `create` would
double the merge on the next hydrate. Assets are shared across organizations, so a
mirrored photograph is the same file, not a second upload.

**Certifications is user-supplied and is not to be redesigned.** The component,
its CSS and `tools/publish-certifications.cjs` arrived as a bundle and were
reverted to it once already after being rewritten. Three acts — The Register,
Skills Unlocked, The Gallery — 42 credentials at 32,146 held, 19 vendors, 82
cohort cards (that is still NCET's; NGI's row is switched off). Change it only
when asked, and change only what is asked.

Torii's copy was changed on request (2026-09-16), and only in the ways asked:
its **fifteen** credentials and **3,120** total come from two tables the user
supplied — B.E 1st year 1,277 · 2nd 1,070 · 3rd 595 · 4th (ServiceNow) 178 —
transcribed to the unit and checked to add up before anything is written. The
register shows the total alone in the middle with the year split as small
figures beneath; the "16,000+ Trainees Certified" card is gone from Torii; the
Gallery act is gone from Torii. Three things about how, because they had to
touch the shared component:

  - **Nothing in the component is Torii-specific.** "16,000+" was a literal in
    the register; it is a block field now (`trainees`), and the same publish run
    wrote "16,000+" onto NGI's and NCET's blocks so their register did not
    change. The Gallery act is drawn only when `vendors` holds cohort artwork;
    Torii's block holds none. `years` is a new optional list. The register's
    total was never typed anywhere — the component sums the credentials, which
    is why the table's own total has to be right first.
  - **Badges by preference, then by vendor, then cropped, then in type.**
    Nine credentials had a badge or a same-vendor badge in the library already.
    Four are cropped through the canvas from cards that carry the real badge
    — Red Hat's Python Programming badge and Oracle's Foundations Associate
    Database badge from the user's own cohort cards, the Postman Student
    Expert badge and the CodeChef lockup from the cards already in uploads —
    into `uploads/certifications/torii/`. Infosys Springboard and IBM
    SkillsBuild have no artwork anywhere in the library and stand in type;
    the type fallback now keeps all three letters of a name as short as IBM.
  - **`domain` carries where a count came from** ("354 (1st year) + 200 (2nd
    year)"), shown under the count in the detail view.

The skills lines are descriptions of each certification's syllabus as its
awarding body publishes it — four a credential, not claims about results.

**How many badges an arc carries is a question about the arc, not about the
catalogue** (2026-09-17, after "the logos were too much small… too much gap…
it needs to look filled"). The register used to share the credentials out
between its two arcs by length, so each arc held its share of however many there
were. That is right at 42 and wrong at 15: the same two arcs, 2,165px and
1,589px of path, held fifteen 36px badges at 197px centre to centre — 161px of
air between each — and the band stopped reading as a band. The badge is now
`clamp(w/26, 40, 64)` (62px on a 1600px stage, 72% larger) and the slots are set
by density instead: one every 1.5 badge-widths of path. Measured after: 42
badges at 62px, 92px apart, a 30px gap. Three things make that safe:

  - **The travel already wrapped.** `credentials[(g.from + j) % length]` was
    there from the start, so a catalogue shorter than the slots simply comes
    round again — no new mechanism, and the same discipline as the event wheel.
  - **A repeat is always a full catalogue away from itself.** The slots are
    numbered straight through both arcs, so with 15 credentials a badge recurs
    15 slots later and never stands beside itself. Asserted: 0 adjacent
    duplicates on Torii's 15 and on NGI's 42.
  - **A catalogue longer than the slots would lose its tail**, so the density is
    raised until there is a slot for every credential. NGI's 42 land in 42
    slots, one each, and its register is unchanged but for the larger badge.

The type fallback for a credential with no art (Infosys, IBM) was a fixed 12px,
which was legible beside a 36px badge and lost beside a 62px one; the pin now
publishes its own size as `--cs-pin-size` and the fallback is `0.28em` of it.

## Republishing a section

`tools/` holds what can rebuild a page from its sources. Anything not listed is
still publishable only by hand.

| Script | Section |
| --- | --- |
| `publish-certifications.cjs` | Certifications — counts from `Logos.xlsx`, artwork from the folders, prose in the script |
| `fetch-certification-logos.cjs` | downloads the badge art named in `Logos.xlsx` |
| `import-leadership-photos.cjs` | Leadership Journey |
| `publish-programs.cjs` | Programs — the section's name, and Ignite Coder's photographs |
| `presenter-visibility.cjs` | what the presenter side shows |
| `flatten-navigation.cjs` | the flat deck — order, titles and per-section icons |
| `publish-industry-alliances.cjs` | Industry Alliances — the six MOUs, their captions and their photographs |
| `publish-placements.cjs` | Placements — rebuilds the chapters and imports the company-wise cards from the user's `PLACEMENTS FOLDER` |
| `publish-events.cjs` | Campus Events — imports the event photographs and rebuilds the section as a filtered wall |
| `publish-achievements.cjs` | Student Achievements — one folder per achievement, its largest photograph on the card and the rest behind it |
| `publish-torii-team.cjs` | Torii's Team — the cut-out portraits, re-encoded to WebP, as the skewed ribbon |
| `publish-torii-summary.cjs` | Torii's Executive Summary — uploads the brand film and rebuilds the slide around it |
| `publish-infrastructure.cjs` | NGI's Legacy & Infrastructure — the campus folders, as the tilted wall and the gallery behind it |
| `publish-nt-square.cjs` | Torii's NT Square — the thirteen photographs as the card fan, and the GitHub Experience Center subfolder as the deck behind the third pill |
| `publish-trainings.cjs` | Torii's Trainings — the bookshelf, and the placeholder list currently standing on it |
| `publish-it-development.cjs` | Torii's IT Development — the five products as the project showcase, and the offline mock sites the monitor opens |
| `publish-torii-certifications.cjs` | Torii's Certifications — the fifteen credentials and the year split from the user's two tables, four badges cropped from cohort cards, no gallery |
| `publish-torii-snapshot.cjs` | Torii's Organization Snapshot — the whole Torii Minds photograph library as the drift wall, the Torii mark in the middle |
| `publish-torii-events.cjs` | Torii's Events — the section's own grouped events re-issued as the wheel of albums |
| `publish-torii-connect.cjs` | Torii Connect — the three photographs, de-framed, as the folder that opens into a bento |
| `publish-project-street.cjs` | Torii's Project Street — the film and the thirty-two photographs, copied as they are, as the film screen and the thread board |
| `publish-project-week.cjs` | Torii's Project Week — the nine collage photographs (re-encoded once, then reused) and the wall of sixteen more under them |
| `publish-ai-partners.cjs` | Torii's AI Partners — the four partners as the scroll stack; creates the row if it is missing and puts it before AI Ready Engineer |
| `create-workspace-row.cjs` | Torii’s Workspace — creates the row after Team and leaves it blank; writes no blocks, so a re-run never wipes the page once it is designed |
| `publish-workspace.cjs` | Torii’s Workspace — the thirteen classroom photographs as the spread; no words on it, by request |
| `publish-trusted-by.cjs` | Torii’s Trusted By — the nine institutions’ marks as the fan of cards in depth; creates the row if it is missing and puts it after AI Partners |
| `publish-section-intros.cjs` | the title card on every row of both decks - the row's own title; `--clear` takes them off |
| `apply-review-2026-09-19.cjs` | AI Ready Engineer's first cover card — "Offline · Classroom Training" in place of "16 Modules"; finds the card by its label, so a second run changes nothing |
| `apply-review-2026-09-17b.cjs` | the review's second pass — the showcase cut to five products plus three named ones, the photographic badges off the register, the CEO's two figures |
| `apply-review-2026-09-17.cjs` | Torii's content changes from the 2026-09-17 review — the Claude card, the CEO lines, About, the team and CoE orders, the film start, the Beyond and Certifications photograph |
| `fix-uploads-path-case.cjs` | corrects the case of every stored `/uploads` path — run it before deploying, because Windows hides a wrong case and Linux does not |
| `rename-beyond-group.cjs` | renames one of Beyond's chapters — the title and its photographs' labels, never the key or the paths |
| `crop-image.cjs` | crops a photograph through headless Chrome's canvas — there is no image library and there is not going to be |
| `drop-ncet.cjs` | removes the NCET organization and its sections, and renames NGI's tab — stop the server first; always backs up `db.json` |
| `mirror-deck.cjs` | copies one organization's whole deck into another — `--replace` clears the target first; always backs up `db.json` to `backend/data/backups/` |
| `normalise-navicons.cjs` | evens the weight of the supplied nav artwork into `navicons-fit/` — **not used by the pane**, which reads the originals; kept for a future set |

The `.xlsx` reader inside `publish-certifications.cjs` is self-contained — lift it
rather than writing a third one.

## The navigation pane

One row per section, no folders. The rules it now follows:

- **Selected is colour, not fill.** The title and its mark turn `--nav-accent-ink`
  and a 3px `--nav-accent` bar appears at the row's left edge. A filled pill made
  the pane read as a row of buttons with one pressed.
- **Closed, the rows share the height.** `.nav-tree:not(:has(.is-open))` stretches
  them to fill the pane, capped at 66px, with the residue dealt out as gaps. Open a
  group and it reverts to content sizing.
- **A row with no subsections gets no panel element.** An empty one still drew its
  sunken plate and read as a subsection with nothing on it.
- **A closed panel's vertical padding belongs to the open state.** A `0fr` track
  zeroes the rows inside it but not the element's own padding, so a closed panel
  measured 14px and the pitch down the pane wandered.
- **Collapsed, the rail is `deepen(primary)`** — dark green for Technical Hub,
  black for Torii — with white glyphs and the selected one in `--nav-rail-active`
  (gold). The brand mark sits on it with no plate: the artwork is transparent
  everywhere but its strokes, so the white square was the plate alone.
- **The pane keeps its scroll position across a click.** The router rebuilds the
  whole pane on every navigation, so its scroller is a new element starting at the
  top; on a deck long enough to scroll, that put every row below the fold out of
  reach — clicking one sent the pane back up and the next had to be hunted for
  again. `keepScroll` parks the offset on `navigationStateByOrg` beside the
  open-group state, per organization, and restores it in a rAF after mount. It has
  to force `scroll-behavior: auto` for the assignment: the pane is declared
  `smooth`, and a smooth restore just animates the same glitch half a second
  slower. The collapsed rail's list gets the same treatment.
- **Nothing draws a scrollbar.** `scrollbar-width: none` and a zero-width
  `::-webkit-scrollbar`; it still scrolls.
- Presenting is on the top bar and on **F**. The pane does not repeat it.

## Things already learned the hard way

Two galleries solve their own layout and do it differently on purpose.
`PlacementWall.justifyRows` fills each row's width, which suits photographs of
every shape. `CertificationWall.packRows` solves width and height together and
picks a column count, because a row of square cards is always far wider than it is
tall and filling the width alone strands the stage in white. Neither ever crops: a
tile's width is always its own aspect ratio times the solved height.

A programme's evidence is not always film. Ignite Coder has five photographs and
no reel, so a program carries `photos[]` beside `videos[]` and the gallery holds
both — a still opens in the same viewer a film does, contained rather than cropped
and capped at twice its own pixels. That is also why the cards carry no count: a
card reading "—" told the room a programme had nothing when it had five pictures.

Two things about that viewer, both found the hard way. Its way out was drawn at
zero opacity and revealed on `:hover` alone, so a presenter who had just clicked a
film saw a full-screen picture and nothing offering a way back — it is now lit on
open and again on any movement over the film, and a photograph keeps it for good.
And the *gallery's* back button was worse: the shared `.pg-bar` rule left it at zero
opacity with no hover rule that could ever match it, so it never appeared at all.

`width: auto` on an image you want to fill something is always wrong. `max-width`
only limits an intrinsically-sized image, it never stretches one, so the 800px
stills sat at 800px in the middle of a 1600px display however generous the cap was.
Fill the box and `object-fit: contain` inside it, and cap the *box*. Cap it on
`load` **and** immediately when `img.complete` is already true, or the second time
a picture is opened it comes from cache and the event never fires again.

Films live in `backend/uploads/Videos.xlsx`, six sheets, and the sheet's own
convention matters: a row with a title starts a series and every row beneath it
with the title left blank is another part of it. `EventReel` draws a series as a
numbered run with arrows, and the same films are filed into the matching programme
on Programs and the matching centre on Centers of Excellence — merged, never
replacing what those pages already carry.

No YouTube poster may be load-bearing. They come from `i.ytimg.com` and there is
no network at presentation time, so every poster removes itself on `error` and the
card falls back to type on a dark plate. The same rule covers vendor badges, which
is why they are downloaded rather than hot-linked.

A dimension check does not prove an image is whole. `others/DriveReady 10 Trainees
(PARTIAL DOWNLOAD).jpg` is 9.6kB of a much larger photograph with a header intact
enough to report a size. Check the last bytes too — `FFD9` for JPEG, `IEND` for
PNG, `0x3B` for GIF.

Industry Alliances is a heading over a row of six agreements. The heading was on
a card of its own for one cut, which turned out to be exactly wrong: it was only
on screen while nothing was being shown, so the moment a presenter pointed at an
agreement the slide lost its name. It is a `.aa-head` above the row instead —
eyebrow, title, a rule that draws itself, and nothing more, because every row the
head takes comes off the cards. The `intro` panel kind that card used is still in
the schema and still works; no content uses it.

The row **returns to its resting card whenever the pointer leaves it**. That reset
is the point of the section: the presenter shows an agreement, moves the mouse
away, and the row composes itself again. Which card it rests on is computed at
publish time as the first one that actually has a photograph — hard-coding 0 made
the section's first impression the one card with nothing on it, and computing it
means nothing has to be undone when the missing photographs arrive. Four things
drive the row, because a presenter's hand is not always on the mouse: hover, the
arrow pill in the top-right corner, the wheel, and the arrow keys. The pill lives
*inside* the row, because crossing onto it must not count as leaving the cards —
outside, the row went home between the press and the release.

The photograph on a card is optional — all six have one now, but a card with no
`assetId` wears a plate in the partner's own colour with its initials
on it, and the picture drops into the same box later without the layout moving.
Three things that plate taught. The monogram is only drawn on the open card,
because at 72px on a 140px slat it is two clipped letter-halves and seven of them
across a row read as one smeared word. Deriving the initials from the name is not
enough on its own — "Institute of Advanced Energy (IAE)" reduces to INA, which is
not what anyone calls it — so a panel can carry its own `mono`. And the caption
sits on its own black plate rather than on the gradient alone: these photographs
are bright right to the bottom edge, where a scrim however deep cannot carry a
name. The Snowflake photograph arrived as a finished 1080 social card, both logos
and a vignette burned into a header band, and was cropped back to the photograph
inside it with `tools/crop-image.cjs`; the original is kept beside it as
`snowflake-original.jpg`.

Placements diverged on NGI (2026-09-14). It now shows two chapters: **Placement
Journeys** (three NGI #2026 banners) and **Company Wise Placements**. Open Drives,
Inside the Companies and then Campus Placements were each removed on request — their
images all stay on disk under `uploads/Placements/`, and Torii and NCET still show the
original four. `KEEP` in the publish script is the list of chapters that survive a
re-run; a chapter dropped on request is taken out of it so the next run does not
resurrect it. **Company Wise Placements** was added — the
announcement cards from the user's `PLACEMENTS FOLDER`, one group per company, which
is all the filter needs: `drawChips` draws a chip per *named* group and wires itself.
22 companies, 40 cards; two folders were filed twice (o9, Idea Infinity) and are
merged under one name, and the folder-to-name map in the script is written out by
hand rather than derived, because title-casing turns DHL into "Dhl" and [24]7.ai into
"[24]7.Ai". Torii and NCET still hold the original four chapters.

Placement Journeys on NGI now holds the thirteen co-branded Torii x Nagarjuna
banners from `Downloads/NCET/NCET/PLACEMENT/PLACEMENT`, then the three original
`PJ*.jpg` infographics. The script rebuilds that chapter rather than appending to
it — the originals are picked back out by their filename — so running it twice does
not stack the banners up. Its `kind` moved from `journey` to `poster` with them:
`journey` sizes every row to fill the stage, which is right for one tall infographic
read on its own and wrong for sixteen cards — the chapter came to 3735px of stage
with roughly one row visible at a time, against 1062px as a poster wall. No caption
is written on any of them; six of the thirteen are named `1.jpg` or
`Group 1 copy.jpg`, and a company guessed off a filename is worse on a recruiter's
slide than no caption.

Student Achievements (NGI, 2026-09-14) keeps the hanging-card carousel it always
had and gains two things. A story carries `backdrop[]` — the photographs of that
achievement beyond the one on its card — and they fill the wall behind the deck
while that card is centred, crossfading as the collection is stepped through. They
show only while the deck is *dealt*: folded, the section is a poster and should
arrive as one. An achievement with a single photograph has no set, so the wall keeps
its own gradient, which is the designed state and not a fallback. The veil that
keeps the white cards readable belongs to `.sw-bg__set`, never to `.sw-bg` — on the
layer it would wash out the wall's own gradient on every achievement that has no
backdrop. `.sw-bg` is positioned absolutely because `.sw-root` is a three-row grid
and a fourth child in flow adds a fourth row; it also has to restate `position` and
`z-index` to beat `.sw-root > * { position: relative; z-index: 1 }`.

And the headline follows the cards: the section's own title while folded, the
centred achievement's name once dealt. The names are whole sentences, so they are
set well down from the 70px poster line and allowed to wrap — the poster line never
has to. The title's elements are rebuilt rather than having their text swapped,
because the entrance animation lives on the element and only a new node replays it;
`lastTitle` guards that, or every arrow press would replay the animation on a name
that had not changed. One folder is one achievement and its name is used verbatim,
which is what the user files them by.

`placement-wall` is no longer only about placements. It is the deck's justified
photo wall — rows solved so nothing is ever cropped, filter chips built from the
group names, a staggered reveal, a stage that scrolls — and two fields make it
reusable: `base` names the folder under `/uploads` the sources hang off (it was
hardcoded to `Placements`, which is what kept anything else from using it) and
`allLabel` names the chip that clears the filter (it was the literal string
"All companies", which announced forty-three photographs of workshops and
graduations as companies). The chapter rail hides itself when there is only one
chapter — a lone tab is a control that does nothing.

Campus Events on NGI uses it (2026-09-14). It held an `event-reel` of six tabs and
91 films, every one a YouTube id — none of which can play in the room, since there
is no network at presentation time. Those tabs were not wanted; the section is now
43 photographs from `Downloads/NGI/NGI/campus events`, one group per event, twelve
chips. The event names on the chips are shortened by hand in the script: at full
length ("A 3-Day Hands-on-Workshop on IOT & Embedded Systems by the Department of
ECE") thirteen chips wrapped to five rows and took the stage with them. The
photographs are small — 125 to 960px wide, most under 500 — so they are upscaled on
the wall. Torii and NCET keep their reel and their films.

Torii's Team is a skewed ribbon (2026-09-14), ported from the reactbits Pro
`SkewedCarousel` the way the accordion was ported from `AccordionGallery`: the
behaviour, not the package. `npx shadcn add` has nothing here to add to — no
components.json, no package.json, no Tailwind — and there is no network at
presentation time. Twenty-four cut-out portraits lean across a red wall, the one
at the centre square and full size, and the further out a card is the more it
turns away, sinks, falls back and dims. The centred person's name is set across
the wall behind the row, overlapping it. The row is driven four ways, as the
accordion is: the wheel, a drag, the arrow keys and the pill in the corner. It
replaced a `hub` block whose four doors — Profile of the Society, Governing Body,
Academic Council, Faculty Strength — were real child sections of that row; the
block was a second copy of a list the pane already showed, on the slide that
should be showing the team. Those four pages were then **deleted from Torii**
outright (2026-09-15): they came across with the mirror and they belong to NGI.
Torii's Team row is one slide and nothing hangs off it, which took the deck from
25 rows to 21. NGI and NCET keep both the hub and all four pages; the store as it
stood is in `backups/db-before-drop-team-pages-torii-*`.

Eight things that section is built out of, most of them found by measuring.

**The slab leans and the photograph does not.** The sketch skews the card and
everything in it. These are portraits: a leaning frame is a design and a leaning
face is a fault, so the skew is on `.sk-card__slab` and `.sk-card__shot` carries
the exact counter. What moves with the scroll is a shear of the whole ribbon,
where there is nothing to distort — `--sk-shear` and `--sk-heat` are written on
the root every frame off the speed, and both are zero at rest. The row is only
ever a diagonal while it is moving, which is what makes the movement read as
movement rather than as a crooked row.

**One element per member, not a marquee track.** The offset wraps into the half
lap either side, so the card leaving the left edge is the same element arriving
at the right. Nothing is cloned. The list is only repeated when a team is small
enough that one lap would not cover a slide.

**`max-width` on an image is not always a kindness.** The stylesheet caps every
image at the width of its box. The figure here is deliberately wider than its
card — the source is a square with a person standing in the middle of it — and
capped, it was drawn 300px wide in a 416px-tall box: a 28% horizontal squeeze on
two dozen faces, which looks like nothing in particular until it is measured
against the file's own dimensions. `.sk-card__shot img` sets `max-width: none`.
Measure `offsetWidth`/`offsetHeight`, not `getBoundingClientRect` — a card that
is rotated, sheared and turned in 3D has an axis-aligned box that means nothing.

**Padding on a root cannot clear the deck bar for a positioned child.** An
absolutely positioned element resolves against its containing block's *padding
box*, which includes the padding — so the `--deck-bar-clear` padding that works
for `.pw-root` and `.aa-root` moved nothing at all here. The stage takes the
clearance itself: `bottom: var(--deck-bar-clear, 0px)`, which is 0 when the
section is not presenting.

**A frame's worth of time has to be the time the frame took.** `kick()` reset the
clock, and it is called from the end of the frame it schedules, so every frame
was worth a nominal 16ms however long the browser had actually spent on it — the
arrival then ran at the speed of the machine. Measured in headless Chrome: an
entrance written to settle in about 1.5 seconds took 4.8. A gap wider than a few
frames is the loop restarting after a pause and is worth one nominal frame;
anything else is real elapsed time.

**The long time constant is for the travel, not for the last few pixels.** An
exponential settle from four cards out to under half a pixel takes the better
part of four seconds at the arrival's own tau, which the room reads as a section
that has not finished loading. The fast constant takes over inside 60px.

**Arrow keys must be stopped, not only prevented.** Presenting binds the arrows
to the whole deck (`PresentPage.js`), so a component that only calls
`preventDefault` walks its own row *and* leaves the slide. Every other section
that takes the arrows calls `stopPropagation` first; `AllianceAccordion` does not
and has the same latent bug.

**The reveal's trailing word margin.** `letterReveal` gives every word a
`margin-right` of 0.28em so words never touch. On a centred single line that is
width the glyphs do not have, and it pulls the name a third of a letter off the
centre it is supposed to be on. `.sk-ghost__word > span > span:last-child` zeroes
it — with `!important`, because the margin is written as an inline style.

The portraits are cut-outs on transparency, so the alpha has to survive: a JPEG
would put a white box behind every person on a red wall. `publish-torii-team.cjs`
re-encodes them through headless Chrome's canvas to WebP at 760px — 21.5MB of
1080px PNG becomes 1.1MB, a twelfth of the weight, with the transparency intact
and no ground painted under it. The names are written out by hand in the script
for the reason the events map is: no rule turns `sampath].png` into a person's
name. Two of the team are both called Prasanth — the files tell them apart and
the cards cannot, so both read Prasanth until their full names arrive, and
nobody has a role, because an invented title is worse than a missing one.

The red is measured, not chosen: `#D91823`, the mean of six samples taken at the
shoulder of the polo everybody in the photographs is wearing, away from the logo
and away from the folds. The wall, the glow behind the centre card and the lit
top of every plate are all derived from it. Each plate is lit at the top and deep
at the bottom for a reason that only shows up with these particular pictures:
against a flat red, twenty-four identical red polos disappear into the ground, so
the head sits in the light and the shirt sits in the dark.

Torii's Executive Summary is the brand film and nothing else (2026-09-15). It
held a `paper-tabs` of three — Brand Film, Profile of NCET, Vision & Mission —
every word of it about Nagarjuna College, because Torii's deck began as a mirror
of NGI's. Two of those tabs were not wanted and none of that copy was Torii's. It
is now one full-bleed `hero` with a film behind and the name over it. NGI and
NCET keep their three tabs.

**The film is `learning__technical__communication__leadership__r.mp4`, played
whole.** It replaced `012. torii video NEW.mp4` later the same day, on the
instruction "played from the starting itself, don't cut for any scenes" — so
`hero.start` is 0, the `src` carries no `#t=` fragment, and the browser's own
`loop` does the repeat (verified: mounts at 0.8s, and a seek to one second
before the end comes back round to 2s). 1m 19s, 1280x720, 9.1MB, fast-start. It
is stored as `torii-brand-film-2.mp4` — a *different* asset name from the first
film's, because the script finds its asset by exact name and would otherwise
have handed the block the old 298MB file. That first film is still in the
library as `ast_23d907a92fc2471b`; there is no delete route.

**`hero.start` still works when a film needs it.** The first film opened on a
logo sting and was started at 18 (13 on the first cut), and the mechanism stays:
a `#t=` media fragment on the `src`, which is what the browser actually opens
on, and a `loadedmetadata` seek behind it, because a fragment is advisory and a
file already in cache can ignore it. The seek only ever pulls *forward*, so a
presenter who has scrubbed past the offset is left alone. With an offset the
`loop` attribute comes off — it always returns to zero — and an `ended` handler
does the repeat instead. At 0 none of that engages.

**A dark scene is not a letterbox bar.** The bar detector walks near-black rows
in from each edge up to the middle of the frame. On this film's title cards
(t=15 and t=75) it reports 330 and 349 rows of "bar" — the whole frame is black
with a word in it. Read it beside the frame's luminance: 4/255 there against 47,
136 and 134 on the three frames with picture in them, all of which measure 0
rows of bar. The film is honest 16:9 and `zoom: 1` stands.

**`--hero-zoom`, because 1.325 was a default pretending to be a rule.** NGI's
brand film is a 2.34:1 picture exported inside a 16:9 frame, so it carries 130
rows of black top and bottom as real pixels, and the stylesheet scales the
element past the frame to push them out of sight. Torii's film is honestly
1920x1080 with no bars anywhere in it — measured across five frames, sampling
rows and columns for near-black — and that same scale was throwing a third of the
picture away, invisibly, because a cropped animation still looks like an
animation. `hero.zoom` sets `--hero-zoom` on the element; unset falls through to
the 1.325 NGI depends on.

**The hero's `kicker` is its display line, not its `heading`** — 38 to 64px
against the heading's 28 to 44. Written the other way round, "BRAND FILM" was set
half again as large as Torii's own name.

**A bright film needs the scrim NGI's uses.** The left two-fifths of this film
measures 112 to 237 in luminance across the frames sampled, so white type over it
at `overlay: 42` came out at about 1.7:1 — the words were there and could not be
read. At 88, with the copy on the right where the presenting scrim is nearly
opaque, it measures 12 to 14.7:1 mean and 4.95:1 at its worst pixel, against a
film that is still clean down its left half. The copy is on the right for a
second reason: this film's subject walks in from the left. The second film is
darker on the whole but has bright classroom scenes (right half 136/255 at 35s);
on the brightest of them the copy measures 13.4 to 18.8:1 mean and 3.9:1 at the
subheading's worst pixel, so the `overlay: 90` / right alignment carried over
without change.

**A film goes up as a stream, not as a data URL** (the first one was 298MB). `/api/assets/binary?name=`
takes the raw bytes with the name in the query; `/api/assets` would have meant
about 400MB of base64 JSON for the server to parse. The limit is `MAX_VIDEO_MB`,
400 by default. The file is already fast-start — its `moov` atom is at byte 24,
ahead of the media, which `publish-torii-summary.cjs` checks and reports — and
`static.middleware` answers byte ranges, so the browser seeks to the offset by fetching
from the middle of the file rather than buffering thirteen seconds of what it is
about to skip.

**The copy is the user's own, whole** (supplied 2026-09-15). Its opening
sentence is lifted to the `heading` because that slot is 52px and it is the
strongest line; the rest runs on underneath in the order it was written, down to
the sign-off. The only editorial change is the em dash after "placement", which
arrived as a doubled space, and a hard space before the last word — right
aligned, the sign-off broke after "Stand" and left "OUT." alone on a line.

**The accent is measured off the mark, not chosen.** The film closes on the
logo: the wordmark in white, the final "i" inside an orange torii gate, on
black, with "IN" and "OUT" picked out of the tagline in the same orange. Sampled
at three frames it reads **#F05D29** — 5,296 pixels of it on the logo card and
60,517 on the gate. That is not the `#E95A22` in the palette table, which
predates any brand file; it is close and it is not the same. `hero.accent` sets
`--hero-accent`, which the `[gold:…]` rules now read with NCET's orange as the
fallback, so the two decks written first are untouched. The copy uses it the way
the mark does: white on black, orange on the numbers and on IN and OUT.

**The structure is NGI's hero and nothing else.** Same block, same `overlay: 90`,
same `align: 'right'`, same scrim — the only fields that differ are the three
this film and this mark own: `start`, `zoom` and `accent`. A panel behind the
copy was tried here for one cut and was wrong: it reads as a black box dropped on
the picture, and the point of these two slides is that they are the same slide
with different content in them. If the copy is hard to read on a bright frame,
the dial is `overlay` and the shared presenting ramp — not a new element.

What that costs, measured on the brightest frame in Torii's film: white body text
11.25:1 mean and 4.3:1 at its worst pixel, and the accents between 4.71:1 and
4.97:1 — except a phrase that happens to begin a line, which reaches out to where
the ramp has faded and read 1.49:1. It is a few seconds of a four-minute film and
one phrase of six. Deepening the shared ramp would fix it and would change NGI
and NCET with it, which is not a trade to make without being asked.

**The presenter bar was over the last line of all three Executive Summaries.**
`.slide--hero .hero--right` sits the copy on the hero's own 44px padding, and the
bar is 83 real pixels — measured overlap 739 x 39px on NGI, NCET and Torii alike.
Presenting now gives that hero `padding-bottom: var(--deck-bar-clear)`. A
photograph behind the bar is the design; a sentence behind it is a sentence
nobody can read.

NGI's Legacy & Infrastructure is a tilted wall with a gallery behind one button
(2026-09-15), ported from the reactbits Pro `TiltedTiles` the way the accordion
and the ribbon were ported: the behaviour, not the package. Columns of campus
photographs lean across the frame, adjacent columns drifting in opposite
directions, with the section's name and one button held still in the middle.
The button swaps in the filtered gallery — twelve facilities, forty-six
photographs from `Downloads/NGI/NGI/Campus Infrastructure` — and Back returns to
the wall, which never stopped moving. The row was **History & Milestones** and
was renamed on request; this **replaced the hand-written milestone timeline**,
which is kept verbatim in `backups/db-before-infrastructure-technical-hub-*`.
Torii and NCET keep the timeline and the old name.

**The gallery is `PlacementWall`, not a second gallery.** `TiltedTiles` builds a
`placement-wall`-shaped block out of its own `groups` and hands it over, so
justified rows that never crop, the chips, the staggered reveal, the scrolling
stage and the lightbox are all the ones that already existed. That is the third
caller of that component and the reason it took `base` and `allLabel` as fields.

**The block carries its photographs twice, on purpose.** `tiles` is the wall and
`groups` is the gallery. The wall is a backdrop that has to fill eight columns
taller than the frame, so it repeats the set; the gallery shows each photograph
once, in its own facility. Letting them differ means the wall can be a spread of
the best of them later without touching what the filter shows.

**A column's run must clear the column, or the wrap shows a gap.** The loop is
one run drawn twice and wrapped on the run's own height; if the run is shorter
than the visible column, the second copy arrives late and a band of ground
crosses the wall once per lap. Forty-six photographs over eight columns is under
six each — about 1,100px against a rotated frame of nearly 1,550 — so each column
is filled from the list until its run passes 1,700px, each starting at a
different point in the list. A photograph appears more than once on the wall,
never twice in the same column. Measured: shortest run 1,747px against a 1,548px
column, no short runs.

**Nothing on either half is cropped.** A wall tile's height is written on the
element as its own aspect ratio times the column width, which is the same rule
`justifyRows` follows — so `object-fit: cover` has nothing left to crop. Measured
worst deviation from true aspect: 0.36% on the wall, 0.27% in the gallery.

**The way back needs a strip of its own.** Dropped at the gallery's top-left it
landed on the first filter chip — which is the one that clears the filter and the
one most likely to be pressed. `.tt-gallery .pw-root` reserves 56px at the top
for it.

The photographs are small — 284 to 1920px wide, most under 700 — so they are
upscaled on both the wall and the gallery, the same as Campus Events. Camera
originals would sharpen them. Twelve facility names are shortened by hand in the
script for the chips, for the reason the event names are; the only one that loses
anything is the solar plant, whose folder also names the street lights and water
heaters it runs.

NT Square is Torii's pavilion at Nagarjuna College of Management Studies — a
permanent open-air kiosk whose inner walls carry the programmes, the 30+ global
certifications, the Centre of Excellence partners, the learning path, Project
Week / Project Street / Dark Ninjas and the team — and which doubles as a venue:
the Skill Edge days ("Learn AI. Apply AI. Own AI.") run in front of it. Nine
photographs, filed under `uploads/NTSquare/`.

The slide is a **`card-fan`** (2026-09-15), built to a layout the user supplied
as a reference image rather than to anything in this deck: eyebrow, a two-line
headline, two pills, and under them a hand of rounded cards arching up out of the
bottom edge, each cut off by the floor. Taken off the reference by proportion,
not by eye — its middle card is 30% of the frame's width and shows 47% of its
height, and the hand is wider than the frame so the cards at both ends are cut by
the side edges. Measured here: the middle card shows 71% of itself and the ends
25%, and the hand is 2,134px across a 1,600px slide. A first cut at a quarter of
that size read as a strip of thumbnails floating under a lot of white.

**Three things move, so there are three layers per card.** They would otherwise
be three rules fighting over one `transform`, which is the same trap the ribbon's
cards have: `.cf-card` carries the fan (the step across, the drop, the lean —
written once by JS, never animated), `.cf-card__rise` carries the entrance, and
`.cf-card__face` carries the hover. The entrance staggers **outward from the
middle** rather than left to right: the card the eye lands on first is the one
that arrives first.

The headline uses the deck's own letter reveal, one per line. The viewer is
`openLightbox` — the one the galleries already use, with its own arrows and its
own way out — so "click a card to see it full size" needed no new code. The two
pills each open the viewer at a card, so a button on that slide always does
something and always the same kind of thing.

**The card is square, which the reference's is not.** Seven of these nine
photographs are square and the other two are 16:9, so a square card shows seven
of them with nothing cropped at all and takes the other two in at the sides,
where a wide group shot has the least in it. Measured: 100% shown on seven,
56% on two. A portrait card matching the reference took a quarter of the height
off every one of them, and on a slide whose whole job is the pictures that is the
wrong trade — "I can't see the full image" was the note that got it changed. The
cards also sit further out of the floor than the first cut did, 84% of the middle
one against 71%, because the same note asked for that too.

Four of the nine are 3,375 to 6,000px wide and up to 7.9MB. They are re-encoded
to 1,800px rather than to card size, because the same file is what the viewer
opens full screen: 20.2MB becomes 3.6MB.

**The ground is not white, quite.** Three soft orbs sit under the hand in the
orange measured off the mark, so the cards stand in light rather than on a sheet
of paper. Two things that took a second pass. A radial gradient is strongest at
exactly one point, so **that point has to be somewhere the eye can reach** — the
first cut hung the orbs off the frame's edges, which put every core off screen
or behind a card and left the visible ground 0.7% off white: present, and not
present enough to be worth having. Positioned by their centres instead, the band
above the cards measures 7.2% below white, behind the headline 3.5%, and the top
corners are still pure white. And an animation replaces the *whole* transform,
so `cf-drift` has to repeat the centring `translate(-50%, -50%)` in both
keyframes — leave it out and every orb snaps half its own width down and right
the moment the animation takes hold. `card-fan.glow` accepts a hex, or 'none' to
turn them off.

**The hand's edges are fixed; the cards stand closer the more of them there
are** (2026-09-15). The fan was first tuned to nine cards with a step of 200, a
drop of 34px × a^1.55 and a lean of 3.8° a card, and those constants did not
survive a folder of thirteen: card 13 would have stood 1,200px from the middle
and dropped 550, which is off the slide entirely, and the schema's cap of eleven
would have thrown two photographs away. The geometry is now written at its
edges — the outermost card stands 875px out, drops 291 and leans 15.2°, and the
cards between are placed on a 0..1 scale of how far out they are — so nine
cards reproduce exactly the numbers above and thirteen fit the same frame at a
step of 146. Measured: the end cards show 166×177 of themselves, the middle
500×420. The cap is fifteen. The thirteen came from
`Downloads/TORII/Torii/Torii/NT SQUARE` and replaced the nine (backup
`db-before-ntsquare-torii-2026-09-15T16-29-*`); they are copied as they are,
the pavilion group photograph named as the middle card in the script, the rest
in the order taken. No captions — the files are timestamps — which also
retired the "Skill Edge" pill that used to open on a captioned card.

**The GitHub Experience Center is a deck behind a third pill.** The folder's
one subfolder, ten photographs, did not belong in the hand: it is a different
event. `card-fan.deck` (label, eyebrow, title, photos ≤24) draws one more
outlined pill with the count set into it; pressed, a frosted panel comes up over
the hand and the ten are *dealt* — every card starts on one pile at the middle
and turns out to its own lean, staggered outward, the way a hand of cards is
fanned. All the cards are positioned at the same point and differ only in a
rotation about a pivot 900px below them, so the deal is one transition on one
property. Measured after the deal: ten cards leaning −36° to +36°, the hand
1,320px across, every card at least 36% uncovered (hit-testing its own area)
and the rest a hover away, the lowest corner 76px clear of the presenter bar.
The first cut leaned to ±44° about a pivot 980px down and showed 41% of each
card, but its outer corners ran under the bar; the trade was made for the bar. A card opens the viewer on itself
with the deck behind it; Escape closes the viewer and leaves the deck, Back or
Escape again leaves the deck.

**The headline on that slide is not the user's.** There is still no description
of NT Square anywhere. "Torii, on campus." is what the photographs show, and
"Step IN. Stand OUT." is the tagline in the lockup on all nine of them. Replace
both when the real copy arrives. (The earlier set's one judgement call — a file
named `CLAUDE DAY 1 HR.jpg` whose printed card said **Day 2** — went with that
set.)

Torii's Trainings is a bookshelf (2026-09-15), built to a reference image the
user supplied rather than to anything in this deck: one frame, two zones, a shelf
between them. Above the shelf the trainings stand as books, the selected one
large and square on with the rest ranged to its right; below it, where the
reference puts a row of bestsellers, this puts **the selected training's own
information** — the one change asked for against that layout. A book is a
training, its cover carries the name, and white-into-red is the brief. Four ways
to change the selection, because a presenter's hand is not always on the mouse:
press a book, the arrow pill, the wheel, or the arrow keys. The search filters
the shelf as it is typed and lands on the first match.

It is a **new block type**, `training-shelf`, not a change to `book-shelf` — all
three decks share that one, so editing it would have rebuilt NGI's Academic
Programmes and NCET's Programmes as well. Both still hold their own, unchanged.

**The row is one eased offset in a rAF loop**, the way the skewed ribbon is, not
a CSS transition per book: a transition cannot be interrupted mid-flight without
jumping, and a wheel is nothing but interruptions. Same clock discipline applies
— `kick` must not reset `last`, or every frame is worth a nominal 16ms whatever
the browser actually spent, and the shelf moves at the speed of the machine.

**Never size a section's own zones as a percentage of its root.** A slide learns
its real height one frame after it is drawn — the root starts at the 860 fallback
and becomes `--slide-h` the moment FitSlide decides to fill, 900 on a 16:9
screen. Sized at 62%, the shelf and every book standing on it dropped 25px on
that frame; the deck's own `slide-in` entrance, half a second of it on every
slide in the deck, then carried the whole thing back up, so the page appeared to
drop, stick, and slide into place. Pinned instead to a fixed 533px from the top,
the extra height falls into the zone below the shelf, whose content is
top-aligned, and nothing moves: measured on arrival, the shelf is at 561 before
the height lands and 561 after it. This is the same family of bug as a root with
only a `min-height`, and it is worth checking on any section whose composition
has a horizon in it.

**A row that moves must be laid out by a continuous function of its offset.**
The first cut placed each book at `d × STEP` and then pushed it sideways by a
fixed 39px depending on which *side* of the front it was on — so a book crossing
the front flipped 78px in one frame, and the one arriving at the front made the
biggest move of its whole transition a second after the press, when the ease
finally landed on exactly zero. Measured per frame through one Next: book 2's
largest single-frame jump was 39px at 1030ms; book 1 lurched 68px on the first
frame where every other book moved 29. The row is now laid out the way a real
shelf is — each book's width follows from how near the front it is (smoothstep,
not a tent, so the growth eases at both ends) and its position is the sum of the
widths before it, with the front anchored by interpolating between two centres.
Nothing in that has a step, so nothing on screen can jump: every book's biggest
move is now its first frame (26–27px) and the gaps between books stay at exactly
26px throughout the motion. If a carousel "looks glitchy" and the numbers say it
is smooth, look for a `d > 0 ?` in the layout maths.

**What is highlighted must be where the row is going, not what it is passing.**
Read off the live geometry, a flick lit up each book as it went by and then the
landing moved the row under whichever one it stopped on — the shelf appearing to
correct itself a second after the hand came off, which is exactly how the user
described it. Everything on the slide now reads from `landing()`, which is
`Math.round(target)`: during a flick that is the book it will stop on, and
because rounding is idempotent the landing changes it by nothing at all.
Measured across a single notch, a ten-tick flick and a twenty-five-tick drag:
after the gesture ends the highlight changes 0 times and the information 0
times. The idle before the row lands came down from 170ms to 90ms with it, so
the landing reads as the end of the same gesture rather than as a second one.

**The red has to arrive early in the cover's gradient.** Held back to the last
third, every cover came out a pale pink card, and on the books behind the front
one — which are drawn at 74% — it read as no colour at all. It now passes 42% of
the tint by the middle of the board and reaches full at the foot, which is also
why the line at the foot is white rather than ink. Measured across the six
visible covers: colourfulness 121 to 153, and every one distinct.

**Under the shelf is a band, not a table** (2026-09-15). It began as four
labelled facts — track, length, level, mode — with an outcome list and a row of
tool chips beside them, all set small enough that nobody could read them from a
room and none of it what anybody is there to find out. It is now a hairline
across the zone and two columns under it: the programme's number and name on the
left, what it covers and its syllabus on the right. 52px and 22px, up from 30px
and 13.5px. Side by side because the zone is wide and shallow — stacked, a
paragraph set large enough to read runs out of height before it runs out of
words. The syllabus is one dot-separated line rather than a bulleted list: seven
subjects as a list is something to scroll, and as a line is something to read.
Measured across all seven, the deepest ends 91px above the presenter bar. The
search went with the facts; the covers still carry the kind of programme and the
size of its syllabus, which is where they belong.

**The shelf has a second state** (2026-09-15): press the front book — or the
band's Open — and the shelf closes around it. That book grows and travels to the
left of the slide and the right side carries everything about the programme, set
large: number and kind, the name at 66px, what it covers, and the syllabus as a
numbered list, "What we teach". If the programme has photographs they sit below,
as a justified wall reusing `justifyRows`, and the page scrolls down to them; if
it has none, the page does not scroll at all — `overflow: hidden` unless
`.has-photos`, and the wheel is swallowed. Back, Escape or the arrows while open
(which turn the page and move the shelf underneath so Back lands on the right
book) return it. Photographs are dropped in `incoming/Trainings/<programme
name>/`, one folder per programme, named exactly; the folders exist and are
empty, so nothing scrolls yet.

  - **The book's journey is a FLIP.** The big book is laid out where it will end
    up, given the transform that maps it back onto the shelf book's rectangle,
    and released a frame later; the stylesheet's 720ms transition carries it.
    The shelf underneath *fades* — never `display: none` — so on the way back
    the book can measure its way onto exactly the rectangle it left. Screen
    rectangles are in FitSlide-scaled pixels and the transform is in unscaled
    ones, so the distances are divided by the slide's scale first. Measured:
    +60ms the big book was at [284,91,328,470] on its way from the shelf book at
    [406,75,300,430]; settled at [58,120,380,545] with `transform: none`.
  - **The wheel steps one book per notch** now, gated on a cooldown the way the
    accordion's is — a burst of twelve trackpad events moved it one book, not
    twelve. Free fractional scrolling with a snap was what made it "look like a
    glitch"; one book per gesture is what was asked for.
  - **`highlights[]`** on a training is a slot for further points — what it is
    for, who it is for, what it ends in — drawn only when supplied. Nothing
    invented is in it; it is empty on all seven until the user writes them.

**The seven programmes are the user's own** (supplied 2026-09-15): Ninja, Ninja
Plus, Ninja Pro, AI Ready Engineer, Industry Readiness Program, LaunchPad and
Skill Sprint — with their kinds and their syllabuses, 25 subjects across the
seven. The descriptions are written from those syllabuses and from nothing else:
no duration, no cohort size, no pass rate and no outcome appears anywhere,
because none was supplied. The only derived value on the slide is the line at the
foot of each cover, which counts the syllabus rather than restating it — "7
subjects" beside a list of six is the kind of disagreement nobody notices until a
room does. The section's intro card read "Programmes" until 2026-09-15 — NCET's
name, on the title card shown before the slide — and was then removed outright on
request, so the slide arrives directly.

Torii's Project Week is a photo collage (2026-09-15), built to a reference image
the user supplied — the NOIR layout: copy in the left third, a staggered collage
of nine cards rising toward the right edge, four short arrowed lines set into a
gap in the collage, one ink pill. Nine photographs from
`Downloads/TORII/project week`, re-encoded from PNG to JPEG at 1,600px (11.3MB
becomes 1.3MB) and filed under `uploads/ProjectWeek/`. The reference is black and
white; this keeps the photographs in colour and takes ink, button and accent from
Torii's own palette — the measured `#F05D29` is on the arrows and the eyebrow's
mark and nowhere else.

**Nine fixed slots, dealt in order.** The geometry is written into the component
in canvas pixels, taken from the reference's proportions, so the publisher's
order IS the layout. Each photograph was matched to a slot near its own shape
where possible — the wide hall shots to the wide cards, the two-person shots to
the square ones — and the two tall cards take pictures with a strong vertical
subject and a `focus` (an `object-position`) that keeps it in frame. A card is a
window on its photograph and the whole picture is one press away in the shared
viewer; same trade as NT Square's fan.

**Every card has its own entrance.** Five motions — rise, a slow drift with a
settle of scale, a slide from the side, an unfold, a sink from above — each slot
naming one with its own delay (80–840ms) and duration (900–1500ms), so the
collage assembles rather than fades in. Measured 700ms in: opacities from 0 to
0.95 across the nine. The hover lives on an inner face so it never fights the
entrance for the same transform.

**Soft blobs behind it**, in the organization's two measured colours — the
orange off its mark and the red off the polo in its team photographs. Two things
this cost, both worth knowing:

  - **`@keyframes` names are global.** `pc-drift` was already a card entrance in
    this same stylesheet, and giving the blobs an animation of the same name
    handed them the card's keyframes: they were faded from 0 to 1 across
    forty-four seconds and had their centring `translate(-50%, -50%)` replaced
    by `transform: none`, so they sat half a width off and all but invisible.
    Measured opacities before the rename: 0.013, 0.32 and 0.54 against the 0.07,
    0.055 and 0.06 set on them. Prefix a keyframe with its own component *and*
    its own purpose — `pc-blob-drift`, not `pc-drift`.
  - **Put a blob where the ground is visible, not where the content is.** The
    first placement centred them under the collage, which is exactly where nine
    photographs are: one sample point in seven moved at all. They sit now in the
    band above the collage, the column beside the copy and the right edge.

  Measured by differencing the rendered slide against itself with the layer
  hidden, over every pixel that was pure white: 83% of the ground is now tinted,
  by a mean of 5.0% below white, 12.1% at the strongest point. Guessing sample
  points found one; differencing the frame found all of it.

**The slide keeps going under the collage** (2026-09-15). Sixteen further
photographs arrived in `Downloads/TORII/Torii/Torii/Events/Project Week`, and
the brief was that the collage stays the landing and the rest come up under it
as the presenter scrolls, each opening full size. So `photo-collage` gained
`more[]` (≤60, same shape as `photos`, `w`/`h` required) and the root became
the scroller: a `.pc-stage` of exactly one screen — `height: 100%` of a root
whose height is definite, so the wall begins at the fold on the canvas *and* in
the room, and because everything on the stage is top-anchored in px, the stage
growing 860→900 on arrival moves nothing — then `.pc-more`, a justified wall
off `justifyRows` (1480 wide, rows aimed at 300, the collage's 16px gap). Tiles
fade up on an `IntersectionObserver` whose root is the scroller, not the
viewport — inside FitSlide the viewport is the wrong frame — and stay up, so
scrolling back does not replay the wall. The pill scrolls to the wall now
rather than opening a viewer over it (with no wall it still opens the viewer),
and an outline pill at the foot returns to the top. The viewer holds all 25,
collage first, so the arrows walk the whole set from any picture. Measured:
stage = root = 900 presenting, wall top 900, 0 tiles seen before scrolling,
16/16 after; five rows, every full row ends at 1540; worst tile aspect
deviation 0.11%; the tail of two centred; the last row clears the bar by the
wall's `--deck-bar-clear` padding. The sixteen are JPEG already, 800–1920 wide,
2.8MB together, and are copied as they are as `m01.jpg` on, in filename order —
timestamps, so the order taken. No caption is written on them.

**An eased scroll must move a whole pixel or land.** `scrollTop` is kept in
whole pixels, so `cur + (target − cur) × 0.22` asks for less than a pixel once
it is inside ~4.5px and gets none — the pill stopped 2px short of the wall,
Back to the top stopped at 2, and the rAF loop spun for ever on the residue.
Inside a pixel of the target the loop now sets the target and stops; a step
under a pixel is made a pixel. The Trainings page's photo scroll had the same
loop and the same latent stall and was fixed with it.

**The copy on that slide was written from the photographs**, at the user's
request, and from nothing else: numbered Project Week tent cards (05, 23, 24,
27, branded Torii with an AWS "Cloud Foundation" label), chart-paper blueprints
whose titles are legible (Google Cloud Fundamentals, Student Attendance Tracker,
Wheel N Deal), laptops, Torii mentors in red at the tables, a full hall. No count
is stated — "at least 27 teams" would be an inference off a tent card — and
nothing is claimed about outcomes. Replace it when the user's own words arrive.

Torii's Project Street is a film and a thread board (2026-09-15), a new block
type `thread-board`, built to a reference image the user supplied: a pale sheet
of graph paper, a headline top-left, numbered white cards leaning a few degrees
each way, a dashed thread running pin to pin between them, and a handwritten
sign-off where the thread ends. The reference reads down a page and its cards
carry copy; this reads across the slide — the cards alternate high and low
along a horizontal band and the thread weaves through the corridor between the
rows — and each card carries one photograph and its running number. Two screens
stacked: the folder's film first, full-bleed and muted, with the section's name
over it; the board one screen down. Thirty-two photographs and one 1m 11s film
from `Downloads/TORII/Torii/Torii/Events/Project Street`, all copied as they are
into `uploads/ProjectStreet/` — every one is JPEG at 1920 or under and the film
is fast-start MP4. `Main project .jpg` is card 01 because it is the one with the
event's own title set into it; the rest follow in filename order, which is the
order they were taken.

**Both axes are one eased loop.** `pageY` (film → board) and `bandX` (along the
thread) are two targets in one rAF, written as transforms — never scrollTop,
never `scroll-behavior: smooth`, never a transition per card. The wheel turns
the page down from the film; on the board it drives the band; turned back at the
very start of the band after 450ms of stillness it returns to the film — the
stillness is what stops a trackpad's tail from bouncing a presenter back up the
moment the band reaches its start. For 700ms after a page turn the wheel is
ignored, or the inertia that turned the page would scroll the board before
anyone has seen it. The film pauses when the board has settled and resumes on
the way back; there is no point decoding a screen away.

**The thread reveals itself in order, and a dashed line cannot be drawn with a
dash offset.** Each segment is its own `<path>` and is *uncovered* instead:
`clip-path: inset(-6px 100% -6px -6px)` → `inset(-6px)`, transitioned. The
reference box of a clip on an SVG element is that element's own bounding box,
which is exactly the segment. A card is revealed in two beats — its segment
draws (560ms), then it fades up onto its pins — and reveals queue: on the first
showing at 640ms a card, the pace of a thread being followed; afterwards, as
the band brings cards in, at 240ms, so a presenter scrolling is never waiting
for the line. Nothing on the board reveals until the board is 40% into view,
and the board's headline is *built* at that moment rather than at mount,
because the letter reveal lives on the element and would have played to nobody
one screen up. The film's title reveals at mount; it is the first thing seen.

**A card is as wide as its photograph is at 200px tall** — 228 for a square,
356 for 16:9, 294 for 4:3 — so nothing is cropped (measured 0.15% worst). At
250 tall only two cards fit the first screen and the board read as empty; at
200, three, the third half in, which is what invites the scroll. The band is
clipped at x=500 with a 130px mask fade, so a card passing behind the copy
dissolves rather than being cut.

**Escape in the viewer used to leave presentation mode, and an arrow in the
viewer turned the slide underneath.** `Lightbox` and `PresentPage` both bound
the same keys on `window` in the bubbling phase, so both fired — a bug every
gallery had. `useShortcuts` took an `exclusive` option: the handler binds in
the capture phase and stops propagation, so a window listener in the bubbling
phase never sees the key. The viewer uses it. Found on this slide, fixed for all.

**The copy on that slide was written from the photographs**, and from nothing
else: teams presenting mini-projects on chart paper set on easels along the
campus walkway — an enrolment dashboard, a course-demand forecast, a
complaint-tracking system, a food-ordering app — Torii mentors in red reviewing
them, a crowd at each board. "Step IN. Stand OUT." on the sign-off is the
tagline in the Torii lockup on every photograph. No caption is written on any
card. Replace the words when the user's arrive.

Torii's IT Development is the Project Showcase (2026-09-16), a new block type
`project-showcase` and a port of a page the user supplied — kept rule for rule,
class name for class name. A 1920x1080 canvas cover-fitted into the slide: paper
"files" on the left that open one at a time and drop the rest into a dock, a desk
rig on the right whose monitor is put in perspective by one `matrix3d`, and the
open project's name set 300px behind it, swapped character by character. It
replaced the `platforms` block that branch had put there; NGI and NCET keep
theirs.

**What a supplied page has to give up to live in this deck, and nothing more.**
Four changes, all forced:

  - **Scope.** The original styles `:root` and `.hero`. `:root` there sets
    `--ink`, `--line`, `--card`, `--font`, `--mono` and `--orange`, which are
    this deck's own variables, and `.hero` is this deck's full-bleed hero block —
    dropped in as written it would have restyled every other slide. Everything
    is scoped under `.ps-root`; every inner class name is the original's, so the
    markup is unchanged. The keyframes are prefixed `ps-` for the reason this
    stylesheet already learned once: `@keyframes` names are global.
  - **No web fonts.** The Google Fonts link is gone — there is no internet at
    presentation time. Inter and JetBrains Mono are still named first in the
    stacks and fall through to the system faces the original already listed.
  - **The arrows are stopped, not only prevented,** and bound to the root rather
    than to `document`; a `pointerdown` anywhere on the slide focuses the root so
    they are armed. Without it the original's `document` listener walked the
    projects *and* turned the slide.
  - **The dock is lifted off the presenter bar.** It rests at y=934 of 1080,
    which is exactly the band the bar floats over; presenting solves
    `--ps-dock-top` from the bar's real height. Measured: 909 instead of 934, and
    the dock's bottom edge 790 against a bar at 804 — it was 7px under before.

**A custom property holding a `calc()` cannot be read back with `parseFloat`.**
`--deck-bar-clear` is `calc(96px / var(--slide-scale,1))`, and
`getComputedStyle(el).getPropertyValue('--deck-bar-clear')` hands back that
unresolved token string, not a length — `parseFloat` of it is `NaN`, which
silently became a lift of zero. The value has to be given to a real property
before the browser will resolve it: a hidden zero-width probe with
`height: var(--deck-bar-clear, 0px)`, read as `offsetHeight`. Any section
needing that clearance as a *number* rather than as CSS has the same problem.

**"Open website" puts the site in the monitor, live.** A project may carry a
`site`; the button in the opened file's header swaps the screen's `<video>` for
an `<iframe>` inside the same `.screen`, so it inherits the monitor's
perspective transform and is driven from the slide — verified with a real
pointer press through the transform, not just a synthetic click. Pressing it
again returns to the film. Two things to know before a real URL goes in: there
is no internet in the room, and most sites refuse to be framed at all
(`X-Frame-Options`, `frame-ancestors`). A copy served from `uploads/` always
works; a public URL may not.

**The shelf is the Platforms block's own content, read rather than retyped**
(2026-09-16). The seven files are the "Built to Deliver" panel's five products,
with AI Engineer LMS and TAG each appearing twice because each has a portal and
an admin console in its `views` — the same seven rows, and the same login counts
(1, 1, 1, 2, 2, 3, 2), that panel lists. `publish-it-development.cjs` reads the
block off **NGI**, since Torii's own copy is the thing this slide replaced.
Each file plays the screen recording that already existed for that product in
`uploads/platforms/<shot>.mp4`, and "Open website" opens the product's real URL.
Checked 2026-09-16: all five hosts answer 200 and none sends `X-Frame-Options`
or a `frame-ancestors` policy, so they frame; `--mocks` writes offline stand-ins
instead, for a room with no internet.

**Credentials are carried and never drawn.** Each project takes the demo
`logins` from the same source; the detail sheet shows the role and two buttons
that put the username or the password on the clipboard. That is `Platforms.js`'s
rule — a password on a three-metre screen is a password given away — and the
check asserts it, scanning the rendered slide for all eight known values.

**A `.state` card at `opacity: 0` still eats every click.** The two cards that
say "Select a project" and "Demo is being prepared" are `position: absolute;
inset: 0` over the screen and are only faded out, and a transparent element is
still hit-testable — so with a live site in the monitor, `elementFromPoint` at
the centre of the screen returned `.orb` and not one click reached the product.
They carry nothing interactive, so they take `pointer-events: none` outright.
The original page never had anything clickable in that screen to notice it.

**The monitor is as large as the slide allows** (2026-09-17, after "it's not
that clear"). The rig went from `scale(1.7)` at `translate(690px,-76px)` to
`scale(2.1)` at `translate(600px,-300px)`: the screen is 1055x739 of the
1920x1080 canvas where it was 854x598 — 879x616 nominal, 23% wider — and it sits
150 canvas pixels higher with its right edge 155 further right. Three things
bound those numbers and were measured before choosing them, not after: the left
column of files and the detail sheet end at canvas x=756, so the screen's left
edge must stay past 780 (it is at 828, 60 nominal px clear); the canvas is 1920
wide, so the right edge must stay inside 1900 (1883); and the presenter bar
covers the last 138 canvas pixels, so the bottom must stay above 942 (827, 116
nominal px clear). What it cost: the desk slats now begin at canvas y=938 rather
than 926, so they read as a strip behind the bar rather than a band under the
monitor — the trade taken, since the monitor is what the slide is for.

**And the site inside it is laid out at 1280, not 1440.** The rig's scale makes
the screen bigger without giving a site more room — the `.screen` is 503x338 CSS
pixels whatever the rig does to it, because a transform is not a layout. So the
other half of "not that clear" is the viewport: at 1280 a site still lays out its
desktop breakpoint and gets 12% fewer CSS pixels to do it in, which is 12% larger
type inside the same box. With the rig's 23% that is about 39% larger than
before. Measured: laid out at 1280x860, scaled 0.393, filling the screen to the
pixel.

**The monitor shows a recording whole and a site at laptop size** (2026-09-16,
after "it was cropped… and the website was zoomed up"). The screen recordings
are browser-window captures at about 1.95:1 and the monitor's screen is 1.47:1,
so `object-fit: cover` — right for a photograph filling a card — cut a quarter
off both sides of every film. A recording is now `contain` on a screen that goes
near-black behind it (`.media--video`): 100% of the frame, 66px of letterbox
top and bottom, the way a monitor actually plays a wide film. And the iframe
used to be the screen's own 503x338 CSS pixels, magnified 1.4x by the rig and
the canvas — so a site laid itself out for a 503px viewport, its narrow
breakpoint, and that was then blown up. It is now laid out at a laptop's 1440
wide (the height follows the screen's ratio, 968) and `transform: scale(0.3493)`
brings it into the screen: the desktop layout at the size it has on a desk,
still live, with pointer events mapping through the transform. Measured: the
scaled frame fills the screen box to the pixel. The screen is measured, not
assumed — the monitor's bezel padding takes 13px of the 516.

**The badge is the product's logo now** (2026-09-17, on request). The design
draws a 40px orange disc with the product's initial, and that is still what a
project with no `logo` gets. The user supplied five logos in
`Downloads/TORII/It Development logos`; they are filed under
`uploads/Showcase/logos/` with plain names, mapped by product name in `LOGOS` in
`publish-it-development.cjs` (the two views of one product share one), and drawn
on a white plate: 40px tall like the disc, shrink-to-fit up to 118px wide, the
mark contained with 5px of air, a hairline so the plate reads as a plate on the
paper. 118 is the room the card has — 200 wide, the plate starts at 22, the
dog-ear fold takes the last 46.

  - **Size the mark by height, and nothing else.** The first rule was
    `width: auto; height: 100%; max-width: 100%`, and it measured 100x53 on a
    1.89:1 mark inside a 30px-tall content box: the percentage max-width resolved
    against the plate, the width won, the height followed the ratio out of the
    bottom of the plate, and `overflow: hidden` cut it — which on screen was
    "coder" and the bottom of "t@g" missing. `height: 30px; width: auto;
    max-width: none` gives every mark its own width (55 to 102px) and every
    plate wraps it (73 to 118px). Measured: no image overflows its plate.
  - **One of the five needed a crop.** `AI ready engineer logo.png` is a
    4500x4500 canvas with the mark in a 3,586x996 band across its middle and
    transparent everywhere else; contained in a 30px-tall box it would have been
    a 9px sliver. The ink was measured (x 455–4041, y 1794–2790), cut with 40px
    of air by `crop-image.cjs` at 0.125% ratio drift, and written to PNG at 900
    wide so the transparency survives.

The older `platform-logos/` wordmarks are not used here; three of those are
unreachable anyway under the names the Platforms data uses (`owlcoder.png`
against `Owl Coder.png` on disk).

**The descriptions, features and stacks are still placeholders**, written from
the one-line blurbs the Platforms block carries and from nothing else. `COPY` in
the publisher is the one place to change them.

**Torii's rows are in the order the user asked for** (2026-09-17), set by
`tools/order-torii-rows.cjs`, which posts the whole id list to
`/orgs/:id/sections/reorder` — an endpoint that refuses a list holding another
organization's section, so it cannot reach NGI by accident. Thirteen rows were
named: Executive Summary, CEO Profile, Team, Trainings, Centers of Excellence,
Certifications, Placements, Torii Connect, Project Week, Project Street, NT
Square, Beyond, IT Development last. Two were not, and the script's header says
where each went and why — **Organization Snapshot** after Team (the bridge from
who Torii is into what it does) and **AI Ready Engineer** after Trainings (a
programme, beside the programmes shelf).

**Amended the same day: Placements and Events go after Beyond.** Events had been
placed before Torii Connect, on the reasoning that Torii Connect, Project Week,
Project Street, NT Square and Beyond are Torii's own occasions and Events is the
general one; the user moved both record rows to the far side of that run
instead, so it now reads summary → people → programmes → credentials → Torii's
own occasions → the record → IT Development. Events keeps its place beside
Placements rather than being re-derived: the two were moved together, so they
stay a pair in the order they were in. IT Development is still last, which is
the one position the user has now named twice. The four switched-off rows are
parked after it, so switching one back on puts it at the end rather than in the
middle of a sequence somebody chose. A key is not a title here and the script says so twice: Team is keyed
`leadership-journey`, Centers of Excellence is keyed `team`, Events is keyed
`achievements`, Video Resumes is keyed `testimonials`.

**A walk of the deck has to press until the slide actually turns.** `advance`
gives the slide's own steps first refusal, so a block with beats of its own eats
the press — AI Ready Engineer's course deck takes six before the deck moves. A
harness that presses once per slide and gives up when the hash does not change
reports the deck ending four slides early, which is a bug in the harness and not
in the deck; press the dock's Next tab instead, or keep pressing. Measured
either way: 16 slides, in the order above, IT Development last, and the
seventeenth press comes back round to Executive Summary.

**And a check's own regex can invent the bug it reports.** The pane check read
each row's `title` through `.replace(/\s+/g, ' ')` written inside a *template
literal*, where `\s` is not an escape sequence and collapses to a bare `s` — so
the expression the page actually ran was `.replace(/s+/g, ' ')`, which deleted
every lowercase "s" from every label it read. It reported the order as a
mismatch and printed "Organization Snap hot · Training · Center  of Excellence"
as the evidence, which reads exactly like the letter-spacing artefact this brief
already warns about, and sent a second investigation after a bug that was in the
harness. A `title` holds no runs of whitespace and never needed normalising.
Inside a template literal every backslash meant for the page has to be doubled;
better still, do not put a regex there at all.

## The review of 2026-09-17

Sixteen numbered changes arrived from the reviewer with a standing instruction:
make exactly these and nothing else. Fourteen were made, verified in headless
Chrome and are recorded here; two could not be located and were left, and are
recorded here too so nobody hunts for them twice. The content side is
`tools/apply-review-2026-09-17.cjs`, one PATCH per row, backed up first; the
title cards went through `publish-section-intros.cjs --clear` and the order
through `order-torii-rows.cjs`. The server had to be restarted for the two
schema fields below before the data would take.

**Rows: About first, Organization Snapshot fifteenth, Placements after.** The
review named fifteen rows in order and did not name Placements; nothing may be
removed, so Placements follows the fifteen. Measured: the pane reads About · CEO
Profile · Team · Trainings · Centers of Excellence · Certifications · AI Ready
Engineer · Torii Connect · NT Square · Project Week · Project Street · Beyond ·
Events · IT Development · Organization Snapshot · Placements, and the arrow key
walks all sixteen and comes back round. "Executive Summary" is retitled "About"
on Torii; NGI's row keeps its name.

**The title cards are off, on both decks.** `intro` is empty on all 37
sections. The late-mount machinery in `SlideView` is still there and inert: with
no card there is nothing to hold for, and the content is built at once. Measured
at 0.5s after arrival: no card, content up.

**AI Ready Engineer** lost the frames "What the campus gains" and "Step In.
Stand Out." (five frames to three, plus the cover the component draws) and its
"What a student walks away with" frame gained a fifth card, **Claude
Certification**, carrying the Claude Certified Architect badge. That needed a
field: a course-deck card may now carry `logo`, a path under `/uploads`, and
`.cd-card__mark.has-art` shows it in the disc instead of the line icon. The
badge is the user's own `Downloads/claude badge.png`, filed as
`uploads/Claude/claude-certified-architect.png`; `claude certification.png` in
the same folder is a poster, not a mark.

**CEO Profile** gained one line under the existing paragraph, on its own line
via the `\n` the body's `inlineRich` already honours: "12+ years of experience
in IBM and Wipro. 10+ years of entrepreneurship experience." Nothing above it
changed.

**Team** opens on Sudhir, Bhargava, Harshavardhini, Naveen, Abraham; the other
nineteen follow in their old order. The review spelt two of them Sudheer and
Bhargav; the stored names are the filenames the portraits arrived under and were
not changed, since renaming was not asked. **The ten Claude Architect Certified
Trainers** the review says must be present are `Downloads/claude trainers
images/trainers/`: akhilesh, azar (Azarunnisa), bhargav (Bhargava), bobby,
harshavardhini, manikanta, naveen, peter, prashat (one of the two Prasanths),
sudhir — every one already among the 24 members, none duplicated. Nothing was
changed for that item and nothing needed to be; no trainer carries a label
saying so, because none was asked for.

**Centers of Excellence** opens Snowflake, Claude, AWS Academy, Oracle Academy,
Red Hat, GitHub, Cisco Networking Academy, o9, then the other twelve as they
were. The **Photos & videos option is gone** from this section only: the card's
foot no longer says "Photos & videos" (or a count), and an opened centre shows
the mark, the name and its line above the rule and nothing below — `mediaTile`
and the player parameters stay in the file for the day it is wanted back. That
leaves an opened centre mostly empty, which is what was asked for and is noted
here rather than filled.

**Project Street's film begins at 0:13**, and the join is invisible. A
thread-board may carry `videoStart`; the component opens the file at that point
(`#t=13` on the src, a `loadedmetadata` seek behind it because a fragment is
advisory), takes `loop` off since it always returns to zero and repeats from the
offset on `ended` instead, and holds the element at opacity 0 until it is at the
offset and playing, then eases it in over the film's own dark ground. Measured:
at t+300ms the film is at 13.08s and half-way through its fade, at t+700ms at
13.48s and fully up; no frame before 13 was ever painted.

**Beyond** now opens on the group photograph the review supplied. That file was
already in the section — it is `Beyond/beyond-boundaries/01.jpg`, 2048x1151, the
first shot of the "Beyond Boundaries" group — so "add it" meant making it the
card the fan opens on: the Beyond Boundaries group moved to the front and the
filters read All · Beyond Boundaries · Shine Mode · Code Fall. Measured at 1.6s:
the front card is 01.jpg; the fan then turns one card at a time as it always
did.

**Certifications** takes the same photograph as its register backdrop, in place
of `certifications/register-crowd.jpg`, through the existing `.cs-reg__back`
treatment untouched (38% opacity, half saturation, the Ken Burns drift, the
scrim). The 3,120 and the four year figures stay legible over it; the poster's
own "BEYOND BOUNDARIES" lettering reads faintly through the scrim behind the
count, which is the photograph as supplied.

**Organization Snapshot loads every tile with the slide again.** The staged
load that stood for a few hours — sixteen tiles a column eager, the rest
trickled in — was measured smooth and was wrong for the room: the plane is
centred, so what is on screen on arrival is the *middle* of each track, not its
head, and the tiles in view were the ones still waiting their turn. That is the
lag the review saw. Every tile carries a `src` from construction now; the other
gains (flat tiles, two copies, FitSlide's debounce) stand. Measured at 1s: 766
of 766 decoded, 32 of 32 on screen.

**Two items could not be located and were left as they were.** Item 4, remove
"(Done)" from every Centers of Excellence card: the string is in neither the
stored data, the hydrated API response, the component, the stylesheet nor the
rendered slide (orbit, cards, opened centre all read), so there is nothing to
remove; the only "Done" in the deck is "Certifications Done", a label on the
Certifications grid. Item 12, add NGI and NCET "in the comments": nothing in
either deck is a comments area, and the only NCET mentions in Torii's copy are
About's "Technical partner to NCET", Beyond's lead and IT Development's TAG
descriptions. Both need the reviewer to point at the screen.

**Only Torii shows, and Placements is off** (2026-09-17, after the review:
"I just want Torii ones"). Two switches in `context/appStore.js`, both code,
both reversible by deleting a line:

  - `HIDDEN_ORGS` lists `technical-hub`. `loadOrgs` drops a listed id as the
    organizations arrive, so the pane's tab strip, the organizations page and
    the router never see it: the strip draws Torii alone, and a direct URL to an
    NGI section bounces to `#/orgs`. The organization and all seventeen of its
    sections stay in the store, whole, and every NGI tool still works against
    the API. This is the same idea as `HIDDEN_ROWS`, one level up, and it is
    deliberately not a delete — NGI was the deck everything was built on.
  - `placements` joined Torii's `HIDDEN_ROWS`. Fifteen rows show; the deck bar
    reads "/ 15"; the arrow key walks all fifteen and comes back round.

**The Certifications photograph is framed on the students** (same day: "move it
up, I can't see the students"). The backdrop box shows 43% of the picture's
height, and at the shared `object-position: center 30%` that band fell on the
poster's lettering. `[data-org='torii'] .cs-reg__back img` sets 72%, which shows
source rows 517–950 of 1151 — every row of faces (about 560–800) inside it, the
title out of frame. Torii only; NGI's backdrop is a different photograph framed
for 30% and is untouched.

**The second pass of the review** (`tools/apply-review-2026-09-17b.cjs`, same
discipline: one PATCH per row, backed up first, and the server restarted for the
two schema fields it needs).

**Sign out is no longer beside Present.** It sat in the top bar's action row,
immediately right of Present, on the reasoning that a presenter's hand is
already there when they have finished — which is precisely why it was the
easiest control in the deck to hit by mistake while reaching for Present, and
being signed out in front of a room is not a recoverable slip. It is gone from
that row. The control in the navigation pane's head stays, and that head is
drawn whether the pane is open or collapsed to its rail, so nothing is stranded.
Measured: the top bar now holds Previous tab, Next tab, Present and nothing
else; the remaining control is 1,262px from Present. Both were already hidden
while presenting, so this is about the editing view, which is where the deck is
driven from between runs.

**The register drops a badge that is a photograph of a badge.** Four of Torii's
fifteen were cropped from cohort cards and carry what was behind them — a brick
wall, a dark plate, a green sheet, a brown bar — and on the register's clean
sheet they read as stickers. They are not a hand-picked list: every badge in the
block was measured for whether its four corners are opaque, and exactly those
four are (0% transparent), while all eleven others are transparent artwork. A
credential now carries `onRegister`, and `badgeArt` takes an `ignoreBadge`
argument that only the register's pin passes — so the arcs draw the vendor's
two-letter mark for those four, and **Skills Unlocked draws every badge**, which
is what was asked. Measured after: 42 pins, 26 artwork, 16 in type, no
photographic file left on the arcs; the Skills grid shows all fifteen
credentials with all four photographs among them and nothing broken.

**The CEO's two experience lines are figures now, not prose.** They were
appended to the body paragraph in the first pass and read as more of the same
sentence. `leader-hero` takes `highlights` — up to three `{ value, label }` —
drawn under the social row: a hairline above, an accent rule beside each, the
figure in the display face in `--accent-ink` at 25px and its line in the body's
grey. The words are the reviewer's own, split into a figure and its description.
Measured: two marks, 40px below the social row, and the numbers are out of the
body.

**The brand mark on that slide is the real logo now** (2026-09-17). The supplied
page drew the gate with CSS borders — `.ps-root .brand i`, a 22px box with a 3px
orange border and a dark bar — which is a fair likeness and is not the mark: the
real one carries an orange starburst above the bar. `project-showcase` takes a
`logo` path under `/uploads`, unset falling back to the drawn gate, and Torii's
block points at `snapshot/torii-logo.png`, the same 420px alpha crop the drift
wall and the Centres of Excellence hub already use. It is drawn in a **28px**
box, not 22: the file's ink runs 54–366 across and 45–374 down of its 420px
square, so it is 78.6% of the height, and at 22px the gate would have stood
about three-quarters of the size it replaced. Measured: 28x28 canvas px at
canvas 96,64, the position the drawn one held.

**IT Development is the five products asked for, plus three named ones.** Portal
only — MYNA, Torii Minds & JPath, OwlCoder, AI Engineer LMS, TAG — with the two
admin consoles dropped, and **Loop**, **AI Anchor** and **Hibi** added by name
with nothing else, because nothing else was supplied. Each shows the design's
initial disc (as every file did before the logos arrived) and the monitor's own
"Demo is being prepared" card. The reviewer said "add two more" and then named
three; all three are in, because a name that was said is a name that was wanted
and removing one is a line in the tool, while a missing one has to be asked for
again. Two notes for when the logos land: `LOGOS` in
`publish-it-development.cjs` is where a logo path goes, and a project's
description, features and stack are still empty — **the detail sheet now hides a
heading with nothing under it**, which it did not before, because "Key features"
and "Built with" over empty space is what a project added by name alone looked
like.

## Every tab announces itself

**A title card on every row, in each deck's own colours** (2026-09-17, on
request). The mechanism already existed and four of NGI's pages used it: a
section carrying a non-empty `intro` gets `slide--intro` in `SlideView`, which
lays the string full-screen over the slide, revealed letter by letter, and
publishes `--intro-hold: 3s` that every entrance animation on that slide adds to
its own delay, so the page behind arrives only once the card has gone.
`tools/publish-section-intros.cjs` now sets `intro` on all 37 sections in both
decks, and `--clear` takes them off again.

**The card says the row's own title**, not a second name written into the tool.
The pane, the dock's Next tab button and the card all say one thing, and
renaming a row renames its card with nothing else to remember.

**White, with the deck's colour as the type** (second cut the same day, on
request: "no background colour, white background and colour for the text").
The first cut set each card on the deck's own dark colour with light type; what
was wanted was the reverse. The colours come off `data-org`, which `applyTheme`
already stamps on the root, so neither the slide nor the section needs a field:

| deck | ground | type | measured |
| --- | --- | --- | --- |
| NGI and NCET | white | its green, `--nav-accent-ink` | 5.1:1 |
| Torii | white | its orange `#F05D29` | 3.3:1 |

Torii's 3.3:1 is under the 4.5:1 body-text floor and above the 3:1 large-text
one; this type is 160px, revealed letter by letter, on screen for three seconds.
Torii's orange is the value measured off the gate in the brand film, not the
older `#E95A22` in the palette table.

**The page is not built until the card is most of the way through.** The
request was "after the text, I want the entrance animation": with every tab
carrying a card, the arrivals were playing out *behind* it and were over when it
lifted. `--intro-hold` was the first answer to that and it only ever half
worked, because a CSS delay is honoured only by the entrances written to read
it — a JS arrival (an IntersectionObserver reveal, a rAF ease, a letter reveal
with `trigger: true`) fires the moment its element exists, and under an opaque
card that is to nobody. So `SlideView` now mounts the canvas late: at 66% of the
card's run, read off the card's own computed `animation-duration` so
reduced-motion's shorter card mounts proportionally earlier. The card holds
opaque to 76%, so the entrances begin a beat before the fade and are arriving as
it lifts. `--intro-hold` is 0 now and stays as a variable so the existing
`calc(var(--intro-hold, 0s) + …)` staggers keep working. Three things this
needed:

  - **The slide has to hold its own height while it is empty**, or the card,
    which is `inset: 0` of the slide, is a strip a few pixels tall. `is-holding`
    gives it `min-height: var(--slide-h, 860px)` until the content lands.
  - **`FitSlide` has to fit again when the content lands.** What it measured at
    mount was a card over nothing. `SlideView` dispatches `slide-content` on the
    slide and `FitSlide` runs its whole opening pass again on it — hooks the new
    images, fits, settles. Measured: `--slide-h` 900px before and after.
  - **The mount is guarded on the slide still being in the document.** The deck
    rebuilds on every navigation; a slide left before its card finished must not
    build its blocks — and register their steppers — into the slide that
    replaced it.

Measured on Project Week: at 1.0s no content built; at 2.1s nine collage cards
at opacity 0; at 2.5s, card at 0.17, cards at 0 to 0.87; at 2.9s all arriving;
settled by 4.6s. On Organization Snapshot, which now builds its 5,411 nodes
under the card, the card runs at 6.9ms a frame with one 431ms spike at the
build — on a static, opaque card, so nobody sees it — against 14.2ms before.
The full Torii deck still walks end to end on the arrow key.

## Sixty frames a second, measured

**The deck was asked to feel like film** (2026-09-17). Measured before anything
was changed, at 1600x900 in headless Chrome whose own frame is 6.9ms: scrolling
was already perfect on every slide that scrolls, and so was every slide's idle
frame time, except two. Organization Snapshot ran at **41.6ms a frame** (24fps)
with six long tasks, the worst 276ms, took 449ms to arrive and then ran its first
second at 152.8ms a frame. Certifications ran at 13.9ms with 25 frames over 20ms.
Everything else was already at the display's own limit.

**Ablate before optimising.** Each suspected cost on the drift wall was removed
on its own, on a fresh load, and the slide re-measured:

| what was removed | idle frame time |
| --- | --- |
| nothing, as it was | 48.7ms |
| `saturate(0.92)` from all 1,149 images | 48.5ms |
| the 0.42s transitions on tile, image and scrim | 48.6ms |
| the hover `box-shadow` | 48.7ms |
| `transform-style: preserve-3d` from the tiles | **20.9ms** |
| one of the three copies, 1,149 tiles to 767 | **27.7ms** |
| the last two together | **13.9ms** |

Three of the five obvious suspects cost nothing measurable and all three are
still there. The two that mattered are both fixed:

  - **`.dw-tile` is flat now.** Nothing inside a tile was ever at a different
    depth from the tile itself; the only Z was the hover lift. `DriftWall.js`
    converts the block's `lift`, a distance in px toward the viewer, into the
    scale that distance produces at the wall's own perspective and publishes it
    as `--dw-lift-scale`, so the field keeps its meaning and the tile keeps its
    look. `.dw-wall`, `.dw-plane`, `.dw-col` and `.dw-track` keep their 3D, so
    the columns still stand in space and still turn with the pointer.
  - **One spare copy, not two.** A column shows no seam as long as its track is
    one visible column taller than the run it wraps on, which is
    `ceil(visible / copyHeight) + 1` copies. The old `+ 2` with a floor of three
    was a whole copy more than the wrap can need: 383 images and about 2,700
    nodes on this slide.

**`loading: 'lazy'` does nothing inside a 3D wall, and only a measurement showed
it.** All 767 images decoded within a second of the slide mounting while 35 were
ever on screen: the wall sits in a `perspective` container that is rotated and
translated, and the browser resolves every tile in it as in-viewport. The near
sixteen tiles of each column now carry a `src` and the rest carry the URL on the
element, promoted four every 120ms. A trickle, not a burst, because the wall has
minutes before it needs any of them: a column drifts a few dozen pixels a second
over a track around 20,000px long. The `load` listener has to be attached at
promotion, not before, because **an `<img>` with no `src` reports
`complete === true`**, so the earlier pass skipped every one of them and nothing
would have re-measured the columns as they landed.

**`FitSlide` refit once per image, and that is what made changing tab stack.**
`schedule()` collapses everything asked for within one frame into a single fit,
which is right for a resize and wrong for images: they land across hundreds of
*different* frames, so a slide with a lot of them refits on nearly every frame
for as long as they stream, and a fit clears the height and reads `scrollHeight`
back, a forced synchronous layout of the whole slide. Image arrivals now go
through `scheduleQuiet`, a 120ms trailing debounce. This was never a drift-wall
problem: it fixed Certifications outright, 13.9ms to 6.9, without that slide
being touched.

**`letterReveal` never released its layers.** Every glyph carried
`will-change: opacity, transform, filter` from construction, and `filter`
promotes each one to a compositor layer for as long as the declaration stands.
That was a headline per slide when a few sections had a card; since every tab got
one it is a screenful on every navigation. The hint is now put back before each
reveal and dropped once the last letter has landed.

Where it ended up, at 1600x900. The harness's own frame is 6.9ms, so 6.9 means
the display is the limit; 16.7ms is 60fps.

| | before | after |
| --- | --- | --- |
| Organization Snapshot, idle | 41.6ms, 6 long tasks | **13.9ms**, none |
| Organization Snapshot, through its title card | 152.8ms over the first second | **14.2ms** |
| Certifications, idle | 13.9ms, 25 frames over 20ms | **6.9ms**, none |
| the other seven slides measured, idle | 6.9ms | 6.9ms |
| scrolling, all five scrolling slides | 6.9ms, 0 frames over 16.7ms | unchanged |
| a title card on any other slide | n/a | 6.9ms, 0% over 16.7ms |
| changing tab, every slide but one | 7 to 110ms to appear | 7 to 93ms |
| changing tab to Organization Snapshot | 449ms | about 490ms, then 20.8ms for one second |

What is left: that one slide builds 5,411 nodes, so it takes about half a second
to appear and runs its first second at roughly 48fps, all of it underneath its
own three-second title card. Everything else in both decks, idle, scrolling and
changing tab, is at or above 60fps. Fixing the last of it means building the wall
incrementally, which is a real change to a section that currently works.

Two things the survey flagged that the measurements did not support, recorded so
they are not chased again: the wheel handlers that read then write `scrollTop`
(`PlacementWall`, `VideoResumes`) cost nothing detectable, since every scrolling
slide measures 0 frames over 16.7ms; and `utils/dock.js`'s read/write loop now
runs on one slide only, because the presenter bar stopped using it when the rail
went.

## Every picture is warmed before its tab is opened

**A tab's photographs used to arrive after the tab did** (2026-09-18, on
request: "every photo need to be loaded before even we are entering to the
tab"). Nothing was slow — every slide but one already measured at the display's
own limit — but Events fetched its 94 photographs when Events was first opened,
and a picture landing after the slide it belongs to reads as a page still
loading. On a three-metre screen that is the whole impression.

`GET /api/orgs/:id/media-manifest` hands the client every image each section
will ask for, and `utils/preload.js` walks that list in the background while the
first slide is on screen. Measured: **806 images, 113.4MB, warmed in about four
seconds** from localhost, after which Events, Centres of Excellence, the drift
wall, Project Week and NT Square each open with **0 network fetches** and every
image on the slide already decoded.

**The manifest is computed on the server because the browser cannot.** A tab's
pictures are only known once that tab is built, and building one is the
expensive thing being got ahead of. The server has the blocks *and* the
filesystem, which is what makes a guess checkable — and it has to be checked,
because a stored path is not always a path from the uploads root: a wall stores
photographs relative to its block's `base`, a centre of excellence stores
`snowflake.png` and the component prefixes `coe/`, and `placement-wall` falls
back to `Placements` in the component when no base is stored. Each candidate is
tried against the disk and the first that exists wins; a reference that resolves
nowhere is dropped, because a preloader requesting files that do not exist turns
a silent non-problem into a screenful of 404s. Encoding each component's habits
instead would rot the moment one changed.

**Films are left out on purpose.** They are 57MB of the deck's 171 and they
stream — the browser fetches the opening seconds and seeks for the rest, so
downloading them whole in advance costs minutes of bandwidth to save nothing.
Images are what flash in.

**Four things keep the warming out of the way**, and together they cost nothing
measurable: the open tab is warmed first and then the deck in order, so the
work never competes with the slide the room is looking at; `fetchPriority:
'low'` puts every one behind whatever the current slide wants; six at a time
with the next batch on an idle callback, because the `load` handlers are on the
main thread even though the fetch and decode are not; and a failed image
resolves exactly like a loaded one, since a picture that will fail will fail
again, visibly, when its slide draws it. Measured while the warm-up was in
flight: 6.9ms a frame, 0 frames over 16.7ms. The JS heap after holding all 806
is 6MB — the browser keeps the encoded bytes and decodes on demand, which is
the whole point of holding the `Image` rather than decoding it.

**The drift wall was drawing 720 tiles nobody could see.** It is the one slide
that was not already at 60fps, and after the warming it measured 17.1ms a frame
with 53 of 85 frames over budget. Ablated one suspect at a time on a fresh load,
the way the earlier pass was:

| what was changed | idle frame time |
| --- | --- |
| nothing, as it was | 14.5ms |
| the images hidden | 13.9ms |
| the drift stopped | 14.4ms |
| `saturate` off | 14.4ms |
| radius and shadow off | 15.7ms |
| **half the tiles removed** | **9.9ms** |
| **`content-visibility: auto` on the tile** | **8.6ms** |

Only the tile count mattered, and skipping the off-screen ones beat deleting
half the wall. 766 tiles exist and about 47 are on screen at any moment.

**It cannot be declared in the stylesheet, and that is the whole difficulty.**
A tile is as tall as its own photograph (`height: auto`), and the loop's length
is `track.scrollHeight / copies` — so a tile whose layout was being skipped
would report its `contain-intrinsic-size` instead of its real height, every
column would measure short, and the wrap would show a band of ground once a lap.
`DriftWall.cull` therefore pins every tile's measured height and its intrinsic
size first, then adds `is-culled` to the wall; after that the two can never
disagree. It runs once, refuses to run until every tile has a real height, and
is attempted from 700ms rather than at the end — the pictures are warmed before
the deck is opened now, so the heights are usually there within a second, and
waiting five seconds left the slide at 16ms a frame for exactly as long as
anybody was likely to be looking at it.

Measured after, at 1600x900, where the harness's own frame is 6.9ms:

| slide | before | after |
| --- | --- | --- |
| Organization Snapshot | 17.1ms, 53/85 frames over 16.7ms | **9.7ms, 0 over** |
| Events, CoE, Project Street, NT Square, IT Development | 6.9ms | 6.9ms |
| Certifications, settled | 7.7ms | 7.5ms, 0 over |
| while the 806 images warm | n/a | 6.9ms, 0 over |

Checked for the failure this invites: 49 tiles on screen, **0 unpainted**, and
the wall photographs to a full frame with no gaps. Certifications spikes for a
moment on arrival and is at 7.5ms once its entrance has run — a settled
measurement is the only honest one on a slide with an entrance.

## Presenting: the forward gesture, and the dock

**Forward walks the tab, then opens the next one** (2026-09-17). `advance` in
`PresentPage.js` offers the press to whatever the open slide holds of its own —
a course deck's courses, a timeline's years, the panels of a leader's story —
and turns the tab only once that is spent. So on AI Ready Engineer the first
five presses walk the six courses and the sixth opens Centers of Excellence; on
a slide with nothing of its own, one press is one tab. Backwards is the mirror:
from the front of a slide, back opens the previous tab.

`turn` is the other movement and it changes tab outright, from wherever inside a
slide you are. The dock's two buttons call it, and so do Page Down and Page Up,
because a presenter's clicker sends those. It is the only way to skip the rest
of a run of sub-tabs.

| | what it does | what drives it |
| --- | --- | --- |
| `advance(delta)` | the slide's own steps, then the next tab | ← → and Space |
| `turn(delta)` | straight to the previous or next tab | the dock's two buttons, Page Down, Page Up, the admin top bar |

**A cut in between made the arrows stop at the end of a slide**, so that only the
dock could change tab. It was wrong in the room and was reverted the same day:
it turned the last sub-tab into a wall, and a presenter had to move a hand to the
dock to get past every slide with any depth. Keep the spill. The dock is for
skipping, not for the ordinary press.

A slide's sub-steps come from two places and only one was ever in this file's
hands. Six blocks register with `utils/slideSteps.js` — course deck, gallery
wall, leadership panels, leadership road, milestone timeline, paper tabs — and
those are what `advance` offers the press to before it turns. Everything else
that takes the arrows (the training shelf, the team ribbon, the card fan, the
event wheel, the alliance accordion, the project showcase) binds them on its own
root and calls `stopPropagation`, so the press never reaches `PresentPage` at
all and those slides are turned by the dock or by Page Down.

**The dock holds two buttons and nothing else** (2026-09-17, on request). It was
a pair of named neighbours with a rail of sixteen section icons between them,
each with a hover card of its subsections; the rail, the cards and
`SideNav.sectionMenu` that fed them are gone. What is left is **Previous tab**
and **Next tab**, each naming the tab it lands on, the position, and Exit. Three
notes:

  - **Exit stays, though only two buttons were asked for.** In fullscreen the
    top bar is hidden and Escape is the only other way out; a presenter whose
    hand is on a mouse would have none. It is the small ghost button at the end,
    not one of the pair.
  - **The names are 15.5px now, up from 12.5.** They were sized to leave room
    for the rail. With the rail gone the dock is about 480px, and the point of a
    dock a presenter glances at is that the glance works from the desk.
  - **The dock is centred now, which the wide bar could not be.** `.deck-bar`
    shifts left by half `--player-reserve` so that a 1180px bar and the film
    player's controls in the bottom-right corner did not sit on each other. At
    480px that shift is 123px of visible offset bought against a collision that
    cannot happen, and it read as a dock somebody had nudged. `.deck-bar--pair`
    takes `left: 50%` back and caps its width at `100vw - 2×reserve - 48px`, so
    half the bar plus the whole reserve clears the corner at any window size.
    Measured at 1600, 1280 and 1024: dead centre, nothing overlapping.

Measured on both decks with the right arrow alone and nothing else touched:
every tab is reached, in the stored order, and the deck comes back round to the
first — 16 tabs on each, one press apiece except where a slide has depth (Torii's
AI Ready Engineer takes 6, NGI's Executive Summary 3 for its paper tabs, NGI's
own AI Ready Engineer 6). The dock's Next tab pressed from sub-tab 3 of 6 goes
straight to Centers of Excellence, and Previous tab from there comes back.

## Torii Connect opens itself

**The folder empties itself after a beat** (2026-09-18, on request: "it should
open itself automatically... till we go to the next step it should stay like
that"). 2.4 seconds from mount, which clears the slide's own entrance of about
0.7s and still leaves the folder on screen long enough to be read as a folder —
which is the whole of that slide's first impression and the reason the deal is
worth watching.

Four things it does not do, each of them a way this could have gone wrong in
front of a room:

  - **It never closes.** Once open it stays open until the tab is left. Back and
    Escape still work, and nothing puts the photographs away on a timer while
    somebody is talking about them.
  - **It does not take focus.** `open()` moves focus to Back when a presenter
    presses the button, because that is the answer to a press; opening on its
    own, there has been no press, and pulling the focus ring onto a control
    nobody asked for is the kind of thing a room notices.
  - **It yields to a hand.** Any pointer or key press on the slide before the
    timer runs cancels it. A presenter who has already opened the folder, or
    deliberately left it shut to talk about it, is not overruled — the one thing
    worse than a folder that will not open is one that opens over somebody's
    hand.
  - **It cannot open the wrong slide.** The deck rebuilds its DOM on every
    navigation, so the timer checks `root.isConnected` before acting. Without
    that, a tab left at 2.3 seconds would open the folder in whatever replaced
    it.

Measured: closed at 1.2s and 2.0s, open by 2.7s, and still open at 3.6s, 6s,
12s and 18s; focus never moves; and a press at 0.9s leaves it closed at 4.1s.

## Beyond walks its own chapters

**No head, and it plays itself** (2026-09-18, on request: "remove this in the
top left corner… the title highlighted, then the photos scroll, then the next
title"). The slide is the photographs and the name of the set being shown.

**The head in the corner was the SLIDE's, not the block's.** `photo-ring` was
missing from the `hasHero` list in `SlideView.js`, so the slide drew its own
section head — the eyebrow, "Beyond" and the accent rule — above a block that
already carried one of its own. Two heads, and the one being pointed at was the
outer. It is on the list now, and the block's own `pr-head` is built but left
unappended, so putting it back is one line.

**The fan walks the whole section, not one set.** Every photograph of the open
chapter is brought to the front in turn; when the last has been seen the next
title takes over and starts on its first, and it runs until the tab is left.
`index` wraps, so on its own it can never say "that was the last one" — a set of
three would turn for ever. A count of what has been *seen* since the set opened
is the only honest end, reset wherever a set begins, which is `buildCards`.

"All" stays on the bar for a presenter to press and the walk carries on from it,
but it is not a chapter: stepping into it on every lap would show all ten
photographs twice. The slide opens on the first chapter rather than on "All",
because the walk is meant to start with a title highlighted.

**A set of one still has to hand on.** `start` used to refuse when
`slots.length < 2`, which was right when the fan only turned within a set and
wrong the moment it had somewhere to go — a single-photograph chapter would have
stranded the walk for good.

Measured, left alone, reading the highlighted tab and which card is at the front:

| | |
| --- | --- |
| opens on | Snowflake 1/3 |
| Snowflake 1→3, then Shine Mode 1→4, then Code Fall 1→3, then round again | a card every ~3.4s, a 3.4s beat on the last of a set |
| pointer anywhere on the slide, 8s | no movement |
| pointer away | carries on from where it was held |
| frame time | 7.0ms, 0 frames over 16.7ms, 0 stale roots after leaving |

**The photographs are 71% wider.** 520x293 nominal to 890x500 — the card, the
ring, the slot and `STEP_X` all move together, or the fan reads as one picture
with edges behind it rather than a group standing around the front one. Two
things had to be fixed before the room was there to use:

  - **`.pr-root` was missing `flex: 0 0 auto`.** `.canvas-block > *` sets
    `flex: 1`, whose `flex-basis: 0%` beats `height` on the main axis — so the
    moment this block went full-bleed the root collapsed to its content and the
    fan sat at the top of the slide with a band of white under it. `.fd-root`,
    `.tb-root` and `.ev-root` each carry a note about the same trap.
  - **Its height was a bare `860px`**, which is the other documented trap: a
    slide presenting is the screen's shape, not 16:9. It is
    `var(--slide-h, 860px)` now, so the collapsed view and a 16:10 display both
    get the rows they actually have.

**"Beyond Boundaries" is "Snowflake"** (`tools/rename-beyond-group.cjs`). The
group's `key` and its photographs' `src` paths are deliberately untouched — the
key is identity only and the paths are the folder the files sit in, so renaming
either would mean moving files to change a label, and a wrong guess moving media
is unrecoverable where a stale folder name is only a name. The shots' own
`label` goes with the title, because it is drawn under the card: a set called
Snowflake whose every card said "Beyond Boundaries" would be the rename half
done.

## Events plays itself

**The wheel walks an event's photographs, then turns to the next event**
(2026-09-18, on request). One photograph every 1.9 seconds; the last one of an
event is held 2.8, and then the wheel turns — a longer beat, so the turn reads
as the end of a chapter rather than as one more step. The pointer anywhere over
the slide stops it, and whatever the presenter chose is what stays on screen.

Measured, left alone, reading the event name and the `n / N` counter off the
slide rather than any internal state:

| | |
| --- | --- |
| within an event | 1/7 → 7/7, a step every ~1.87s |
| AWS Summit 7/7 → ServiceNow 1/6 | at 11.2s, a 2.75s beat |
| ServiceNow 6/6 → Achievers Day 1/16 | at 23.6s, a 2.86s beat |
| pointer parked on the slide for 9s | no movement at all |
| a photograph chosen, then the pointer leaves | their choice still up 1.2s later, and it carries on from there |
| frame time with it running | 6.9ms, 0 frames over 16.7ms |

**One branch walks and the other moves on, and nothing remembers which.** `step`
opens the next event, which rebuilds the album at its first photograph — so the
tick is "if there is another photograph, take it; otherwise turn the wheel", and
there is no second notion of where an event ends to keep in step with the first.

**Every way of moving this slide already goes through `step`, `stepPhoto` or
`turnTo`**, so marking those three is the whole of "the presenter did
something" — the pills, the wheel, a tile, the deck's arrow keys, and anything
added later, with no list to maintain. `driving` tells the autoplay's own moves
from a hand's; without it the chain would push its own schedule back on every
tick and never advance. And because the tick reads `current` and `photoIndex`
live, resuming needs no state of its own: it simply carries on from whatever is
on screen.

**Not `focusin`/`focusout` for the pause, which is a trap here.** `pointerdown`
focuses the root, so after any click the root holds focus and `focusout` would
not fire until focus left the slide entirely — the autoplay would stop for good
on the first press. Pointer enter and leave only; the keyboard is covered by the
`userMoved` marking, since the deck's arrow keys reach this slide through
`step`.

**`isConnected` must be checked when the timer FIRES, never when it is set**,
and that one cost a full measurement to find. The opening schedule is made while
the component is still being built — before the caller has appended it — so
testing `root.isConnected` at schedule time dropped the first chain on the floor
and the slide sat on photograph 1 for as long as nobody touched it. It only
appeared to work in testing because the pointer leaving rescheduled it once the
slide *was* mounted, which hid the bug behind the very interaction meant to
exercise it. Checked at fire time it still does its job: measured after
navigating away, 0 stale wheels in the DOM and the next tab back at 6.9ms.

## The team ribbon drifts on its own

**It moves when nobody is touching it and stops when the pointer is over it**
(2026-09-18, on request: "soft auto scroll, not hard one, it should be
premium"). One card every 3.4 seconds, which is slow enough to read a name by
and not so slow that it reads as a fault.

**The drift is added to the target, not to the offset.** The row already eases
`offset` toward `target` every frame, so pushing the target along at a velocity
means the movement inherits that easing instead of needing its own — no second
opinion about how this row moves, and the constant lag between the two is what
keeps it looking poured rather than stepped.

**The two time constants are deliberately different, and that is the whole of
"premium".** The drift is a velocity eased toward its aim rather than switched
on and off, but stopping has to answer the hand and starting has to not startle.
At a symmetrical 0.85s the row was still moving at 13px/s a second and a half
after the pointer arrived, which does not read as "it stopped when I hovered
it" — it reads as a row that ignores you. Stopping is 0.32s and starting is
1.1s.

| | px/s |
| --- | --- |
| drifting | 69 |
| 0.0–0.3s after the pointer arrives | 56, gliding down |
| 0.6–1.5s after it arrives | **5.4**, at rest |
| 0.0–0.5s after it leaves | 19.5, easing away |
| 1.6–2.5s after it leaves | 63.7, full speed |
| frame time while drifting | 7.0ms, 0 frames over 16.7ms |

Four things it has to respect, three of which are about not arguing with the
presenter:

  - **The hover is the whole row, not a card.** The gap between two cards is
    still the row, and a drift that restarted between faces would be worse than
    one that never stopped. `focusin`/`focusout` do the same for a presenter on
    the keyboard, who has no pointer to park.
  - **A gesture buys stillness.** A wheel, a drag, a click on a face or an arrow
    press sets `autoAfter` a second ahead, and the snap onto a card sets it
    again as it lands. Without that the drift starts pulling the moment a
    gesture ends, and a row that argues with the hand is worse than one that
    does not move.
  - **It does not fight the arrival.** `warm` is true while the ribbon is
    easing in from four cards out, and the drift is held at nothing until it is
    over.
  - **`prefers-reduced-motion` turns it off entirely**, like everything else
    here.

**And the loop needed a disconnect guard it had never needed before.** The row
used to come to rest and stop asking for frames; drifting, it asks for ever. The
deck rebuilds its DOM on every navigation, so without `if (!root.isConnected)
return` the loop would outlive the slide it drives — once per visit — and go on
costing frames on every other tab. Any component given a permanent animation
needs this; the drift wall has had it from the start for the same reason.

## Collapsed, the editing view is the presenting view

**The pane on its rail means full screen** (2026-09-18, on request: "when I
collapse I have some space on the left and right side, I don't want it like
that... and above we have so much space"). Collapsing the pane is what a
presenter does to get the deck out of the way, and a slide still sitting in a
window with bars down both sides was the one thing that still said *editor*.

**Smaller type was not the fix; the top bar taking a row was.** The arithmetic,
measured at 1920x1000: the stage is 1842 wide once the rail has its 78, and
FitSlide fills only when a section's 860 nominal rows fit
`1600 x height / width`. With the bar in the flow the stage is 960 tall, which
allows 834 rows — twenty-six short, so it declined to fill and left 61px down
each side rather than lose the bottom of the slide. That is the documented rule
working correctly: **never clip content to fill.** Floating the bar gives the
stage the whole 1000, which allows 869, and every slide fills with nothing
cropped. Shrinking the bar from 64px to 39 was worth 24 rows and would never
have been enough on its own.

Three parts, all scoped to `:root[data-nav-rail='1']` so the working view and
presenting itself cannot be changed by accident:

  - **`wantsFill` counts the rail as presenting.** `fill: 'presenting'` now
    means the deck presenting *or* the pane collapsed. The MutationObserver
    watches `data-nav-rail` on `<html>` as well as the body's class, because the
    fill decision is an attribute and would otherwise be read once at mount and
    never again — the resize observer sees the frame change width but not why.
  - **The bar floats and carries no ground at rest.** The scrim is this deck's
    near-white, which is invisible over a white slide and a grey band across a
    black one — and the first slide of the deck is a black film. The controls
    carry their own backgrounds and stay readable either way; the scrim and full
    opacity come up on hover, when the breadcrumb is being read.
  - **The slide's own padding becomes the presenting 44/48/52**, not the
    editor's 48/52/56. Not cosmetic: every block's row count is measured at one
    exact canvas width, so a gutter 4px wider rewraps a line onto a row that
    does not exist. Matching it is also the point — collapsed, what is on screen
    is what the room will see, to the pixel.

Measured across all fifteen Torii tabs at 1920x1000:

| state | stage | slide | side bars | fills |
| --- | --- | --- | --- | --- |
| collapsed | 1842x1000 | 1842x1000 | **0 / 0** | yes, all 15 |
| pane open | 1620x939 | 1580x849 | 20 / 20 | no — unchanged |
| presenting | 1920x1000 | 1860x1000 | 30 / 30 | unchanged |

Presenting letterboxes on a 1920x**1000** window for the same arithmetic — 833
rows against 860 — and fills on a real 16:9 display, where it is 900. The
collapsed view fills on that window precisely because the rail makes the stage
narrower, which is the one case where losing 78px of width buys something.

## Four keys run the whole deck

**Left and right explore a tab; up and down change tab** (2026-09-18, on
request). That is the entire control surface, and a presenter learns it in one
sentence.

| key | what it does |
| --- | --- |
| → | the next thing *in* this tab — the next portrait, book, file, card — and the next tab once they are spent |
| ← | the previous one, and the previous tab from the first |
| ↓ | the next tab, from wherever inside a slide you are |
| ↑ | the previous tab |

Page Down and Page Up do what up and down do, because a presenter's clicker
sends those and not arrows. Space still goes forward.

**The spill was already right; the problem was that seven slides never let the
press reach it.** `advance` offers a press to whatever the slide holds of its
own and turns the tab only once that is spent — but only six blocks registered a
stepper, and the training shelf, the team ribbon, the event wheel, the project
showcase, the thread board, the alliance accordion and the event orbit each
bound the arrows on their own root and called `stopPropagation`. So those slides
could not be left with the forward key at all, and five of them had **up and
down doubled onto the same job**, which would have taken the new tab gesture
away on exactly the slides that most needed it. All seven register a stepper
now and none of them binds an arrow. `utils/slideSteps.js` is the only route in.

**A stepper returns whether it consumed the press**, and the honest way to know
is to measure rather than to keep a second opinion of where the end is: walk,
then compare the index, the page or the band position across the call. The
shelf, the story deck and the thread board all do that; the showcase and the
accordion stop at their bounds instead of wrapping, because a run that comes
back to where it started has no end for the deck to spill out of, which is
precisely why the forward key used to be trapped on IT Development.

**A row with no ends needs "spent" defined rather than detected.** The team
ribbon and the event wheel deliberately have none — one step back from the first
event is the last — so they count instead: the slide is entered at position 0,
forward is spent after one lap, and back from 0 leaves the tab exactly as it
does on a row with real ends. A presenter should not have to learn that some
rows go backwards for a lap and others do not. Two traps in that count, both
found by walking the deck: the wheel's `N` is the length of the *strip*, which
repeats the events until the arc is full, so a lap measured on it took twenty
presses to leave a ten-event wheel — it is `groups.length`; and the orbit's
up/down tilt had to go with the rest, since it is a flourish and the four keys
are the whole control surface now.

**Project Street reads on one gesture now.** Its page turn was on up and down —
film, then board — and the band on left and right. Forward now carries the whole
slide: onto the board, along the thread card by card, and out into the next tab
after the last one. Back at the very start of the band it returns to the film
rather than leaving, because the film is part of that slide.

Measured on Torii by dispatching real key events, nothing else touched:

| | |
| --- | --- |
| ↓ from About | walks all fifteen tabs, one press each, and comes back round |
| ↑ | one tab back |
| → on Team | 24 presses, one a portrait, then Trainings |
| → on Trainings | 7 presses, one a book, then Centres of Excellence |
| → on Events | 10 presses, one an event, then IT Development |
| → on IT Development | 9 presses, one a file, then Organization Snapshot |
| → on Project Street | 34 presses — the film, 32 cards — then Beyond |
| 5 × → then 5 × ← on Team | still on Team; the sixth ← goes to CEO Profile |

**Nine tabs have nothing to step through and take one press.** About, CEO
Profile and Organization Snapshot have nothing discrete in them and are right as
they are. The other six do have something a presenter might want to walk and no
way to walk it yet — Centres of Excellence (20 centres), Certifications (its
acts), Torii Connect (3 photographs), NT Square (13 cards), Project Week (25)
and Beyond (its ring). Adding a stepper to each means deciding what a step *is*
on a wall, a fan and a ring, which is a design question rather than a
mechanical one; the mechanism is ready for them.

The overlays keep their own keys and should: `Lightbox`, and the viewers inside
Certifications and Placements, bind in the capture phase and stop the event, so
arrows walk the photographs while one is open and the deck stays where it is.

## The wheel opens itself, and the hand became a ring

Four changes on 2026-09-19, each on its own slide.

**Centers of Excellence hands over after seven seconds.** The orbit is that
slide's first impression and it is worth watching, but nobody is going to walk
to a laptop to press it in front of a room — so it collapses into the mark on
its own and the wall of twenty centres settles out of it. Opening a centre from
there is still a press: that is the part a presenter is choosing, and it is
never done for them. Four things, the same four Torii Connect's folder had to
learn, and the fourth is the one that has now cost a measurement twice:

  - It happens once and it never goes back.
  - Any press, key or wheel on the slide before the timer runs cancels it
    outright. Measured: a press at 1.2s leaves the orbit up at 10.2s.
  - It takes no focus. `enterWall` is the answer to a press and there has been
    no press. Measured presenting: the active element is still the deck root.
  - **`isConnected` is checked when the timer FIRES, never when it is set.**
    The schedule is made while the component is still being built, before the
    caller has appended it, so at schedule time it is always false. That exact
    mistake left the Events wheel sitting on photograph one.

Measured, left alone: orbit at 1.5s and 5.5s, wall with all 20 cards revealed
at 10s, in the editing view and presenting alike.

**NT Square's GitHub Experience Center is a turning ring.** It was a hand: ten
cards at one point, leaning about a pivot 900px below the frame, 8 degrees
apiece. That puts 104px between neighbours that are 300px wide, so two thirds of
every photograph was under the next one — which is what "they were not stacked
correctly" describes. Spreading a hand far enough that ten 320px cards touch
needs 25 degrees a card, which is 249 degrees of arc: at that point it is not a
hand any more, it is a circle. So it is one.

Upright cards on an ellipse — a circle lying away from you — turning one card
every three seconds, for ever. The two radii are not a shape chosen by eye:

  - **RX is what makes the photographs the size they are.** At the front of the
    ring a card stands at x=0 and its neighbours at sin(36°) x RX either side.
    At 560 that is 329 against cards 320 and 307 wide, so 15px of daylight shows
    between them — a seam, not a gap.
  - **RY is bounded at both ends, and the bound that binds is presenting.** The
    ring stands 233px above its centre and 300 below, and the slide is *taller*
    presenting while the bar takes 96 of it back. `top` is therefore
    `calc(50% - var(--deck-bar-clear, 0px) * 0.55)`, not a flat percentage:
    measured, 47px of daylight above and below on the 860 canvas, 15 and 25
    presenting. A flat percentage puts the nearest card's foot on the Back
    button on exactly the display the deck is shown on.

**Round the sides of a ring, cards crowd — and only a hit test says by how
much.** The first check measured the horizontal gap between angular neighbours
and reported a 176px overlap, which sounds like the bug this replaced and is
not: those two cards are at different heights. Sampling each card's own box on a
12x12 grid and asking `elementFromPoint` what is on top gives the honest figure.
Measured presenting: four cards wholly visible, the worst showing 37%, **every
one of the ten clickable**, and each in turn at the front at full size within
one 30-second lap. 7.0ms a frame, 0 of 85 over 16.7.

**Three layers per card, again.** `.cf-deck__card` carries the seat, written by
the rAF loop and never transitioned; `.cf-deck__face` carries the entrance and
the hover. A transition on the button would put a second opinion on the same
transform and the ring would lag its own loop. The entrance calls `seat` once
before it fades anything up, or the first frame is ten photographs stacked in
the middle — the very thing this replaced.

**The section's wordmark takes the corner the ring leaves empty.** The ring is
1372px across the middle of a 1600px slide and its far cards are small and high,
so the two top corners are the only ground on that panel with nothing on it. It
is the same file the slide in front carries, at 76px instead of 168. Measured: 0
cards over it at any point in the turn.

**Torii Connect's wall clears its own head.** It began at y=78 under a wordmark
whose floor is 120, so the first row of pictures was behind the mark and the
Back button. Both of the numbers that fix it are measured rather than derived,
and the first attempt proves why: **a tile's box is 13px deeper than the solved
height at each end**, its outline and its shadow, so a wall computed to start at
147 draws from 134 — and a first cut at 448/632 put the pictures 1px under the
mark, which is touching it. At 466 and 606 the wall draws from 150 to 782: 30px
of daylight under the wordmark, 22 nominal px clear of the presenter bar, 0
tiles intersecting either control, and worst aspect drift 0.4%. It costs the
pictures an eighth of their height, which is the trade — a photograph a little
smaller is worth more than a photograph with a logo lying across it.

**AI Ready Engineer's first cover card is the delivery, not a count.** It read
"16 · Modules" and now reads "Offline · Classroom Training", asked for twice.
**No number is invented**: no count of offline sessions, days or hours has ever
been supplied, and "Offline" is the whole of what was asked for and the whole of
what is written. The frame behind it keeps its title, "16 Modules. End to End.",
because the course still has sixteen of them — what changed is what the cover
advertises, which is that the training is delivered in person. `OFFLINE` in
`tools/apply-review-2026-09-19.cjs` is the one place to change the wording, and
the tool finds the card by its label rather than its index, so a second run
finds no "Modules" card and changes nothing.

## AI Partners, and a stack ported rather than installed

A sixth row on Torii (2026-09-20), between Certifications and AI Ready
Engineer: the four AI partners as pinned cards that stack, turn and dissolve.
`tools/publish-ai-partners.cjs` creates the row if it is not there and PATCHes
it if it is, so a second run duplicates nothing, and it rebuilds the tab order
from the order as it stands rather than from a list written into the tool — a
hard-coded order is a tool that silently undoes whatever the last reorder did.

**The install command was the ask, and it could not be run.** The request was
`npx shadcn@latest add @reactbits-starter/scroll-stack-tw` against a
`components.json` with the Pro registry and a licence key in the environment.
There is no components.json here, no package.json, no Tailwind and no build
step, and there is no network at presentation time — so a component that pulls
a registry at install and its CSS at run could not be shown in the room at all.
`ScrollStack.js` is the behaviour, ported the way `AccordionGallery`,
`SkewedCarousel` and `TiltedTiles` were. That is now four.

**It is not a real scroller, which is the one real difference from the
reference.** The reference pins with `position: sticky` inside a tall scroller
and reads `scrollTop` on every scroll event. Four keys run this deck: the right
arrow walks what is *in* a tab and spills into the next tab once it is spent,
so the stack has to be steppable card by card from the keyboard as well as
scrollable — and two gestures writing `scrollTop` is the loop this deck has
already stalled on once, where an eased step under a pixel asks for nothing and
never lands. So there is one number. `pos` is the position in cards, eased
toward `target` in a rAF loop, and every card's transform is a pure function of
`i - pos`. The wheel writes `target`, the arrow keys write it through
`slideSteps`, and neither has an opinion about how the stack moves.

Two things fall out of that for free. **`pos` is clamped to the last card**, so
the last card is always at zero depth and never recedes — the one special case
the reference writes out by hand. And **z-order is never touched mid-flight**:
a card's z-index is its index, written once, so the newest is in front because
it is later in the list and no transition can catch a layer being reassigned
under it.

**The blur is off, and it was measured to zero rather than chosen.** Ablated
one suspect at a time on a fresh load, driving the stack end to end:

| what was removed | median | p90 |
| --- | --- | --- |
| nothing, blur at 2.4px | 16.7ms | **33.3ms** |
| nothing, blur at 2.0px and two cards deep | 16.7ms | **33.3ms** |
| the card shadow | 16.7ms | 16.7ms |
| the stage mask | 16.7ms | 16.8ms |
| the orbs | 16.7ms | 16.7ms |
| **the blur** | 16.7ms | **16.7ms** |

The expense is blurring a 720px card at all while it moves, not how much or how
many — capping it at two cards deep changed nothing. A card behind is still
lifted, scaled, turned and faded, which is four cues of depth, and only about
34px of each ever shows past the card in front. `filter` is out of
`will-change` for the same reason `letterReveal` had to drop it: naming it
promotes every card to a compositor layer for as long as the declaration
stands. And the loop writes `none`, never `blur(0px)` — a zero-radius blur is
still a filter and still builds a compositing context.

**The median is not the measurement on this harness.** Every row above reads
16.7ms because that is this Chrome instance's vsync floor, and a *blank page*
on it reports 40 of 94 frames "over 16.7". Earlier passes in this brief quote a
6.9ms floor, which was a differently-configured instance. Read p90, and check
the floor with a blank page before believing either.

**Two things the first cut got wrong, both visible in one screenshot.**
`letterReveal` hands back a CONTROLLER — `{ node, reveal, hide, rebuild }` —
not an element, so appending its return value stringified it: the slide drew
"PARTNERSHIPS[object Object]" with no title under it. It is `.node`, as
`SlideView` already had it. And the marks were set 44px tall on a 64px plate,
where three of these four are lockups with their own frame and white ground
burned in — a badge set small reads as a sticker. 62px on an 86px plate is the
height at which the smallest of them, OpenAI's, is still readable from a room.

**A card is pinned by its top, not centred.** A partner with four points is
taller than one with none, and a card centred instead would move its own head
up and down as the copy changed. `transform-origin` is that same pin, so a
receding card shrinks toward the line it is pinned on — without that the stack
fans apart at the top instead of stacking.

**The cards are the slide** (same day, on request: "I don't want any list
showing in the left hand side... that cards need to be very big, covering the
maximum of the screen in the middle... only the cards need to be there"). The
head — eyebrow, title, lead — and the rail of four names are gone, and one card
is 1240x643 of a 1600x900 slide, pinned at y=88 with 61px of daylight above the
presenter bar. The block still CARRIES `eyebrow` and `lead`, and nothing draws
them; `title` is read for the label a screen reader announces and nothing else.
What the rail did, the card does for itself: its corner reads "01 / 04". Three
things that cost a measurement each:

  - **How far a waiting card sits below the pin is measured, not a constant.**
    At a fixed 600 against a card that turned out to be 643 tall, the next card
    drew a 14%-opacity wash over the bottom 43px of the one being read. It is
    the tallest card's own `offsetHeight` plus 16 now, taken after mount and
    again once the marks have landed — which matters because the whole point of
    this cut is that more information is going onto these cards.
  - **A card behind is a blank card.** A receding card scales about its top
    edge, so its content climbs toward that edge as it shrinks and comes out
    above the card in front: measured, card 1's "01 / 04" sat 6px clear of card
    3's top and read as a ghost beside "03 / 04". Padding cannot fix it at every
    depth, because the climb grows with the scale. `is-behind` fades the face's
    children instead, toggled on the crossing rather than written every frame.
  - **The mask on the stage fades at 95%, not 88%.** What passes through it is
    now a thin edge of the next card rather than a body of content, and at 88%
    the whole of that edge was inside the fade and the peek was invisible.

**Square, and nothing with copy on it is ever scaled** (same day, on request:
"they are a bit shaky while I'm scrolling, and they are not perfectly aligned,
like they are some cross — I want it very clean, neat"). Two complaints, two
different causes, and neither is the other's fix.

  - **The cross was the rotation.** A receding card turned -1.7 degrees per
    card behind — the reference's own flourish — so three cards deep meant
    three top edges at three different angles. Square, the stack is
    concentric. Measured: four rotations of 0.000 degrees, four centres all at
    x=800, tops 34px apart, all four cards 1240 wide.
  - **The shake was type being re-set, not a box being moved.** A composited
    layer can be TRANSLATED for nothing: the browser rasterises the text once
    and moves the finished layer, so a fractional offset is smooth. Changing
    its SCALE invalidates that raster and lays out and draws every glyph again
    at the new size, every frame, for the whole travel. So nothing with visible
    copy is scaled here: a card on its way up only travels, and `is-behind`
    fades a receding card's copy at 0.04 of a card — early, so the copy is
    gone before the scale starts rather than 0.35 of a card later.

**Then the travel still dropped a frame in ten, and it took an ablation and a
noise floor to find out why.** Driving one travel on a fresh load, the same
configuration measured 18–25 frames of 76 over 20ms five times running, so a
reading of 4 was a real difference and not luck. Two things mattered and
neither showed while the other was there:

| what was changed | frames over 20ms, of 76 |
| --- | --- |
| nothing | 21 ± 3 |
| the stage's `mask-image` off | 4 |
| the copy fade made instant | 2 |
| the card's shadow off | 16 |
| the card's border-radius off | 34 — worse, and noise |
| **both, as shipped** | **2–5** |

  - **A `mask-image` on a box whose children move re-composites the whole
    masked region every frame.** The stage's was softening the top edge of the
    next card, which is already drawn at 14% opacity — a hard clip there is
    very nearly the same picture for none of the work.
  - **The fade's duration is the dial, and promoting the element is not.**
    260ms of fading live type costs 10 frames of 76; 120ms costs 6; no fade
    costs 2. `will-change: opacity` on the four card bodies, to make the fade
    the compositor's problem, made it **worse** (15 of 76) — four more large
    layers cost more than the raster they saved. This is the opposite of what
    `letterReveal` needed, and the difference is one layer per card against one
    per glyph.

Where it ended, at 1600x900 on a Chrome whose own floor is 16.7ms: p90 16.7ms
through a travel, 2–5 frames of 76 over 20ms, against 21 before. The team
ribbon drifting on the same instance reads p90 16.8ms, which is what the floor
looks like.

**Where the words and the colours come from**, because both are rules here:

  - **The marks are the user's own.** Three are the partner lockups supplied
    for AI Ready Engineer — Claude Partner Network (Member), OpenAI Select
    Partner, the sarvam wordmark. GitHub has no partner lockup anywhere in the
    library, so it takes the plain wordmark the Centres of Excellence wall
    already draws. A partner with no artwork stands in type; nothing is
    hand-drawn.
  - **`note` is what the lockup itself prints.** GitHub's "GitHub Campus
    Program" is the line on the pavilion signage in the NT Square photographs,
    so it is the user's too.
  - **`tagline` is the deck's own**, copied verbatim off the Centres of
    Excellence block for Claude, OpenAI and GitHub.
  - **`color` is measured.** Those three take the hex already stored against
    them on that same block. Sarvam had none anywhere, so its mark was
    measured: 60,684 ink pixels over a 1600x542 wordmark, mean **#3F3F3F**.
  - **Sarvam's `points` are deliberately empty and its tagline is the one line
    on the slide with no source.** Nothing about that partnership is written
    down anywhere in this deck. An invented line on a partner's card is worse
    on a college's screen than a short card, so the component draws no rule and
    no list when there are none, and that line is the first thing to replace.

Measured presenting at 1600x900: 16 tabs walk and fill at 900px and come back
round; no second section head; all four marks loaded, 60–62px tall, none
overflowing its plate; the right arrow takes three presses through the cards
and leaves the tab on the fourth; the rail lights the card in front and jumps
to any of them; p90 at the vsync floor; no console errors.


## A partner card is the reference's layout

**The user supplied a reference image and asked for that card** (2026-09-21):
a cream sheet, a mark in one corner, a two-colour headline, a lead, and a row
of numbered white cards each with a tinted icon chip. Every partner card is
now that, in Torii's own colours. Three things arrived with the ask — "I have
the logos in my downloads", "the partnership photos we have, placed in the
card to be shown clearly", and points about the partnership — and each one
landed in its own slot:

| slot | what is in it |
| --- | --- |
| top left | the partnership lockup the partner **issued** — the credential, 88px tall on a white plate |
| top right | the vendor's own **brand mark**, in the corner the reference puts its starburst in |
| the headline | two colours on one line, both halves stored |
| the row | the points, as numbered cards rather than bullets |
| the foot | a rule that draws itself, and "01 / 04" |

**A badge and a mark are two different things, which is why there are two
fields.** `logo` was carrying the Claude Partner Network lockup for Claude and
OpenAI and the plain *GitHub wordmark* for GitHub — a credential in two slots
and a brand mark in the third, all drawn the same size in the same plate. They
are split now: `logo` is the thing the partner issued and `mark` is the
vendor's symbol. GitHub has no partnership lockup anywhere in the library, so
its `logo` is deliberately empty and the plate sets `note` in type — "GitHub
Campus Program", which is what the pavilion signage at NT Square says. The old
wordmark is not a credential and is no longer pretending to be one.

**All four marks are the user's own files**, from their Downloads, filed under
`uploads/partners/`. Sarvam's corner was deliberately empty for a day — "I
don't have the sarvam AI logo for now, we are going to do it later" — and the
mandala arrived on 2026-09-22. It is a true cut-out and needed no crop: 1254px
square, 75.7% clear with all four corners at alpha 0, pure black ink reaching
to within 2 to 4% of every edge. It is scaled to 420px, four times the 104 it
is drawn at, **through `crop-image.cjs` so the alpha survives** — that tool
writes PNG only when the output path ends `.png`, and a JPEG here would put a
white box on the cream card. Measured on the card presenting: 104x104 at
1263,54 of the 1420-wide card, the same slot the other three sit in, not
overflowing its plate, loaded, no console errors.

**With no mark, that corner is left empty rather than falling back to type**,
and that is still what a partner with no artwork gets. The type fallback is
right on the badge plate, where it stands in for a picture nobody has; in the
mark's corner it set the partner's name at 40px directly above the 62px
headline that already says it. Nothing is hand-drawn either way.

**"How difficult it is to be partnered" is written from the badges and stops
there**, which is what the user chose when asked where those words should come
from. The card states the standing — Partner Network Member, Select Partner,
Campus Program — and makes no claim about how a tier is earned or how few hold
it, because no such thing is written down in this deck. Every point on every
card is already recorded somewhere else in it: the ten Claude Certified
Architect trainers, the Claude Certified Associate card on AI Ready Engineer,
the Centres of Excellence list, that curriculum's own "3 C's — Claude · Codex ·
Copilot" and "GitHub & Version Control" modules, the GitHub Experience Center
at NT Square. Sarvam's stayed empty and its card drew no grid at all — until
2026-09-22 ("info in the sarvam ai also it was empty"), when it was filled with
six points that describe **Sarvam as Sarvam publishes itself**: Indic-language
foundation models, voice AI, its selection under the IndiaAI Mission, open-weight
releases, a developer platform, and one line saying it is an AI partner of Torii
Minds, which is all this slide already claims. No figure is on the card. Those
six are written from public description rather than from anything in this deck,
which makes them the first words on the slide to replace when the user's own
arrive; the mark's corner is still empty, awaiting the logo.

**The partner's colour is on the card and never on its type.** It is the band
across the top and the tint behind each icon chip — which is still what tells
the slivers of the cards behind apart — and the headline's accent half, the
point numbers and the foot rule take the deck's own `--accent-ink` instead. A
brand hue is chosen to work on that vendor's ground rather than on this one:
GitHub's `#8B7ED8` on warm paper is under 3:1 at any size. That is also the
whole of "the colour we are using" — Torii's orange carries the type, the
vendor's colour carries the card.

Four things measured rather than chosen:

  - **The card is 1420 wide, not 1240.** Six point cards have to stand in a row
    across it; at 1240 the columns came out 188px, narrower than the words on
    them. At 1420 of a 1600 slide they are 204 with 90px of margin down each
    side, which is very nearly the reference's own proportion.
  - **Fixed-width columns, centred — never `1fr`.** A partner with four points
    and a partner with six have to read as the same card with less on it. On
    fractions the one with four would get cards half again as wide and the
    stack would stop looking like a stack. `--ss-cols` carries the count.
  - **The pin moved from 88 to 104, and the old figure was stale arithmetic.**
    Its comment justified 88 with "3 x STACK_Y = 78px" against a `STACK_Y`
    that is 34, so the deepest card in a four-card stack lifted 102 and lost
    its band to the stage's own top clip. Measured after: deepest card top at
    2 against a stage top of 0, front card bottom 768 against a presenter bar
    at 806.
  - **Warm paper, not white**, with the point cards white on it. Two surfaces
    are what make the six points read as objects ON the card rather than as
    panels cut out of it; white on white needs a border to say the same thing
    and still says it more quietly.

Measured presenting at 1600x900, all four cards: contrast 15.2:1 for the
headline's ink half and 4.47:1 for its accent half on the paper (62px display
type against a 3:1 floor), 17.7:1 on a point title, 7.6:1 on a point body,
6.5:1 on the lead and the counter; badges and marks all loaded, none
overflowing its plate, 0 broken images; the right arrow takes three presses
through the cards and leaves the tab on the fourth; no console errors. **The
frame time was read against a blank page on the same instance and both are
33.3ms** — that is this Chrome's own vsync floor and not the slide, which is
exactly the trap the earlier pass on this section documented. A floor of 6.9
and a floor of 16.7 are both quoted elsewhere in this brief; check it before
believing either.

`uploadPath` in `section.service.js` is new and lifted out of the expression a
dozen media fields there inline, because two fields on one partner now need it
and two copies of a security check is one too many. It validates segment by
segment rather than with one expression carrying an escaped slash — a dot
segment fails the first character on its own, so traversal needs no clause.

## Workspace, a row waiting for its pictures (it has them now — see the section below)

**A tab after Team, created empty** (2026-09-21, on request: "after team i want
u to create the workspace tab in that i am gonna give u the pics of the work
space"). `tools/create-workspace-row.cjs` makes it, places it and can be re-run
without duplicating anything; it writes **no blocks**, so the slide opens on the
deck's own "This section is blank" card until the photographs arrive. Nothing is
designed before then and nothing stands in for them — a placeholder slide is the
one thing worse than a blank one. Drop them in `incoming/Workspace/`.

**"After Team" is the key `leadership-journey`, not the key `team`.** That is the
trap this deck has documented twice and it bites hardest here: Centers of
Excellence is the row keyed `team`, so anchoring on the obvious key would have
put Workspace three places from where it was asked for. The tool prints the
anchor's stored title before it writes anything, so a wrong one is visible in the
dry run.

**Published and blank, not a draft.** Six rows were created as drafts once
(2026-09-14) and the user — who works in the presenter view — could not see them
at all, so they could not tell the rows existed. Visible and honestly empty is
the shape that was settled on. Before any real presentation with the content
still missing, hide it: `node tools/presenter-visibility.cjs --hide workspace`,
or add `workspace` to Torii's `HIDDEN_ROWS`, which hides it from an admin too.

The glyph is `building` from the drawn line library. There is no artwork for this
key in `uploads/navicons/` and none was invented; drop a `Workspace.svg` beside
the others and add the `NAV_ARTWORK` mapping if one is supplied.

Measured: the pane reads About · Team · **Workspace** · Trainings · Centres of
Excellence, 17 rows; the URL holds rather than bouncing to About; the crumb reads
"Torii › Workspace"; presenting it is 3 / 17 and the tab key walks through it; no
console errors. One note for the next check of a new row — **the first pass
reported it redirecting to About and the deck was innocent.** `Page.navigate` to
a URL that differs only in its hash does not reload, so the page routed with the
section list it had cached from before the row existed, found nothing and fell
back to `sections[0]`. Load at the target and *then* reload.

## Workspace is the travel-journal page

**Built to a reference image the user supplied** (2026-09-21): a Texas tourism
spread — a timeline strip across the top with four handwritten notes at four
ticks, one wide photograph a little left of centre, small prints scattered round
it and overlapping its edges, some cut by the frame, and under everything three
lines of copy between a place-mark and a badge. A new block type,
`photo-spread` (`PhotoSpread.js`, `tools/publish-workspace.cjs`), on the row
`create-workspace-row.cjs` made.

**Then every word came off it** (same day: "remove all this stuff… whatever
text is there… I just want the photographs"). The timeline, the notes, the
copy, the mark and the badge were built, measured and removed. The slide is
the thirteen photographs on Torii's light sheet with its two measured colours
washing behind, and nothing else — `innerText` on the root measures 0. The
words that had been written (from the photographs, as placeholders) are kept
as a record in `NOTES` and `COPY` in the publisher and are not sent; the schema
still accepts `notes`, `copy`, `logo`, `badge` and `tagline` and the component
draws none of them.

**Then bigger** (same day: "more bigger pics i want"). With the words gone the
800x452 middle and its prints read as a spread floating in a frame. The middle
is 940x529 now and the prints about 1.3x, and the spread runs from y=95 to 748
of the 804 rows above the presenter bar. **Laid out by hand, not scaled**: the
first geometry scaled up 1.22 about its centre put the big right-hand print
entirely off the frame — the right cluster is wide, and a uniform scale pushes
its far edge out faster than it grows. Every slot was re-placed at its new
size with the reference's character kept: the left three overlapping the
middle's left edge, the right cluster dense beside it, three prints cut by the
frame (the far-left one at x = −40, two on the right ending at 1645 and 1670).

**Then the Torii wordmark under it** ("in the down i want torii logo") — the
one thing on the slide that is not a photograph. It is the SAME SVG the
navigation pane's head draws (`organizations[torii].logoAssetId`,
`uploads/torii-wordmark-de8205d983b44fd5.svg`), so the deck says its own name
one way, and the block carries it as `logo`, a path under /uploads. It stands
centred under the middle at x=720 in the one band the prints leave empty at
the foot, sized by height alone (88px, which is 197 wide for this file), and
arrives last. Measured presenting: box 621,676 197x88, 0 prints touching it,
42px clear of the bar, loaded.

**The geometry is the reference's by proportion, not by aspect ratio.** Twelve
slots and the middle, in canvas px, from the reference frame's positions and
sizes. Its prints are tall portraits; these photographs are all 3:2, 4:3 or
square, so the tall slots are 4:5 rather than 1:2 — every one of them would
otherwise crop a face to a strip.

**The prints trade places on their own, about once a second** ("between one
second"): the next slot round the ring comes to the middle and the middle goes
to the slot it left — a swap, so no photograph is ever off the page. Measured
over 8s: 7 changes, gaps 1114–1200ms. The flight is 640ms of that, so the page
is very nearly always in gentle motion rather than a still one that jumps.
**Then slowed to every 2.0s** (2026-09-22, "the pics were changing too fast,
slow them a bit"): the same 640ms flight, so the page moves a third of the time
and each middle holds for a beat. Measured presenting over 8s after the change:
3 changes, gaps 1986 and 2002ms, 13 of 13 loaded, no console errors.
`SWAP_EVERY` in `PhotoSpread.js` is the one dial.

**The BOX is animated, not a transform — and that was the whole of "not
smooth."** The first cut was a FLIP: the print laid out at its new box and
scaled back onto the old one with `scale(sx, sy)`, released a frame later.
Two things were wrong with it and neither is a jitter a profiler finds. The
scale is non-uniform, because a 16:9 slot and a 4:5 slot are different shapes,
so for the whole flight the photograph and its white border STRETCHED — faces
widening and narrowing on the way. And the print going out was rasterised at
its small destination box and shown six times larger for the first frames,
blurred, sharpening as it shrank. Transitioning `left/top/width/height` instead
relays two absolutely-positioned elements a frame, which costs nothing this
harness can see, and inside each box `object-fit: cover` RE-CROPS the picture
frame by frame rather than distorting it; the border stays 6px and the image is
drawn at its true size on every frame. This deck's rule against animating
boxes is about type being re-set every frame; there is no type on this slide.
Traced one print by identity through one flight, presenting at 1600x900: 42
frames over 683ms, width 265→940, largest single-frame step 50px at the peak of
a symmetric in-out ease, mean 16.5, **0 reversals**, median frame 16.7ms, p90
16.7, 0 frames over 40 — the floor of this Chrome. Both prints land to the
pixel on the rectangles they set off for.

Three layers a print all the same: `.sp-photo` the box and its transition,
`.sp-photo__rise` the entrance, `.sp-photo__face` the tilt and the hover. The
tilt is the slot's, published as `--sp-tilt`, so a print straightens as it
travels to the middle, on the same 640ms clock as its box.

The hold is `pointerHold`, so a hand parked on the slide stops it and a hand
resting still on the desk does not. Measured: pointer over the slide 3s, the
middle unchanged. A press on a print brings it to the middle at once; a press
on the middle opens the viewer. `isConnected` is checked when the timer FIRES.

**Forward walks the ring once, then leaves.** The stepper counts twelve — one
turn in the middle for every print — and is spent; a ring has no ends, so
"spent" is counted, as on the team ribbon. Measured presenting: the thirteenth
press opens Trainings. Nothing binds an arrow on the root.

**The entrance assembles**: the prints drop a little onto the page staggered by
their order — the middle first, then out through the ring. Measured at 0.3s
from mount: opacities 0.75, 0.41, 0, 0 … across the ring; all at 1 by 2.15s
and the first swap waits until 2.3s so it never crosses the arrival.

Three things about the photographs. **The building render opens in the
middle** ("use the infrastructure one main photo"); it is square, so the 16:9
slot frames it on the building (`focus: center 58%`). **Two arrived as social
cards** with the Nagarjuna and AI Centre of Excellence lockups burned into a
header band, cut off with `crop-image.cjs --top 225`. **Five are 8192px camera
originals** at 12–16MB apiece, re-encoded to 2000 wide — twice the widest slot,
because the same file opens full size in the viewer. All thirteen are renamed
by what they show, because a slot is chosen for a photograph by its shape and
subject and `1 (3).jpeg` says neither.

Measured presenting at 1600×900: root 900, `--slide-h` 900, no second head, 13
of 13 loaded, 12 prints, none under the bar, no console errors.

Two harness lessons, both from this slide. **A check's clock starts when the
component MOUNTS** — the first pass timed from the end of its own `sleep` after
the reload, 2.5s after the slide was built, and read the entrance as over and
the first swap as done. And **a flight is traced on one element, by identity**
— following "whichever print is flying" hands off to the next swap's print
mid-trace and reports the hand-off as a 534px jump and two reversals that no
pixel ever made.

## Trusted By is a fan of cards in depth

**Built to a reference image the user supplied** (2026-09-21): a row of tall
travel cards standing in perspective, the one in the middle square-on and full
size, its neighbours turned toward it, set back and dimmed, the ones beyond
more so. Its cards carry a photograph, a name and a paragraph; these carry an
institution's mark on a white plate and its name under it, and nothing else —
"that's all I want". A new block type, `trust-fan` (`TrustFan.js`,
`tools/publish-trusted-by.cjs`, which creates the row and places it after AI
Partners). The reference stands on a dark map; this stands on Torii's light
sheet with its two measured colours washing behind.

**One number moves.** `pos` is the row's position in cards, eased toward
`target` in a rAF loop, and every card is placed each frame from its distance
to `pos` taken the short way round — the row is a ring, so one step back from
the first card is the last and it is never seen to stop. The wheel, the arrow
keys (through `slideSteps`), a press on a card and the autoplay all write
`target` and nothing else; no CSS transition touches a card's transform, so a
wheel can interrupt a travel mid-flight without a jump. Even the entrance is
in the loop: the cards open stacked on the front one and are dealt out of it
over 1.1s by a `dealt` factor on every offset, so there is no second opinion
on the transform for the first second either. Measured presenting, one wheel
notch: the front card traced frame by frame, 87 moving frames of 91, largest
single-frame step 18px, **0 reversals**, median 16.7ms, p90 16.7, 0 frames
over 40 — the floor of this Chrome.

**The fan, per card of distance**: 375px across, 22° of turn toward the middle
(capped at 52), 230px back in Z under a 1500px perspective, 0.22 of opacity
lost, drawn out to 2.7 cards. Measured at rest: five cards on screen at
64–367 / 292–642 / **600–1000** / 958–1308 / 1233–1536, opacities 0.56, 0.78,
1, 0.78, 0.56. **The step was 340 for one cut**, and at 340 the front card lay
70px over its neighbour's inner edge — on a plate with 30px of air that is the
first letters of the mark, "ge of Engineering" where the plate said "College".
At 375 the overlap is 42px and the neighbours' marks read whole; the
outermost pair are cut by the frame instead, as the reference's are. No blur
anywhere — a `filter` on a moving card is the cost this deck measured on the
scroll stack and took off; depth is turn, setback and dimming.

**"Every logo clearly."** The plate is the top 320 of a 400x480 card and the
mark is `contain`ed in it with 30px of air, sized by the plate and never
stretched (`max-width: none`, or the stylesheet's image cap would have
squeezed it). Measured: the front mark draws at 338x249, the two beside it at
292x143 and 241x116, the two beyond still 230 wide. The card in the middle is
at scale 1 and centred on the frame the room sees — the stage's `bottom` is
`--deck-bar-clear`, so presenting it sits at y 162–642 with 164px above the
bar, not centred on a frame the bar covers a ninth of.

**The names are the marks' own.** All nine logos print the name of their
institution and that is what each card says — nothing shortened, nothing
added; YCCE's card takes the full name its logo prints under the initials.
`note`, a line under the name, is in the schema and empty on all nine: nothing
is written about what any of them is to Torii. The files are renamed by what
they show, because `Vector Smart Object-3.png` says nothing. One needed a cut:
`ngi.png` is a 1080x1080 canvas with the mark in a band across its middle,
which contained in the plate would have been a sliver — its ink was measured
through the canvas (x 271–848, y 318–722) and it is cropped to that plus 40px
of air, to PNG so the transparency survives. Three arrive on a baked white
ground with no alpha; the plate is white, so nothing shows.

**Opens on YCCE**, with SRKR and Geeta to its left and NGI and its engineering
college to its right — the user pointed at that scene and asked for the slide
to start on it. A ring has no start, only a card it is opened on, so the
publisher's list is the same ring rotated to put YCCE first; every neighbour
is where it was.

Plays itself one card every **4.6s** — 2.8 was "changing too fast… wait for
some time so that we can explain", 6.5 was then "reduce that time a bit" —
with the opening scene held 3.8s before the first turn. Measured gap between
turns: 4603ms. Holds under `pointerHold` (parked 3.5s: unchanged), and the
right arrow walks the ring once — nine presses — and leaves on the tenth,
measured into AI Ready Engineer.

**Then the cards became the marks alone** (2026-09-22: "only the logo on the
cards, that's it"). No name under the plate, no note: the card is 400x400
rather than 400x480 and the plate is the whole face, with 40px of air above
and below the mark and **48 at the sides** — not 36, because the front card
lies 42px over each neighbour's inner edge and a mark drawn out to 36 lost its
last letter under it (measured: "SRKR" read "SRKF"). The name is still stored,
still the card's `aria-label` and the image's `alt`, and the `.tf-card__name`
and `.tf-card__note` rules stay in the stylesheet for the day they come back;
the component simply builds no body. The count line moved up with the card's
foot, to 650. Measured presenting: front card 600,202 400x400, its mark drawn
302x116, neighbours' marks 264 wide and whole, 9 of 9 loaded, the fan still
turning on its own (front card 0 → 1 → 2 over 9s), wheel trace 0 reversals at
the 16.7ms floor, no console errors.

**And then the count came off too** (2026-09-22, a screenshot of "9 trusted
partners" with "i dont want this"). The publisher sends no `countLabel`, so
the component builds no `.tf-count`; the slide's `innerText` measures empty.
The mechanism below stays — a label in the publisher and a re-run brings it
back — but nothing on the slide now is a word.

**How many, under the fan** ("mention how many trusted partners"): the figure
in the display face in `--accent-ink` and the user's own words beside it,
centred in the band between the front card's foot and the presenter bar. The
figure is `logos.length`, computed by the component and never stored, so it
cannot disagree with the cards; the words are the block's `countLabel`.
Measured presenting: "9 trusted partners" at 694,690 211x60, 48px under the
front card, 56px above the bar, touching no card.
`isConnected` is checked when the timer FIRES, and the rAF loop bails when the
root leaves the document. 9 of 9 marks loaded, no second head, no console
errors.

## The presenter signs in with one press, and where "live" stands

**The sign-in page opens on Presenter with both boxes filled** (2026-09-22, on
request: "if anybody is opening with the link the credentials need to be there
by default… they just have to click the sign in"). `/api/auth/me` now carries
`prefill` — the presenter's email and password — whenever `PRESENTER_PREFILL`
is on, which it is by default; `LoginPage` opens on that side of the toggle,
fills the boxes from it and puts focus on the button, so the link opens and
Enter opens the deck. Measured in headless Chrome on a fresh session: Presenter
active, both boxes filled, focus on Sign in, Enter lands on `#/orgs` with the
deck's landing page up; Admin clears both boxes and focuses the email;
Presenter again refills them and refocuses the button; 0 console errors.

**Only the presenter's, and that is a different decision from
`SHOW_LOGIN_HINT`.** That older switch publishes the ADMIN password too and
was found doing so on the live site, which is why it is off by default and
documented as a leak. This one serves a read-only account to a brochure's
readers, which is the user's call to make and they made it — with the
consequence that `PRESENTER_PASSWORD` on a public deployment is public by
design. The admin's is never served this way; an admin flips the toggle and
types it. `PRESENTER_PREFILL=0` turns the fill off.

**"Live" is two hosts, and this repository can reach one of them.**
`https://profile.technicalhub.io` is up but serving a commit from before
2026-09-20 — no AI Partners, Workspace or Trusted By, and its `/api/auth/me`
still hands out the old `admin@org.local` hint. Whoever runs it has to
`git pull` and restart; nothing here can. `render.yaml` at the root is a
complete Render blueprint, and `DEPLOY.md` now carries a Deploy-to-Render link
that opens Render on this repo: sign in, name it, type the two passwords, Apply.
Pushing `main` is the release for any host that tracks it.

**The push token was pasted into chat** (2026-09-22) and was used once on the
command line, never written to `.git/config` or any file. It should be revoked
on GitHub and a new one made when the next push is needed; a token that has
been in a transcript is a token somebody else may have.

**Four Torii rows and one NGI row are switched off in the code** (2026-09-16),
on request: Torii's Industry Alliances, History & Milestones, Success Stories
and Video Resumes, and NGI's Certifications — the user-supplied section that is
not to be redesigned, still intact and published underneath.
`HIDDEN_ROWS` in `context/appStore.js` is the switch — one list of section keys
per organization, and both `isShown` (the pane and the collapsed rail) and
`deckSections` (Prev/Next while presenting) read it, so the two can never
disagree. Deleting a line brings a row back; nothing else changes.

It is deliberately *not* the `hidden`/`status` flags that
`tools/presenter-visibility.cjs` writes. Those are editorial state in the store
that an admin can still see through, which is right for a draft; this is a
switch that hides the row from everyone, admin included, while leaving the
section published and every block in it untouched. Measured: 16 slides in
Torii's presenting deck instead of 20, none of the four in either pane, and
NGI and NCET unchanged. A direct URL to one of those sections still renders it —
the switch governs what is *offered*, not what exists — which is the escape
hatch for checking one without turning it back on. One trap in the list: a key
is not a title. Torii's "Video Resumes" row is keyed `testimonials`, so the
keys are taken from `backend/data/db.json` rather than guessed.

Torii Connect is a folder that opens into a bento (2026-09-16), a new block
type `photo-folder`, built to a reference the user supplied: one big folder
standing in the middle of the frame, cards peeking out of its mouth, its own
name and count on the pocket across the front. The button empties it — each
photograph flies out and lands in a wall of deliberately unequal tiles, each
with a name and a line read off the picture — and Back sends them home along the
same path. Three photographs, so a big tile and two stacked beside it.

**The folder is the reference's silhouette, shape for shape** (second cut,
2026-09-16, after "it's not looking like a folder"): the back panel is an SVG
path whose top edge steps down on the right through one soft curve — the tab —
inside a pocket that is a little wider than it; the cards are *documents*,
white paper with a thin rule, the photograph set into the top and the name and
a line beneath, fanned out of the mouth with the middle one highest and in
front; the pocket carries the name in a plain semibold sans and "N Files", as
the reference does, not the deck's display face. The reference's pale blue is
done in Torii's warm tints. There is no eyebrow above it — the reference has
nothing there and the user asked for the label to go.

**One element per photograph, and only its transform ever moves.** A card's box
*is* its bento slot, written once in px; the closed state is a
`translate … scale … rotate` solved in JS that carries that box back into the
mouth. Opening and closing are one transition played in opposite directions —
measured, a card lands back on exactly the rectangle it left, to the pixel — and
no width or height is ever animated. Scaled to 250px in the mouth, the caption
reads as the two grey lines the reference draws on its documents, which is why
the card can be one element in both states.

**The cards stay behind the pocket, always.** That is the whole trick: going out,
a card emerges from behind the pocket while the pocket fades; coming back, it
slides behind the pocket as the pocket fades in. No z-index is touched
mid-flight because none has to be.

**`animation-fill-mode: both` outranks the state you switch to.** The folder's
entrance holds `opacity: 1` in its last keyframe, and a filling animation beats
every declaration in the cascade — so `.is-open { opacity: 0 }` did nothing and
the folder simply never went away. `backwards` is the fill that was wanted:
the from-state through the delay, and the declared style once it has run.
Anything with both an entrance animation and a state that changes the same
property has this bug waiting.

**A tile is the photograph's own shape, exactly.** The first cut sized tiles as
boxes and let `object-fit: cover` take the difference — 1.88 against pictures of
1.41 on the small tiles, and even the big one at 1.37 was noticed ("not the same
original ratio as before"). A composition now names only *columns of widths*;
each tile's photograph height follows from its own `w/h`, a fixed caption band
sits under it, columns are centred on one another and the whole is centred on
the frame, and if it comes out taller than the space above the presenter bar
the widths are scaled down together. Measured: −0.2%, −0.6%, −0.6% — rounding.
Unequal is a composition, not a licence to crop.

**The photographs had a frame burned into them.** All three arrived as 465px
exports inside a black mat and a 6px red rule — a picture inside a picture,
which in a bento reads as a mistake. The rule measured at rows 20–25 and columns
32–35 / 422–426, the same in all three; `crop-image.cjs` cut past it at 0.000%
ratio drift, leaving 384x272, and a check that counts red pixels on every edge
now returns zero. The framed originals are kept beside them as `NN-framed.png`,
the way the Snowflake card's was.

**Windows resolves a filename whatever its case; Linux does not.** Three slides
lost the Torii mark the moment the deck was deployed (2026-09-18) and every
local check had passed: the blocks pointed at `Snapshot/torii-logo.png` and the
folder is `snapshot/`. An `<img>` or a CSS mask whose file 404s draws nothing at
all rather than complaining, so the only symptom is a missing mark, and only on
the deployed copy. The three were the Centres of Excellence hub, the drift
wall's middle and the IT Development brand mark; 77 other references into that
same folder had the real lowercase name, so the folder was right and the
references were wrong.

`tools/fix-uploads-path-case.cjs` audits every stored `/uploads` path against
the case on disk and corrects only the case. Run it before a deploy. Two things
it has to know to be believed: a path is resolved either from the uploads root
or from the block's own `base`, and `placement-wall` falls back to `Placements`
in the component when no base is stored — judged against the root alone it
reports 345 files as missing that are on disk one directory down, which is the
same false positive a media check here produced once before. With both, it
reports 3 case mismatches and 3 genuinely absent files, all three of them
NGI Platforms references that were already broken.

**A replaced file keeps serving its old bytes for an hour.** `/uploads` goes out
as `public, max-age=3600` with no ETag and no Last-Modified, so overwriting
`01.png` in place changes nothing in any browser that has already seen it —
including, for a long while, the one checking the work: three rounds of crops
were verified as correct on disk and wrong on screen. The crops are published
under new names (`aisle.png`, `stalls.png`, `myna.png`) instead. **When media
changes, change its filename**; only that changes the URL.

Torii's Events is a wheel of albums (2026-09-16), a new block type
`event-wheel`, built to a reference the user supplied: on the left the
rightmost sweep of a great ring whose centre stands 270px off the frame, its rim
made of the photographs themselves — a continuous curved strip of tiles, one
per event, each turned by its own angle to follow the arc, edge to edge — the
open event's tile large and lit with its name and count on a card beside it; on
the right the open album running down a 520px column, each photograph at its
own ratio. Two things from the reference are left out on request: the ring of
icons inside the wheel, and the dark room — this is Torii's light sheet with
its two measured colours washing behind, like Torii Connect and NT Square. It
replaced the `event-orbit` that branch had put there, reading that block's ten
events and ninety-four photographs as they stood — nothing retyped, no order
changed. Twelve more folders under `uploads/Events/` belong to the other decks
and stay out.

**The name sits inside the ring** (on request): "Events" at 44px in the display
face, right-aligned against the inner rim in the sliver of the disc the frame
shows, ink running into Torii's orange over its last letters, "10 EVENTS" in
small caps beneath. The right-hand panel lost its "EVENTS" kicker with it —
saying it twice on one slide is one time too many.

**The wheel has no ends.** The tiles are the events repeated until there are at
least fifteen (enough to fill the visible arc), and every tile is placed each
frame from its distance to the wheel's position taken the *short way round* —
so one step back from the first event is the last, and the strip is never seen
to stop. Measured: AWS Summit → AI Cinema → AWS Summit. The first cut was a
finite row of squares spaced along a dark band, which drew "I don't want to see
ends" and "the shape behind should be photos too"; a tile is now 124 along the
radius by 96 along the tangent, rotated by its angle, with a 6px seam, so the
strip bends with the rim (tiles measured at −64°…+64°) and the band shows only
in the seams. The card also ended at x=790 over an album that began at 760; it
now ends at 750 and the album begins at 780.

**Two eased values in one rAF loop, and nothing else moves.** `pos` is the
wheel's position in events: every cover is placed each frame from
`(i − pos) × 12°` around the ring's centre, so the rim turns rather than the
covers sliding, with scale and dimming continuous in the distance from the
front. `colY` is the album's scroll: a step is one photograph, and its target is
that photograph's own top, never a fixed distance. Same clock discipline as the
ribbon — real `dt`, capped so a pause costs one frame. Measured through one
turn: per-frame moves 18.6, 16.1, 16.5, 11, 9.2 … monotone and eased; one
notch over the album lands `colY` on the next photograph's top to the pixel.

**No fixed cooldown fits both a mouse and a trackpad; the inertia tail is caught
by its shape.** A trackpad gesture is a push and then a tail — dozens of events,
each smaller than the last, that can run on for a second — and a cooldown long
enough for the tail (it stepped twice at 380 *and* at 480) makes a mouse spun
quickly lose every other notch (at 260, four notches 150ms apart stepped twice).
The gate is disarmed after a step and re-arms only on a *fresh* event: one after
120ms of quiet, or one at least as large as the event before it — a new notch or
a new push, never the decay of the last one. The cooldown is then only 120ms,
enough to outlast one notch's own burst from a smooth-scrolling mouse. Measured:
a 22-event decaying tail over 900ms steps once; four notches 150ms apart step
four times. The accordion and the shelf still use the plain cooldown.

**Measure one element through a turn, not "whichever is lit".** The first
per-frame check tracked the cover carrying `.is-open`, and at the moment that
class moved to the next cover the trace showed a 118px "jump" that no pixel
ever made. Track a fixed cover. And a press at y=850 to give the slide focus
landed on the presenter bar and re-mounted the page — the check's own doing, not
the slide's.

Torii's Organization Snapshot is the drift wall it always was, refilled
(2026-09-16): the 79 tiles it inherited from NGI's mirror — Technical Hub's
campus, its app, its team, under the two-colour name "Technical Hub / 10 Years
of Excellence" — went, and every photograph in `Downloads/TORII/Torii/Torii`
came in: 383 tiles across twelve categories (Events 148, Trainings 68,
Placements 57, Certifications 24, MOUs 23, NT Square 23 …), the category being
the folder each came from, so the wall's own interleave keeps any one subject
from stacking a column. Nothing about the wall's look changed — same columns,
tile size, tilt, drift. NGI has no snapshot row; NCET's still shows the name.

**The middle is the mark now, not the name.** `drift-wall` took three fields:
`logo` (a file under `/uploads`, the way the newer blocks carry theirs — not an
assetId, which this block otherwise insists on for tiles because a bare path
resolves against whoever serves the page), `brand` (what the viewer's tag says
when a tile has no category; it used to say "Technical Hub" for everyone), and
`plate`, the colour of the wall's ground and of the scrim the centre sits on —
one value, set on the root — which was NGI's deep green in the stylesheet and is
now a variable with that as its default. Torii's is
`#171514`, its ink warmed a shade so the mark's dark bar still reads on it.
`Downloads/TORI LOGO.png` is 1024px with the mark in its middle 482x504 on
transparency (93% of it clear — the grey a viewer shows behind it is the
viewer's); it is cropped to the mark plus its glow and written at 420px with
alpha kept, into `uploads/snapshot/`. On the slide it is 210px, about what the
64px title stood — six rows of tiles — and no more.

**383 originals are 99MB; the wall carries 17.** A tile is 230x150, so each is
re-encoded through the canvas to 560px wide at 0.82 — a little over twice the
tile at presenting scale — and goes up as an asset named `snapshot-<path>.jpg`;
a name already in the library is reused, so the script re-runs without
re-uploading. Folder names are NFKC-folded first (several arrive in Unicode
"mathematical bold" letters — 𝐒𝐂𝐈𝐍𝐎𝐕𝐀 — which fold back to plain text) and a
short list of spellings is corrected by hand (`Achivers day`, `Hackthon`,
`Sucess`); no caption is written that is not the folder's own name. The wall
draws each tile three times for its loop, so a count of `img` elements on the
slide is 1,149 for 383 tiles — measured all loaded, none broken.

Torii's Centers of Excellence carries the Torii mark at its hub (2026-09-16),
not Technical Hub's: `coe-wall.hubLogo` → `/uploads/snapshot/torii-logo.png`
(the same 420px alpha crop the snapshot wall uses) and `hubName` → "Torii
Minds", changed on Torii's block only by a one-off PATCH (backup
`db-before-coe-logo-torii-*`). NCET's hub still shows Technical Hub's mark and
NGI's its own wordmark. The hub plate is white, where the mark's orange frame
and dark bar both read; drawn at 116px inside the 190px disc.

`tools/crop-image.cjs` writes PNG when the output path ends in `.png` and JPEG
otherwise, and that choice is load-bearing for logos: a mark cut out of a
transparent PNG and re-encoded as JPEG comes back as a white rectangle, which on
the rail's dark green is a sticker rather than a mark. The JPEG path paints a white
ground first, because an untouched canvas encodes to black. `--max-width` scales
after any crop and carries the ratio through at 0.000% drift.

**`.pw-stage` must not have `scroll-behavior: smooth`.** PlacementWall scrolls that
element by hand on every wheel tick (`stage.scrollTop += e.deltaY`), and with smooth
scrolling on, reading `scrollTop` back gives the *current animated position* rather
than the target — so each tick of a trackpad flick added its delta to a value still
catching up, and every assignment restarted the animation. Measured: a flick asking
for 800px moved 138px of the 350 available, which from the outside looks exactly like
a wall that will not scroll. `overscroll-behavior: contain` does the edge containment
the smooth scrolling was never providing anyway.

Two things the gallery was getting wrong, found by measuring each tile's box against
its image's true aspect ratio rather than by looking. `.pw-tile` carried
`flex: 1 1 auto`, so a tile grew past the width the row solver had computed for it to
fill whatever the row had left — invisible on a full row, but on the leftover tail one
wide card was pulled from 1048px to the full 1560 while its height stayed put, and
`object-fit: cover` cropped the difference away. Measured 229% off true. These are
designed cards with a student's name and package set into them, so a crop takes a name
off: the solved width is now final (`flex: 0 0 auto`). And `solveRow` hardcoded
`full: true` on every row including the tail, so nothing could tell a row that reaches
the margin from one that does not; the tail now takes the height of the row above it
and is centred under it, instead of solving to fill 1560px and standing 589px tall
beside a row of 328px cards.

A new full-bleed block must be added to the `hasHero` list in `SlideView.js`, or
the slide draws its own section head above it and titles the page twice. That is
the visible half. The other half is that the head is 181 rows tall and sits *in
the flow*, so a root pinned to `--slide-h` then starts 181 rows down and runs the
same distance off the bottom of the screen — with the captions, which live at the
foot of the block, among what goes. `alliance-accordion` did exactly this until it
joined the list.

Two things a new section needs that nothing warns you about, both discovered on
Industry Alliances. A `layout.h` of 15 is the figure every full-bleed wall uses,
because a span includes its gaps — 15x28 + 14x16 = 644px, the canvas budget. At 22
the block reserved 952, the slide measured 1185 nominal rows against a 900-row
screen, and presenting quietly gave up filling and fell back to fitting with a
margin down each side. And an asset is stored under the filename it was uploaded
with, extension included, so a publish script that looks its own images up by the
bare name matches nothing and re-uploads the whole set on every run.

One trap before adding a section that scrolls internally: `.canvas-block > *` sets
`flex: 1`, and its `flex-basis: 0%` overrides `height` on the main axis. A
`min-height` root then grows to its content instead of letting a child scroll, and
FitSlide scales the slide down to fit. Use `flex: 0 0 auto` with `height` **and**
`max-height` — see `.ev-root`.

`.pw-root` had exactly this bug and it hid for a long time, because the presenting
rule below pins that root with `--slide-h` and `!important` — so the slide was right
in the room and wrong everywhere else. It only became obvious once Campus Events put
43 photographs behind it: the root measured 3068px, FitSlide drew the slide at
**0.294**, and the admin view was a postage stamp in the middle of the screen while
presenting looked perfect. If a section looks right presenting and tiny out of it,
this is the bug — measure `.fit-slide__inner`'s transform scale and the root's
`offsetHeight`, and check whether the root's computed `flex-basis` is `0%`.

That definite height must be `var(--slide-h, 860px)`, never a bare `860px`. **A
slide in presentation mode is not 16:9 — it is the screen's shape.** FitSlide gives
it `1600 × (screenHeight / screenWidth)` nominal rows, so a 16:10 display hands the
section 1000 rows where the admin canvas has 860, and a root pinned to 860 stops
140 rows short. The section still *looks* full-bleed and FitSlide still reports the
slide as filled — the dead band is inside it, which is why it survived so long.
Seven roots had it: `sw`, `pg`, `tw`, `ev`, `vr`, `cs`, `pw`.

A percentage cannot replace it. FitSlide measures with the slide's height cleared —
it must, or it reads back its own answer — and a percentage of nothing is `auto`, so
the root grows to its full content during the very pass that decides whether to
fill. Placements measured 1483 rows that way and stopped filling at all. So
FitSlide publishes two properties on `.fit-slide__inner` instead:

| Property | What it is | Use it for |
| --- | --- | --- |
| `--slide-h` | the slide's height in its own nominal px, **set only while filling** | a root that needs a definite height |
| `--slide-scale` | the transform scale currently applied | converting real px into nominal px |

Both are cleared before the measurement for the same reason the height is, so
neither can feed back into the decision that produced it. Unfilled, every root
falls back to the 860 it always had.

`--slide-scale` exists because **the deck bar is 83 *real* pixels whatever the
slide is scaled to** — 69 nominal at scale 1.2, 92 at 0.9. Any clearance written as
a flat nominal figure clears the bar on one display and leaves the controls under
it on the next. Presenting therefore defines
`--deck-bar-clear: calc(96px / var(--slide-scale, 1))`, and the sections whose own
content reaches the floor use it as `padding-bottom`. The older `bottom: 104px` on
`.coe-wall` and `.tw-wall` predates this and has the same latent bug at large
scales.

The bar floating over a full-bleed photograph is the design and it carries its own
scrim; over a card's caption or a student's tile it is just content covered up.
Only the second kind needs the clearance.

When measuring whether something is really under the bar, intersect its rect with
every ancestor that clips. Inside a scrolling wall a half-scrolled card still
reports its whole box, well past the clip, and every scroller reads as a collision
that is not there.

Related: a box sized by `aspect-ratio` off a percentage width contributes *nothing*
to intrinsic height, so `grid-auto-rows: auto` sizes to the rest of the card and
the picture overflows. Hand the row an explicit height.

## Nagarjuna Construction is three stacked layers (2026-09-24)

Built to the user's "Inside a Template System" reference, replacing the flat
tree of cards. `ncc-hero` (`NccHero.js`, `tools/publish-ncc.cjs`, CSS `.nl-*`):
a heading, a line and a three-row legend on the left, and on the right three
isometric plates on dashed construction lines, drawn with the shared
`isoArt` kit. NCC is on top with navy sides, NGI in the middle with orange
sides, and the bottom plate holds the five institution marks on small tiles.
Each plate is labelled off its right corner. The plates drop in top first,
then the lines, labels and legend arrive, and a slow orange light runs down
the front guides. Pointing at a layer lifts it and lights its label and legend
row, and the other layers dim. Plates are 280x190 with 220 between them, so
each overlaps the next by only ~15px, which is what makes them read as layers.

A press on a layer, its label, its legend row or → opens a sheet that grows
out of that plate (a FLIP):
- **NCC**: the mark large, `about`, and two ways down (NGI, the institutions).
  `about` states the hierarchy and nothing more; no facts about the company
  were supplied, so it is the first text to replace.
- **NGI**: the group's mark in a disc with a slowly turning dashed ring and
  `photos` (eight Infrastructure pictures, no text posters) on an ellipse
  round it. They arrive outward from the centre, float, and open in the
  lightbox.
- **Institutions**: one card per mark. Only an institution with an `href` is
  a button, and that is NCET → `#/o/technical-hub/ncet-profile` (the router
  resolves a key). The rest are not interactive.

→ walks NCC → NGI → Institutions, then turns to the next tab, which is
Profile of NCET. ← walks back and closes the sheet from NCC. Escape (capture
phase, stopped) and Back also close it. Measured presenting at 1600x900:
- root 900, stack bottom 753, sheet bottom 784 against the bar at 806;
- 0 off-palette colours on the stack and all three sheets, no console errors;
- all images loaded;
- the NCET card lands on Profile of NCET.

**Then two views and a premium index** (same day: the legend "looking normal…
not that level", and "in the NGI instead of the photos… the logos… two tabs
would be enough"). The left column's three bordered rows became `.nl-index`.
It has two stops on a dashed construction line that grows in. Each stop has:
- a knob;
- a small drawn plate in its layer's colours (`glyph()`, the `isoArt` kit);
- a small-caps kicker with its number;
- the name at 31px in the display face;
- an orange rule that draws out on hover;
- a round arrow that fills navy.

The sheet has **two tabs, NCC and NGI**. `viewOf` maps the three plates onto
the two views, so the institutions' plate opens NGI and hovering NGI lights
both plates. NGI's view is the group's mark in its disc, with the five
institution cards flying out of it to seats on an ellipse from the top left,
clockwise. They travel along dashed lines, and an orange light runs down each
line. NCET is first and the only button. `photos` left the publisher, but the
schema still takes it. → walks NCC, NGI, then Profile of NCET. Measured
presenting: 0 off-palette colours on the landing and both views, 6/6 marks
loaded, no console errors, and the NCET card lands on Profile of NCET.

## Liquid glass over a campus photograph (2026-09-24)

Built to the user's reference: a photograph behind the whole slide, with
frosted glass cards in front of it. The glass has a blurred fill, a bright
rim, a light catch along the top edge and white type; the chosen item is a
deeper glass, and the main button is solid white. It covers the five rows from
Nagarjuna Construction to Centers of Excellence.

- **A section may carry `backdrop`**, a path under /uploads, taken by create,
  update and duplicate. With one, `SlideView` adds `.slide--glass` and draws
  `.slide__backdrop` (the photo, `object-fit: cover`, under a
  `rgba(8,10,24,.52)` scrim) inside the slide. The media manifest preloads it.
- **Every rule lives under `.slide--glass`** at the end of app.css, driven by
  the `--glass-*` tokens. The glass is navy mixed with black at an alpha, plus
  white at an alpha. A slide with no backdrop is untouched, and
  `tools/apply-glass-backdrops.cjs --clear` takes every backdrop off.
- **Marks that need a light ground stand on white plates inside the glass**:
  the NCC mark panel, the NGI disc, the college cards, the CoE logos and the
  NGI chip. The drawn iso figures are white and grey, so they stand on the
  dark glass as they are.
- **The deck's `block-in` entrance is off on glass slides, and it has to be.**
  It fills `both` with opacity, and in Chrome an element holding an opacity
  animation is a backdrop root. Every card inside the block then blurred only
  the block, never the photo, and the glass showed the picture sharp. Measured
  by walking the card's ancestors for opacity, filter, will-change and
  animation; the one culprit was `.canvas-block`. These slides have their own
  entrances.
- **The turning course card is not frosted.** `backdrop-filter` does not work
  inside a 3D flip, so `.pgc-flip` is navy glass at 0.9.
- **The photographs are DEMO images** until the user sends each row's own,
  and they are set in `BACKDROPS` in the tool:
  - NCC: **the user's own now** (2026-09-24), the NCET campus from the air
    (`DJI_0806_2.jpg`, 5696 wide, re-encoded to 2400 as
    `uploads/Backdrops/ncet-campus-aerial.jpg`, 849kB). The gate and clock
    tower (`DSC08862`) was tried and rolled back on request, and is kept as
    `ncet-gate-clock-tower.jpg`;
  - Profile: a full hall;
  - Vision: the lab;
  - Programmes: a lecture;
  - CoE: a visit to a centre.

Measured: 0 off-palette colours on all five slides, no console errors, and
6.9ms median and 7.1ms p90 on each slide, which is the blank-page floor.

**The photograph is dimmed deep** (same day: "dim the whole photo and place our
content above… good and premium"). `.slide__backdrop img` takes
`brightness(0.62) saturate(0.7)`, and the scrim is `rgba(8,10,24,.58)` with a
navy vignette over it, darkest at the edges. The photo reads as a quiet ground
behind the content rather than as a scene. It applies to all five glass slides;
the dial is those two rules.

**Rolled back to the plain background** (2026-09-25: "roll back to the version
where we have the plain background"). `apply-glass-backdrops.cjs --clear`
emptied `backdrop` on all five rows, so no slide carries `.slide--glass` and
each is exactly as it was before the glass. Measured: 0 glass slides, and
Nagarjuna Construction's ground is #F6F6F6 again. Nothing was deleted: the
glass CSS, the `backdrop` field and the photos in `uploads/Backdrops/` all
stay, so a plain re-run of the tool (without `--clear`) brings the glass back.

## Profile of NCET carries the awarding bodies' own marks (2026-09-25)

"This information to be shown by logos… every logo need to look exactly same
size… good placement over the cards." The user's four files from Downloads are
filed under `uploads/accreditation/`, with the untouched originals beside them
as `raw-*.png`. NBA was cropped to its ink and NAAC to its round seal, both
with `crop-image.cjs` so the alpha survives; AICTE and UGC were already tight.
`tools/apply-profile-logos.cjs` sets one mark per card (`--clear` brings the
drawn figures back):

| card | mark |
| --- | --- |
| Autonomous College | AICTE; its line gained "Approved by **AICTE**", the fact the user's slide states |
| NBA Accredited | NBA |
| NAAC A+ Grade | NAAC, the seal |
| Recognised & Certified | UGC, between its chips |

- **A bento cell may carry `logo` and `logoAlt`.** With one, `BentoPanel`
  draws `logoPlate` in place of the figure.
- **Same size means same area.** Every plate is the same 226x164 box, and
  inside it each mark's width × height is held at `LOGO_K` squared (122²).
  A round emblem and a 2:1 wordmark therefore carry the same visual weight.
- **Measured:** AICTE 122x122, NBA 170x87, NAAC 122x122 and UGC 117x127, each
  √area exactly 122. All four plates sit inside their cards and all four
  images loaded.
- **Dials:** `LOGO_K`, `LOGO_MAX_W` and `LOGO_MAX_H` in `BentoPanel.js`, and
  the plate's box in `.bn-logo`.

## Located in Bengaluru, a cinematic tab after Vision & Mission (2026-09-25)

The user's old slide ("Located in Bangalore · IT hub of India · more than 25
thousand MNC companies") made cinematic, over their own photograph of the
skyline (`Downloads/software-companies-bangalore.webp`, filed as
`uploads/Bengaluru/skyline.webp`). It is a new block type, `city-hero`
(`CityHero.js`), with a new row keyed `bengaluru` and the pane icon `map-pin`.
`tools/publish-bengaluru.cjs` creates or updates the row and places it after
`vision-mission`.

The entrance runs like a film's opening:
- letterbox bars (46px, black) close in and stay;
- the photograph fades up and pushes in from 1.2x to 1.04x over 11s;
- the photograph is graded into navy, deepest behind the words and along the
  foot, with a warm orange breath from the top right and a faint grain;
- "Where we are" and "Located in" rise;
- "Bengaluru" (176px) arrives letter by letter, each letter rising out of a
  blur;
- an orange rule draws itself;
- "The **IT Hub** of India" rises;
- **25,000+ MNC companies** counts up from 2.5s over 2.2s;
- a pulsing orange pin reads "Bengaluru, Karnataka".

The figure is the user's own words and is never computed. Measured presenting
at 1600x900: root 900, the copy ends at 514, the foot sits 629–730 against the
bar at 806, the photo loaded, and the count lands on 25,000. p90 was 7.1ms
through the entrance, the blank-page floor. 0 off-palette colours, no console
errors.

**The photograph was swapped on request** (same day) for an iStock preview the
user linked: `uploads/Bengaluru/business-towers.jpg`, 612x408, whose EXIF
reads "Business towers", copyright Nikada. The Bengaluru skyline stays as
`skyline.webp`; set `photo` back in the publisher to restore it. Two things to
know about the swap, both told to the user:
- **It is a stock preview.** Using it in a presentation shown publicly needs
  a licence from iStock, and at 612px it is soft at full-slide size; the grade
  and the push-in hide most of that.
- **It does not appear to be Bengaluru.** The towers look like London's
  Canary Wharf, on a slide that says "Located in Bengaluru".

**Then the user's own higher-resolution copy of the same towers** (same day,
`Downloads/new img.png`, 1672x941, 2.6MB) replaced the 612px preview. It was
re-encoded to JPEG under a new name, `uploads/Bengaluru/business-towers-hd.jpg`
(461kB), because a replaced file keeps serving its old bytes for an hour.
Measured: loads at 1672 wide, count lands on 25,000, no console errors. The
two earlier photos are still in the folder.

**Then plain, with a gradient** (same day: "remove where we are… I don't want
to see any orange lines… just plain text… add some gradient"). The block
carries no `kicker` and no `accent`, so the tagline is plain white. The orange
rule under the name is hidden, as is the divider beside the figure. The name
and the figure are filled white into orange, top to bottom
(`background-clip: text`); the gradient is vertical so each letter of the
letter-by-letter entrance carries the same ramp. **`background-clip: text`
paints only inside the element's box**, and the 0.92 line-height cut the g's
tail and turned the comma in 25,000 into a full stop. The box is extended by
`padding-bottom` and the layout given the space back by an equal negative
margin. The pin keeps its orange disc; it is a mark, not a line.

**Then plain white with a fade from the bottom** (same day: "the plain white
looks good… just give a fade out animation from the bottom"). The gradient
fill is off and the letter-by-letter rise is gone. Each line ("Located in",
"Bengaluru", the tagline, the figure) is revealed by a soft edge rising
through it: a `mask-image` 250% tall, opaque at its foot and clear above,
slides from its clear part to its opaque part (`ch-rise-in`, 1.4s), and the
lines follow one another from 0.6s to 1.9s. The pin rises without a mask.
**A mask clips to its element's box just as `background-clip` does**: it cut
the g's tail, the comma and the pin's pulse ring, and left a box where it cut
the letters' shadow. The masked boxes are padded below with the space given
back, and the shadow is off. Measured: all whole, the count lands on 25,000,
no console errors.

**Rolled back to the original entrance, and aligned optically** (same day:
"roll back to the older version… alignment of the text… aligned
perfectly"). The gradient and fade passes are gone from app.css and replaced
by one block that keeps only the plain white, the hidden rule and the hidden
divider. The entrance is the original one: the name's letters rise out of a
blur and the other lines rise in (measured at 1.9s: letter opacities 0.87 down
to 0, `ch-letter`).

- **Optical alignment, measured with `measureText`.** A font's side-bearing
  grows with its size, so lines set at x = 110 inked at 112 ("Located in"),
  120 ("Bengaluru") and 114 (25,000). Each is pulled back by its own bearing
  in em (−0.042, −0.057 and −0.036). All four lines now ink at exactly
  x = 110.
- **The foot row is centred**: the figure, its label and the place line all
  sit at y = 735.6; the place line had sat 18px low.
- **The name's bottom margin is 40px**, so the g's tail clears the tagline by
  26px; it had nearly touched.

## Executive Summary's film plays again, with the Bengaluru opening (2026-09-25)

**The film was not playing because its file was not here.** The hero points at
`uploads/ncet-brand-film-19042026-6fa9b9e67ed24b08.mp4` (558MB), which is in
`.gitignore` (GitHub refuses files over 100MB). This folder was cloned from
the Torii repository, so it never had the file, and the server answered 404.
It was copied byte for byte (558,046,809) from
`HR Conclave Presentation/backend/uploads/`, which was left untouched; the
source original is `Downloads/NGI/NGI/NCET BRAND FILM_19042026.mp4`. **Any
fresh clone or deploy of this folder has the same hole**: copy that file into
`backend/uploads/` by hand. It is also not fast-start: its `moov` atom sits
after 557MB of `mdat`. Chrome copes by fetching the end with a range request,
and a host serving over a slow link would want it re-muxed with
`-movflags +faststart`. Measured: served 206, the film playing (4.66s → 6.16s
over 1.5s), not paused, no media error.

**Then the Bengaluru tab's opening on it** (on request: "that exact kind of
entrance animation and the text animation… and the black box"). A hero may
carry `cinematic` (on the `hero` block and on a `paper-tabs` hero tab), and
`tools/apply-exec-cinematic.cjs` sets it on the film tab (`--clear` unsets
it). `HeroBox` then:
- adds `hero--cinematic`, the city-hero letterbox bars (`.ch-bar`) and the
  grain;
- splits the heading's rich copy into words of letters in place, so each
  letter keeps its `[gold:…]` span colour and no line breaks inside a word.

The CSS reuses city-hero's keyframes:
- the kicker rises at 0.7s;
- the heading's 40 letters rise out of a blur from 1.1s, 30ms apart;
- the paragraph rises at 2.5s;
- the film pushes in from 1.14 times its own `--hero-zoom` over 11s (the
  keyframe multiplies the variable, so the zoom that hides the film's baked
  bars is kept).

Content and controls stand inside the bars; the paragraph ends 62px above the
bottom bar. Every other hero is untouched. Measured: p90 7.1ms with the film
playing, no console errors.

## The opening order (2026-09-25)

"First executive summary, after that where we are located, after that the
hierarchy tab, after that from there you know what to do." The deck now opens:
1. Executive Summary;
2. Located in Bengaluru;
3. Nagarjuna Construction (the hierarchy);
4. Profile of NCET, which the hierarchy's NCET card and its → spill both
   lead to;
5. Vision & Mission;
6. then Academic Programmes and the rest, unchanged.

Set through `/orgs/technical-hub/sections/reorder` (backup
`db-before-reorder-*`). **Both publishers were re-anchored so a re-run
cannot undo it:** `publish-bengaluru.cjs` now places its row after
`company-profile`, and `publish-ncc.cjs` after `bengaluru`. Measured
presenting: ↓ walks those five in that order, and → on the hierarchy opens
NCC, then NGI, then lands on Profile of NCET.

## Located in Bengaluru has a sub tab: 130 Acres (2026-09-25)

"In the located in Bangalore tab I want you to add another sub tab… 130 acres
of campus… use that image… the same entrance animations." `city-hero` now
takes `scenes[]`: the block is the first scene, and each scene has its own
`lead`, `title`, `tagline`, `photo`, `place`, `stat` and `tabLabel`.
`CityHero` rebuilds a scene each time it is shown, so its entrance (photo
push-in, lines rising, the name letter by letter out of a blur, the count)
plays again. The outgoing scene fades over the incoming one and is removed.
The letterbox bars close once and stay.
- **Moving between scenes:** → walks the scenes through `slideSteps` and then
  turns the tab; ← walks back. Pills top right (`.ch-tabs`, the current one
  solid white, no lines) name the scenes and jump to one.
- **The second scene:** "Spread across / **130 Acres** / of campus" over the
  user's aerial photograph (`ncet infrastructure/College Blocks/DJI_0806_2`,
  already filed as `uploads/Backdrops/ncet-campus-aerial.jpg`), pin
  "NCET, Bengaluru". The figure is the user's own words.

- **Alignment is now measured on the slide, not fixed in CSS.** The em
  pull-backs tuned to the B of Bengaluru pulled the 1 of 130 about 4px too
  far. `align()` measures each line's first glyph with `measureText` in its own
  font and sets the pull-back; every line of both scenes inks at x = 110.
- **Trap: an empty field is an empty string after the schema.** A missing
  `lead` is stored as `''`, and the component's "`''` means no lead" check
  dropped "Located in" from the first scene. The publisher now states
  `lead: 'Located in'`, and a lead is drawn only when it has text.

Measured presenting: → from Bengaluru shows 130 Acres with its pill lit, one
scene left in the DOM after the fade, the photo loaded at 2400. → again opens
Nagarjuna Construction, and ← returns. No console errors.

## Legacy & Infrastructure is a streaming home page (2026-09-25)

Built to the user's reference (a streaming site's home: the title playing full
screen, its name large at the left, a row of other titles edge to edge along
the foot): "this Netflix theme… same as this… smooth… full screen". A new
block type, `stream-gallery` (`StreamGallery.js`,
`tools/publish-infrastructure-stream.cjs`), replaced the tilted wall, which is
one restore away in `backups/db-before-infra-stream-*`.

- **The big screen.** The current category's photographs crossfade every
  2.8s (a 1.2s fade), each with a slow push-in (1.08 → 1 over 9s). Every
  photograph is its own layer, and the old one is removed once the new is up.
  At the left, over a navy grade: the category (kicker "Campus
  Infrastructure"), its name at 96px, "n photographs", and a thin white
  progress strip marking the photograph showing. The brand sits top left and
  "02 / 14" top right. A film (`.mp4`/`.webm`) plays muted in the same place.
- **The trade.** The row holds every category but the one playing. Pressing
  a card fades that category up on the big screen, and the category that was
  playing fades into the card's slot. Both halves are crossfades; nothing
  slides. The words rebuild so their entrance replays. The row scrolls with
  the wheel and keeps a traded slot in view. → trades with each slot in turn
  (13 presses) and then turns the tab; ← undoes the last trade.
- **The categories.** Two new ones come first, named after the user's
  high-resolution folders in `Downloads/ncet infrastructure`: **College
  Blocks** (10) and **NCET Infrastructure** (9), re-encoded from 4032–7008px to
  2400 under `uploads/Infrastructure/college-blocks/` and
  `…/ncet-infrastructure/`. Then the wall's twelve, as filed. 14 categories,
  65 photographs.
- **Measured presenting at 1600x900:** the photo changes 01 → 02 on its own,
  with one layer left after the fade. The trade swaps NCET Infrastructure and
  College Blocks both ways. The row sits at 614–804 against the bar at 806,
  and the words end at 570. 13 of 13 cards loaded; p90 7.1ms; no console
  errors.
- **Told to the user:**
  - the twelve older categories' photographs are small (284–960px) and some
    carry burned-in captions, so they are soft full screen next to the two new
    folders;
  - a category is still called **"100-Acre Campus"**, which disagrees with
    the Bengaluru tab's new "130 Acres".

**Then slower, dots, and truly full screen** (same day: "moving a bit fast,
slow them… don't say how many photographs… just small dots… I want to see
the full screen photos… drag [the row] down… if I go to the end of the screen
they should pop up… after some time they disappear").
- **Timing:** each photograph holds 5s with a 1.8s crossfade (`HOLD`/`FADE`,
  and `.sg-layer`'s transition), and the push-in runs 12s.
- **Dots:** the count in words and the numbers on the cards are gone. Small
  dots stand one per photograph, and the lit one, a short white pill, moves
  along.
- **The row waits below the frame.** The pointer in the bottom fifth of the
  slide adds `.is-rail` and the row slides up. Leaving the row, or choosing a
  card, lets it slide away after `RAIL_IDLE` (2.6s); a chosen card hides it
  even with the pointer still on it, after the swap has been seen. A →
  trade brings it up the same way. The words drop with the row
  (`translateY(--sg-rail-h)`), so nothing floats where it was.

Measured: row top 828 against the slide's foot at 819 (hidden). After a
bottom-edge pointer move it is at 669 (up). A card click swapped in NCET
Infrastructure and the row was gone 2.6s later. The lit dot moved from 0 to 1
after 5s; no count text anywhere.

**Then responsive, not timed** (same day: "after I'm removing my hover… it
was a bit lag… if I move my mouse away it should hide… if I move my mouse to
that it will appear"). The row follows the pointer with no mouse timers. In
the bottom band (the bottom fifth, or anywhere over the row once it is up) it
rises at once. Anywhere else, or off the slide, it goes at once, including
straight after a card is chosen. Only a → trade, which has no pointer to
follow, shows the row for `RAIL_IDLE` and lets it go. The slide is 0.32s, down
from 0.7. Measured: up on entering the band, still up while picking, hiding
the instant the pointer leaves and fully out of sight within 350ms, and down
at once when the pointer leaves the slide.

**Then the user's own categorised set** (2026-09-25, `Downloads/NCET UPDATED`:
"put all those photos there by category wise… if any video is there, prefer
the video to play first… if only photos, whatever photo has the clarity and
looks great and premium first"). Six categories replace the fourteen, which
overlapped with this set at lower resolution: **Campus & Hostels** (film + 15),
**AI Labs** (film + 12), **Labs** (23), **Canteens** (8), **Gym** (4) and
**Sports** (3), under `uploads/Infrastructure/ncet-updated/`, whose `map.txt`
names each source file. The photographs are re-encoded to 2400 wide. The
openers were chosen by eye from contact sheets, and the rest follow in folder
order, with the small captioned posters (hostels 12–15 and canteens 05–08,
380–650px) last. AI Labs 08 was a byte-for-byte duplicate and is left out.
- **A film plays once, whole, then the photographs take over.** `tick()` sets
  no timer on a film; its `ended` advances the category, and a film that
  errors gives way after one `HOLD`. Both handlers check that the category is
  still the one showing when they fire. Cards show the category's first
  photograph, never the film.
- **The films were not fast-start** (moov after the media), and there is no
  ffmpeg. `tools/mp4-faststart.cjs` moves `moov` ahead and shifts every
  `stco`/`co64` offset; it copies a file that is already fast-start as it is.
- **Both films carry 131 rows of black top and bottom** (a 2.34:1 picture in
  1920x1080), so `.sg-layer.is-film .sg-layer__media` takes `scale: 1.33`,
  which composes with the push-in's `transform`.

Measured: the Campus & Hostels film plays on arrival (3.7s → 5.2s over 1.5s,
33s long). Seeked to its end, it hands over to `campus-hostels/01.jpg` with the
second dot lit and one layer left. Trading in Labs opens on `labs/16.jpg`, and
trading in AI Labs starts its film. All 5 cards loaded.

**Then the user's order, with Hostel Life on its own** (2026-09-25: "the first
tab is going to be campus infrastructure… don't merge hostel life and
infrastructure"). The order is: Campus Infrastructure (the `college-blocks/`
set from their College Blocks folder, opening on the DJI_0806_2 aerial),
Labs, Wi-Fi Enabled Campus, AI Labs, Refreshments (the canteens), Sports,
Gym, Hostel Life. Hostel Life is the hostel film, then the two rooms, the
evening shot and the four hostel posters. **Wi-Fi Enabled Campus has no
photographs yet.** It is in `GROUPS` with no items and is filtered off the
slide, so its photos drop into that place when they arrive. The kicker is now
"Life at NCET", because "Campus Infrastructure" as a kicker repeated the first
category's name. Measured: 7 categories, the cards in that order and all
loaded, and Hostel Life starts its film.

## Placements and Student Achievements take the streaming layout (2026-09-25)

"Apply the Netflix theme for the students achievements and placements… if we
are having vertical photos… arrange those side by side till it fills our
screen… the remaining photos we'll show later… with a nice decent gap."
Both rows are now `stream-gallery` blocks with **`fit: 'rows'`**, published by
`tools/publish-stream-rows.cjs`. The tool reads the categories off the
blocks they replace (the placement wall and the story wall), so nothing is
retyped. On a re-run it reads them from the earliest `db-before-stream-rows-*`
backup, which holds both old blocks whole.

- **Placements:** Placement Journeys (the 3 banners), then **All Placements**
  (all 40 company cards together, 13 pages of four), then one category per
  company (22), kicker "Placed at". 24 categories.
- **Student Achievements:** one category per achievement. The ones with more
  photos come first, and the folder called "Student Achievements" comes after
  them because the brand already says that. 9 categories.
- **A screen is a page.** Photographs stand side by side at one height,
  filling the 1460-wide box with an 18px gap, and each keeps its own shape
  (0 crop, measured). The pages crossfade on the same `HOLD`, one dot a page.
  `pack()` works in nominal px (box 1460x510). A photograph joins a page until
  the justified row fits the box's height; the page then closes on whichever
  option covers more of the screen, with the photograph or without it. A
  banner of 1.9:1 or wider stands alone. A last page that cannot fill
  borrows from the start of the category. A category too small to fill even
  once stands centred at full height. Behind the page, a blurred, dimmed copy
  of its first photograph fills the screen.
- **CSS justified row:** `flex-grow` = ratio × 100 with `aspect-ratio` = ratio,
  and the row's width capped by `100cqh × Σratio + gaps` (the page box is a
  size container). **The × 100 matters:** flex only shares out a fraction of
  the free space when the grow values sum below 1, so a lone 0.8 portrait came
  out at 80% size.
- The words are smaller in this mode (the title 50px, at most two lines), so a
  long achievement name fits under the page. The page box ends at
  `--deck-bar-clear + 190px`.
- **The schema:** `fit` ('cover' | 'rows'), item `w`/`h`, a name up to 120
  characters, 80 items and 30 groups. The server was restarted for these.

Measured presenting at 1600x900: page box 70,104 1460x510. All Placements has
four cards of 352x439 edge to edge. A lone portrait (Arshith) is 408x510,
centred. The internship pair is 500 + 876 at 510 tall. Every shot's ratio
matches its file (1.000), and the words start at 676, below the page's foot
at 614. Legacy & Infrastructure is untouched (`fit` defaults to 'cover').

**Then the Located in Bengaluru opening on all three streaming tabs**
(2026-09-25: "whenever a video starting, whenever a photo is entering,
whenever we are changing… one category to another… I want that entrance
animation… don't miss that"). This applies to Legacy & Infrastructure,
Placements and Student Achievements. `StreamGallery` reuses the city hero's
own pieces (`.ch-bar`, `.ch-grain` and the `ch-push`, `ch-fade`, `ch-up` and
`ch-letter` keyframes), so the two cannot drift apart.
- **The letterbox bars** close in once (on screen by about 1s) and stay. The
  brand moved down to 66 to clear the top bar. The row, the words and the page
  box now stand on `max(--deck-bar-clear, 46px)`, the bottom bar.
- **Every photograph and film** fades up and pushes in from 1.2 to 1.04 over
  11s, as Bengaluru's photograph does. This includes each new photo on its
  5s turn and a film as it starts. In `rows` mode the page fades up and its
  photographs rise one after another (0.14s apart). Each photograph pushes in
  from 1.14 inside its own frame and ends at its true size, so nothing stays
  cropped.
- **Every category's name** is rebuilt as letters in unbreakable words, each
  rising out of a blur (`ch-letter`), with the kicker and the dots rising
  round it. The step is `min(0.07s, 1.3s / length)`, so a long achievement
  name lands as fast as a short one. `--sg-t0` is 1.1s on arrival (after the
  bars) and 0.25s on every change after that.
- **Two traps hit here.** First, `\s` written through a heredoc into a
  template lost its backslash, and the page split names on the letter s
  ("ECE tudent wonFir t…"). That is the exact trap recorded earlier in this
  file, so edit regexes with the Edit tool. Second, `replaceChildren(null)`
  prints the word "null", so a one-page category's missing dots are now
  filtered out.

Measured presenting: bars at scaleY 0.9 at 0.9s and 1 after. The title's
letters are at 0 at 0.9s and 0.86–0.98 at 2.1s. Straight after a trade they
are at 0.18 and 0, landed by 2.3s. A new photo reads scale 1.19 at 0.3s and
1.12 at 1.8s, and the next one starts again at 1.2. All 8 achievement names
render whole with no "null". The frame time is 34.6ms median on all three
tabs, the same as a blank page on this instance (its floor).

**Then a landing before the gallery: "Life at NCET"** (2026-09-25: "every
photo to scroll on the screen… like entering into a cinematic movie…
premium and minimal… if I click that button then only I should get into
this tab"). A `stream-gallery` may carry `intro` { kicker, title, button,
photos ≤80 }. Legacy & Infrastructure's is kicker "Legacy & Infrastructure",
title "Life at NCET" (the user's words) and button "Explore the campus".

**What it draws.** 59 photographs, dealt round the categories in turn, drift
in four rows on a plane tilted away from the viewer
(`rotateX(24deg) rotateZ(-7deg)`). Alternate rows run the other way, each lap
taking 110–152s. The plane arrives out of a blur and a push-in, under the same
letterbox bars. The name rises letter by letter and the white button rises
after it. A navy radial grade holds the words.

**Entering.** Pressing the button or → flies the plane at the viewer
(`si-fly`, to scale 2.6) as it fades. The gallery is only started (`start()`)
650ms in, so its first photograph and letter-by-letter name arrive as the
landing clears, not behind it. The gallery's brand, words and row are
`visibility: hidden` until then, and its pointer band is ignored. ← on the
landing leaves the tab.

**Thumbnails.** The drifting rows use 720px copies under
`uploads/Infrastructure/thumbs/` (4.1MB for 67), not the 2400px originals.
118 tiles decoding 2400px originals would be close to a gigabyte of bitmaps.
The captioned posters are left out.

Measured presenting: 118 of 118 tiles loaded; the title at 454,352 693x143;
the button at 679,539. After one →, the landing reads 0.87 at 300ms, 0.30 at
700ms, 0.03 at 1.2s and is gone by 2.6s, with the plane scaling 1.06 → 1.76
→ 2.54. The gallery opens on Campus Infrastructure and the tab does not turn.
Frame time on the landing is median 7.0ms and p90 13.7 against a blank floor
of 6.9, with 0 frames over 20ms.

**The CS film moved from AI Labs to Labs** (2026-09-25, on request). It is
`ncet-updated/ai-labs/film.mp4`, the file left where it was, and it now plays
first in Labs. AI Labs opens on its AI Ready Engineer lab photo. Measured:
choosing Labs starts the film (1.46s in, playing).

## AI Ready Engineer, redrawn in the deck's own theme (2026-09-25)

"Redesign that AI ready engineer tab entirely… same information… our color
theme… our icons… entrance animations, hover effects." The content is the
stored `course-deck` block, untouched. `theme: 'ngi'` on it selects
`AiEngineer.js`; without it, the original `CourseDeck` draws the same data
(`tools/apply-ai-engineer-theme.cjs`, `--clear` to go back).

**The seven chapters:**
1. **Cover:** the programme's mark, eyebrow, "AI Ready / Engineer" at 108px
   letter by letter, an orange rule drawing itself, the standfirst, and the
   two stats counting up. The credential sits on a navy plate with an orange
   seal, and the partners are the official lockups from `uploads/Claude/`. On
   the right, a drawn **AI chip** assembles on a dotted board: navy package,
   orange core, pins and traces, with construction guides. It then floats.
2. **Why it stands out:** 6 cards, 3×2.
3. **The curriculum:** 16 module tiles, 4×4, each with a line icon from
   `icons.js`. Hover turns a tile navy with its icon orange.
4. **Student benefits:** 4 rows beside the certificate, which stands turned
   in perspective and squares up on hover.
5. **Who teaches it:** 10 portrait cards on dotted navy-tint plates. On hover
   the plate goes navy and an orange bar draws.
6. **College benefits:** 4 tall cards.
7. **The close:** "Step In. Stand Out." letter by letter, the two stats
   counting, the tool pills and the contacts.

**Every card's fact is a drawn figure** from the shared kit. BentoPanel's
`FIGURES` (now exported) supply college, certificate, medal and layers. Six
new figures are in `AiEngineer.js`: chip, clock, document, users, grid
(platform) and code (laptop). Each assembles with the `.pgc-part` motions.
`FIG_FOR` maps the stored icon names onto them. Each chapter's eyebrow is its
ghost title (`ghostTitle`), with the crisp navy heading in front.

- **Hover:** a card lifts and the rest dim to 0.5.
- **Moving between chapters:** a rail of dots on the right edge names each
  chapter on hover and jumps to it. → walks the chapters and then turns the
  tab.

**Trap: the course-deck schema had no `logo`.** The programme's mark had been
written straight into the store, so the first PATCH through the route dropped
it. The schema now carries it and the tool restores it. A diff against
`db-before-ai-engineer-theme-*` showed nothing else changed but empty
defaults.

Measured presenting at 1600x900: every chapter's content ends at 776 against
the bar at 806, with 0 clipped boxes. 3/3, 1/1 and 10/10 images loaded. The
colour audit finds 0 off-palette colours on all 7 chapters (2,441–3,930
colours read). → steps 1…6, and the 7th press opens Platforms. Frame time is
6.9ms median and 7.0 p90, the blank floor.

**Then four slides, as the HR Conclave deck has them, plus "Why it stands
out"** (2026-09-28: "whatever stuff we have shown in the AI Ready Engineer
[of HR Conclave] I want reflected here… in our theme… only four slides… the
certification badge in the modules… add the GitHub badge also").
`tools/publish-ai-engineer-hrc.cjs` builds the block. It reads the cover and
two frames from `../HR Conclave Presentation/backend/data/db.json` (Torii's
row) and keeps our own "Why it stands out". Backup:
`db-before-ai-engineer-hrc-*`.
1. **Cover (HR Conclave's):** Offline · Classroom Training, 50+ AI tools &
   platforms, 300+ Hours of Training. No credential plate. The partners are
   the Claude, OpenAI and Sarvam lockups.
2. **The curriculum:** 16 modules beside a white **Certifications** panel
   holding the Claude Certified Associate and GitHub badges.
3. **Why it stands out:** the six cards in two columns, beside the same panel.
4. **Claude Certified Architect Team** (HR Conclave's title), with the
   Architect badge beside the heading.

The split, the campus benefits and the close are gone.
- **A frame may carry `badges` [{ src, alt }] ≤3** (new in the schema); the
  single `badge` still works and is what the team frame uses.
- **The GitHub badge** is `certifications/badges/github-foundations-certification.png`,
  the only GitHub credential badge in either deck. Its artwork reads
  **"GitHub Admin · Certification Program"** despite the filename; swap the
  path in `GITHUB` in the tool if the student credential is another one.
- **No file needed copying:** every Claude and Sarvam file was already
  byte-identical in both decks' `uploads/Claude/`.

Measured presenting: all four slides end at 776 against the bar at 806, with
0 clipped boxes and every image loaded (4/4, 2/2, 2/2, 11/11). → walks 1, 2,
3 and the fourth press opens Platforms. 0 off-palette colours on all three
chapters.

**AI Ready Engineer moved to straight after Academic Programmes** (2026-09-28,
on request), through `/orgs/technical-hub/sections/reorder` (backup
`db-before-reorder-are-*`). The shown order is: Executive Summary, Located in
Bengaluru, Nagarjuna Construction, Profile of NCET, Vision & Mission, Academic
Programmes, **AI Ready Engineer**, Centers of Excellence, Industry Alliances,
Legacy & Infrastructure, Student Achievements, Placements, Campus Events,
Video Gallery, Platforms. Governance Council and Certifications are still
switched off by `HIDDEN_ROWS`.

**NGI's view now carries the society's leadership** (2026-09-28: "those four
members' photos… while presenting the NGI logo… the four members' photos need
to be highlighted with the NGI logo, and the sub branches the second
highlighted thing"). The four are from the HR Conclave deck's Governance
Council › **Profile of the Society** page (a `council-grid`): Sri J V Ranga
Raju (Chairman), Smt Sridevi Ranga Raju (Founder Member), Sri J Chaitanya Varma
(Secretary) and Smt Bhanu Chaitanya (COO), Nagarjuna Education Society. Their
assets are re-encoded to 900px JPEG under `uploads/ncc/leaders/`.
`ncc-hero` gained `society` and `leaders` [{ name, role, photo }] ≤6, and
`publish-ncc.cjs` writes them. With no leaders, the NGI view falls back to the
old orbit of institutions.

`societyView()` in `NccHero.js` builds it:
- **First highlight:** the NGI mark in its disc (262px, the dashed ring
  turning) between the members, two either side. Each is a 212px white photo
  plate (the portraits have white grounds, not cut-outs) over a navy name band,
  with the role in pale orange on navy. They rise from the mark outward, each
  photo pushing in. Hover lifts one, widens its orange rule and dims the rest.
  "Nagarjuna Education Society" sits under them.
- **Second highlight:** a tree down to the five institution cards. It is plain
  lines, not a stretched SVG, because a dash on a `preserveAspectRatio="none"`
  stroke cannot be drawn evenly. Each drop is placed on its column's exact
  centre, `(100% − (n−1)·gap)/n · (i+½) + i·gap`. The trunk draws down, the
  rail opens from the middle and the drops fall in turn, then an orange spark
  runs down the trunk and each branch. NCET's card is still the only button,
  and its "Open profile" pill sits on the card's top edge, clear of the
  mark's lettering.
- **Class trap:** `.nl-lead` was already the slide's lead paragraph, so the
  member cards are `.nl-ldr`.

Measured presenting at 1600x900: members 212x304 at y 121, the disc centred at
x 800, the drops at 242/521/800/1079/1358 against card centres at the same five
x values, the drops ending at 633 where the cards begin, and 10/10 images
loaded. 0 off-palette colours with the view open. → walks NCC, then NGI, then
Profile of NCET.

**Then the hierarchy's views take the whole slide, with no card** (2026-09-28:
"remove that [card] and use full screen… don't add another card over the
card… neatly place everything"). The NCC and NGI views used to open on a white
sheet 40px in from each edge, grown out of the pressed plate (a FLIP) over a
scrimmed landing. The sheet is now the full slide, transparent, so each view
stands on the slide's own pale dotted ground like every other tab:
- the landing fades out entirely (`visibility: hidden`) and the scrim is gone;
- the view arrives with a 0.985 → 1 settle instead of the FLIP, whose code is
  gone from `show()`;
- Back and the NCC / NGI switch stand at the top, the switch on a white pill;
- the NCC logo is one white plate on the ground;
- the NGI view is larger: members 236x331, the disc 286.

All of it clears the presenter bar through `--deck-bar-clear`. Measured
presenting: sheet 0,0 1600x900, the board hidden, members y 104–435,
institutions y 658–774 against the bar at 806. Back returns to the landing.
→ walks NCC, then NGI, then Profile of NCET. 0 off-palette colours.

## Placements full screen, and every YouTube film plays when opened (2026-09-28)

**Placements' photos take the whole slide** ("I want the photos full
screen… I don't want them placed in the middle… maximum photos"). A
`stream-gallery` may carry `full` (schema: Boolean), and
`publish-stream-rows.cjs` sets it on Placements only.
- **The page box** is the slide less 20px a side, between one slim line of
  words at the top (y 56) and the bottom bar: 1560x676 presenting. `pack()`
  uses those numbers, so a page holds three company cards instead of four
  smaller ones.
- **The words** are the kicker, the name at 32px and the dots in one line.
  The count stays top right, and the brand and the big title are not drawn.
- **Measured presenting:** page 20,108 1560x680. All Placements pages are
  three cards of 508x635 (they were four of 352x439), the Placement Journeys
  banner is 1360x680, a lone portrait 544x680, and every ratio is 1.000.

**The Video Gallery's films did not play** ("the videos were not playing…
make sure they are playable when I click"). All 36 are YouTube embeds, and
the embed asked for `autoplay=1` **with sound**. A browser refuses that, so
each film opened on YouTube's own play button and seemed dead. A real click
on that button did play it; nothing was covering the frame (hit-tested).
- **Every embed now starts `mute=1`**, which no browser refuses: the film
  deck (`filmStage.js`, used by the Video Gallery and video resumes), Centers
  of Excellence, `ProgramDeck` and `TestimonialWall`.
- **Then the sound is asked for.** `videoControls` waits 2s after the frame
  loads (sending `playVideo` if the clock has not started), then unmutes. It
  samples the frame's reported clock twice, 800ms apart. If the browser
  paused the film for asking (clock stopped, or `playerState` 2), it mutes
  and plays again, and the bar's sound button is one press away.
- **"Playing" is read off `currentTime`** from `infoDelivery`; YouTube sends
  `playerState` only sometimes, and the first cut that relied on it never
  unmuted.
- **Measured in headless Chrome:** opened with no real click, the film plays
  (clock 0.3 → 6.7s) and ends muted, as the browser requires. Headless keeps
  sound off even after a real click; a normal browser allows it after the
  click that opened the film.

## Platforms is the HR Conclave deck's IT Development showcase (2026-09-28)

"Whatever we use for HR Conclave for the platforms… named IT Development…
I want that theme, the entire theme, here." NGI's Platforms row now holds a
`project-showcase` block (`tools/publish-platforms-showcase.cjs`) instead of
`platforms`; the old block is whole in `db-before-platforms-showcase-*`.
- **The same design, not a port:** `ProjectShowcase.js` is byte-identical in
  both decks, and the `.ps-` rules differ only in colour. This deck's copy went
  through the five-colours pass, so the files, the Open Website button and the
  name behind the rig are navy and orange (colour audit: 0 off-palette).
- **The content is HR Conclave's, read from its store:** the eight products
  (MYNA, AI Engineer LMS, TAG, Loop, AI Anchor, Hibi, Torii Minds & JPath,
  OwlCoder) with their copy, logos (`Showcase/logos/`), screen recordings
  (`platforms/*.mp4`), live sites and demo logins. The logins are carried and
  never drawn. Every file was already in this deck's uploads.
- **The brand is this deck's:** the Nagarjuna emblem the rail uses
  (`ngi-mark-*.png`), "Nagarjuna Group", with the row's own title
  ("Platforms") behind the rig when no file is open.

Measured presenting: 8 files, 9/9 marks loaded idle and 10/10 with a file
open. → opens MYNA, and its recording plays (3.0s in, not paused). The dock
ends at 802/790 against the bar at 806. → walks the eight and the ninth press
leaves the tab.

**Then redrawn in this deck's own theme, with only its own five products**
(same day: "you have copy pasted the entire thing… I want only those
projects… I don't want the colour thing… redesign that using our theme").
The HR Conclave showcase is off the row (whole in `db-before-platforms-ngi-*`).
`tools/publish-platforms-ngi.cjs` restores the row's own `platforms` block from
`db-before-platforms-showcase-*`, with its five products: MYNA, OwlCoder,
Torii Minds & JPath, AI Engineer LMS (Portal/Admin) and TAG (Portal/Admin),
with their lines, recordings, sites and logins. It sets `theme: 'ngi'` (new in
the schema), which `PlatformsNgi.js` draws. The one content change: each logo
is the product's own file from `Showcase/logos/`, because three of the old
`platform-logos/` paths never matched a file.

The design is the bento pages' vocabulary:
- **Behind:** the pale dotted ground, with "Built to Deliver" as the ghost name.
- **Left:** five white numbered cards, each with its logo plate, name and line.
  The chosen card takes a navy edge and bar, slides out 10px and lights its
  arrow orange; hover lifts the others.
- **Right:** one navy browser window (grey dots, the first orange, and the
  host in the address pill) playing the product's recording whole
  (`contain`), crossfading on a change.
- **Under the window:** "01 / 05", the name and line, the Portal / Admin pills
  (each switches the recording and the logins), and **Open website**
  (orange with dark text). That puts the live site in the window, laid out at
  1280 and scaled in; "Show recording" goes back.
- **The logins** are roles with two copy buttons each (username, password);
  the values go to the clipboard and never onto the slide.
- **A new `lock` glyph** is in `icons.js`, in the line family.

Measured presenting: list 88–538 and window 570–1512, both from y 196; the
info ends at 778 against the bar at 806, with 0 clipped boxes. 5/5 logos
loaded and the recordings play. TAG › Admin plays `tag-admin.mp4` with Admin
and Super Admin, and no password appears in the slide's text. 0 off-palette
colours. → walks the five, and the next press leaves the tab.

**Industry Alliances: the Kyoto IAE MOU moved to the end, after AlgoBharath**
(2026-09-28, on request). The order is Automation Anywhere, Snowflake, Mile2,
o9 Solutions, AlgoBharath, then Institute of Advanced Energy (IAE), Kyoto.
`defaultIndex` stays 0, so the row now rests on Automation Anywhere. Backup:
`db-before-mou-order-*`.

**AI Ready Engineer is back in its old place** (2026-09-28, on request: "move
the AI Ready Engineer tab to the old placement"): after Video Gallery, before
Platforms, which undoes the move after Academic Programmes above. Backup:
`db-before-reorder-are-back-*`.

**Campus Events takes the streaming layout too** (2026-09-28: "the Netflix
theme… to the events also"). `publish-stream-rows.cjs` now also rebuilds the
row keyed `achievements` (titled Campus Events) from its placement wall: 12
categories, one per event in the wall's own order and short names, 43
photographs, kicker "Campus Event", base `Events`. The photos are 125–960px
wide, so it uses the Student Achievements layout (a page with the name under
it), not full screen. It gets the Bengaluru entrance like the other three.
Measured presenting: IoT & Embedded Systems pages two photos, 618 + 371, at
494 tall; AI Pre-Summit runs 3 pages; every ratio is 1.000. The old wall is
whole in `db-before-stream-rows-*`.

## The clearest photographs come first, everywhere (2026-09-28)

"The photos having clarity need to be in the first place… whatever photos
don't have the clarity need to go to the last… in the entire website… if you
show low quality photos first it won't be visually appealing."
`tools/order-by-clarity.cjs` applies this to every `stream-gallery` on the
deck (Legacy & Infrastructure, Placements, Student Achievements, Campus
Events). **`publish-stream-rows.cjs` and `publish-infrastructure-stream.cjs`
now run it at the end**, so a republish cannot put a soft photograph back in
front. Backup: `db-before-clarity-order-*`.

- **Clarity is measured, not guessed.** Each photo is drawn through headless
  Chrome at 1200 wide, turned grey, and scored by the variance of its
  Laplacian (edge detail). A small photo stretched up goes soft and scores
  low. Scores are cached in `backend/data/clarity.json` by path, size and
  mtime; 171 are scored, the softest a 168px Campus Events image at 3.1.
- **Two tiers, not a league table.** Ranked by raw sharpness, a poster of
  crisp printed text beat real photographs, and the camera originals would be
  reshuffled, losing the openers chosen by eye. So a photo is **clear** when
  both hold:
  - its pixels cover the size it is shown at to at least 75% (1600 wide on a
    `cover` gallery, a 500px-tall page on `rows`);
  - its sharpness is at least 40.

  Clear photos keep their order (a stable sort). Soft ones go to the back,
  the least clear last.
- **What moves:**
  - Inside each category, films stay first, then the clear photos, then the
    soft ones. The row's card shows the category's first photo.
  - The categories: those whose best photo is soft go to the back.
    Legacy & Infrastructure keeps the order the user dictated
    (`KEEP_CATEGORY_ORDER`), and Placements keeps Placement Journeys and All
    Placements first (`PINNED`).
  - The Life at NCET landing's photos, judged by their originals.
- **Result:**
  - **Campus Events:** the five clear events lead (IoT & Embedded Systems,
    GCAT 2025, Graduation Day, ISRO Visit, Investors Awareness), and the
    seven with only 125–700px photos follow.
  - **AI Labs:** its 1080px squares go behind the full-HD shots, opening on
    `ai-labs/10.jpg`.
  - **Hostel Life:** the four small hostel posters go last.
  - **Placements:** every company card is large enough, so nothing moved.

Measured: a second run reports "already in order". Campus Events opens on IoT
& Embedded Systems, with every ratio at 1.000.

**Academic Programmes: a course is its icon and its short name** (2026-09-28:
"not a full form… a shortcut, with the icon, that's it… no descriptions").
- **The front** is the large glass figure (`courseArt`) with the short form
  under it at 32px in the display face. The number, the full name, the line
  and the arrow are gone from the front; hover lifts the figure and draws an
  orange rule under the name.
- **The back**, shown when a card is pressed, still carries the full name and
  the intake or research-guides figure. The card's `aria-label` is still the
  full name.
- **`short` is a new course field** in the schema, written by
  `publish-academic-programmes.cjs` from its `COURSES` map:
  - UG: CSE, ECE, ISE, Civil, CSE-AIML, CSE-DS, CSE-IoT, BCA;
  - PG: MBA, MCA, Structural;
  - Research: Civil, Management, ECE, Mechanical, Physics, CSE, Chemistry.
- **Physics has a drawn `atom`** (new in `icons.js`) in place of sparkles.

The server was restarted for the field. Measured presenting: 8 / 3 / 7 cards,
0 descriptions drawn, 0 names overflowing, each figure 240x230 in a 345x294
card.

**Platforms' ghost name is "Platforms to Learn On"** (was briefly "Learning Platforms"; no "you" or "we", since the deck is shown to students and faculty alike) (2026-09-28: the deck is
shown to students, so the name should say these are the platforms they learn
on, not "Built to Deliver"). It is the block's `title`, PATCHed on the row
(backup `db-before-platforms-title-*`); `PlatformsNgi.js` falls back to the
same words. Measured presenting: the name spans x 135–1475, whole.

## Torii Minds, a tab of its own (2026-09-28)

"A special tab for the Torii… AI labs… Google, Deloitte, ServiceNow
summits, hackathons… in-house IT… a dedicated team… classrooms… Project
Week, Project Street, NT Square… AI videos… a hostel app… VR and Xbox VR
setups… with our theme." A new row keyed `torii`, titled **Torii Minds**,
icon `rocket`, placed after Video Gallery and before AI Ready Engineer.
`tools/publish-torii.cjs` builds it (backup `db-before-torii-*`); it creates
or updates the row, copies media in, and runs the clarity pass at the end.

- **The layout is `stream-gallery`**, with the Bengaluru entrance. A landing
  comes first: "Torii Minds", the line "Closing the gap between academics
  and the technology industry.", **Step inside**, and 44 drifting photos
  (720px thumbnails under `uploads/Torii/thumbs/`).
- **The 16 categories are the sub tabs.** In order:
  1. Torii Minds (brand film, heads film, photos);
  2. Classrooms;
  3. AI Labs;
  4. Trainings;
  5. The Torii Team (the ten Claude Certified Architect trainers first);
  6. In-house IT (the platform recordings);
  7. Industry Summits (AWS, ServiceNow, Red Hat, Snowflake);
  8. Deloitte & Google;
  9. Hackathons (the SIH reel, played whole);
  10. Project Week;
  11. Project Street;
  12. NT Square;
  13. AI Films (drawn);
  14. VR & Gaming (drawn);
  15. Hostel Gate Pass (drawn);
  16. Success Stories (three testimonial films).

  `KEEP_CATEGORY_ORDER` in `order-by-clarity.cjs` holds this order.
- **Where the media comes from.** Most of it was already in uploads from HR
  Conclave's Torii rows: Events/, ProjectWeek/, ProjectStreet/, NTSquare/,
  Team/ and platforms/. The rest was copied from Downloads/TORII and
  Downloads/NGI into `uploads/Torii/<category>/`, with camera originals
  re-encoded to 2400 wide and films made fast-start.
- **Where the words come from.** Every line is the user's own brief, the
  posters themselves (12 Deloitte selections, 8 Google Student Ambassadors),
  or HR Conclave's copy (the 24/7 AI lab, ten Claude Certified Architects).
  Nothing else is claimed.
- **`final video.mp4` is deliberately left out.** It is a recording of an
  internal staff tool that shows staff email addresses.
- **`stream-gallery` gained these fields**, all in the schema, and the
  server was restarted for them:
  - group `lead`: a line under the name;
  - group `fit`: rows or cover per category;
  - group `figure`: a drawn scene, for a category with no photos yet
    (`utils/toriiFigures.js`: `film`, `vr`, `phone`; BentoPanel's figures
    also work);
  - item `zoom`: a film's scale; the default stays 1.33, which hides the
    infrastructure films' baked-in bars;
  - item `fit`: `contain` plays a vertical reel whole at the right, and
    `screen` sets a screen recording in a frame on the navy dotted ground;
  - `intro.lead`: a line under the landing's title.

  **Two behaviours change with them:** a film inside a rows category is a
  page of its own and plays full screen, and a drawn scene uses the large
  title.
- **The three drawn scenes wait for real media.** Give that category
  `items` in the publisher and the photos replace the drawing.

Measured presenting at 1600x900: 88 of 88 landing tiles loaded; → enters,
then walks all 16 categories, and the 17th press opens AI Ready Engineer.
Every film plays, no image fails to load, the drawn scenes render, and there
are no console errors.

**Then thirteen separate tabs in the deck's own theme** (same day: "I want
separate tabs for them with the videos and the photos with our theme… I don't
want everything in one Netflix kind of theme"). `tools/publish-torii-tabs.cjs`
replaced the streaming row in place: key `torii` (whole in
`db-before-torii-tabs-*`) plus twelve new rows, all straight after Video
Gallery:
- Torii Minds;
- Classrooms;
- AI Labs;
- Trainings;
- Torii Team;
- In-house IT;
- Industry Summits;
- Success Stories (the Deloitte and Google posters with the three testimonial
  films);
- Hackathons;
- Project Week;
- Project Street;
- NT Square;
- Emerging Tech (the AI Films, VR & Gaming and Hostel Gate Pass figures, as
  three drawn cards).

`publish-torii.cjs` is now only what copied the media in.

Each tab is a new block, **`topic-page`** (`TopicPage.js`, `.tp-*`, in the
schema; the server was restarted for it):
- **the page:** the pale dotted ground, and the tab's name as the ghost title
  behind;
- **left:** a kicker with an orange mark, a navy statement at 50px, a line
  under it, and up to five points, each a white card with a line icon on a
  navy disc that turns orange on hover;
- **right:** the media, a page at a time.

**How the media is laid out:**
- A film is a page of its own, playing muted with a sound button, and it
  turns the page when it ends.
- The first photo page is one large hero photo. Later pages are mosaics of
  up to three rows, no row under 200px (`MIN_ROW`), and every row on a page
  is justified to one shared width, so the page is a clean rectangle.
- Nothing is cropped.
- Photo pages turn every 7s and hold while the pointer is over them. The
  dots jump to a page, → and ← walk the pages before the tab turns, and
  pressing a photo opens the lightbox.
- Within a tab, films come first, then the photos ordered by the clarity
  rule, read from `clarity.json`.

Hover lifts a card and dims the rest; the words and cards rise in on arrival.

Measured presenting at 1600x900: all 13 tabs fill 900 with 0 overflow, the
media box sits at 546–1528 x 196–730 against the bar at 806, 0 broken images,
the films play, and ↓ walks Video Gallery → the 13 tabs → AI Ready Engineer.
No console errors.

**Legacy & Infrastructure gained Campus Life** (2026-09-28: "a new category
that is campus life… this video… after the campus infrastructure… later I will
add more videos and photos"). It is the second category, holding one film:
`Mixed zolo.mp4` from `Downloads/NGI/NGI/2026 new videos`, already fast-start,
copied as `uploads/Infrastructure/campus-life/mixed-zolo.mp4`.
- The film is 848x480 with no baked-in bars, so the item carries `zoom: 1`
  (the other Legacy films keep the default 1.33).
- `publish-infrastructure-stream.cjs` now takes an item as a path or as
  `{ src, w, h, zoom }`. Add photos and films to Campus Life's `items` there
  and re-run it.

Order: Campus Infrastructure, Campus Life, Labs, AI Labs, Refreshments,
Sports, Gym, Hostel Life. Measured: choosing Campus Life plays the film at
scale 1 (3.3s in, playing).

**And NCC, after Campus Life** (2026-09-28: "NGI folder… NCC video… in the
same legacy and infrastructure… a new tab that is called NCC"). The film is
`Downloads/NGI/NGI/NCC video.mp4`, the National Cadet Corps film ("Some
arrive as students… They return as leaders."). It is 832x464 with no bars,
so it plays at `zoom: 1`, copied fast-start as
`uploads/Infrastructure/ncc/ncc-film.mp4`.
- It is not the NCC Limited company film in `2026 new videos`.
- The `NCC CAMPS` photos beside it are not added yet.

Order: Campus Infrastructure, Campus Life, NCC, Labs, and on. Measured:
choosing NCC plays the film at scale 1.

**Campus Events opens on the Smart India Hackathon film** (2026-09-28: "in the
campus events I want SIH video in the first place… go to that NGI location and
pick that video"). The film is `Downloads/NGI/NGI/SIH 2025.mp4`: 1920x1080,
83s, 205MB, no baked-in bars, already fast-start. It is copied as
`uploads/Events/smart-india-hackathon-2025/sih-2025.mp4` and plays at
`zoom: 1`.
- **The tool:** `publish-stream-rows.cjs` (`events()`) moves Smart India
  Hackathon 2025 to the front and puts the film ahead of its photos.
- **Pinned:** `PINNED.achievements` in `order-by-clarity.cjs` keeps it first,
  though its four photos score soft.

Measured presenting: the tab opens on it, playing at scale 1 (4.3s in), and
the photos follow when the film ends.
**Then the user's three SIH photos after the film** (same day: "SIH1234… add
those photos after the video"). Only three exist:
- `Downloads/NGI/sih 1.jpeg` (1920x1080);
- `Downloads/NGI/sih 2.jpeg` (1500x1000);
- `Downloads/sih 3.jpeg` (1600x900).

No `sih 4` was found anywhere. They are copied as they are to
`Events/smart-india-hackathon-2025/sih-1..3.jpg`, and `events()` puts them
after the film. The category now reads film, sih-1, sih-2, sih-3, then the
four older photos, clearest first. Measured: when the film ends, the next
page is sih-1 and sih-2 side by side.

**IKYA 2018, second in Campus Events, opening at 40s** (2026-09-28: "another
video… IKYA 2018… Allu Arjun talk… to the second event… start the video from
the 40 seconds").
- **The film:** `Downloads/NGI/NGI/2026 new videos/14. IKYA_Allu Arjun
  talk.mp4`, 1280x720, 5m34s, no bars, already fast-start, copied as
  `Events/ikya-2018/allu-arjun-talk.mp4`.
- **A category of its own**, holding only that film, named "IKYA 2018" (the
  film's own mark reads IKYA Fiesta 2018). It is pinned second in
  `order-by-clarity.cjs`.
- **Films can start partway now.** A stream-gallery item may carry `start`,
  in seconds; the schema caps it at 10 hours, and the server was restarted
  for it. `StreamGallery` opens the film on a `#t=` fragment with a
  `loadedmetadata` seek behind it, and a lone film replays from its own
  start, not from 0.

Measured: choosing IKYA 2018 plays from 42.8s at 3s in, moving on to 44.3s,
at scale 1.

**Sports, third in Campus Events: two vertical reels side by side**
(2026-09-28: "third event as sports… two vertical videos… played side by side
with some decent spacing"). The reels are from `2026 new videos`, under
`Events/sports/`:
- `NCET HOWZZAT CORRECTION (4).mp4`, 1080x1920, 52s, already fast-start,
  copied as `howzzat.mp4`;
- `sports.mp4`, 720x1280, 26s, re-muxed fast-start by `mp4-faststart.cjs`.

The category is pinned third.

**How `StreamGallery` treats films in a rows category now:**
- A vertical film (ratio under 1) stands in the row like a photograph
  (`.sg-shot.is-reel`), so reels share a page.
- A landscape film still takes a page to itself and fills the screen
  (`filmAt`, `soloFilm`).
- On a page of reels (`reelsAt`), every reel plays muted; once all have
  metadata, the shorter ones loop and the longest one's `ended` moves the
  gallery on.
- A page of reels alone has no blurred ground.

Measured presenting: two reels of 277x494 at x 513 and 809 (the 18px gap),
both playing. Howzzat (52.5s) does not loop and sports (25.9s) does. SIH
still plays full screen.

**Then the reels fill 80% of the screen** (same day: "you are not covering the
entire screen… 80 percent… videos… 20 percent… a small title and
description"). On a page of reels, `paint()` sets `.sg-root.is-reels`:
- the page runs from 20% to the right edge (less 24px) and from y 62 to
  within 30px of the bottom bar;
- the reels share it equally, each cropped to its panel (cover, 50% 45%);
- the kicker, the name at 46px and the category's `lead` stand centred in the
  left 20%;
- the count and the grade are off.

Sports' line is "Cricket on the grounds and Spike & Shoot on the court: sport
at NCET." (what the two films show). Measured: two reels of 620x772 at x 320
and 956, both playing, the words at y 369–530.

**Dasara Movie Promotion, fourth in Campus Events, from 23s** (2026-09-28:
"9. Nani Dasara Movie event promotion… start the video from 23 seconds").
- **The film:** `2026 new videos/9. Nani Dasara MOvie event promotion.mp4`,
  1280x720, 12m35s, already fast-start, copied as
  `Events/dasara-promotion/nani-dasara.mp4`.
- **Bars:** about 70 rows of black are baked in top and bottom, so it plays
  at `zoom: 1.25`.
- **Place:** the user did not name one; it is pinned fourth, after Sports.

Measured: choosing it plays from 25.5s at 3s in, at scale 1.25, with the bars
out of frame.

**Ganesh Chaturthi Celebrations, fifth in Campus Events** (2026-09-28:
"7. Ganesh Chathurthi celebrations… add this video").
- **The film:** `2026 new videos/7. Ganesh Chathurthi celebrations.mp4`,
  1920x1080, 5m56s, no bars, 654MB. Its moov was at the end, so it was
  re-muxed fast-start into `Events/ganesh-chaturthi/celebrations.mp4`.
- **Playback:** from 0, at `zoom: 1`, pinned fifth.

Measured: choosing it plays (2.7s → 4.2s) at scale 1.

## The row of categories stays up on every streaming tab (2026-09-28)

"Instead of hiding the other categories, I want them to stay like that… so
while we want to click anything, we can click… wherever we are showing any
video, any picture in Netflix theme." This came with a screenshot of Campus
Events with the row up. It applies to Legacy & Infrastructure, Student
Achievements, Placements and Campus Events.

- **The row and the words no longer slide away** (CSS only). `.sg-rail` and
  `.sg-info` keep `transform: none`. The pointer-band JS still toggles
  `is-rail`, but nothing reads it for position any more.
- **Every layout's page ends above the row:**
  - full-screen photos and films (Legacy's cover mode) are unchanged, with
    the row over the foot of the picture, as in the screenshot;
  - a tab built of photo pages (`is-rowsblock`, set at mount) has a lower row
    at 160px; its pages run from y 110 to 124px above the row (410px tall
    presenting), and the words sit between;
  - Placements' full pages and a page of reels run down to 14px above the
    row.
- **Trap:** the photo-page `.sg-info` bottom rule also matched Placements
  (`is-full`, words at the top), stretched that line and dropped its dots
  into the page. `.sg-root.is-full .sg-info { bottom: auto }` restores it.

Measured presenting at 1600x900:
- the row sits at 614–804 (644–804 on photo-page tabs), with the bar at 806;
- Achievements' page is 110–520 with its words at 522–628;
- All Placements is 108–600, with the dots on the top line;
- Sports' reels are 62–600;
- Legacy's words end at 570.

**The Torii tabs: logos, two-second collages, 16:9 first** (2026-09-28: "in
HR Conclave… for everything we have logos… maximum one to two seconds for
photos to change… every layout should start with 16:9 photos… four or five
photos should be collaged… never show a single photo").

**Logos.** `topic-page` gained `logos` [{ src, alt }] ≤6 (in the schema; the
server was restarted). They sit on white plates over the kicker; a lone
wordmark is larger (`is-one`), and four or five share one row of small plates
(`is-many`). The sets are in `publish-torii-tabs.cjs`, and every file was
already in uploads:
- Torii mark (`snapshot/torii-logo.png`): Torii Minds, Classrooms,
  Hackathons and Emerging Tech;
- Torii mark + Claude (a 1200px copy of the 10,240px `coe/claude full.png`,
  as `Torii/logos/claude.png`): AI Labs;
- the AI Ready Engineer logo: Trainings;
- Torii mark + the Claude Certified Architect badge: Torii Team;
- MYNA, OwlCoder, JPath, AI Ready Engineer and TAG: In-house IT;
- AWS, ServiceNow, Red Hat and Snowflake: Industry Summits;
- Torii mark + Google Cloud: Success Stories;
- each tab's own wordmark: Project Week, Project Street and NT Square.

**Collages.** Photos come five to a page, two on top and three below, and
every row is justified to one width, so nothing is cropped. A last page short
of four borrows from the start. There are no single-photo pages; films follow
the photos, a page each.

**Order.** The publisher puts clear landscape photos (ratio ≥1.55) first,
largest first (`wideFirst`), then the rest in clarity order.

**Timing.** `HOLD` is 2000. After the first page, a page arrives in about
0.5s (`is-turn`: 0.45s rise, 0.04s stagger) and the old one fades in 0.3s,
so each collage is whole for most of its two seconds.

Measured presenting: all 13 tabs at 0 overflow (Industry Summits was 7px over
before `is-many`), every logo loaded, 4–5 photos a page, no console errors.

**In-house IT is a slide about the team, not its products** (2026-09-28:
"delete that in-house IT projects… we are already showing those projects in
platforms… add a slide that represents… we have in-house IT where we include
our students for doing the projects"). The platform recordings and product
logos are off it.
- **The slide:** the Torii mark; the heading "An IT company inside the
  college."; one line; and three drawn cards: Our own IT team (`code`),
  Students build with us (`users`) and Used every day (`grid`).
- **Where the figures come from:** AiEngineer.js now exports its figures as
  `AE_FIGURES`, and TopicPage's cards look there too.

Measured presenting: 3 cards and 3 figures, 0 videos, 0 overflow, cards end
at 774.

**Success Stories (Torii) was removed** (2026-09-28, asked and confirmed).
- The section was deleted through `DELETE /api/sections/:id`; the backup is
  `db-before-drop-torii-success-*`.
- It is also out of `TABS` in `publish-torii-tabs.cjs`, so a re-run does not
  recreate it.
- Its media stays in `uploads/Torii/success/` and
  `uploads/Torii/deloitte-google/`.

Industry Summits now leads straight to Hackathons. The Torii run is twelve
tabs, and the deck shows 27.

**On the Torii tabs a film plays first** (2026-09-28: "Project Street…
wherever we have video available… play the video first"). This reverses the
photos-first order set the same day. `TopicPage.pack()` puts film pages
before the collages, and `publish-torii-tabs.cjs` orders items films first,
then the photos, 16:9 first. It affects Torii Minds (the brand film, then the
heads' film), Hackathons (the SIH reel) and Project Street (its film).
Measured: each of the three opens on its film, playing.

**AI Partners and Torii Events, from HR Conclave** (2026-09-28). The user
said: "don't add CEO profile and certifications, we already have it… just add
AI partners… don't add trusted by… add additional events… don't add the
about slide key facts". So only these two were added; the CEO profile,
Certifications, Trusted By and the About facts are deliberately left out.
Workspace, Torii Connect, Beyond and the Trainings programme list were
offered and not added.
- **AI Partners** (`torii-partners`, after AI Labs): four cards (Claude,
  OpenAI, GitHub, Sarvam AI), each carrying the lockup the partner issued via
  a new card field `logo`. GitHub has no lockup, so it uses `coe/github
  full.png`. The words are HR Conclave's.
- **Torii Events** (`torii-events`, after Industry Summits): Achievers Day
  (16 photos), SCINOVA 2026 (16) and IKYA 2026 (13), from `uploads/Events/`,
  in 2-second collages. The points say what the photos show: people
  recognised on stage, a Science and Innovation project exhibition with its
  winners, and students' AI product stalls.
- **Card text** has a four-line minimum height, so titles line up across a
  row.

The Torii run is now 14 tabs, and the deck shows 29.

## Placements, redesigned in the deck's own theme (2026-09-28)

"I don't like the placements… redesign… it should follow our theme but it
should be elegant… we are portraying our college based on these
placements… clean, neat… full screen… premium." A new block type,
**`placement-board`** (`PlacementBoard.js`, `.pb-*`, in the schema; the
server was restarted), published by `tools/publish-placements-board.cjs`.
It replaced the streaming gallery, which is whole in
`db-before-placements-board-*`.

**The page:**
- the pale dotted ground, with "Placements" as the ghost title;
- **left:** "Career outcomes", "Our students, placed.", one line, and two
  stat cards: **21 Companies** (the company folders, less Arshith, which is a
  student's own card) and **2026 Batch** (what the cards print);
- **foot of the left column:** the view showing, large, with an orange
  rule;
- **right, full height:** the cards in white frames, whole, as many side by
  side as fit the stage's height (a banner alone), a page at a time;
- **along the foot:** a strip of pills, Highlights (the three #2026
  banners), All Companies (40), then each company with its count. The active
  pill is navy with an orange count, and the strip keeps it centred.

**Behaviour:**
- Pages turn every 3.5s and hold under the pointer; the dots jump to a page.
- A card opens the lightbox on that company's set.
- → walks the pages, then the next company, then the tab; ← walks back.
- Hover lifts a card and dims the rest.

**Read, not retyped:** the groups come from the stream-gallery as it stood,
or from the earliest `db-before-placements-board-*` on a re-run.
`publish-stream-rows.cjs` no longer rebuilds Placements.

Measured presenting at 1600x900:
- copy 188–722, stage 188–690, strip 740–792, bar at 806, 0 overflow;
- the Highlights banner is 1004x502;
- Deloitte shows 2 cards of 401x502 a page;
- 24 pills, 0 broken images.

## AI Partners, redesigned as a spotlight (2026-09-28)

"Redesign the AI partners also." The `torii-partners` row now holds a new
block, **`partner-spotlight`** (`PartnerSpotlight.js`, `.psl-*`, in the
schema; the server was restarted). It is published by
`publish-torii-tabs.cjs`, whose TABS entry now carries a `block` of its own
(a tab with `block` skips the topic-page build). The four-card topic page it
replaced is in `db-before-torii-tabs-*`.

- **Left:** the Torii mark, "Partnered with", "Built with the leaders in AI.",
  one line, and an index of the four: number, brand mark (`partners/*`),
  name and standing. The one showing is a white card with a navy edge, an
  orange-on-navy arrow and an orange time line filling over the hold.
- **Right:** one large white card. On a dotted plate, the lockup the partner
  issued stands inside dashed orange construction lines with corner handles
  (GitHub uses its wordmark). Beside it: the standing, the name at 64px, a
  line, and up to six points (HR Conclave's own), each an icon on a navy disc
  that turns orange on hover.
- **Behaviour:** a partner every 6.5s, holding while the pointer is on the
  slide; a row jumps to its partner; → walks the four, then the tab.

Measured presenting at 1600x900: card 504–1536 x 188–786 against the bar at
806, 0 overflow, 0 broken images, and the fifth → opens Trainings.

## Campus Events opens on HR Conclave, with a trailer (2026-09-29)

"This is new event… add the two videos and rest of the photos… this event
need to be in the first… play those 2 videos 10 sec each… like a trailer…
some bits from the 1st video and some from the 2nd." From `D:\HR CONCLAVE`,
filed under `uploads/Events/hr-conclave/`:
- **The films:** `C0055.MP4` (the meeting, 66s) and `C0068.MP4` (a speaker
  at her desk, 90s), both 1920x1080 H.264 from a Sony camera, with the moov
  at the end. They were re-muxed fast-start as `film-1.mp4` and `film-2.mp4`.
- **The photos:** 20 camera originals (7008px), re-encoded to 2400 as
  `01..20.jpg`; `map.txt` names each source. The group photograph at the
  Administrative Block leads, then the panel and the keynote.

**A stream-gallery item may carry `cuts`** [{ src, from, dur }] ≤24 (in the
schema; the server was restarted). `StreamGallery.trailer()` stacks one
`<video>` per source. Each cut seeks, waits for `seeked`, crossfades its film
up (0.45s) and plays for `dur`. The next cut is seeked in the other film while
this one plays, so no join shows a frozen frame. After the last cut it fires
`ended`, and the gallery moves on to the photos.

HR Conclave's trailer is four 2.5s cuts from each film, alternating (10s from
each, 20s in all), with the moments picked off contact sheets. They are set in
`events()` in `publish-stream-rows.cjs`, and `PINNED.achievements` puts the
event first.

Measured: sampled each second, the trailer read F1@2, F2@17, F1@14, F2@41,
F1@26, F2@57, F1@44, F2@65, then the photo pages from 20s.

## Emerging Tech › AI Films opens its films in the streaming player (2026-09-29)

"The AI films folder… insert them in the AI films card… if I click that card
the films need to play like our Netflix theme." There are four films,
`Downloads/NGI/NGI/ai films/IMG_5866–5869.MP4` (848x480, 55–98s, already
fast-start). They were copied as they are to `uploads/Torii/ai-films/film-1..4.mp4`
(`map.txt`), with a poster for each, a frame drawn off the film through the
canvas (`poster-1..4.jpg`).

The titles come from what each film shows:
- India's Tech Future;
- A Legacy Since 1978;
- Welcome to NCET;
- Inside the Classroom.

Replace them when the films' real names arrive.

- **The card:** a topic-page card may carry `films` [{ src, poster, title,
  text, w, h }] ≤20 (in the schema; the server was restarted). Such a card
  shows a navy "Watch 4 films" pill and is a button.
- **The player:** pressing the card lays a `StreamGallery` over the page
  (`.tp-watch`), one category per film, with the posters on the row's cards.
  Back sits top left, where the gallery's brand line is hidden, and Escape
  (capture phase, stopped) closes the player without leaving presenting.
- **Two new StreamGallery behaviours:**
  - a group `poster` is what its card shows;
  - `chain: true` makes a category's lone film hand on to the next category
    when it ends, instead of replaying.

Measured presenting: the card opens film 1 playing (01 / 04). Seeked to its
end, film 2 takes over (02 / 04). All posters loaded; Escape closes the
player and stays on the tab. No console errors.

**VR & Gaming plays Maya, the AI anchor** (2026-09-29: "one project in the
IT development called Maya… put it in the VR game section… play that
video… don't show the count of the videos on the card"). The project is HR
Conclave's **AI Anchor**, whose film (`platforms/ai-anchor.mp4`, already in
this deck's uploads, 1918x1078, 67s) is signed "Maya" in its corner. It is
the VR & Gaming card's one film, titled "Maya, the AI Anchor", with a poster
at `Torii/vr/maya-poster.jpg`. The card pills now read "Watch the films" /
"Watch the film" with no count, and a one-film player hides its 01 / 01
counter (`.tp-watch.is-one`).

**VR & Gaming plays Maya, the AI anchor** (2026-09-29: "one project in the
IT development called Maya… put it in the VR game section… play that
video… don't show the count of the videos on the card"). The project is HR
Conclave's **AI Anchor**, whose film (`platforms/ai-anchor.mp4`, already in
this deck's uploads, 1918x1078, 67s) is signed "Maya" in its corner. It is
the VR & Gaming card's one film, titled "Maya, the AI Anchor", with a poster
at `Torii/vr/maya-poster.jpg`. The card pills now read "Watch the films" /
"Watch the film" with no count, and a one-film player hides its 01 / 01
counter (`.tp-watch.is-one`).

**HR Conclave's trailer plays web copies** (2026-09-29). The camera files
(`film-1.mp4` at 537MB and `film-2.mp4` at 671MB, 50fps, about 65Mbps) were too
heavy to decode two at a time, and a recording of the tab dropped to 10fps. The
trailer now points at `film-1-web.mp4` (44MB) and `film-2-web.mp4` (52MB):
1080p25 H.264 at CRF 20, AAC audio, fast-start. `F1`/`F2` in
`publish-stream-rows.cjs` name them, and the originals stay beside them.

## Torii at a Glance: every Torii tab on one page (2026-09-29)

"Whatever the stuff we are showing, those all need to be in one page only…
small cards… for everything one icon… if we click on that icon we go to that
tab… small description… don't miss any stuff… if we already have the icon,
use that one, if not create one… highlighted." A new row, key `torii-hub`,
title **Torii at a Glance** (pane icon `layers`), stands first in the Torii
run, after Video Gallery. It holds a new block, **`icon-hub`** (`IconHub.js`,
`.ih-*`, in the schema; the server was restarted), published by
`tools/publish-torii-hub.cjs`. `publish-torii-tabs.cjs` now anchors its run
after `torii-hub` when that row exists, so a re-run keeps the page first.
Backup: `db-before-torii-hub-*`.

- **The page:** the ghost title "Torii at a Glance"; the Torii mark with "Everything
  Torii, on one page" and "Torii Minds at NCET."; and a 6 × 3 grid of 18 small white
  cards. Each card has a number, its icon on a navy tile ringed in a breathing orange
  glow (each on its own phase), its name and one line.
- **The 18 cards:**
  - the 14 Torii tabs;
  - the three things inside Emerging Tech (AI Films, VR & Gaming, Hostel Gate
    Pass), each opening Emerging Tech;
  - AI Ready Engineer.
- **Icons:**
  - a tab's card uses that row's own `iconKey`, read at publish time, so the
    page and the pane never disagree;
  - AI Films uses `clapper`;
  - two icons were drawn for this page in the line family: `vr-headset` and
    `gate-pass`.
- **Behaviour:** a press opens the tab (`#/o/<org>/<key>`) and presenting
  continues. Hover lifts the card, turns its tile orange, shows the arrow,
  draws an orange line along the foot and dims the rest.

Measured presenting at 1600x900: grid 268–788 against the bar at 806, 0
overflow, 0 clipped cards, 18 of 18 icons drawn. The NT Square card lands on
NT Square, still presenting, with no console errors.

**Then the tabs' own marks, large, with the title only** (same day: "I want
the icons not used in the nav bar… the icons that we are using inside…
large scale… I don't want any description, just the icon and the title").
The head row and the lines are gone, so the cards are 188 tall. Each
card's art is chosen in this order:
1. **The tab's own mark from inside the page:** the Torii mark; Claude (AI Labs);
   the AI Ready Engineer logo (Trainings, AI Ready Engineer); the Claude Certified
   Architect badge (Torii Team); the Project Week, Project Street and NT Square
   wordmarks. A cluster of four marks stands for AI Partners, and the four summit
   logos for Industry Summits.
2. **Its own drawn figure:** In-house IT `code`, and AI Films / VR & Gaming /
   Hostel Gate Pass `film` / `vr` / `phone`.
3. **Otherwise a figure from the shared kit:** Classrooms `users`, Torii Events
   `medal`, Hackathons `podium`, Emerging Tech `chip`.

The art sits on a dotted plate with an orange light breathing behind it.
`icon-hub` items carry `logos` ≤4 and `figure`, and `CARDS` in
`publish-torii-hub.cjs` sets them. Measured presenting: grid 196–788, 18
of 18 with art, 0 broken images, 0 overflow.

## Torii is two slides; its pages open only from their cards (2026-09-29)

"If I only click, then only we should go… remove that from the navigation…
only two slides… one is how we are filling the gap between academics and
industries using in-house IT company called Torii… a special slide with icons
and entrance animations… after that this Torii one… if I click any one of
them we navigate to that page… I don't want side navigations." The shown deck
is 17 tabs: Video Gallery, then **Bridging the Gap**, then **Torii at a
Glance**, then AI Ready Engineer.

- **`CARD_PAGES` in `context/appStore.js`:** it lists the hub (`torii-hub`) and
  its 14 pages (`torii` … `torii-emerging`). Those pages are left out of the pane
  and of Prev/Next by `isHiddenInCode`, as `HIDDEN_ROWS` rows are, but they are
  published and a card's link opens them. `hubOf(section)` names a page's hub.
  Delete the entry and all 14 come back as ordinary tabs. AI Ready Engineer is
  not on the list: it keeps its own place in the deck, and its card on the hub
  simply links to it.
- **In `PresentPage`, on a card page:**
  - the page counts as its hub for position;
  - every turn (↓ ↑, Page Down/Up, the dock, and → once the page's own steps
    are spent) goes back to the hub;
  - the dock names the hub both ways;
  - the pane lights the hub's row;
  - a navy **← Torii at a Glance** pill sits top left of the stage (`.card-back`).
- **Bridging the Gap** (key `torii-bridge`, pane icon `link`) is a new block,
  **`bridge-hero`** (`BridgeHero.js`, `.br-*`, in the schema; the server was
  restarted). `publish-torii-hub.cjs` writes it and places it before the hub:
  - "Torii Minds" as the ghost title;
  - "Bridging academics and industry.";
  - two pillars. **Academics** has a large navy graduation tile, with Curriculum,
    Classrooms and The degree. **Industry** has a large orange rocket tile, with
    Real projects, AI and tools, and Careers;
  - between them an arch that draws itself, with the Torii mark landing on its
    crown in a pulsing ring and an orange light flowing along it from Academics
    to Industry;
  - under the arch, six planks: In-house IT, AI Lab 24/7, Certified trainers,
    Industry trainings, Partners & summits, Hackathons & projects. Every fact is
    one the Torii tabs already state.
  - **Entrance:** words, pillars rising, the arch drawing, the crown, the planks
    dropping in, then the flow.
  - **→ lights the planks one at a time** (the rest dim), then turns the tab.
    Hover lifts a plank.

Measured presenting at 1600x900:
- the pane lists the 17 rows;
- ↓ walks Video Gallery → Bridging the Gap → Torii at a Glance → AI Ready
  Engineer;
- the bridge has 0 overflow, the crown is clear of the lead, and the planks
  end at 786 against the bar at 806;
- the Project Week card opens Project Week with the Back pill, the dock reads
  Torii at a Glance both ways, and ↓ and the pill both return to the hub;
- no console errors.

**Bridging the Gap, redrawn to the user's isometric reference** (same day:
"redesign… based on the reference image… one pillar NGI, one pillar Torii…
not too many animations but entrance animations… how we are filling that
gap… clean premium UI"). The reference was an infographic of tall isometric
pillars with houses on their tops, a road between them with trucks, dashed
capsule markers with a figure and a percentage, labels set along the faces,
and dashed rings. `bridge-hero` is now that, in grey line art with navy and
orange (`BridgeHero.js`, `.bh-*`):
- the statement top left, as the reference sets its title;
- **NGI's pillar**, with the college figure on its top and the NGI logo, ACADEMICS
  and its three items set along its left face (skewY 30°);
- **Torii's pillar**, taller, with the laptop figure and the Torii mark, "Torii
  Minds", INDUSTRY and its items along its right face;
- a dashed capsule pin over each pillar (Academics, Industry);
- a white bridge deck drawing across from one top to the other, with students
  (navy and orange capsules, SVG `animateMotion`) crossing it;
- the six planks as dashed capsule markers on dashed leaders, alternately above
  and below the deck (`spot`, 70px off), so none touches another;
- two faint dashed rings on the ground.

Motion is the entrance plus the students only: pillars rise, tops land, the
deck draws, markers drop. → still lights the markers one by one. Schema: a
side takes `logo`, `pinLabel` and `pinSub`, and the block takes `legend`,
`ringInner` and `ringOuter` (all empty at present). Measured presenting: 0
overlaps between the markers, the pins and the heading, both logos loaded,
the lowest marker ending at 759 against the bar at 806, and no console
errors.

**Third cut: the message alone** (same day: "what we have to really show is
that we are bridging the gap between academics and industry through
Torii… not that much information… clean lines, small major details").
- **Pillars:** they say only **ACADEMICS** (the NGI mark above it on the face)
  and **INDUSTRY**, with a pin over each (NGI, Industry). No item lists, no
  top-face hatching, no rings.
- **The gap:** it is marked on the ground between the pillars by a dashed
  double arrow labelled THE GAP (`gapLabel`).
- **The keystone:** Torii stands at the centre of the deck, its mark on a white
  plate in an orange ring, with "Torii Minds / In-house IT company"
  (`bridgeLabel`, `bridgeSub`, both in the schema). The deck's centre line is
  orange.
- **The tags:** four small pills of one or two words (Real projects, AI labs,
  Certified trainers, Industry programmes) on short leaders. They are placed
  at `TAG_T` either side of the keystone, above or below as `TAG_UP` says.
- **The words:** "The bridge" / "Academics to industry, through Torii." /
  "Torii Minds, the college's own IT company, carries students across the gap."

Measured presenting: 0 overlaps, keystone 308–483, no console errors.

**Fourth cut: three pillars, class to Torii to industry** (same day: "in the
academics and industry I want a Torii pillar… from class to Torii, Torii to
industry… very clean and minimal… don't add too [much]"). `BridgeHero` now
draws three isometric pillars rising like steps (`SIZE` 210, top vertices at
270/470, 800/370 and 1330/270):
- **The pillars:** 01 ACADEMICS with the college and NGI's mark; 02 TORII MINDS
  with the Torii mark on a white plate on its top (the `bh-key--top` plate);
  03 INDUSTRY with the laptop. Each is numbered in orange and named along its
  left face.
- **The bridges:** two, Academics → Torii and Torii → Industry, drawn in
  turn, each with one tag (Training, Real projects).
- **The students:** they walk the whole way across: the first bridge, over
  Torii's top, then the second.

There are no pins, no gap arrow and no other words. The schema takes a
`middle` side. Measured presenting: 0 overlaps, the heading on one line,
and no console errors.

**The bridges are straight planks** (same day: "I don't like the bridge at
all… it needs to be simple"). The curved roads are gone. Each bridge is a
flat plank laid straight from the middle of one top's front-right edge to the
middle of the next top's back-left edge. It is 52px wide across the other iso
axis (`W`, `E`), with a thin side and a dashed orange centre line. The tags sit
on the planks' midpoints with no leaders, and the students walk the straight
line.

**Premium pass** (same day: "I want more design, more premium"). Still
the same three pillars and two planks, but:
- **Torii is the hero:**
  - its faces are navy gradients, with white lettering and a navy top;
  - an orange line runs round its top's front edges, with a dashed orange
    inset on the top;
  - a deeper shadow, and a warm orange radial glow behind it that breathes
    slowly.
- **The white pillars:** their faces are gradients that dissolve into the floor
  (`bh-fl-*` / `bh-fr-*`, applied as inline `style` fill because a class fill
  would beat an attribute), with a white highlight on the top's front edges
  and a soft shadow.
- **Behind:** a faint iso diamond floor grid, masked to fade out, and a lit
  background.
- **The planks:** railings (a rail each side on posts about 46px apart), and a
  dashed orange centre line that flows slowly toward Industry.
- **The tags:** pills with a navy icon disc and an orange icon; on hover or lit
  they turn navy with an orange disc.

Measured presenting: 0 overlaps, no console errors.

**Fifth cut: a journey of three cards** (same day: "I don't want this kind of
bridge and pillars… change the entire theme… very premium, but our theme…
your decision"). The isometric pillars and planks are gone. `BridgeHero`
(the `.jr-*` rules; the `.bh-*` rules are left in app.css, unused):
- **The frame:** the deck's pale dotted ground with "Torii Minds" as the ghost
  title, and the statement centred under it ("The bridge" / "From the
  classroom, through Torii, to industry.").
- **The row:**
  - **01 Academics:** a white card with the college figure, "Where students
    learn", and the NGI mark in its corner;
  - **02 Torii Minds:** a taller navy-gradient hero card with an orange rule
    along its top, and the Torii mark on a white tile over a breathing orange
    glow (the glow is a sibling behind the tile: inside a tile that animates,
    a z-index:-1 child paints on top of it). It reads "Where learning meets
    work";
  - **03 Industry:** a white card with the laptop and "Where careers begin".
- **The connectors:** between the cards, a thin dashed line with an arrow, an
  orange light travelling along it, and one small pill each (Training, Real
  projects).
- **Motion:** the cards rise in turn, the connectors draw, the pills pop.
  Hover lifts a card and dims the rest; → highlights the cards one by one.

Measured presenting: 0 overflow, 0 clipped cards, both marks loaded, cards
335–782 against the bar at 806, no console errors.

## Student Achievements: new photographs, one to a page (2026-09-29)

"New achievements… replace old photos with these… whatever the category
photos that we don't have [new photos for] leave them… every photo is
16:9… every photo shown individually in big screen." Source:
`Downloads/SStudent Achievements (2)/SStudent Achievements/Student
Achievements`, 11 folders and 15 photographs (ChatGPT-exported PNGs, most
1672x941). They were re-encoded to JPEG under new names
(`achievements/<category>/new-NN.jpg`, so no cached old copy can show).
- **Replaced:** 9 categories got their photographs swapped in `NEW` in
  `achievements()` (`publish-stream-rows.cjs`), matched by name with
  punctuation ignored.
- **Added:** 2 new categories, **National Workshop at RVCE** (2) and
  **Students Published Research Papers in IEEE Xplore** (1). The folder spelt
  it "research pappers in IEE Xplore"; the name is corrected on the slide.
- **Kept:** the "Student Achievements" category had no new folder and keeps
  its six old photographs.
- **One to a page:** the block carries `full: true, single: true`. `single`
  (in the schema) gives every photograph a page of its own (`pagesOf`), the
  root takes `is-single`, and the page box runs from 96 to just above a
  slimmer row (`--sg-rail-h` 132px).

Measured presenting: a 16:9 photograph at 1002x563, uncropped; the row at
672–804; 11 categories and 21 photographs; no console errors.

**Then edge to edge** (same day: "I don't want empty spaces here and there…
the photo needs to cover the entire screen. Entire screen."). Student
Achievements is now `fit: 'cover', bleed: true` rather than a page box:
- every photograph fills the whole slide, one at a time, 16:9 on 16:9, with
  the square Throw ball photo cropped to fill;
- the name and dots lie over it bottom left and the category row lies across
  its foot, as on Legacy & Infrastructure;
- `bleed` (in the schema) adds `.is-bleed`, which removes the letterbox bars.

`single` stays in the code, unused. The tool's post-publish check now
compares the returned `fit` with the one sent (it assumed `rows`). Measured
presenting: the photograph layer covers -61,-26 to 1644,932 (the push-in),
both bars have `display: none`, and there are no console errors.
**The names over the photos are smaller** (same day: "these are too much,
reduce the font size"). `.is-bleed .sg-title` is 46px (the gallery default is
96) with a 900px measure, so "International Summer Internship" sits on one
line.

**Campus Events opens on IKYA 2026, then HR Conclave** (2026-09-29: "IKYA
2026… add that to the events… first IKYA 2026, next HR Conclave, after that
the videos we have added recently"). `events()` puts an **IKYA 2026**
category first, holding the 13 photographs already in `Events/ikya-2026/`.
`Downloads/NGI/NGI/IKYA 2026.mp4` arrived **empty (0 bytes)**, so there is no
film yet. Copy the real file to
`backend/uploads/Events/ikya-2026/ikya-2026.mp4` (run
`node tools/mp4-faststart.cjs` on it if its moov is at the end) and re-run
`publish-stream-rows.cjs`: `filmReady` sees it and puts the film ahead of the
photographs. `PINNED.achievements` now starts IKYA 2026, HR Conclave, then
SIH 2025, IKYA 2018, Sports, Dasara and Ganesh Chaturthi.
**IKYA 2026 is the film alone** (same day: "I'll have a video, I want you to
play that video, not the photos"). The category holds only
`Events/ikya-2026/ikya-2026.mp4`, and while that file is missing or empty it
is left out entirely, with a note in the tool's output. The source is still
0 bytes, so for now Campus Events opens on HR Conclave.
**The IKYA 2026 film arrived** (same day): `Downloads/NCET IKYA REEL 02 .mp4`,
1920x1080, 38.6s, 106MB, already fast-start and with no baked-in bars, copied
as `Events/ikya-2026/ikya-2026.mp4`. Campus Events now opens on it (IKYA
2026, the film alone), then HR Conclave, SIH 2025, IKYA 2018 and the rest.
Measured: it plays on arrival (3.2s in), with no console errors.

## Films play at once, and the admin's changes reach every tab live (2026-09-30)

**Every film was re-encoded to one web profile.** "The videos are rendering too late… it looks like glitching." There were three causes:
- the Executive Summary film (532MB) had its `moov` atom at the end;
- several films ran at 15–22 Mbps, and Ganesh was 50fps;
- keyframes were far apart: HR Conclave's web copies had one every 10s, and the AI Films one at the start and no other.

All 31 deck films are now H.264 High:
- 1080p, or 1080 wide when vertical;
- at most 30fps;
- CRF 21, capped at 7 Mbps;
- **a keyframe every second**;
- AAC 128k;
- fast-start.

The re-encode was done in place, with the same paths, so no stored reference changed. The untouched originals are in `Downloads/NGI-video-originals/<same path>`, outside the deck, so the zip is smaller. The films came to 776MB, from about 2.3GB.
- **AI Films film 1** carried an invalid colour tag that stopped ffmpeg. It was fixed by a stream copy with `h264_metadata=matrix_coefficients=1:colour_primaries=1:transfer_characteristics=1`, then encoded.
- **Three films were trimmed on request** ("trim that ganesh video and all"):
  - Ganesh Chaturthi: 6 minutes to a 57s highlight of nine pieces from across the film;
  - Dasara: 12½ minutes to 60s, from 0:23;
  - IKYA 2018: 5½ minutes to 60s, from 0:40.

  Both trimmed films now start at 0, so `start` came off them in `publish-stream-rows.cjs`.

**Every film is downloaded before the deck opens** (`utils/filmCache.js`).
- `/media-manifest` now also lists `films` and `filmBytes`. It includes Platforms' `shot` names as `platforms/<shot>.mp4`.
- `prepareFilms` (awaited in `main.js` once per page load) shows a navy "Preparing the presentation" screen with an orange bar. It fetches each film into a Blob, two at a time, counted through a TransformStream so no film sits in the JS heap as chunks. A "Start now" button appears after 20s.
- `h('video', { src })` in `utils/dom.js` swaps in the Blob's object URL through `filmSrc`, keeping any `#t=`. `ProjectShowcase` does the same by hand.
- Measured:
  - the loading screen took 7.5s cold and 2.7s warm;
  - every video on the deck plays from `blob:`;
  - a Campus Events card pressed is ready in 56–165ms and playing in 78–190ms;
  - films mounted with a slide's entrance start at about 0.5s, which is the entrance itself;
  - the JS heap stayed at 4MB.
- YouTube films (Video Gallery) are untouched and still need the internet.

**A sign-in belongs to the tab** (`utils/tabSession.js`). "Whenever I try to hide something in the admin panel it was not happening." The session was a cookie, which every tab shares. So signing in as the presenter in a second tab replaced the admin's session, and the admin's next PATCH was refused with 403.
- Login now also returns `token`. The tab keeps it in sessionStorage and sends `Authorization: Bearer` with `credentials: 'omit'`.
- `auth.middleware.tokenOf` reads the header first and then the cookie.
- A new tab signs in on its own; the presenter's details are still prefilled.
- **Sessions survive a restart:** they are written to `backend/data/sessions.json` (gitignored), beside db.json and never in it.

**The admin's changes reach every open tab** (`utils/liveSync.js`).
- Every successful API write is announced on a BroadcastChannel, which reaches tabs in the same browser at once.
- Every tab also polls `/api/orgs/:orgId/sections/version` every 3s. That is a counter in `section.model.js`, bumped on every insert, update, remove and reorder, and it covers another laptop on the same Wi-Fi.
- On a change, `main.js deckChanged` refetches the sections:
  - if the slide on screen is still allowed, PresentPage redraws only the pane and the dock (`deck:changed`) and recomputes the running order;
  - if the slide was hidden or deleted, it moves to the next one still in the deck.
- Measured, admin and presenter tabs side by side in one browser:
  - Platforms withdrawn left the presenter's pane in 106ms, with the slide element untouched;
  - a presenter on Campus Events as it was withdrawn moved to the next tab;
  - both came back in 108ms;
  - every toggle toasted success, with 0 console errors in either tab.

**The admin's details are prefilled too** (2026-09-30: "I want this for the admin also"). `/api/auth/me` now serves `adminPrefill` when `ADMIN_PREFILL` is on, which is the default. `LoginPage` fills the Admin side of the toggle from it and moves focus to Sign in, so both roles sign in with one press. This is right for the offline laptop copy. On any public deployment, set `ADMIN_PREFILL=0`, or anyone with the link has the admin password. Measured: Admin fills `ngi@admin.com` and the password with focus on Sign in, Presenter refills its own, and pressing Sign in lands on the deck as admin, with 0 console errors.

**On a film, everything over it fades after 1.5s** (2026-09-30: "whenever we're showing any videos… the categories… go away after one to two seconds with the fade out… hovering in that place they should come again… every video should play at a full screen"). This applies to every `stream-gallery`: Legacy & Infrastructure, Campus Events, Student Achievements and the AI Films player.
- **The fade:** on a film page (a landscape film, or a page of reels), `StreamGallery` adds `.is-quiet` 1.5s (`QUIET`) after the page is painted. That fades the row, the words, the grade, the count, the brand and the letterbox bars over 0.6s. It is opacity only, so nothing moves or relays out.
- **Coming back:** the bottom fifth of the slide, or the row itself, brings everything back at once. Leaving it starts the 1.5s again. Each new page (a trade, the next film) shows everything first.
- **Photographs never go quiet.** On a page of reels the words stay, because they are that layout's left fifth.
- **Reels:** a page of reels now runs from y 62 to just above the bottom bar (728 tall, from 680), and the row lies over its foot only while it shows.
- **Measured on Campus Events** (IKYA 2026 film): everything at 1.0 at 0.5s, 0.0 at 3.1s, back to 1.0 on entering the band, and still 1.0 at 0.9s after leaving, then 0.0 at 2.4s. The film kept playing throughout. Sports' reels were 620x728 at y 62. A photo category stayed at 1.0. There were 0 console errors.

**Second pass: smoother, scroll brings the row, a click hides it** (2026-09-30: "it works but not that smooth… if I'm scrolling [it] should fade in and scroll… from the touchpad also… clicking on the video… the categories should hide").
- **Smoother:** one easing (`--sg-ease`, cubic-bezier(.22,.61,.36,1)): 0.55s coming in, 0.8s going out. The row drifts 14px and the words 8px as they go, and the bars and the grade take 1.1s.
- **Hysteresis on the band:** it takes over below 80% of the height and lets go only above 70%, so a pointer resting on the edge no longer flickers.
- **Scrolling:** a wheel or touchpad scroll anywhere on a `stream-gallery`, either axis, wakes the row and scrolls its track, then goes quiet 1.5s after the last film-page scroll.
- **Clicking:** a click on the picture (anything but a button, link, card, dots or the row) hides everything at once (`hush`), on photographs too. Photographs stay hidden through their turns until the band or a scroll brings the row back. A new film page still shows everything first.
- **Measured:** the fade-out ramp was 0.59 → 0.33 → 0.18 → 0.09 → 0.03 → 0 at 100ms steps, and the wheel-in 0.40 → 0.73 → 0.90 → 0.97 → 1. A vertical scroll moved the track 120px and a sideways swipe 90px more. Picking IKYA 2018 from the row, then clicking the video, faded 0.83 → 0 in 0.7s. On a photo category a click hid it, it stayed hidden after a photo turn, and the band brought it back. There were 0 console errors.

**Campus Events is full screen too** (2026-09-30, a screenshot of Graduation Day's page box with "so much empty space… the photos also to be filled the entire screen… every photo every video"). `events()` now returns `fit: 'cover', bleed: true`, as Student Achievements does, so every photograph fills the slide one at a time with the category row over its foot. Only the Sports group keeps `fit: 'rows'`, for its two reels side by side. Measured at 1600x900 with the rail collapsed: Graduation Day's photograph was 1826x1080 over a 1522x900 stage (the push-in), HR Conclave's trailer filled the stage and Sports stayed reels, with 0 console errors. Many of these photographs are small (125–960px) and read soft at this size; the clarity pass still puts the sharpest first.

**NGI's view is an organisation chart, with no photos** (2026-09-30: "I don't want you to show those photos… no photos of the founder and CEO… just cleanly, neatly show the hierarchy… NGI and under NGI the colleges… change the theme of that page"). `NccHero`'s NGI view now returns `hierarchyView()` (CSS `.nh-*`).
- **What it shows:**
  - the group on a navy card at the head: NGI's mark on a white plate, an orange rule drawing across its top, and "The group" / "Nagarjuna Group of Institutions" / "5 institutions";
  - a line that draws down and opens across;
  - one white card per college hanging from it: its number, its mark and its name.
- **NCET:** its card is the only button, with "Open profile".
- **Motion:** the head rises, the lines draw, the colleges drop in one after another, and then a slow orange light runs down the tree. Hover lifts a card, draws an orange bar across its top and dims the others.
- **Undo:** `societyView` (the four leaders) stays in the file, unused, and the leaders are still stored on the block, so one line in the view list brings them back.
- **Measured presenting at 1600x900:**
  - the head at 416,108 767x184;
  - five cards of 266x326 from y 396 to 722, against the bar at 806;
  - each drop on its card's centre (223/512/800/1088/1377);
  - 6/6 marks loaded, 0 photos, 0 console errors.

**Campus Life starts at 0:08** (2026-09-30: "start that video from the 7th or 8th second… trim the first seven or eight seconds"). The first 8s were cut from the untouched original (`Downloads/NGI-video-originals/Infrastructure/campus-life/mixed-zolo.mp4`, 52s) into a new file, `Infrastructure/campus-life/mixed-zolo-from8.mp4`: 44s, 848x480 at 24fps, a keyframe a second, fast-start. It has a new name so no cached copy of the old one can show. `publish-infrastructure-stream.cjs` points at it and was re-run; the old re-encoded file is still in the folder, unreferenced. **The media manifest's file index is now also rebuilt when it is 10s old**, because the uploads root's mtime does not move when a file lands in a subfolder, and a new film was missing from the loading screen until a restart.

## A desktop icon that opens straight into Chrome (2026-09-30)

"Add an icon that we can use for a desktop icon… when we click it opens automatically in Chrome." Two new files at the project root, plus a shortcut on the Desktop:

- **`NGI Presentation.ico`** — built by `tools/build-desktop-icon.cjs`, through headless Chrome's canvas, the same way `crop-image.cjs` rasterises (no image library, none planned). It draws the rail's own mark (`ngi-mark-9aef6887fa474ef2.png`, the same file the collapsed nav shows) on a navy rounded square with the orange rule, at the six sizes Windows actually uses (16–256px), and packs them by hand into one real `.ico` — the modern layout, each frame an embedded PNG. Re-run it if the mark ever changes.
- **`START PRESENTATION.bat`** now opens Chrome specifically (checked at its three normal install locations) rather than whatever the system default is, and falls back to the default browser only if Chrome is not installed. Everything else about it (start the bundled `runtime/node.exe`, wait 3s, detect an already-running server) is unchanged.
- **The Desktop shortcut**, `NGI Presentation.lnk`, points at the `.bat`, carries the new `.ico`, and starts minimized so the "keep this window open" console isn't the first thing on screen.

Measured: double-clicking the real shortcut on the Desktop started the server (port 4174 listening, `/` answers 200) and opened a real Chrome window titled "Organization Presentation Portal" — not a synthetic check, the actual shortcut file. The icon-generation Chrome ran on its own port and profile and was stopped by its own PID, never by name.

**This is per-machine, not per-repository.** The `.ico` is a real project file (safe to hand over with the zip); the Desktop shortcut is not — it is created fresh on whichever machine runs `tools/build-desktop-icon.cjs`'s companion setup, since a `.lnk` from one Windows account does not carry over to another user or computer. Reads `sudhir.r@ncetmail.com`'s Desktop here; do the equivalent (a `.lnk` via the same `WScript.Shell` technique) on a colleague's machine after they extract the zip.

## One launcher name on Windows and Mac (2026-10-01)

"One start presentation file… windows same thing, mac same thing." One file cannot be both: Windows runs only `.bat`, a Mac double-click runs only `.command`. So there are two launchers with the same name, `START PRESENTATION.bat` and `START PRESENTATION.command`, and each person double-clicks theirs.
- **Mac launcher:** picks the bundled Node for the chip (`runtime-mac/arm64/node` or `runtime-mac/x64/node`, Node 26.3.0, gitignored like `runtime/`), clears the download quarantine flag, opens Chrome (default browser if absent), and only opens the browser if the server is already up. Falls back to an installed `node`.
- **A Windows-made zip drops the executable bit**, so the `.command` and the Node binaries would not run on a Mac. `python tools/make-release-zip.py` writes the zip itself with those marked executable (and leaves out `Videos/`, `Photos/`, `Code/` and backups). **Use it, not Explorer's Send to zip.** Measured: the three files read 0o755 inside the zip.
- **Not tested on a real Mac.** Only `bash -n` syntax and the zip permissions were checked. First time on a Mac: right-click, Open.

**The desktop icon now makes itself** (2026-10-01: "for any system… an icon on the desktop… opens in the system browser… new laptop, first time after unzip"). A `.lnk` made here cannot travel (it stores this machine's path), so the launcher creates it on first run:
- **Windows:** `START PRESENTATION.bat` runs `tools/create-desktop-shortcut.ps1` (unless started with `/shortcut`, which the icon itself passes). It writes `NGI Presentation.lnk` to the real Desktop folder (OneDrive-redirected ones included) with the `.ico`, and does nothing if one already points at this folder. Move the folder and start the `.bat` once from the new place to repoint it. Failures are swallowed, so a locked-down PC still starts.
- **Mac:** `START PRESENTATION.command` writes a small `NGI Presentation.command` to `~/Desktop` that `exec`s the real one with `--from-shortcut`. Created by a script, it carries no download quarantine, so it opens without the Gatekeeper prompt. No custom icon on the Mac (not done).
- **Browser:** both launchers now open the **system default browser**, not Chrome specifically. This replaces the Chrome-first behaviour of 2026-09-30.
- **Measured (Windows):** the ps1 creates the icon with target, `/shortcut`, the `.ico` and working directory right; a second run is a no-op; the same call from `cmd` works. The Mac side was only syntax-checked.

**The card that is "on" lights up while the row scrolls** (2026-10-01: "whenever I'm scrolling through the categories, I'm not getting which one I'm on… that one scaled up a little, the rest a little dim… very smooth… mouse or hand, or hovering"). Every `stream-gallery` row (Legacy & Infrastructure, Campus Events, Student Achievements, the AI Films player):
- **Which card:** a pointer over a card wins. Otherwise, once the row has been scrolled (wheel or touchpad, either axis), the card nearest the middle of the row. It is worked out from the row's target offset, so the highlight leads the glide, and a card must be 14px nearer the middle than the current one to take over, so one between two does not flicker. A scroll clears the hover, because the cards move under a pointer that has not; the next pointer move sets it again. At rest, with no hover and no scroll, nothing is dimmed.
- **The look:** the card scales to 1.07, lifts on a shadow and takes a white ring, and its picture eases to 1.06. Every other card gets a navy overlay at 0.5 that fades in (an overlay, not a filter on large images). All of it eases on `--sg-ease` over 0.55s. The old `:hover` pair is neutralised so a card under a still pointer cannot light as well as the centred one.
- **Two CSS changes it needed:** the rail clips sideways only (`overflow-x: clip`), so the lifted card is not cut top and foot; and `.sg-card` entrance fills `backwards`, because a forwards fill keeps overriding the transform.
- **Measured (Campus Events, 1600x900):** hover lit card 1 (scale 1.07, the others at 0.5 overlay) and cleared on leaving; six wheel notches walked the focus 2, 3, 3, 4, 4, 5, always on the card nearest the middle; swiping back walked it back; scrolling while hovering handed the highlight to the centre card; 0 console errors. Dials: `scrolled`/`updateFocus` in `StreamGallery.js` and the `.is-focus` block at the end of `app.css`.


**Photos are full screen on every streaming tab, and the highlight reaches the ends of the row** (2026-10-01: "when a video plays it goes full screen, but when photos come it does not… and while scrolling it stops at the last third, it's not going to the last two").
- **Photos:** Legacy & Infrastructure was the one cover-mode tab without `bleed`, so its two letterbox bars (`.ch-bar`) stayed up. They fade only on a film page (`is-quiet`), so a film lost them after 1.5s and a photograph never did. Every cover-mode `stream-gallery` now carries `is-nobars` (any tab not in `rows` mode), which hides the bars. It is separate from `is-bleed`, which also shrinks the title to 46px, so Legacy keeps its 96px names.
- **Highlight at the ends:** the point being read is no longer the middle of the row. It slides from the first card's centre (row at its start) to the last card's centre (row at its end), because the row stops before the first and last two or three cards can reach the middle.
- **Measured (1600x900):** on all three tabs, every category's first page, photo or film, covers the whole slide (Legacy 8, Student Achievements 10, Campus Events 17). Forty wheel notches forward walked the focus 1…16 and held on the last of 17; forty back walked it to 0. 0 console errors.


**The playing category is the one lit, and the row hides on photos too** (2026-10-01: "while using the keypad, whatever video is playing, that category wasn't highlighting… whatever I last scrolled was… it should hide automatically like every other video, even photos").
- **The row now holds every category, in order, the playing one among them.** It used to hold every category but the one playing and trade cards in and out (`trade`, `slots`, `walked`), so the playing category could never be lit. Card j is category j now, and `play(gi)` puts one on the big screen. → plays the next category and ← the previous; past either end the tab turns. `chain` plays the next one.
- **At rest the playing card is lit.** Hover and scroll are previews: 1.6s (`PREVIEW`) after the last scroll, with no pointer on a card, the highlight goes back to the playing card and the row slides it into view (with 28px of air, so the scaled card is not clipped at the edge).
- **Quiet on every page:** `onFilm` is now always true, so the row, words, grade and count fade 1.5s after any page, photo or film. A new photo page leaves the row as it is (hidden stays hidden through the turns); a new category or film shows it, then lets it go. The bottom band, the row or a scroll brings it back.
- **Measured:** Campus Events: on arrival the lit card is the playing IKYA 2026; four → presses and one ← kept the lit card equal to the playing one every time and in view; a scroll lit GCAT 2025 and 2s later the highlight was back on the playing IKYA 2018, in view; a photo category went quiet by 2.7s and stayed quiet through a photo turn; the bottom band brought it back; → past the last category turned the tab. Legacy & Infrastructure: the landing enters on →, then → walked Campus Life, NCC, Labs with the lit card following. 0 console errors.


## Admissions 2027–28, a tab of doors after Academic Programmes (2026-10-05)

"Add these after the academic programs… the design like the NCET profile… dummy data for now… all the sections in one tab… if I click on any section it needs to expand and show the full details." Stage 1 items 1–5 of `Downloads/NCET Presentation - Planned Changes.docx`. A new block, **`admission-desk`** (`AdmissionsDesk.js`, `.ad-*`, in the schema; the server was restarted), published by `tools/publish-admissions.cjs` on a new row, key `admissions`, title "Admissions 2027–28", icon `clipboard-check`, placed after `programs`. Backup: `db-before-admissions-*`.
- **The page is the Profile of NCET bento:** the ghost name "Admissions" behind, `.bn-cell` white cards on #F4F4F4, isometric figures assembling (BentoPanel's `FIGURES` plus two new ones, `coins` and `envelope`). Five doors: Programmes & Intake (wide, the college figure with the seven branch chips), KCET College Code (tall, the code at 76px inside construction lines with orange handles), Fees (coins), Scholarships (medal), and a Contact strip across the foot. The small cards set words and drawing side by side.
- **Every card is a door.** A press grows it into a sheet over the grid (a FLIP from the card's own rectangle; screen rects divided by the FitSlide scale), with a veil behind. The sheet carries a bar (All sections, a pill per section, the Sample data badge) and the detail: left the kicker, title, lead, deadline and notes; right a table, cards, contacts and numbered steps on a dashed line. Its content rises in once the grow ends; switching pills crossfades. Back, the veil or Escape (capture phase, stopped, presenting kept) close it. → opens the first section, walks them, then turns the tab; ← walks back and closes from the first.
- **ALL FIGURES ARE SAMPLE DATA**: intake, fees, scholarship amounts, the deadline, the KCET code (shown as `E-XXX`) and the contacts (`+91 00000 00000`, `ncet.example`). `note` puts "Sample figures — to be confirmed by the Admissions office" on the page and "Sample data" on every sheet. Replace the data in the publisher and re-run when the Admissions office sends it; clear `note` then.
- **Measured presenting at 1600x900:** cards 190–782 against the bar at 806, 0 overflow, 0 clipped cards; all five sheets 56,104–1544,786 with nothing past their edges; Escape closes and stays presenting; → walked Programmes, Fees, Scholarships, KCET Code, Contact, then Centers of Excellence. 0 console errors.

**Then an opened section takes the whole slide, with icons** (same day: "I want this as full screen like the rest of the tabs… with icons"). The sheet is now the full slide on the pale dotted ground (no white card over the card, no veil), still growing out of the pressed card. Icons: every section pill (`icon` per section: graduation, briefcase, trophy, clipboard-check, phone), every programme row in the tables (`table.icons`, the same symbols Academic Programmes gives each course: code, chip, server, building, brain, bar-chart, shield), and every note (`notes` may be `{ icon, text }`, on a navy disc that turns orange on hover). The section's drawing fills the foot of the left column. Contact gained a "Documents to bring" row (`cardsTitle`) and the envelope figure, and its title is "Admissions are open" (2027–28 moved to the kicker) so it no longer breaks mid-year. Schema fields `icon`, `table.icons`, note objects and `cardsTitle`; the server was restarted. Measured presenting: all five sheets 0,0 1600x900, content clear of the bar at 806, → still walks the five then turns the tab, 0 console errors.

**Then end to end, with the answer as the hero** (same day: "I don't want whitespace on top and bottom… end to end… whatever main thing we are showing needs to be very much highlighted… everybody's eyes go there only"). The sheet body is a column whose detail takes all the height left. The main element stretches to fill its column: the table's rows share the height, and the cards share it with the steps below them. The columns that answer the question are set at 34px in the display face (`table.strong`, schema; intake on Programmes, both fee columns on Fees), with their headers in orange on the navy head. Programme names are 20px with 42px symbol tiles, and a row lights with an orange edge on hover. Scholarship amounts are 40px. On the KCET sheet the code is the hero: 150px in a construction-line box that fills the top of the right column, the four ways in become a compact row, and the small code box left the left column. The section drawings grow to fill the foot of the left column. Measured presenting: all five sheets fill 0–900 with content ending above the bar at 806, 0 console errors.


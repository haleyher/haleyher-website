# Handoff: Mixtape J-card Personal Site (haleyher.github.io)

## Overview
Personal website for Haley Hernandez styled as a physical cassette mixtape: a closed cassette case as the landing page, a "tape deck" main page where tracklist rows unfold in place (Side A = professional, Side B = personal), and a liner-notes page (the data blog) with clippings linking out to other GitHub Pages sites.

## About the Design Files
The files in this bundle are **design references created in HTML** — prototypes showing intended look and behavior, not production code to ship directly. The task is to **recreate these designs in the target environment**. Since this deploys to **GitHub Pages**, the recommended target is a static site (plain HTML/CSS/JS or a lightweight framework like Astro/Vite+React). `Mixtape Site.dc.html` uses a proprietary component runtime (`support.js`, `<x-dc>`, `sc-for`/`sc-if` template tags, a `Component` logic class near the bottom of the file) — read it for structure, styles, data, and handlers, but re-implement with standard HTML/JS.

The prototype shows three page designs side-by-side on one canvas (badges 3a, 3b, 3c). In production these are three routes/pages:
- 3a → `index.html` (landing)
- 3b → the tape deck (could be `index.html` post-"play", or `/tape`)
- 3c → `/liner-notes`

## Fidelity
**High-fidelity.** Colors, typography, spacing, copy, and interactions are final unless marked `[placeholder]`. Recreate pixel-perfectly.

## Design Tokens
Colors:
- Paper (page bg): `#f2efe6`; panel paper: `#f6f3ea`; cassette label cream: `#efebe0`; aged cream: `#e6e1d3`
- Ink (dark bg, text): `#23201d`; cassette plastic: `#2b2724`; landing bg: `#221f1c`
- Dusty pink: `#cf7f9d`; hot pink (accent/CTA): `#e8479b`; plum: `#8f4a63`
- Muted text: `#7a746c`, `#5e5850`, `#3a352f`; sticky-note pink: `#f9dce9`
- Masking tape: `rgba(233,224,196,.8)`; dotted rules: `rgba(35,32,29,.25–.35)`

Typography (Google Fonts):
- `Caveat` (400/600/700) — handwritten: names, track titles, annotations
- `Courier Prime` (400/700) — typewriter mono: labels, body, everything else
- Mono labels are lowercase or uppercase with letter-spacing `.14em–.28em`

Signature details:
- Everything sits slightly off-axis: rotations between −2deg and 2deg (per-row tilts alternate ±.2–.4deg)
- Pixel cross-stitch flowers: drawn as `box-shadow` pixel-art on a 3–4px anchor div (see the long box-shadow lists in the file); colors `#cf7f9d` / `#e8479b` / `#8f4a63`
- Masking-tape strips: rotated semi-transparent tan rectangles with tiny shadow
- Pink highlighter sweeps: `linear-gradient(104deg, transparent 3%, rgba(232,71,155,.3) 6%, ... 95%, transparent 98%)` behind key words
- Buttons: hot pink bg, white mono bold, hard plum drop shadow (`box-shadow: 0 6px 0 #8f4a63`)

## Screens

### 1. Landing (`3a`) — closed cassette case
Dark ink (`#221f1c`) full-viewport page, everything centered in a column.
- Handwritten corner annotations: "welcome <3" (top-left, cream 75%, rotate −4deg), "let me be ya tour guide ~" (top-right, dusty pink, rotate 3deg)
- Center: portrait J-card 320×470, cream paper, rotate −1.7deg, inside a translucent plastic shell (9px border `rgba(210,220,228,.14)` + diagonal highlight gradient overlay, inset −9px)
- Card content top→bottom: "A MIXTAPE FOR **YOU**" (mono uppercase, plum, "you" highlighted), "haley hernandez" (Caveat 700, 52px, hot pink, 2 lines, rotate −1deg), full-width B&W cutout headshot (`assets/headshot-pixel.png`, object-fit cover, top-aligned), footer row "side a / side b" ... "c-90 · est. 2026"
- Two pixel flowers bleed over the card's right edge and bottom-left
- Below card: `▶ PLAY NOW` button (rotate −.8deg) + "← press it. it's worth it" annotation
- Bottom corners: bordered stamp "REC · AUG 26 2026" (rotate −6deg), "xoxo *" scribble
- PLAY navigates to the tape deck

### 2. Tape deck (`3b`) — main page
Cream paper page, max content width 640px centered.
- Nav bar: "◉ rec — the mixtape site" left; right links "tape / liner notes / say hi" (active link ink with 2px hot-pink underline, inactive `#7a746c`)
- Header (centered): "NOW PLAYING" label; "haley hernandez" Caveat 58px in ink `#2B2724` with wavy pink underline (`text-decoration: underline wavy rgba(207,127,157,.6) 2px`, offset 8px, rotate −.6deg); side title in mono under it; "~ it's me!" scribble at right
- Cassette (centered, 400px, rotate 1deg): dark plastic `#2b2724`, rounded 8px, 4 corner screw dots, cream label inside with "SIDE A/B ... C-90" row, handwritten side title, pill window (rounded 48px, `#dfd8c8`) with two pink-rimmed reels (52px circles, ink centers, `#cf7f9d` rims of different thickness) and "▶ 02:41" between; below label: outlined `FLIP TO SIDE B ⟲` button (pink border, cream text, fills hot pink on hover). Two pink "*" scribbles sit beside the cassette.
- **Flip** swaps ALL side-dependent content (side title, tracklist) and closes any open track.
- Tracklist: "TRACKLIST — SIDE A" header row + "click a track to unfold it". Rows: circled number (1.5px plum-ish ring, rotate −4deg; hot-pink ring for the fav track), track name Caveat 22px, one-line mono description under it, duration right, caret ▾/▴. Row hover: `rgba(232,71,155,.12)`. Last row has no bottom border. "← my fav" pink annotation + highlighter sweep on the favorite track ("media i consume").
- **Accordion**: clicking a row toggles its panel inline (only one open at a time). Panel container padding-left 42px. Default panel = dashed plum frame (`1px dashed rgba(143,74,99,.45)`, bg `#f6f3ea`, rotate −.3deg, small tape strip on top edge) with mono body text and a handwritten sign-off "— that's the whole track. no extra page ~". Custom panels below.
- Under tracklist: link "→ don't forget to check out the liner notes!" (mono, plum, underlined) → liner notes page
- Footer bar: ink bg, cream mono: "haley hernandez © 2026" / "flip the tape" / "⏏ eject" (eject → landing)

#### Side A tracks & panels
Data lives in the `A` constant in the file. Tracks: 01 about me · 02 selected work · 03 work experiences · 04 leadership experiences · 05 tools & affiliations · 06 contact.
- **about me**: taped-photo card (118px, headshot, caption "hi, it's me ~", rotate −1.8deg) vertically centered beside dotted-leader stat rows (`education / hometown / roots / interests` in bold plum mono 70px-wide labels, values right-aligned ink mono)
- **selected work**: 2×2 grid of paper project tiles (rotate ±1deg): preview area 78px (live scaled `<iframe>` for "disappearing third spaces", striped placeholder otherwise), Caveat title, plum mono tag line. Whole tile is a link.
- **work experiences / leadership experiences**: stacked blocks, dotted rules between (none after last): bold lowercase mono company + hot-pink Caveat role on one baseline row, muted mono detail line under
- **tools & affiliations**: chip rows under uppercase plum labels — languages: outline chips (cream bg, ink text, 1px ink border, plum offset shadow `1px 2px 0`); software & tools: filled plum chips (cream text); affiliations: outline chips; programs: filled plum chips. All chips rotate alternately ±.3–1.5deg.
- **contact**: mono intro line + link rows: 22px squared icon chip (rotate −3deg; brand SVG icons via CDN — github/instagram/x/maildotru from `cdn.simpleicons.org/<name>/8f4a63`, linkedin from `unpkg.com/simple-icons@9/icons/linkedin.svg` tinted plum via CSS filter, "rm" text chip for roost), Caveat label (130px col), underlined plum mono value. Links: linkedin.com/in/haleyher, github @haleyher, insta @_haleyher, twitter @honiluna, haleyher@mit.edu, roost @haleyher.

#### Side B tracks & panels
Data in the `B` constant. Tracks: 01 on repeat this month · 02 film rolls, undeveloped · 03 media i consume (fav) · 04 unfinished drafts.
- **on repeat this month**: dark ink card (rotate .3deg): "TOP 5 · LAST 4 WEEKS" pink label + "synced from spotify"; 5 rows: rank, 34px art square placeholder, Caveat cream title + mono artist, duration (row 1 instead shows 3 animated pink EQ bars, `@keyframes eq { from{height:4px} to{height:12px} }` alternating). Footer: "refreshes monthly · spotify web api hook goes here". `TODO(claude-code)`: wire Spotify Web API top tracks.
- **film rolls, undeveloped**: dark film strip (no dashed frame): sprocket-hole bands top/bottom (repeating-linear-gradient cream rectangles), horizontally scrollable row of 7 photos (148px wide, 100px tall, Caveat pink captions). **Infinite loop**: photos rendered 3×; scroll position initialized to 1/3 of scrollWidth; on scroll, wrap when ≤ 0.5× or ≥ 2× of one-copy width. Photos in `assets/film/01–07.png`; order + captions in the `roll` array (mit ring delivery, klaipėda lithuania, warsaw poland + kc, new york city, san francisco, world cup boston, shpe on a ship + tristan).
- **media i consume**: two columns. Left "the bookshelf" (→ goodreads.com/profile/haleyher): 9 book spines (30px wide, varying heights 92–126px, palette colors, vertical mono titles `[book title]`) standing on a 5px plum shelf; hover lifts a spine −6px; handwritten "pull one off the shelf ~". Right "the film log" (→ letterboxd.com/haleyher): 3 ticket stubs (paper bg with a real punched notch: `background: radial-gradient(circle at 0 50%, transparent 0 5px, #f6f3ea 5px)`, `filter: drop-shadow` so the hole stays clear), Caveat title, pink ★ rating, muted note. `TODO`: pull real data from Goodreads/Letterboxd (RSS/scrape).
- **unfinished drafts**: corkboard of 4 sticky notes (25% wide each, palette bgs, rotate ±2deg, pushpin dot circle top-center pink/plum, mono 9.5px idea text, uppercase tag bottom-left like "needs data"); hover straightens + scales 1.03. Caption: "pinned to the corkboard until they're real. no promises."

(A guestbook wall UI — sticky-note wall + "TAPE IT UP" form — exists in the file but is currently removed from the tracklist; keep or drop.)

### 3. Liner notes page (`3c`)
Same nav (liner notes active) and footer ("⏮ back to the tape").
- Header: "LINER NOTES" label, "the data blog" Caveat 44px hot pink, mono subline
- Pinned essay card: dashed plum frame, tape strip, hot-pink corner badge "LIVES ON THIS SITE"; "My Data Story" highlighted title, meta line "why data science · aug 2026 · ~4 min", 3 mono paragraphs `[placeholder]`, handwritten sign-off. This essay is content on this site only.
- "CLIPPINGS · EACH OPENS ITS OWN SITE ↗" + dotted rule, then 3 equal-width cards (`flex: 1 1 0; min-width: 0`, rotate ±1deg, drop-shadow): mini browser chrome (3 dots, first pink; truncating URL pill), 120px preview (live `<iframe>` sized 500%×500% scaled 0.2, pointer-events none, "● LIVE" pink badge — used for https://haleyher.github.io/Disappearing-Third-Spaces/; striped placeholder + "preview still / gif" label otherwise), Caveat title, mono blurb, "read the full piece ↗". Whole card links out (new tab).

## State Management
- `side` ("A"|"B") — tape deck side; flip resets `openTrack`
- `openTrack` (index|null) — accordion, one open at a time
- Film strip scroll position (loop logic above)
- Guestbook entries (client-side array; persistence via giscus/GitHub Discussions or a tiny worker if kept)

## Assets (in `assets/`)
- `headshot.jpg` — original headshot
- `headshot-pixel.png` — processed version used everywhere: grayscale, background flood-fill removed (transparent), black point lifted to `#23201d`
- `film/01.png … 07.png` — film roll photos
- `resume.pdf` — source resume (content already extracted into the work/leadership/tools data)
- Icons: simple-icons CDN (see contact section)

## Files
- `Mixtape Site.dc.html` — the full prototype: all three page designs, all styles (inline), all data arrays and handlers (bottom `<script>` region)

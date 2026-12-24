# haleyher.github.io — the mixtape site

pls build A personal site shaped like a cassette mixtape. Plain HTML/CSS/JS, no build step,
no dependencies — deploys straight to GitHub Pages.

| Route            | File                     | What it is                                    |
| ---------------- | ------------------------ | --------------------------------------------- |
| `/`              | `index.html`             | Landing — the closed cassette case            |
| `/tape/`         | `tape/index.html`        | The tape deck: side A/B, tracks unfold in place |
| `/liner-notes/`  | `liner-notes/index.html` | The data blog + clippings to other sites       |
| `/credits/`      | `credits/index.html`     | Contact + colophon                             |
| `/architecture/` | `architecture/index.html`| The CV paper, embedded as a PDF                |
| `/galaxies/`     | `galaxies/index.html`    | The ensemble-MLP report + Julia notebook       |
| `/quantum-banking/` | `quantum-banking/index.html` | Science-writing piece on quantum + encryption |
| `/satbot/`       | `satbot/index.html`      | The 6.4210 robotics project                    |
| `/shpe/`         | `shpe/index.html`        | The SHPE MIT site rebuild + points database   |

## Layout

```
index.html, tape/, liner-notes/   the three pages
css/site.css                      all styles, design tokens at the top
js/data.js                        ← EDIT THIS to change words, links, photos
js/tape.js                        side flip, accordion, film loop, live data
js/liner.js                       renders the clipping cards
data/*.json                       generated — Spotify / Goodreads / Letterboxd
scripts/                          the fetchers that generate data/
assets/                           headshot, film roll, icons, resume
design/                           the original prototype — reference, not shipped
```

**To change copy, links, projects, film captions or corkboard notes, edit
`js/data.js`.** Everything else follows from it.

## Deploying

Settings → Pages → *Deploy from a branch* → `main` / `/ (root)`. That's it.
`.nojekyll` is present so Jekyll doesn't touch the files.

## Local preview

The pages fetch `data/*.json`, which `file://` blocks, so use a server:

```sh
python3 -m http.server 8000
# → http://127.0.0.1:8000
```

## Live data

Three panels on side B pull real data. None of it can be fetched from the
browser — Spotify needs a private token, and Goodreads and Letterboxd send no
CORS headers — so a GitHub Action fetches at build time, commits the JSON, and
Pages serves it as a static file.

`.github/workflows/refresh-data.yml` runs daily at 07:00 UTC (and on demand via
*Actions → refresh data → Run workflow*). If a fetch fails, the existing JSON is
left untouched, so the site keeps the last good data. If a file is missing or
empty, the panels fall back to the design placeholders in `js/data.js` — the
site never renders broken.

### "on repeat this month" — Spotify

Top tracks are per-user, so this needs a refresh token. One-time setup:

1. <https://developer.spotify.com/dashboard> → **Create app**.
   Add the redirect URI exactly: `http://127.0.0.1:8888/callback`
   (Spotify rejects `localhost` — it must be the loopback IP.)
2. Put the id and secret in a local `.env`:
   ```sh
   cp .env.example .env      # then fill in the two values
   ```
   `.env` is gitignored. **Never commit it** — this repo is public and Pages
   serves every file in it.
3. Mint the refresh token — this opens a browser so you can approve it as
   yourself; nobody else can do this step for you:
   ```sh
   node scripts/spotify-auth.mjs
   ```
   Open the printed URL, approve, then paste the token it prints back into
   `.env` as `SPOTIFY_REFRESH_TOKEN`. `node scripts/fetch-spotify.mjs` now works
   locally.

   The script picks its mode from `SPOTIFY_REDIRECT_URI`:

   | Redirect URI | What happens |
   | --- | --- |
   | `http://127.0.0.1:8888/callback` *(default)* | starts a local listener, catches the redirect itself — no copy-paste |
   | `https://haleyher.github.io/haleyher-website/callback.html` | `callback.html` shows you the code, you paste it back at the prompt |

   Both are equally valid; loopback is fewer steps. Whichever you pick, it has
   to be saved on the Spotify app *exactly* — the script prints the string in a
   banner so you can compare it against the dashboard.

   **If you get `redirect_uri: Not matching configuration`,** the URI isn't saved
   on the app that `.env` points at. Two causes: (a) you edited a *different*
   app — check the Client ID on the dashboard matches the one in the banner; or
   (b) Spotify's dashboard needs you to click the small **Add** button before
   **Save**, otherwise the field is silently dropped. Reload the settings page
   and confirm the URI shows as a saved row, not text in an empty input.
4. For the *scheduled* refresh to work on GitHub, the same three values also go
   in Repo → Settings → Secrets and variables → Actions:
   `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, `SPOTIFY_REFRESH_TOKEN`.
   The Action never reads `.env` — real environment variables take priority, so
   the two can't conflict.

The refresh token doesn't expire — you only do this once. Until it's set, the
job skips cleanly and the panel shows `[song title]` placeholders.

Window and count are in `site.config.json` (`short_term` = last ~4 weeks).

### "media i consume" — Goodreads + Letterboxd

Both are already wired and working, no secrets needed:

- **Goodreads** reads the public per-shelf RSS feed. The numeric user id is in
  `site.config.json` (`145937470`). It is *not* the vanity name — if it ever
  needs changing, open the profile, click *My Books*, and take the number out of
  the URL. A private profile needs `GOODREADS_RSS_KEY` as a secret.
- **Letterboxd** reads `letterboxd.com/<user>/rss/`. Diary entries only;
  rewatches of the same film are collapsed to the most recent one.

Run either by hand:

```sh
node scripts/fetch-shelf.mjs      # goodreads + letterboxd
node scripts/fetch-spotify.mjs    # needs the three env vars above
```

## Notes on the rebuild

- Recreated from `design/Mixtape Site.dc.html`. **That file is the source of
  truth** — it carries hand edits made in Claude Design. `design/HANDOFF.md`
  describes a few annotations the template doesn't actually contain ("let me be
  ya tour guide ~", "← press it. it's worth it", "~ it's me!", `*` scribbles
  beside the cassette, a sign-off and tape strip on the track panels, a bio
  paragraph in *about me*); where the two disagree, the template wins and those
  are deliberately absent. Nothing in `design/` is served as part of the site.
- Contact icons are self-hosted in `assets/icons/` (from simple-icons, CC0) and
  tinted with a CSS mask, so the site makes no third-party CDN requests at
  runtime. Google Fonts is the only external request.
- The design sized several elements with `content-box`; this stylesheet uses a
  `border-box` reset, so those values are pre-added (e.g. the reels are `66px`
  and `82px` outer, not `52px` + border). Comments mark each one.
- The guestbook UI in the prototype was already removed from the tracklist and
  needs a backend to persist, so it isn't included.
- Contact lives on `/credits/`, not in the tracklist — the design's track 06
  became its own page (cassette-style credits + a colophon).
- `/tape/#about-me`, `/tape/#media-i-consume` etc. open that track directly.

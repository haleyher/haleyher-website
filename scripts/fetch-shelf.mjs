#!/usr/bin/env node
/* ==========================================================================
   Goodreads + Letterboxd → data/books.json, data/films.json
   ("media i consume", side B track 03)
   --------------------------------------------------------------------------
   Neither site sends CORS headers, so the browser can't read these feeds
   directly — the fetch has to happen at build time. Goodreads retired its API
   in 2020, but the per-shelf RSS feeds still work; Letterboxd publishes a
   diary RSS feed per user.

   Config lives in site.config.json (env vars override):
     GOODREADS_USER_ID    numeric id — see the note in site.config.json
     GOODREADS_RSS_KEY    only needed if the profile isn't public
     LETTERBOXD_USER      defaults to the config value

   Usage:  node scripts/fetch-shelf.mjs
   ========================================================================== */

import { config, getText, writeData, rssItems, tag, stripHTML, clip, stars, loadEnv } from "./lib.mjs";

await loadEnv();

const cfg = await config();
const gr = cfg.goodreads || {};
const lb = cfg.letterboxd || {};

const GR_ID = process.env.GOODREADS_USER_ID || gr.userId || "";
const GR_KEY = process.env.GOODREADS_RSS_KEY || "";
const LB_USER = process.env.LETTERBOXD_USER || lb.user || "";

let failed = false;

/* ==========================================================================
   Goodreads — the bookshelf
   ========================================================================== */

function goodreadsURL(shelf) {
  const q = new URLSearchParams({ shelf, sort: "date_read", order: "d", per_page: "20" });
  if (GR_KEY) q.set("key", GR_KEY);
  return `https://www.goodreads.com/review/list_rss/${encodeURIComponent(GR_ID)}?${q}`;
}

function parseBooks(xml, reading) {
  return rssItems(xml).map((it) => {
    // Goodreads puts the clean title in <title> and repeats it in custom tags.
    const title = tag(it, "title") || tag(it, "book_title");
    const rating = Number(tag(it, "user_rating")) || 0;
    return {
      title: clip(title.replace(/\s*\([^)]*#\d[^)]*\)\s*$/, ""), 60),
      author: tag(it, "author_name").replace(/\s+/g, " "),
      url: tag(it, "link"),
      rating: rating || null,
      reading
    };
  }).filter((b) => b.title);
}

async function syncBooks() {
  if (!GR_ID) {
    console.log("· books: skipped — no goodreads userId in site.config.json");
    return;
  }

  const max = gr.maxBooks || 9;

  const [readXML, readingXML] = await Promise.all([
    getText(goodreadsURL(gr.shelfRead || "read")),
    getText(goodreadsURL(gr.shelfReading || "currently-reading")).catch(() => "")
  ]);

  const read = parseBooks(readXML, false);
  const reading = parseBooks(readingXML, true).slice(0, 1);

  if (!read.length && !reading.length) {
    throw new Error("goodreads returned no books — is the profile public, or is the user id wrong?");
  }

  // The design puts the currently-reading spine third on the shelf (it's the
  // hot-pink one), so slot it there and fill the rest with recent reads.
  const books = read.slice(0, max);
  if (reading.length) {
    books.splice(Math.min(2, books.length), 0, reading[0]);
    books.length = Math.min(books.length, max);
  }

  await writeData("books", { updated: new Date().toISOString(), source: "goodreads", books });
  console.log(books.map((b, i) => `  ${i + 1}. ${b.title}${b.reading ? " (reading)" : ""}`).join("\n"));
}

/* ==========================================================================
   Letterboxd — the film log
   ========================================================================== */

async function syncFilms() {
  if (!LB_USER) {
    console.log("· films: skipped — no letterboxd user in site.config.json");
    return;
  }

  const xml = await getText(`https://letterboxd.com/${encodeURIComponent(LB_USER)}/rss/`);

  // Entries with no written review still carry a description — Letterboxd fills
  // it with "Watched on <date>." boilerplate. That isn't a review.
  const BOILERPLATE = /^watched on \w+ \w+ \d{1,2}, \d{4}\.?$/i;

  const seen = new Set();

  const films = rssItems(xml)
    // list/story entries share the feed; only diary entries carry a film title
    .filter((it) => tag(it, "letterboxd:filmTitle"))
    // a rewatch logs the same film twice — keep the most recent entry only
    .filter((it) => {
      const key = tag(it, "letterboxd:filmTitle") + tag(it, "letterboxd:filmYear");
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .map((it) => {
      const rating = tag(it, "letterboxd:memberRating");
      const rewatch = tag(it, "letterboxd:rewatch") === "Yes";
      const raw = stripHTML(tag(it, "description"));
      const review = BOILERPLATE.test(raw) ? "" : raw;
      const year = tag(it, "letterboxd:filmYear");

      let note = review;
      if (!note) note = rewatch ? "rewatch" : year ? `(${year})` : "no notes";
      else if (rewatch) note = "rewatch · " + note;

      return {
        title: clip(tag(it, "letterboxd:filmTitle"), 40),
        year: year || null,
        rating: rating ? Number(rating) : null,
        stars: rating ? stars(rating) : "",
        note: clip(note, 34),
        url: tag(it, "link"),
        watched: tag(it, "letterboxd:watchedDate") || null
      };
    })
    .slice(0, lb.maxFilms || 3);

  if (!films.length) throw new Error("letterboxd returned no diary entries");

  await writeData("films", { updated: new Date().toISOString(), source: "letterboxd", films });
  console.log(films.map((f) => `  ${f.title} ${f.stars}`).join("\n"));
}

/* ---- run both; one failing shouldn't take the other down --------------- */

for (const [name, fn] of [["books", syncBooks], ["films", syncFilms]]) {
  try {
    await fn();
  } catch (e) {
    failed = true;
    console.error(`✗ ${name}: ${e.message}`);
  }
}

// Existing JSON is left untouched on failure, so the site keeps last-good data.
process.exit(failed ? 1 : 0);

#!/usr/bin/env node
/* ==========================================================================
   Spotify → data/spotify.json  ("on repeat this month", side B track 01)
   --------------------------------------------------------------------------
   Top tracks are per-user data, so this needs a user token, which means a
   refresh token — which is a secret. GitHub Pages is static and public, so the
   fetch happens here at build time and only the resulting JSON is published.

   Reads a local .env for hand runs; in CI these come from repo secrets
   (Settings → Secrets and variables → Actions):
     SPOTIFY_CLIENT_ID
     SPOTIFY_CLIENT_SECRET
     SPOTIFY_REFRESH_TOKEN   ← run `node scripts/spotify-auth.mjs` once to mint

   Usage:  node scripts/fetch-spotify.mjs
   ========================================================================== */

import { config, getJSON, writeData, skip, loadEnv } from "./lib.mjs";

await loadEnv(); // reads a local .env if present; real env vars take priority

const ID = process.env.SPOTIFY_CLIENT_ID;
const SECRET = process.env.SPOTIFY_CLIENT_SECRET;
const REFRESH = process.env.SPOTIFY_REFRESH_TOKEN;

if (!ID || !SECRET || !REFRESH) {
  skip("SPOTIFY_CLIENT_ID / SPOTIFY_CLIENT_SECRET / SPOTIFY_REFRESH_TOKEN not set");
}

const cfg = (await config()).spotify || {};
const timeRange = cfg.timeRange || "short_term";
const limit = cfg.limit || 5;

/* ---- 1. refresh token → access token ---------------------------------- */

const auth = Buffer.from(`${ID}:${SECRET}`).toString("base64");

let token, res;
try {
  token = await getJSON("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      authorization: `Basic ${auth}`,
      "content-type": "application/x-www-form-urlencoded"
    },
    body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: REFRESH })
  });
  if (!token.access_token) throw new Error("no access_token in the refresh response");
} catch (e) {
  // Existing data/spotify.json is left alone, so the site keeps last-good data.
  console.error(`✗ spotify auth failed: ${e.message}`);
  if (/invalid_grant|Invalid refresh token/i.test(e.message)) {
    console.error("\n  The refresh token doesn't belong to this client id. A token is bound to\n" +
      "  the app that issued it, so mixing apps gives exactly this error.\n" +
      "  Re-mint one against the current .env credentials:\n\n" +
      "      node scripts/spotify-auth.mjs\n");
  } else if (/invalid_client/i.test(e.message)) {
    console.error("\n  SPOTIFY_CLIENT_ID / SPOTIFY_CLIENT_SECRET don't match a real app.\n");
  } else {
    console.error("  Check the three values in .env.\n");
  }
  process.exit(1);
}

/* ---- 2. top tracks ----------------------------------------------------- */

const url = `https://api.spotify.com/v1/me/top/tracks?time_range=${timeRange}&limit=${limit}`;
try {
  res = await getJSON(url, { headers: { authorization: `Bearer ${token.access_token}` } });
} catch (e) {
  console.error(`✗ spotify top tracks failed: ${e.message}`);
  process.exit(1);
}

const ms = (n) => {
  const total = Math.round(n / 1000);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
};

const tracks = (res.items || []).map((t, i) => {
  const images = t.album?.images || [];
  return {
    rank: i + 1,
    title: t.name,
    artist: (t.artists || []).map((a) => a.name).join(", "),
    duration: ms(t.duration_ms),
    // smallest image is last; the design slot is only 34px
    art: images.length ? images[images.length - 1].url : null,
    url: t.external_urls?.spotify || null
  };
});

if (!tracks.length) skip("spotify returned no top tracks (not enough listening history yet?)");

await writeData("spotify", {
  updated: new Date().toISOString(),
  range: timeRange,
  tracks
});

console.log(tracks.map((t) => `  ${t.rank}. ${t.title} — ${t.artist}`).join("\n"));

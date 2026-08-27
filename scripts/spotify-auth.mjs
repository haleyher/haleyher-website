#!/usr/bin/env node
/* ==========================================================================
   One-time helper: mint a Spotify refresh token for the sync job.
   --------------------------------------------------------------------------
   1. Go to https://developer.spotify.com/dashboard → Create app.
      Add this exact Redirect URI:   http://127.0.0.1:8888/callback
      (Spotify rejects "localhost" — it has to be the loopback IP.)
   2. Run:
        SPOTIFY_CLIENT_ID=xxx SPOTIFY_CLIENT_SECRET=yyy node scripts/spotify-auth.mjs
   3. Open the printed URL, approve, and copy the refresh token it prints back.
   4. Save all three as GitHub Actions secrets:
        SPOTIFY_CLIENT_ID / SPOTIFY_CLIENT_SECRET / SPOTIFY_REFRESH_TOKEN

   The refresh token does not expire — you only do this once.
   ========================================================================== */

import { createServer } from "node:http";
import { randomBytes } from "node:crypto";

const ID = process.env.SPOTIFY_CLIENT_ID;
const SECRET = process.env.SPOTIFY_CLIENT_SECRET;
const PORT = 8888;
const REDIRECT = `http://127.0.0.1:${PORT}/callback`;

if (!ID || !SECRET) {
  console.error("Set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET first.\n" +
    "  SPOTIFY_CLIENT_ID=xxx SPOTIFY_CLIENT_SECRET=yyy node scripts/spotify-auth.mjs");
  process.exit(1);
}

const state = randomBytes(8).toString("hex");

const authUrl = "https://accounts.spotify.com/authorize?" + new URLSearchParams({
  response_type: "code",
  client_id: ID,
  scope: "user-top-read",
  redirect_uri: REDIRECT,
  state
});

const page = (title, body) =>
  `<!doctype html><meta charset="utf-8"><title>${title}</title>` +
  `<body style="font:14px ui-monospace,monospace;background:#f2efe6;color:#23201d;padding:48px">` +
  `<h1 style="color:#e8479b;font-size:20px">${title}</h1><p>${body}</p></body>`;

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
  if (url.pathname !== "/callback") { res.writeHead(404).end(); return; }

  const send = (code, html) => res.writeHead(code, { "content-type": "text/html" }).end(html);

  if (url.searchParams.get("state") !== state) {
    send(400, page("state mismatch", "Start over — this response didn't match the request."));
    return finish(1, "state mismatch (possible CSRF) — nothing saved");
  }

  const err = url.searchParams.get("error");
  if (err) {
    send(400, page("denied", err));
    return finish(1, `spotify said: ${err}`);
  }

  try {
    const r = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        authorization: "Basic " + Buffer.from(`${ID}:${SECRET}`).toString("base64"),
        "content-type": "application/x-www-form-urlencoded"
      },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code: url.searchParams.get("code"),
        redirect_uri: REDIRECT
      })
    });
    const data = await r.json();
    if (!data.refresh_token) throw new Error(JSON.stringify(data));

    send(200, page("all set ✓", "Copy the refresh token from your terminal, then close this tab."));
    console.log("\n─────────────────────────────────────────────");
    console.log("SPOTIFY_REFRESH_TOKEN=" + data.refresh_token);
    console.log("─────────────────────────────────────────────");
    console.log("Add that as a GitHub Actions secret. Keep it out of git.\n");
    finish(0);
  } catch (e) {
    send(500, page("token exchange failed", "Check the terminal."));
    finish(1, e.message);
  }
});

function finish(code, msg) {
  if (msg) console.error(msg);
  setTimeout(() => { server.close(); process.exit(code); }, 300);
}

server.listen(PORT, "127.0.0.1", () => {
  console.log("\nOpen this in your browser:\n\n" + authUrl + "\n\nwaiting for the redirect…");
});

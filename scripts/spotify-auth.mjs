#!/usr/bin/env node
/* ==========================================================================
   One-time helper: mint a Spotify refresh token for the sync job.
   --------------------------------------------------------------------------
   Works two ways, chosen automatically from SPOTIFY_REDIRECT_URI:

   A) loopback (default) — http://127.0.0.1:8888/callback
      Starts a tiny local server, catches the redirect, done. No copy-paste.

   B) hosted — e.g. https://haleyher.github.io/haleyher-website/callback.html
      Nothing local can catch that, so callback.html shows you the code and
      you paste it back here at the prompt.

   Either way the redirect URI must be saved on the Spotify app EXACTLY as it
   appears here — the banner prints it so you can compare.

   Setup:
     1. https://developer.spotify.com/dashboard → your app → Settings → Edit
        Add the redirect URI, click Add, then Save. Reload and confirm it
        shows as a saved row, not just text sitting in the input box.
     2. Put SPOTIFY_CLIENT_ID / SPOTIFY_CLIENT_SECRET in .env
        (and SPOTIFY_REDIRECT_URI too, if not using the loopback default)
     3. node scripts/spotify-auth.mjs

   The refresh token does not expire — you only do this once.
   ========================================================================== */

import { createServer } from "node:http";
import { randomBytes } from "node:crypto";
import { createInterface } from "node:readline";
import { loadEnv } from "./lib.mjs";

await loadEnv();

const ID = process.env.SPOTIFY_CLIENT_ID;
const SECRET = process.env.SPOTIFY_CLIENT_SECRET;

if (!ID || !SECRET) {
  console.error("✗ Set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in .env first.");
  process.exit(1);
}

const REDIRECT = (process.env.SPOTIFY_REDIRECT_URI || "http://127.0.0.1:8888/callback").trim();

let target;
try {
  target = new URL(REDIRECT);
} catch {
  console.error(`✗ SPOTIFY_REDIRECT_URI isn't a valid URL: ${REDIRECT}`);
  process.exit(1);
}

if (target.hostname === "localhost") {
  console.error("✗ Spotify rejects 'localhost'. Use 127.0.0.1 instead, in BOTH the dashboard and .env.");
  process.exit(1);
}

const isLoopback = target.hostname === "127.0.0.1" || target.hostname === "[::1]" || target.hostname === "::1";

if (!isLoopback && target.protocol !== "https:") {
  console.error(`✗ ${REDIRECT} is neither loopback nor https — Spotify won't accept it.`);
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

function banner() {
  const line = "─".repeat(64);
  console.log("\n" + line);
  console.log("This EXACT string must be saved as a Redirect URI on the Spotify app");
  console.log(`whose Client ID is ${ID.slice(0, 8)}…${ID.slice(-8)} — compare character by character:\n`);
  console.log("    " + REDIRECT);
  console.log(line);
  console.log(`\nmode: ${isLoopback ? "loopback (automatic)" : "hosted (paste the code back)"}`);
  console.log("\nOpen this in your browser:\n\n" + authUrl + "\n");
}

/* ---- shared: authorization code → refresh token ------------------------ */

async function exchange(code) {
  const r = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      authorization: "Basic " + Buffer.from(`${ID}:${SECRET}`).toString("base64"),
      "content-type": "application/x-www-form-urlencoded"
    },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: REDIRECT // must match the authorize call exactly
    })
  });
  const data = await r.json();

  if (!data.refresh_token) {
    const hint = data.error_description || data.error || JSON.stringify(data);
    throw new Error(
      `${hint}\n  If this says "Invalid redirect URI", the URI above is not saved on that app.\n` +
      `  If it says "Invalid authorization code", the code expired — just run this again.`
    );
  }

  console.log("\n" + "─".repeat(45));
  console.log("SPOTIFY_REFRESH_TOKEN=" + data.refresh_token);
  console.log("─".repeat(45));
  console.log("Paste that into .env, and add it as a GitHub Actions secret.");
  console.log("Then check it works:  node scripts/fetch-spotify.mjs\n");
}

/* ---- A) loopback: catch the redirect ourselves -------------------------- */

function loopbackFlow() {
  const PORT = Number(target.port) || 80;
  const PATH = target.pathname;

  const page = (title, body) =>
    `<!doctype html><meta charset="utf-8"><title>${title}</title>` +
    `<body style="font:14px ui-monospace,monospace;background:#f2efe6;color:#23201d;padding:48px">` +
    `<h1 style="color:#e8479b;font-size:20px">${title}</h1><p>${body}</p></body>`;

  const server = createServer(async (req, res) => {
    const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
    const send = (c, h) => res.writeHead(c, { "content-type": "text/html" }).end(h);

    if (url.pathname !== PATH) {
      send(404, page("wrong path", `This listener only answers <code>${PATH}</code>. ` +
        "Open the authorize URL from your terminal — Spotify sends you here itself."));
      return;
    }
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
      await exchange(url.searchParams.get("code"));
      send(200, page("all set ✓", "Copy the refresh token from your terminal, then close this tab."));
      finish(0);
    } catch (e) {
      send(500, page("token exchange failed", "Check the terminal."));
      finish(1, "✗ " + e.message);
    }
  });

  function finish(code, msg) {
    if (msg) console.error(msg);
    setTimeout(() => { server.close(); process.exit(code); }, 300);
  }

  server.on("error", (e) => {
    console.error(e.code === "EADDRINUSE"
      ? `✗ port ${PORT} is already in use — free it, or choose another port in BOTH the dashboard and .env.`
      : `✗ could not listen on ${PORT}: ${e.message}`);
    process.exit(1);
  });

  server.listen(PORT, "127.0.0.1", () => {
    banner();
    console.log("waiting for the redirect…");
  });
}

/* ---- B) hosted: the page shows the code, you paste it back -------------- */

async function hostedFlow() {
  banner();
  console.log("After you approve, you'll land on your own site and it will show you a code.");
  console.log("Paste it below (the whole URL of that page works too), then press enter.\n");

  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await new Promise((r) => rl.question("> ", r));
  rl.close();

  let code = answer.trim();
  if (!code) {
    console.error("✗ nothing pasted.");
    process.exit(1);
  }

  // Accept a pasted URL as well as a bare code
  if (/^https?:\/\//i.test(code)) {
    const u = new URL(code);
    const e = u.searchParams.get("error");
    if (e) {
      console.error(`✗ spotify said: ${e}`);
      process.exit(1);
    }
    const st = u.searchParams.get("state");
    if (st && st !== state) {
      console.error("✗ state mismatch — that URL is from a different run. Start over.");
      process.exit(1);
    }
    code = u.searchParams.get("code") || "";
    if (!code) {
      console.error("✗ no ?code= found in that URL.");
      process.exit(1);
    }
  }

  try {
    await exchange(code);
  } catch (e) {
    console.error("✗ " + e.message);
    process.exit(1);
  }
}

if (isLoopback) loopbackFlow();
else await hostedFlow();

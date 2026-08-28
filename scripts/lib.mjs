/* Shared helpers for the data-fetch scripts. Zero dependencies. */

import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

/**
 * Load key=value pairs from a local .env into process.env.
 * Real environment variables always win, so GitHub Actions secrets are never
 * shadowed by a stale local file. Missing .env is fine — that's the CI case.
 */
export async function loadEnv() {
  let raw;
  try {
    raw = await readFile(join(ROOT, ".env"), "utf8");
  } catch {
    return false;
  }
  for (const line of raw.split("\n")) {
    const m = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!m || line.trim().startsWith("#")) continue;
    let v = m[2].trim();
    // strip matching surrounding quotes, if any
    if (/^(".*"|'.*')$/s.test(v)) v = v.slice(1, -1);
    if (process.env[m[1]] === undefined) process.env[m[1]] = v;
  }
  return true;
}

export async function config() {
  try {
    return JSON.parse(await readFile(join(ROOT, "site.config.json"), "utf8"));
  } catch {
    return {};
  }
}

/** Write data/<name>.json, pretty-printed, only when the content changed. */
export async function writeData(name, payload) {
  const path = join(ROOT, "data", `${name}.json`);
  const next = JSON.stringify(payload, null, 2) + "\n";
  let prev = "";
  try { prev = await readFile(path, "utf8"); } catch { /* first run */ }

  // Ignore the timestamp when deciding whether anything really changed, so the
  // nightly job doesn't produce a commit every single day for no reason.
  const strip = (s) => s.replace(/^\s*"updated":.*$/m, "");
  if (strip(prev) === strip(next)) {
    console.log(`· ${name}.json unchanged`);
    return false;
  }
  await writeFile(path, next);
  console.log(`✓ wrote data/${name}.json`);
  return true;
}

export async function getText(url, init) {
  const res = await fetch(url, {
    ...init,
    headers: { "user-agent": "haleyher.github.io data sync", ...(init?.headers || {}) }
  });
  if (!res.ok) {
    // Surface the API's own explanation — "400 Bad Request" alone says nothing.
    let detail = "";
    try {
      const body = await res.text();
      const j = JSON.parse(body);
      detail = j.error_description || j.error?.message || j.error || body.slice(0, 200);
    } catch { /* non-JSON body; the status will have to do */ }
    throw new Error(`${res.status} ${res.statusText}${detail ? ` — ${detail}` : ""} (${url})`);
  }
  return res.text();
}

export async function getJSON(url, init) {
  return JSON.parse(await getText(url, init));
}

/* ---- the world's smallest RSS reader ---------------------------------- */

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", "#39": "'", nbsp: " " };

export function decode(s) {
  return String(s)
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
    .replace(/&([a-z#0-9]+);/gi, (m, n) => (n.toLowerCase() in ENTITIES ? ENTITIES[n.toLowerCase()] : m));
}

/** Split an RSS document into raw <item> blocks. */
export function rssItems(xml) {
  return [...xml.matchAll(/<item[\s>][\s\S]*?<\/item>/g)].map((m) => m[0]);
}

/** Read one child tag out of an <item> block. Handles CDATA and namespaces. */
export function tag(item, name) {
  const re = new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`);
  const m = item.match(re);
  if (!m) return "";
  return decode(m[1].replace(/^\s*<!\[CDATA\[/, "").replace(/\]\]>\s*$/, "")).trim();
}

/** Turn an HTML blob into a single line of plain text. */
export function stripHTML(html) {
  return decode(
    String(html)
      .replace(/<img[\s\S]*?>/gi, " ")
      .replace(/<br\s*\/?>/gi, " ")
      .replace(/<\/p>/gi, " ")
      .replace(/<[^>]+>/g, "")
  ).replace(/\s+/g, " ").trim();
}

/** Trim to a length that fits the design's one-line slots, on a word boundary. */
export function clip(s, max) {
  const t = String(s || "").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const sp = cut.lastIndexOf(" ");
  return (sp > max * 0.6 ? cut.slice(0, sp) : cut).replace(/[,;:.\s]+$/, "") + "…";
}

export function stars(rating) {
  const r = Number(rating) || 0;
  return "★".repeat(Math.floor(r)) + (r - Math.floor(r) >= 0.5 ? "½" : "");
}

/** Exit cleanly (not as a failure) when a sync just isn't configured yet. */
export function skip(msg) {
  console.log(`· skipped: ${msg}`);
  process.exit(0);
}

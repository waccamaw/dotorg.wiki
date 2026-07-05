#!/usr/bin/env node
/**
 * capture-screenshots.mjs — regenerate the user-guide screenshots.
 *
 * The gated member pages are rendered by the members-service Worker. This script
 * drives a headless browser against a LOCAL dev stack (never production, never
 * real PII) and captures each page as a member of leadership so the guide shows
 * the full experience.
 *
 * Prerequisites (see scripts/README.md):
 *   1. Run the members-service dev stack with dev-login enabled:
 *        cd ../members-service
 *        ENVIRONMENT=local DEV_LOGIN=1 just dev-stack      # serves :8787, seeded + corpus
 *   2. From this repo:  node scripts/capture-screenshots.mjs
 *
 * Config (env):
 *   WAC_BASE         default http://localhost:8787   (the local members-service Worker)
 *   WAC_LOGIN_EMAIL  default superterran@gmail.com    (an exec-leadership allowlist email)
 *
 * It writes PNGs into ../images/. A page that isn't reachable is logged and
 * skipped (so a partial stack still refreshes what it can) — the exit code is
 * non-zero if ANY target failed, so CI can tell.
 */
import { chromium } from "playwright";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const BASE = process.env.WAC_BASE || "http://localhost:8787";
const EMAIL = process.env.WAC_LOGIN_EMAIL || "superterran@gmail.com";
const IMAGES = join(dirname(fileURLToPath(import.meta.url)), "..", "images");

// Worker-served gated pages. The public login/portal-home shots are captured
// separately from the live public site (they aren't part of the dev stack).
const SHOTS = [
  { file: "03-library.png", path: "/members/library", waitFor: "body" },
  { file: "05-api-access.png", path: "/members/api-access", waitFor: "body" },
  { file: "06-usage.png", path: "/members/usage", waitFor: "body" },
  // A single record — resolved at runtime from the library's first link.
  { file: "04-record.png", path: "__firstRecord__", waitFor: "body" },
];

async function main() {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 1000 } });
  const page = await ctx.newPage();
  let failures = 0;

  // Dev-login: hitting the endpoint sets the session cookie on the context.
  const loginUrl = `${BASE}/api/dev-login?email=${encodeURIComponent(EMAIL)}`;
  const resp = await page.goto(loginUrl, { waitUntil: "domcontentloaded" }).catch(() => null);
  if (!resp || !resp.ok()) {
    console.error(
      `✗ dev-login failed at ${loginUrl} (HTTP ${resp ? resp.status() : "no response"}).\n` +
        `  Is the dev stack up with ENVIRONMENT=local DEV_LOGIN=1? See scripts/README.md.`,
    );
    await browser.close();
    process.exit(1);
  }
  console.log(`✓ signed in as ${EMAIL} (leadership)`);

  // Resolve the first library record for the single-record shot.
  let firstRecord = null;
  try {
    await page.goto(`${BASE}/members/library`, { waitUntil: "networkidle" });
    firstRecord = await page.$eval(
      'a[href*="/members/library/"]',
      (a) => a.getAttribute("href"),
    ).catch(() => null);
  } catch {
    /* handled per-shot below */
  }

  for (const shot of SHOTS) {
    const path = shot.path === "__firstRecord__" ? firstRecord : shot.path;
    if (!path) {
      console.error(`✗ ${shot.file}: no target (no library record found) — skipped`);
      failures++;
      continue;
    }
    try {
      const url = path.startsWith("http") ? path : `${BASE}${path}`;
      const r = await page.goto(url, { waitUntil: "networkidle" });
      if (!r || !r.ok()) throw new Error(`HTTP ${r ? r.status() : "none"}`);
      await page.waitForSelector(shot.waitFor, { timeout: 5000 }).catch(() => {});
      await page.screenshot({ path: join(IMAGES, shot.file), fullPage: true });
      console.log(`✓ ${shot.file}  ←  ${path}`);
    } catch (e) {
      console.error(`✗ ${shot.file} (${path}): ${e.message}`);
      failures++;
    }
  }

  await browser.close();
  if (failures) {
    console.error(`\n${failures} screenshot(s) failed.`);
    process.exit(1);
  }
  console.log("\nAll screenshots refreshed → images/");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

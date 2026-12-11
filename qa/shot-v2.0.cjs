/* QA for reiqbit.info v2.0 (rebrand). Node version: the VM python has no
   playwright module, but node playwright 1.65.1 is available under
   ~/workspace/aksara-protocol/node_modules with matching browsers in
   ~/.cache/ms-playwright.
   Serves dist/ on http://localhost:8124 and captures per-section screenshots
   at 1440 and 375, full pages at 360/390/768/1024/1366/1920, plus checks:
   no background video anywhere, no pause control, exact tagline, no
   Evangelion branding in the rendered page, palette tokens, proof section
   keeps its navy look, lightbox and mobile nav work, no horizontal scroll.
   Run: node qa/shot-v2.0.cjs */
const { chromium } = require("/home/hatch/workspace/aksara-protocol/node_modules/playwright");
const fs = require("fs");

const BASE = "http://localhost:8124/";
const OUT = "/home/hatch/workspace/reiqbit-info/qa/screenshots-v2.0";
const SECTIONS = ["top", "about", "records", "suspicious", "proofs", "contact"];
const FORBIDDEN = [
  "Rei Ayanami", "NERV", "UNIT-00", "UNIT-001", "PROJECT-00",
  "SILENT PROTOCOL", "GENESIS", "REI-00", "Khara", "Gainax",
  "Evangelion", "Ash",
];

const results = { console_errors: [], failed_requests: [], checks: {} };

function collect(page) {
  page.on("console", (m) => { if (m.type() === "error") results.console_errors.push(m.text()); });
  page.on("pageerror", (e) => results.console_errors.push(String(e)));
  page.on("requestfailed", (r) => results.failed_requests.push(`${r.url()} :: ${r.failure()?.errorText}`));
  page.on("response", (r) => { if (r.status() >= 400) results.failed_requests.push(`${r.url()} :: HTTP ${r.status()}`); });
}

(async () => {
  const browser = await chromium.launch();

  // --- main pass, desktop 1440 ---
  let page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  collect(page);
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(2000);
  Object.assign(results.checks, await page.evaluate((forbidden) => {
    const r = {};
    const text = document.body.innerText;
    r.videoElements = document.querySelectorAll("video").length;
    r.pauseTogglePresent = !!document.querySelector("[data-bg-toggle]");
    r.pauseVideoText = text.includes("Pause video");
    r.taglineExact = text.includes("somewhere between blocks and dreams.");
    r.forbiddenHits = forbidden.filter((t) => text.includes(t));
    r.navLabels = [...document.querySelectorAll(".site-nav a")].map((a) => a.textContent.trim());
    r.sectionIds = [...document.querySelectorAll("section[id]")].map((e) => e.id);
    r.hScroll1440 = document.documentElement.scrollWidth > document.documentElement.clientWidth;
    r.bodyBg = getComputedStyle(document.body).backgroundColor;
    r.bodyColor = getComputedStyle(document.body).color;
    r.proofsBg = getComputedStyle(document.querySelector("#proofs")).backgroundColor;
    r.proofsTitleColor = getComputedStyle(document.querySelector("#proofs .section-title")).color;
    r.proofsIntroColor = getComputedStyle(document.querySelector("#proofs .section-intro")).color;
    r.navFontSize = getComputedStyle(document.querySelector(".site-nav a")).fontSize;
    r.bodyFontSize = getComputedStyle(document.body).fontSize;
    r.images = [...document.querySelectorAll("img")].map((i) => ({
      src: i.getAttribute("src"), ok: i.complete && i.naturalWidth > 0,
      w: i.naturalWidth, h: i.naturalHeight,
    }));
    r.links = {
      x: document.querySelector('a[href="https://x.com/reiqbit"]') !== null,
      telegram: document.querySelector('a[href="https://t.me/akunwnii"]') !== null,
    };
    r.title = document.title;
    r.metaDescription = document.querySelector('meta[name="description"]')?.content;
    r.ogImage = document.querySelector('meta[property="og:image"]')?.content;
    r.favicon = document.querySelector('link[rel="icon"]')?.getAttribute("href");
    return r;
  }, FORBIDDEN));
  // anchor navigation: click each nav link, hash must follow
  const anchorHashes = {};
  for (const href of ["#about", "#records", "#suspicious", "#proofs", "#contact"]) {
    await page.evaluate((h) => document.querySelector(`a[href="${h}"]`)?.click(), href);
    await page.waitForTimeout(600);
    anchorHashes[href] = await page.evaluate(() => location.hash);
  }
  results.checks.anchorHashes = anchorHashes;
  // lightbox on the artwork, desktop
  let artBtn = await page.$(".artwork-btn");
  if (artBtn) {
    await artBtn.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await artBtn.click();
    await page.waitForTimeout(500);
    results.checks.lightboxOpens = await page.evaluate(() => document.querySelector("[data-lightbox]").classList.contains("open"));
    await page.keyboard.press("Escape");
    await page.waitForTimeout(300);
    results.checks.lightboxClosesOnEsc = await page.evaluate(() => !document.querySelector("[data-lightbox]").classList.contains("open"));
  }
  // mobile nav + lightbox at 375
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  results.checks.hScroll375 = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  const toggle = await page.$("[data-nav-toggle]");
  if (toggle) {
    await toggle.click();
    await page.waitForTimeout(300);
    results.checks.mobileNavOpens = await page.evaluate(() => document.querySelector("[data-nav]").classList.contains("nav-open"));
    await page.screenshot({ path: `${OUT}/375-nav-open.png` });
    await toggle.click();
    await page.waitForTimeout(200);
  }
  artBtn = await page.$(".artwork-btn");
  if (artBtn) {
    await artBtn.scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    await artBtn.click();
    await page.waitForTimeout(500);
    results.checks.mobileLightboxOpens = await page.evaluate(() => document.querySelector("[data-lightbox]").classList.contains("open"));
    await page.keyboard.press("Escape");
    await page.waitForTimeout(300);
    results.checks.mobileLightboxClosesOnEsc = await page.evaluate(() => !document.querySelector("[data-lightbox]").classList.contains("open"));
  }
  await page.close();

  // --- reduced motion ---
  let ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  page = await ctx.newPage();
  collect(page);
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  results.checks.reducedMotionVideoElements = await page.evaluate(() => document.querySelectorAll("video").length);
  results.checks.reducedMotionRevealsVisible = await page.evaluate(() => [...document.querySelectorAll(".reveal")].every((e) => getComputedStyle(e).opacity === "1"));
  await page.screenshot({ path: `${OUT}/1440-reduced-motion.png` });
  await page.close();
  await ctx.close();

  // --- per-section screenshots, 1440 and 375 ---
  for (const w of [1440, 375]) {
    page = await browser.newPage({ viewport: { width: w, height: 900 } });
    collect(page);
    await page.goto(BASE, { waitUntil: "networkidle" });
    await page.waitForTimeout(1500);
    await page.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });
    // Step-scroll through the whole page first: reveal-on-scroll elements
    // only become visible when they enter the viewport, and an instant jump
    // to the bottom skips the ones in the middle.
    await page.evaluate(async () => {
      const step = 600;
      for (let y = 0; y <= document.body.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 120));
      }
    });
    await page.waitForTimeout(600);
    for (const sec of SECTIONS) {
      await page.evaluate((s) => document.getElementById(s)?.scrollIntoView(), sec);
      await page.waitForTimeout(900);
      await page.screenshot({ path: `${OUT}/${w}-${sec}.png` });
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${OUT}/${w}-full.png`, fullPage: true });
    await page.close();
  }

  // --- full pages at 360, 390, 768, 1024, 1366, 1920 ---
  for (const w of [360, 390, 768, 1024, 1366, 1920]) {
    page = await browser.newPage({ viewport: { width: w, height: 900 } });
    collect(page);
    await page.goto(BASE, { waitUntil: "networkidle" });
    await page.waitForTimeout(1500);
    await page.evaluate(async () => {
      const step = 600;
      for (let y = 0; y <= document.body.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 120));
      }
    });
    await page.waitForTimeout(500);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);
    results.checks[`hScroll${w}`] = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    await page.screenshot({ path: `${OUT}/${w}-full.png`, fullPage: true });
    await page.close();
  }

  await browser.close();
  console.log(JSON.stringify(results, null, 2));
})().catch((e) => { console.error(e); process.exit(1); });

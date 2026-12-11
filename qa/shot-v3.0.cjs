/* QA for reiqbit.info v3.0 (final design refinement, reiqbit.my.id branding,
   device proofs, performance). Serves dist/ on http://localhost:8128 and
   captures full pages at 360/375/390/768/1024/1280/1440/1920 plus per-section
   shots at 1440/375. Checks: heading order 01-05, domain references, nav
   anchors (desktop + mobile), lightbox Escape, reduced-motion behaviour,
   zero console errors / failed requests, no horizontal scroll at any width.
   Run: (cd dist && python3 -m http.server 8128 &) ; OUT=qa/screenshots-v3.0/before node qa/shot-v3.0.cjs
   (OUT env var selects the output directory; default qa/screenshots-v3.0/after) */
const { chromium } = require("/home/hatch/workspace/aksara-protocol/node_modules/playwright");

const BASE = "http://localhost:8128/";
const OUT = process.env.OUT || "/home/hatch/workspace/reiqbit-info/qa/screenshots-v3.0/after";

const results = { console_errors: [], failed_requests: [], checks: {} };

function collect(page) {
  page.on("console", (m) => { if (m.type() === "error") results.console_errors.push(m.text()); });
  page.on("pageerror", (e) => results.console_errors.push(String(e)));
  page.on("requestfailed", (r) => results.failed_requests.push(`${r.url()} :: ${r.failure()?.errorText}`));
  page.on("response", (r) => { if (r.status() >= 400) results.failed_requests.push(`${r.url()} :: HTTP ${r.status()}`); });
}

const NAV = [
  { label: "About", href: "#about", heading: "about-heading" },
  { label: "Identity Records", href: "#records", heading: "records-heading" },
  { label: "Account History", href: "#suspicious", heading: "history-heading" },
  { label: "Device Proofs", href: "#proofs", heading: "proofs-heading" },
  { label: "Contact", href: "#contact", heading: "contact-heading" },
];

async function stepScroll(page) {
  await page.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });
  await page.evaluate(async () => {
    const step = 600;
    for (let y = 0; y <= document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
  });
  await page.waitForTimeout(600);
}

async function anchorCheck(page, width) {
  const out = {};
  for (const item of NAV) {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
    if (width < 900) {
      const expanded = await page.$eval("[data-nav-toggle]", (b) => b.getAttribute("aria-expanded"));
      if (expanded !== "true") {
        await page.click("[data-nav-toggle]");
        await page.waitForTimeout(400);
      }
    }
    await page.click(`.site-nav a[href="${item.href}"]`);
    await page.waitForTimeout(900);
    out[item.label] = await page.evaluate((headingId) => {
      const header = document.querySelector(".site-header");
      const h = document.getElementById(headingId);
      const hr = header.getBoundingClientRect();
      const r = h.getBoundingClientRect();
      return {
        headingTop: Math.round(r.top),
        headerBottom: Math.round(hr.bottom),
        visibleBelowHeader: r.top >= hr.bottom - 1 && r.top < window.innerHeight,
        opacity: getComputedStyle(h).opacity,
      };
    }, item.heading);
  }
  return out;
}

(async () => {
  const browser = await chromium.launch();

  // --- desktop 1440: structure, gaps, anchors, lightbox, domain refs ---
  let page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  collect(page);
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  Object.assign(results.checks, await page.evaluate(() => {
    const r = {};
    r.headingOrder = [...document.querySelectorAll(".section-index")].map((el) => el.textContent.trim());
    r.headingTexts = [...document.querySelectorAll(".section-title")].map((el) => el.textContent.trim());
    r.title = document.title;
    r.canonical = document.querySelector('link[rel="canonical"]')?.href || null;
    r.ogUrl = document.querySelector('meta[property="og:url"]')?.content || null;
    r.ogImage = document.querySelector('meta[property="og:image"]')?.content || null;
    r.bodyTextHasOldDomain = document.body.innerText.includes("reiqbit.info");
    r.bodyTextHasNewDomain = document.body.innerText.includes("reiqbit.my.id");
    r.originalArtworkLabels = [...document.querySelectorAll("figcaption, .meta")].filter((el) => /original artwork/i.test(el.textContent)).length;
    const gap = (fromSel, toId) => {
      const from = document.querySelector(fromSel);
      const to = document.getElementById(toId)?.closest(".section-head");
      if (!from || !to) return null;
      return Math.round(to.getBoundingClientRect().top - from.getBoundingClientRect().bottom);
    };
    r.gapAboutToRecords = gap("#about .about-grid", "records-heading");
    r.gapRecordsToHistory = gap("#records .records-list", "history-heading");
    r.gapHistoryToProofs = gap("#suspicious .previous-accounts", "proofs-heading");
    r.gapProofsToContact = gap("#proofs .proof-masonry", "contact-heading");
    r.heroTagline = document.querySelector(".hero-tagline")?.textContent.trim();
    const cmp = (id) => {
      const el = document.getElementById(id);
      const cs = getComputedStyle(el);
      return { fontFamily: cs.fontFamily.slice(0, 30), fontSize: cs.fontSize, fontWeight: cs.fontWeight };
    };
    r.style02 = cmp("records-heading");
    r.style03 = cmp("history-heading");
    r.style04 = cmp("proofs-heading");
    r.style05 = cmp("contact-heading");
    return r;
  }));
  results.checks.anchorsDesktop = await anchorCheck(page, 1440);
  const artBtn = await page.$(".artwork-btn");
  await artBtn.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await artBtn.click();
  await page.waitForTimeout(500);
  results.checks.lightboxOpens = await page.evaluate(() => document.querySelector("[data-lightbox]").classList.contains("open"));
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);
  results.checks.lightboxClosesOnEsc = await page.evaluate(() => !document.querySelector("[data-lightbox]").classList.contains("open"));
  await page.close();

  // --- reduced motion: reveals must be visible without animation ---
  page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  collect(page);
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  results.checks.reducedMotion = await page.evaluate(() => {
    const els = [...document.querySelectorAll(".reveal")];
    const visible = els.filter((el) => getComputedStyle(el).opacity === "1").length;
    return { revealTotal: els.length, revealVisible: visible };
  });
  await page.close();

  // --- mobile 375: anchors + lightbox + h-scroll ---
  page = await browser.newPage({ viewport: { width: 375, height: 800 } });
  collect(page);
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  results.checks.hScroll375 = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  results.checks.anchorsMobile = await anchorCheck(page, 375);
  const mBtn = await page.$(".artwork-btn");
  await mBtn.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await mBtn.click();
  await page.waitForTimeout(500);
  results.checks.mobileLightboxOpens = await page.evaluate(() => document.querySelector("[data-lightbox]").classList.contains("open"));
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);
  results.checks.mobileLightboxClosesOnEsc = await page.evaluate(() => !document.querySelector("[data-lightbox]").classList.contains("open"));
  await page.close();

  // --- per-section shots at 1440 and 375 ---
  for (const w of [1440, 375]) {
    page = await browser.newPage({ viewport: { width: w, height: 900 } });
    collect(page);
    await page.goto(BASE, { waitUntil: "networkidle" });
    await page.waitForTimeout(1500);
    await stepScroll(page);
    for (const [name, id] of [["top", "top"], ["about", "about"], ["records", "records"], ["history", "suspicious"], ["proofs", "proofs"], ["contact", "contact"]]) {
      await page.evaluate((sid) => document.getElementById(sid)?.scrollIntoView(), id);
      await page.waitForTimeout(900);
      await page.screenshot({ path: `${OUT}/${w}-${name}.png` });
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${OUT}/${w}-full.png`, fullPage: true });
    await page.close();
  }

  // --- full pages + h-scroll at remaining widths ---
  for (const w of [360, 390, 768, 1024, 1280, 1920]) {
    page = await browser.newPage({ viewport: { width: w, height: 900 } });
    collect(page);
    await page.goto(BASE, { waitUntil: "networkidle" });
    await page.waitForTimeout(1200);
    results.checks[`hScroll${w}`] = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    await stepScroll(page);
    await page.screenshot({ path: `${OUT}/${w}-full.png`, fullPage: true });
    await page.close();
  }

  await browser.close();
  console.log(JSON.stringify(results, null, 2));
})().catch((e) => { console.error(e); process.exit(1); });

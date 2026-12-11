/* QA for reiqbit.info v3.1 (final UI/UX refinement: deduped hero, compact
   sections, device proofs grouping). Serves dist/ on http://localhost:8128 and
   captures full pages at 360/375/390/768/1024/1280/1440/1920 plus per-section
   shots at 1440/375. Checks: hero dedup (no visible title/tagline, sr-only
   h1 present), heading order 01-05, proofs description + groups, records
   compactness, transparency corners, nav anchors (desktop + mobile),
   lightbox Escape, reduced-motion behaviour, zero console errors / failed
   requests, no horizontal scroll at any width.
   Run: (cd dist && python3 -m http.server 8128 &) ; OUT=qa/screenshots-v3.1/before node qa/shot-v3.1.cjs
   (OUT env var selects the output directory; default qa/screenshots-v3.1/after) */
const { chromium } = require("/home/hatch/workspace/aksara-protocol/node_modules/playwright");

const BASE = "http://localhost:8128/";
const OUT = process.env.OUT || "/home/hatch/workspace/reiqbit-info/qa/screenshots-v3.1/after";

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
  Object.assign(results.checks, await page.evaluate(async () => {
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
    // v3.1 hero dedup: no visible oversized title, tagline, or kicker.
    // The h1 and tagline exist only as sr-only text for AT/SEO.
    const vis = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return "absent";
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return cs.display === "none" || r.width <= 1 ? "hidden" : `visible ${Math.round(r.width)}x${Math.round(r.height)}`;
    };
    r.heroTitle = vis(".hero-title");
    r.heroTagline = vis(".hero-tagline");
    r.heroKicker = vis(".hero-kicker");
    const h1 = document.getElementById("hero-heading");
    r.heroH1 = h1 ? { text: h1.textContent.trim(), srOnly: getComputedStyle(h1).position === "absolute" && h1.getBoundingClientRect().width <= 1 } : null;
    r.heroSrTagline = [...document.querySelectorAll(".hero .sr-only")].map((el) => el.textContent.trim());
    r.heroBannerVisible = (() => {
      const img = document.querySelector(".hero-header-figure img");
      if (!img) return false;
      const r = img.getBoundingClientRect();
      return r.top < window.innerHeight && r.height > 100;
    })();
    // v3.1 records: one status, no numbering, no duplicate note.
    r.recordNumbers = document.querySelectorAll(".record-no").length;
    r.recordNotes = document.querySelectorAll(".record-note").length;
    r.recordStatus = document.querySelector(".record-status")?.textContent.replace(/\s+/g, " ").trim();
    // v3.1 proofs: exact description, groups, predate note.
    r.proofsDescription = document.querySelector("#proofs .section-intro")?.textContent.replace(/\s+/g, " ").trim();
    r.proofsNote = document.querySelector(".proof-note")?.textContent.replace(/\s+/g, " ").trim();
    r.proofGroups = [...document.querySelectorAll(".proof-group-title")].map((el) => el.textContent.trim());
    r.proofGroupCounts = [...document.querySelectorAll(".proof-group")].map((g) => g.querySelectorAll(".proof-item").length);
    r.proofLabels = [...document.querySelectorAll(".proof-no")].map((el) => el.textContent.trim());
    // Transparency: the three branding images must still have fully
    // transparent corners in the browser.
    const cornerAlpha = async (sel) => {
      const img = document.querySelector(sel);
      if (!img || !img.complete) return "no-image";
      const c = document.createElement("canvas");
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const ctx = c.getContext("2d");
      ctx.drawImage(img, 0, 0);
      const d = ctx.getImageData(0, 0, c.width, c.height).data;
      const at = (x, y) => d[(y * c.width + x) * 4 + 3];
      return [at(2, 2), at(c.width - 3, 2), at(2, c.height - 3), at(c.width - 3, c.height - 3)];
    };
    r.transparency = {
      header: await cornerAlpha(".hero-header-figure img"),
      profile: await cornerAlpha(".about-portrait img"),
      susList: await cornerAlpha(".artwork-btn img"),
    };
    // Section heading styles must match across 02-05.
    const cmp = (id) => {
      const el = document.getElementById(id);
      const cs = getComputedStyle(el);
      return { fontFamily: cs.fontFamily.slice(0, 30), fontSize: cs.fontSize, fontWeight: cs.fontWeight };
    };
    r.style02 = cmp("records-heading");
    r.style03 = cmp("history-heading");
    r.style04 = cmp("proofs-heading");
    r.style05 = cmp("contact-heading");
    // Content-to-heading gaps between sections, for rhythm checks.
    const gap = (fromSel, toId) => {
      const from = document.querySelector(fromSel);
      const to = document.getElementById(toId)?.closest(".section-head");
      if (!from || !to) return null;
      return Math.round(to.getBoundingClientRect().top - from.getBoundingClientRect().bottom);
    };
    r.gapAboutToRecords = gap("#about .about-facts", "records-heading");
    r.gapRecordsToHistory = gap("#records .records-list", "history-heading");
    r.gapHistoryToProofs = gap("#suspicious .previous-accounts", "proofs-heading");
    r.gapProofsToContact = gap("#proofs .proof-groups", "contact-heading");
    r.heroHeight = Math.round(document.querySelector(".hero")?.getBoundingClientRect().height || 0);
    r.recordsHeight = Math.round(document.getElementById("records")?.getBoundingClientRect().height || 0);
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

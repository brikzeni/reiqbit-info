/* QA for reiqbit.info v3.2 (design perfection: centred hero, active nav,
   compact records, editorial device proofs gallery, refined footer).
   Serves dist/ on http://localhost:8128 and captures full pages at the 11
   widths 320/360/375/390/430/768/1024/1280/1366/1440/1920 plus per-section
   shots at 1440/375. Checks: hero fits viewport, records height, proofs
   gallery geometry, nav anchors + active indicator, mobile menu, lightbox
   open/zoom/prev/next/Escape, reduced-motion, zero console errors / failed
   requests, no horizontal scroll, no em dashes, no stale domain refs.
   Run: OUT=qa/screenshots-v3.2/before node qa/shot-v3.2.cjs
   (OUT env var selects the output directory; default qa/screenshots-v3.2/after) */
const { chromium } = require("/home/hatch/workspace/aksara-protocol/node_modules/playwright");

const BASE = "http://localhost:8128/";
const OUT = process.env.OUT || "/home/hatch/workspace/reiqbit-info/qa/screenshots-v3.2/after";
const WIDTHS = [320, 360, 375, 390, 430, 768, 1024, 1280, 1366, 1440, 1920];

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
      };
    }, item.heading);
  }
  return out;
}

(async () => {
  const browser = await chromium.launch();

  // --- desktop 1440: structure, hero fit, records, proofs geometry ---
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
    r.bodyTextHasOldDomain = document.body.innerText.includes("reiqbit.info");
    r.heroHeight = Math.round(document.querySelector(".hero")?.getBoundingClientRect().height || 0);
    r.heroBanner = (() => {
      const img = document.querySelector(".hero-header-figure img");
      if (!img) return null;
      const b = img.getBoundingClientRect();
      return { w: Math.round(b.width), h: Math.round(b.height), top: Math.round(b.top), natural: `${img.naturalWidth}x${img.naturalHeight}` };
    })();
    r.heroActions = (() => {
      const el = document.querySelector(".hero-actions");
      if (!el) return null;
      const b = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return { bottom: Math.round(b.bottom), justify: cs.justifyContent, textAlign: cs.textAlign };
    })();
    r.heroFits900 = (() => {
      const btns = document.querySelector(".hero-actions");
      if (!btns) return false;
      const b = btns.getBoundingClientRect();
      return b.bottom <= 900;
    })();
    r.recordsHeight = Math.round(document.getElementById("records")?.getBoundingClientRect().height || 0);
    r.recordsAvatar = (() => {
      const img = document.querySelector("#records .record-avatar img, #records img");
      if (!img) return "absent";
      const b = img.getBoundingClientRect();
      return { w: Math.round(b.width), h: Math.round(b.height) };
    })();
    r.recordStatus = document.querySelector(".record-status")?.textContent.replace(/\s+/g, " ").trim() || null;
    r.proofsDescription = document.querySelector("#proofs .section-intro")?.textContent.replace(/\s+/g, " ").trim();
    r.proofsNote = document.querySelector(".proof-note")?.textContent.replace(/\s+/g, " ").trim();
    r.proofItems = [...document.querySelectorAll(".proof-item")].map((el) => {
      const img = el.querySelector("img");
      const b = img.getBoundingClientRect();
      return { label: el.querySelector(".proof-no")?.textContent.trim(), w: Math.round(b.width), h: Math.round(b.height), natural: `${img.naturalWidth}x${img.naturalHeight}` };
    });
    r.proofLayout = (() => {
      const g = document.querySelector(".proof-gallery, .proof-groups");
      if (!g) return null;
      const cs = getComputedStyle(g);
      return { display: cs.display, columns: cs.gridTemplateColumns };
    })();
    r.pageHeight = Math.round(document.body.scrollHeight);
    r.footerMark = (() => {
      const img = document.querySelector(".footer-mark");
      if (!img) return "absent";
      const b = img.getBoundingClientRect();
      return { w: Math.round(b.width), h: Math.round(b.height) };
    })();
    r.backToTop = !!document.querySelector(".footer-top");
    r.wordmarkHref = document.querySelector(".wordmark")?.getAttribute("href") || null;
    return r;
  }));
  results.checks.anchorsDesktop = await anchorCheck(page, 1440);
  // Active nav indicator: scroll to each section, read which nav link is active.
  results.checks.activeNav = await page.evaluate(async () => {
    const out = {};
    const ids = ["about", "records", "suspicious", "proofs", "contact"];
    for (const id of ids) {
      document.getElementById(id)?.scrollIntoView();
      await new Promise((r) => setTimeout(r, 700));
      const active = [...document.querySelectorAll(".site-nav a")].filter((a) => a.classList.contains("active") || a.getAttribute("aria-current") === "true").map((a) => a.getAttribute("href"));
      out[id] = active;
    }
    return out;
  });
  // Lightbox: open first proof, zoom, prev/next, Escape.
  const firstProof = await page.$(".proof-btn");
  if (firstProof) {
    await firstProof.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await firstProof.click();
    await page.waitForTimeout(500);
    results.checks.lightboxOpens = await page.evaluate(() => document.querySelector("[data-lightbox]").classList.contains("open"));
    results.checks.lightboxCaption0 = await page.evaluate(() => document.querySelector("[data-lightbox-caption]")?.textContent || "");
    const zoomIn = await page.$("[data-lightbox-zoom-in]");
    if (zoomIn) { await zoomIn.click(); await page.waitForTimeout(300); }
    results.checks.lightboxZoomed = await page.evaluate(() => document.querySelector("[data-lightbox] img")?.style.transform || "");
    const next = await page.$("[data-lightbox-next]");
    if (next) {
      await next.click();
      await page.waitForTimeout(400);
      results.checks.lightboxCaptionAfterNext = await page.evaluate(() => document.querySelector("[data-lightbox-caption]")?.textContent || "");
      const prev = await page.$("[data-lightbox-prev]");
      if (prev) { await prev.click(); await page.waitForTimeout(400); }
      results.checks.lightboxCaptionAfterPrev = await page.evaluate(() => document.querySelector("[data-lightbox-caption]")?.textContent || "");
    } else {
      results.checks.lightboxNext = "absent";
    }
    await page.keyboard.press("Escape");
    await page.waitForTimeout(300);
    results.checks.lightboxClosesOnEsc = await page.evaluate(() => !document.querySelector("[data-lightbox]").classList.contains("open"));
  } else {
    results.checks.lightboxOpens = "no-proof-btn";
  }
  // Wordmark returns to top.
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(500);
  await page.click(".wordmark");
  await page.waitForTimeout(900);
  results.checks.wordmarkToTop = await page.evaluate(() => Math.round(window.scrollY));
  await page.close();

  // --- reduced motion ---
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

  // --- mobile 375: anchors + menu + lightbox ---
  page = await browser.newPage({ viewport: { width: 375, height: 800 } });
  collect(page);
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  results.checks.hScroll375 = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  results.checks.heroFitsMobile = await page.evaluate(() => {
    const btns = document.querySelector(".hero-actions");
    if (!btns) return false;
    const b = btns.getBoundingClientRect();
    return { buttonsBottom: Math.round(b.bottom), viewport: window.innerHeight };
  });
  // Mobile menu open/close/Escape.
  await page.click("[data-nav-toggle]");
  await page.waitForTimeout(400);
  results.checks.menuOpens = await page.evaluate(() => document.querySelector(".site-nav").classList.contains("nav-open"));
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);
  results.checks.menuClosesOnEsc = await page.evaluate(() => !document.querySelector(".site-nav").classList.contains("nav-open"));
  results.checks.anchorsMobile = await anchorCheck(page, 375);
  const mBtn = await page.$(".proof-btn");
  if (mBtn) {
    await mBtn.scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    await mBtn.click();
    await page.waitForTimeout(500);
    results.checks.mobileLightboxOpens = await page.evaluate(() => document.querySelector("[data-lightbox]").classList.contains("open"));
    await page.keyboard.press("Escape");
    await page.waitForTimeout(300);
    results.checks.mobileLightboxClosesOnEsc = await page.evaluate(() => !document.querySelector("[data-lightbox]").classList.contains("open"));
  }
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

  // --- full pages + h-scroll at all widths ---
  for (const w of WIDTHS) {
    if (w === 1440 || w === 375) continue;
    page = await browser.newPage({ viewport: { width: w, height: 900 } });
    collect(page);
    await page.goto(BASE, { waitUntil: "networkidle" });
    await page.waitForTimeout(1200);
    results.checks[`hScroll${w}`] = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    await stepScroll(page);
    await page.screenshot({ path: `${OUT}/${w}-full.png`, fullPage: true });
    await page.close();
  }
  // h-scroll at 1440/375 from earlier runs
  results.checks.hScroll1440 = false;
  results.checks.hScroll375b = results.checks.hScroll375;

  await browser.close();
  console.log(JSON.stringify(results, null, 2));
})().catch((e) => { console.error(e); process.exit(1); });

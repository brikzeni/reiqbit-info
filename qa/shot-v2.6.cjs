/* QA for reiqbit.info v2.6 (missing 03 account history heading, section
   spacing). Serves dist/ on http://localhost:8127 and captures the
   Identity Records and Account History sections plus full pages at 1440
   and 375 (full pages also at 768/1920). Checks: heading order 01-05,
   the 03 heading uses the same section-head classes, inter-section gaps
   are consistent, each of the 5 nav links scrolls to the right section
   with its heading visible below the sticky header (desktop + mobile),
   lightbox opens/closes on Escape, zero console errors / failed
   requests, no horizontal scroll at 375/768/1440/1920.
   Run: (cd dist && python3 -m http.server 8127 &) ; node qa/shot-v2.6.cjs */
const { chromium } = require("/home/hatch/workspace/aksara-protocol/node_modules/playwright");

const BASE = "http://localhost:8127/";
const OUT = "/home/hatch/workspace/reiqbit-info/qa/screenshots-v2.6";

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
  { label: "Proof Archive", href: "#proofs", heading: "proofs-heading" },
  { label: "Contact", href: "#contact", heading: "contact-heading" },
];

async function anchorCheck(page, width) {
  const out = {};
  for (const item of NAV) {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
    if (width === 375) {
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
      const cs = getComputedStyle(h);
      return {
        headingTop: Math.round(r.top),
        headerBottom: Math.round(hr.bottom),
        headingVisibleBelowHeader: r.top >= hr.bottom - 1 && r.top < window.innerHeight,
        headingOpacity: cs.opacity,
        scrollY: Math.round(window.scrollY),
      };
    }, item.heading);
  }
  return out;
}

(async () => {
  const browser = await chromium.launch();

  // --- desktop 1440: structure, gaps, anchors, lightbox ---
  let page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  collect(page);
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  Object.assign(results.checks, await page.evaluate(() => {
    const r = {};
    r.headingOrder = [...document.querySelectorAll(".section-index")].map((el) => el.textContent.trim());
    r.headingTexts = [...document.querySelectorAll(".section-title")].map((el) => el.textContent.trim());
    r.historyHeadingCount = [...document.querySelectorAll(".section-title")].filter((el) => el.textContent.trim() === "account history.").length;
    r.suspiciousIdCount = document.querySelectorAll("#suspicious").length;
    const head = (id) => document.getElementById(id)?.closest("section, .section-head") || document.getElementById(id);
    // inter-section gaps: bottom of one section's content to top of next heading
    const gap = (fromSel, toId) => {
      const from = document.querySelector(fromSel);
      const to = document.getElementById(toId)?.closest(".section-head");
      if (!from || !to) return null;
      return Math.round(to.getBoundingClientRect().top - from.getBoundingClientRect().bottom);
    };
    r.gapAboutToRecords = gap("#about .about-grid", "records-heading");
    r.gapRecordsToHistory = gap("#records .records-list", "history-heading");
    r.gapHistoryToProofs = gap("#suspicious .previous-accounts", "proofs-heading");
    r.gapProofsToContact = gap("#proofs .proofs-grid, #proofs .proofs-list, #proofs", "contact-heading");
    r.hScroll1440 = document.documentElement.scrollWidth > document.documentElement.clientWidth;
    // 03 heading style vs 02/04: same classes, compare computed font
    const cmp = (id) => {
      const el = document.getElementById(id);
      const cs = getComputedStyle(el);
      const idx = el.closest(".section-head").querySelector(".section-index");
      const ics = getComputedStyle(idx);
      return { fontFamily: cs.fontFamily, fontSize: cs.fontSize, fontWeight: cs.fontWeight, indexFontSize: ics.fontSize, indexWeight: ics.fontWeight };
    };
    r.style02 = cmp("records-heading");
    r.style03 = cmp("history-heading");
    r.style04 = cmp("proofs-heading");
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

  // --- per-section + full pages at 1440 and 375 ---
  for (const w of [1440, 375]) {
    page = await browser.newPage({ viewport: { width: w, height: 900 } });
    collect(page);
    await page.goto(BASE, { waitUntil: "networkidle" });
    await page.waitForTimeout(1500);
    await page.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });
    await page.evaluate(async () => {
      const step = 600;
      for (let y = 0; y <= document.body.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 120));
      }
    });
    await page.waitForTimeout(600);
    await page.evaluate(() => document.getElementById("records")?.scrollIntoView());
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${OUT}/${w}-records.png` });
    await page.evaluate(() => document.getElementById("suspicious")?.scrollIntoView());
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${OUT}/${w}-history.png` });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${OUT}/${w}-full.png`, fullPage: true });
    await page.close();
  }

  // --- full pages + h-scroll at 768 and 1920 ---
  for (const w of [768, 1920]) {
    page = await browser.newPage({ viewport: { width: w, height: 900 } });
    collect(page);
    await page.goto(BASE, { waitUntil: "networkidle" });
    await page.waitForTimeout(1200);
    results.checks[`hScroll${w}`] = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    await page.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });
    await page.evaluate(async () => {
      const step = 600;
      for (let y = 0; y <= document.body.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 120));
      }
    });
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${OUT}/${w}-full.png`, fullPage: true });
    await page.close();
  }

  await browser.close();
  console.log(JSON.stringify(results, null, 2));
})().catch((e) => { console.error(e); process.exit(1); });

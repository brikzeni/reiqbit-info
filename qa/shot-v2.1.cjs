/* QA for reiqbit.info v2.1 (Proof Archive restyled to the sage palette).
   Node version: the VM python has no playwright module, but node
   playwright 1.65.1 is available under
   ~/workspace/aksara-protocol/node_modules with matching browsers in
   ~/.cache/ms-playwright.
   Serves dist/ on http://localhost:8125 and captures the Proof Archive
   section at 1440 and 375 plus full pages at 375/768/1440/1920, and
   checks: the #proofs section uses the sage tokens (same background and
   text colours as the rest of the site), no old navy/porcelain/crimson
   values anywhere in the served CSS or rendered page, all 4 proof images
   load at the same files/dimensions, the proof lightbox opens and closes
   on Escape (desktop and mobile), no console errors, no failed requests,
   no horizontal scroll.
   Run: node qa/shot-v2.1.cjs */
const { chromium } = require("/home/hatch/workspace/aksara-protocol/node_modules/playwright");
const fs = require("fs");

const BASE = "http://localhost:8125/";
const OUT = "/home/hatch/workspace/reiqbit-info/qa/screenshots-v2.1";
const OLD_COLOURS = [
  "#080d19", "#0c1322", "#111a2e", "#a4c9e8", "#7fa8c9",
  "#e8eaf0", "#b9bec9", "#7d8390", "#b82e3c", "#d95b66", "#d87a35",
  "rgb(8, 13, 25)", "rgb(12, 19, 34)", "rgb(17, 26, 46)",
  "rgb(164, 201, 232)", "rgb(232, 234, 240)", "rgb(184, 46, 60)",
  "rgb(216, 122, 53)",
];

const results = { console_errors: [], failed_requests: [], checks: {} };

function collect(page) {
  page.on("console", (m) => { if (m.type() === "error") results.console_errors.push(m.text()); });
  page.on("pageerror", (e) => results.console_errors.push(String(e)));
  page.on("requestfailed", (r) => results.failed_requests.push(`${r.url()} :: ${r.failure()?.errorText}`));
  page.on("response", (r) => { if (r.status() >= 400) results.failed_requests.push(`${r.url()} :: HTTP ${r.status()}`); });
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();

  // --- main pass, desktop 1440 ---
  let page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  collect(page);
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(2000);
  Object.assign(results.checks, await page.evaluate((oldColours) => {
    const r = {};
    const proofs = document.querySelector("#proofs");
    const cs = (el, prop) => getComputedStyle(el)[prop];
    r.proofsBg = cs(proofs, "backgroundColor");
    r.bodyBg = cs(document.body, "backgroundColor");
    r.proofsBgMatchesBody = r.proofsBg === r.bodyBg;
    r.proofsTitleColor = cs(proofs.querySelector(".section-title"), "color");
    r.contactTitleColor = cs(document.querySelector("#contact .section-title"), "color");
    r.proofsTitleMatchesContact = r.proofsTitleColor === r.contactTitleColor;
    r.proofsIntroColor = cs(proofs.querySelector(".section-intro"), "color");
    r.contactIntroColor = cs(document.querySelector("#contact .section-intro"), "color");
    r.proofsIntroMatchesContact = r.proofsIntroColor === r.contactIntroColor;
    r.proofsIndexColor = cs(proofs.querySelector(".section-index"), "color");
    r.contactIndexColor = cs(document.querySelector("#contact .section-index"), "color");
    r.proofsIndexMatchesContact = r.proofsIndexColor === r.contactIndexColor;
    r.expectedInk = "rgb(41, 43, 48)";
    r.expectedInkSoft = "rgb(58, 66, 59)";
    r.expectedSage = "rgb(164, 176, 160)";
    r.titleIsInk = r.proofsTitleColor === r.expectedInk;
    r.introIsInkSoft = r.proofsIntroColor === r.expectedInkSoft;
    r.proofLabelColor = cs(proofs.querySelector(".proof-no"), "color");
    r.proofBtnBg = cs(proofs.querySelector(".proof-btn"), "backgroundColor");
    r.proofBtnBorder = cs(proofs.querySelector(".proof-btn"), "borderTopColor");
    r.proofsSectionBorder = cs(proofs, "borderTopColor");
    r.aboutSectionBorder = cs(document.querySelector("#about"), "borderTopColor");
    r.proofsBorderMatchesAbout = r.proofsSectionBorder === r.aboutSectionBorder;
    r.proofsFocusOutline = getComputedStyle(proofs.querySelector(".proof-btn")).outlineColor;
    // old colours anywhere in the served stylesheets or rendered text
    const cssText = [...document.styleSheets]
      .map((s) => { try { return [...s.cssRules].map((x) => x.cssText).join("\n"); } catch { return ""; } })
      .join("\n").toLowerCase();
    r.oldColoursInCss = oldColours.filter((c) => cssText.includes(c));
    r.oldColourStringsInPageText = ["#080d19", "#a4c9e8", "#e8eaf0", "#b82e3c", "#d87a35"]
      .filter((c) => document.body.innerText.toLowerCase().includes(c));
    r.proofImages = [...proofs.querySelectorAll(".proof-btn img")].map((i) => ({
      src: i.getAttribute("src"), ok: i.complete && i.naturalWidth > 0,
      w: i.naturalWidth, h: i.naturalHeight,
    }));
    r.proofCount = proofs.querySelectorAll(".proof-item").length;
    r.hScroll1440 = document.documentElement.scrollWidth > document.documentElement.clientWidth;
    return r;
  }, OLD_COLOURS));
  // lightbox on a proof image, desktop
  const proofBtn = await page.$("#proofs .proof-btn");
  if (proofBtn) {
    await proofBtn.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await proofBtn.click();
    await page.waitForTimeout(500);
    Object.assign(results.checks, await page.evaluate(() => {
      const lb = document.querySelector("[data-lightbox]");
      return {
        proofLightboxOpens: lb.classList.contains("open"),
        lightboxBg: getComputedStyle(lb).backgroundColor,
        lightboxCloseColor: getComputedStyle(lb.querySelector("[data-lightbox-close]")).color,
        lightboxCaptionColor: getComputedStyle(lb.querySelector("[data-lightbox-caption]")).color,
      };
    }));
    await page.screenshot({ path: `${OUT}/1440-lightbox.png` });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(300);
    results.checks.proofLightboxClosesOnEsc = await page.evaluate(() => !document.querySelector("[data-lightbox]").classList.contains("open"));
  }
  // mobile 375: lightbox + h-scroll
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  results.checks.hScroll375 = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  const proofBtnM = await page.$("#proofs .proof-btn");
  if (proofBtnM) {
    await proofBtnM.scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    await proofBtnM.click();
    await page.waitForTimeout(500);
    results.checks.mobileProofLightboxOpens = await page.evaluate(() => document.querySelector("[data-lightbox]").classList.contains("open"));
    await page.keyboard.press("Escape");
    await page.waitForTimeout(300);
    results.checks.mobileProofLightboxClosesOnEsc = await page.evaluate(() => !document.querySelector("[data-lightbox]").classList.contains("open"));
  }
  await page.close();

  // --- per-section proofs screenshots, 1440 and 375 ---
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
    await page.evaluate(() => document.getElementById("proofs")?.scrollIntoView());
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${OUT}/${w}-proofs.png` });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${OUT}/${w}-full.png`, fullPage: true });
    await page.close();
  }

  // --- full pages at 768 and 1920 ---
  for (const w of [768, 1920]) {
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

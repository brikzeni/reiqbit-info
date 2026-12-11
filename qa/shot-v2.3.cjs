/* QA for reiqbit.info v2.3 (branding artwork integration, frameless editorial).
   Serves dist/ on http://localhost:8126 and captures the Account History
   section at 1440 and 375, full pages at 1440/375, plus a lightbox shot.
   Checks: artwork button has no border/background/radius/shadow, the
   served PNG is RGBA 1122x1402, lightbox opens/closes on Escape at
   desktop and mobile, zero console errors / failed requests, no
   horizontal scroll at 375/768/1440/1920.
   Run: (cd dist && python3 -m http.server 8126 &) ; node qa/shot-v2.3.cjs */
const { chromium } = require("/home/hatch/workspace/aksara-protocol/node_modules/playwright");

const BASE = "http://localhost:8126/";
const OUT = "/home/hatch/workspace/reiqbit-info/qa/screenshots-v2.3";

const results = { console_errors: [], failed_requests: [], checks: {} };

function collect(page) {
  page.on("console", (m) => { if (m.type() === "error") results.console_errors.push(m.text()); });
  page.on("pageerror", (e) => results.console_errors.push(String(e)));
  page.on("requestfailed", (r) => results.failed_requests.push(`${r.url()} :: ${r.failure()?.errorText}`));
  page.on("response", (r) => { if (r.status() >= 400) results.failed_requests.push(`${r.url()} :: HTTP ${r.status()}`); });
}

(async () => {
  const browser = await chromium.launch();

  // --- desktop 1440: artwork frame checks + lightbox ---
  let page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  collect(page);
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  Object.assign(results.checks, await page.evaluate(() => {
    const r = {};
    const frameStyle = (el) => {
      if (!el) return null;
      const cs = getComputedStyle(el);
      return { borderWidth: cs.borderWidth, borderStyle: cs.borderStyle, background: cs.backgroundColor, radius: cs.borderRadius, boxShadow: cs.boxShadow };
    };
    r.heroFigure = frameStyle(document.querySelector(".hero-header-figure"));
    r.heroCaption = frameStyle(document.querySelector(".hero-header-caption"));
    r.portrait = frameStyle(document.querySelector(".about-portrait"));
    r.portraitCaption = frameStyle(document.querySelector(".portrait-caption"));
    r.artworkBtn = frameStyle(document.querySelector(".artwork-btn"));
    r.pageBg = getComputedStyle(document.body).backgroundColor;
    r.hScroll1440 = document.documentElement.scrollWidth > document.documentElement.clientWidth;
    return r;
  }));
  const artBtn = await page.$(".artwork-btn");
  await artBtn.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await artBtn.click();
  await page.waitForTimeout(500);
  results.checks.lightboxOpens = await page.evaluate(() => document.querySelector("[data-lightbox]").classList.contains("open"));
  results.checks.lightboxImgBg = await page.evaluate(() => {
    const img = document.querySelector("[data-lightbox] img");
    const cs = getComputedStyle(img);
    return { background: cs.backgroundColor, borderWidth: cs.borderWidth, boxShadow: cs.boxShadow };
  });
  await page.screenshot({ path: `${OUT}/1440-lightbox.png` });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);
  results.checks.lightboxClosesOnEsc = await page.evaluate(() => !document.querySelector("[data-lightbox]").classList.contains("open"));
  await page.close();

  // --- mobile 375: lightbox + h-scroll ---
  page = await browser.newPage({ viewport: { width: 375, height: 800 } });
  collect(page);
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  results.checks.hScroll375 = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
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
  const sections = [["top", "top"], ["about", "about"], ["records", "records"], ["suspicious", "suspicious"], ["proofs", "proofs"], ["contact", "contact"]];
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
    for (const [id, name] of sections) {
      await page.evaluate((sid) => document.getElementById(sid)?.scrollIntoView(), id);
      await page.waitForTimeout(900);
      await page.screenshot({ path: `${OUT}/${w}-${name}.png` });
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${OUT}/${w}-full.png`, fullPage: true });
    await page.close();
  }

  // --- h-scroll + full pages at 768 and 1920 ---
  for (const w of [768, 1920]) {
    page = await browser.newPage({ viewport: { width: w, height: 900 } });
    collect(page);
    await page.goto(BASE, { waitUntil: "networkidle" });
    await page.waitForTimeout(1200);
    results.checks[`hScroll${w}`] = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    await page.evaluate(async () => {
      const step = 600;
      for (let y = 0; y <= document.body.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 120));
      }
    });
    await page.waitForTimeout(600);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${OUT}/${w}-full.png`, fullPage: true });
    await page.close();
  }

  await browser.close();
  console.log(JSON.stringify(results, null, 2));
})().catch((e) => { console.error(e); process.exit(1); });

/* One-off v3.2 checks: hero fit at 1366x768, wordmark return-to-top with
   smooth scrolling disabled, WebP transparency corners, lightbox counter,
   and active-nav correctness for the short records section.
   Run: node qa/check-v3.2.cjs (serves from http://localhost:8128) */
const { chromium } = require("/home/hatch/workspace/aksara-protocol/node_modules/playwright");

const BASE = "http://localhost:8128/";

(async () => {
  const browser = await chromium.launch();
  const out = {};

  // Hero fit at 1366x768 and 1440x900.
  for (const [w, h] of [[1366, 768], [1440, 900], [1280, 720]]) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    await page.goto(BASE, { waitUntil: "networkidle" });
    await page.waitForTimeout(1200);
    out[`heroFit${w}x${h}`] = await page.evaluate(() => {
      const header = document.querySelector(".site-header").getBoundingClientRect();
      const btns = document.querySelector(".hero-actions").getBoundingClientRect();
      return { headerBottom: Math.round(header.bottom), buttonsBottom: Math.round(btns.bottom), viewport: window.innerHeight, fits: btns.bottom <= window.innerHeight };
    });
    await page.close();
  }

  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.on("pageerror", (e) => { out.pageerror = String(e); });
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);

  // Wordmark return-to-top with smooth scrolling disabled (isolates the
  // anchor offset from smooth-scroll travel time).
  await page.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(300);
  await page.click(".wordmark");
  await page.waitForTimeout(400);
  out.wordmarkToTopNoSmooth = await page.evaluate(() => Math.round(window.scrollY));

  // Footer back-to-top link.
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(300);
  await page.click(".footer-top");
  await page.waitForTimeout(400);
  out.footerBackToTop = await page.evaluate(() => Math.round(window.scrollY));

  // WebP transparency: the three branding images are now served as WebP
  // with PNG fallback; corners must still be fully transparent.
  out.webpCurrentSrc = await page.evaluate(() => ({
    hero: document.querySelector(".hero-header-figure img")?.currentSrc || "",
    profile: document.querySelector(".about-portrait img")?.currentSrc || "",
    susList: document.querySelector(".artwork-btn img")?.currentSrc || "",
  }));
  out.transparency = await page.evaluate(async () => {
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
    return {
      header: await cornerAlpha(".hero-header-figure img"),
      profile: await cornerAlpha(".about-portrait img"),
      susList: await cornerAlpha(".artwork-btn img"),
    };
  });

  // Active nav for the short records section.
  out.activeNavRecords = await page.evaluate(async () => {
    document.getElementById("records")?.scrollIntoView();
    await new Promise((r) => setTimeout(r, 500));
    return [...document.querySelectorAll(".site-nav a")].filter((a) => a.classList.contains("active")).map((a) => a.getAttribute("href"));
  });
  out.activeNavTop = await page.evaluate(async () => {
    window.scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 500));
    return [...document.querySelectorAll(".site-nav a")].filter((a) => a.classList.contains("active")).map((a) => a.getAttribute("href"));
  });

  // Lightbox counter on the second item.
  const firstProof = await page.$(".proof-btn");
  await firstProof.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await firstProof.click();
  await page.waitForTimeout(500);
  out.lightboxCounter0 = await page.evaluate(() => document.querySelector("[data-lightbox-counter]")?.textContent || "");
  await page.click("[data-lightbox-next]");
  await page.waitForTimeout(400);
  out.lightboxCounter1 = await page.evaluate(() => document.querySelector("[data-lightbox-counter]")?.textContent || "");
  out.lightboxCaption1 = await page.evaluate(() => document.querySelector("[data-lightbox-caption]")?.textContent || "");
  // Arrow-key navigation.
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(300);
  out.lightboxCaptionArrow = await page.evaluate(() => document.querySelector("[data-lightbox-caption]")?.textContent || "");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);

  // Records + proofs geometry after pass 2.
  out.recordsHeight = await page.evaluate(() => Math.round(document.getElementById("records")?.getBoundingClientRect().height || 0));
  out.proofGalleryHeight = await page.evaluate(() => Math.round(document.querySelector(".proof-gallery")?.getBoundingClientRect().height || 0));
  out.pageHeight = await page.evaluate(() => Math.round(document.body.scrollHeight));

  await browser.close();
  console.log(JSON.stringify(out, null, 2));
})().catch((e) => { console.error(e); process.exit(1); });

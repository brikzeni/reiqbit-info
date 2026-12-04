"""QA screenshots + checks for the reiqbit.info build.

Serves dist/ on http://localhost:8123 (already running) and captures
screenshots at 375, 390, 768, 1024, 1440, 1920px, plus interaction checks.
"""
import json
import sys
from playwright.sync_api import sync_playwright

BASE = "http://localhost:8123/"
OUT = "/home/hatch/workspace/reiqbit-info/qa/screenshots"
WIDTHS = [375, 390, 768, 1024, 1440, 1920]

results = {"console_errors": [], "failed_requests": [], "checks": {}}

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page()
    page.on("console", lambda m: results["console_errors"].append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: results["console_errors"].append(str(e)))
    page.on("requestfailed", lambda r: results["failed_requests"].append(f"{r.url} :: {r.failure}"))
    page.on("response", lambda r: results["failed_requests"].append(f"{r.url} :: HTTP {r.status}") if r.status >= 400 else None)

    page.goto(BASE, wait_until="networkidle")
    page.wait_for_timeout(800)

    # Structural checks in the live DOM
    checks = page.evaluate("""() => {
      const banner = document.querySelector('.hero-banner-figure img');
      const profile = document.querySelector('.about-portrait img');
      const r = {};
      if (banner) {
        const b = banner.getBoundingClientRect();
        r.banner = {
          natural: [banner.naturalWidth, banner.naturalHeight],
          rendered: [Math.round(b.width), Math.round(b.height)],
          aspectNatural: +(banner.naturalWidth / banner.naturalHeight).toFixed(3),
          aspectRendered: +(b.width / b.height).toFixed(3),
          objectFit: getComputedStyle(banner).objectFit,
          complete: banner.complete,
        };
      }
      if (profile) {
        const b = profile.getBoundingClientRect();
        r.profile = {
          natural: [profile.naturalWidth, profile.naturalHeight],
          rendered: [Math.round(b.width), Math.round(b.height)],
          aspectNatural: +(profile.naturalWidth / profile.naturalHeight).toFixed(3),
          aspectRendered: +(b.width / b.height).toFixed(3),
          objectFit: getComputedStyle(profile).objectFit,
          complete: profile.complete,
        };
      }
      const art = document.querySelector('.artwork-btn img');
      if (art) {
        const b = art.getBoundingClientRect();
        r.artwork = {
          natural: [art.naturalWidth, art.naturalHeight],
          rendered: [Math.round(b.width), Math.round(b.height)],
          aspectNatural: +(art.naturalWidth / art.naturalHeight).toFixed(3),
          aspectRendered: +(b.width / b.height).toFixed(3),
          complete: art.complete,
        };
      }
      r.artworkCount = document.querySelectorAll('.artwork-btn img').length;
      r.title = document.title;
      r.ogImage = document.querySelector('meta[property="og:image"]')?.content;
      r.faviconJpeg = document.querySelector('link[rel="icon"][type="image/jpeg"]')?.href;
      r.twitterImage = document.querySelector('meta[name="twitter:image"]')?.content;
      r.links = [...document.querySelectorAll('a[href^="http"]')].map(a => a.href);
      r.hScroll = document.documentElement.scrollWidth > document.documentElement.clientWidth;
      r.sections = [...document.querySelectorAll('section[id], footer')].map(e => e.id || 'footer');
      return r;
    }""")
    results["checks"] = checks

    # Mobile nav toggle at 375px
    page.set_viewport_size({"width": 375, "height": 800})
    page.wait_for_timeout(300)
    toggle = page.query_selector("[data-nav-toggle]")
    if toggle:
        toggle.click()
        page.wait_for_timeout(300)
        results["checks"]["mobileNavOpens"] = page.evaluate(
            "() => document.querySelector('[data-nav]').classList.contains('nav-open')"
        )
        page.screenshot(path=f"{OUT}/375-nav-open.png")
        toggle.click()
        page.wait_for_timeout(200)

    # Lightbox test at 375px: open the artwork, zoom in, screenshot, Esc.
    page.set_viewport_size({"width": 375, "height": 800})
    page.goto(BASE, wait_until="networkidle")
    page.wait_for_timeout(600)
    art_btn = page.query_selector(".artwork-btn")
    if art_btn:
        art_btn.scroll_into_view_if_needed()
        page.wait_for_timeout(400)
        art_btn.click()
        page.wait_for_timeout(500)
        results["checks"]["lightboxOpens"] = page.evaluate(
            "() => document.querySelector('[data-lightbox]').classList.contains('open')"
        )
        zoom_in = page.query_selector("[data-lightbox-zoom-in]")
        if zoom_in:
            zoom_in.click()
            page.wait_for_timeout(300)
            results["checks"]["lightboxZoom"] = page.evaluate(
                "() => document.querySelector('[data-lightbox] img').style.transform"
            )
        page.screenshot(path=f"{OUT}/375-lightbox-zoom.png")
        page.keyboard.press("Escape")
        page.wait_for_timeout(300)
        results["checks"]["lightboxClosesOnEsc"] = page.evaluate(
            "() => !document.querySelector('[data-lightbox]').classList.contains('open')"
        )

    # Screenshots per width: hero viewport + full page
    for w in WIDTHS:
        page.set_viewport_size({"width": w, "height": 900})
        page.goto(BASE, wait_until="networkidle")
        page.wait_for_timeout(600)
        # scroll through to trigger reveals, then back to top for hero shot
        page.evaluate("() => window.scrollTo(0, document.body.scrollHeight)")
        page.wait_for_timeout(500)
        page.evaluate("() => window.scrollTo(0, 0)")
        page.wait_for_timeout(400)
        page.screenshot(path=f"{OUT}/{w}-hero.png")
        page.screenshot(path=f"{OUT}/{w}-full.png", full_page=True)

    browser.close()

print(json.dumps(results, indent=2))

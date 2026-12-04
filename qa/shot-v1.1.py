"""QA for reiqbit.info v1.1.

Serves dist/ on http://localhost:8123 and captures per-section screenshots
at 1440 and 375, full pages at 375/768/1440/1920, plus video checks:
playback advances, pause toggle works, loop fade element exists, and
reduced-motion shows the poster with no autoplay.
"""
import json
import sys
from playwright.sync_api import sync_playwright

BASE = "http://localhost:8123/"
OUT = "/home/hatch/workspace/reiqbit-info/qa/screenshots-v1.1"
SECTIONS = ["top", "about", "records", "suspicious", "proofs", "contact"]

results = {"console_errors": [], "failed_requests": [], "checks": {}}


def collect(page, results):
    page.on("console", lambda m: results["console_errors"].append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: results["console_errors"].append(str(e)))
    page.on("requestfailed", lambda r: results["failed_requests"].append(f"{r.url} :: {r.failure}"))
    page.on("response", lambda r: results["failed_requests"].append(f"{r.url} :: HTTP {r.status}") if r.status >= 400 else None)


with sync_playwright() as p:
    browser = p.chromium.launch()

    # --- main pass, desktop 1440 ---
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    collect(page, results)
    page.goto(BASE, wait_until="networkidle")
    page.wait_for_timeout(2500)
    checks = page.evaluate("""() => {
      const v = document.querySelector('[data-bg-video]');
      const r = {};
      r.videoPresent = !!v;
      r.videoSources = [...document.querySelectorAll('[data-bg-video] source')].map(s => s.getAttribute('src'));
      r.videoPaused = v ? v.paused : null;
      r.videoTime = v ? +v.currentTime.toFixed(2) : null;
      r.videoDuration = v ? +v.duration.toFixed(2) : null;
      r.videoPoster = v ? v.getAttribute('poster') : null;
      r.videoReadyState = v ? v.readyState : null;
      r.toggleLabel = document.querySelector('[data-bg-toggle]')?.textContent;
      r.noEarlierRecords = document.body.textContent.includes('No Earlier Records Yet');
      r.noEarlierRecordsText = document.body.textContent.includes('No earlier records yet');
      r.prevDesc = document.body.textContent.includes('Different usernames, different chapters, same person behind the screen.');
      r.artworkCount = document.querySelectorAll('.artwork-btn img').length;
      r.hScroll1440 = document.documentElement.scrollWidth > document.documentElement.clientWidth;
      r.sections = [...document.querySelectorAll('section[id], footer')].map(e => e.id || 'footer');
      r.navFontSize = getComputedStyle(document.querySelector('.site-nav a')).fontSize;
      r.bodyFontSize = getComputedStyle(document.body).fontSize;
      r.overlayOpacity = getComputedStyle(document.documentElement).getPropertyValue('--bg-overlay-opacity');
      return r;
    }""")
    results["checks"].update(checks)
    # does time advance (actually playing)?
    t1 = page.evaluate("() => document.querySelector('[data-bg-video]').currentTime")
    page.wait_for_timeout(1500)
    t2 = page.evaluate("() => document.querySelector('[data-bg-video]').currentTime")
    results["checks"]["videoAdvances"] = t2 > t1
    results["checks"]["videoTimeDelta"] = round(t2 - t1, 2)
    # pause toggle
    page.click("[data-bg-toggle]")
    page.wait_for_timeout(400)
    results["checks"]["togglePauses"] = page.evaluate("() => document.querySelector('[data-bg-video]').paused")
    results["checks"]["toggleLabelAfterPause"] = page.evaluate("() => document.querySelector('[data-bg-toggle]').textContent")
    page.click("[data-bg-toggle]")
    page.wait_for_timeout(400)
    results["checks"]["toggleResumes"] = page.evaluate("() => !document.querySelector('[data-bg-video]').paused")
    # Loop fade: watch a natural loop. Seeking is not used here because the
    # local python test server does not serve Range requests, so Chromium
    # cannot seek in this environment (verified: the original 50 MB file
    # behaves the same way). Vercel serves ranges properly. Poll until the
    # video time wraps and record whether the fade was active at the wrap.
    prev_t = page.evaluate("() => document.querySelector('[data-bg-video]').currentTime")
    fade_seen = False
    looped = False
    for _ in range(140):
        page.wait_for_timeout(100)
        t, fading = page.evaluate("() => [document.querySelector('[data-bg-video]').currentTime, document.querySelector('[data-bg-fade]').classList.contains('fading')]")
        if fading:
            fade_seen = True
        if t < prev_t - 1:
            looped = True
            break
        prev_t = t
    results["checks"]["loopFadeAppears"] = fade_seen
    results["checks"]["loopHappened"] = looped
    page.wait_for_timeout(900)
    results["checks"]["loopFadeClears"] = page.evaluate("() => !document.querySelector('[data-bg-fade]').classList.contains('fading')")
    # mobile nav + lightbox at 375
    page.set_viewport_size({"width": 375, "height": 800})
    page.goto(BASE, wait_until="networkidle")
    page.wait_for_timeout(1200)
    results["checks"]["mobileVideoSource"] = page.evaluate("() => document.querySelector('[data-bg-video]').currentSrc")
    results["checks"]["hScroll375"] = page.evaluate("() => document.documentElement.scrollWidth > document.documentElement.clientWidth")
    toggle = page.query_selector("[data-nav-toggle]")
    if toggle:
        toggle.click()
        page.wait_for_timeout(300)
        results["checks"]["mobileNavOpens"] = page.evaluate("() => document.querySelector('[data-nav]').classList.contains('nav-open')")
        page.screenshot(path=f"{OUT}/375-nav-open.png")
        toggle.click()
        page.wait_for_timeout(200)
    art_btn = page.query_selector(".artwork-btn")
    if art_btn:
        art_btn.scroll_into_view_if_needed()
        page.wait_for_timeout(400)
        art_btn.click()
        page.wait_for_timeout(500)
        results["checks"]["lightboxOpens"] = page.evaluate("() => document.querySelector('[data-lightbox]').classList.contains('open')")
        page.keyboard.press("Escape")
        page.wait_for_timeout(300)
        results["checks"]["lightboxClosesOnEsc"] = page.evaluate("() => !document.querySelector('[data-lightbox]').classList.contains('open')")
    page.close()

    # --- reduced motion ---
    ctx = browser.new_context(viewport={"width": 1440, "height": 900}, reduced_motion="reduce")
    page = ctx.new_page()
    collect(page, results)
    page.goto(BASE, wait_until="networkidle")
    page.wait_for_timeout(2000)
    results["checks"]["reducedMotionVideoPaused"] = page.evaluate("() => document.querySelector('[data-bg-video]').paused")
    results["checks"]["reducedMotionPosterVisible"] = page.evaluate("() => getComputedStyle(document.querySelector('.bg-poster')).display !== 'none'")
    results["checks"]["reducedMotionToggleHidden"] = page.evaluate("() => document.querySelector('[data-bg-toggle]').hidden")
    results["checks"]["reducedMotionVideoHidden"] = page.evaluate("() => getComputedStyle(document.querySelector('.bg-video')).display === 'none'")
    page.screenshot(path=f"{OUT}/1440-reduced-motion.png")
    page.close()
    ctx.close()

    # --- per-section screenshots, 1440 and 375 ---
    for w in (1440, 375):
        page = browser.new_page(viewport={"width": w, "height": 900})
        collect(page, results)
        page.goto(BASE, wait_until="networkidle")
        page.wait_for_timeout(1500)
        page.add_style_tag(content="html { scroll-behavior: auto !important; }")
        page.evaluate("() => window.scrollTo(0, document.body.scrollHeight)")
        page.wait_for_timeout(800)
        for sec in SECTIONS:
            page.evaluate(f"() => document.getElementById('{sec}')?.scrollIntoView()")
            page.wait_for_timeout(900)
            page.screenshot(path=f"{OUT}/{w}-{sec}.png")
        page.evaluate("() => window.scrollTo(0, 0)")
        page.wait_for_timeout(400)
        page.screenshot(path=f"{OUT}/{w}-full.png", full_page=True)
        if w == 768 or True:
            pass
        page.close()

    # --- 768 and 1920 full pages ---
    for w in (768, 1920):
        page = browser.new_page(viewport={"width": w, "height": 900})
        collect(page, results)
        page.goto(BASE, wait_until="networkidle")
        page.wait_for_timeout(1500)
        page.evaluate("() => window.scrollTo(0, document.body.scrollHeight)")
        page.wait_for_timeout(500)
        page.evaluate("() => window.scrollTo(0, 0)")
        page.wait_for_timeout(400)
        results["checks"][f"hScroll{w}"] = page.evaluate("() => document.documentElement.scrollWidth > document.documentElement.clientWidth")
        page.screenshot(path=f"{OUT}/{w}-full.png", full_page=True)
        page.close()

    browser.close()

print(json.dumps(results, indent=2))

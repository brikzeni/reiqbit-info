# QA log: reiqbit.info

Date: 4 Dec 2026. Method: `npm run build`, then Playwright (Chromium) against
the production build served locally, plus Lighthouse. Screenshots live in
`qa/screenshots/`, Lighthouse report in `qa/lighthouse.json`.

## Build

- `npm run build` passes. 1 page, static output in `dist/`, 3.2 MB total
  (dominated by the 7 supplied original images, kept verbatim).
- Zero em dashes in source, public files, and docs (grep verified).
- No console errors, no failed requests, no HTTP 4xx/5xx across all runs.
- No horizontal scroll at any width.

## Lighthouse (final run, after fixes)

- Performance 84, Accessibility 100, Best Practices 100, SEO 100.
- LCP 2.9 s, CLS 0.002, Speed Index 1.2 s.
- Performance notes accepted, not fixed: image delivery savings of ~311 KiB
  are the original supplied images, which must stay verbatim (no re-encoding
  or compression). Unused CSS (52 KiB) is the @fontsource subset CSS; the
  Noto Serif JP subset work already cut the build from 19 MB to 1.3 MB before
  images were added.

## Live DOM checks (Playwright, final run)

- Hero banner: natural 1376x768, rendered aspect 1.792, identical. No crop,
  no overlay, no filter.
- Profile picture: natural 1600x1600, rendered aspect 1.0, identical.
- Suspicious list artwork: rendered aspect 0.806, identical to 1856/2304.
  Rendered exactly once on the page (`artworkCount: 1`).
- Favicon: JPEG `/assets/profile.jpg` is the primary icon, SVG monogram is
  the fallback. Open Graph and X card image:
  `https://reiqbit.info/assets/branding/hero-banner.jpg`.
- External links: only `https://x.com/reiqbit` and `https://t.me/akunwnii`.
- Sections present: hero, about, records, proofs, contact, footer.
- Mobile nav opens and closes at 375px.
- Lightbox: opens on tap, zoom control sets `scale(1.5)`, Escape closes,
  focus returns to the trigger.

## Screenshots, per width

All widths: hero viewport shot plus full page shot, plus 375px nav-open and
lightbox-zoom shots.

| Width | Finding |
| --- | --- |
| 375px | Hero headline wraps cleanly, banner whole, no overlay. About portrait square, facts stack cleanly. Artwork legible in lightbox at 1.5x zoom. Proofs: desktop shots small at a glance but fully legible in the lightbox; mobile shots tall and readable inline. No horizontal scroll. |
| 390px | Same as 375px. Caption spans verified single line. |
| 768px | Nav still hamburger (breakpoint 900px). Hero headline at full size, banner whole. Proofs switch to 2 column masonry. |
| 1024px | Desktop nav appears. Masonry gallery balanced, desktop proofs legible inline. |
| 1440px | Editorial layout as designed. About grid 7fr/5fr with portrait beside the facts. Artwork at 680px wide, fully legible. |
| 1920px | Same as 1440px, content capped at 1200px, generous negative space, no stretch. |

## Design refinement passes

1. **Font payload.** The full @fontsource Noto Serif JP package shipped
   ~200 subsets and 19 MB of output for three glyphs. Replaced with a
   fontTools subset of 零号機 only (about 2 KB per weight). Build output fell
   from 19 MB to 1.3 MB before images were added.
2. **Asset integration.** Hero restructured around the supplied banner
   (copy above, banner below, never overlaid). Profile moved to About.
   Suspicious list artwork moved into Account History under "My Previous
   Accounts" per the latest instruction, with the nav item anchoring to the
   same artwork instead of a second copy. Lightbox gained explicit + / -
   zoom controls (1x, 1.5x, 2x, 3x) alongside click to zoom.
3. **Proofs masonry + accessibility.** Proof Archive rebuilt as a masonry
   layout (tall mobile shots stay tall, wide desktop shots stay wide),
   device only labels, no metadata lines for null fields. Then fixed three
   Lighthouse accessibility failures found in audit: crimson small text
   raised to `#D95B66` (5.2:1 on navy), wordmark accessible name mismatch
   fixed, and the @reiqbit link given a permanent underline so it does not
   rely on color alone. Accessibility went from 92 to 100.
4. **Caption and lightbox polish (same pass as 3, verified after).**
   Caption rows now wrap whole tokens instead of splitting "UNIT-00" across
   lines at 375px (verified: every caption span is a single line at 375 and
   390px). Lightbox background made solid navy (no page bleed-through) and
   zoom origin moved to top left so panning starts at the artwork's top
   left corner.

## Asset integrity (verbatim copies, sha256)

| File | Source | Dimensions | Hash matches source |
| --- | --- | --- | --- |
| `public/assets/branding/hero-banner.jpg` | WhatsApp image 1.43.02 PM (1) | 1376x768 | yes |
| `public/assets/profile.jpg` | WhatsApp image 1.43.02 PM | 1600x1600 | yes |
| `public/assets/suspicious-list.jpg` | HWh_kFzaUAA972T.jpg | 1856x2304 | yes |
| `public/assets/proofs/desktop-01.png` | ChatGPT image 01:50:48 PM | 1366x768 | yes |
| `public/assets/proofs/desktop-02.png` | ChatGPT image 01:50:38 PM | 1366x768 | yes |
| `public/assets/proofs/mobile-01.jpg` | WhatsApp image 1.43.57 PM (1) | 717x1600 | yes |
| `public/assets/proofs/mobile-02.jpg` | WhatsApp image 1.43.57 PM | 717x1600 | yes |

No file was re-encoded, resized, recolored, cropped, or regenerated.

## Open items (expected, by design)

- Account history: only @reiqbit is listed. The "No earlier records yet"
  empty state remains because no suspended account information or
  screenshots have been supplied yet. Add them via `src/data/accounts.json`
  as documented in README.md.
- Proof metadata: prize, organizer, date, and post link are null for all 4
  proofs because none was supplied. The UI shows no metadata lines for
  them. Fill them in via `src/data/proofs.json` when supplied.
- Deployment: Vercel is the chosen host (see DEPLOY.md). The parent handles
  the Vercel project creation and deploy. No deploy was run from this
  session.

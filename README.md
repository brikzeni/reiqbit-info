# reiqbit.info

The personal archive of Rei Ayanami (@reiqbit). Somewhere between blocks and
dreams.

A single page Astro site. Static, no backend, no database, no tracking, no
paid services. Hosted on Vercel (free Hobby plan) from this repository, which
is the source of truth.

Live site: https://reiqbit.info

## Quick start

```bash
npm install
npm run dev      # local preview at http://localhost:4321
npm run build    # production build into dist/
npm run preview  # serve the production build locally
```

Node 18 or newer is required.

## What is on the page

1. **Hero.** Typographic wordmark, headline, identity, X and Telegram links,
   then the original hero banner artwork, full width.
2. **About.** "Hey, I'm Rei." with the original profile picture alongside
   and the fact file (Name, Origin, Interests, Equipment, Main account,
   Designation UNIT-00).
3. **Identity Records.** Current account @reiqbit, plus a "My Previous
   Accounts" sub-block showing the original "Rei's Little Suspicious List"
   artwork once, in full, with a lightbox and zoom. The artwork is the only
   place previous accounts appear. No usernames are extracted, listed, or
   transcribed anywhere; no account cards, no reporting.
4. **Proof Archive.** A masonry editorial gallery of 4 supplied screenshots
   (2 desktop, 2 mobile), labelled only by device type and number.
5. **Contact.** X and Telegram only.

## Adding content

### Profile picture

The original profile picture is supplied and in place:
`public/assets/profile.jpg` (1600 x 1600, square). It appears in the About
section and is the site favicon. To replace it, drop a new original file at
`public/assets/profile.jpg` (or `public/assets/profile/profile.jpg`, `.png`,
or `.webp`). See `public/assets/profile/README.md`.

### Hero banner

The original hero banner is supplied and in place:
`public/assets/branding/hero-banner.jpg` (1376 x 768). It appears full width
in the hero and is the Open Graph image. To replace it, drop a new original
file at `public/assets/branding/hero-banner.jpg`. See
`public/assets/branding/README.md`.

### Suspicious list artwork

The original artwork is supplied and in place:
`public/assets/suspicious-list.jpg` (1856 x 2304, portrait). It appears once,
inside Account History under "My Previous Accounts", at its original aspect
ratio with a full screen lightbox and zoom. The navigation item "Suspicious
List" anchors to that same artwork, not to a second copy. To replace it, drop
a new original file at `public/assets/suspicious-list.jpg` (or
`public/assets/suspicious/suspicious-list.jpg`, `.png`, or `.webp`). See
`public/assets/suspicious/README.md`.

Rule: never extract, rewrite, list, or transcribe any username shown in the
artwork, in code, data files, alt text, captions, or docs. Alt text stays
generic.

### A giveaway proof

1. Drop the original screenshot into `public/assets/proofs/`, named after its
   entry id, for example `proof-003.jpg`.
2. Add one entry to `src/data/proofs.json`, one entry per file:

```json
{
  "id": "proof-003",
  "image": "/assets/proofs/proof-003.jpg",
  "device": "mobile",
  "prize": null,
  "organizer": null,
  "date": null,
  "postUrl": null
}
```

`device` is `"mobile"` or `"desktop"`. `prize`, `organizer`, `date`, and
`postUrl` stay null until the user supplies them, and the UI shows no
metadata line at all for a null field. Never add a proof that is not real,
and never invent a prize, organizer, date, or link.

### An account history record

Add one object to the `previous` array in `src/data/accounts.json`:

```json
{
  "handle": "@example",
  "status": "Suspended",
  "note": "Short factual note, only if known"
}
```

If an original screenshot was supplied, place it under `public/assets/` and
add a `"screenshot": "/assets/..."` field. Do not invent usernames, dates, or
suspension reasons. Records with no supplied information stay hidden.

### Social sharing image and favicon

The Open Graph image is the original hero banner
(`public/assets/branding/hero-banner.jpg`). The favicon is the original
profile picture (`public/assets/profile.jpg`), with the typographic
`public/favicon.svg` kept only as a fallback. If a separate social image is
supplied later, see `public/assets/branding/README.md`.

## Design system

See [DESIGN.md](DESIGN.md) for tokens, typography, color, layout, motion,
and the anti slop rules. The short version: Bodoni Moda headlines, Manrope
body, IBM Plex Mono metadata, Noto Serif JP for one Japanese accent only
(零号機, subset to three glyphs). Navy #080D19 and porcelain #E8EAF0 dominate,
Rei Blue #A4C9E8 is the signature accent, crimson and orange are used
sparingly. Sharp corners, fine 1px lines, generous negative space, no em
dashes anywhere in copy or code.

## Deployment

Vercel is the host. See [DEPLOY.md](DEPLOY.md). In short: import this repo in
Vercel, framework preset Astro, build command `npm run build`, output
directory `dist`, free Hobby plan. Every push to `main` redeploys
automatically.

## Animated background

The site has a fixed full screen video background, supplied by Rei
(anime night cityscape, silhouette at a window, dark teal and navy).

- Source file: `~/workspace/user/media_library/video/98/98eae2c3e2213669fb6cb5aa7826cbcef2c0ff29d576db0b1a6404caea75f002.mp4`
  (50 MB, 3840x2160, H.264 + AAC, 10.44 s). It is not stored in the repo.
- Optimised files in `public/assets/`, produced with FFmpeg:
  - `background-video-1080.mp4`, 1920x1080, 3.3 MB
  - `background-video-720.mp4`, 1280x720, 1.6 MB, served on screens up to 767 px
    wide via a `<source media="(max-width: 767px)">` element
  - `background-poster.jpg`, 1920 px wide still frame, poster and static fallback
- Optimisation command (run from the repo root, SRC is the supplied file):
  `ffmpeg -i "$SRC" -an -vf scale=1920:1080 -c:v libx264 -crf 23 -preset slow -g 25 -keyint_min 25 -sc_threshold 0 -pix_fmt yuv420p -movflags +faststart public/assets/background-video-1080.mp4`
  (720p variant: scale 1280:720, CRF 24). Audio is stripped. Keyframes every
  second (`-g 25`) so the browser can loop cleanly.
- Behaviour: muted, loop, playsinline, `preload="none"`. Playback starts
  300 ms after the page load event, so the video never competes with first
  paint; the poster frame shows until the first video frame arrives. The
  source is a slow push-in, so the end does not match the start: a navy
  overlay fades in over the last 700 ms of each loop and lifts at the start
  (see `data-bg-fade` in `src/layouts/Base.astro`), turning the jump into a
  soft dissolve.
- Overlay: a dark navy layer sits over the video, controlled by one CSS
  variable, `--bg-overlay-opacity` (default 0.68, in `src/styles/global.css`).
  Raise it to hide more of the animation, lower it to show more. Section
  backgrounds are transparent so the scene shows through.
- Reduced motion: under `prefers-reduced-motion`, the video never plays and
  the poster frame is the background instead. A pause/play control lives in
  the site header (icon on mobile, labelled on desktop) and is keyboard
  accessible.

## Quality checks

Screenshots at 375, 390, 768, 1024, 1440, and 1920px plus the refinement log
live in `qa/`. See [qa/QA.md](qa/QA.md).

## Project structure

```
src/
  pages/index.astro        # the single page, assembles all sections
  layouts/Base.astro       # SEO, Open Graph, X card, shared scripts
  components/              # Nav, Hero, About, IdentityRecords,
                           #   ProofArchive, Contact, Footer
  styles/global.css        # design tokens and shared styles
  data/site.ts             # links, nav, about facts
  data/proofs.json         # 4 supplied giveaway proofs (device labels only)
  data/accounts.json       # account history (current only until real)
public/
  assets/profile.jpg       # original profile picture, 1600x1600 (supplied)
  assets/profile/          # profile README, replacement location
  assets/proofs/           # proof screenshots, supplied by Rei
  assets/suspicious-list.jpg  # original artwork, 1856x2304 (supplied)
  assets/suspicious/       # suspicious list README, replacement location
  assets/branding/         # hero-banner.jpg, 1376x768 (supplied)
  assets/background-video-1080.mp4  # optimised background, 1920x1080
  assets/background-video-720.mp4   # optimised background, 1280x720, mobile
  assets/background-poster.jpg      # background poster frame, static fallback
  fonts/                   # Noto Serif JP subset, 3 glyphs only
  favicon.svg              # typographic monogram (R + 00), fallback only
  robots.txt
  sitemap.xml
vercel.json                # Vercel build settings
```

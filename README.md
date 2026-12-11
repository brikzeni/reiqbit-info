# reiqbit.my.id

The personal corner of reiqbit (@reiqbit). somewhere between blocks and
dreams.

A single page Astro site. Static, no backend, no database, no tracking, no
paid services. Hosted on Vercel (free Hobby plan) from this repository, which
is the source of truth.

Live site: https://www.reiqbit.my.id (also https://reiqbit-info.vercel.app, canonical domain reiqbit.my.id)

## Quick start

```bash
npm install
npm run dev      # local preview at http://localhost:4321
npm run build    # production build into dist/
npm run preview  # serve the production build locally
```

Node 18 or newer is required.

## What is on the page

1. **Hero.** The wordmark `reiqbit`, the tagline, X and Telegram buttons,
   then the original three-chibi header artwork, full width at 3:1.
2. **About.** "hey, i'm reiqbit." with the original NFT style profile
   picture alongside and the "a little about me." card (Alias, Main
   account, Field of study, Interests, Everyday setup).
3. **Identity Records.** Current account @reiqbit, plus a "my previous
   accounts." sub-block showing the original "reiqbit's sus list" artwork
   once, in full, with a lightbox and zoom. The artwork is the only place
   previous accounts appear. No usernames are extracted, listed, or
   transcribed anywhere; no account cards, no reporting.
4. **Device Proofs.** A masonry editorial gallery of 4 supplied screenshots
   (2 desktop, 2 mobile), labelled only by device type and number.
   Protected: see below.
5. **Contact.** X and Telegram only.

## Device proofs protection

The device proofs section (formerly Proof Archive) is protected: its files, data, layout, images, links,
and functionality must stay exactly as supplied:

- Do not modify, delete, regenerate, compress, rename, replace, or move
  anything under `public/assets/proofs/` or `src/data/proofs.json`, and do
  not change the archive layout, labels, or functionality.
- v2.1 restyled only the section colours: the archive now uses the same
  sage tokens as the rest of the site (`--sage`, `--ink`, `--ink-soft`,
  `--line`, `--line-strong`, `--sage-2`). The old navy isolation (the
  `#proofs` block and the legacy `--navy` / `--rei-blue` / `--porcelain`
  tokens) was removed in v2.1. Colour-only changes to
  `src/components/ProofArchive.astro` and `src/styles/global.css` are the
  only permitted edits in this section.
- v3.0 renamed the section to "device proofs." and reframed its two intro
  lines as plain device captures (no win/prize claims). The heading text,
  nav label, intro lines, empty-state copy, and image alt text are the
  only permitted edits in v3.0. Proof files, data, layout, labels, links,
  and gallery functionality are unchanged.
- Verify after any change with
  `git diff <base> -- public/assets/proofs src/data/proofs.json`
  (must be empty) and a visual screenshot comparison.

## Adding content

### Profile picture

The original profile picture is supplied and in place:
`public/assets/profile.png` (1254 x 1254, square). It appears in the About
section. To replace it, drop a new original file at
`public/assets/profile.png` (or `public/assets/profile/profile.png`, `.jpg`,
or `.webp`). See `public/assets/profile/README.md`.

### Header artwork

The original header artwork is supplied and in place:
`public/assets/branding/header-chibi.png` (2172 x 724, 3:1). It appears
full width in the hero and is the Open Graph image. To replace it, drop a
new original file at `public/assets/branding/header-chibi.png`. See
`public/assets/branding/README.md`.

### Account list artwork

The original artwork is supplied and in place:
`public/assets/suspicious-list.png` (1122 x 1402, portrait). It appears
once, inside Identity Records under "my previous accounts.", at its
original aspect ratio with a full screen lightbox and zoom. The navigation
item "Account History" anchors to that same artwork, not to a second copy.
To replace it, drop a new original file at
`public/assets/suspicious-list.png` (or
`public/assets/suspicious/suspicious-list.png`, `.jpg`, or `.webp`). See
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

The Open Graph image is the original header artwork
(`public/assets/branding/header-chibi.png`, 2172 x 724). The favicon is a
64 x 64 downscale of the supplied profile picture (`public/favicon.png`),
and the Apple touch icon is a 180 x 180 downscale
(`public/assets/profile-180.png`). Both are derived from the supplied
square image only, no crop. See `public/assets/profile/README.md`.

## Design system

See [DESIGN.md](DESIGN.md) for tokens, typography, color, layout, motion,
and the anti slop rules. The short version: Bodoni Moda headlines, Manrope
body, IBM Plex Mono only where the protected Proof Archive needs it. Sage
#A4B0A0 background, charcoal #292B30 text, ivory #EBE0D2 surfaces. Sharp
corners, fine 1px lines, generous negative space, no em dashes anywhere in
copy or code.

## Deployment

Vercel is the host. See [DEPLOY.md](DEPLOY.md). In short: import this repo in
Vercel, framework preset Astro, build command `npm run build`, output
directory `dist`, free Hobby plan. Every push to `main` redeploys
automatically. The v2.0 rebrand was deployed live 11 Dec 2026; v2.1 (Proof
Archive restyled to the sage palette) follows the same flow.

## Legacy v1.1 background video

The v1.1 site used a fixed full screen background video (anime night
cityscape). v2.0 removes it: no video element, no pause control, flat sage
background. The optimised files still sit in `public/assets/`
(`background-video-1080.mp4`, `background-video-720.mp4`,
`background-poster.jpg`) but nothing references or loads them. They are
kept only as history; delete them in a later cleanup if wanted.

## Quality checks

Screenshots at 360, 390, 768, 1024, 1366, and 1920px plus the refinement
log live in `qa/`. See [qa/QA.md](qa/QA.md).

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
  assets/profile.png       # original profile picture, 1254x1254 (supplied)
  assets/profile-180.png   # Apple touch icon, 180x180 (downscale of profile)
  assets/profile/          # profile README, replacement location
  assets/proofs/           # proof screenshots, supplied (protected)
  assets/suspicious-list.png  # original artwork, 1122x1402 (supplied)
  assets/suspicious/       # account list README, replacement location
  assets/branding/         # header-chibi.png, 2172x724 (supplied)
  assets/background-video-1080.mp4  # legacy v1.1, not loaded
  assets/background-video-720.mp4   # legacy v1.1, not loaded
  assets/background-poster.jpg      # legacy v1.1, not loaded
  favicon.png              # favicon, 64x64 (downscale of profile)
  robots.txt
  sitemap.xml
vercel.json                # Vercel build settings
```

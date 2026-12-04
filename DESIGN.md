# Design system: reiqbit.info

## Brand

Rei Ayanami, @reiqbit, reiqbit.info. Tagline: "Somewhere between blocks and
dreams." Location: Genesis. Personality: mysterious, independent, understated,
cinematic, minimalist, distinctive, authentic. Inspiration: Neon Genesis
Evangelion, Rei Ayanami, UNIT-00, NERV classified interfaces, MAGI system
aesthetics, Japanese editorial design. This is an independent personal site,
not an official Evangelion site, and it claims no affiliation. The footer
carries a disclaimer to that effect.

The wordmark is typographic: Bodoni Moda "reiqbit.info" with a blue dot and a
framed "R" mark. It stays recognizable without any profile picture.

## Color

| Token | Value | Role |
| --- | --- | --- |
| Midnight Navy | `#080D19` | Page background, dominant |
| Navy 2 | `#0C1322` | Panels, placeholder frames |
| Porcelain White | `#E8EAF0` | Headlines and body text, dominant |
| Rei Blue | `#A4C9E8` | Signature accent, links, labels |
| NERV Crimson | `#B82E3C` | Sparing, UNIT-00 identifiers, the heart |
| Signal Orange | `#D87A35` | Sparing, past account status |
| Line | `rgba(232,234,240,0.14)` | Fine dividing lines |
| Line strong | `rgba(232,234,240,0.28)` | Borders |

Navy and porcelain dominate. Blue is the signature accent. Crimson and orange
appear only on selected technical details. No purple neon gradients, no
glassmorphism, no glowing cards, no particle backgrounds.

## Typography

| Role | Family | Sizes |
| --- | --- | --- |
| Editorial headlines | Bodoni Moda 400/500/600, italic 400 | Hero `clamp(36px, 8.5vw, 96px)`, sections `clamp(32px, 5vw, 48px)` |
| Body, nav, buttons | Manrope 400/500/600/700 | `clamp(15px, 2vw, 17px)`, line height 1.6-1.75 |
| Technical labels, archive numbers, metadata | IBM Plex Mono 400/500 | 11-13px, letter spacing 0.12-0.14em, uppercase |
| Japanese accent | Noto Serif JP 400/600 | One accent only: 零号機 (Unit 00), used twice |

Fonts are locally hosted WOFF2 via @fontsource (Bodoni Moda, Manrope, IBM
Plex Mono). Noto Serif JP is subset to the three glyphs actually used
(零号機) with fontTools, about 2 KB per weight, in `public/fonts/`. The full
@fontsource Noto Serif JP package is deliberately not a dependency: it ships
around 200 subsets and adds about 19 MB to the build output.

Rules: never monospace for long paragraphs, never generic futuristic gaming
fonts, never stretch or artificially compress type, never use an em dash
anywhere in copy, CSS, or docs. Use commas and periods instead.

## Layout

- CSS design tokens in `src/styles/global.css` (`--navy`, `--rei-blue`,
  spacing scale, font stacks).
- 8 point spacing system: 8, 16, 24, 32, 40, 48, 64, 80, 96, 128.
- Max content width 1200px, generous negative space, asymmetric hero grid
  (7fr / 5fr on desktop).
- Fine 1px dividing lines between sections and rows. Archive numbering
  (01-05) on every section.
- Sharp corners: border radius 0, or 2px maximum on buttons and frames.
- No rounded cards. Content sits on the grid with rules and whitespace,
  not inside boxes.
- Subtle fixed paper grain at 2.8% opacity is the only texture.

## Animated background

A fixed full screen video (supplied anime night cityscape) sits behind all
content. Overlay `--bg-overlay-opacity` (0.68) keeps text contrast while the
animation stays clearly visible. The video starts after page load, loops
with a 700 ms navy crossfade at the seam, and never plays under
`prefers-reduced-motion`, where the poster frame is the background instead.
Pause/play lives in the header. See README.md for the FFmpeg commands and
file sizes.

## Motion and interaction

- Smooth scrolling, subtle reveal on scroll (14px rise, 0.7s), elegant hover
  transitions (0.25s).
- Mobile navigation: hamburger toggle, full width panel, closes on link tap.
- Lightbox: full screen, click image or the + / - controls to zoom (1x, 1.5x,
  2x, 3x), click backdrop or the Close button to exit, Escape closes, focus
  returns to the trigger.
- `prefers-reduced-motion`: scrolling becomes instant, reveals are disabled,
  transitions collapse to near zero.
- No fake loading screens, no animations that delay access to content.

## Components

- `Nav.astro`: sticky header, wordmark, section nav, mobile toggle.
- `Hero.astro`: headline, identity, links, then the original hero banner
  artwork full width, shown whole with no text overlaid and no cropping.
  The banner appears only when `public/assets/branding/hero-banner.jpg`
  (or `.png` / `.webp`) exists.
- `About.astro`: the exact introduction copy, the original profile picture
  (square, whole, no crop, no filter) alongside, plus the fact file.
- `IdentityRecords.astro`: current account row plus previous records from
  `src/data/accounts.json`, and the "My Previous Accounts" sub-block showing
  the original suspicious list artwork once, in full, with a lightbox and
  zoom. Empty previous list renders an honest note. No username from the
  artwork is ever extracted or listed.
- `ProofArchive.astro`: masonry gallery from `src/data/proofs.json`, natural
  aspect ratios, no cropping, lightbox with zoom. Items are labelled only by
  device type and number (Mobile Proof 01, Desktop Proof 01). No metadata
  line is rendered for a field that is null. Empty state when there are no
  entries.
- `Contact.astro`: X and Telegram rows with inline SVG icons.
- `Footer.astro`: wordmark, tagline, disclaimer, and the shared lightbox.
- `Base.astro`: SEO, Open Graph, X card, skip link, reveal, nav, and
  lightbox scripts (one small inline script, no framework JS).

## Content rules

- No invented content anywhere: no fake proofs, prizes, statistics, account
  usernames, suspension reasons, or dates.
- No AI generated artwork, illustrations, profile pictures, or branding
  images. Original assets only, shown exactly as supplied.
- English throughout. Japanese text is limited to the single 零号機 accent.
- Every external link opens in a new tab with `rel="noopener noreferrer"`.

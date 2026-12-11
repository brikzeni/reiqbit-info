# Design system: reiqbit.my.id, v3.0

## Brand

reiqbit, @reiqbit, reiqbit.my.id. Tagline: "somewhere between blocks and
dreams." (lowercase, exact punctuation). The public name is only reiqbit.
The original character is a personal visual mascot, not the user's gender
or real-life identity. No fictional organisation, designation, or character
classification is used anywhere. This is a personal corner of the internet,
not a crypto project, NFT marketplace, business, or corporate portfolio.

The wordmark is typographic: Bodoni Moda "reiqbit.my.id" with a framed "r"
mark in charcoal with a gold bottom edge. It stays recognizable without any
profile picture.

## Color

| Token | Value | Role |
| --- | --- | --- |
| Sage | `#A4B0A0` | Page background, dominant |
| Secondary surface | `#B8C2B4` | Header, frames, hover surfaces |
| Warm ivory | `#EBE0D2` | Solid buttons, selection, light surfaces |
| Dark sage | `#697866` | Decorative accents only (dots, non-text) |
| Muted border | `#899786` | Borders on light surfaces |
| Hair | `#76665E` | Decorative accent, wordmark dot |
| Eyes | `#C49A55` | Decorative accent, wordmark mark edge |
| Charcoal | `#292B30` | Body text, headings, dominant |
| Ink soft | `#3A423B` | Secondary text, about 4.8:1 on sage |
| Line | `rgba(41,43,48,0.16)` | Fine dividing lines |
| Line strong | `rgba(41,43,48,0.34)` | Borders |

Sage, charcoal, and ivory dominate. Dark sage, hair, and eyes are
decorative accents only: none of them passes 4.5:1 as small text on sage,
so they never carry text. No gradients, neon, glow, glassmorphism, heavy
shadows, or cyberpunk styling.

The old navy tokens (`--navy`, `--rei-blue`, `--porcelain`, and friends)
were removed in v2.1. The Proof Archive used them until v2.0 to keep its
v1.1 dark navy look; since v2.1 it uses the same sage tokens as every
other section.

## Typography

| Role | Family | Sizes |
| --- | --- | --- |
| Editorial headlines, wordmark, section titles | Bodoni Moda 600/700, italic 400 | Hero `clamp(56px, 11vw, 120px)`, sections `clamp(34px, 5vw, 52px)` |
| Body, nav, buttons, labels | Manrope 400/600/700 | 16px mobile, 17px desktop, line height 1.7 |
| Device proofs metadata only | IBM Plex Mono 400 | 12px, kept for the protected archive |

Fonts are locally hosted WOFF2 via @fontsource (Bodoni Moda, Manrope, IBM
Plex Mono). The v1.1 Noto Serif JP subset (three glyphs) is removed: no
Japanese text is used in v2.0.

Rules: never monospace for long paragraphs, never generic futuristic Web3
fonts, never stretch or artificially compress type, never use an em dash
anywhere in copy, CSS, or docs. Use commas and periods instead. No
excessive uppercase, no tiny technical text, no wide letter spacing.

## Layout

- CSS design tokens in `src/styles/global.css` (`--sage`, `--ink`, `--ivory`,
  spacing scale, font stacks).
- 8 point spacing system: 8, 16, 24, 32, 40, 48, 64, 80, 96, 128.
- Max content width 1160px, generous negative space, two-column grids for
  About (7fr / 5fr) and Previous Accounts (5fr / 6fr) on desktop.
- Fine 1px dividing lines between sections and rows. Archive numbering
  (01-05) on every section.
- Sharp corners: border radius 0, or 2px maximum on buttons and frames.
- No rounded cards, no bento grids. Content sits on the grid with rules and
  whitespace, not inside boxes. Flat sage background, no patterns, no
  decorative symbols.
- The Proof Archive uses the same flat sage background as every other
  section (v2.1). Its dark proof screenshots sit on the sage grid
  unchanged.

## Background

Flat sage `#A4B0A0`. No background video in v2.0. The v1.1 video files
remain in `public/assets/` but are not referenced or loaded anywhere. No
stars, floating cubes, tech symbols, or background patterns. Since v3.0 a
single extremely subtle static paper grain (SVG turbulence, 5% opacity,
behind the content) textures the flat sage; it never moves and needs no
reduced-motion handling.

## Motion and interaction

- Smooth scrolling, subtle reveal on scroll (14px rise, 0.7s), elegant hover
  transitions (0.25s).
- Mobile navigation: hamburger toggle, full width panel, closes on link tap.
- Lightbox: full screen, click image or the + / - controls to zoom (1x, 1.5x,
  2x, 3x), click backdrop or the Close button to exit, Escape closes, focus
  returns to the trigger.
- `prefers-reduced-motion`: scrolling becomes instant, reveals are disabled,
  transitions collapse to near zero.
- No fake loading screens, no animations that delay access to content, no
  background video, no autoplay music.

## Components

- `Nav.astro`: sticky header in secondary sage, wordmark, section nav,
  mobile toggle. No video pause control.
- `Hero.astro`: the `reiqbit` heading, the tagline, X and Telegram buttons,
  then the original header artwork full width at its own ~2.5:1 ratio
  (1983 x 793), shown whole with no text overlaid and no cropping. The
  artwork appears only when
  `public/assets/branding/header-chibi-transparent-v2.png` (or an older
  fallback) exists. No "Original Artwork" caption: the figure has no
  caption at all since v3.0.
- `About.astro`: the exact approved copy, the original profile picture
  (square, whole, no crop, no filter) alongside, plus the "a little about
  me." card.
- `IdentityRecords.astro`: current account row plus previous records from
  `src/data/accounts.json`.
- `AccountHistory.astro` (since v2.6): its own section 03, "account
  history.", showing the original account list artwork once, in full, with
  a lightbox and zoom. The navigation item "Account History" anchors to
  this section (`#suspicious`, kept for compatibility). No username from
  the artwork is ever extracted or listed.
- `ProofArchive.astro`: protected. Renamed "device proofs." in v3.0 with
  two reframed intro lines (plain device captures, no win claims); files,
  data, layout, labels, links, and gallery functionality unchanged since
  v1.1. Masonry gallery from `src/data/proofs.json`, natural aspect
  ratios, no cropping, lightbox with zoom. Items are labelled only by
  device type and number (Mobile Proof 01, Desktop Proof 01). No metadata
  line is rendered for a field that is null. Empty state when there are
  no entries.
- `Contact.astro`: X and Telegram rows with inline SVG icons, fully
  clickable, hover and focus states.
- `Footer.astro`: wordmark, tagline, copyright, a small quiet profile
  mark (the same transparent portrait, decorative only), and the shared
  lightbox.
- `Base.astro`: SEO, Open Graph (header artwork, 1983 x 793), X card, skip
  link, reveal, nav, and lightbox scripts (one small inline script, no
  framework JS).

## Content rules

- No invented content anywhere: no fake proofs, prizes, statistics, account
  usernames, suspension reasons, dates, achievements, or credentials.
- No AI generated artwork, illustrations, profile pictures, or branding
  images. Original assets only, shown exactly as supplied.
- English throughout. The only public name is reiqbit.
- Every external link opens in a new tab with `rel="noopener noreferrer"`.

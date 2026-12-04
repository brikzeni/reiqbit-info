# Branding assets

## Supplied original (4 Dec 2026)

- File: `public/assets/branding/hero-banner.jpg`
- Dimensions: 1376 x 768 px, horizontal, JPEG
- Source: supplied by Rei, copied verbatim (sha256
  `728bd9be73cd6a5fcab7bc0f36f439d896eeb3730b9cfedd507459033ae35aba`)
- Placement: the homepage hero, full width, shown whole at its original
  aspect ratio, no text overlaid on it, no crop, no filter. It is also the
  primary Open Graph image (`og:image`) for X and Telegram previews.

## Replacing it later

Drop a new original file here as `hero-banner.jpg` (or `.png` / `.webp`).
The site picks the first file it finds, in that order, and uses it
automatically on the next build.

## Other branding files

- `og.png` (1200 x 630) for the social sharing image, only if a separate
  social image is supplied later. Until then the hero banner is the
  `og:image`. When `og.png` is added, update the `ogImage` value in
  `src/layouts/Base.astro` to `${site.url}assets/branding/og.png`.
- `favicon.png` if a supplied favicon should replace the current setup.
  The current favicon is the original profile picture
  (`/assets/profile.jpg`), with the typographic `public/favicon.svg`
  (R + 00 monogram) kept only as a fallback.

Do not place AI generated artwork here. Only original assets supplied by Rei.
Future supplied assets go in the same directories: profile pictures in
`public/assets/` (or `public/assets/profile/`), banners and branding in
`public/assets/branding/`, proof screenshots in `public/assets/proofs/`,
suspicious list artwork in `public/assets/suspicious/`.

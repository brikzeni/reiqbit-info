# Profile picture

## Supplied original, v2.0 (11 Dec 2026)

- File: `public/assets/profile.png`
- Dimensions: 1254 x 1254 px, square, PNG
- Source: supplied by the user 11 Dec 2026, file
  `01d7c75c-f058-4672-b931-29d0026b6395.png`, copied verbatim then
  losslessly recompressed with Pillow `optimize=True` (pixels identical,
  verified by decoded-pixel hash): 1,997,312 bytes down to 1,783,268 bytes
  (10.7% saved). Original sha256 before recompression:
  `e451d0b916a86e29b2e29ee6310ae2c84ae33537ccec1d11d06c63133cd76601`
- Placement: the "hey, i'm reiqbit." About section, shown whole at its
  original aspect ratio, no crop, no filter, corners sharp (2px max).

## Favicon derivatives

Downscales of the supplied square image (Lanczos, no crop), made only
because favicon sizes need small files:

- `public/favicon.png`, 64 x 64, the browser tab favicon.
- `public/assets/profile-180.png`, 180 x 180, the Apple touch icon.

## Superseded v1.0 asset

- `public/assets/profile.jpg` (1600 x 1600, Rei Ayanami portrait) is no
  longer displayed. It stays in git history on `main` and is not
  referenced anywhere in v2.0.

## Replacing it later

Drop a new original file here as `public/assets/profile.png` (or into
`public/assets/profile/` as `profile.png`, `.jpg`, or `.webp`). The site
picks the first file it finds, in that order, and uses it automatically on
the next build. Until a file is placed here, the About section shows a
typographic monogram placeholder, never a fake photo.

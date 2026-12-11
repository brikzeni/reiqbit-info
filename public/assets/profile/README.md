# Profile picture

## Supplied original, v2.5 (11 Dec 2026): transparent version, cache-busting rename

- File: `public/assets/profile-transparent.png` (renamed from
  `public/assets/profile.png`, same file, copied verbatim from the
  supplied transparent source, no re-encode, no recompression)
- Dimensions: 1254 x 1254 px, square, transparent PNG (RGBA, alpha
  range 0-255)
- Source: supplied by the user 11 Dec 2026, file
  `ChatGPT_Image_Dec_11__2026__04_35_50_AM.png`: 1,421,664 bytes,
  sha256
  `ec6c7b669bc5381422449b1a893e6c0269f335877ddbf5035f64349a188a69e6`
- The old opaque file was deleted from the repo, so
  `/assets/profile.png` now 404s instead of serving stale cached
  bytes. The new filename cannot match any old cache entry.
- Placement: the "hey, i'm reiqbit." About section, shown whole at its
  original aspect ratio, no crop, no filter. The PNG's own alpha
  blends it into the sage page background; no border, panel, or shadow
  around the figure.

## Supplied original, v2.0 (11 Dec 2026)

- File: `public/assets/profile-transparent.png` (was
  `public/assets/profile.png` until the v2.5 rename)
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

Downscales of the supplied square image (Lanczos, no crop). The v2.5
derivatives are composited onto the site sage #A4B0A0 instead of kept
transparent: a transparent Apple touch icon renders its transparent
pixels as black on iOS home screens, and a transparent favicon loses
contrast on dark browser themes, so the sage backing keeps both icons
looking like the site. The full-size profile image itself stays
transparent.

- `public/favicon.png`, 64 x 64, the browser tab favicon.
- `public/assets/profile-180.png`, 180 x 180, the Apple touch icon.

## Superseded v1.0 asset

- `public/assets/profile.jpg` (1600 x 1600, Rei Ayanami portrait) is no
  longer displayed. It stays in git history on `main` and is not
  referenced anywhere in v2.0.

## Replacing it later

Drop a new original file here as `public/assets/profile-transparent.png` (or into
`public/assets/profile/` as `profile.png`, `.jpg`, or `.webp`). The site
picks the first file it finds, in that order, and uses it automatically on
the next build. Until a file is placed here, the About section shows a
typographic monogram placeholder, never a fake photo. Note: if an artwork
is ever replaced by a visually different file, give the new file a new
name (as v2.4/v2.5 did) instead of overwriting the same URL, so browsers
and CDNs cannot serve a stale cached copy.

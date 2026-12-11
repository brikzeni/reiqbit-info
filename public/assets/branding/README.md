# Branding assets

## Supplied original, v2.5 (11 Dec 2026): transparent version, cache-busting rename

- File: `public/assets/branding/header-chibi-transparent.png` (renamed
  from `public/assets/branding/header-chibi.png`, same file, copied
  verbatim from the supplied transparent source, no re-encode, no
  recompression)
- Dimensions: 1983 x 793 px, about 2.5:1, transparent PNG (RGBA, alpha
  range 0-255)
- Source: supplied by the user 11 Dec 2026, file
  `ChatGPT_Image_Dec_11__2026__04_35_59_AM.png`: 1,382,596 bytes,
  sha256
  `d3fcd0f5a653a9ec99b3cb43eb34aaf195d3514b659f30e9906fc052fcab160a`
- The old opaque file was deleted from the repo, so
  `/assets/branding/header-chibi.png` now 404s instead of serving
  stale cached bytes. The new filename cannot match any old cache
  entry.
- Placement: the homepage hero, full width, shown whole at its own
  original ~2.5:1 aspect ratio, never stretched to the old 3:1, no text
  overlaid on it, no crop, no filter. The PNG's own alpha blends it
  into the sage page background. It is also the primary Open Graph
  image (`og:image`, 1983 x 793) for X and Telegram previews.

## Supplied original, v2.0 (11 Dec 2026)

- File: `public/assets/branding/header-chibi-transparent.png` (was
  `public/assets/branding/header-chibi.png` until the v2.5 rename)
- Dimensions: 2172 x 724 px, 3:1, PNG
- Source: supplied by the user 11 Dec 2026, file
  `c5f811b0-7e86-4dfb-a234-df89eded59d0.png`, copied verbatim then
  losslessly recompressed with Pillow `optimize=True` (pixels identical,
  verified by decoded-pixel hash): 1,701,967 bytes down to 1,456,465 bytes
  (14.4% saved). Original sha256 before recompression:
  `c6f0402e9f62bfa2d85f6b02050347ce7950fc1f5101d48e947d9a5f47683964`
- Placement: the homepage hero, full width, shown whole at its original
  3:1 aspect ratio, no text overlaid on it, no crop, no filter. It is also
  the primary Open Graph image (`og:image`, 2172 x 724) for X and Telegram
  previews.

## Superseded v1.0 asset

- `public/assets/branding/hero-banner.jpg` (1376 x 768, Rei Ayanami
  artwork) is no longer displayed. It stays in git history on `main`
  (commit a3f94d4 and earlier) and is not referenced anywhere in v2.0.

## Replacing it later

Drop a new original file here as `header-chibi-transparent.png` (or `.jpg` / `.webp`).
The site picks the first file it finds, in that order, and uses it
automatically on the next build. Note: if an artwork is ever replaced
by a visually different file, give the new file a new name (as v2.4/v2.5
did) instead of overwriting the same URL, so browsers and CDNs cannot
serve a stale cached copy.

Do not place AI generated artwork here. Only original assets supplied by
the user.

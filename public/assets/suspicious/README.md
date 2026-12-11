# Account list artwork

## Supplied original, v2.4 (11 Dec 2026): cache-busting rename only

- File: `public/assets/suspicious-list-transparent.png` (renamed from
  `public/assets/suspicious-list.png`, same bytes, sha256
  `bdb67c8dc9adc933345ea4999589a0cb717f2895720329658a2be112c5ecf088`,
  verified unchanged by the move). The old URL kept serving the cached
  opaque v2.0 bytes in some browsers/CDN, so the transparent artwork now
  lives under a new URL that cannot match any old cache entry. The old
  file was deleted from the repo, so `/assets/suspicious-list.png` now
  404s instead of serving stale bytes. No visual, content, or code change
  beyond the filename and its reference.

## Supplied original, v2.2 (11 Dec 2026)

- File: `public/assets/suspicious-list-transparent.png` (was
  `public/assets/suspicious-list.png` until the v2.4 rename)
- Dimensions: 1122 x 1402 px, portrait, transparent PNG (RGBA, alpha
  range 0-255)
- Source: supplied by the user 11 Dec 2026, file
  `Transparent_Chibi__Sus_List__Poster.png`, copied verbatim (no
  re-encode, no recompression): 1,454,084 bytes, sha256
  `bdb67c8dc9adc933345ea4999589a0cb717f2895720329658a2be112c5ecf088`
- Display: frameless. The button wrapping the artwork has no border,
  background, radius, or shadow, so the transparent artwork blends
  directly into the sage page background. No opacity is applied to the
  image; the PNG's own alpha is the only transparency. The lightbox
  overlay is the same sage as the page, so the artwork stays frameless
  there too.

## Supplied original, v2.0 (11 Dec 2026)

- File: `public/assets/suspicious-list.png`
- Dimensions: 1122 x 1402 px, portrait, PNG
- Source: supplied by the user 11 Dec 2026, file
  `Reiqbit_s_Chibi_Sus_List.png`, copied verbatim then losslessly
  recompressed with Pillow `optimize=True` (pixels identical, verified by
  decoded-pixel hash): 1,979,448 bytes down to 1,742,099 bytes (12.0%
  saved). Original sha256 before recompression:
  `d0f7041b6ab7566d6156ae80e9ef75bb388ab311aea5ba5ad71bc38fe1beadc1`
- Title: "reiqbit's sus list". The user states all usernames shown in it
  are their own previous X accounts.
- Placement: inside the Identity Records section, under the sub-heading
  "my previous accounts." Displayed once, complete, original aspect ratio
  preserved, no overlay text, no crop, no filter. Full screen lightbox
  with zoom (+ / - controls, click to zoom, Escape to close). The
  navigation item "Account History" anchors to this same artwork, it does
  not render a second copy.

## Superseded v1.0 asset

- `public/assets/suspicious-list.jpg` (1856 x 2304, Rei themed artwork)
  is no longer displayed. It stays in git history on `main` and is not
  referenced anywhere in v2.0.

## No extraction rule

Do NOT extract, rewrite, list, or transcribe any username shown in the
artwork, anywhere: not in code, data files, alt text, captions, or docs. Do
NOT create individual account cards. Alt text stays generic, for example
"reiqbit's sus list artwork, a personal archive of previous X accounts".

## Replacing it later

Drop a new original file here as `public/assets/suspicious-list-transparent.png` (or
into `public/assets/suspicious/` as `suspicious-list.png`, `.jpg`, or
`.webp`). The site picks the first file it finds, in that order, and uses
it automatically on the next build. Until a file is placed here, the
section shows an honest empty state. Note: if an artwork is ever replaced
by a visually different file, give the new file a new name (as v2.4 did)
instead of overwriting the same URL, so browsers and CDNs cannot serve a
stale cached copy.

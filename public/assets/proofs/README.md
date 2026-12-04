# Giveaway proof screenshots

## Supplied originals (4 Dec 2026)

Four real screenshots, copied verbatim, shown in the Proof Archive as a
masonry gallery at their natural aspect ratios, lazy loaded, with a full
screen lightbox and zoom.

| File | Source file | Dimensions | Label |
| --- | --- | --- | --- |
| `desktop-01.png` | `ChatGPT_Image_Dec_4__2026__01_50_48_PM.png` | 1366 x 768, PNG, landscape | Desktop Proof 01 |
| `desktop-02.png` | `ChatGPT_Image_Dec_4__2026__01_50_38_PM.png` | 1366 x 768, PNG, landscape | Desktop Proof 02 |
| `mobile-01.jpg` | `WhatsApp_Image_2026-12-04_at_1.43.57_PM__1.jpeg` | 717 x 1600, JPEG, portrait | Mobile Proof 01 |
| `mobile-02.jpg` | `WhatsApp_Image_2026-12-04_at_1.43.57_PM.jpeg` | 717 x 1600, JPEG, portrait | Mobile Proof 02 |

Each item is labelled only by device type plus a neutral number. No prize,
organizer, date, or post link is shown, because none was supplied.

## Adding a future proof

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

Screenshots are shown exactly as supplied, never regenerated, cropped, or
resized. Alt text stays generic, for example "Giveaway proof screenshot,
desktop".

# Aalu 🥔

**Instagram:** [@aalu_co](https://instagram.com/aalu_co) · **Category:** Restaurant · **Bio:** "We make burgers too" · **Domain:** [aalu.nexlyr.solutions](https://aalu.nexlyr.solutions/) (Nexlyr client, not live as of 9 Dec 2026)

Working repo for the Aalu brand: the website, logo, reference screenshots, the reels posted so far, and content planning.

<img src="brand/logo/aalu-logo-square.jpg" width="280" alt="Aalu logo">

---

## Snapshot (9 Dec 2026)

| Metric | Value |
|---|---|
| Posts | 4 (all reels) |
| Followers | 3,345 |
| Following | 2 |
| Face of the brand | Mashal Khan |

## Brand identity

| Role | Color | Hex |
|---|---|---|
| Background / primary | Sky blue | `#28ABE3` |
| Wordmark | Butter yellow | `#FEEF90` |
| Mascot | Potato brown | `#917859` |
| Outlines | Near-black | `#1E1A16` |

- **Wordmark:** rounded, hand-drawn lowercase "Aalu." in butter yellow. The full stop is a yellow dot.
- **Mascot:** a small hand-drawn potato with dot eyes, blush cheeks and stick legs, sitting against the full stop.
- **Uniform:** sky-blue tees with the potato on the chest, plus sky-blue caps with the "Aalu." wordmark.
- **Tone:** casual, cheeky Urdu-English (Roman Urdu) captions, self-aware humour.

More detail: [`brand/BRAND.md`](brand/BRAND.md)

## Content so far

Reels are numbered in posting order (oldest first). Full notes are in [`content/CONTENT_LOG.md`](content/CONTENT_LOG.md).

| # | File | Length | What it is |
|---|---|---|---|
| 01 | `content/reels/01-coming-soon-partnership.mp4` | 1:32 | Teaser. Mashal on a sofa, NDA folder gag, ends on "Mashal has entered a partnership". Grid cover reads "COMING SOON". |
| 02 | `content/reels/02-construction-site.mp4` | 0:37 | Site walk-through mid-construction. "Meri savings…", ends on "We have no idea what Mashal is doing." |
| 03 | `content/reels/03-hello-aalus-kitchen.mp4` | 1:14 | Kitchen reveal. Fries, potato buns, loaded baked potato, team in uniform. Lines: "ek achi price pe (literally)", "apna apna feel hona chahiye". |
| 04 | `content/reels/04-first-taste.mp4` | 0:23 | Tasting reaction. Burgers on potato buns, "that's really good". |

All reels are 720×1280 (9:16) H.264.

## Website

Live at **https://aalu.nexlyr.solutions** (static site, deploy the repo root on Vercel).

| Page | File | What's on it |
|---|---|---|
| Home | `index.html` | 3D potato hero, Mashal, menu picks, reels, price band |
| Menu | `menu.html` | 19 items in 4 sections, sort dropdown, popups with extras and dips |
| Checkout | `order.html` | Delivery or pickup, details, summary, order confirmation |
| Mashal | `story.html` | Bio cards, the 4-reel story timeline, the crew |
| Visit | `visit.html` | Location coming soon, notify form, FAQ, contact form |

Everywhere: falling-potato preloader, Day/Night switch, cart drawer, Aalu Bot chat (small or full screen), cookie bar, themed scrollbar and dropdowns.

**Edit content**
- Menu items, prices, extras, dips and the WhatsApp number: `assets/js/data.js`. Prices are placeholders until the client confirms them.
- To send orders to WhatsApp, set `WHATSAPP: "92XXXXXXXXXX"` in `data.js`. Until then checkout runs in preview mode and says so.
- Page text lives in `src/pages/*.html`. Shared nav, footer, chat and cookie bar live in `tools/build.py`. After editing, run `python3 tools/build.py`.
- OG images: `python3 -m http.server 8765` in the repo root, then `python3 tools/og.py`. Bump `V` in `tools/build.py` to bust share caches.

## Repo layout

```
index.html …      built pages (don't edit directly; edit src/pages)
assets/           css, js, fonts, images, OG images, web reels
src/pages/        page sources
tools/            build.py (pages), og.py + og.html (share images)
brand/            logo + brand notes
content/reels/    posted reels, numbered by posting order
content/          CONTENT_LOG.md, content ideas
reference/        Instagram screenshots
PROJECT_PLAN.md   tasks for the GitHub Project board
```

## Workflow

New post → open an issue with the **Content post** template → move it across the Project board (Idea → Scripting → Shoot → Edit → Review → Posted) → after posting, add the file to `content/reels/` and log it in `CONTENT_LOG.md`.

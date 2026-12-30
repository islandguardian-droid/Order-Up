# Dynamic 5-Tier Venue Backdrops (`assets/backdrops/`)

Drop custom `.jpg` countertop/tabletop backdrop photography into this folder to automatically replace the built-in CSS/SVG venue backdrops behind the **Active Cooking Stage**, **Order Up! Pass Reveal**, **Menu & Secret Cards**, **Title Hub Cards**, and **Serve Reaction Thumbnails** — with **zero code edits**.

Missing files automatically fall back to rich, tier-specific CSS/SVG surface patterns with zero flicker. The Service Worker (`sw.js`) caches each uploaded `.jpg` lazily on first load for full offline play.

---

## Recommended Image Specs

- **Format:** `.jpg` (lowercase extension, exact filename match below)
- **Dimensions:** `512 × 512` px square (`1:1` aspect ratio; rendered with `object-fit: cover`)
- **File Size Target:** `40 – 90 KB` per image (JPEG quality ~78–82%)
- **Composition & Lighting:** Clean overhead or soft 3/4 surface texture with subtle lighting vignette so transparent hero dish PNGs and live ingredient stacks pop clearly in the center.

---

## Complete Filename Checklist (5 Venue Tiers)

- [ ] `tier_1.jpg` — **Tier 1 (Street Cart / Truck Ledge):** Brushed stainless-steel food truck serving ledge with subtle metallic sheen.
- [ ] `tier_2.jpg` — **Tier 2 (Corner Counter / Window):** Classic retro speckled Formica diner counter with warm chrome-trim glow.
- [ ] `tier_3.jpg` — **Tier 3 (Neighborhood Joint / Parlor):** Warm honey-amber solid wood tabletop with inviting grain.
- [ ] `tier_4.jpg` — **Tier 4 (Bistro / Osteria / House):** Deep dark walnut bistro wood with subtle moody brass candlelight warmth.
- [ ] `tier_5.jpg` — **Tier 5 (5-Star Flagship):** Crisp fine-dining white woven linen tablecloth with soft golden edge highlight.

# Custom Dish Art Pipeline (`assets/dishes/`)

Drop custom `.jpg` food photography into this folder to automatically replace the built-in SVG dish art across **Menu cards**, **Secret Menu cards**, **Daily Special picker**, **Completed Trays**, **Title Hub cards**, and **Shift Receipts** — with **zero code edits**.

Missing files automatically fall back to the built-in inline SVG art with zero flicker. The Service Worker (`sw.js`) caches each uploaded `.jpg` lazily on first load for full offline play.

---

## Recommended Image Specs

- **Format:** `.jpg` (lowercase extension, exact filename match below)
- **Dimensions:** `512 × 512` px square (`1:1` aspect ratio; rendered with `aspect-ratio: 1 / 1` and `object-fit: cover`)
- **File Size Target:** `40 – 80 KB` per image (JPEG quality ~78–82%)
- **Composition & Lighting:** Overhead or 45-degree warm food photography centered in the frame with generous breathing room around the plate/cup so rounded card corners never clip the hero food.

---

## Phone-Friendly GitHub Upload Steps

1. Open your repository on GitHub in your mobile browser (or the GitHub mobile web view).
2. Navigate to the **`assets/dishes`** folder.
3. Tap **`Add file`** → **`Upload files`** (if using mobile, switch to Desktop Site if the upload button is hidden).
4. Pick one or more `.jpg` photos named with the exact IDs below (for example: `assets/dishes/am_smash_burger.jpg`).
5. Commit your changes to your branch/PR (or `main`). Once GitHub Pages refreshes, the new art appears automatically!

---

## Complete Filename Checklist (90 Total: 66 Base + 24 Secret)

### 🍔 American (11 Base + 4 Secret)
**Base Dishes**
- [ ] `am_smash_burger.jpg` — Smash Burger
- [ ] `am_hot_dog.jpg` — Classic Hot Dog
- [ ] `am_chicken_sando.jpg` — Crispy Chicken Sando
- [ ] `am_bbq_double.jpg` — BBQ Bacon Double
- [ ] `am_ribeye.jpg` — Dry-Aged Ribeye
- [ ] `am_fries.jpg` — Crinkle Fries
- [ ] `am_onion_rings.jpg` — Beer-Battered Onion Rings
- [ ] `am_mac_cheese.jpg` — Loaded Mac & Cheese
- [ ] `am_cola.jpg` — Draft Cola
- [ ] `am_milkshake.jpg` — Vanilla Milkshake
- [ ] `am_rb_float.jpg` — Root Beer Float

**Off-Menu Secret Requests**
- [ ] `am_secret_cheese_fries.jpg` — Animal-Style Cheese Fries
- [ ] `am_secret_chili_dog.jpg` — Late-Night Chili Dog
- [ ] `am_secret_animal_smash.jpg` — Mustard-Fried Animal Smash
- [ ] `am_secret_dirty_soda.jpg` — Buttercup Dirty Soda

### 🌮 Mexican (11 Base + 4 Secret)
**Base Dishes**
- [ ] `mx_street_tacos.jpg` — Street Tacos
- [ ] `mx_quesadilla.jpg` — Cheese Quesadilla
- [ ] `mx_burrito.jpg` — Loaded Burrito
- [ ] `mx_enchiladas.jpg` — Enchiladas Rojas
- [ ] `mx_fajitas.jpg` — Sizzling Fajita Platter
- [ ] `mx_elote.jpg` — Street Elote
- [ ] `mx_chips_guac.jpg` — Chips & Fresh Guac
- [ ] `mx_churros.jpg` — Cinnamon Churros
- [ ] `mx_horchata.jpg` — Cinnamon Horchata
- [ ] `mx_lime_soda.jpg` — Lime Soda
- [ ] `mx_hibiscus.jpg` — Hibiscus Agua Fresca

**Off-Menu Secret Requests**
- [ ] `mx_secret_quesabirria.jpg` — Quesabirria Dip
- [ ] `mx_secret_elote_bowl.jpg` — Flaming Esquites Cup
- [ ] `mx_secret_cali_burrito.jpg` — Surfside Cali Burrito
- [ ] `mx_secret_horchata_coldbrew.jpg` — Dirty Horchata Cold Brew

### 🍝 Italian (11 Base + 4 Secret)
**Base Dishes**
- [ ] `it_meatball_sub.jpg` — Meatball Sub
- [ ] `it_spaghetti.jpg` — Spaghetti Marinara
- [ ] `it_chicken_parm.jpg` — Chicken Parmigiana
- [ ] `it_carbonara.jpg` — Creamy Carbonara
- [ ] `it_risotto.jpg` — Truffle Risotto
- [ ] `it_garlic_knots.jpg` — Garlic Knots
- [ ] `it_caesar_salad.jpg` — Caesar Salad
- [ ] `it_bruschetta.jpg` — Tomato Bruschetta
- [ ] `it_blood_orange.jpg` — Blood Orange Soda
- [ ] `it_espresso.jpg` — Double Espresso
- [ ] `it_grape_spritz.jpg` — Reserve Grape Spritz

**Off-Menu Secret Requests**
- [ ] `it_secret_affogato.jpg` — Affogato
- [ ] `it_secret_bistecca.jpg` — Truffle Bistecca Tagliata
- [ ] `it_secret_vodka_rigatoni.jpg` — Spicy Vodka Rigatoni
- [ ] `it_secret_garlic_parm_sub.jpg` — Garlic-Knot Meatball Melt

### 🍕 Pizza (11 Base + 4 Secret)
**Base Dishes**
- [ ] `pz_cheese_slice.jpg` — Classic Cheese Slice
- [ ] `pz_pepperoni_pie.jpg` — Pepperoni Pie
- [ ] `pz_meat_lovers.jpg` — Meat Lovers Pie
- [ ] `pz_calzone.jpg` — Folded Calzone
- [ ] `pz_truffle_pie.jpg` — Wood-Fired Truffle Pie
- [ ] `pz_breadsticks.jpg` — Cheesy Breadsticks
- [ ] `pz_wings.jpg` — Garlic Parm Wings
- [ ] `pz_antipasto.jpg` — Antipasto Cup
- [ ] `pz_root_beer.jpg` — Craft Root Beer
- [ ] `pz_lemon_spritz.jpg` — Lemon Spritz
- [ ] `pz_amber_draft.jpg` — Cold Amber Draft

**Off-Menu Secret Requests**
- [ ] `pz_secret_hot_honey_pep.jpg` — Hot Honey Pep Slice
- [ ] `pz_secret_detroit_corner.jpg` — Crispy Corner Detroit Square
- [ ] `pz_secret_garlic_knot_sliders.jpg` — Pepperoni Knot Sliders
- [ ] `pz_secret_float_pitcher.jpg` — Frosted Pizzeria Float

### 🍜 Japanese (11 Base + 4 Secret)
**Base Dishes**
- [ ] `jp_onigiri.jpg` — Onigiri Trio
- [ ] `jp_yakitori.jpg` — Yakitori Skewers
- [ ] `jp_katsu_curry.jpg` — Crispy Katsu Curry
- [ ] `jp_ramen.jpg` — Tonkotsu Ramen
- [ ] `jp_omakase.jpg` — Omakase Nigiri Set
- [ ] `jp_gyoza.jpg` — Pan-Seared Gyoza
- [ ] `jp_edamame.jpg` — Sea Salt Edamame
- [ ] `jp_takoyaki.jpg` — Crispy Takoyaki
- [ ] `jp_matcha.jpg` — Iced Matcha
- [ ] `jp_ramune.jpg` — Marble Ramune
- [ ] `jp_yuzu_fizz.jpg` — Yuzu Fizz

**Off-Menu Secret Requests**
- [ ] `jp_secret_spicy_mayo_roll.jpg` — Spicy Mayo Roll
- [ ] `jp_secret_katsu_sando.jpg` — Milk-Bread Katsu Sando
- [ ] `jp_secret_matcha_yuzu.jpg` — Yuzu Matcha Cloud
- [ ] `jp_secret_black_garlic_ramen.jpg` — Midnight Black-Garlic Ramen

### 🍦 Ice Cream Shop (11 Base + 4 Secret)
**Base Dishes**
- [ ] `ic_soft_serve.jpg` — Soft-Serve Swirl
- [ ] `ic_double_cone.jpg` — Double Scoop Cone
- [ ] `ic_banana_split.jpg` — Classic Banana Split
- [ ] `ic_brownie_sundae.jpg` — Hot Fudge Brownie Sundae
- [ ] `ic_gelato_flight.jpg` — Artisanal Gelato Flight
- [ ] `ic_waffle_chips.jpg` — Waffle Cone Chips
- [ ] `ic_cookie_bites.jpg` — Warm Cookie Bites
- [ ] `ic_churro_dippers.jpg` — Mini Churro Dippers
- [ ] `ic_rb_float.jpg` — Root Beer Float
- [ ] `ic_cold_brew_float.jpg` — Cold Brew Float
- [ ] `ic_berry_fizz.jpg` — Berry Sorbet Fizz

**Off-Menu Secret Requests**
- [ ] `ic_secret_cookie_monster.jpg` — Cookie Monster Sandwich
- [ ] `ic_secret_affogato_swirl.jpg` — Espresso Swirl Affogato
- [ ] `ic_secret_churro_sundae.jpg` — Churro Bowl Sundae
- [ ] `ic_secret_neapolitan_tower.jpg` — Triple-Decker Waffle Tower

# Transparent PNG Ingredient Layers (`assets/ingredients/`)

Drop transparent `.png` ingredient artwork into this folder to automatically animate live stacked ingredients onto the cooking stage during **Build**, **Half-and-Half**, and **Scoop Tower** QTEs — with **zero code edits**.

Missing files automatically fall back to crisp inline SVG ingredient layers with zero flicker. The Service Worker (`sw.js`) caches each uploaded `.png` lazily on first load for full offline play.

---

## Recommended Image Specs

- **Format:** `.png` with **transparent background** (lowercase extension, exact canonical slug below)
- **Dimensions:** `512 × 512` px square (or tight transparent cutout centered horizontally)
- **File Size Target:** `20 – 60 KB` per image
- **Style:** Clean side-profile or 3/4 stacking view for burgers/tacos/scoops, or top-down scatter clusters for pizza toppings.

---

## Complete Canonical Slug Checklist (83 Unique Ingredients)

- [ ] `arborio_rice.png` — Arborio Rice
- [ ] `arugula.png` — Arugula
- [ ] `bacon.png` — Bacon
- [ ] `banana.png` — Banana
- [ ] `basil.png` — Basil
- [ ] `bbq_sauce.png` — BBQ Sauce
- [ ] `beans.png` — Beans
- [ ] `berry_scoop.png` — Berry Scoop
- [ ] `black_pepper.png` — Black Pepper
- [ ] `breaded_chicken.png` — Breaded Chicken
- [ ] `bun.png` — Bun
- [ ] `carne_asada.png` — Carne Asada
- [ ] `chashu_pork.png` — Chashu Pork
- [ ] `cheese.png` — Cheese
- [ ] `cherry.png` — Cherry
- [ ] `chicken_skewer.png` — Chicken Skewer
- [ ] `chili_oil.png` — Chili Oil
- [ ] `choc_dip.png` — Choc Dip
- [ ] `choc_scoop.png` — Choc Scoop
- [ ] `cilantro.png` — Cilantro
- [ ] `crema.png` — Crema
- [ ] `crispy_chicken.png` — Crispy Chicken
- [ ] `curry_sauce.png` — Curry Sauce
- [ ] `dough.png` — Dough
- [ ] `egg_yolk.png` — Egg Yolk
- [ ] `frank.png` — Frank
- [ ] `garlic.png` — Garlic
- [ ] `guac.png` — Guac
- [ ] `herb_butter.png` — Herb Butter
- [ ] `hoagie_roll.png` — Hoagie Roll
- [ ] `hot_fudge.png` — Hot Fudge
- [ ] `jalapenos.png` — Jalapeños
- [ ] `lettuce.png` — Lettuce
- [ ] `marinara.png` — Marinara
- [ ] `mayo.png` — Mayo
- [ ] `meatballs.png` — Meatballs
- [ ] `mint_chip.png` — Mint Chip
- [ ] `mozzarella.png` — Mozzarella
- [ ] `mushrooms.png` — Mushrooms
- [ ] `mustard.png` — Mustard
- [ ] `noodles.png` — Noodles
- [ ] `nori.png` — Nori
- [ ] `nuts.png` — Nuts
- [ ] `onions.png` — Onions
- [ ] `pancetta.png` — Pancetta
- [ ] `parmesan.png` — Parmesan
- [ ] `pasta.png` — Pasta
- [ ] `patty.png` — Patty
- [ ] `pepperoni.png` — Pepperoni
- [ ] `peppers.png` — Peppers
- [ ] `pickles.png` — Pickles
- [ ] `pistachio.png` — Pistachio
- [ ] `pork_katsu.png` — Pork Katsu
- [ ] `provolone.png` — Provolone
- [ ] `relish.png` — Relish
- [ ] `rice.png` — Rice
- [ ] `ricotta.png` — Ricotta
- [ ] `roja_sauce.png` — Roja Sauce
- [ ] `salmon.png` — Salmon
- [ ] `salsa.png` — Salsa
- [ ] `sausage.png` — Sausage
- [ ] `scallions.png` — Scallions
- [ ] `sea_salt.png` — Sea Salt
- [ ] `seasoned_rice.png` — Seasoned Rice
- [ ] `soft_egg.png` — Soft Egg
- [ ] `sour_cream.png` — Sour Cream
- [ ] `spicy_mayo.png` — Spicy Mayo
- [ ] `sprinkles.png` — Sprinkles
- [ ] `stracciatella.png` — Stracciatella
- [ ] `tamago.png` — Tamago
- [ ] `tare_glaze.png` — Tare Glaze
- [ ] `tomato.png` — Tomato
- [ ] `tortilla.png` — Tortilla
- [ ] `truffle.png` — Truffle
- [ ] `tuna.png` — Tuna
- [ ] `umeboshi.png` — Umeboshi
- [ ] `vanilla_scoop.png` — Vanilla Scoop
- [ ] `vanilla_swirl.png` — Vanilla Swirl
- [ ] `wafer.png` — Wafer
- [ ] `waffle_cone.png` — Waffle Cone
- [ ] `warm_brownie.png` — Warm Brownie
- [ ] `wasabi.png` — Wasabi
- [ ] `whipped_cream.png` — Whipped Cream

---

## Breakdown by Cuisine

### 🍔 American (19)

- `bacon.png` (Bacon)
- `bbq_sauce.png` (BBQ Sauce)
- `black_pepper.png` (Black Pepper)
- `bun.png` (Bun)
- `cheese.png` (Cheese)
- `crispy_chicken.png` (Crispy Chicken)
- `frank.png` (Frank)
- `garlic.png` (Garlic)
- `herb_butter.png` (Herb Butter)
- `lettuce.png` (Lettuce)
- `mayo.png` (Mayo)
- `mustard.png` (Mustard)
- `onions.png` (Onions)
- `pasta.png` (Pasta)
- `patty.png` (Patty)
- `pickles.png` (Pickles)
- `relish.png` (Relish)
- `sea_salt.png` (Sea Salt)
- `spicy_mayo.png` (Spicy Mayo)

### 🌮 Mexican (16)

- `beans.png` (Beans)
- `carne_asada.png` (Carne Asada)
- `cheese.png` (Cheese)
- `chili_oil.png` (Chili Oil)
- `cilantro.png` (Cilantro)
- `crema.png` (Crema)
- `guac.png` (Guac)
- `hot_fudge.png` (Hot Fudge)
- `jalapenos.png` (Jalapeños)
- `onions.png` (Onions)
- `peppers.png` (Peppers)
- `rice.png` (Rice)
- `roja_sauce.png` (Roja Sauce)
- `salsa.png` (Salsa)
- `sour_cream.png` (Sour Cream)
- `tortilla.png` (Tortilla)

### 🍝 Italian (21)

- `arborio_rice.png` (Arborio Rice)
- `basil.png` (Basil)
- `black_pepper.png` (Black Pepper)
- `breaded_chicken.png` (Breaded Chicken)
- `chili_oil.png` (Chili Oil)
- `egg_yolk.png` (Egg Yolk)
- `garlic.png` (Garlic)
- `herb_butter.png` (Herb Butter)
- `hoagie_roll.png` (Hoagie Roll)
- `lettuce.png` (Lettuce)
- `marinara.png` (Marinara)
- `meatballs.png` (Meatballs)
- `mozzarella.png` (Mozzarella)
- `pancetta.png` (Pancetta)
- `parmesan.png` (Parmesan)
- `pasta.png` (Pasta)
- `patty.png` (Patty)
- `provolone.png` (Provolone)
- `sea_salt.png` (Sea Salt)
- `tomato.png` (Tomato)
- `truffle.png` (Truffle)

### 🍕 Pizza (15)

- `arugula.png` (Arugula)
- `bacon.png` (Bacon)
- `basil.png` (Basil)
- `chili_oil.png` (Chili Oil)
- `dough.png` (Dough)
- `garlic.png` (Garlic)
- `marinara.png` (Marinara)
- `mozzarella.png` (Mozzarella)
- `mushrooms.png` (Mushrooms)
- `parmesan.png` (Parmesan)
- `pepperoni.png` (Pepperoni)
- `ricotta.png` (Ricotta)
- `sausage.png` (Sausage)
- `tomato.png` (Tomato)
- `truffle.png` (Truffle)

### 🍜 Japanese (22)

- `bun.png` (Bun)
- `chashu_pork.png` (Chashu Pork)
- `chicken_skewer.png` (Chicken Skewer)
- `chili_oil.png` (Chili Oil)
- `curry_sauce.png` (Curry Sauce)
- `garlic.png` (Garlic)
- `mayo.png` (Mayo)
- `noodles.png` (Noodles)
- `nori.png` (Nori)
- `pork_katsu.png` (Pork Katsu)
- `rice.png` (Rice)
- `salmon.png` (Salmon)
- `scallions.png` (Scallions)
- `sea_salt.png` (Sea Salt)
- `seasoned_rice.png` (Seasoned Rice)
- `soft_egg.png` (Soft Egg)
- `spicy_mayo.png` (Spicy Mayo)
- `tamago.png` (Tamago)
- `tare_glaze.png` (Tare Glaze)
- `tuna.png` (Tuna)
- `umeboshi.png` (Umeboshi)
- `wasabi.png` (Wasabi)

### 🍦 Ice Cream Shop (17)

- `banana.png` (Banana)
- `berry_scoop.png` (Berry Scoop)
- `cherry.png` (Cherry)
- `choc_dip.png` (Choc Dip)
- `choc_scoop.png` (Choc Scoop)
- `hot_fudge.png` (Hot Fudge)
- `mint_chip.png` (Mint Chip)
- `nuts.png` (Nuts)
- `pistachio.png` (Pistachio)
- `sprinkles.png` (Sprinkles)
- `stracciatella.png` (Stracciatella)
- `vanilla_scoop.png` (Vanilla Scoop)
- `vanilla_swirl.png` (Vanilla Swirl)
- `wafer.png` (Wafer)
- `waffle_cone.png` (Waffle Cone)
- `warm_brownie.png` (Warm Brownie)
- `whipped_cream.png` (Whipped Cream)

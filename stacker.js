/* Order Up — Unified 30° Grounded PNG Ingredient Stacker (v2.2.4) */
(() => {
  'use strict';

  /* =====================================================================
     1. SLUG NORMALIZATION & UNIVERSAL DEFAULT ALIAS MAP (33 UNIFIED ASSETS)
     ===================================================================== */
  function slugifyIngredient(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Universal fallback alias map applied right after dish/cuisine `artMap`
   * checks (and before raw slug fallback) so legacy/generic labels across
   * American and the other 5 cuisines map cleanly to the unified 30° PNGs.
   */
  const DEFAULT_SLUG_ALIASES = {
    bun: 'burger_bun_bottom',
    patty: 'burger_patty',
    frank: 'hotdog_frank',
    steak: 'ribeye_steak',
    ribeye: 'ribeye_steak',
    bacon: 'bacon_strips',
    cheese: 'american_cheese',
    cheddar: 'cheddar_slice',
    lettuce: 'lettuce_leaf',
    tomato: 'tomato_slice',
    tomatoes: 'tomato_slice',
    pickles: 'pickle_chips',
    pickle: 'pickle_chips',
    onions: 'sliced_onions',
    onion: 'sliced_onions',
    mustard: 'mustard_burger',
    ketchup: 'ketchup_burger',
    relish: 'relish_hotdog',
    pasta: 'macaroni',
    mac: 'macaroni',
    fries: 'french_fries',
    crinkle_fries: 'french_fries'
  };

  /**
   * Culinary stacking priority (lower renders beneath higher).
   * Never applied to Ice Cream Shop's `scoop_tower` (strict tap order).
   */
  const LAYER_PRIORITY = {
    // -1: Vessels (auto-rendered via vesselBase)
    mac_bowl: -1,
    fry_basket: -1,
    paper_tray: -1,

    // 0: Base / Carrier / Basket & Bowl Fills
    burger_bun_bottom: 0,
    hotdog_bun: 0,
    bun: 0,
    hoagie_roll: 0,
    tortilla: 0,
    dough: 0,
    waffle_cone: 0,
    warm_brownie: 0,
    pasta: 0,
    macaroni: 0,
    french_fries: 0,
    fries: 0,
    noodles: 0,
    rice: 0,
    arborio_rice: 0,
    seasoned_rice: 0,
    nori: 0,

    // 1: Primary Protein / Bulk
    burger_patty: 1,
    patty: 1,
    hotdog_frank: 1,
    frank: 1,
    ribeye_steak: 1,
    steak: 1,
    ribeye: 1,
    crispy_chicken: 1,
    breaded_chicken: 1,
    carne_asada: 1,
    chashu_pork: 1,
    pork_katsu: 1,
    meatballs: 1,
    chicken_skewer: 1,
    sausage: 1,
    beans: 1,
    salmon: 1,
    tuna: 1,
    tamago: 1,
    soft_egg: 1,
    egg_yolk: 1,
    pancetta: 1,
    banana: 1,

    // 1.5: Ladled Meaty Sauces (sit right on frank/fries beneath cheese)
    chili: 1.5,

    // 2: Cheeses & Heavy Toppings
    american_cheese: 2,
    cheddar_slice: 2,
    cheese: 2,
    cheddar: 2,
    mozzarella: 2,
    provolone: 2,
    ricotta: 2,
    pepperoni: 2,
    mushrooms: 2,

    // 2.5: Crispy Strips (rest cleanly on melted cheese)
    bacon_strips: 2.5,
    bacon: 2.5,

    // 3: Veggies & Fresh Layers
    lettuce_leaf: 3,
    lettuce: 3,
    arugula: 3,
    tomato_slice: 3,
    tomato: 3,
    tomatoes: 3,
    sliced_onions: 3,
    diced_onions: 3,
    onions: 3,
    onion: 3,
    pickle_chips: 3,
    pickles: 3,
    pickle: 3,
    jalapenos: 3,
    peppers: 3,
    relish_hotdog: 3,
    relish: 3,
    guac: 3,
    umeboshi: 3,
    wasabi: 3,

    // 4: Sauces, Spreads & Whipped
    mustard_burger: 4,
    mustard_hotdog: 4,
    mustard: 4,
    ketchup_burger: 4,
    ketchup_hotdog: 4,
    ketchup: 4,
    bbq_sauce: 4,
    mayo: 4,
    spicy_mayo: 4,
    herb_butter: 4,
    marinara: 4,
    salsa: 4,
    roja_sauce: 4,
    crema: 4,
    sour_cream: 4,
    curry_sauce: 4,
    tare_glaze: 4,
    chili_oil: 4,
    hot_fudge: 4,
    choc_dip: 4,
    whipped_cream: 4,

    // 5: Finishing Garnishes & Spices
    sea_salt: 5,
    black_pepper: 5,
    garlic: 5,
    parmesan: 5,
    basil: 5,
    cilantro: 5,
    scallions: 5,
    truffle: 5,
    nuts: 5,
    pistachio: 5,
    sprinkles: 5,
    wafer: 5,
    cherry: 5,

    // 99: Top Crown Cap (auto-rendered via topCap)
    burger_bun_top: 99
  };

  /* =====================================================================
     2. RUNTIME IMAGE STATUS & CLIENT-SIDE ALPHA GROUNDING CACHE
     ===================================================================== */
  const ING_PNG_STATUS = Object.create(null);
  const HERO_IMG_STATUS = Object.create(null);
  const ALPHA_GROUND_CACHE = Object.create(null);
  let _alphaCanvas = null;
  let _alphaCtx = null;

  function getAlphaCanvasCtx() {
    if (_alphaCtx) return _alphaCtx;
    if (typeof document === 'undefined') return null;
    try {
      _alphaCanvas = document.createElement('canvas');
      _alphaCanvas.width = 64;
      _alphaCanvas.height = 64;
      _alphaCtx = _alphaCanvas.getContext('2d', { willReadFrequently: true });
      return _alphaCtx;
    } catch (_) {
      return null;
    }
  }

  /**
   * Measures transparent bottom padding of a loaded PNG on an offscreen 64x64
   * canvas and applies a CSS `--alpha-ground-y` offset so the artwork's lowest
   * opaque pixel rests dead-flush on its baseline. Safe on file:// (no throw).
   */
  function measureAlphaBottomPct(img) {
    if (!img || !img.complete || img.naturalWidth <= 0 || img.naturalHeight <= 0) return 0;
    const key = img.getAttribute('src') || img.currentSrc || '';
    if (key && Object.prototype.hasOwnProperty.call(ALPHA_GROUND_CACHE, key)) {
      return ALPHA_GROUND_CACHE[key];
    }
    let pct = 0;
    const ctx = getAlphaCanvasCtx();
    if (ctx && _alphaCanvas) {
      try {
        const w = _alphaCanvas.width;
        const h = _alphaCanvas.height;
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        const data = ctx.getImageData(0, 0, w, h).data;
        let lowestRow = h - 1;
        let found = false;
        for (let y = h - 1; y >= 0; y--) {
          const rowStart = y * w * 4;
          for (let x = 0; x < w; x++) {
            if (data[rowStart + x * 4 + 3] > 18) {
              lowestRow = y;
              found = true;
              break;
            }
          }
          if (found) break;
        }
        if (found) {
          const emptyRows = (h - 1) - lowestRow;
          pct = Math.max(0, Math.min(28, (emptyRows / h) * 100));
        }
      } catch (_) {
        // Fallback for tainted canvas (e.g. file://): match unified 8% baseline
        pct = 8;
      }
    }
    if (key) ALPHA_GROUND_CACHE[key] = pct;
    return pct;
  }

  function applyAlphaGrounding(img) {
    if (!img) return;
    const pct = measureAlphaBottomPct(img);
    img.style.setProperty('--alpha-ground-y', `${pct.toFixed(2)}%`);
    img.classList.add('alpha-grounded');
  }

  function handleImgLoad(img, slug) {
    if (!img) return;
    if (slug) ING_PNG_STATUS[slug] = 'ok';
    applyAlphaGrounding(img);
    img.classList.add('loaded');
    if (img.nextElementSibling && img.nextElementSibling.classList.contains('ing-svg-fallback')) {
      img.nextElementSibling.classList.remove('show');
    }
  }

  function handleImgError(img, slug) {
    if (!img) return;
    if (slug) ING_PNG_STATUS[slug] = 'missing';
    img.style.display = 'none';
    if (img.nextElementSibling && img.nextElementSibling.classList.contains('ing-svg-fallback')) {
      img.nextElementSibling.classList.add('show');
    }
  }

  /* =====================================================================
     3. ASSET RESOLUTION (dish.artMap -> cuisine.artMap -> DEFAULT_SLUG_ALIASES -> raw)
     ===================================================================== */
  function resolveIngredientAsset(ingNameOrSlug, dish, cuisineObj) {
    const rawSlug = slugifyIngredient(ingNameOrSlug);
    if (!rawSlug) {
      return { rawSlug: '', slug: '', src: '' };
    }

    let resolved = '';

    // 1. Per-dish artMap override
    if (dish && dish.artMap) {
      if (Object.prototype.hasOwnProperty.call(dish.artMap, rawSlug)) {
        resolved = dish.artMap[rawSlug];
      } else if (typeof ingNameOrSlug === 'string' && Object.prototype.hasOwnProperty.call(dish.artMap, ingNameOrSlug)) {
        resolved = dish.artMap[ingNameOrSlug];
      }
    }

    // 2. Per-cuisine artMap override
    if (!resolved) {
      const cObj = cuisineObj || (dish && dish.cuisine && window.OUB_CUISINES && window.OUB_CUISINES[dish.cuisine]);
      if (cObj && cObj.artMap) {
        if (Object.prototype.hasOwnProperty.call(cObj.artMap, rawSlug)) {
          resolved = cObj.artMap[rawSlug];
        } else if (typeof ingNameOrSlug === 'string' && Object.prototype.hasOwnProperty.call(cObj.artMap, ingNameOrSlug)) {
          resolved = cObj.artMap[ingNameOrSlug];
        }
      }
    }

    // 3. Universal Default Slug Alias Map
    if (!resolved && Object.prototype.hasOwnProperty.call(DEFAULT_SLUG_ALIASES, rawSlug)) {
      resolved = DEFAULT_SLUG_ALIASES[rawSlug];
    }

    // 4. Raw slug fallback
    const slug = slugifyIngredient(resolved || rawSlug);
    return {
      rawSlug,
      slug,
      src: `./assets/ingredients/${encodeURIComponent(slug)}.png`
    };
  }

  function getLayerPriority(slug, rawSlug) {
    if (slug && Object.prototype.hasOwnProperty.call(LAYER_PRIORITY, slug)) {
      return LAYER_PRIORITY[slug];
    }
    if (rawSlug && Object.prototype.hasOwnProperty.call(LAYER_PRIORITY, rawSlug)) {
      return LAYER_PRIORITY[rawSlug];
    }
    return 3;
  }

  function resolveStackMode(dish, stepType) {
    if (stepType === 'scoop_tower') return 'scoop_tower';
    if (stepType === 'halfbuild') return 'halfbuild';
    if (dish && dish.stackMode) return dish.stackMode;
    const shape = dish && dish.svgRecipe && dish.svgRecipe.shape;
    if (shape === 'hotdog' || shape === 'taco' || shape === 'burrito') return 'cradle';
    if (shape === 'steak' || shape === 'pizza' || shape === 'flatbread') return 'flat';
    if (shape === 'bowl_side' || shape === 'bowl' || shape === 'ramen') return 'bowl';
    if (shape === 'fries_basket' || shape === 'plate') return 'plate';
    return 'tower';
  }

  /* =====================================================================
     4. DECLARATIVE LAYER_ADJUST TABLE & RESPONSIVE 30° STACK PROFILES
     ===================================================================== */
  /**
   * Future-proof per-slug micro-tuning table across all cuisines.
   * Supports generic `<slug>` keys AND mode-specific `<stackMode>:<slug>` overrides
   * (mode-specific entries merge on top of generic entries).
   * Fields (all optional):
   *   - scale:      width multiplier relative to stage layer box (1.0 = 100%)
   *   - liftPct:    responsive vertical lift as % of `.ing-stack-layer` height
   *                 (incremental for tower/cradle/bowl/plate; anchor-relative for flat)
   *   - offsetXPct: horizontal micro-shift as % of layer width (+ right / - left)
   *   - rotateDeg:  in-plane rotation in degrees (+ CW / - CCW), pivoted on grounded base
   */
  const LAYER_ADJUST = {
    // --- American `tower` (Smash Burger / Crispy Chicken Sando / BBQ Double) ---
    'tower:burger_bun_bottom': { scale: 1.00, liftPct: 0, offsetXPct: 0, rotateDeg: 0 },
    'tower:burger_patty':      { scale: 1.08, liftPct: 9.5, offsetXPct: 0, rotateDeg: 0 },
    'tower:crispy_chicken':    { scale: 1.04, liftPct: 9.5, offsetXPct: 0, rotateDeg: 0 },
    'tower:american_cheese':   { scale: 0.98, liftPct: 3.5, offsetXPct: 0, rotateDeg: 0 },
    'tower:cheddar_slice':     { scale: 0.98, liftPct: 3.5, offsetXPct: 0, rotateDeg: 0 },
    'tower:bacon_strips':      { scale: 0.92, liftPct: 3.5, offsetXPct: 0, rotateDeg: 0 },
    'tower:lettuce_leaf':      { scale: 0.96, liftPct: 4.0, offsetXPct: 0, rotateDeg: 0 },
    'tower:tomato_slice':      { scale: 0.94, liftPct: 4.0, offsetXPct: 0, rotateDeg: 0 },
    'tower:pickle_chips':      { scale: 0.92, liftPct: 4.0, offsetXPct: 0, rotateDeg: 0 },
    'tower:sliced_onions':     { scale: 0.92, liftPct: 4.0, offsetXPct: 0, rotateDeg: 0 },
    'tower:diced_onions':      { scale: 0.90, liftPct: 3.5, offsetXPct: 0, rotateDeg: 0 },
    'tower:mayo':              { scale: 0.74, liftPct: 2.5, offsetXPct: 0, rotateDeg: 0 },
    'tower:spicy_mayo':        { scale: 0.74, liftPct: 2.5, offsetXPct: 0, rotateDeg: 0 },
    'tower:bbq_sauce':         { scale: 0.74, liftPct: 2.5, offsetXPct: 0, rotateDeg: 0 },
    'tower:ketchup_burger':    { scale: 0.74, liftPct: 2.5, offsetXPct: 0, rotateDeg: 0 },
    'tower:mustard_burger':    { scale: 0.74, liftPct: 2.5, offsetXPct: 0, rotateDeg: 0 },
    'tower:sea_salt':          { scale: 0.72, liftPct: 2.0, offsetXPct: 0, rotateDeg: 0 },
    'tower:black_pepper':      { scale: 0.72, liftPct: 2.0, offsetXPct: 0, rotateDeg: 0 },
    'tower:garlic':            { scale: 0.72, liftPct: 2.0, offsetXPct: 0, rotateDeg: 0 },
    'tower:burger_bun_top':    { scale: 1.00, liftPct: 5.5, offsetXPct: 0, rotateDeg: 0 },

    // --- American `cradle` (Classic Hot Dog / Late-Night Chili Dog) ---
    'cradle:paper_tray':       { scale: 1.04, liftPct: 0, offsetXPct: 0, rotateDeg: 0 },
    'cradle:hotdog_bun':       { scale: 1.00, liftPct: 0, offsetXPct: 0, rotateDeg: 0 },
    'cradle:hotdog_frank':     { scale: 0.90, liftPct: 10.5, offsetXPct: 1, rotateDeg: -5.5 },
    'cradle:chili':            { scale: 0.84, liftPct: 2.8, offsetXPct: 0.5, rotateDeg: -5.5 },
    'cradle:cheddar_slice':    { scale: 0.82, liftPct: 2.4, offsetXPct: 0.5, rotateDeg: -3.5 },
    'cradle:american_cheese':  { scale: 0.82, liftPct: 2.4, offsetXPct: 0.5, rotateDeg: -3.5 },
    'cradle:relish_hotdog':    { scale: 0.80, liftPct: 2.5, offsetXPct: 0.5, rotateDeg: -3.5 },
    'cradle:diced_onions':     { scale: 0.76, liftPct: 2.2, offsetXPct: 0.5, rotateDeg: -3.5 },
    'cradle:sliced_onions':    { scale: 0.78, liftPct: 2.2, offsetXPct: 0.5, rotateDeg: -3.5 },
    'cradle:bacon_strips':     { scale: 0.80, liftPct: 2.4, offsetXPct: 0.5, rotateDeg: -3.5 },
    'cradle:mustard_hotdog':   { scale: 0.82, liftPct: 2.0, offsetXPct: 0, rotateDeg: 0 },
    'cradle:ketchup_hotdog':   { scale: 0.82, liftPct: 2.0, offsetXPct: 0, rotateDeg: 0 },
    'cradle:mustard_burger':   { scale: 0.82, liftPct: 2.0, offsetXPct: 0, rotateDeg: 0 },
    'cradle:ketchup_burger':   { scale: 0.82, liftPct: 2.0, offsetXPct: 0, rotateDeg: 0 },

    // --- American `flat` (Dry-Aged Ribeye / Flatbreads) ---
    'flat:ribeye_steak':       { scale: 1.00, liftPct: 0, offsetXPct: 0, rotateDeg: 0 },
    'flat:herb_butter':        { scale: 0.46, liftPct: 7.5, offsetXPct: 0, rotateDeg: 0 },
    'flat:sea_salt':           { scale: 0.76, liftPct: 5.8, offsetXPct: 0, rotateDeg: 0 },
    'flat:black_pepper':       { scale: 0.76, liftPct: 5.8, offsetXPct: 0, rotateDeg: 0 },
    'flat:garlic':             { scale: 0.76, liftPct: 5.8, offsetXPct: 0, rotateDeg: 0 },

    // --- American `bowl` (Loaded Mac & Cheese / Bowls) ---
    'bowl:mac_bowl':           { scale: 1.00, liftPct: 0, offsetXPct: 0, rotateDeg: 0 },
    'bowl:macaroni':           { scale: 0.82, liftPct: 6.7, offsetXPct: 0, rotateDeg: 0 },
    'bowl:cheddar_slice':      { scale: 0.76, liftPct: 2.5, offsetXPct: 0, rotateDeg: 0 },
    'bowl:american_cheese':    { scale: 0.76, liftPct: 2.5, offsetXPct: 0, rotateDeg: 0 },
    'bowl:bacon_strips':       { scale: 0.74, liftPct: 2.5, offsetXPct: 0, rotateDeg: 0 },
    'bowl:chili':              { scale: 0.76, liftPct: 2.5, offsetXPct: 0, rotateDeg: 0 },
    'bowl:diced_onions':       { scale: 0.72, liftPct: 2.5, offsetXPct: 0, rotateDeg: 0 },
    'bowl:black_pepper':       { scale: 0.68, liftPct: 2.0, offsetXPct: 0, rotateDeg: 0 },
    'bowl:sea_salt':           { scale: 0.68, liftPct: 2.0, offsetXPct: 0, rotateDeg: 0 },
    'bowl:garlic':             { scale: 0.68, liftPct: 2.0, offsetXPct: 0, rotateDeg: 0 },

    // --- American `plate` (Crinkle Fries / Animal-Style Cheese Fries) ---
    'plate:fry_basket':        { scale: 1.00, liftPct: 0, offsetXPct: 0, rotateDeg: 0 },
    'plate:paper_tray':        { scale: 1.00, liftPct: 0, offsetXPct: 0, rotateDeg: 0 },
    'plate:french_fries':      { scale: 0.84, liftPct: 8.3, offsetXPct: 0, rotateDeg: 0 },
    'plate:chili':             { scale: 0.76, liftPct: 2.5, offsetXPct: 0, rotateDeg: 0 },
    'plate:cheddar_slice':     { scale: 0.76, liftPct: 2.5, offsetXPct: 0, rotateDeg: 0 },
    'plate:american_cheese':   { scale: 0.76, liftPct: 2.5, offsetXPct: 0, rotateDeg: 0 },
    'plate:bacon_strips':      { scale: 0.74, liftPct: 2.5, offsetXPct: 0, rotateDeg: 0 },
    'plate:diced_onions':      { scale: 0.74, liftPct: 2.5, offsetXPct: 0, rotateDeg: 0 },
    'plate:sliced_onions':     { scale: 0.74, liftPct: 2.5, offsetXPct: 0, rotateDeg: 0 },
    'plate:ketchup_burger':    { scale: 0.70, liftPct: 2.5, offsetXPct: 0, rotateDeg: 0 },
    'plate:mustard_burger':    { scale: 0.70, liftPct: 2.5, offsetXPct: 0, rotateDeg: 0 },
    'plate:spicy_mayo':        { scale: 0.70, liftPct: 2.5, offsetXPct: 0, rotateDeg: 0 },
    'plate:mayo':              { scale: 0.70, liftPct: 2.5, offsetXPct: 0, rotateDeg: 0 },
    'plate:bbq_sauce':         { scale: 0.70, liftPct: 2.5, offsetXPct: 0, rotateDeg: 0 },
    'plate:sea_salt':          { scale: 0.70, liftPct: 2.5, offsetXPct: 0, rotateDeg: 0 },
    'plate:black_pepper':      { scale: 0.68, liftPct: 2.0, offsetXPct: 0, rotateDeg: 0 },
    'plate:garlic':            { scale: 0.68, liftPct: 2.0, offsetXPct: 0, rotateDeg: 0 }
  };

  /**
   * Resolves merged micro-adjustments for a slug in a given stackMode,
   * checking generic `LAYER_ADJUST[slug]`, mode-scoped `LAYER_ADJUST[mode:slug]`,
   * and optional per-dish `dish.layerAdjust[slug]` overrides.
   */
  function getLayerAdjust(slug, stackMode, dish) {
    const modeKey = stackMode && slug ? `${stackMode}:${slug}` : '';
    const baseAdj = (slug && Object.prototype.hasOwnProperty.call(LAYER_ADJUST, slug)) ? LAYER_ADJUST[slug] : null;
    const modeAdj = (modeKey && Object.prototype.hasOwnProperty.call(LAYER_ADJUST, modeKey)) ? LAYER_ADJUST[modeKey] : null;
    const dishAdj = (dish && dish.layerAdjust && slug && Object.prototype.hasOwnProperty.call(dish.layerAdjust, slug))
      ? dish.layerAdjust[slug]
      : null;
    if (!baseAdj && !modeAdj && !dishAdj) return null;
    return Object.assign({}, baseAdj || {}, modeAdj || {}, dishAdj || {});
  }

  function getDefaultTowerLiftPct(prio) {
    if (prio <= 0) return 0;
    if (prio <= 1) return 9.5;
    if (prio <= 2.5) return 3.5;
    if (prio <= 3) return 4.0;
    if (prio <= 4) return 2.5;
    if (prio >= 99) return 5.5;
    return 2.0;
  }

  function getDefaultTowerScale(prio) {
    if (prio <= 0) return 1.00;
    if (prio <= 1) return 1.04;
    if (prio <= 2) return 0.98;
    if (prio <= 2.5) return 0.92;
    if (prio <= 3) return 0.93;
    if (prio <= 4) return 0.74;
    if (prio >= 99) return 1.00;
    return 0.72;
  }

  /**
   * Normalizes and sorts user-stacked ingredients (preserving strict tap order
   * for `scoop_tower`), injects automatic `vesselBase` / `vesselFill` layers
   * when declared on the dish, and appends `topCap` when `includeTopCap` is true.
   */
  function buildLayerEntries(builtIngredients, dish, opts = {}) {
    const stepType = opts.stepType || '';
    const stackMode = resolveStackMode(dish, stepType);
    const isScoop = stackMode === 'scoop_tower';
    const includeVessel = opts.includeVessel !== false;
    const includeTopCap = !!opts.includeTopCap;

    const list = Array.isArray(builtIngredients) ? builtIngredients : [];
    const userEntries = list.map((entry, tapIdx) => {
      const ingName = typeof entry === 'string' ? entry : (entry && entry.name) || '';
      const half = typeof entry === 'object' && entry ? (entry.half || 'whole') : 'whole';
      const asset = resolveIngredientAsset(ingName, dish);
      return {
        ingName,
        half,
        rawSlug: asset.rawSlug,
        ingId: asset.slug,
        src: asset.src,
        tapIdx,
        prio: getLayerPriority(asset.slug, asset.rawSlug),
        role: 'ingredient'
      };
    });

    if (!isScoop) {
      userEntries.sort((a, b) => (a.prio - b.prio) || (a.tapIdx - b.tapIdx));
    }

    const combined = [];

    // Automatic declarative vesselBase (z-index: 1, grounded bottom layer)
    if (includeVessel && dish && dish.vesselBase) {
      const vAsset = resolveIngredientAsset(dish.vesselBase, dish);
      const alreadyHasVessel = userEntries.some((e) => e.ingId === vAsset.slug);
      if (vAsset.slug && !alreadyHasVessel) {
        combined.push({
          ingName: dish.vesselBase,
          half: 'whole',
          rawSlug: vAsset.rawSlug,
          ingId: vAsset.slug,
          src: vAsset.src,
          tapIdx: -2,
          prio: -1,
          role: 'vesselBase'
        });
      }
    }

    // Automatic vesselFill (e.g. french_fries inside fry_basket / paper_tray)
    if (includeVessel && dish && dish.vesselFill) {
      const fAsset = resolveIngredientAsset(dish.vesselFill, dish);
      const alreadyHasFill = userEntries.some((e) => e.ingId === fAsset.slug);
      if (fAsset.slug && !alreadyHasFill) {
        combined.push({
          ingName: dish.vesselFill,
          half: 'whole',
          rawSlug: fAsset.rawSlug,
          ingId: fAsset.slug,
          src: fAsset.src,
          tapIdx: -1,
          prio: 0,
          role: 'vesselFill'
        });
      }
    }

    for (let i = 0; i < userEntries.length; i++) {
      combined.push(userEntries[i]);
    }

    // Automatic declarative topCap (e.g. burger_bun_top when build completes / serves)
    if (includeTopCap && dish && dish.topCap && userEntries.length > 0) {
      const cAsset = resolveIngredientAsset(dish.topCap, dish);
      const alreadyHasCap = combined.some((e) => e.ingId === cAsset.slug);
      if (cAsset.slug && !alreadyHasCap) {
        combined.push({
          ingName: dish.topCap,
          half: 'whole',
          rawSlug: cAsset.rawSlug,
          ingId: cAsset.slug,
          src: cAsset.src,
          tapIdx: 999,
          prio: 99,
          role: 'topCap'
        });
      }
    }

    return computeLayerLayout(combined, dish, stackMode);
  }

  /**
   * Computes responsive bottomPct (% of stage layer height), scale, offsetXPct,
   * rotateDeg, and zIndex for every layer using LAYER_ADJUST and unified 30°
   * stackMode geometry. Also includes `bottomPx` (~240px reference) and `widthPct`
   * for backward compatibility with prep preview renderers.
   */
  function computeLayerLayout(entries, dish, stackMode) {
    const hasVessel = entries.some((e) => e.role === 'vesselBase');
    let curPct = 0;
    let flatScatterCount = 0;
    let prevPrio = -99;

    return entries.map((entry, idx) => {
      const slug = entry.ingId;
      const adj = getLayerAdjust(slug, stackMode, dish);
      let bottomPct = 0;
      let scale = 1.0;
      let offsetXPct = (adj && typeof adj.offsetXPct === 'number') ? adj.offsetXPct : 0;
      let rotateDeg = (adj && typeof adj.rotateDeg === 'number') ? adj.rotateDeg : 0;
      let zIndex = entry.role === 'vesselBase' ? 1 : (10 + idx);

      if (stackMode === 'scoop_tower') {
        bottomPct = idx * 12.5;
        scale = (adj && typeof adj.scale === 'number') ? adj.scale : 0.90;
      } else if (stackMode === 'halfbuild') {
        bottomPct = idx * 5.8;
        scale = (adj && typeof adj.scale === 'number') ? adj.scale : (entry.half === 'whole' ? 0.96 : 0.76);
      } else if (stackMode === 'cradle') {
        if (entry.role === 'vesselBase') {
          curPct = 0;
          bottomPct = 0;
          scale = (adj && typeof adj.scale === 'number') ? adj.scale : 1.04;
        } else if (idx === 0) {
          curPct = 0;
          bottomPct = 0;
          scale = (adj && typeof adj.scale === 'number') ? adj.scale : 1.00;
        } else if (slug === 'hotdog_bun') {
          curPct = hasVessel ? 4.0 : 0;
          bottomPct = curPct;
          scale = hasVessel ? 0.96 : ((adj && typeof adj.scale === 'number') ? adj.scale : 1.00);
        } else {
          const defaultLift = entry.prio <= 1 ? 10.5 : 2.4;
          const lift = (adj && typeof adj.liftPct === 'number') ? adj.liftPct : defaultLift;
          curPct += lift;
          bottomPct = curPct;
          scale = (adj && typeof adj.scale === 'number') ? adj.scale : (entry.prio <= 1 ? 0.90 : 0.80);
        }
      } else if (stackMode === 'flat') {
        const vesselLift = hasVessel ? 3.3 : 0;
        if (entry.role === 'vesselBase') {
          bottomPct = 0;
          scale = (adj && typeof adj.scale === 'number') ? adj.scale : 1.02;
        } else if (slug === 'ribeye_steak' || entry.prio <= 1) {
          bottomPct = vesselLift;
          scale = hasVessel ? 0.94 : ((adj && typeof adj.scale === 'number') ? adj.scale : 1.00);
        } else if (slug === 'herb_butter') {
          bottomPct = vesselLift + ((adj && typeof adj.liftPct === 'number') ? adj.liftPct : 7.5);
          scale = (adj && typeof adj.scale === 'number') ? adj.scale : 0.46;
          zIndex = 24;
        } else if (slug === 'sea_salt' || slug === 'black_pepper' || slug === 'garlic' || entry.prio >= 5) {
          const baseScatter = (adj && typeof adj.liftPct === 'number') ? adj.liftPct : 5.8;
          bottomPct = vesselLift + baseScatter + (flatScatterCount * 0.8);
          scale = (adj && typeof adj.scale === 'number') ? adj.scale : 0.76;
          flatScatterCount++;
        } else {
          curPct = Math.max(curPct, vesselLift + 5.0) + ((adj && typeof adj.liftPct === 'number') ? adj.liftPct : 1.8);
          bottomPct = curPct;
          scale = (adj && typeof adj.scale === 'number') ? adj.scale : 0.78;
        }
      } else if (stackMode === 'bowl') {
        if (entry.role === 'vesselBase') {
          curPct = 0;
          bottomPct = 0;
          scale = (adj && typeof adj.scale === 'number') ? adj.scale : 1.00;
        } else if (idx === 0) {
          curPct = 0;
          bottomPct = 0;
          scale = (adj && typeof adj.scale === 'number') ? adj.scale : 0.96;
        } else {
          const defaultLift = entry.prio <= 0 ? 6.7 : 2.5;
          const lift = (adj && typeof adj.liftPct === 'number') ? adj.liftPct : defaultLift;
          curPct += lift;
          bottomPct = curPct;
          scale = (adj && typeof adj.scale === 'number') ? adj.scale : (entry.prio <= 0 ? 0.82 : 0.72);
        }
      } else if (stackMode === 'plate') {
        if (entry.role === 'vesselBase') {
          curPct = 0;
          bottomPct = 0;
          scale = (adj && typeof adj.scale === 'number') ? adj.scale : 1.00;
        } else if (idx === 0) {
          curPct = 0;
          bottomPct = 0;
          scale = (adj && typeof adj.scale === 'number') ? adj.scale : 0.96;
        } else {
          const defaultLift = entry.prio <= 0 ? 8.3 : 2.5;
          const lift = (adj && typeof adj.liftPct === 'number') ? adj.liftPct : defaultLift;
          curPct += lift;
          bottomPct = curPct;
          scale = (adj && typeof adj.scale === 'number') ? adj.scale : (entry.prio <= 0 ? 0.84 : 0.72);
        }
      } else {
        // Default: 'tower' (Burgers & Crispy Chicken Sandos)
        if (entry.role === 'vesselBase') {
          curPct = 0;
          bottomPct = 0;
          scale = (adj && typeof adj.scale === 'number') ? adj.scale : 1.04;
        } else if (idx === 0) {
          curPct = 0;
          bottomPct = 0;
          scale = (adj && typeof adj.scale === 'number') ? adj.scale : getDefaultTowerScale(entry.prio);
        } else {
          let lift = (adj && typeof adj.liftPct === 'number') ? adj.liftPct : getDefaultTowerLiftPct(entry.prio);
          // Double-stacking a second patty directly atop another patty uses a compact patty-on-patty lift
          if (entry.prio === 1 && prevPrio === 1) {
            lift = Math.min(lift, 4.5);
          }
          curPct += lift;
          bottomPct = curPct;
          scale = (adj && typeof adj.scale === 'number') ? adj.scale : getDefaultTowerScale(entry.prio);
        }
        if (entry.role === 'topCap') {
          zIndex = 30;
        }
      }

      prevPrio = entry.prio;
      const roundedPct = Math.round(bottomPct * 100) / 100;
      return Object.assign({}, entry, {
        sortedIdx: idx,
        bottomPct: roundedPct,
        bottomPx: Math.round(roundedPct * 2.4),
        scale,
        widthPct: Math.round(scale * 1000) / 10,
        offsetXPct,
        rotateDeg,
        zIndex,
        stackMode
      });
    });
  }

  /* =====================================================================
     5. HTML RENDERERS (Build Stack, Prep Preview, Serve Hero/Cap Reveal)
     ===================================================================== */
  function renderStackItemHtml(entry, opts = {}) {
    const isScoop = !!opts.isScoop;
    const isHalf = !!opts.isHalf;
    const isNewest = !!opts.isNewest;
    const isTopSloppy = !!opts.isTopSloppy;
    const isVessel = entry.role === 'vesselBase';
    const isFill = entry.role === 'vesselFill';
    const isTopCap = entry.role === 'topCap';
    const renderFallbackSvg = typeof opts.renderFallbackSvg === 'function'
      ? opts.renderFallbackSvg
      : () => '';

    const itemCls = [
      'ing-stack-item',
      `mode-${entry.stackMode || 'tower'}`,
      isScoop ? 'is-scoop' : '',
      isHalf ? `is-half half-${entry.half}` : '',
      isVessel ? 'is-vessel-base' : '',
      isFill ? 'is-vessel-fill' : '',
      isTopCap ? 'is-top-cap cap-drop-settle' : '',
      (!isVessel && !isFill && !isTopCap && isNewest) ? 'drop-bounce' : '',
      (!isVessel && isTopSloppy) ? ((entry.sortedIdx % 2 === 1) ? 'sloppy-tilt-alt' : 'sloppy-tilt') : ''
    ].filter(Boolean).join(' ');

    const fallbackSvg = (isVessel || isFill || isTopCap)
      ? ''
      : renderFallbackSvg(entry.ingName, { isScoop, half: isHalf ? entry.half : 'whole' });

    const imgKnownMissing = ING_PNG_STATUS[entry.ingId] === 'missing';
    const imgKnownOk = ING_PNG_STATUS[entry.ingId] === 'ok';
    const safeSlugJs = entry.ingId.replace(/'/g, "\\'");

    const imgHtml = imgKnownMissing
      ? ''
      : `<img class="ing-png${imgKnownOk ? ' loaded' : ''}" src="${entry.src}" alt="${escapeHtml(entry.ingName)}" ` +
        `onload="window.OUB_STACKER&&window.OUB_STACKER.handleImgLoad(this,'${safeSlugJs}')" ` +
        `onerror="window.OUB_STACKER&&window.OUB_STACKER.handleImgError(this,'${safeSlugJs}')">`;

    const bottomVal = Number.isFinite(entry.bottomPct) ? `${entry.bottomPct.toFixed(2)}%` : `${entry.bottomPx || 0}px`;
    const scaleVal = Number.isFinite(entry.scale) ? entry.scale : ((entry.widthPct || 100) / 100);
    const offsetXVal = Number.isFinite(entry.offsetXPct) ? entry.offsetXPct : 0;
    const rotVal = Number.isFinite(entry.rotateDeg) ? entry.rotateDeg : 0;

    const styleParts = [
      `--layer-idx:${entry.sortedIdx}`,
      `--layer-bottom:${bottomVal}`,
      `--layer-scale:${scaleVal.toFixed(3)}`,
      `--layer-x:${offsetXVal.toFixed(2)}%`,
      `--layer-rot:${rotVal.toFixed(2)}deg`,
      `z-index:${entry.zIndex}`
    ].join(';');

    const tapAttr = entry.role === 'ingredient'
      ? ` data-tap-idx="${entry.tapIdx}"`
      : ` data-auto-role="${entry.role}"`;

    return `<div class="${itemCls}" style="${styleParts}"${tapAttr} data-ing-slug="${escapeHtml(entry.ingId)}">` +
      imgHtml +
      (fallbackSvg ? `<span class="ing-svg-fallback${imgKnownMissing ? ' show' : ''}">${fallbackSvg}</span>` : '') +
      `</div>`;
  }

  function renderIngredientStackOverlay(builtIngredients, dish, opts = {}) {
    const stepType = opts.stepType || '';
    const stackMode = resolveStackMode(dish, stepType);
    const isScoop = stackMode === 'scoop_tower';
    const isHalf = stackMode === 'halfbuild';
    const hasFlaw = !!opts.flaw;
    const includeTopCap = !!opts.includeTopCap;

    const layout = buildLayerEntries(builtIngredients, dish, {
      stepType,
      includeVessel: true,
      includeTopCap
    });
    const userCount = Array.isArray(builtIngredients) ? builtIngredients.length : 0;

    if (layout.length === 0) {
      return `<div class="ing-stack-layer stack-mode-${stackMode} ${isScoop ? 'stack-scoop' : ''} ${isHalf ? 'stack-half' : ''} is-empty"></div>`;
    }

    const shadowHtml = `<div class="stack-contact-shadow ${isScoop ? 'shadow-scoop' : ''} shadow-mode-${stackMode}" aria-hidden="true"></div>`;
    const itemsHtml = layout.map((entry) => renderStackItemHtml(entry, {
      isScoop,
      isHalf,
      isNewest: entry.role === 'ingredient' && entry.tapIdx === userCount - 1,
      isTopSloppy: hasFlaw && entry.sortedIdx >= Math.max(0, layout.length - 2),
      renderFallbackSvg: opts.renderFallbackSvg
    })).join('');

    return `<div class="ing-stack-layer stack-mode-${stackMode} ${isScoop ? 'stack-scoop' : ''} ${isHalf ? 'stack-half' : ''}">${shadowHtml}${itemsHtml}</div>`;
  }

  /**
   * Computes foundational PNG layers for non-build prep & cook steps
   * (smash, sear, grill, butter baste, pour cheddar, crisp fries, etc.).
   */
  function getDishCorePreviewLayers(dish) {
    if (!dish) return [];
    const seeds = [];
    const list = Array.isArray(dish.baseIngredients) ? dish.baseIngredients : [];

    let baseLayer = null;
    let coreLayer = null;
    let accentLayer = null;

    for (let i = 0; i < list.length; i++) {
      const name = list[i];
      const asset = resolveIngredientAsset(name, dish);
      const prio = getLayerPriority(asset.slug, asset.rawSlug);
      if (prio === 0 && !baseLayer) {
        baseLayer = name;
      } else if (prio === 1 && !coreLayer) {
        coreLayer = name;
      } else if (prio === 2 && !accentLayer) {
        accentLayer = name;
      }
    }

    if (baseLayer) seeds.push(baseLayer);
    if (coreLayer) seeds.push(coreLayer);
    // For bowl sides like Mac & Cheese (Pasta + Cheese), show cheddar on pasta during Pour/Stir
    if (!coreLayer && baseLayer && accentLayer && dish.vesselBase) {
      seeds.push(accentLayer);
    }

    // If a dish has neither core ingredients nor vesselFill (e.g., Onion Rings with only BBQ Sauce),
    // fall back to the inline SVG preview instead of showing an empty basket.
    if (seeds.length === 0 && !dish.vesselFill) {
      return [];
    }

    const layout = buildLayerEntries(seeds, dish, {
      stepType: 'prep',
      includeVessel: true,
      includeTopCap: false
    });

    if (layout.some((l) => ING_PNG_STATUS[l.ingId] === 'missing')) {
      return [];
    }
    return layout;
  }

  /**
   * Incremental DOM patcher during `build` / `halfbuild` / `scoop_tower` so
   * existing layers animate smoothly without flashing or re-fetching PNGs.
   */
  function patchLiveStackLayer(existingStage, dish, builtIngredients, opts = {}) {
    const stepType = opts.stepType || '';
    const stackMode = resolveStackMode(dish, stepType);
    const isScoop = stackMode === 'scoop_tower';
    const isHalf = stackMode === 'halfbuild';
    const hasFlaw = !!opts.flaw;
    const includeTopCap = !!opts.includeTopCap;

    const stackLayer = existingStage ? existingStage.querySelector('.ing-stack-layer') : null;
    if (!stackLayer) return false;

    const list = Array.isArray(builtIngredients) ? builtIngredients : [];
    const existingUserNodes = stackLayer.querySelectorAll('.ing-stack-item[data-tap-idx]');
    if (list.length < existingUserNodes.length) return false;

    existingStage.classList.toggle('is-sloppy', hasFlaw);
    const layout = buildLayerEntries(list, dish, {
      stepType,
      includeVessel: true,
      includeTopCap
    });

    if (layout.length > 0) {
      stackLayer.classList.remove('is-empty');
      if (!stackLayer.querySelector('.stack-contact-shadow')) {
        stackLayer.insertAdjacentHTML(
          'afterbegin',
          `<div class="stack-contact-shadow ${isScoop ? 'shadow-scoop' : ''} shadow-mode-${stackMode}" aria-hidden="true"></div>`
        );
      }
    }

    const byTapIdx = new Map();
    existingUserNodes.forEach((node) => {
      byTapIdx.set(Number(node.getAttribute('data-tap-idx')), node);
    });
    const byAutoRole = new Map();
    stackLayer.querySelectorAll('.ing-stack-item[data-auto-role]').forEach((node) => {
      byAutoRole.set(node.getAttribute('data-auto-role'), node);
    });

    layout.forEach((entry) => {
      const isTopSloppy = !!(hasFlaw && entry.role !== 'vesselBase' && entry.sortedIdx >= Math.max(0, layout.length - 2));
      const existingNode = entry.role === 'ingredient'
        ? byTapIdx.get(entry.tapIdx)
        : byAutoRole.get(entry.role);

      if (existingNode) {
        if (entry.role === 'ingredient') existingNode.classList.remove('drop-bounce');
        const bottomVal = Number.isFinite(entry.bottomPct) ? `${entry.bottomPct.toFixed(2)}%` : `${entry.bottomPx || 0}px`;
        const scaleVal = Number.isFinite(entry.scale) ? entry.scale : ((entry.widthPct || 100) / 100);
        const offsetXVal = Number.isFinite(entry.offsetXPct) ? entry.offsetXPct : 0;
        const rotVal = Number.isFinite(entry.rotateDeg) ? entry.rotateDeg : 0;
        existingNode.style.setProperty('--layer-idx', String(entry.sortedIdx));
        existingNode.style.setProperty('--layer-bottom', bottomVal);
        existingNode.style.setProperty('--layer-scale', scaleVal.toFixed(3));
        existingNode.style.setProperty('--layer-x', `${offsetXVal.toFixed(2)}%`);
        existingNode.style.setProperty('--layer-rot', `${rotVal.toFixed(2)}deg`);
        existingNode.style.zIndex = String(entry.zIndex);
        existingNode.classList.toggle('sloppy-tilt', isTopSloppy && entry.sortedIdx % 2 === 0);
        existingNode.classList.toggle('sloppy-tilt-alt', isTopSloppy && entry.sortedIdx % 2 === 1);
      } else {
        const tmp = document.createElement('div');
        tmp.innerHTML = renderStackItemHtml(entry, {
          isScoop,
          isHalf,
          isNewest: entry.role === 'ingredient',
          isTopSloppy,
          renderFallbackSvg: opts.renderFallbackSvg
        });
        const newNode = tmp.firstElementChild;
        if (newNode) stackLayer.appendChild(newNode);
      }
    });

    return true;
  }

  /**
   * Universal 20-cuisine transparent `.png` Hero Dish resolver.
   * Accepts a dish object (`dish.img` / `dish.art`, normalizing any legacy `.jpg`
   * to `.png`) or a dish ID string, auto-deriving `./assets/dishes/<dishId>.png`.
   */
  function resolveHeroDishAsset(dishOrId) {
    const dish = (dishOrId && typeof dishOrId === 'object') ? dishOrId : null;
    const id = dish ? String(dish.id || '') : String(dishOrId || '');
    const rawRef = dish ? (dish.img || dish.art || '') : '';
    if (rawRef) {
      const normalized = String(rawRef).trim().replace(/\.jpe?g(\?.*)?$/i, '.png$1');
      if (normalized.startsWith('./') || normalized.startsWith('/') || normalized.startsWith('http')) {
        return { dishId: id, src: normalized };
      }
      const slug = normalized.replace(/\.png$/i, '');
      return { dishId: id, src: `./assets/dishes/${encodeURIComponent(slug)}.png` };
    }
    return {
      dishId: id,
      src: id ? `./assets/dishes/${encodeURIComponent(id)}.png` : ''
    };
  }

  /**
   * Serve Reveal Renderer for `DING! SERVE` / `Table X!`:
   * - Clean finish (Perfect/Good, NOT Serve It Sloppy): cross-fades smoothly to the
   *   single grounded transparent Hero Dish `.png` resting flush on the counter shadow
   *   (`object-fit: contain`, transparent background, alpha-grounded, no boxy frame).
   * - Serve It Sloppy (`item.flaw` or `item.quality === 'sloppy'`): keeps the messy
   *   tilted stacked dish (or sloppy SVG card) instead of swapping to a pristine Hero PNG.
   * - Fallback: if a cuisine's hero `.png` hasn't been uploaded yet, displays the capped
   *   30° ingredient stack (with `vesselBase` + `topCap` drop settle) or finished SVG.
   */
  function renderServeRevealItem(item, opts = {}) {
    const dish = item && item.dish;
    if (!dish) return '';
    const size = opts.size || 124;
    const tier = opts.tier || 1;
    const isSingle = !!opts.isSingle;
    const isSloppy = !!(item.flaw || item.quality === 'sloppy');
    const renderFinishedFallback = typeof opts.renderFinishedVisual === 'function'
      ? opts.renderFinishedVisual
      : () => '';

    const stackedList = Array.isArray(item.builtStack) && item.builtStack.length > 0
      ? item.builtStack
      : (Array.isArray(dish.baseIngredients) ? dish.baseIngredients : []);

    const stepType = Array.isArray(item.scoopOrder) && item.scoopOrder.length > 0 ? 'scoop_tower' : 'build';
    const stackLayout = (
      dish.type !== 'drink' &&
      (stackedList.length > 0 || dish.vesselFill) &&
      (dish.stackMode || dish.vesselBase || dish.topCap || (Array.isArray(item.builtStack) && item.builtStack.length > 0))
    )
      ? buildLayerEntries(stackedList, dish, { stepType, includeVessel: true, includeTopCap: true })
      : [];

    const hasValidStack = stackLayout.length > 0 && !stackLayout.some((e) => ING_PNG_STATUS[e.ingId] === 'missing');
    const fallbackCardHtml = renderFinishedFallback(dish.id, { mode: 'finished', size, tier, flaw: item.flaw, reveal: true });

    // Serve It Sloppy: preserve the messy stacked dish (or sloppy SVG card), never swap to pristine Hero PNG
    if (isSloppy) {
      if (!hasValidStack) {
        return fallbackCardHtml;
      }
      const sloppyStackHtml = renderIngredientStackOverlay(stackedList, dish, {
        stepType,
        flaw: item.flaw || 'sloppy',
        includeTopCap: true,
        renderFallbackSvg: opts.renderFallbackSvg
      });
      const wrapCls = ['serve-stack-reveal', isSingle ? 'is-single-serve' : 'is-multi-serve', 'is-sloppy'].join(' ');
      const styleAttr = isSingle ? '' : ` style="width:${size}px;height:${size}px;"`;
      return `<div class="${wrapCls}" data-dish-id="${escapeHtml(dish.id)}"${styleAttr}>` +
        `<div class="serve-stack-wrap">${sloppyStackHtml}</div>` +
        `<div class="serve-svg-fallback" style="display:none">${fallbackCardHtml}</div>` +
        `</div>`;
    }

    // Clean finish (Perfect / Good): attempt unboxed grounded transparent Hero Dish `.png`
    const heroAsset = resolveHeroDishAsset(dish);
    const heroKnownMissing = !heroAsset.src || HERO_IMG_STATUS[dish.id] === 'missing';
    const heroKnownOk = !heroKnownMissing && HERO_IMG_STATUS[dish.id] === 'ok';

    // If hero PNG is known missing and there is no live stack, render finished SVG card directly
    if (heroKnownMissing && !hasValidStack) {
      return fallbackCardHtml;
    }

    const stackHtml = hasValidStack
      ? renderIngredientStackOverlay(stackedList, dish, {
          stepType,
          flaw: null,
          includeTopCap: true,
          renderFallbackSvg: opts.renderFallbackSvg
        })
      : '';

    const safeDishJs = dish.id.replace(/'/g, "\\'");
    const shadowMode = resolveStackMode(dish, stepType);
    const isScoop = shadowMode === 'scoop_tower';
    const heroGroundedHtml = heroKnownMissing
      ? ''
      : `<div class="serve-hero-grounded">` +
          `<div class="stack-contact-shadow ${isScoop ? 'shadow-scoop' : ''} shadow-mode-${shadowMode}" aria-hidden="true"></div>` +
          `<img class="serve-hero-png${heroKnownOk ? ' loaded' : ''}" src="${heroAsset.src}" alt="${escapeHtml(dish.name)}" ` +
          `onload="window.OUB_STACKER&&window.OUB_STACKER.handleHeroReady(this,'${safeDishJs}')" ` +
          `onerror="window.OUB_STACKER&&window.OUB_STACKER.handleHeroError(this,'${safeDishJs}')">` +
        `</div>`;

    const wrapCls = [
      'serve-stack-reveal',
      isSingle ? 'is-single-serve' : 'is-multi-serve',
      heroKnownOk ? 'is-hero-active' : '',
      !hasValidStack ? 'is-hero-only' : ''
    ].filter(Boolean).join(' ');

    const styleAttr = isSingle ? '' : ` style="width:${size}px;height:${size}px;"`;
    return `<div class="${wrapCls}" data-dish-id="${escapeHtml(dish.id)}"${styleAttr}>` +
      (hasValidStack ? `<div class="serve-stack-wrap">${stackHtml}</div>` : '') +
      heroGroundedHtml +
      `<div class="serve-svg-fallback" style="display:${(!hasValidStack && heroKnownMissing) ? 'flex' : 'none'}">${fallbackCardHtml}</div>` +
      `</div>`;
  }

  function handleHeroReady(img, dishId) {
    if (!img) return;
    HERO_IMG_STATUS[dishId] = 'ok';
    applyAlphaGrounding(img);
    img.classList.add('loaded');
    const root = img.closest('.serve-stack-reveal');
    if (!root) return;
    root.classList.add('is-hero-active');
    const svgFallback = root.querySelector('.serve-svg-fallback');
    if (svgFallback) svgFallback.style.display = 'none';
  }

  function handleHeroError(img, dishId) {
    if (!img) return;
    HERO_IMG_STATUS[dishId] = 'missing';
    const root = img.closest('.serve-stack-reveal');
    const heroBox = img.closest('.serve-hero-grounded');
    if (heroBox) heroBox.remove();
    if (!root) return;
    root.classList.remove('is-hero-active');
    const hasStack = !!root.querySelector('.serve-stack-wrap');
    if (!hasStack || root.dataset.svgFallback === '1') {
      const svgFallback = root.querySelector('.serve-svg-fallback');
      if (svgFallback) svgFallback.style.display = 'flex';
    }
  }

  /**
   * Binds stack & hero images inside a serve-reveal container so cached images
   * alpha-ground immediately and any missing PNG gracefully falls back.
   */
  function bindServeStackImages(containerEl) {
    if (!containerEl) return;
    containerEl.querySelectorAll('.serve-stack-reveal').forEach((root) => {
      const dishId = root.getAttribute('data-dish-id') || '';
      const heroImg = root.querySelector('img.serve-hero-png');
      if (heroImg && heroImg.complete) {
        if (heroImg.naturalWidth > 0) {
          handleHeroReady(heroImg, dishId);
        } else {
          handleHeroError(heroImg, dishId);
        }
      }

      const swapToSvgFallback = () => {
        if (root.dataset.svgFallback === '1') return;
        if (root.classList.contains('is-hero-active')) return;
        root.dataset.svgFallback = '1';
        const stackWrap = root.querySelector('.serve-stack-wrap');
        const svgFallback = root.querySelector('.serve-svg-fallback');
        if (stackWrap) stackWrap.style.display = 'none';
        if (svgFallback && !root.querySelector('.serve-hero-grounded')) {
          svgFallback.style.display = 'flex';
        }
      };
      root.querySelectorAll('.serve-stack-wrap img.ing-png').forEach((img) => {
        const slug = img.closest('.ing-stack-item')?.getAttribute('data-ing-slug') || '';
        if (img.complete) {
          if (img.naturalWidth > 0) {
            handleImgLoad(img, slug);
          } else {
            if (slug) ING_PNG_STATUS[slug] = 'missing';
            swapToSvgFallback();
          }
          return;
        }
        img.addEventListener('error', () => {
          if (slug) ING_PNG_STATUS[slug] = 'missing';
          swapToSvgFallback();
        }, { once: true });
      });
    });
  }

  window.OUB_STACKER = {
    DEFAULT_SLUG_ALIASES,
    LAYER_PRIORITY,
    LAYER_ADJUST,
    ING_PNG_STATUS,
    HERO_IMG_STATUS,
    slugifyIngredient,
    resolveIngredientAsset,
    resolveHeroDishAsset,
    getLayerPriority,
    getLayerAdjust,
    resolveStackMode,
    buildLayerEntries,
    computeLayerLayout,
    renderStackItemHtml,
    renderIngredientStackOverlay,
    getDishCorePreviewLayers,
    patchLiveStackLayer,
    renderServeRevealItem,
    bindServeStackImages,
    applyAlphaGrounding,
    handleImgLoad,
    handleImgError,
    handleHeroReady,
    handleHeroError
  };
})();

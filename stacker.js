/* Order Up — Unified 30° Grounded PNG Ingredient Stacker (v2.2.2) */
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
     4. TUNED 30° STACK PROFILES (tower, cradle, flat, bowl, plate, scoop_tower)
     ===================================================================== */
  const TOWER_WIDTHS = {
    burger_bun_bottom: 100,
    burger_patty: 96,
    crispy_chicken: 96,
    american_cheese: 92,
    cheddar_slice: 92,
    lettuce_leaf: 94,
    bacon_strips: 92,
    tomato_slice: 90,
    pickle_chips: 88,
    sliced_onions: 88,
    diced_onions: 86,
    mustard_burger: 74,
    ketchup_burger: 74,
    mayo: 74,
    spicy_mayo: 74,
    bbq_sauce: 74,
    sea_salt: 72,
    black_pepper: 72,
    garlic: 72,
    burger_bun_top: 98
  };

  const CRADLE_SPECS = {
    paper_tray: { lift: 0, width: 104 },
    hotdog_bun: { lift: 10, width: 100 },
    hotdog_frank: { lift: 16, width: 92 },
    chili: { lift: 7, width: 86 },
    cheddar_slice: { lift: 6, width: 84 },
    american_cheese: { lift: 6, width: 84 },
    relish_hotdog: { lift: 6, width: 84 },
    diced_onions: { lift: 6, width: 84 },
    sliced_onions: { lift: 6, width: 84 },
    bacon_strips: { lift: 6, width: 84 },
    mustard_hotdog: { lift: 5, width: 82 },
    ketchup_hotdog: { lift: 5, width: 82 },
    mustard_burger: { lift: 5, width: 82 },
    ketchup_burger: { lift: 5, width: 82 }
  };

  const BOWL_SPECS = {
    mac_bowl: { lift: 0, width: 100 },
    macaroni: { lift: 16, width: 82 },
    cheddar_slice: { lift: 6, width: 76 },
    american_cheese: { lift: 6, width: 76 },
    bacon_strips: { lift: 6, width: 74 },
    chili: { lift: 6, width: 76 },
    diced_onions: { lift: 6, width: 72 },
    black_pepper: { lift: 5, width: 68 },
    sea_salt: { lift: 5, width: 68 },
    garlic: { lift: 5, width: 68 }
  };

  const PLATE_SPECS = {
    fry_basket: { lift: 0, width: 100 },
    paper_tray: { lift: 0, width: 100 },
    french_fries: { lift: 20, width: 84 },
    chili: { lift: 6, width: 76 },
    cheddar_slice: { lift: 6, width: 76 },
    american_cheese: { lift: 6, width: 76 },
    bacon_strips: { lift: 6, width: 74 },
    diced_onions: { lift: 6, width: 74 },
    sliced_onions: { lift: 6, width: 74 },
    ketchup_burger: { lift: 6, width: 70 },
    mustard_burger: { lift: 6, width: 70 },
    spicy_mayo: { lift: 6, width: 70 },
    mayo: { lift: 6, width: 70 },
    bbq_sauce: { lift: 6, width: 70 },
    sea_salt: { lift: 6, width: 70 },
    black_pepper: { lift: 5, width: 68 },
    garlic: { lift: 5, width: 68 }
  };

  function getTowerLift(slug, prio) {
    if (slug === 'burger_bun_bottom') return 0;
    if (slug === 'burger_bun_top') return 12;
    if (slug === 'burger_patty' || slug === 'crispy_chicken') return 12;
    if (slug === 'american_cheese' || slug === 'cheddar_slice') return 7;
    if (slug === 'mustard_burger' || slug === 'ketchup_burger' || slug === 'mayo' || slug === 'spicy_mayo' || slug === 'bbq_sauce') return 5;
    if (slug === 'sea_salt' || slug === 'black_pepper' || slug === 'garlic') return 4;
    if (prio <= 0) return 0;
    if (prio <= 1) return 12;
    if (prio <= 2) return 7;
    if (prio <= 3) return 9;
    if (prio <= 4) return 5;
    return 6;
  }

  function getTowerWidth(slug, prio) {
    if (Object.prototype.hasOwnProperty.call(TOWER_WIDTHS, slug)) {
      return TOWER_WIDTHS[slug];
    }
    if (prio <= 0) return 100;
    if (prio <= 1) return 96;
    if (prio <= 2) return 92;
    if (prio <= 3) return 90;
    if (prio <= 4) return 74;
    return 72;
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
   * Computes exact bottomY (px), widthPct (%), and zIndex for every layer
   * according to the unified 30° stackMode geometry spec.
   */
  function computeLayerLayout(entries, dish, stackMode) {
    const hasVessel = entries.some((e) => e.role === 'vesselBase');
    let curY = 0;
    let flatScatterCount = 0;

    return entries.map((entry, idx) => {
      const slug = entry.ingId;
      let bottomPx = 0;
      let widthPct = 100;
      let zIndex = entry.role === 'vesselBase' ? 1 : (10 + idx);

      if (stackMode === 'scoop_tower') {
        bottomPx = idx * 30;
        widthPct = 90;
      } else if (stackMode === 'halfbuild') {
        bottomPx = idx * 14;
        widthPct = entry.half === 'whole' ? 96 : 76;
      } else if (stackMode === 'cradle') {
        const spec = CRADLE_SPECS[slug];
        if (entry.role === 'vesselBase') {
          curY = 0;
          bottomPx = 0;
          widthPct = spec ? spec.width : 104;
        } else if (idx === 0) {
          curY = 0;
          bottomPx = 0;
          widthPct = spec ? spec.width : 100;
        } else if (slug === 'hotdog_bun') {
          curY = hasVessel ? 10 : 0;
          bottomPx = curY;
          widthPct = hasVessel ? 96 : 100;
        } else {
          const lift = spec ? spec.lift : (entry.prio <= 1 ? 16 : 6);
          curY += lift;
          bottomPx = curY;
          widthPct = spec ? spec.width : (entry.prio <= 1 ? 92 : 84);
        }
      } else if (stackMode === 'flat') {
        if (entry.role === 'vesselBase') {
          bottomPx = 0;
          widthPct = 102;
        } else if (slug === 'ribeye_steak' || entry.prio <= 1) {
          bottomPx = hasVessel ? 8 : 0;
          widthPct = hasVessel ? 94 : 100;
        } else if (slug === 'herb_butter') {
          bottomPx = (hasVessel ? 8 : 0) + 18;
          widthPct = 46;
          zIndex = 24;
        } else if (slug === 'sea_salt' || slug === 'black_pepper' || slug === 'garlic' || entry.prio >= 5) {
          bottomPx = (hasVessel ? 8 : 0) + 14 + (flatScatterCount * 2);
          widthPct = 76;
          flatScatterCount++;
        } else {
          curY = Math.max(curY, (hasVessel ? 8 : 0) + 12) + 4;
          bottomPx = curY;
          widthPct = 78;
        }
      } else if (stackMode === 'bowl') {
        const spec = BOWL_SPECS[slug];
        if (entry.role === 'vesselBase') {
          curY = 0;
          bottomPx = 0;
          widthPct = spec ? spec.width : 100;
        } else if (idx === 0) {
          curY = 0;
          bottomPx = 0;
          widthPct = spec ? spec.width : 96;
        } else {
          const lift = spec ? spec.lift : (entry.prio <= 0 ? 16 : 6);
          curY += lift;
          bottomPx = curY;
          widthPct = spec ? spec.width : (entry.prio <= 0 ? 82 : 72);
        }
      } else if (stackMode === 'plate') {
        const spec = PLATE_SPECS[slug];
        if (entry.role === 'vesselBase') {
          curY = 0;
          bottomPx = 0;
          widthPct = spec ? spec.width : 100;
        } else if (idx === 0) {
          curY = 0;
          bottomPx = 0;
          widthPct = spec ? spec.width : 96;
        } else {
          const lift = spec ? spec.lift : (entry.prio <= 0 ? 20 : 6);
          curY += lift;
          bottomPx = curY;
          widthPct = spec ? spec.width : (entry.prio <= 0 ? 84 : 72);
        }
      } else {
        // Default: 'tower' (Burgers & Sandos)
        if (entry.role === 'vesselBase') {
          curY = 0;
          bottomPx = 0;
          widthPct = 104;
        } else if (idx === 0) {
          curY = 0;
          bottomPx = 0;
          widthPct = getTowerWidth(slug, entry.prio);
        } else {
          const lift = getTowerLift(slug, entry.prio);
          curY += lift;
          bottomPx = curY;
          widthPct = getTowerWidth(slug, entry.prio);
        }
        if (entry.role === 'topCap') {
          zIndex = 30;
        }
      }

      return Object.assign({}, entry, {
        sortedIdx: idx,
        bottomPx,
        widthPct,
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

    const styleParts = [
      `--layer-idx:${entry.sortedIdx}`,
      `--layer-bottom:${entry.bottomPx}px`,
      `--layer-scale:${(entry.widthPct / 100).toFixed(3)}`,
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
        existingNode.style.setProperty('--layer-idx', String(entry.sortedIdx));
        existingNode.style.setProperty('--layer-bottom', `${entry.bottomPx}px`);
        existingNode.style.setProperty('--layer-scale', (entry.widthPct / 100).toFixed(3));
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
   * Serve Reveal Renderer for `DING! SERVE` / `Table X!`:
   * - Attempts Hero Dish art (`./assets/dishes/<dishId>.png`, then `.jpg`).
   * - If no Hero Dish image exists and the dish has unified PNG stack layers
   *   (with automatic `vesselBase` + `topCap` crown drop settle animation!),
   *   displays the capped grounded stack seamlessly on the Tier backdrop.
   * - Otherwise falls back cleanly to the finished inline SVG card.
   */
  function renderServeRevealItem(item, opts = {}) {
    const dish = item && item.dish;
    if (!dish) return '';
    const size = opts.size || 124;
    const tier = opts.tier || 1;
    const isSingle = !!opts.isSingle;
    const renderFinishedFallback = typeof opts.renderFinishedVisual === 'function'
      ? opts.renderFinishedVisual
      : () => '';

    const stackedList = Array.isArray(item.builtStack) && item.builtStack.length > 0
      ? item.builtStack
      : (Array.isArray(dish.baseIngredients) ? dish.baseIngredients : []);

    const canStackReveal = !!(
      dish.type !== 'drink' &&
      (stackedList.length > 0 || dish.vesselFill) &&
      (dish.stackMode || dish.vesselBase || dish.topCap || (Array.isArray(item.builtStack) && item.builtStack.length > 0))
    );

    if (!canStackReveal) {
      return renderFinishedFallback(dish.id, { mode: 'finished', size, tier, flaw: item.flaw, reveal: true });
    }

    const stepType = Array.isArray(item.scoopOrder) && item.scoopOrder.length > 0 ? 'scoop_tower' : 'build';
    const stackLayout = buildLayerEntries(stackedList, dish, {
      stepType,
      includeVessel: true,
      includeTopCap: true
    });
    const anyMissing = stackLayout.length === 0 || stackLayout.some((e) => ING_PNG_STATUS[e.ingId] === 'missing');
    if (anyMissing) {
      return renderFinishedFallback(dish.id, { mode: 'finished', size, tier, flaw: item.flaw, reveal: true });
    }

    const encId = encodeURIComponent(dish.id);
    const pngSrc = `./assets/dishes/${encId}.png`;
    const jpgSrc = `./assets/dishes/${encId}.jpg`;
    const heroKnownMissing = HERO_IMG_STATUS[dish.id] === 'missing';
    const heroKnownOk = HERO_IMG_STATUS[dish.id] === 'ok';
    const stackHtml = renderIngredientStackOverlay(stackedList, dish, {
      stepType,
      flaw: item.flaw,
      includeTopCap: true,
      renderFallbackSvg: opts.renderFallbackSvg
    });
    const fallbackCardHtml = renderFinishedFallback(dish.id, { mode: 'finished', size, tier, flaw: item.flaw, reveal: true });

    if (heroKnownOk) {
      return fallbackCardHtml;
    }

    const safeDishJs = dish.id.replace(/'/g, "\\'");
    const heroProbeHtml = heroKnownMissing
      ? ''
      : `<div class="serve-hero-probe" style="display:none">${fallbackCardHtml}</div>` +
        `<img class="serve-hero-tester" src="${pngSrc}" data-fallback-jpg="${jpgSrc}" alt="" aria-hidden="true" style="display:none" ` +
        `onload="window.OUB_STACKER&&window.OUB_STACKER.handleHeroReady(this,'${safeDishJs}')" ` +
        `onerror="window.OUB_STACKER&&window.OUB_STACKER.handleHeroError(this,'${safeDishJs}')">`;

    const wrapCls = [
      'serve-stack-reveal',
      isSingle ? 'is-single-serve' : 'is-multi-serve',
      item.flaw ? 'is-sloppy' : ''
    ].filter(Boolean).join(' ');

    const styleAttr = isSingle ? '' : ` style="width:${size}px;height:${size}px;"`;
    return `<div class="${wrapCls}" data-dish-id="${escapeHtml(dish.id)}"${styleAttr}>` +
      `<div class="serve-stack-wrap">${stackHtml}</div>` +
      heroProbeHtml +
      `<div class="serve-svg-fallback" style="display:none">${fallbackCardHtml}</div>` +
      `</div>`;
  }

  function handleHeroReady(img, dishId) {
    if (!img) return;
    HERO_IMG_STATUS[dishId] = 'ok';
    const root = img.closest('.serve-stack-reveal');
    if (!root) return;
    const stackWrap = root.querySelector('.serve-stack-wrap');
    const heroProbe = root.querySelector('.serve-hero-probe');
    if (stackWrap) stackWrap.style.display = 'none';
    if (heroProbe) heroProbe.style.display = 'flex';
  }

  function handleHeroError(img, dishId) {
    if (!img) return;
    if (!img.dataset.triedJpg) {
      img.dataset.triedJpg = '1';
      img.src = img.dataset.fallbackJpg;
      return;
    }
    HERO_IMG_STATUS[dishId] = 'missing';
    img.remove();
  }

  /**
   * Binds stack images inside a serve-reveal container so if any ingredient PNG
   * fails to load, it gracefully swaps to the dish's finished SVG card.
   */
  function bindServeStackImages(containerEl) {
    if (!containerEl) return;
    containerEl.querySelectorAll('.serve-stack-reveal').forEach((root) => {
      const swapToSvgFallback = () => {
        if (root.dataset.svgFallback === '1') return;
        const heroProbe = root.querySelector('.serve-hero-probe');
        if (heroProbe && heroProbe.style.display === 'flex') return;
        root.dataset.svgFallback = '1';
        const stackWrap = root.querySelector('.serve-stack-wrap');
        const svgFallback = root.querySelector('.serve-svg-fallback');
        if (stackWrap) stackWrap.style.display = 'none';
        if (svgFallback) svgFallback.style.display = 'flex';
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
    ING_PNG_STATUS,
    HERO_IMG_STATUS,
    slugifyIngredient,
    resolveIngredientAsset,
    getLayerPriority,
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

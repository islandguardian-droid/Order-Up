/* Order Up — Morning Market, Cold-Chain Pantry & Equipment-Gated Menu (v2.1.0)
 * Standalone zero-CDN module exposing window.OUB_MARKET.
 * Handles 4-bucket supply crates, FIFO cold-chain freshness & overnight spoilage,
 * daily crowd forecasts & wholesale price fluctuations, deterministic equipment gating,
 * Morning Clipboard UI, Menu badges, Shift low-pantry ticker, and Net Profit closeout.
 */
(() => {
  'use strict';

  const CRATE_SIZE = 5;
  const BUCKET_ORDER = ['protein', 'dry', 'produce', 'drinks'];

  /* =====================================================================
     1. SUPPLY CRATE DEFINITIONS (FUTURE-PROOF FOR CUISINES #7-#20)
     ===================================================================== */
  const BUCKET_DEFS = {
    protein: {
      id: 'protein',
      perishable: true,
      baseCost: 12,
      skins: {
        american: { name: 'Beef & Poultry', short: 'Protein', icon: '🥩' },
        mexican:  { name: 'Carne & Pork', short: 'Protein', icon: '🥩' },
        italian:  { name: 'Meats & Seafood', short: 'Protein', icon: '🥩' },
        pizza:    { name: 'Pepperoni & Sausage', short: 'Meats', icon: '🍖' },
        japanese: { name: 'Sashimi & Pork', short: 'Protein', icon: '🍣' },
        icecream: { name: 'Cream & Dairy Base', short: 'Dairy', icon: '🥛' },
        default:  { name: 'Protein & Dairy', short: 'Protein', icon: '🥩' }
      }
    },
    dry: {
      id: 'dry',
      perishable: false,
      baseCost: 6,
      skins: {
        american: { name: 'Buns, Fries & Dry', short: 'Dry', icon: '🍞' },
        mexican:  { name: 'Tortillas, Rice & Beans', short: 'Dry', icon: '🌮' },
        italian:  { name: 'Pasta, Flour & Bread', short: 'Dry', icon: '🍝' },
        pizza:    { name: 'Dough & Sauce', short: 'Dough', icon: '🫓' },
        japanese: { name: 'Rice, Nori & Noodles', short: 'Dry', icon: '🍚' },
        icecream: { name: 'Cones, Wafers & Mix', short: 'Dry', icon: '🧇' },
        default:  { name: 'Dry Goods & Pantry', short: 'Dry', icon: '🌾' }
      }
    },
    produce: {
      id: 'produce',
      perishable: true,
      baseCost: 8,
      skins: {
        american: { name: 'Cheese & Produce', short: 'Produce', icon: '🧀' },
        mexican:  { name: 'Guac, Salsa & Crema', short: 'Produce', icon: '🥑' },
        italian:  { name: 'Mozzarella & Herbs', short: 'Produce', icon: '🌿' },
        pizza:    { name: 'Cheese & Toppings', short: 'Toppings', icon: '🧀' },
        japanese: { name: 'Scallions & Veggies', short: 'Produce', icon: '🥬' },
        icecream: { name: 'Fruit & Mix-Ins', short: 'Toppings', icon: '🍓' },
        default:  { name: 'Fresh Produce', short: 'Produce', icon: '🥬' }
      }
    },
    drinks: {
      id: 'drinks',
      perishable: false,
      baseCost: 6,
      skins: {
        american: { name: 'Syrups & Shakes', short: 'Drinks', icon: '🥤' },
        mexican:  { name: 'Aguas Frescas Mix', short: 'Drinks', icon: '🍹' },
        italian:  { name: 'Espresso & Sodas', short: 'Drinks', icon: '☕' },
        pizza:    { name: 'Draft & Craft Sodas', short: 'Drinks', icon: '🍺' },
        japanese: { name: 'Matcha, Tea & Ramune', short: 'Drinks', icon: '🧋' },
        icecream: { name: 'Float & Cold Brew', short: 'Drinks', icon: '🥤' },
        default:  { name: 'Beverage Syrups', short: 'Drinks', icon: '🥤' }
      }
    }
  };

  function getCrateMeta(bucket, cuisineId) {
    const def = BUCKET_DEFS[bucket];
    if (!def) return { id: bucket, perishable: false, baseCost: 6, name: bucket, short: bucket, icon: '📦' };
    const skin = def.skins[cuisineId] || def.skins.default;
    return {
      id: def.id,
      perishable: def.perishable,
      baseCost: def.baseCost,
      name: skin.name,
      short: skin.short,
      icon: skin.icon
    };
  }

  /* =====================================================================
     2. DAILY CROWD FORECASTS (PERSISTED PER DAY)
     ===================================================================== */
  const CROWD_FORECASTS = [
    {
      id: 'game_day',
      name: 'Game Day Crowd',
      icon: '🏈',
      desc: 'Hungry sports fans! Higher Main & Drink demand.',
      drinkBias: 0.26,
      sideBias: 0.06,
      coldSideBias: 0,
      highTierBias: false,
      tipBonus: 0
    },
    {
      id: 'rainy_comfort',
      name: 'Rainy Comfort Day',
      icon: '🌧️',
      desc: 'Cozy drizzle outside — extra demand for hot Mains & Sides.',
      drinkBias: -0.10,
      sideBias: 0.28,
      coldSideBias: -0.10,
      highTierBias: false,
      tipBonus: 0
    },
    {
      id: 'sunny_patio',
      name: 'Sunny Patio Weather',
      icon: '☀️',
      desc: 'Warm patio breeze! Extra Drink & Cold-dish demand.',
      drinkBias: 0.30,
      sideBias: 0.12,
      coldSideBias: 0.35,
      highTierBias: false,
      tipBonus: 0
    },
    {
      id: 'regulars',
      name: 'Neighborhood Regulars',
      icon: '☕',
      desc: 'Friendly locals dropping by — steady balanced menu mix.',
      drinkBias: 0,
      sideBias: 0,
      coldSideBias: 0,
      highTierBias: false,
      tipBonus: 0
    },
    {
      id: 'payday_friday',
      name: 'Payday Friday',
      icon: '💸',
      desc: 'Splurge night! Higher Tier 3–5 Main orders & +15% tips.',
      drinkBias: 0.12,
      sideBias: 0.10,
      coldSideBias: 0,
      highTierBias: true,
      tipBonus: 0.15
    }
  ];

  const FORECAST_MAP = Object.fromEntries(CROWD_FORECASTS.map((f) => [f.id, f]));

  function getForecast(slot) {
    const id = slot && slot.market && slot.market.forecastId;
    return FORECAST_MAP[id] || CROWD_FORECASTS[3];
  }

  /* =====================================================================
     3. EQUIPMENT-GATED MENU AVAILABILITY
     ===================================================================== */
  const SECONDARY_COOK_IDS = new Set([
    // American
    'am_chicken_sando', 'am_onion_rings', 'am_mac_cheese',
    // Mexican
    'mx_burrito', 'mx_churros',
    // Italian
    'it_chicken_parm', 'it_bruschetta',
    // Pizza
    'pz_meat_lovers', 'pz_calzone', 'pz_wings',
    // Japanese
    'jp_katsu_curry', 'jp_ramen', 'jp_takoyaki',
    // Ice Cream
    'ic_brownie_sundae', 'ic_churro_dippers', 'ic_cookie_bites'
  ]);

  const COLD_SIDE_IDS = new Set([
    'it_caesar_salad',
    'it_bruschetta',
    'mx_chips_guac',
    'jp_edamame',
    'pz_antipasto'
  ]);

  const COLD_SIDE_REGEX = /salad|guac|edamame|antipasto|slaw|fruit|ceviche|poke/i;

  function isColdSide(dish) {
    if (!dish || dish.type !== 'side') return false;
    return COLD_SIDE_IDS.has(dish.id) || COLD_SIDE_REGEX.test(dish.name || '');
  }

  function hasDrinkStep(dish) {
    return !!(dish && Array.isArray(dish.steps) && dish.steps.some((s) => s.type === 'drink'));
  }

  /**
   * Deterministic station requirements for any dish across all 6 (and future 20) cuisines.
   * Tier 1 Starter Main & Tier 1 Starter Side NEVER require extra stations (zero soft-locks).
   */
  function getRequiredStations(dish) {
    if (!dish) return [];
    const req = [];

    // 1. All drinks (and drink-based off-menu secrets) require drink_bar
    if (dish.type === 'drink' || hasDrinkStep(dish)) {
      req.push('drink_bar');
      return req;
    }

    // Starter Tier 1 Main & Tier 1 Side always run on starter fridge + prep + cooker + sink
    if (dish.tier <= 1 && (dish.type === 'main' || dish.type === 'side')) {
      return req;
    }

    // 2. Specialty / Secondary-Cook Tier 2-3+ mains/sides
    const isSecondaryCook = SECONDARY_COOK_IDS.has(dish.id)
      || (dish.type === 'main' && dish.tier === 3)
      || (dish.type === 'side' && dish.tier >= 3 && Array.isArray(dish.steps) && dish.steps.some(
        (s) => s.type === 'sweetspot' || s.type === 'bake' || s.type === 'hold' || s.type === 'temp'
      ));
    if (isSecondaryCook) {
      req.push('secondary_cook');
    }

    // 3. Tier 4-5 Flagship Perishables require 2x2 Walk-In Cooler
    if ((dish.type === 'main' && dish.tier >= 4) || (dish.type === 'secret' && (dish.tier || 2) >= 4)) {
      req.push('walkin');
    }

    return req;
  }

  function getPlacedStationIds(slot) {
    const set = new Set();
    if (slot && slot.kitchenGrid && Array.isArray(slot.kitchenGrid.placed)) {
      for (const p of slot.kitchenGrid.placed) {
        if (p && p.id) set.add(p.id);
      }
    }
    return set;
  }

  function getOwnedStationIds(slot) {
    const set = new Set();
    if (slot && slot.kitchenGrid && Array.isArray(slot.kitchenGrid.owned)) {
      for (const id of slot.kitchenGrid.owned) set.add(id);
    }
    return set;
  }

  function getMissingStations(dish, slot) {
    const req = getRequiredStations(dish);
    if (req.length === 0) return [];
    const placed = getPlacedStationIds(slot);
    return req.filter((stId) => !placed.has(stId));
  }

  function isDishEquipmentReady(dish, slot) {
    return getMissingStations(dish, slot).length === 0;
  }

  function getStationLabel(stationId, cuisineId) {
    const GRID = window.OUB_GRID;
    if (GRID && typeof GRID.getStationSkin === 'function') {
      return GRID.getStationSkin(stationId, cuisineId);
    }
    const fallback = {
      drink_bar: { name: 'Drink Station', short: 'Drinks', icon: '🥤' },
      secondary_cook: { name: 'Secondary Cooker', short: 'Fryer/Oven', icon: '🔥' },
      walkin: { name: 'Walk-In Cooler', short: 'Walk-In', icon: '❄️' }
    };
    return fallback[stationId] || { name: stationId, short: stationId, icon: '🔧' };
  }

  function getPausedDishesSummary(cuisine, slot, dishMap) {
    const paused = [];
    const seenStations = new Map();
    const unlocked = (slot.unlockedDishes || []).map((id) => dishMap[id]).filter(Boolean);
    for (const d of unlocked) {
      const missing = getMissingStations(d, slot);
      if (missing.length > 0) {
        paused.push({ dish: d, missing });
        const stId = missing[0];
        if (!seenStations.has(stId)) {
          seenStations.set(stId, {
            stationId: stId,
            skin: getStationLabel(stId, cuisine.id),
            dishes: []
          });
        }
        seenStations.get(stId).dishes.push(d);
      }
    }
    return {
      paused,
      byStation: Array.from(seenStations.values())
    };
  }

  /* =====================================================================
     4. DISH CRATE COSTS & FIFO COLD-CHAIN PANTRY MATH
     ===================================================================== */
  function getDishCrateCost(dish) {
    if (!dish) return {};
    if (dish.type === 'drink' || (dish.type === 'secret' && hasDrinkStep(dish))) {
      return { drinks: 1 };
    }
    if (dish.type === 'main') {
      return {
        protein: dish.tier >= 4 ? 2 : 1,
        dry: 1,
        produce: 1
      };
    }
    if (dish.type === 'side') {
      return isColdSide(dish) ? { produce: 1 } : { dry: 1 };
    }
    // Non-drink secret dishes
    return { protein: 1, dry: 1, produce: 1 };
  }

  function normalizeBatches(raw) {
    if (!Array.isArray(raw)) return [];
    const byDays = new Map();
    for (const b of raw) {
      if (!b || typeof b !== 'object') continue;
      const qty = Math.floor(Number(b.qty) || 0);
      const daysLeft = Math.floor(Number(b.daysLeft) || 0);
      if (qty > 0 && daysLeft > 0) {
        byDays.set(daysLeft, (byDays.get(daysLeft) || 0) + qty);
      }
    }
    return Array.from(byDays.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([daysLeft, qty]) => ({ qty, daysLeft }));
  }

  function getStock(slot, bucket) {
    if (!slot || !slot.pantry) return 0;
    const def = BUCKET_DEFS[bucket];
    if (!def) return 0;
    if (def.perishable) {
      const arr = Array.isArray(slot.pantry[bucket]) ? slot.pantry[bucket] : [];
      let sum = 0;
      for (const b of arr) sum += Math.max(0, Math.floor(Number(b.qty) || 0));
      return sum;
    }
    return Math.max(0, Math.floor(Number(slot.pantry[bucket]) || 0));
  }

  function getExpiringTonight(slot, bucket, hasHeatLeak) {
    if (!slot || !slot.pantry) return 0;
    const def = BUCKET_DEFS[bucket];
    if (!def || !def.perishable) return 0;
    const cutoff = hasHeatLeak ? 2 : 1;
    const arr = Array.isArray(slot.pantry[bucket]) ? slot.pantry[bucket] : [];
    let sum = 0;
    for (const b of arr) {
      if ((Number(b.daysLeft) || 0) <= cutoff) {
        sum += Math.max(0, Math.floor(Number(b.qty) || 0));
      }
    }
    return sum;
  }

  function getFreshnessDays(gridEval) {
    return (gridEval && gridEval.hasWalkin) ? 4 : 2;
  }

  function addStock(slot, bucket, qty, gridEval) {
    if (!slot || !slot.pantry || qty <= 0) return;
    const def = BUCKET_DEFS[bucket];
    if (!def) return;
    const addQty = Math.floor(qty);
    if (def.perishable) {
      const daysLeft = getFreshnessDays(gridEval);
      const arr = normalizeBatches(slot.pantry[bucket]);
      const existing = arr.find((b) => b.daysLeft === daysLeft);
      if (existing) existing.qty += addQty;
      else arr.push({ qty: addQty, daysLeft });
      slot.pantry[bucket] = normalizeBatches(arr);
    } else {
      slot.pantry[bucket] = Math.max(0, Math.floor(Number(slot.pantry[bucket]) || 0)) + addQty;
    }
  }

  function consumeStock(slot, bucket, qty) {
    if (!slot || !slot.pantry || qty <= 0) return getStock(slot, bucket);
    const def = BUCKET_DEFS[bucket];
    if (!def) return 0;
    let need = Math.floor(qty);
    if (def.perishable) {
      const arr = normalizeBatches(slot.pantry[bucket]); // oldest (lowest daysLeft) first — FIFO!
      for (const b of arr) {
        if (need <= 0) break;
        const take = Math.min(b.qty, need);
        b.qty -= take;
        need -= take;
      }
      slot.pantry[bucket] = normalizeBatches(arr);
    } else {
      slot.pantry[bucket] = Math.max(0, Math.floor(Number(slot.pantry[bucket]) || 0) - need);
    }
    return getStock(slot, bucket);
  }

  function canMakeDish(dish, slot, extraUsed) {
    const cost = getDishCrateCost(dish);
    for (const [bucket, need] of Object.entries(cost)) {
      const avail = getStock(slot, bucket) - ((extraUsed && extraUsed[bucket]) || 0);
      if (avail < need) return false;
    }
    return true;
  }

  function getMissingBucketsForDish(dish, slot) {
    const cost = getDishCrateCost(dish);
    const missing = [];
    for (const [bucket, need] of Object.entries(cost)) {
      if (getStock(slot, bucket) < need) missing.push(bucket);
    }
    return missing;
  }

  function canServeAnyDish(slot, dishMap) {
    const unlocked = (slot.unlockedDishes || []).map((id) => dishMap[id]).filter(Boolean);
    return unlocked.some((d) => isDishEquipmentReady(d, slot) && canMakeDish(d, slot));
  }

  /**
   * Deduct crate costs for all items in a newly generated ticket.
   * Returns buckets that just hit 0 and affected unlocked equipment-ready dishes for "86'd" toasts.
   */
  function consumeForItems(items, slot, cuisineId, dishMap) {
    const totals = {};
    for (const it of items) {
      const dish = it && it.dish ? it.dish : it;
      const cost = getDishCrateCost(dish);
      for (const [b, n] of Object.entries(cost)) {
        totals[b] = (totals[b] || 0) + n;
      }
    }

    const zeroedBuckets = [];
    for (const [bucket, need] of Object.entries(totals)) {
      const before = getStock(slot, bucket);
      const after = consumeStock(slot, bucket, need);
      if (before > 0 && after <= 0) {
        zeroedBuckets.push(bucket);
      }
    }

    const eightySixAlerts = [];
    if (zeroedBuckets.length > 0 && dishMap) {
      const unlockedReady = (slot.unlockedDishes || [])
        .map((id) => dishMap[id])
        .filter((d) => d && isDishEquipmentReady(d, slot));
      for (const bucket of zeroedBuckets) {
        const affected = unlockedReady.filter((d) => {
          const cost = getDishCrateCost(d);
          return (cost[bucket] || 0) > 0 && !canMakeDish(d, slot);
        });
        const meta = getCrateMeta(bucket, cuisineId);
        const primary = affected[0] || null;
        eightySixAlerts.push({
          bucket,
          bucketName: meta.short,
          bucketFullName: meta.name,
          dishName: primary ? primary.name : meta.name,
          affectedCount: affected.length
        });
      }
    }

    return { zeroedBuckets, eightySixAlerts };
  }

  function runOvernightSpoilage(slot, gridEval) {
    const hadHeatLeak = !!(gridEval && gridEval.hasHeatLeak);
    const decay = hadHeatLeak ? 2 : 1;
    const spoiled = { protein: 0, produce: 0 };

    for (const bucket of ['protein', 'produce']) {
      const arr = normalizeBatches(slot.pantry && slot.pantry[bucket]);
      const kept = [];
      for (const b of arr) {
        const nextDays = b.daysLeft - decay;
        if (nextDays <= 0) {
          spoiled[bucket] += b.qty;
        } else {
          kept.push({ qty: b.qty, daysLeft: nextDays });
        }
      }
      if (slot.pantry) {
        slot.pantry[bucket] = normalizeBatches(kept);
      }
    }

    const totalSpoiled = spoiled.protein + spoiled.produce;
    return { spoiled, totalSpoiled, hadHeatLeak, decay };
  }

  /* =====================================================================
     5. MARKET ROLL, MIGRATION & ZERO-SOFT-LOCK SAFETY NET
     ===================================================================== */
  function createStarterPantry(slot, gridEval) {
    const freshDays = getFreshnessDays(gridEval);
    const owned = getOwnedStationIds(slot);
    const hasDrinks = owned.has('drink_bar');
    return {
      protein: [{ qty: 8, daysLeft: freshDays }],
      dry: 8,
      produce: [{ qty: 8, daysLeft: freshDays }],
      drinks: hasDrinks ? 6 : 0
    };
  }

  function rollDailyMarket(slot, cuisineId, gridEval, forceRoll) {
    const curDay = Math.max(1, Number(slot.day) || 1);
    if (!forceRoll && slot.market && slot.market.day === curDay && slot.market.prices && FORECAST_MAP[slot.market.forecastId]) {
      if (typeof slot.market.shiftSupplySpend !== 'number') slot.market.shiftSupplySpend = 0;
      return slot.market;
    }

    const prevForecastId = slot.market ? slot.market.forecastId : null;
    const forecastPool = CROWD_FORECASTS.filter((f) => f.id !== prevForecastId);
    const forecast = forecastPool[Math.floor(Math.random() * forecastPool.length)] || CROWD_FORECASTS[0];

    // Roll daily wholesale prices: 1 guaranteed SALE (-25%) and 1 SPIKE (+25%)
    const owned = getOwnedStationIds(slot);
    const activeBuckets = owned.has('drink_bar') ? ['protein', 'dry', 'produce', 'drinks'] : ['protein', 'dry', 'produce'];
    const shuffled = activeBuckets.slice().sort(() => Math.random() - 0.5);
    const saleBucket = shuffled[0];
    const spikeBucket = shuffled[1] || null;

    const prices = {};
    const tags = {};
    for (const b of BUCKET_ORDER) {
      const base = BUCKET_DEFS[b].baseCost;
      if (b === saleBucket) {
        prices[b] = Math.max(3, Math.round(base * 0.75));
        tags[b] = 'sale';
      } else if (b === spikeBucket) {
        prices[b] = Math.round(base * 1.25);
        tags[b] = 'spike';
      } else {
        prices[b] = base;
        tags[b] = 'normal';
      }
    }

    slot.market = {
      day: curDay,
      forecastId: forecast.id,
      prices,
      tags,
      shiftSupplySpend: 0
    };
    return slot.market;
  }

  function ensureSlotMarket(slot, cuisineId, gridEval) {
    if (!slot) return;
    if (!slot.pantry || typeof slot.pantry !== 'object') {
      slot.pantry = createStarterPantry(slot, gridEval);
    } else {
      slot.pantry.protein = normalizeBatches(slot.pantry.protein);
      slot.pantry.produce = normalizeBatches(slot.pantry.produce);
      slot.pantry.dry = Math.max(0, Math.floor(Number(slot.pantry.dry) || 0));
      slot.pantry.drinks = Math.max(0, Math.floor(Number(slot.pantry.drinks) || 0));
    }
    rollDailyMarket(slot, cuisineId, gridEval, false);
  }

  function getCratePrice(slot, bucket) {
    if (slot && slot.market && slot.market.prices && typeof slot.market.prices[bucket] === 'number') {
      return slot.market.prices[bucket];
    }
    return BUCKET_DEFS[bucket] ? BUCKET_DEFS[bucket].baseCost : 6;
  }

  function getCrateTag(slot, bucket) {
    return (slot && slot.market && slot.market.tags && slot.market.tags[bucket]) || 'normal';
  }

  function buyCrates(slot, bucket, servings, gridEval) {
    if (!slot || !BUCKET_DEFS[bucket] || servings <= 0) return { ok: false, reason: 'Invalid crate' };
    const crates = Math.max(1, Math.round(servings / CRATE_SIZE));
    const unitPrice = getCratePrice(slot, bucket);
    const totalCost = unitPrice * crates;
    if (slot.cash < totalCost) return { ok: false, reason: 'Not enough cash' };
    slot.cash -= totalCost;
    addStock(slot, bucket, crates * CRATE_SIZE, gridEval);
    if (slot.market) {
      slot.market.shiftSupplySpend = (slot.market.shiftSupplySpend || 0) + totalCost;
    }
    return { ok: true, crates, servings: crates * CRATE_SIZE, cost: totalCost };
  }

  /**
   * Computes a comfortable Auto-Stock plan for today's shift orders based on active servable dishes.
   */
  function computeAutoStockPlan(cuisine, slot, gridEval, dishMap) {
    const totalOrders = Math.max(5, Number(gridEval && gridEval.totalOrders) || 6);
    const unlocked = (slot.unlockedDishes || []).map((id) => dishMap[id]).filter(Boolean);
    const ready = unlocked.filter((d) => isDishEquipmentReady(d, slot));
    const readyMains = ready.filter((d) => d.type === 'main');
    const readySides = ready.filter((d) => d.type === 'side');
    const readyDrinks = ready.filter((d) => d.type === 'drink');

    const forecast = getForecast(slot);
    const hasFlagship = readyMains.some((d) => d.tier >= 4);
    const hasDrySide = readySides.some((d) => !isColdSide(d));
    const hasColdSide = readySides.some((d) => isColdSide(d));

    const targets = {
      protein: totalOrders + (hasFlagship ? Math.ceil(totalOrders * 0.4) : 1),
      dry: totalOrders + (hasDrySide ? Math.ceil(totalOrders * (0.55 + Math.max(0, forecast.sideBias))) : 0),
      produce: totalOrders + (hasColdSide ? Math.ceil(totalOrders * (0.45 + Math.max(0, forecast.coldSideBias))) : 0),
      drinks: readyDrinks.length > 0 ? Math.ceil(totalOrders * Math.max(0.45, 0.65 + (forecast.drinkBias || 0))) : 0
    };

    const plan = [];
    let totalCost = 0;
    let totalServings = 0;
    for (const bucket of BUCKET_ORDER) {
      const target = targets[bucket] || 0;
      const have = getStock(slot, bucket);
      const missing = Math.max(0, target - have);
      if (missing > 0) {
        const crates = Math.ceil(missing / CRATE_SIZE);
        const cost = crates * getCratePrice(slot, bucket);
        plan.push({ bucket, crates, servings: crates * CRATE_SIZE, cost });
        totalCost += cost;
        totalServings += crates * CRATE_SIZE;
      }
    }

    return { targets, plan, totalCost, totalServings };
  }

  function needsEmergencyCrate(cuisine, slot, dishMap) {
    if (canServeAnyDish(slot, dishMap)) return false;
    // Find Tier 1 starter main cost to buy 1 crate of each missing bucket
    const t1Main = (slot.unlockedDishes || [])
      .map((id) => dishMap[id])
      .find((d) => d && d.type === 'main' && d.tier === 1);
    const costObj = getDishCrateCost(t1Main || { type: 'main', tier: 1 });
    let minNeededCash = 0;
    for (const [b, need] of Object.entries(costObj)) {
      if (getStock(slot, b) < need) {
        minNeededCash += getCratePrice(slot, b);
      }
    }
    return slot.cash < minNeededCash;
  }

  function claimEmergencyCrate(slot, gridEval) {
    addStock(slot, 'protein', 4, gridEval);
    addStock(slot, 'dry', 4, gridEval);
    addStock(slot, 'produce', 4, gridEval);
  }

  /* =====================================================================
     6. UI RENDERERS (CLIPBOARD, MENU BADGES, SHIFT TICKER, RECEIPT P&L)
     ===================================================================== */
  function escHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderMorningClipboard(cuisine, slot, gridEval, dishMap) {
    ensureSlotMarket(slot, cuisine.id, gridEval);
    const forecast = getForecast(slot);
    const hasWalkin = !!(gridEval && gridEval.hasWalkin);
    const hasHeatLeak = !!(gridEval && gridEval.hasHeatLeak);
    const owned = getOwnedStationIds(slot);
    const placed = getPlacedStationIds(slot);
    const showDrinks = owned.has('drink_bar');
    const visibleBuckets = showDrinks ? BUCKET_ORDER : ['protein', 'dry', 'produce'];
    const spend = Math.round((slot.market && slot.market.shiftSupplySpend) || 0);

    const heatLeakHtml = hasHeatLeak
      ? `
        <div class="mkt-alert bad">
          <span>🔥 <strong>Heat Leak!</strong> Cold stock spoiling 2× faster overnight.</span>
          <button type="button" class="btn btn-outline btn-xs mkt-alert-btn" data-jump-kitchen="1">Fix →</button>
        </div>
      `
      : '';

    const coldChainBadge = hasWalkin
      ? '<span class="mkt-chain-pill walkin">❄️ Walk-In Active · Cold crates last 4 days</span>'
      : '<span class="mkt-chain-pill fridge">🧊 Fridge Cold-Chain · Cold crates last 2 days</span>';

    const pausedInfo = getPausedDishesSummary(cuisine, slot, dishMap);
    let pausedHtml = '';
    if (pausedInfo.byStation.length > 0) {
      const chunks = pausedInfo.byStation.map((grp) => {
        const countStr = grp.dishes.length === 1 ? grp.dishes[0].name : `${grp.dishes.length} dishes`;
        return `${grp.skin.icon} ${escHtml(countStr)} (needs ${escHtml(grp.skin.name)})`;
      });
      pausedHtml = `
        <div class="mkt-paused-note">
          <span>🔧 <strong>Paused off-grid:</strong> ${chunks.join(' · ')}</span>
          <button type="button" class="mkt-link-btn" data-jump-kitchen="1">Place →</button>
        </div>
      `;
    }

    const emergencyHtml = needsEmergencyCrate(cuisine, slot, dishMap)
      ? `
        <div class="mkt-emergency-box">
          <div class="mkt-emergency-txt">🤝 <strong>Supplier Tab!</strong> Low on cash &amp; stock? Grab an emergency starter drop on the house.</div>
          <button type="button" class="btn btn-green btn-sm btn-block" data-mkt-emergency="1">📦 Claim Emergency Starter Crate (+4 Servings · $0)</button>
        </div>
      `
      : '';

    const rowsHtml = visibleBuckets.map((bucket) => {
      const meta = getCrateMeta(bucket, cuisine.id);
      const stock = getStock(slot, bucket);
      const exp = meta.perishable ? getExpiringTonight(slot, bucket, hasHeatLeak) : 0;
      const price5 = getCratePrice(slot, bucket);
      const price10 = price5 * 2;
      const tag = getCrateTag(slot, bucket);

      const tagHtml = tag === 'sale'
        ? '<span class="mkt-price-tag sale">SALE -25%</span>'
        : tag === 'spike'
          ? '<span class="mkt-price-tag spike">SPIKE +25%</span>'
          : '';

      const expHtml = exp > 0
        ? `<span class="mkt-exp-badge">⏳ ${exp} exp. tonight</span>`
        : '';

      const trayNote = (bucket === 'drinks' && !placed.has('drink_bar'))
        ? '<span class="mkt-tray-note">Place Drink Station</span>'
        : '';

      const stockCls = stock === 0 ? 'empty' : stock <= 2 ? 'low' : 'ok';
      const typeTag = meta.perishable
        ? `<span class="mkt-kind cold">❄️ Cold · ${hasWalkin ? '4d' : '2d'}</span>`
        : '<span class="mkt-kind dry">📦 Shelf</span>';

      return `
        <div class="mkt-row ${stock === 0 ? 'is-empty' : ''}">
          <div class="mkt-row-info">
            <div class="mkt-row-name">
              <span>${meta.icon} ${escHtml(meta.name)}</span>
              ${tagHtml}
            </div>
            <div class="mkt-row-meta">
              <span class="mkt-stock ${stockCls}">Stock: <strong>${stock}</strong></span>
              ${typeTag}
              ${expHtml}
              ${trayNote}
            </div>
          </div>
          <div class="mkt-buy-group">
            <button type="button" class="btn btn-outline btn-xs mkt-buy-btn" data-mkt-buy="${bucket}:5" ${slot.cash >= price5 ? '' : 'disabled'}>
              +5<small>$${price5}</small>
            </button>
            <button type="button" class="btn btn-primary btn-xs mkt-buy-btn" data-mkt-buy="${bucket}:10" ${slot.cash >= price10 ? '' : 'disabled'}>
              +10<small>$${price10}</small>
            </button>
          </div>
        </div>
      `;
    }).join('');

    const autoPlan = computeAutoStockPlan(cuisine, slot, gridEval, dishMap);
    let autoBtnHtml = '';
    if (autoPlan.plan.length === 0) {
      autoBtnHtml = `<button type="button" class="btn btn-outline btn-sm btn-block mkt-auto-btn" disabled>✓ Stocked for Today (${gridEval.totalOrders} Orders)</button>`;
    } else if (slot.cash >= autoPlan.totalCost) {
      autoBtnHtml = `<button type="button" class="btn btn-gold btn-sm btn-block mkt-auto-btn" data-mkt-autostock="1">⚡ Auto-Stock for Today (+${autoPlan.totalServings} srv · $${autoPlan.totalCost})</button>`;
    } else if (slot.cash >= Math.min(...autoPlan.plan.map((p) => getCratePrice(slot, p.bucket)))) {
      autoBtnHtml = `<button type="button" class="btn btn-gold btn-sm btn-block mkt-auto-btn" data-mkt-autostock="1">⚡ Auto-Stock What I Can Afford ($${slot.cash} avail)</button>`;
    } else {
      autoBtnHtml = `<button type="button" class="btn btn-outline btn-sm btn-block mkt-auto-btn" disabled>⚡ Auto-Stock needs $${autoPlan.totalCost}</button>`;
    }

    return `
      <div class="card mkt-card" id="morning-market-card">
        <div class="card-title-row">
          <div class="card-title">📋 Morning Market Clipboard</div>
          ${spend > 0 ? `<span class="mkt-spend-pill">Today: -$${spend}</span>` : `<span class="muted">Crates of 5</span>`}
        </div>

        <div class="mkt-forecast-bar">
          <div class="mkt-forecast-title">${forecast.icon} Crowd: <strong>${escHtml(forecast.name)}</strong></div>
          <div class="mkt-forecast-desc">${escHtml(forecast.desc)}</div>
        </div>

        <div class="mkt-chain-row">${coldChainBadge}</div>
        ${heatLeakHtml}
        ${pausedHtml}
        ${emergencyHtml}

        <div class="mkt-crate-list">${rowsHtml}</div>
        <div class="mkt-footer">${autoBtnHtml}</div>
      </div>
    `;
  }

  function renderMenuDishBadges(dish, slot, cuisineId) {
    const missing = getMissingStations(dish, slot);
    const cost = getDishCrateCost(dish);
    const costStr = Object.entries(cost)
      .map(([b, n]) => `${getCrateMeta(b, cuisineId).icon}${n}`)
      .join(' ');

    const costPill = `<span class="menu-cost-tag" title="Supply cost per serving">${costStr}</span>`;

    if (missing.length > 0) {
      const skin = getStationLabel(missing[0], cuisineId);
      return {
        paused: true,
        costPill,
        badgeHtml: `<button type="button" class="menu-equip-badge" data-jump-kitchen="1" title="Tap to place on Kitchen grid">🔧 Place ${escHtml(skin.name)}</button>`
      };
    }

    const unlocked = (slot.unlockedDishes || []).includes(dish.id);
    if (unlocked && !canMakeDish(dish, slot)) {
      const missBuckets = getMissingBucketsForDish(dish, slot);
      const firstMeta = getCrateMeta(missBuckets[0], cuisineId);
      return {
        paused: false,
        outOfStock: true,
        costPill,
        badgeHtml: `<span class="menu-stock-badge out">⚠ Out of ${escHtml(firstMeta.short)}</span>`
      };
    }

    return { paused: false, outOfStock: false, costPill, badgeHtml: '' };
  }

  function renderPantryTicker(slot, cuisineId) {
    if (!slot || !slot.pantry) return '';
    const placed = getPlacedStationIds(slot);
    const active = placed.has('drink_bar') ? BUCKET_ORDER : ['protein', 'dry', 'produce'];
    const alerts = [];
    for (const b of active) {
      const qty = getStock(slot, b);
      if (qty <= 2) {
        const meta = getCrateMeta(b, cuisineId);
        if (qty === 0) {
          alerts.push(`<span class="pantry-tick-chip zero">🚫 86'd ${escHtml(meta.short)}</span>`);
        } else {
          alerts.push(`<span class="pantry-tick-chip low">⚠️ Low ${escHtml(meta.short)}: ${qty}</span>`);
        }
      }
    }
    return alerts.join('');
  }

  function renderReceiptPnL(grossRevenue, supplySpend, spoilage, cuisineId) {
    const netProfit = Math.round(grossRevenue - supplySpend);
    const netCls = netProfit >= 0 ? 'profit-pos' : 'profit-neg';
    const netSign = netProfit >= 0 ? `+$${netProfit}` : `-$${Math.abs(netProfit)}`;

    let spoilHtml = '';
    if (!spoilage || spoilage.totalSpoiled === 0) {
      spoilHtml = `<div class="receipt-pantry-box clean">✨ <strong>Overnight Pantry Check:</strong> Zero Waste!</div>`;
    } else {
      const parts = [];
      if (spoilage.spoiled.protein > 0) {
        parts.push(`${spoilage.spoiled.protein} ${escHtml(getCrateMeta('protein', cuisineId).short)}`);
      }
      if (spoilage.spoiled.produce > 0) {
        parts.push(`${spoilage.spoiled.produce} ${escHtml(getCrateMeta('produce', cuisineId).short)}`);
      }
      const heatTip = spoilage.hadHeatLeak
        ? `<div class="receipt-heat-tip">🔥 Heat Leak doubled spoilage! Separate Cold &amp; Hot stations on the Kitchen grid.</div>`
        : '';
      spoilHtml = `
        <div class="receipt-pantry-box spoiled">
          <div>🗑️ <strong>Spoiled overnight:</strong> ${parts.join(', ')}</div>
          ${heatTip}
        </div>
      `;
    }

    return `
      <div class="receipt-pnl-block">
        <div class="receipt-line"><span>Gross Food Sales + Tips</span><strong>+$${grossRevenue}</strong></div>
        <div class="receipt-line supply"><span>− Morning Supply Costs</span><strong>-$${supplySpend}</strong></div>
        <div class="receipt-line total ${netCls}"><span>= NET PROFIT</span><span>${netSign}</span></div>
      </div>
      ${spoilHtml}
    `;
  }

  /* =====================================================================
     7. MORNING CLIPBOARD CLICK DELEGATION
     ===================================================================== */
  function handleClick(e, cuisine, slot, gridEval, dishMap, hooks) {
    const { saveState, rerender, showToast, SFX } = hooks;

    // 1. One-tap +5 / +10 Crate Buy
    const buyBtn = e.target.closest('[data-mkt-buy]');
    if (buyBtn) {
      const [bucket, qtyStr] = buyBtn.getAttribute('data-mkt-buy').split(':');
      const qty = Number(qtyStr) || CRATE_SIZE;
      const res = buyCrates(slot, bucket, qty, gridEval);
      SFX.unlock();
      if (!res.ok) {
        SFX.gridConflict();
        showToast('💸 Not enough cash for that crate!');
        return true;
      }
      if (SFX.crateBuy) SFX.crateBuy(); else SFX.cash(1);
      saveState();
      rerender();
      const meta = getCrateMeta(bucket, cuisine.id);
      showToast(`${meta.icon} +${res.servings} ${meta.short} (-$${res.cost})`);
      return true;
    }

    // 2. Auto-Stock for Today
    const autoBtn = e.target.closest('[data-mkt-autostock]');
    if (autoBtn) {
      SFX.unlock();
      const autoPlan = computeAutoStockPlan(cuisine, slot, gridEval, dishMap);
      if (autoPlan.plan.length === 0) return true;

      let spent = 0;
      let added = 0;
      // Buy in priority order: protein -> dry -> produce -> drinks, 1 crate at a time if cash is tight
      if (slot.cash >= autoPlan.totalCost) {
        for (const item of autoPlan.plan) {
          const res = buyCrates(slot, item.bucket, item.servings, gridEval);
          if (res.ok) {
            spent += res.cost;
            added += res.servings;
          }
        }
      } else {
        // Partial affordable auto-stock: round-robin 1 crate at a time across missing buckets
        const remaining = autoPlan.plan.map((p) => ({ bucket: p.bucket, cratesLeft: p.crates }));
        let progressed = true;
        while (progressed) {
          progressed = false;
          for (const item of remaining) {
            if (item.cratesLeft <= 0) continue;
            const res = buyCrates(slot, item.bucket, CRATE_SIZE, gridEval);
            if (res.ok) {
              item.cratesLeft -= 1;
              spent += res.cost;
              added += res.servings;
              progressed = true;
            }
          }
        }
      }

      if (added > 0) {
        if (SFX.crateBuy) SFX.crateBuy(); else SFX.cash(2);
        saveState();
        rerender();
        showToast(`⚡ Auto-Stocked +${added} servings (-$${spent})!`);
      } else {
        SFX.gridConflict();
        showToast('💸 Not enough cash to buy crates!');
      }
      return true;
    }

    // 3. Emergency Starter Crate (Bankruptcy Safety Net)
    const emergBtn = e.target.closest('[data-mkt-emergency]');
    if (emergBtn) {
      if (!needsEmergencyCrate(cuisine, slot, dishMap)) return true;
      SFX.unlock();
      if (SFX.crateBuy) SFX.crateBuy(); else SFX.upgrade();
      claimEmergencyCrate(slot, gridEval);
      saveState();
      rerender();
      showToast('🤝 Supplier Tab! +4 starter servings delivered ($0)');
      return true;
    }

    return false;
  }

  window.OUB_MARKET = {
    CRATE_SIZE,
    BUCKET_ORDER,
    BUCKET_DEFS,
    CROWD_FORECASTS,
    FORECAST_MAP,
    getCrateMeta,
    getForecast,
    isColdSide,
    getRequiredStations,
    getMissingStations,
    isDishEquipmentReady,
    getStationLabel,
    getPausedDishesSummary,
    getDishCrateCost,
    getStock,
    getExpiringTonight,
    getFreshnessDays,
    addStock,
    consumeStock,
    canMakeDish,
    getMissingBucketsForDish,
    canServeAnyDish,
    consumeForItems,
    runOvernightSpoilage,
    createStarterPantry,
    rollDailyMarket,
    ensureSlotMarket,
    getCratePrice,
    getCrateTag,
    buyCrates,
    computeAutoStockPlan,
    needsEmergencyCrate,
    claimEmergencyCrate,
    renderMorningClipboard,
    renderMenuDishBadges,
    renderPantryTicker,
    renderReceiptPnL,
    handleClick
  };
})();

/* Order Up — Spatial Kitchen Blueprint & Feng Shui Flow Engine (v2.0.0)
 * Standalone zero-CDN module exposing window.OUB_GRID.
 * Handles polyomino stations, 90° rotation, 4-dir BFS walkway & footstep pathfinding,
 * Green Synergy / Red Conflict evaluator, tier migration, and portrait touch UI.
 */
(() => {
  'use strict';

  /* =====================================================================
     1. TIER ARCHITECTURE & FLOOR PLANS (TIERS 1-5)
     ===================================================================== */
  const TIER_CONFIGS = {
    1: {
      tier: 1,
      label: 'Food Truck / Cart',
      cols: 5,
      rows: 3,
      baseOrders: 5,
      passWindow: { col: 2, row: 0 },
      diningDoor: null,
      pillars: [],
      backDoor: null
    },
    2: {
      tier: 2,
      label: 'Counter / Diner',
      cols: 5,
      rows: 4,
      baseOrders: 5,
      passWindow: { col: 2, row: 0 },
      diningDoor: { col: 4, row: 1 },
      pillars: [],
      backDoor: null
    },
    3: {
      tier: 3,
      label: 'Neighborhood Joint',
      cols: 6,
      rows: 5,
      baseOrders: 6,
      passWindow: { col: 2, row: 0 },
      diningDoor: { col: 5, row: 1 },
      pillars: [{ col: 3, row: 2 }],
      backDoor: { col: 1, row: 4 }
    },
    4: {
      tier: 4,
      label: 'Upscale Bistro',
      cols: 6,
      rows: 6,
      baseOrders: 6,
      passWindow: { col: 2, row: 0 },
      diningDoor: { col: 5, row: 1 },
      pillars: [{ col: 2, row: 3 }, { col: 4, row: 4 }],
      backDoor: { col: 1, row: 5 }
    },
    5: {
      tier: 5,
      label: '5-Star Flagship',
      cols: 7,
      rows: 6,
      baseOrders: 7,
      passWindow: { col: 3, row: 0 },
      diningDoor: { col: 6, row: 1 },
      pillars: [{ col: 2, row: 2 }, { col: 4, row: 4 }],
      backDoor: { col: 1, row: 5 }
    }
  };

  function getTierConfig(tier) {
    const t = Math.min(5, Math.max(1, Number(tier) || 1));
    return TIER_CONFIGS[t];
  }

  function getBaseOrders(tier) {
    return getTierConfig(tier).baseOrders;
  }

  /* =====================================================================
     2. POLYOMINO EQUIPMENT ARCHETYPES (CUISINE-SKINNED)
     ===================================================================== */
  const STATION_DEFS = [
    {
      id: 'fridge',
      shape: [[0, 0]],
      shapeLabel: '1×1',
      tags: ['cold'],
      category: 'cold',
      required: true,
      starter: true,
      tierReq: 1,
      cost: 0,
      tip: 'Link to Prep (+14). Keep away from Hot cookers (-20 Heat Leak)!',
      skins: {
        american: { name: 'Reach-In Fridge', short: 'Fridge', icon: '🧊' },
        mexican:  { name: 'Chilled Prep Cooler', short: 'Cooler', icon: '🧊' },
        italian:  { name: 'Cold Larder', short: 'Larder', icon: '🧊' },
        pizza:    { name: 'Dough Proof Fridge', short: 'Fridge', icon: '🧊' },
        japanese: { name: 'Sushi Cold Case', short: 'Cold Case', icon: '🧊' },
        icecream: { name: 'Scoop Freezer', short: 'Freezer', icon: '❄️' }
      }
    },
    {
      id: 'prep',
      shape: [[0, 0], [1, 0]],
      shapeLabel: '1×2',
      tags: ['prep'],
      category: 'prep',
      required: true,
      starter: true,
      tierReq: 1,
      cost: 0,
      tip: 'Bridge Cold (+14) to Hot (+14). Loves being next to Sink (+10).',
      skins: {
        american: { name: 'Prep Table', short: 'Prep', icon: '🔪' },
        mexican:  { name: 'Salsa & Prep Bench', short: 'Prep', icon: '🔪' },
        italian:  { name: 'Pasta Bench', short: 'Bench', icon: '🔪' },
        pizza:    { name: 'Dough Bench', short: 'Dough', icon: '🫓' },
        japanese: { name: 'Cedar Board', short: 'Cedar', icon: '🍣' },
        icecream: { name: 'Toppings Bar', short: 'Toppings', icon: '🍒' }
      }
    },
    {
      id: 'cooker',
      shape: [[0, 0], [1, 0]],
      shapeLabel: '1×2',
      tags: ['hot'],
      category: 'hot',
      required: true,
      starter: true,
      tierReq: 1,
      cost: 0,
      tip: 'Touch Prep (+14) & stay by Pass (+14). Keep off Cold (-20), Sink (-15) & Door (-12).',
      skins: {
        american: { name: 'Flat-Top Grill', short: 'Grill', icon: '🔥' },
        mexican:  { name: 'Plancha Grill', short: 'Plancha', icon: '🔥' },
        italian:  { name: 'Pasta Range', short: 'Range', icon: '🔥' },
        pizza:    { name: 'Brick Oven', short: 'Oven', icon: '🧱' },
        japanese: { name: 'Yakitori Range', short: 'Yakitori', icon: '🔥' },
        icecream: { name: 'Waffle Iron', short: 'Waffle', icon: '🧇' }
      }
    },
    {
      id: 'sink',
      shape: [[0, 0]],
      shapeLabel: '1×1',
      tags: ['water'],
      category: 'water',
      required: true,
      starter: true,
      tierReq: 1,
      cost: 0,
      tip: 'Touch Prep (+10), Trash (+6) & Dish Pit (+8). Keep off Hot cookers (-15 Splash Hazard)!',
      skins: {
        american: { name: 'Prep & Wash Sink', short: 'Sink', icon: '🚰' },
        mexican:  { name: 'Prep & Wash Sink', short: 'Sink', icon: '🚰' },
        italian:  { name: 'Prep & Wash Sink', short: 'Sink', icon: '🚰' },
        pizza:    { name: 'Prep & Wash Sink', short: 'Sink', icon: '🚰' },
        japanese: { name: 'Prep & Wash Sink', short: 'Sink', icon: '🚰' },
        icecream: { name: 'Scoop & Wash Sink', short: 'Sink', icon: '🚰' }
      }
    },
    {
      id: 'trash',
      shape: [[0, 0]],
      shapeLabel: '1×1',
      tags: ['waste', 'trash'],
      category: 'trash',
      required: true,
      starter: true,
      tierReq: 1,
      cost: 0,
      tip: 'Touch Prep (+8), Sink (+6), or Back Door (+8 T3+). Avoid Pass/Door (-18) & Hot (-12)!',
      skins: {
        american: { name: 'Trash Can', short: 'Trash', icon: '🗑️' },
        mexican:  { name: 'Trash Can', short: 'Trash', icon: '🗑️' },
        italian:  { name: 'Kitchen Bin', short: 'Trash', icon: '🗑️' },
        pizza:    { name: 'Trash Can', short: 'Trash', icon: '🗑️' },
        japanese: { name: 'Kitchen Bin', short: 'Trash', icon: '🗑️' },
        icecream: { name: 'Trash Can', short: 'Trash', icon: '🗑️' }
      }
    },
    {
      id: 'drink_bar',
      shape: [[0, 0]],
      shapeLabel: '1×1',
      tags: ['drink'],
      category: 'drink',
      required: false,
      starter: false,
      tierReq: 1,
      cost: 120,
      shopDesc: 'Place within 2 tiles of Pass Window or Dining Door for +10% Flow.',
      tip: 'Place within 2 tiles of Pass Window or Dining Door (+10).',
      skins: {
        american: { name: 'Soda Fountain', short: 'Drinks', icon: '🥤' },
        mexican:  { name: 'Agua Fresca Bar', short: 'Fresca', icon: '🍹' },
        italian:  { name: 'Espresso Machine', short: 'Espresso', icon: '☕' },
        pizza:    { name: 'Soda & Draft Tap', short: 'Drinks', icon: '🥤' },
        japanese: { name: 'Boba & Tea Tap', short: 'Boba Tap', icon: '🧋' },
        icecream: { name: 'Milkshake Spinner', short: 'Shakes', icon: '🥤' }
      }
    },
    {
      id: 'l_counter',
      shape: [[0, 0], [1, 0], [0, 1]],
      shapeLabel: 'L-Shape',
      tags: ['prep', 'bridge'],
      category: 'bridge',
      required: false,
      starter: false,
      tierReq: 2,
      cost: 280,
      shopDesc: 'Insulated 3-tile Prep bridge: touch both Cold & Hot without Heat Leak (+12% Flow!).',
      tip: 'Insulated Bridge (+12): touch Cold AND Hot while Cold & Hot stay apart!',
      skins: {
        american: { name: 'L-Corner Counter', short: 'L-Counter', icon: '📐' },
        mexican:  { name: 'L-Tortilla Counter', short: 'L-Counter', icon: '📐' },
        italian:  { name: 'Marble L-Counter', short: 'L-Counter', icon: '📐' },
        pizza:    { name: 'Makeline L-Counter', short: 'L-Counter', icon: '📐' },
        japanese: { name: 'Hinoki L-Counter', short: 'L-Counter', icon: '📐' },
        icecream: { name: 'Sundae L-Counter', short: 'L-Counter', icon: '📐' }
      }
    },
    {
      id: 'secondary_cook',
      shape: [[0, 0], [1, 0]],
      shapeLabel: '1×2',
      tags: ['hot', 'fryer'],
      category: 'hot',
      required: false,
      starter: false,
      tierReq: 2,
      cost: 420,
      shopDesc: 'Extra hot line station for flexible Pass/Prep layouts. Avoid Cold, Sink & Door.',
      tip: 'Hot line station: links with Prep & Pass, avoid Cold/Sink/Door/Trash.',
      skins: {
        american: { name: 'Deep Fryer', short: 'Fryer', icon: '🍟' },
        mexican:  { name: 'Churro & Taco Fryer', short: 'Fryer', icon: '🍳' },
        italian:  { name: 'Risotto & Wood Oven', short: 'Wood Oven', icon: '🍲' },
        pizza:    { name: 'Wood Deck Oven', short: 'Wood Oven', icon: '🔥' },
        japanese: { name: 'Broth Boiler', short: 'Boiler', icon: '🍜' },
        icecream: { name: 'Crepe Iron', short: 'Crepes', icon: '🥞' }
      }
    },
    {
      id: 'dish_pit',
      shape: [[0, 0]],
      shapeLabel: '1×1',
      tags: ['waste', 'dishes'],
      category: 'waste',
      required: false,
      starter: false,
      tierReq: 2,
      cost: 240,
      shopDesc: 'Dirty-dish station: touch Sink (+8% Flow & faster dish scrub), keep off Pass/Door (-18).',
      tip: 'Touch Sink (+8 & speeds up nightly Clean Dishes!). Avoid Pass & Door (-18 Funk Zone)!',
      skins: {
        american: { name: 'Dish Pit', short: 'Dish Pit', icon: '🍽️' },
        mexican:  { name: 'Dish Pit', short: 'Dish Pit', icon: '🍽️' },
        italian:  { name: 'Dish Pit', short: 'Dish Pit', icon: '🍽️' },
        pizza:    { name: 'Dish Pit', short: 'Dish Pit', icon: '🍽️' },
        japanese: { name: 'Dish Pit', short: 'Dish Pit', icon: '🍽️' },
        icecream: { name: 'Dish Pit', short: 'Dish Pit', icon: '🍽️' }
      }
    },
    {
      id: 'walkin',
      shape: [[0, 0], [1, 0], [0, 1], [1, 1]],
      shapeLabel: '2×2',
      tags: ['cold', 'walkin'],
      category: 'cold',
      required: false,
      starter: false,
      tierReq: 3,
      cost: 850,
      shopDesc: 'Chunky 2×2 cooler puzzle piece. Touch Prep for +10% Flow & cold-chain power!',
      tip: 'Touch Prep (+10) & L-Counter (+12 bridge). Keep away from Hot (-20)!',
      skins: {
        american: { name: 'Walk-In Cooler', short: 'Walk-In', icon: '❄️' },
        mexican:  { name: 'Walk-In Cooler', short: 'Walk-In', icon: '❄️' },
        italian:  { name: 'Walk-In Cellar', short: 'Walk-In', icon: '❄️' },
        pizza:    { name: 'Dough Walk-In', short: 'Walk-In', icon: '❄️' },
        japanese: { name: 'Fish Walk-In', short: 'Walk-In', icon: '❄️' },
        icecream: { name: 'Blast Freezer', short: 'Walk-In', icon: '❄️' }
      }
    }
  ];

  const STATION_MAP = Object.fromEntries(STATION_DEFS.map((s) => [s.id, s]));
  const REQUIRED_IDS = STATION_DEFS.filter((s) => s.required).map((s) => s.id);
  const STARTER_IDS = STATION_DEFS.filter((s) => s.starter).map((s) => s.id);

  function getStationSkin(stationId, cuisineId) {
    const def = STATION_MAP[stationId];
    if (!def) return { name: stationId, short: stationId, icon: '📦' };
    return def.skins[cuisineId] || def.skins.american;
  }

  /* =====================================================================
     3. POLYOMINO GEOMETRY & COLLISION HELPERS
     ===================================================================== */
  function normalizeShape(cells) {
    let minC = Infinity;
    let minR = Infinity;
    for (const [c, r] of cells) {
      if (c < minC) minC = c;
      if (r < minR) minR = r;
    }
    return cells.map(([c, r]) => [c - minC, r - minR]);
  }

  function getRotatedShape(stationId, rot) {
    const def = STATION_MAP[stationId];
    if (!def) return [[0, 0]];
    const r = ((Number(rot) || 0) % 4 + 4) % 4;
    let pts = def.shape.map(([c, y]) => [c, y]);
    for (let i = 0; i < r; i++) {
      pts = pts.map(([c, y]) => [-y, c]);
    }
    return normalizeShape(pts);
  }

  function getPlacedCells(stationId, col, row, rot) {
    return getRotatedShape(stationId, rot).map(([dc, dr]) => [col + dc, row + dr]);
  }

  function cellKey(c, r) {
    return `${c},${r}`;
  }

  function manhattan(c1, r1, c2, r2) {
    return Math.abs(c1 - c2) + Math.abs(r1 - r2);
  }

  function isPillar(cfg, c, r) {
    return cfg.pillars.some((p) => p.col === c && p.row === r);
  }

  function isPassTile(cfg, c, r) {
    return cfg.passWindow.col === c && cfg.passWindow.row === r;
  }

  function isDoorTile(cfg, c, r) {
    return !!(cfg.diningDoor && cfg.diningDoor.col === c && cfg.diningDoor.row === r);
  }

  function checkPlacement(cfg, placedList, stationId, col, row, rot, ignoreId) {
    const cells = getPlacedCells(stationId, col, row, rot);
    const occupied = new Map();
    for (const p of placedList) {
      if (p.id === ignoreId) continue;
      for (const [oc, or] of getPlacedCells(p.id, p.col, p.row, p.rot)) {
        occupied.set(cellKey(oc, or), p.id);
      }
    }
    for (const [c, r] of cells) {
      if (c < 0 || c >= cfg.cols || r < 0 || r >= cfg.rows) {
        return { ok: false, reason: 'Out of bounds — try rotating!' };
      }
      if (isPassTile(cfg, c, r)) {
        return { ok: false, reason: 'Keep the Pass Window floor clear!' };
      }
      if (isDoorTile(cfg, c, r)) {
        return { ok: false, reason: 'Keep the Dining Door zone clear!' };
      }
      if (isPillar(cfg, c, r)) {
        return { ok: false, reason: 'Blocked by Structural Pillar!' };
      }
      if (occupied.has(cellKey(c, r))) {
        return { ok: false, reason: 'Space already occupied!' };
      }
    }
    return { ok: true, cells };
  }

  /* =====================================================================
     4. STARTER LAYOUTS, MIGRATION & TIER-UPGRADE SAFETY
     ===================================================================== */
  function getBaselineStarterPlacements(tier) {
    const t = Math.min(5, Math.max(1, Number(tier) || 1));
    if (t === 1) {
      // 5x3, Pass (2,0): Valid, 0 conflicts, open walkway + room to optimize!
      return [
        { id: 'prep', col: 0, row: 0, rot: 0 },
        { id: 'cooker', col: 3, row: 0, rot: 0 },
        { id: 'fridge', col: 0, row: 2, rot: 0 },
        { id: 'trash', col: 3, row: 2, rot: 0 },
        { id: 'sink', col: 4, row: 2, rot: 0 }
      ];
    }
    if (t === 2) {
      // 5x4, Pass (2,0), Door (4,1)
      return [
        { id: 'prep', col: 0, row: 0, rot: 0 },
        { id: 'cooker', col: 1, row: 2, rot: 0 },
        { id: 'fridge', col: 0, row: 3, rot: 0 },
        { id: 'sink', col: 3, row: 3, rot: 0 },
        { id: 'trash', col: 4, row: 3, rot: 0 }
      ];
    }
    if (t === 3) {
      // 6x5, Pass (2,0), Door (5,1), Pillar (3,2), Back Door (1,4)
      return [
        { id: 'prep', col: 0, row: 0, rot: 0 },
        { id: 'cooker', col: 3, row: 0, rot: 0 },
        { id: 'fridge', col: 0, row: 3, rot: 0 },
        { id: 'trash', col: 2, row: 4, rot: 0 },
        { id: 'sink', col: 4, row: 4, rot: 0 }
      ];
    }
    if (t === 4) {
      // 6x6, Pass (2,0), Door (5,1), Pillars (2,3),(4,4), Back Door (1,5)
      return [
        { id: 'prep', col: 0, row: 0, rot: 0 },
        { id: 'cooker', col: 3, row: 0, rot: 0 },
        { id: 'fridge', col: 0, row: 4, rot: 0 },
        { id: 'trash', col: 2, row: 5, rot: 0 },
        { id: 'sink', col: 5, row: 5, rot: 0 }
      ];
    }
    // Tier 5: 7x6, Pass (3,0), Door (6,1), Pillars (2,2),(4,4), Back Door (1,5)
    return [
      { id: 'prep', col: 0, row: 0, rot: 0 },
      { id: 'cooker', col: 4, row: 0, rot: 0 },
      { id: 'fridge', col: 0, row: 4, rot: 0 },
      { id: 'trash', col: 2, row: 5, rot: 0 },
      { id: 'sink', col: 5, row: 5, rot: 0 }
    ];
  }

  function createStarterGrid(tier) {
    return {
      owned: STARTER_IDS.slice(),
      placed: getBaselineStarterPlacements(tier)
    };
  }

  function findNearestValidAnchor(cfg, placedList, stationId, prefCol, prefRow, prefRot) {
    let best = null;
    let bestDist = Infinity;
    const rots = [prefRot, (prefRot + 1) % 4, (prefRot + 2) % 4, (prefRot + 3) % 4];
    for (const rot of rots) {
      for (let r = 0; r < cfg.rows; r++) {
        for (let c = 0; c < cfg.cols; c++) {
          const chk = checkPlacement(cfg, placedList, stationId, c, r, rot, null);
          if (!chk.ok) continue;
          const testList = placedList.concat([{ id: stationId, col: c, row: r, rot }]);
          const bfs = computeWalkwayBFS(cfg, testList);
          if (bfs.blockedIds.length > 0 || (cfg.diningDoor && !bfs.diningDoorReachable)) continue;
          const d = manhattan(c, r, prefCol, prefRow) + (rot === prefRot ? 0 : 0.5);
          if (d < bestDist) {
            bestDist = d;
            best = { id: stationId, col: c, row: r, rot };
          }
        }
      }
    }
    return best;
  }

  function findSafeTrashAnchor(cfg, placedList) {
    const hotCells = [];
    const prepCells = [];
    const sinkCells = [];
    for (const p of placedList) {
      const def = STATION_MAP[p.id];
      if (!def) continue;
      const cells = getPlacedCells(p.id, p.col, p.row, p.rot);
      if (def.tags.includes('hot')) hotCells.push(...cells);
      if (def.tags.includes('prep')) prepCells.push(...cells);
      if (def.tags.includes('water')) sinkCells.push(...cells);
    }

    let bestSpot = null;
    let bestScore = -Infinity;
    for (let r = 0; r < cfg.rows; r++) {
      for (let c = 0; c < cfg.cols; c++) {
        const chk = checkPlacement(cfg, placedList, 'trash', c, r, 0, null);
        if (!chk.ok) continue;
        const testList = placedList.concat([{ id: 'trash', col: c, row: r, rot: 0 }]);
        const bfs = computeWalkwayBFS(cfg, testList);
        if (bfs.blockedIds.length > 0 || (cfg.diningDoor && !bfs.diningDoorReachable)) continue;

        let score = 0;
        const nearPass = manhattan(c, r, cfg.passWindow.col, cfg.passWindow.row) <= 1;
        const nearDoor = cfg.diningDoor && manhattan(c, r, cfg.diningDoor.col, cfg.diningDoor.row) <= 1;
        const nearHot = hotCells.some(([hc, hr]) => manhattan(c, r, hc, hr) === 1);
        if (nearPass || nearDoor) score -= 100;
        if (nearHot) score -= 80;
        if (prepCells.some(([pc, pr]) => manhattan(c, r, pc, pr) === 1)) score += 8;
        if (sinkCells.some(([sc, sr]) => manhattan(c, r, sc, sr) === 1)) score += 6;
        if (cfg.backDoor && manhattan(c, r, cfg.backDoor.col, cfg.backDoor.row) <= 1) score += 8;
        // Slight preference for lower/back rows when tied
        score += r * 0.25;
        if (score > bestScore) {
          bestScore = score;
          bestSpot = { id: 'trash', col: c, row: r, rot: 0 };
        }
      }
    }
    return bestSpot;
  }

  function ensureKitchenGrid(slot) {
    const tier = Math.min(5, Math.max(1, Number(slot && slot.tier) || 1));
    const cfg = getTierConfig(tier);
    if (!slot.kitchenGrid || typeof slot.kitchenGrid !== 'object') {
      slot.kitchenGrid = createStarterGrid(tier);
      return { displaced: [], reanchored: [] };
    }
    const g = slot.kitchenGrid;
    const rawOwned = Array.isArray(g.owned) ? g.owned : [];
    const ownedSet = new Set(STARTER_IDS);
    for (const id of rawOwned) {
      if (STATION_MAP[id]) ownedSet.add(id);
    }
    g.owned = Array.from(ownedSet);

    if (!Array.isArray(g.placed)) {
      g.placed = getBaselineStarterPlacements(tier);
      return { displaced: [], reanchored: [] };
    }

    // Validate every placed station against current tier bounds, pillars & doors
    const kept = [];
    const needReanchor = [];
    const seen = new Set();
    for (const entry of g.placed) {
      if (!entry || !STATION_MAP[entry.id] || !ownedSet.has(entry.id) || seen.has(entry.id)) continue;
      seen.add(entry.id);
      const col = Math.floor(Number(entry.col) || 0);
      const row = Math.floor(Number(entry.row) || 0);
      const rot = ((Math.floor(Number(entry.rot) || 0) % 4) + 4) % 4;
      const chk = checkPlacement(cfg, kept, entry.id, col, row, rot, null);
      if (chk.ok) {
        kept.push({ id: entry.id, col, row, rot });
      } else {
        needReanchor.push({ id: entry.id, col, row, rot });
      }
    }

    const displaced = [];
    const reanchored = [];
    for (const item of needReanchor) {
      const alt = findNearestValidAnchor(cfg, kept, item.id, item.col, item.row, item.rot);
      if (alt) {
        kept.push(alt);
        reanchored.push(item.id);
      } else {
        // Safely stays in g.owned (moves to tray instead of deleting)
        displaced.push(item.id);
      }
    }

    // v2.2.0 migration: safely auto-place mandatory Trash Can on a reachable non-conflicting tile
    // if missing from an existing saved layout (never trapping stations or wiping layouts).
    if (!seen.has('trash') && !kept.some((p) => p.id === 'trash')) {
      const trashSpot = findSafeTrashAnchor(cfg, kept);
      if (trashSpot) {
        kept.push(trashSpot);
        reanchored.push('trash');
      }
    }

    g.placed = kept;
    return { displaced, reanchored };
  }

  function resetToBaseline(slot) {
    ensureKitchenGrid(slot);
    const tier = Math.min(5, Math.max(1, Number(slot.tier) || 1));
    const cfg = getTierConfig(tier);
    const placed = getBaselineStarterPlacements(tier).map((p) => Object.assign({}, p));
    const placedIds = new Set(placed.map((p) => p.id));

    // Try to place any extra owned stations cleanly without blocking walkway; rest stay in Tray
    for (const id of slot.kitchenGrid.owned) {
      if (placedIds.has(id)) continue;
      const spot = findNearestValidAnchor(cfg, placed, id, cfg.cols - 1, cfg.rows - 1, 0);
      if (spot) {
        placed.push(spot);
        placedIds.add(id);
      }
    }
    slot.kitchenGrid.placed = placed;
  }

  /* =====================================================================
     5. WALKWAY BFS & FENG SHUI FLOW ENGINE
     ===================================================================== */
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  function computeWalkwayBFS(cfg, placedList) {
    const occupied = new Map(); // cellKey -> stationId
    const stationCells = new Map(); // stationId -> [[c,r], ...]
    for (const p of placedList) {
      const cells = getPlacedCells(p.id, p.col, p.row, p.rot);
      stationCells.set(p.id, cells);
      for (const [c, r] of cells) {
        occupied.set(cellKey(c, r), p.id);
      }
    }

    const pillarSet = new Set(cfg.pillars.map((p) => cellKey(p.col, p.row)));
    const isWalkable = (c, r) => (
      c >= 0 && c < cfg.cols && r >= 0 && r < cfg.rows &&
      !pillarSet.has(cellKey(c, r)) &&
      !occupied.has(cellKey(c, r))
    );

    const startKey = cellKey(cfg.passWindow.col, cfg.passWindow.row);
    const reachable = new Set();
    const distFromPass = new Map();

    if (isWalkable(cfg.passWindow.col, cfg.passWindow.row)) {
      const q = [[cfg.passWindow.col, cfg.passWindow.row]];
      reachable.add(startKey);
      distFromPass.set(startKey, 0);
      let head = 0;
      while (head < q.length) {
        const [cx, cy] = q[head++];
        const d = distFromPass.get(cellKey(cx, cy));
        for (const [dx, dy] of DIRS) {
          const nx = cx + dx;
          const ny = cy + dy;
          const nk = cellKey(nx, ny);
          if (!reachable.has(nk) && isWalkable(nx, ny)) {
            reachable.add(nk);
            distFromPass.set(nk, d + 1);
            q.push([nx, ny]);
          }
        }
      }
    }

    const blockedIds = [];
    const stationAdjWalk = new Map();
    for (const p of placedList) {
      const cells = stationCells.get(p.id) || [];
      const adj = new Set();
      for (const [c, r] of cells) {
        for (const [dx, dy] of DIRS) {
          const nk = cellKey(c + dx, r + dy);
          if (reachable.has(nk)) adj.add(nk);
        }
      }
      stationAdjWalk.set(p.id, adj);
      if (adj.size === 0) blockedIds.push(p.id);
    }

    const hasDiningDoor = !!cfg.diningDoor;
    const diningDoorKey = hasDiningDoor ? cellKey(cfg.diningDoor.col, cfg.diningDoor.row) : null;
    const diningDoorReachable = !hasDiningDoor || reachable.has(diningDoorKey);
    const diningDoorDist = (hasDiningDoor && diningDoorReachable) ? distFromPass.get(diningDoorKey) : null;

    return {
      occupied,
      stationCells,
      reachable,
      distFromPass,
      blockedIds,
      stationAdjWalk,
      hasDiningDoor,
      diningDoorReachable,
      diningDoorDist,
      isWalkable
    };
  }

  function bfsDistancesFrom(cfg, isWalkable, startC, startR) {
    const dist = new Map();
    const sk = cellKey(startC, startR);
    if (!isWalkable(startC, startR)) return dist;
    dist.set(sk, 0);
    const q = [[startC, startR]];
    let head = 0;
    while (head < q.length) {
      const [cx, cy] = q[head++];
      const d = dist.get(cellKey(cx, cy));
      for (const [dx, dy] of DIRS) {
        const nx = cx + dx;
        const ny = cy + dy;
        const nk = cellKey(nx, ny);
        if (!dist.has(nk) && isWalkable(nx, ny)) {
          dist.set(nk, d + 1);
          q.push([nx, ny]);
        }
      }
    }
    return dist;
  }

  function findSharedEdge(cellsA, cellsB) {
    for (const [c1, r1] of cellsA) {
      for (const [c2, r2] of cellsB) {
        if (manhattan(c1, r1, c2, r2) === 1) {
          return {
            cells: [[c1, r1], [c2, r2]],
            mid: [(c1 + c2 + 1) / 2, (r1 + r2 + 1) / 2]
          };
        }
      }
    }
    return null;
  }

  function findClosestTileEdge(cellsA, point) {
    let best = null;
    let bestD = Infinity;
    for (const [c1, r1] of cellsA) {
      const d = manhattan(c1, r1, point.col, point.row);
      if (d < bestD) {
        bestD = d;
        best = {
          dist: d,
          cells: [[c1, r1], [point.col, point.row]],
          mid: [(c1 + point.col + 1) / 2, (r1 + point.row + 1) / 2]
        };
      }
    }
    return best;
  }

  function mapFlowToBonusOrders(flowScore) {
    if (flowScore >= 95) return 4;
    if (flowScore >= 80) return 3;
    if (flowScore >= 60) return 2;
    if (flowScore >= 35) return 1;
    return 0;
  }

  function evaluate(slot) {
    const tier = Math.min(5, Math.max(1, Number(slot && slot.tier) || 1));
    const cfg = getTierConfig(tier);
    const grid = (slot && slot.kitchenGrid) ? slot.kitchenGrid : createStarterGrid(tier);
    const placed = Array.isArray(grid.placed) ? grid.placed : [];
    const placedMap = new Map(placed.map((p) => [p.id, p]));

    const missingRequired = REQUIRED_IDS.filter((id) => !placedMap.has(id));
    const bfs = computeWalkwayBFS(cfg, placed);
    const valid = missingRequired.length === 0 && bfs.blockedIds.length === 0 && bfs.diningDoorReachable;

    const byTag = (tag) => placed.filter((p) => {
      const def = STATION_MAP[p.id];
      return def && def.tags.includes(tag);
    });

    const coldStations = byTag('cold');
    const prepStations = byTag('prep');
    const hotStations = byTag('hot');
    const waterStations = byTag('water');
    const drinkStations = byTag('drink');
    const wasteStations = byTag('waste');
    const trashStations = byTag('trash');
    const dishStations = byTag('dishes');
    const hasWalkin = placedMap.has('walkin');

    const links = [];
    const conflicts = [];
    let rawScore = 0;

    // --- 1. RED CONFLICTS (evaluated first so bridge knows hasHeatLeak) ---
    let hasHeatLeak = false;
    for (const cSt of coldStations) {
      const cCells = bfs.stationCells.get(cSt.id);
      for (const hSt of hotStations) {
        const edge = findSharedEdge(cCells, bfs.stationCells.get(hSt.id));
        if (edge) {
          hasHeatLeak = true;
          rawScore -= 20;
          conflicts.push({
            id: `heat_leak_${cSt.id}_${hSt.id}`,
            code: 'heat_leak',
            label: 'Heat Leak (Cold + Hot)',
            delta: -20,
            cells: edge.cells,
            mid: edge.mid
          });
        }
      }
    }

    for (const wSt of waterStations) {
      const wCells = bfs.stationCells.get(wSt.id);
      for (const hSt of hotStations) {
        const edge = findSharedEdge(wCells, bfs.stationCells.get(hSt.id));
        if (edge) {
          rawScore -= 15;
          conflicts.push({
            id: `splash_${wSt.id}_${hSt.id}`,
            code: 'splash_hazard',
            label: 'Splash Hazard (Sink + Hot)',
            delta: -15,
            cells: edge.cells,
            mid: edge.mid
          });
        }
      }
    }

    for (const dSt of wasteStations) {
      const dCells = bfs.stationCells.get(dSt.id);
      const wasteName = dSt.id === 'trash' ? 'Trash' : 'Dish Pit';
      const nearPass = findClosestTileEdge(dCells, cfg.passWindow);
      const nearDoor = cfg.diningDoor ? findClosestTileEdge(dCells, cfg.diningDoor) : null;
      if (nearPass && nearPass.dist <= 1) {
        rawScore -= 18;
        conflicts.push({
          id: `funk_pass_${dSt.id}`,
          code: 'funk_zone',
          label: `Funk Zone (${wasteName} by Pass)`,
          delta: -18,
          cells: nearPass.cells,
          mid: nearPass.mid
        });
      } else if (nearDoor && nearDoor.dist <= 1) {
        rawScore -= 18;
        conflicts.push({
          id: `funk_door_${dSt.id}`,
          code: 'funk_zone',
          label: `Funk Zone (${wasteName} by Door)`,
          delta: -18,
          cells: nearDoor.cells,
          mid: nearDoor.mid
        });
      }
    }

    // Melted Bin / Fire Hazard (-12): trash orthogonally touching any hot station
    for (const tSt of trashStations) {
      const tCells = bfs.stationCells.get(tSt.id);
      for (const hSt of hotStations) {
        const edge = findSharedEdge(tCells, bfs.stationCells.get(hSt.id));
        if (edge) {
          rawScore -= 12;
          conflicts.push({
            id: `melted_bin_${tSt.id}_${hSt.id}`,
            code: 'melted_bin',
            label: 'Melted Bin (Trash + Hot)',
            delta: -12,
            cells: edge.cells,
            mid: edge.mid
          });
        }
      }
    }

    if (cfg.diningDoor) {
      for (const hSt of hotStations) {
        const nearDoor = findClosestTileEdge(bfs.stationCells.get(hSt.id), cfg.diningDoor);
        if (nearDoor && nearDoor.dist <= 1) {
          rawScore -= 12;
          conflicts.push({
            id: `door_jam_${hSt.id}`,
            code: 'doorway_jam',
            label: 'Doorway Jam (Hot by Door)',
            delta: -12,
            cells: nearDoor.cells,
            mid: nearDoor.mid
          });
        }
      }
    }

    // --- 2. GREEN SYNERGIES: GOLDEN LINE LINKS ---
    let coldPrepEdge = null;
    for (const cSt of coldStations) {
      for (const pSt of prepStations) {
        const edge = findSharedEdge(bfs.stationCells.get(cSt.id), bfs.stationCells.get(pSt.id));
        if (edge) {
          coldPrepEdge = edge;
          break;
        }
      }
      if (coldPrepEdge) break;
    }
    if (coldPrepEdge) {
      rawScore += 14;
      links.push({
        id: 'golden_cold_prep',
        label: 'Cold → Prep Link',
        delta: 14,
        cells: coldPrepEdge.cells,
        mid: coldPrepEdge.mid
      });
    }

    let prepHotEdge = null;
    for (const pSt of prepStations) {
      for (const hSt of hotStations) {
        const edge = findSharedEdge(bfs.stationCells.get(pSt.id), bfs.stationCells.get(hSt.id));
        if (edge) {
          prepHotEdge = edge;
          break;
        }
      }
      if (prepHotEdge) break;
    }
    if (prepHotEdge) {
      rawScore += 14;
      links.push({
        id: 'golden_prep_hot',
        label: 'Prep → Hot Link',
        delta: 14,
        cells: prepHotEdge.cells,
        mid: prepHotEdge.mid
      });
    }

    let hotPassEdge = null;
    for (const hSt of hotStations) {
      const nearPass = findClosestTileEdge(bfs.stationCells.get(hSt.id), cfg.passWindow);
      if (nearPass && nearPass.dist <= 1) {
        hotPassEdge = nearPass;
        break;
      }
    }
    if (hotPassEdge) {
      rawScore += 14;
      links.push({
        id: 'golden_hot_pass',
        label: 'Hot → Pass Window',
        delta: 14,
        cells: hotPassEdge.cells,
        mid: hotPassEdge.mid
      });
    }

    // --- 3. SMART STATION PAIRINGS ---
    // Sink adjacent to Prep (+10)
    let sinkPrepEdge = null;
    for (const wSt of waterStations) {
      for (const pSt of prepStations) {
        const edge = findSharedEdge(bfs.stationCells.get(wSt.id), bfs.stationCells.get(pSt.id));
        if (edge) {
          sinkPrepEdge = edge;
          break;
        }
      }
      if (sinkPrepEdge) break;
    }
    if (sinkPrepEdge) {
      rawScore += 10;
      links.push({
        id: 'pair_sink_prep',
        label: 'Sink + Prep Access',
        delta: 10,
        cells: sinkPrepEdge.cells,
        mid: sinkPrepEdge.mid
      });
    }

    // Drink Bar within 2 tiles of Pass Window or Dining Door (+10)
    for (const drSt of drinkStations) {
      const dCells = bfs.stationCells.get(drSt.id);
      const nearPass = findClosestTileEdge(dCells, cfg.passWindow);
      const nearDoor = cfg.diningDoor ? findClosestTileEdge(dCells, cfg.diningDoor) : null;
      let chosen = null;
      if (nearPass && nearPass.dist <= 2) chosen = nearPass;
      if (nearDoor && nearDoor.dist <= 2 && (!chosen || nearDoor.dist < chosen.dist)) chosen = nearDoor;
      if (chosen) {
        rawScore += 10;
        links.push({
          id: 'pair_drink_front',
          label: 'Drink Bar Quick Serve',
          delta: 10,
          cells: chosen.cells,
          mid: [dCells[0][0] + 0.5, dCells[0][1] + 0.18]
        });
        break;
      }
    }

    // Dish Pit adjacent to Sink (+8)
    let dishSinkEdge = null;
    for (const dSt of dishStations) {
      for (const wSt of waterStations) {
        const edge = findSharedEdge(bfs.stationCells.get(dSt.id), bfs.stationCells.get(wSt.id));
        if (edge) {
          dishSinkEdge = edge;
          break;
        }
      }
      if (dishSinkEdge) break;
    }
    if (dishSinkEdge) {
      rawScore += 8;
      links.push({
        id: 'pair_dish_sink',
        label: 'Dish Pit + Sink Flow',
        delta: 8,
        cells: dishSinkEdge.cells,
        mid: dishSinkEdge.mid
      });
    }

    // Trash Can Synergies: Quick Trim Toss (+8 Prep), Easy Scrape (+6 Sink), Easy Haul (+8 Back Door T3+)
    let trashPrepEdge = null;
    let trashSinkEdge = null;
    let trashBackEdge = null;
    for (const tSt of trashStations) {
      const tCells = bfs.stationCells.get(tSt.id);
      if (!trashPrepEdge) {
        for (const pSt of prepStations) {
          const edge = findSharedEdge(tCells, bfs.stationCells.get(pSt.id));
          if (edge) { trashPrepEdge = edge; break; }
        }
      }
      if (!trashSinkEdge) {
        for (const wSt of waterStations) {
          const edge = findSharedEdge(tCells, bfs.stationCells.get(wSt.id));
          if (edge) { trashSinkEdge = edge; break; }
        }
      }
      if (!trashBackEdge && cfg.backDoor) {
        const nearBack = findClosestTileEdge(tCells, cfg.backDoor);
        if (nearBack && nearBack.dist <= 1) {
          trashBackEdge = nearBack;
        }
      }
    }
    if (trashPrepEdge) {
      rawScore += 8;
      links.push({
        id: 'pair_trash_prep',
        label: 'Quick Trim Toss (Trash + Prep)',
        delta: 8,
        cells: trashPrepEdge.cells,
        mid: trashPrepEdge.mid
      });
    }
    if (trashSinkEdge) {
      rawScore += 6;
      links.push({
        id: 'pair_trash_sink',
        label: 'Easy Scrape (Trash + Sink)',
        delta: 6,
        cells: trashSinkEdge.cells,
        mid: trashSinkEdge.mid
      });
    }
    if (trashBackEdge) {
      rawScore += 8;
      links.push({
        id: 'pair_trash_backdoor',
        label: 'Easy Haul (Trash + Back Door)',
        delta: 8,
        cells: trashBackEdge.cells,
        mid: trashBackEdge.mid
      });
    }

    const hasDishPitSynergy = !!(dishSinkEdge || sinkPrepEdge);

    // Insulated Bridge: L-Counter touching BOTH Cold and Hot while Cold & Hot do NOT touch (+12)
    if (placedMap.has('l_counter') && !hasHeatLeak) {
      const lCells = bfs.stationCells.get('l_counter');
      const touchesCold = coldStations.some((cSt) => !!findSharedEdge(lCells, bfs.stationCells.get(cSt.id)));
      const touchesHot = hotStations.some((hSt) => !!findSharedEdge(lCells, bfs.stationCells.get(hSt.id)));
      if (touchesCold && touchesHot) {
        rawScore += 12;
        links.push({
          id: 'pair_insulated_bridge',
          label: 'Insulated L-Bridge!',
          delta: 12,
          cells: [lCells[0], lCells[0]],
          mid: [lCells[0][0] + 0.5, lCells[0][1] + 0.5]
        });
      }
    }

    // Walk-In Cooler touching Prep (+10)
    if (hasWalkin) {
      const wCells = bfs.stationCells.get('walkin');
      let walkinEdge = null;
      for (const pSt of prepStations) {
        const edge = findSharedEdge(wCells, bfs.stationCells.get(pSt.id));
        if (edge) {
          walkinEdge = edge;
          break;
        }
      }
      if (walkinEdge) {
        rawScore += 10;
        links.push({
          id: 'pair_walkin_prep',
          label: 'Walk-In Cold Chain',
          delta: 10,
          cells: walkinEdge.cells,
          mid: walkinEdge.mid
        });
      }
    }

    // --- 4. CHEF FOOTSTEP PATH BONUS (0 to +28) ---
    let footstepCount = null;
    let footstepBonus = 0;

    if (valid) {
      const adjCold = new Set();
      const adjPrep = new Set();
      const adjHot = new Set();
      for (const s of coldStations) for (const k of bfs.stationAdjWalk.get(s.id) || []) adjCold.add(k);
      for (const s of prepStations) for (const k of bfs.stationAdjWalk.get(s.id) || []) adjPrep.add(k);
      for (const s of hotStations) for (const k of bfs.stationAdjWalk.get(s.id) || []) adjHot.add(k);

      if (adjCold.size > 0 && adjPrep.size > 0 && adjHot.size > 0) {
        // Compute shortest walking path: coldAdj -> prepAdj -> hotAdj -> passWindow (+ passWindow -> diningDoor on T2+)
        const distCache = new Map();
        const getDistMap = (key) => {
          if (!distCache.has(key)) {
            const [c, r] = key.split(',').map(Number);
            distCache.set(key, bfsDistancesFrom(cfg, bfs.isWalkable, c, r));
          }
          return distCache.get(key);
        };

        // Best distance from each prepAdj to nearest coldAdj
        const prepBestFromCold = new Map();
        for (const pKey of adjPrep) {
          const dm = getDistMap(pKey);
          let best = Infinity;
          for (const cKey of adjCold) {
            const d = dm.get(cKey);
            if (d !== undefined && d < best) best = d;
          }
          if (best < Infinity) prepBestFromCold.set(pKey, best);
        }

        // Best total distance from coldAdj -> prepAdj -> hotAdj -> passWindow
        let bestLineSteps = Infinity;
        for (const hKey of adjHot) {
          const dHotToPass = bfs.distFromPass.get(hKey);
          if (dHotToPass === undefined) continue;
          const dm = getDistMap(hKey);
          for (const [pKey, dColdToPrep] of prepBestFromCold.entries()) {
            const dPrepToHot = dm.get(pKey);
            if (dPrepToHot !== undefined) {
              const tot = dColdToPrep + dPrepToHot + dHotToPass;
              if (tot < bestLineSteps) bestLineSteps = tot;
            }
          }
        }

        if (bestLineSteps < Infinity) {
          const doorSteps = (cfg.diningDoor && bfs.diningDoorDist !== null) ? bfs.diningDoorDist : 0;
          const minDoorIdeal = cfg.diningDoor
            ? manhattan(cfg.passWindow.col, cfg.passWindow.row, cfg.diningDoor.col, cfg.diningDoor.row)
            : 0;
          footstepCount = bestLineSteps + doorSteps;
          const idealBaseline = 2 + minDoorIdeal;
          const excess = Math.max(0, footstepCount - idealBaseline);
          footstepBonus = Math.max(0, Math.min(28, 28 - excess * 3));
          rawScore += footstepBonus;
        }
      }
    }

    const flowScore = valid ? Math.max(0, Math.min(100, Math.round(rawScore))) : 0;
    const bonusOrders = valid ? mapFlowToBonusOrders(flowScore) : 0;
    const baseOrders = cfg.baseOrders;
    const totalOrders = baseOrders + bonusOrders;

    return {
      valid,
      missingRequired,
      blockedIds: bfs.blockedIds,
      diningDoorBlocked: bfs.hasDiningDoor && !bfs.diningDoorReachable,
      flowScore,
      baseOrders,
      bonusOrders,
      totalOrders,
      footstepCount,
      footstepBonus,
      hasHeatLeak,
      hasWalkin,
      hasDishPitSynergy,
      hasDiningDoor: bfs.hasDiningDoor,
      diningDoorDist: bfs.diningDoorDist,
      links,
      conflicts,
      _bfs: bfs,
      _cfg: cfg
    };
  }

  /* =====================================================================
     6. INTERACTIVE PORTRAIT TOUCH UI & RENDERER (KITCHEN TAB)
     ===================================================================== */
  const uiState = {
    selectedId: null,
    heldRot: 0,
    showRules: false,
    wobbleGrid: false
  };

  function escHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderMiniShapeSvg(stationId, rot) {
    const pts = getRotatedShape(stationId, rot);
    let maxC = 0;
    let maxR = 0;
    for (const [c, r] of pts) {
      if (c > maxC) maxC = c;
      if (r > maxR) maxR = r;
    }
    const w = (maxC + 1) * 9 + 2;
    const h = (maxR + 1) * 9 + 2;
    const rects = pts.map(([c, r]) => `<rect x="${c * 9 + 1}" y="${r * 9 + 1}" width="7" height="7" rx="1.6" fill="currentColor"/>`).join('');
    return `<svg class="kg-mini-shape" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${rects}</svg>`;
  }

  function getFlowTone(ev) {
    if (!ev.valid) return { cls: 'invalid', color: '#DC2626' };
    if (ev.flowScore >= 95) return { cls: 'legend', color: '#15803D' };
    if (ev.flowScore >= 80) return { cls: 'great', color: '#16A34A' };
    if (ev.flowScore >= 60) return { cls: 'good', color: '#CA8A04' };
    if (ev.flowScore >= 35) return { cls: 'ok', color: '#D97706' };
    return { cls: 'low', color: '#64748B' };
  }

  function renderKitchenBlueprint(cuisine, slot) {
    ensureKitchenGrid(slot);
    const ev = evaluate(slot);
    const cfg = ev._cfg;
    const bfs = ev._bfs;
    const g = slot.kitchenGrid;
    const placedMap = new Map(g.placed.map((p) => [p.id, p]));
    const blockedSet = new Set(ev.blockedIds);

    // Clear stale selection if station not owned
    if (uiState.selectedId && !g.owned.includes(uiState.selectedId)) {
      uiState.selectedId = null;
      uiState.heldRot = 0;
    }

    // Build cell lookup map
    const cellToStation = new Map();
    const anchorCellByStation = new Map();
    for (const p of g.placed) {
      const cells = bfs.stationCells.get(p.id) || [];
      if (cells.length > 0) {
        anchorCellByStation.set(p.id, cellKey(cells[0][0], cells[0][1]));
      }
      for (const [c, r] of cells) {
        cellToStation.set(cellKey(c, r), p);
      }
    }

    const tone = getFlowTone(ev);
    const unplacedOwned = g.owned.filter((id) => !placedMap.has(id));
    const selPlaced = uiState.selectedId ? placedMap.get(uiState.selectedId) : null;
    const selDef = uiState.selectedId ? STATION_MAP[uiState.selectedId] : null;
    const selSkin = uiState.selectedId ? getStationSkin(uiState.selectedId, cuisine.id) : null;

    // Status line above grid
    let statusBannerHtml = '';
    if (!ev.valid) {
      const reasons = [];
      if (ev.missingRequired.length > 0) {
        const names = ev.missingRequired.map((id) => getStationSkin(id, cuisine.id).short).join(', ');
        reasons.push(`Place required gear: ${names}`);
      }
      if (ev.blockedIds.length > 0) {
        const names = ev.blockedIds.map((id) => getStationSkin(id, cuisine.id).short).join(', ');
        reasons.push(`Walkway blocked to: ${names}`);
      }
      if (ev.diningDoorBlocked) {
        reasons.push('Walkway to Dining Door is blocked!');
      }
      statusBannerHtml = `
        <div class="kg-alert-bar">
          <span>⚠️ ${escHtml(reasons.join(' · '))}</span>
        </div>
      `;
    } else {
      const conflictNote = ev.conflicts.length > 0
        ? `<span class="kg-conflict-count">⚠ ${ev.conflicts.length} Conflict${ev.conflicts.length > 1 ? 's' : ''}</span>`
        : `<span class="kg-steps-pill">👣 ${ev.footstepCount !== null ? ev.footstepCount : '—'} steps (+${ev.footstepBonus})</span>`;
      statusBannerHtml = `
        <div class="kg-flow-summary">
          <div class="kg-flow-headline">
            <span class="kg-flow-score ${tone.cls}">Flow: ${ev.flowScore}%</span>
            <span class="kg-flow-sep">•</span>
            <span class="kg-flow-orders">${ev.baseOrders} Base + <strong>${ev.bonusOrders} Bonus</strong> = <strong>${ev.totalOrders} Orders/Day</strong></span>
          </div>
          <div class="kg-flow-meter-row">
            <div class="kg-flow-track"><div class="kg-flow-fill" style="width:${ev.flowScore}%;background:${tone.color};"></div></div>
            ${conflictNote}
          </div>
        </div>
      `;
    }

    // Pass Window top edge marker positioned cleanly above passWindow.col
    const passLeftPct = ((cfg.passWindow.col + 0.5) / cfg.cols) * 100;
    const backLeftPct = cfg.backDoor ? ((cfg.backDoor.col + 0.5) / cfg.cols) * 100 : 0;

    // Grid cells
    let cellsHtml = '';
    for (let r = 0; r < cfg.rows; r++) {
      for (let c = 0; c < cfg.cols; c++) {
        const key = cellKey(c, r);
        const st = cellToStation.get(key);
        const pillar = isPillar(cfg, c, r);
        const pass = isPassTile(cfg, c, r);
        const door = isDoorTile(cfg, c, r);

        if (pillar) {
          cellsHtml += `
            <div class="kg-cell kg-pillar" data-kg-cell="${c},${r}" title="Structural Pillar">
              <span class="kg-arch-icon">🏛️</span>
              <span class="kg-arch-lbl">PILLAR</span>
            </div>
          `;
          continue;
        }

        if (st) {
          const def = STATION_MAP[st.id];
          const skin = getStationSkin(st.id, cuisine.id);
          const isSel = uiState.selectedId === st.id;
          const isBlk = blockedSet.has(st.id);
          const isAnchor = anchorCellByStation.get(st.id) === key;

          // Merge interior borders between tiles of the same polyomino piece
          const sameN = cellToStation.get(cellKey(c, r - 1))?.id === st.id;
          const sameS = cellToStation.get(cellKey(c, r + 1))?.id === st.id;
          const sameW = cellToStation.get(cellKey(c - 1, r))?.id === st.id;
          const sameE = cellToStation.get(cellKey(c + 1, r))?.id === st.id;

          const mergeCls = [
            sameN ? 'm-n' : '',
            sameS ? 'm-s' : '',
            sameW ? 'm-w' : '',
            sameE ? 'm-e' : ''
          ].filter(Boolean).join(' ');

          cellsHtml += `
            <button type="button" class="kg-cell kg-station cat-${def.category} ${mergeCls} ${isSel ? 'selected' : ''} ${isBlk ? 'blocked' : ''}" data-kg-station="${st.id}" data-kg-cell="${c},${r}" aria-label="${escHtml(skin.name)}">
              ${isAnchor ? `<span class="kg-st-icon">${skin.icon}</span><span class="kg-st-lbl">${escHtml(skin.short)}</span>` : '<span class="kg-st-cont"></span>'}
              ${isBlk && isAnchor ? '<span class="kg-blocked-tag">BLOCKED</span>' : ''}
            </button>
          `;
          continue;
        }

        const reachable = bfs.reachable.has(key);
        const canPlaceMode = !!uiState.selectedId;
        const zoneCls = pass ? 'kg-pass-zone' : (door ? 'kg-door-zone' : (reachable ? 'kg-floor' : 'kg-floor unreachable'));
        let zoneInner = '';
        if (pass) {
          zoneInner = '<span class="kg-zone-lbl">PASS</span>';
        } else if (door) {
          zoneInner = `<span class="kg-zone-lbl door">${ev.diningDoorBlocked ? '⚠ DOOR' : '🚪 DOOR'}</span>`;
        } else if (canPlaceMode) {
          zoneInner = '<span class="kg-drop-dot"></span>';
        }

        cellsHtml += `
          <button type="button" class="kg-cell ${zoneCls} ${canPlaceMode && !pass && !door ? 'placeable' : ''}" data-kg-cell="${c},${r}" aria-label="Tile ${c + 1},${r + 1}">
            ${zoneInner}
          </button>
        `;
      }
    }

    // Glowing Green (+) and Red (!) edge badges overlay
    const badgesHtml = [
      ...ev.links.map((lk) => {
        const left = (lk.mid[0] / cfg.cols) * 100;
        const top = (lk.mid[1] / cfg.rows) * 100;
        return `<span class="kg-edge-badge good" style="left:${left.toFixed(1)}%;top:${top.toFixed(1)}%;" title="${escHtml(lk.label)}">+${lk.delta}</span>`;
      }),
      ...ev.conflicts.map((cf) => {
        const left = (cf.mid[0] / cfg.cols) * 100;
        const top = (cf.mid[1] / cfg.rows) * 100;
        return `<span class="kg-edge-badge bad" style="left:${left.toFixed(1)}%;top:${top.toFixed(1)}%;" title="${escHtml(cf.label)}">!${cf.delta}</span>`;
      })
    ].join('');

    // 1-Row Selection Action Bar
    let actionBarHtml = '';
    if (selDef && selSkin) {
      const curRot = selPlaced ? selPlaced.rot : uiState.heldRot;
      const canRotate = selDef.shape.length > 1 && selDef.id !== 'walkin';
      actionBarHtml = `
        <div class="kg-action-bar">
          <div class="kg-action-top">
            <div class="kg-action-title">
              <span>${selSkin.icon} <strong>${escHtml(selSkin.name)}</strong></span>
              ${renderMiniShapeSvg(selDef.id, curRot)}
              <span class="kg-action-state">${selPlaced ? 'Tap tile to move' : 'Tap open tile to place'}</span>
            </div>
            <div class="kg-action-btns">
              ${canRotate ? '<button type="button" class="btn btn-outline btn-xs" data-kg-action="rotate">↻ Rotate</button>' : ''}
              ${selPlaced
                ? '<button type="button" class="btn btn-outline btn-xs" data-kg-action="lift">📦 Lift</button>'
                : '<button type="button" class="btn btn-outline btn-xs" data-kg-action="deselect">✕ Done</button>'
              }
            </div>
          </div>
          <div class="kg-action-tip">${escHtml(selDef.tip)}</div>
        </div>
      `;
    }

    // Compact Station Tray
    const trayHtml = unplacedOwned.length > 0
      ? `
        <div class="kg-tray">
          <div class="kg-tray-head">📦 Equipment Tray (Tap to select, then tap grid to place)</div>
          <div class="kg-tray-chips">
            ${unplacedOwned.map((id) => {
              const def = STATION_MAP[id];
              const skin = getStationSkin(id, cuisine.id);
              const active = uiState.selectedId === id;
              const rot = active ? uiState.heldRot : 0;
              return `
                <button type="button" class="kg-tray-chip ${active ? 'selected' : ''} ${def.required ? 'req' : ''}" data-kg-tray="${id}">
                  <span>${skin.icon}</span>
                  <span>${escHtml(skin.short)}</span>
                  ${renderMiniShapeSvg(id, rot)}
                  ${def.required ? '<span class="kg-req-dot" title="Required">★</span>' : ''}
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `
      : `
        <div class="kg-tray-empty">
          Tap any station on the blueprint to move, rotate, or lift it.
        </div>
      `;

    // Active Synergy & Conflict Pills
    const pillItems = [
      ...ev.conflicts.map((c) => `<span class="kg-mod-pill bad">⚠ ${escHtml(c.label)} (${c.delta})</span>`),
      ...ev.links.map((l) => `<span class="kg-mod-pill good">✓ ${escHtml(l.label)} (+${l.delta})</span>`)
    ];
    const breakdownHtml = pillItems.length > 0
      ? `<div class="kg-breakdown">${pillItems.join('')}</div>`
      : '';

    // Collapsible Rules Cheat-Sheet
    const rulesHtml = uiState.showRules ? `
      <div class="kg-rules-drawer">
        <div class="kg-rules-col">
          <div class="kg-rules-h good">✨ Green Synergies (+Flow)</div>
          <ul>
            <li><strong>Cold ↔ Prep:</strong> +14% (Golden Line)</li>
            <li><strong>Prep ↔ Hot:</strong> +14% (Golden Line)</li>
            <li><strong>Hot by Pass Window:</strong> +14%</li>
            <li><strong>Short Chef Footsteps:</strong> up to +28%</li>
            <li><strong>Sink ↔ Prep:</strong> +10% · <strong>Walk-In ↔ Prep:</strong> +10%</li>
            <li><strong>Drink Bar ≤2 tiles of Pass/Door:</strong> +10%</li>
            <li><strong>L-Counter Cold+Hot Bridge (no Leak):</strong> +12%</li>
            <li><strong>Dish Pit ↔ Sink:</strong> +8% (faster Dish Scrub)</li>
            <li><strong>Trash ↔ Prep:</strong> +8% · <strong>Trash ↔ Sink:</strong> +6% · <strong>Back Door (T3+):</strong> +8%</li>
          </ul>
        </div>
        <div class="kg-rules-col">
          <div class="kg-rules-h bad">🔥 Red Conflicts (-Flow)</div>
          <ul>
            <li><strong>Heat Leak:</strong> Cold touching Hot (-20%)</li>
            <li><strong>Splash Hazard:</strong> Sink touching Hot (-15%)</li>
            <li><strong>Funk Zone:</strong> Trash / Dish Pit next to Pass/Door (-18%)</li>
            <li><strong>Melted Bin:</strong> Trash touching Hot (-12%)</li>
            <li><strong>Doorway Jam:</strong> Hot touching Dining Door (-12%)</li>
          </ul>
          <div class="kg-rules-tiers">
            <strong>Bonus Orders:</strong> 35% (+1) · 60% (+2) · 80% (+3) · 95% (+4)
          </div>
        </div>
      </div>
    ` : '';

    // Equipment Shop Card (Buyable Grid Stations)
    const shopItems = STATION_DEFS.filter((d) => !d.starter);
    const shopRowsHtml = shopItems.map((def) => {
      const skin = getStationSkin(def.id, cuisine.id);
      const owned = g.owned.includes(def.id);
      const tierOk = slot.tier >= def.tierReq;
      const canBuy = !owned && tierOk && slot.cash >= def.cost;
      let btnHtml = '';
      if (owned) {
        const isPlaced = placedMap.has(def.id);
        btnHtml = `<span class="critic-pill passed">${isPlaced ? 'PLACED' : 'IN TRAY'}</span>`;
      } else if (!tierOk) {
        btnHtml = `<span class="critic-pill locked">Tier ${def.tierReq}</span>`;
      } else {
        btnHtml = `<button type="button" class="btn btn-primary btn-sm" data-kg-buy="${def.id}" ${canBuy ? '' : 'disabled'}>$${def.cost}</button>`;
      }
      return `
        <div class="upgrade-row">
          <div class="upgrade-info">
            <div class="upgrade-name">
              ${skin.icon} ${escHtml(skin.name)}
              <span class="kg-shape-badge">${def.shapeLabel}</span>
            </div>
            <div class="upgrade-desc">${escHtml(def.shopDesc)}</div>
          </div>
          <div>${btnHtml}</div>
        </div>
      `;
    }).join('');

    const wobbleCls = uiState.wobbleGrid ? 'wobble' : '';
    uiState.wobbleGrid = false;

    return `
      <div class="card kg-card">
        <div class="card-title-row">
          <div class="card-title">📐 Kitchen Blueprint · ${cfg.cols}×${cfg.rows}</div>
          <div class="kg-header-btns">
            <button type="button" class="btn btn-outline btn-xs" data-kg-action="rules">${uiState.showRules ? 'Hide Rules' : '? Rules'}</button>
            <button type="button" class="btn btn-outline btn-xs" data-kg-action="reset">↺ Reset</button>
          </div>
        </div>

        ${statusBannerHtml}
        ${rulesHtml}

        <div class="kg-board-frame">
          <div class="kg-edge-rail top">
            <span class="kg-pass-banner" style="left:${passLeftPct.toFixed(1)}%;">🔔 PASS WINDOW</span>
          </div>
          <div class="kg-grid-wrap ${wobbleCls}">
            <div class="kg-grid" style="grid-template-columns:repeat(${cfg.cols}, 1fr);">
              ${cellsHtml}
            </div>
            <div class="kg-badge-layer">
              ${badgesHtml}
            </div>
          </div>
          ${cfg.backDoor ? `
            <div class="kg-edge-rail bottom">
              <span class="kg-back-banner" style="left:${backLeftPct.toFixed(1)}%;">📦 BACK DELIVERY</span>
            </div>
          ` : ''}
        </div>

        ${actionBarHtml}
        ${trayHtml}
        ${breakdownHtml}
      </div>

      <div class="card">
        <div class="card-title-row">
          <div class="card-title">🏗️ Kitchen Equipment Shop</div>
          <span class="muted">Polyomino Flow Gear</span>
        </div>
        ${shopRowsHtml}
      </div>
    `;
  }

  /* =====================================================================
     7. CLICK HANDLER DELEGATION FOR KITCHEN TAB
     ===================================================================== */
  function canBuyAnyStation(slot) {
    ensureKitchenGrid(slot);
    const owned = new Set(slot.kitchenGrid.owned);
    return STATION_DEFS.some((d) => !d.starter && !owned.has(d.id) && slot.tier >= d.tierReq && slot.cash >= d.cost);
  }

  function handleClick(e, cuisine, slot, hooks) {
    const { saveState, rerender, showToast, SFX } = hooks;
    ensureKitchenGrid(slot);
    const g = slot.kitchenGrid;
    const cfg = getTierConfig(slot.tier);

    // 1. Buy a grid station from Equipment Shop
    const buyBtn = e.target.closest('[data-kg-buy]');
    if (buyBtn) {
      const id = buyBtn.getAttribute('data-kg-buy');
      const def = STATION_MAP[id];
      if (!def || def.starter || g.owned.includes(id) || slot.tier < def.tierReq || slot.cash < def.cost) return true;
      SFX.unlock();
      SFX.upgrade();
      slot.cash -= def.cost;
      g.owned.push(id);
      uiState.selectedId = id;
      uiState.heldRot = 0;
      saveState();
      rerender();
      const skin = getStationSkin(id, cuisine.id);
      showToast(`🏗️ Bought ${skin.name}! Tap an open tile to place it.`);
      return true;
    }

    // 2. Header & Action Bar actions
    const actBtn = e.target.closest('[data-kg-action]');
    if (actBtn) {
      const act = actBtn.getAttribute('data-kg-action');
      SFX.unlock();
      if (act === 'rules') {
        SFX.uiClick();
        uiState.showRules = !uiState.showRules;
        rerender();
        return true;
      }
      if (act === 'reset') {
        SFX.gridPlace();
        resetToBaseline(slot);
        uiState.selectedId = null;
        uiState.heldRot = 0;
        saveState();
        rerender();
        showToast('↺ Kitchen reset to valid baseline layout.');
        return true;
      }
      if (act === 'deselect') {
        SFX.uiClick();
        uiState.selectedId = null;
        uiState.heldRot = 0;
        rerender();
        return true;
      }
      if (act === 'lift' && uiState.selectedId) {
        const idx = g.placed.findIndex((p) => p.id === uiState.selectedId);
        if (idx >= 0) {
          SFX.uiClick();
          uiState.heldRot = g.placed[idx].rot;
          g.placed.splice(idx, 1);
          saveState();
          rerender();
          showToast('📦 Lifted to tray — tap any tile to place.');
        }
        return true;
      }
      if (act === 'rotate' && uiState.selectedId) {
        const placedObj = g.placed.find((p) => p.id === uiState.selectedId);
        if (!placedObj) {
          uiState.heldRot = (uiState.heldRot + 1) % 4;
          SFX.gridRotate();
          rerender();
          return true;
        }
        // Try rotating in-place with smart edge nudges
        const nextRot = (placedObj.rot + 1) % 4;
        const nudges = [[0, 0], [-1, 0], [0, -1], [1, 0], [0, 1], [-1, -1]];
        let moved = false;
        for (const [dc, dr] of nudges) {
          const nc = placedObj.col + dc;
          const nr = placedObj.row + dr;
          const chk = checkPlacement(cfg, g.placed, placedObj.id, nc, nr, nextRot, placedObj.id);
          if (chk.ok) {
            placedObj.col = nc;
            placedObj.row = nr;
            placedObj.rot = nextRot;
            moved = true;
            break;
          }
        }
        if (moved) {
          const ev = evaluate(slot);
          if (ev.conflicts.length > 0 && !ev.valid) SFX.gridConflict();
          else SFX.gridRotate();
          saveState();
          rerender();
        } else {
          uiState.wobbleGrid = true;
          SFX.gridConflict();
          rerender();
          showToast('No room to rotate here — lift or move to open floor!');
        }
        return true;
      }
      return true;
    }

    // 3. Tap Tray Chip
    const trayBtn = e.target.closest('[data-kg-tray]');
    if (trayBtn) {
      const id = trayBtn.getAttribute('data-kg-tray');
      SFX.unlock();
      SFX.uiClick();
      if (uiState.selectedId === id) {
        uiState.selectedId = null;
      } else {
        uiState.selectedId = id;
        uiState.heldRot = 0;
      }
      rerender();
      return true;
    }

    // 4. Tap Placed Station on Grid
    const stBtn = e.target.closest('[data-kg-station]');
    if (stBtn) {
      const id = stBtn.getAttribute('data-kg-station');
      SFX.unlock();
      SFX.uiClick();
      if (uiState.selectedId === id) {
        uiState.selectedId = null;
      } else {
        uiState.selectedId = id;
        const p = g.placed.find((x) => x.id === id);
        uiState.heldRot = p ? p.rot : 0;
      }
      rerender();
      return true;
    }

    // 5. Tap Empty/Architecture Cell on Grid (Place or Move Selected Station)
    const cellBtn = e.target.closest('[data-kg-cell]');
    if (cellBtn) {
      if (!uiState.selectedId) return true;
      const [col, row] = cellBtn.getAttribute('data-kg-cell').split(',').map(Number);
      const id = uiState.selectedId;
      const existing = g.placed.find((p) => p.id === id);
      const rot = existing ? existing.rot : uiState.heldRot;

      // Try exact anchor first; only offer edge-nudge for multi-tile pieces on open floor
      let chosen = null;
      let failReason = '';
      const def = STATION_MAP[id];
      const directObstacle = isPassTile(cfg, col, row) || isDoorTile(cfg, col, row) || isPillar(cfg, col, row);
      const tries = (!directObstacle && def && def.shape.length > 1)
        ? [[0, 0], [-1, 0], [0, -1]]
        : [[0, 0]];
      for (const [dc, dr] of tries) {
        const chk = checkPlacement(cfg, g.placed, id, col + dc, row + dr, rot, id);
        if (chk.ok) {
          chosen = { col: col + dc, row: row + dr };
          break;
        }
        if (dc === 0 && dr === 0) failReason = chk.reason;
      }

      SFX.unlock();
      if (!chosen) {
        uiState.wobbleGrid = true;
        SFX.gridConflict();
        rerender();
        showToast(failReason || 'Cannot place there!');
        return true;
      }

      const prevConflicts = evaluate(slot).conflicts.length;
      if (existing) {
        existing.col = chosen.col;
        existing.row = chosen.row;
      } else {
        g.placed.push({ id, col: chosen.col, row: chosen.row, rot });
      }
      const nextEval = evaluate(slot);
      if (nextEval.conflicts.length > prevConflicts || nextEval.blockedIds.length > 0) {
        SFX.gridConflict();
      } else {
        SFX.gridPlace();
      }
      saveState();
      rerender();
      return true;
    }

    return false;
  }

  window.OUB_GRID = {
    TIER_CONFIGS,
    STATION_DEFS,
    STATION_MAP,
    getTierConfig,
    getBaseOrders,
    getStationSkin,
    getRotatedShape,
    createStarterGrid,
    ensureKitchenGrid,
    resetToBaseline,
    evaluate,
    canBuyAnyStation,
    renderKitchenBlueprint,
    handleClick
  };
})();

/* Order Up, Buttercup — Japanese Cuisine Module (v1.1.0) */
(() => {
  'use strict';

  window.OUB_CUISINES = window.OUB_CUISINES || {};
  window.OUB_CUISINE_ORDER = window.OUB_CUISINE_ORDER || [];

  const JP_DRINK_FLAVORS = [
    { name: 'Original', color: '#38BDF8', foam: '#E0F2FE' },
    { name: 'Melon', color: '#4ADE80', foam: '#DCFCE7' },
    { name: 'Yuzu', color: '#FACC15', foam: '#FEF9C3' },
    { name: 'Peach', color: '#FB7185', foam: '#FFE4E6' }
  ];

  const MATCHA_FLAVORS = [
    { name: 'Original', color: '#4D9B4A', foam: '#D9F99D' },
    { name: 'Melon', color: '#22C55E', foam: '#DCFCE7' },
    { name: 'Yuzu', color: '#EAB308', foam: '#FEF9C3' },
    { name: 'Peach', color: '#F472B6', foam: '#FCE7F3' }
  ];

  window.OUB_CUISINES.japanese = {
    id: 'japanese',
    name: 'Japanese',
    emoji: '🍜',
    accent: '#B5242E',
    tagline: 'Umami broths, razor-sharp knife work & yatai warmth.',
    venues: ['Yatai Street Cart', 'Ramen Counter', 'Lantern Izakaya', 'Cedar Sushi House', 'Five-Star Omakase'],
    heroDish: 'jp_onigiri',
    drinkFlavors: JP_DRINK_FLAVORS,
    customQuips: [
      'Irasshaimase! Let that charcoal binchotan sing!',
      'Deep umami broth and crisp nori, chef!',
      'Razor-clean cuts and warm yatai hospitality!'
    ],
    dishes: [
      {
        id: 'jp_onigiri', name: 'Onigiri Trio', cuisine: 'japanese', type: 'main', tier: 1,
        basePrice: 8, unlockCost: 0,
        steps: [
          { type: 'tap', label: 'Press Triangles', taps: 5 },
          { type: 'build', label: 'Stuff & Wrap' }
        ],
        baseIngredients: ['Seasoned Rice', 'Nori', 'Salmon', 'Umeboshi'],
        allowedMods: [{ kind: 'NO', item: 'Umeboshi' }, { kind: 'EXTRA', item: 'Salmon' }],
        svgRecipe: { shape: 'onigiri', rice: '#FFFDF7', nori: '#1E3429', fill1: '#FA8072', fill2: '#DC2626' }
      },
      {
        id: 'jp_yakitori', name: 'Yakitori Skewers', cuisine: 'japanese', type: 'main', tier: 2,
        basePrice: 12, unlockCost: 115,
        steps: [
          { type: 'temp', label: 'Charcoal Sear' },
          { type: 'hold', label: 'Brush Tare' },
          { type: 'build', label: 'Garnish Plate' }
        ],
        baseIngredients: ['Chicken Skewer', 'Tare Glaze', 'Scallions'],
        allowedMods: [{ kind: 'EXTRA', item: 'Tare Glaze' }, { kind: 'NO', item: 'Scallions' }],
        svgRecipe: { shape: 'skewer', meat: '#A84A1A', glaze: '#5C240E', scallion: '#22C55E' }
      },
      {
        id: 'jp_katsu_curry', name: 'Crispy Katsu Curry', cuisine: 'japanese', type: 'main', tier: 3,
        basePrice: 16, unlockCost: 250,
        steps: [
          { type: 'tap', label: 'Slice Katsu', taps: 5 },
          { type: 'temp', label: 'Katsu Sear Temp' },
          { type: 'hold', label: 'Ladle Curry' },
          { type: 'build', label: 'Plate Curry' }
        ],
        baseIngredients: ['Rice', 'Pork Katsu', 'Curry Sauce', 'Scallions'],
        allowedMods: [{ kind: 'EXTRA', item: 'Curry Sauce' }, { kind: 'NO', item: 'Scallions' }],
        svgRecipe: { shape: 'cutlet', cutlet: '#D97E24', sauce: '#8A4412', top: '#22C55E', side: '#FFFDF5' }
      },
      {
        id: 'jp_ramen', name: 'Tonkotsu Ramen', cuisine: 'japanese', type: 'main', tier: 4,
        basePrice: 22, unlockCost: 530,
        steps: [
          { type: 'sweetspot', label: 'Boil Noodles' },
          { type: 'hold', label: 'Pour Rich Broth' },
          { type: 'build', label: 'Compose Bowl' }
        ],
        baseIngredients: ['Noodles', 'Chashu Pork', 'Soft Egg', 'Nori', 'Scallions'],
        allowedMods: [{ kind: 'NO', item: 'Scallions' }, { kind: 'EXTRA', item: 'Soft Egg' }, { kind: 'EXTRA', item: 'Chili Oil' }],
        svgRecipe: { shape: 'ramen', bowl: '#1E1B1A', broth: '#EED6A4', pork: '#9A4A35', egg: '#FBBF24' }
      },
      {
        id: 'jp_omakase', name: 'Omakase Nigiri Set', cuisine: 'japanese', type: 'main', tier: 5, unlockTier: 4,
        basePrice: 32, unlockCost: 980,
        steps: [
          { type: 'tap', label: 'Precision Slice', taps: 6 },
          { type: 'sweetspot', label: 'Torch Aburi' },
          { type: 'hold', label: 'Brush Nikiri' },
          { type: 'build', label: 'Arrange Board' }
        ],
        baseIngredients: ['Seasoned Rice', 'Tuna', 'Salmon', 'Tamago', 'Wasabi'],
        allowedMods: [{ kind: 'NO', item: 'Wasabi' }, { kind: 'EXTRA', item: 'Salmon' }, { kind: 'EXTRA', item: 'Tuna' }],
        svgRecipe: { shape: 'sushi', board: '#D6A46A', tuna: '#E11D48', salmon: '#FB7185', tamago: '#FACC15' }
      },
      {
        id: 'jp_gyoza', name: 'Pan-Seared Gyoza', cuisine: 'japanese', type: 'side', tier: 1,
        basePrice: 6, unlockCost: 60,
        steps: [
          { type: 'sweetspot', label: 'Crisp Skirt' },
          { type: 'tap', label: 'Plate Dumplings', taps: 4 }
        ],
        baseIngredients: ['Scallions'],
        allowedMods: [{ kind: 'EXTRA', item: 'Chili Oil' }],
        svgRecipe: { shape: 'bowl_side', bowl: '#221E1C', fill: '#F0D39A', accent: '#B45309', style: 'gyoza' }
      },
      {
        id: 'jp_edamame', name: 'Sea Salt Edamame', cuisine: 'japanese', type: 'side', tier: 2,
        basePrice: 6, unlockCost: 115,
        steps: [{ type: 'tap', label: 'Toss Flake Salt', taps: 4 }],
        baseIngredients: ['Sea Salt'],
        allowedMods: [{ kind: 'EXTRA', item: 'Sea Salt' }, { kind: 'EXTRA', item: 'Chili Oil' }],
        svgRecipe: { shape: 'bowl_side', bowl: '#294366', fill: '#4AA84B', accent: '#E2E8F0', style: 'edamame' }
      },
      {
        id: 'jp_takoyaki', name: 'Crispy Takoyaki', cuisine: 'japanese', type: 'side', tier: 3,
        basePrice: 10, unlockCost: 250,
        steps: [
          { type: 'tap', label: 'Flip Spheres', taps: 5 },
          { type: 'hold', label: 'Drizzle Mayo' }
        ],
        baseIngredients: ['Tare Glaze', 'Scallions'],
        allowedMods: [{ kind: 'EXTRA', item: 'Spicy Mayo' }, { kind: 'NO', item: 'Scallions' }],
        svgRecipe: { shape: 'bowl_side', bowl: '#B47B44', fill: '#D9822B', accent: '#5C2C16', style: 'takoyaki' }
      },
      {
        id: 'jp_matcha', name: 'Iced Matcha', cuisine: 'japanese', type: 'drink', tier: 1,
        basePrice: 5, unlockCost: 50,
        steps: [
          { type: 'tap', label: 'Whisk Matcha', taps: 4 },
          { type: 'drink', label: 'Pour Over Ice' }
        ],
        drinkConfig: { mode: 'iced', flavors: MATCHA_FLAVORS },
        baseIngredients: [],
        allowedMods: [],
        svgRecipe: { shape: 'drink_cup', liquid: '#4D9B4A', foam: '#D9F99D', glass: 'tall', straw: '#166534', ice: true }
      },
      {
        id: 'jp_ramune', name: 'Marble Ramune', cuisine: 'japanese', type: 'drink', tier: 2,
        basePrice: 6, unlockCost: 115,
        steps: [
          { type: 'tap', label: 'Pop Marble!', taps: 3 },
          { type: 'drink', label: 'Pour Ramune' }
        ],
        drinkConfig: { mode: 'iced', flavors: JP_DRINK_FLAVORS },
        baseIngredients: [],
        allowedMods: [],
        svgRecipe: { shape: 'drink_cup', liquid: '#38BDF8', foam: '#E0F2FE', glass: 'bottle', straw: null, ice: true }
      },
      {
        id: 'jp_yuzu_fizz', name: 'Yuzu Fizz', cuisine: 'japanese', type: 'drink', tier: 3,
        basePrice: 8, unlockCost: 210,
        steps: [{ type: 'drink', label: 'Pour Citrus Fizz' }],
        drinkConfig: { mode: 'iced', flavors: JP_DRINK_FLAVORS },
        baseIngredients: [],
        allowedMods: [],
        svgRecipe: { shape: 'drink_cup', liquid: '#FACC15', foam: '#FEF9C3', glass: 'tall', straw: '#CA8A04', citrus: '#FACC15', ice: true }
      }
    ],
    secretDishes: [
      {
        id: 'jp_secret_spicy_mayo_roll',
        name: 'Spicy Mayo Roll',
        cuisine: 'japanese',
        type: 'secret',
        tier: 2,
        prereqs: ['jp_onigiri'],
        basePrice: 16,
        hint: 'Regulars who love Onigiri Trio ask for a torch-kissed salmon & tuna roll crowned in spicy mayo.',
        customerQuip: 'Psst… roll me an off-menu Torched Spicy Mayo Roll, chef!',
        steps: [
          { type: 'tap', label: 'Roll & Slice', taps: 5 },
          { type: 'sweetspot', label: 'Torch Spicy Mayo' },
          { type: 'build', label: 'Crown Roll' }
        ],
        baseIngredients: ['Seasoned Rice', 'Nori', 'Salmon', 'Spicy Mayo', 'Scallions'],
        allowedMods: [{ kind: 'EXTRA', item: 'Spicy Mayo' }, { kind: 'NO', item: 'Scallions' }],
        svgRecipe: { shape: 'sushi', board: '#4C1D95', tuna: '#F97316', salmon: '#FB7185', tamago: '#FACC15' }
      },
      {
        id: 'jp_secret_katsu_sando',
        name: 'Milk-Bread Katsu Sando',
        cuisine: 'japanese',
        type: 'secret',
        tier: 3,
        prereqs: ['jp_katsu_curry'],
        basePrice: 21,
        hint: 'Unlock Crispy Katsu Curry — late-night izakaya regulars order the cutlet tucked in fluffy toasted milk bread.',
        customerQuip: 'Hide that crispy pork cutlet between pillowy milk bread—Katsu Sando please!',
        steps: [
          { type: 'temp', label: 'Katsu Sear Temp' },
          { type: 'tap', label: 'Trim Crusts', taps: 4 },
          { type: 'build', label: 'Assemble Sando' }
        ],
        baseIngredients: ['Bun', 'Pork Katsu', 'Tare Glaze', 'Mayo'],
        allowedMods: [{ kind: 'EXTRA', item: 'Tare Glaze' }, { kind: 'NO', item: 'Mayo' }],
        svgRecipe: { shape: 'sub', roll: '#FFF7E0', ball: '#D97E24', sauce: '#5C2C16', cheese: '#FFFBEB' }
      },
      {
        id: 'jp_secret_matcha_yuzu',
        name: 'Yuzu Matcha Cloud',
        cuisine: 'japanese',
        type: 'secret',
        tier: 2,
        prereqs: ['jp_matcha'],
        basePrice: 11,
        hint: 'Unlock Iced Matcha — tea lovers ask for sparkling yuzu layered under frothy ceremonial matcha.',
        customerQuip: 'Layer bubbly yuzu under ceremonial matcha for me—that secret Yuzu Matcha Cloud!',
        steps: [
          { type: 'tap', label: 'Whisk Cloud Foam', taps: 4 },
          { type: 'drink', label: 'Layer Yuzu & Matcha' }
        ],
        drinkConfig: { mode: 'iced', flavors: JP_DRINK_FLAVORS },
        baseIngredients: [],
        allowedMods: [],
        svgRecipe: { shape: 'drink_cup', liquid: '#84CC16', foam: '#4D9B4A', glass: 'tall', straw: '#9333EA', citrus: '#FACC15', ice: true }
      },
      {
        id: 'jp_secret_black_garlic_ramen',
        name: 'Midnight Black-Garlic Ramen',
        cuisine: 'japanese',
        type: 'secret',
        tier: 4,
        prereqs: ['jp_ramen'],
        basePrice: 28,
        hint: 'Unlock Tonkotsu Ramen — after-hours insiders swear by smoky mayu black-garlic oil swirled on top.',
        customerQuip: 'Give me the Midnight Black-Garlic Ramen with extra soft egg—shh, don’t tell!',
        steps: [
          { type: 'sweetspot', label: 'Firm Noodles' },
          { type: 'hold', label: 'Swirl Black Garlic' },
          { type: 'build', label: 'Crown Midnight Bowl' }
        ],
        baseIngredients: ['Noodles', 'Chashu Pork', 'Soft Egg', 'Garlic', 'Chili Oil'],
        allowedMods: [{ kind: 'EXTRA', item: 'Soft Egg' }, { kind: 'EXTRA', item: 'Garlic' }],
        svgRecipe: { shape: 'ramen', bowl: '#3B0764', broth: '#3F2E26', pork: '#9A4A35', egg: '#FBBF24' }
      }
    ]
  };

  if (!window.OUB_CUISINE_ORDER.includes('japanese')) {
    window.OUB_CUISINE_ORDER.push('japanese');
  }
})();

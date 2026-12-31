/* Order Up — American Cuisine Module (v2.2.4) */
(() => {
  'use strict';

  window.OUB_CUISINES = window.OUB_CUISINES || {};
  window.OUB_CUISINE_ORDER = window.OUB_CUISINE_ORDER || [];

  const SODA_FLAVORS = [
    { name: 'Cola', color: '#4A1F12', foam: '#EBD3B5' },
    { name: 'Cherry', color: '#B91C1C', foam: '#FECACA' },
    { name: 'Lemon-Lime', color: '#84CC16', foam: '#ECFCCB' },
    { name: 'Root Beer', color: '#5B2914', foam: '#F7E7CE' }
  ];

  const SHAKE_FLAVORS = [
    { name: 'Vanilla', color: '#FFF5DB', foam: '#FFFFFF' },
    { name: 'Chocolate', color: '#6B3E26', foam: '#D6B89C' },
    { name: 'Strawberry', color: '#F472B6', foam: '#FCE7F3' },
    { name: 'Cookies', color: '#D6D3D1', foam: '#FFFFFF' }
  ];

  const FLOAT_FLAVORS = [
    { name: 'Root Beer', color: '#5B2914', foam: '#FFF7E0' },
    { name: 'Cola', color: '#4A1F12', foam: '#EBD3B5' },
    { name: 'Cherry', color: '#B91C1C', foam: '#FECACA' },
    { name: 'Orange', color: '#EA580C', foam: '#FED7AA' }
  ];

  const HOTDOG_ART_MAP = {
    bun: 'hotdog_bun',
    frank: 'hotdog_frank',
    onions: 'diced_onions',
    mustard: 'mustard_hotdog',
    ketchup: 'ketchup_hotdog',
    relish: 'relish_hotdog',
    chili: 'chili',
    cheese: 'cheddar_slice'
  };

  window.OUB_CUISINES.american = {
    id: 'american',
    name: 'American',
    emoji: '🍔',
    accent: '#C42021',
    tagline: 'Griddle grease, crispy edges & chrome-counter charm.',
    venues: ['Grease Wagon', 'Corner Counter', 'Chrome Diner', 'Prime Chophouse', 'The Gilded Grill'],
    heroDish: 'am_smash_burger',
    secretBonusChance: 0.04,
    drinkFlavors: SODA_FLAVORS,
    customQuips: [
      'Extra crispy lace on that smash patty, chef!',
      'Smells like chrome stools and golden fries in here!',
      'Give me that classic neon-diner energy!'
    ],
    dishes: [
      {
        id: 'am_smash_burger', name: 'Smash Burger', cuisine: 'american', type: 'main', tier: 1,
        basePrice: 8, unlockCost: 0,
        img: './assets/dishes/am_smash_burger.png',
        stackMode: 'tower',
        topCap: 'burger_bun_top',
        artMap: {
          bun: 'burger_bun_bottom', patty: 'burger_patty', cheese: 'american_cheese',
          onions: 'sliced_onions', pickles: 'pickle_chips', lettuce: 'lettuce_leaf',
          tomato: 'tomato_slice', mustard: 'mustard_burger', ketchup: 'ketchup_burger', mayo: 'mayo'
        },
        steps: [
          { type: 'tap', label: 'Smash Patty', taps: 5 },
          { type: 'temp', label: 'Sear Temp' },
          { type: 'build', label: 'Stack Burger' }
        ],
        baseIngredients: ['Bun', 'Patty', 'Cheese', 'Onions', 'Pickles'],
        allowedMods: [{ kind: 'NO', item: 'Onions' }, { kind: 'NO', item: 'Pickles' }, { kind: 'EXTRA', item: 'Cheese' }],
        svgRecipe: { shape: 'burger', bun: '#E29E4A', patty: '#6B3520', cheese: '#F7BC2E', accent: '#3FA34D', double: false }
      },
      {
        id: 'am_hot_dog', name: 'Classic Hot Dog', cuisine: 'american', type: 'main', tier: 2,
        basePrice: 11, unlockCost: 110,
        img: './assets/dishes/am_hot_dog.png',
        stackMode: 'cradle',
        artMap: HOTDOG_ART_MAP,
        steps: [
          { type: 'sweetspot', label: 'Grill Frank' },
          { type: 'build', label: 'Dress Dog' }
        ],
        baseIngredients: ['Bun', 'Frank', 'Mustard', 'Onions', 'Relish'],
        allowedMods: [{ kind: 'NO', item: 'Onions' }, { kind: 'NO', item: 'Relish' }, { kind: 'EXTRA', item: 'Mustard' }],
        svgRecipe: { shape: 'hotdog', bun: '#E5A855', frank: '#C94A2F', sauce: '#F5C525', garnish: '#3B943B' }
      },
      {
        id: 'am_chicken_sando', name: 'Crispy Chicken Sando', cuisine: 'american', type: 'main', tier: 3,
        basePrice: 15, unlockCost: 240,
        img: './assets/dishes/am_chicken_sando.png',
        stackMode: 'tower',
        topCap: 'burger_bun_top',
        artMap: {
          bun: 'burger_bun_bottom', crispy_chicken: 'crispy_chicken', pickles: 'pickle_chips',
          lettuce: 'lettuce_leaf', tomato: 'tomato_slice', mayo: 'mayo', spicy_mayo: 'spicy_mayo'
        },
        steps: [
          { type: 'tap', label: 'Dredge & Press', taps: 5 },
          { type: 'sweetspot', label: 'Golden Fry' },
          { type: 'build', label: 'Assemble Sando' }
        ],
        baseIngredients: ['Bun', 'Crispy Chicken', 'Pickles', 'Lettuce', 'Mayo'],
        allowedMods: [{ kind: 'NO', item: 'Pickles' }, { kind: 'NO', item: 'Mayo' }, { kind: 'EXTRA', item: 'Spicy Mayo' }],
        svgRecipe: { shape: 'burger', bun: '#E6A756', patty: '#D88227', cheese: '#FFF3C7', accent: '#4C9A2A', double: false }
      },
      {
        id: 'am_bbq_double', name: 'BBQ Bacon Double', cuisine: 'american', type: 'main', tier: 4,
        basePrice: 21, unlockCost: 520,
        img: './assets/dishes/am_bbq_double.png',
        stackMode: 'tower',
        topCap: 'burger_bun_top',
        artMap: {
          bun: 'burger_bun_bottom', patty: 'burger_patty', cheese: 'cheddar_slice',
          bacon: 'bacon_strips', bbq_sauce: 'bbq_sauce', onions: 'sliced_onions'
        },
        steps: [
          { type: 'tap', label: 'Smash Double', taps: 6 },
          { type: 'temp', label: 'Grill Temp' },
          { type: 'hold', label: 'Glaze BBQ' },
          { type: 'build', label: 'Stack Tower' }
        ],
        baseIngredients: ['Bun', 'Patty', 'Cheese', 'Bacon', 'BBQ Sauce'],
        allowedMods: [{ kind: 'EXTRA', item: 'Bacon' }, { kind: 'EXTRA', item: 'Cheese' }, { kind: 'NO', item: 'BBQ Sauce' }],
        svgRecipe: { shape: 'burger', bun: '#DA903A', patty: '#5B2B19', cheese: '#F5A623', accent: '#A62C2B', double: true }
      },
      {
        id: 'am_ribeye', name: 'Dry-Aged Ribeye', cuisine: 'american', type: 'main', tier: 5, unlockTier: 4,
        basePrice: 30, unlockCost: 950,
        img: './assets/dishes/am_ribeye.png',
        stackMode: 'flat',
        artMap: {
          patty: 'ribeye_steak', steak: 'ribeye_steak', ribeye: 'ribeye_steak',
          herb_butter: 'herb_butter', garlic: 'garlic', sea_salt: 'sea_salt', black_pepper: 'black_pepper'
        },
        steps: [
          { type: 'tap', label: 'Crust Pepper', taps: 6 },
          { type: 'temp', label: 'Steak Temp' },
          { type: 'hold', label: 'Butter Baste' },
          { type: 'build', label: 'Plate & Garnish' }
        ],
        baseIngredients: ['Patty', 'Herb Butter', 'Garlic', 'Sea Salt'],
        allowedMods: [{ kind: 'EXTRA', item: 'Herb Butter' }, { kind: 'NO', item: 'Garlic' }, { kind: 'EXTRA', item: 'Black Pepper' }],
        svgRecipe: { shape: 'steak', meat: '#6E2E1E', sear: '#2E130B', butter: '#FCE570', herb: '#2F8F46' }
      },
      {
        id: 'am_fries', name: 'Crinkle Fries', cuisine: 'american', type: 'side', tier: 1,
        basePrice: 5, unlockCost: 55,
        img: './assets/dishes/am_fries.png',
        stackMode: 'plate',
        vesselBase: 'fry_basket',
        vesselFill: 'french_fries',
        artMap: {
          fries: 'french_fries', sea_salt: 'sea_salt', cheese: 'cheddar_slice',
          ketchup: 'ketchup_burger', spicy_mayo: 'spicy_mayo', chili: 'chili',
          bacon: 'bacon_strips', onions: 'diced_onions'
        },
        steps: [
          { type: 'sweetspot', label: 'Crisp Basket' },
          { type: 'tap', label: 'Toss Salt', taps: 4 }
        ],
        baseIngredients: ['Sea Salt'],
        allowedMods: [{ kind: 'EXTRA', item: 'Cheese' }, { kind: 'NO', item: 'Sea Salt' }],
        svgRecipe: { shape: 'fries_basket', itemColor: '#F4C144', basket: '#C42021', style: 'fries' }
      },
      {
        id: 'am_onion_rings', name: 'Beer-Battered Onion Rings', cuisine: 'american', type: 'side', tier: 2,
        basePrice: 7, unlockCost: 130,
        img: './assets/dishes/am_onion_rings.png',
        stackMode: 'plate',
        vesselBase: 'fry_basket',
        artMap: { bbq_sauce: 'bbq_sauce', ketchup: 'ketchup_burger', spicy_mayo: 'spicy_mayo' },
        steps: [{ type: 'sweetspot', label: 'Fry Rings' }],
        baseIngredients: ['BBQ Sauce'],
        allowedMods: [{ kind: 'EXTRA', item: 'BBQ Sauce' }],
        svgRecipe: { shape: 'fries_basket', itemColor: '#D98C32', basket: '#2A221E', style: 'rings' }
      },
      {
        id: 'am_mac_cheese', name: 'Loaded Mac & Cheese', cuisine: 'american', type: 'side', tier: 3,
        basePrice: 10, unlockCost: 260,
        img: './assets/dishes/am_mac_cheese.png',
        stackMode: 'bowl',
        vesselBase: 'mac_bowl',
        artMap: {
          pasta: 'macaroni', cheese: 'cheddar_slice', bacon: 'bacon_strips',
          pepper: 'black_pepper', black_pepper: 'black_pepper', garlic: 'garlic',
          salt: 'sea_salt', sea_salt: 'sea_salt'
        },
        steps: [
          { type: 'hold', label: 'Pour Cheddar' },
          { type: 'tap', label: 'Stir Creamy', taps: 4 }
        ],
        baseIngredients: ['Pasta', 'Cheese', 'Bacon'],
        allowedMods: [{ kind: 'EXTRA', item: 'Bacon' }, { kind: 'EXTRA', item: 'Cheese' }],
        svgRecipe: { shape: 'bowl_side', bowl: '#C42021', fill: '#F7B728', accent: '#A62C2B', style: 'mac' }
      },
      {
        id: 'am_cola', name: 'Draft Cola', cuisine: 'american', type: 'drink', tier: 1,
        basePrice: 4, unlockCost: 45,
        img: './assets/dishes/am_cola.png',
        steps: [{ type: 'drink', label: 'Fountain Pour' }],
        drinkConfig: { mode: 'iced', flavors: SODA_FLAVORS },
        baseIngredients: [],
        allowedMods: [],
        svgRecipe: { shape: 'drink_cup', liquid: '#4A1F12', foam: '#EBD3B5', glass: 'tall', straw: '#DC2626', ice: true }
      },
      {
        id: 'am_milkshake', name: 'Vanilla Milkshake', cuisine: 'american', type: 'drink', tier: 2,
        basePrice: 6, unlockCost: 115,
        img: './assets/dishes/am_milkshake.png',
        steps: [
          { type: 'tap', label: 'Spin Blender', taps: 4 },
          { type: 'drink', label: 'Pour & Whip' }
        ],
        drinkConfig: { mode: 'whip', flavors: SHAKE_FLAVORS },
        baseIngredients: [],
        allowedMods: [],
        svgRecipe: { shape: 'drink_cup', liquid: '#FFF5DB', foam: '#FFFFFF', glass: 'fountain', straw: '#C42021', cherry: true }
      },
      {
        id: 'am_rb_float', name: 'Root Beer Float', cuisine: 'american', type: 'drink', tier: 3,
        basePrice: 8, unlockCost: 210,
        img: './assets/dishes/am_rb_float.png',
        steps: [
          { type: 'drink', label: 'Pour Soda Base' },
          { type: 'tap', label: 'Drop Scoop', taps: 3 }
        ],
        drinkConfig: { mode: 'iced', flavors: FLOAT_FLAVORS },
        baseIngredients: [],
        allowedMods: [],
        svgRecipe: { shape: 'drink_cup', liquid: '#5B2914', foam: '#FFF7E0', glass: 'mug', straw: '#D97706', scoop: true }
      }
    ],
    secretDishes: [
      {
        id: 'am_secret_cheese_fries',
        name: 'Animal-Style Cheese Fries',
        cuisine: 'american',
        type: 'secret',
        tier: 2,
        prereqs: ['am_fries'],
        basePrice: 12,
        img: './assets/dishes/am_secret_cheese_fries.png',
        stackMode: 'plate',
        vesselBase: 'paper_tray',
        vesselFill: 'french_fries',
        artMap: {
          fries: 'french_fries', cheese: 'cheddar_slice', onions: 'diced_onions',
          bacon: 'bacon_strips', spicy_mayo: 'spicy_mayo', chili: 'chili',
          ketchup: 'ketchup_burger', sea_salt: 'sea_salt'
        },
        hint: 'Unlock Crinkle Fries, then listen for late-night regulars asking for melty cheddar & grilled onions.',
        customerQuip: 'Psst… hook me up with those off-menu Animal-Style Cheese Fries!',
        steps: [
          { type: 'sweetspot', label: 'Double-Crisp Fries' },
          { type: 'hold', label: 'Smother Cheddar' },
          { type: 'build', label: 'Load Secret Toppings' }
        ],
        baseIngredients: ['Cheese', 'Onions', 'Bacon', 'Spicy Mayo'],
        allowedMods: [{ kind: 'EXTRA', item: 'Cheese' }, { kind: 'NO', item: 'Onions' }],
        svgRecipe: { shape: 'fries_basket', itemColor: '#F59E0B', basket: '#6D28D9', style: 'fries' }
      },
      {
        id: 'am_secret_chili_dog',
        name: 'Late-Night Chili Dog',
        cuisine: 'american',
        type: 'secret',
        tier: 2,
        prereqs: ['am_hot_dog'],
        basePrice: 15,
        img: './assets/dishes/am_secret_chili_dog.png',
        stackMode: 'cradle',
        vesselBase: 'paper_tray',
        artMap: HOTDOG_ART_MAP,
        hint: 'Unlock Classic Hot Dog — hungry insiders love it buried under chili, cheddar, and onions.',
        customerQuip: 'Hey chef, wink-wink… can you bury a dog in chili & cheese for me?',
        steps: [
          { type: 'sweetspot', label: 'Snap-Char Frank' },
          { type: 'hold', label: 'Ladle Diner Chili' },
          { type: 'build', label: 'Pile Toppings' }
        ],
        baseIngredients: ['Bun', 'Frank', 'Chili', 'Cheese', 'Onions', 'Mustard'],
        allowedMods: [{ kind: 'EXTRA', item: 'Cheese' }, { kind: 'NO', item: 'Onions' }],
        svgRecipe: { shape: 'hotdog', bun: '#E5A855', frank: '#8B261D', sauce: '#F59E0B', garnish: '#FDE047' }
      },
      {
        id: 'am_secret_animal_smash',
        name: 'Mustard-Fried Animal Smash',
        cuisine: 'american',
        type: 'secret',
        tier: 2,
        prereqs: ['am_smash_burger'],
        basePrice: 17,
        img: './assets/dishes/am_secret_animal_smash.png',
        stackMode: 'tower',
        topCap: 'burger_bun_top',
        artMap: {
          bun: 'burger_bun_bottom', patty: 'burger_patty', cheese: 'american_cheese',
          mustard: 'mustard_burger', ketchup: 'ketchup_burger', pickles: 'pickle_chips',
          onions: 'sliced_onions', lettuce: 'lettuce_leaf', tomato: 'tomato_slice'
        },
        hint: 'A hush-hush Smash Burger hack seared straight in yellow mustard with extra cheese.',
        customerQuip: 'I know the code word: Mustard-Fried Animal Smash! Hook me up, chef!',
        steps: [
          { type: 'tap', label: 'Lace-Smash Double', taps: 5 },
          { type: 'temp', label: 'Mustard-Sear Temp' },
          { type: 'build', label: 'Stack Animal Style' }
        ],
        baseIngredients: ['Bun', 'Patty', 'Cheese', 'Mustard', 'Pickles', 'Onions'],
        allowedMods: [{ kind: 'EXTRA', item: 'Cheese' }, { kind: 'NO', item: 'Pickles' }],
        svgRecipe: { shape: 'burger', bun: '#D98E36', patty: '#5E2A17', cheese: '#FACC15', accent: '#EAB308', double: true }
      },
      {
        id: 'am_secret_dirty_soda',
        name: 'Order Up Dirty Soda',
        cuisine: 'american',
        type: 'secret',
        tier: 2,
        prereqs: ['am_cola'],
        basePrice: 10,
        img: './assets/dishes/am_secret_dirty_soda.png',
        hint: 'Unlock Draft Cola — soda fanatics order it spiked with sweet cream and extra ice.',
        customerQuip: 'You didn’t hear it from me… slide me an Order Up Dirty Soda with sweet cream!',
        steps: [
          { type: 'drink', label: 'Mix Dirty Soda' },
          { type: 'tap', label: 'Swirl Sweet Cream', taps: 3 }
        ],
        drinkConfig: { mode: 'iced', flavors: SODA_FLAVORS },
        baseIngredients: [],
        allowedMods: [],
        svgRecipe: { shape: 'drink_cup', liquid: '#7C2D12', foam: '#FFF7ED', glass: 'fountain', straw: '#9333EA', ice: true, cherry: true }
      }
    ]
  };

  if (!window.OUB_CUISINE_ORDER.includes('american')) {
    window.OUB_CUISINE_ORDER.push('american');
  }
})();

/* Order Up, Buttercup — American Cuisine Module (v1.2.0) */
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
      'Extra crispy lace on that smash patty, Buttercup!',
      'Smells like chrome stools and golden fries in here!',
      'Give me that classic neon-diner energy!'
    ],
    dishes: [
      {
        id: 'am_smash_burger', name: 'Smash Burger', cuisine: 'american', type: 'main', tier: 1,
        basePrice: 8, unlockCost: 0,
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
        steps: [{ type: 'sweetspot', label: 'Fry Rings' }],
        baseIngredients: ['BBQ Sauce'],
        allowedMods: [{ kind: 'EXTRA', item: 'BBQ Sauce' }],
        svgRecipe: { shape: 'fries_basket', itemColor: '#D98C32', basket: '#2A221E', style: 'rings' }
      },
      {
        id: 'am_mac_cheese', name: 'Loaded Mac & Cheese', cuisine: 'american', type: 'side', tier: 3,
        basePrice: 10, unlockCost: 260,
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
        steps: [{ type: 'drink', label: 'Fountain Pour' }],
        drinkConfig: { mode: 'iced', flavors: SODA_FLAVORS },
        baseIngredients: [],
        allowedMods: [],
        svgRecipe: { shape: 'drink_cup', liquid: '#4A1F12', foam: '#EBD3B5', glass: 'tall', straw: '#DC2626', ice: true }
      },
      {
        id: 'am_milkshake', name: 'Vanilla Milkshake', cuisine: 'american', type: 'drink', tier: 2,
        basePrice: 6, unlockCost: 115,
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
        hint: 'Unlock Classic Hot Dog — hungry insiders love it buried under chili, cheddar, and onions.',
        customerQuip: 'Hey chef, wink-wink… can you bury a dog in chili & cheese for me?',
        steps: [
          { type: 'sweetspot', label: 'Snap-Char Frank' },
          { type: 'hold', label: 'Ladle Diner Chili' },
          { type: 'build', label: 'Pile Toppings' }
        ],
        baseIngredients: ['Bun', 'Frank', 'Cheese', 'Onions', 'Mustard'],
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
        hint: 'A hush-hush Smash Burger hack seared straight in yellow mustard with extra cheese.',
        customerQuip: 'I know the code word: Mustard-Fried Animal Smash! Hook me up, Buttercup!',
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
        name: 'Buttercup Dirty Soda',
        cuisine: 'american',
        type: 'secret',
        tier: 2,
        prereqs: ['am_cola'],
        basePrice: 10,
        hint: 'Unlock Draft Cola — soda fanatics order it spiked with sweet cream and extra ice.',
        customerQuip: 'You didn’t hear it from me… slide me a Buttercup Dirty Soda with sweet cream!',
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

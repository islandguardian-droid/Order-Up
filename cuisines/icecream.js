/* Order Up, Buttercup — Ice Cream Shop Cuisine Module (v1.2.0) */
(() => {
  'use strict';

  window.OUB_CUISINES = window.OUB_CUISINES || {};
  window.OUB_CUISINE_ORDER = window.OUB_CUISINE_ORDER || [];

  const FLOAT_FLAVORS = [
    { name: 'Root Beer', color: '#5B2914', foam: '#FFF7E0' },
    { name: 'Cola', color: '#4A1F12', foam: '#EBD3B5' },
    { name: 'Orange', color: '#EA580C', foam: '#FED7AA' },
    { name: 'Cold Brew', color: '#3B2014', foam: '#D6B89C' }
  ];

  const AFFOGATO_ROASTS = [
    { name: 'Cold Brew', color: '#3B2014', foam: '#D6B89C' },
    { name: 'House Roast', color: '#4A2511', foam: '#C68B59' },
    { name: 'Dark Roast', color: '#1F110B', foam: '#A46A3E' }
  ];

  window.OUB_CUISINES.icecream = {
    id: 'icecream',
    name: 'Ice Cream Shop',
    emoji: '🍦',
    accent: '#CE376B',
    tagline: 'Strict scoop towers, velvet swirls & beat-the-melt chill.',
    venues: ['Scoop Cart', 'Creamery Window', 'Retro Parlor', 'Artisan Gelateria', 'Palace Confectionery'],
    heroDish: 'ic_soft_serve',
    drinkFlavors: FLOAT_FLAVORS,
    customQuips: [
      'Stack those scoops sky-high and don’t skimp on the hot fudge!',
      'Fresh waffle cones smell like pure summer joy!',
      'Brain freeze is just a state of mind—hit me, Buttercup!'
    ],
    dishes: [
      {
        id: 'ic_soft_serve', name: 'Soft-Serve Swirl', cuisine: 'icecream', type: 'main', tier: 1,
        basePrice: 8, unlockCost: 0,
        steps: [
          { type: 'swirl_cap', label: 'Pull Velvet Swirl' },
          { type: 'build', label: 'Top Cone' }
        ],
        baseIngredients: ['Waffle Cone', 'Vanilla Swirl', 'Sprinkles', 'Choc Dip'],
        allowedMods: [{ kind: 'NO', item: 'Sprinkles' }, { kind: 'NO', item: 'Choc Dip' }, { kind: 'EXTRA', item: 'Sprinkles' }],
        svgRecipe: { shape: 'soft_serve', cone: '#D99445', cream: '#FFF9E8', dip: '#4A2511', sprinkles: true }
      },
      {
        id: 'ic_double_cone', name: 'Double Scoop Cone', cuisine: 'icecream', type: 'main', tier: 2,
        basePrice: 11, unlockCost: 110,
        steps: [
          { type: 'scoop_tower', label: 'Stack Scoop Order' },
          { type: 'build', label: 'Crown Cone' }
        ],
        scoopCount: 2,
        scoopPool: ['Vanilla Scoop', 'Choc Scoop', 'Berry Scoop', 'Mint Chip'],
        baseIngredients: ['Waffle Cone', 'Choc Scoop', 'Berry Scoop', 'Sprinkles', 'Cherry'],
        allowedMods: [{ kind: 'NO', item: 'Cherry' }, { kind: 'EXTRA', item: 'Sprinkles' }, { kind: 'EXTRA', item: 'Hot Fudge' }],
        svgRecipe: { shape: 'double_cone', cone: '#D99445', scoop1: '#6B3E26', scoop2: '#E84A7F', cherry: true }
      },
      {
        id: 'ic_banana_split', name: 'Classic Banana Split', cuisine: 'icecream', type: 'main', tier: 3,
        basePrice: 16, unlockCost: 245,
        steps: [
          { type: 'scoop_tower', label: 'Stack Split Scoops' },
          { type: 'build', label: 'Crown Split' }
        ],
        scoopCount: 3,
        scoopPool: ['Vanilla Scoop', 'Choc Scoop', 'Berry Scoop', 'Mint Chip'],
        baseIngredients: ['Banana', 'Choc Scoop', 'Berry Scoop', 'Whipped Cream', 'Nuts', 'Cherry'],
        allowedMods: [{ kind: 'NO', item: 'Nuts' }, { kind: 'EXTRA', item: 'Whipped Cream' }, { kind: 'NO', item: 'Cherry' }],
        svgRecipe: { shape: 'banana_split', s1: '#FFF6DC', s2: '#6B3E26', s3: '#F472B6', banana: '#FDE047' }
      },
      {
        id: 'ic_brownie_sundae', name: 'Hot Fudge Brownie Sundae', cuisine: 'icecream', type: 'main', tier: 4,
        basePrice: 21, unlockCost: 520,
        steps: [
          { type: 'sweetspot', label: 'Warm Brownie' },
          { type: 'scoop_tower', label: 'Stack Sundae Scoops' },
          { type: 'hold', label: 'Pour Hot Fudge' }
        ],
        scoopCount: 2,
        scoopPool: ['Vanilla Scoop', 'Choc Scoop', 'Berry Scoop'],
        baseIngredients: ['Warm Brownie', 'Vanilla Swirl', 'Hot Fudge', 'Whipped Cream', 'Nuts', 'Cherry'],
        allowedMods: [{ kind: 'NO', item: 'Nuts' }, { kind: 'EXTRA', item: 'Hot Fudge' }, { kind: 'EXTRA', item: 'Whipped Cream' }],
        svgRecipe: { shape: 'sundae', brownie: '#452315', scoop: '#FFF8E6', fudge: '#2E140B', cherry: true }
      },
      {
        id: 'ic_gelato_flight', name: 'Artisanal Gelato Flight', cuisine: 'icecream', type: 'main', tier: 5, unlockTier: 4,
        basePrice: 29, unlockCost: 940,
        steps: [
          { type: 'scoop_tower', label: 'Plate Gelato Order' },
          { type: 'sweetspot', label: 'Temper Texture' },
          { type: 'build', label: 'Garnish Flight' }
        ],
        scoopCount: 3,
        scoopPool: ['Pistachio', 'Stracciatella', 'Berry Scoop', 'Choc Scoop'],
        baseIngredients: ['Pistachio', 'Stracciatella', 'Berry Scoop', 'Wafer', 'Nuts'],
        allowedMods: [{ kind: 'NO', item: 'Nuts' }, { kind: 'EXTRA', item: 'Wafer' }],
        svgRecipe: { shape: 'gelato_flight', g1: '#84CC16', g2: '#F1F5F9', g3: '#E11D48', wafer: '#D99445' }
      },
      {
        id: 'ic_waffle_chips', name: 'Waffle Cone Chips', cuisine: 'icecream', type: 'side', tier: 1,
        basePrice: 5, unlockCost: 50,
        steps: [
          { type: 'sweetspot', label: 'Press Waffle' },
          { type: 'tap', label: 'Snap Chips', taps: 4 }
        ],
        baseIngredients: ['Choc Dip'],
        allowedMods: [{ kind: 'EXTRA', item: 'Hot Fudge' }],
        svgRecipe: { shape: 'fries_basket', itemColor: '#DDA152', basket: '#CE376B', style: 'chips' }
      },
      {
        id: 'ic_cookie_bites', name: 'Warm Cookie Bites', cuisine: 'icecream', type: 'side', tier: 2,
        basePrice: 7, unlockCost: 125,
        steps: [{ type: 'sweetspot', label: 'Bake Gooey' }],
        baseIngredients: ['Choc Dip'],
        allowedMods: [{ kind: 'EXTRA', item: 'Whipped Cream' }],
        svgRecipe: { shape: 'bowl_side', bowl: '#CE376B', fill: '#C88A4B', accent: '#4A2511', style: 'cookies' }
      },
      {
        id: 'ic_churro_dippers', name: 'Mini Churro Dippers', cuisine: 'icecream', type: 'side', tier: 3,
        basePrice: 9, unlockCost: 240,
        steps: [
          { type: 'sweetspot', label: 'Crisp Dippers' },
          { type: 'hold', label: 'Side Fudge' }
        ],
        baseIngredients: ['Hot Fudge'],
        allowedMods: [{ kind: 'EXTRA', item: 'Hot Fudge' }],
        svgRecipe: { shape: 'fries_basket', itemColor: '#C57B32', basket: '#2B8E82', style: 'churros' }
      },
      {
        id: 'ic_rb_float', name: 'Root Beer Float', cuisine: 'icecream', type: 'drink', tier: 1,
        basePrice: 5, unlockCost: 45,
        steps: [
          { type: 'drink', label: 'Pour Float Base' },
          { type: 'swirl_cap', label: 'Cap Float Foam' }
        ],
        drinkConfig: { mode: 'iced', flavors: FLOAT_FLAVORS },
        baseIngredients: [],
        allowedMods: [],
        svgRecipe: { shape: 'drink_cup', liquid: '#5B2914', foam: '#FFF7E0', glass: 'fountain', straw: '#CE376B', scoop: true, ice: true }
      },
      {
        id: 'ic_cold_brew_float', name: 'Cold Brew Float', cuisine: 'icecream', type: 'drink', tier: 2,
        basePrice: 6, unlockCost: 115,
        steps: [
          { type: 'drink', label: 'Pour Cold Brew' },
          { type: 'swirl_cap', label: 'Cap Cold-Brew Foam' }
        ],
        drinkConfig: { mode: 'iced', flavors: FLOAT_FLAVORS },
        baseIngredients: [],
        allowedMods: [],
        svgRecipe: { shape: 'drink_cup', liquid: '#3B2014', foam: '#FFF7E0', glass: 'tall', straw: '#92400E', scoop: true, ice: true }
      },
      {
        id: 'ic_berry_fizz', name: 'Berry Sorbet Fizz', cuisine: 'icecream', type: 'drink', tier: 3,
        basePrice: 8, unlockCost: 205,
        steps: [
          { type: 'drink', label: 'Pour Parlor Fizz' },
          { type: 'swirl_cap', label: 'Cap Sorbet Foam' }
        ],
        drinkConfig: { mode: 'iced', flavors: FLOAT_FLAVORS },
        baseIngredients: [],
        allowedMods: [],
        svgRecipe: { shape: 'drink_cup', liquid: '#E11D48', foam: '#FFE4E6', glass: 'fountain', straw: '#2B8E82', scoop: true, cherry: true, ice: true }
      }
    ],
    secretDishes: [
      {
        id: 'ic_secret_cookie_monster',
        name: 'Cookie Monster Sandwich',
        cuisine: 'icecream',
        type: 'secret',
        tier: 2,
        prereqs: ['ic_cookie_bites'],
        basePrice: 15,
        hint: 'Unlock Warm Cookie Bites — sweet-tooth insiders squish chilled scoops right between two warm cookies!',
        customerQuip: 'Squish a giant scoop between two warm cookies—Cookie Monster Sandwich, please!',
        steps: [
          { type: 'sweetspot', label: 'Warm Cookies' },
          { type: 'tap', label: 'Roll Sprinkles', taps: 4 },
          { type: 'build', label: 'Press Sandwich' }
        ],
        baseIngredients: ['Vanilla Swirl', 'Choc Scoop', 'Sprinkles', 'Choc Dip'],
        allowedMods: [{ kind: 'EXTRA', item: 'Sprinkles' }, { kind: 'NO', item: 'Choc Dip' }],
        svgRecipe: { shape: 'burger', bun: '#C88A4B', patty: '#FFF9E8', cheese: '#4A2511', accent: '#EC4899', double: false }
      },
      {
        id: 'ic_secret_affogato_swirl',
        name: 'Espresso Swirl Affogato',
        cuisine: 'icecream',
        type: 'secret',
        tier: 2,
        prereqs: ['ic_soft_serve', 'ic_cold_brew_float'],
        basePrice: 14,
        hint: 'Unlock Cold Brew Float — coffee fanatics drown a towering Soft-Serve Swirl in hot dark roast!',
        customerQuip: 'Psst… swirl soft-serve in a cup and pour hot dark roast over it! Hook me up!',
        steps: [
          { type: 'swirl_cap', label: 'Swirl Velvet Base' },
          { type: 'drink', label: 'Pour Hot Espresso' }
        ],
        drinkConfig: { mode: 'hot', flavors: AFFOGATO_ROASTS },
        baseIngredients: [],
        allowedMods: [],
        svgRecipe: { shape: 'drink_cup', liquid: '#3B1F14', foam: '#FFF9E8', glass: 'fountain', straw: '#9333EA', scoop: true }
      },
      {
        id: 'ic_secret_churro_sundae',
        name: 'Churro Bowl Sundae',
        cuisine: 'icecream',
        type: 'secret',
        tier: 3,
        prereqs: ['ic_churro_dippers'],
        basePrice: 20,
        hint: 'Unlock Mini Churro Dippers — parlor regulars order cinnamon churros tangled in fudge & whipped cream.',
        customerQuip: 'Build me an off-menu Churro Bowl Sundae dripping in hot fudge, Buttercup!',
        steps: [
          { type: 'sweetspot', label: 'Crisp Churro Bowl' },
          { type: 'hold', label: 'Flood Hot Fudge' },
          { type: 'build', label: 'Crown Sundae' }
        ],
        baseIngredients: ['Vanilla Swirl', 'Hot Fudge', 'Whipped Cream', 'Sprinkles', 'Cherry'],
        allowedMods: [{ kind: 'EXTRA', item: 'Hot Fudge' }, { kind: 'NO', item: 'Cherry' }],
        svgRecipe: { shape: 'sundae', brownie: '#C57B32', scoop: '#FFF9E8', fudge: '#3E1F14', cherry: true }
      },
      {
        id: 'ic_secret_neapolitan_tower',
        name: 'Triple-Decker Waffle Tower',
        cuisine: 'icecream',
        type: 'secret',
        tier: 2,
        prereqs: ['ic_double_cone'],
        basePrice: 17,
        hint: 'Unlock Double Scoop Cone — daring diners challenge you to balance a forbidden third scoop!',
        customerQuip: 'I double-dog dare you: stack a secret Triple-Decker Waffle Tower for me!',
        steps: [
          { type: 'scoop_tower', label: 'Stack Triple Tower' },
          { type: 'build', label: 'Crown Tower' }
        ],
        scoopCount: 3,
        scoopPool: ['Vanilla Scoop', 'Choc Scoop', 'Berry Scoop', 'Mint Chip'],
        baseIngredients: ['Waffle Cone', 'Vanilla Swirl', 'Choc Scoop', 'Berry Scoop', 'Cherry'],
        allowedMods: [{ kind: 'EXTRA', item: 'Sprinkles' }, { kind: 'NO', item: 'Cherry' }],
        svgRecipe: { shape: 'banana_split', s1: '#FFF9E8', s2: '#6B3E26', s3: '#E84A7F', banana: '#D99445' }
      }
    ]
  };

  if (!window.OUB_CUISINE_ORDER.includes('icecream')) {
    window.OUB_CUISINE_ORDER.push('icecream');
  }
})();

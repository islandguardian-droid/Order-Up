/* Order Up, Buttercup — Italian Cuisine Module (v1.2.0) */
(() => {
  'use strict';

  window.OUB_CUISINES = window.OUB_CUISINES || {};
  window.OUB_CUISINE_ORDER = window.OUB_CUISINE_ORDER || [];

  const SODA_FLAVORS = [
    { name: 'Blood Orange', color: '#EA580C', foam: '#FED7AA' },
    { name: 'Lemon', color: '#FACC15', foam: '#FEF9C3' },
    { name: 'Grapefruit', color: '#F43F5E', foam: '#FFE4E6' }
  ];

  const ESPRESSO_ROASTS = [
    { name: 'House Roast', color: '#3B1F14', foam: '#C68B59' },
    { name: 'Dark Roast', color: '#1F110B', foam: '#A46A3E' },
    { name: 'Hazelnut', color: '#5A311D', foam: '#DFB07E' }
  ];

  window.OUB_CUISINES.italian = {
    id: 'italian',
    name: 'Italian',
    emoji: '🍝',
    accent: '#B32828',
    tagline: 'Al dente pasta, tableside Parm & nonna pride.',
    venues: ['Pasta Cart', 'Sub & Pasta Counter', 'Family Trattoria', 'Velvet Osteria', "La Cucina d'Oro"],
    heroDish: 'it_meatball_sub',
    drinkFlavors: SODA_FLAVORS,
    customQuips: [
      'Make Nonna proud—plenty of fresh basil & parmigiano!',
      'I can smell that garlic butter from down the avenue!',
      'Al dente perfection, please and grazie!'
    ],
    dishes: [
      {
        id: 'it_meatball_sub', name: 'Meatball Sub', cuisine: 'italian', type: 'main', tier: 1,
        basePrice: 9, unlockCost: 0,
        steps: [
          { type: 'sweetspot', label: 'Toast Roll' },
          { type: 'build', label: 'Load Sub' },
          { type: 'saywhen', label: 'Say When! Parm' }
        ],
        baseIngredients: ['Hoagie Roll', 'Meatballs', 'Marinara', 'Provolone', 'Basil'],
        allowedMods: [{ kind: 'EXTRA', item: 'Provolone' }, { kind: 'NO', item: 'Basil' }, { kind: 'EXTRA', item: 'Marinara' }],
        svgRecipe: { shape: 'sub', roll: '#DF9D4B', ball: '#7C3220', sauce: '#C92A2A', cheese: '#FFF4D2' }
      },
      {
        id: 'it_spaghetti', name: 'Spaghetti Marinara', cuisine: 'italian', type: 'main', tier: 2,
        basePrice: 12, unlockCost: 115,
        steps: [
          { type: 'stir', label: 'Stir Al Dente' },
          { type: 'build', label: 'Garnish Bowl' },
          { type: 'saywhen', label: 'Say When! Parm' }
        ],
        baseIngredients: ['Pasta', 'Marinara', 'Parmesan', 'Basil'],
        allowedMods: [{ kind: 'EXTRA', item: 'Parmesan' }, { kind: 'NO', item: 'Basil' }, { kind: 'EXTRA', item: 'Meatballs' }],
        svgRecipe: { shape: 'pasta', bowl: '#FFFDF7', pasta: '#F2C96B', sauce: '#C92A2A', garnish: '#2F9E44' }
      },
      {
        id: 'it_chicken_parm', name: 'Chicken Parmigiana', cuisine: 'italian', type: 'main', tier: 3,
        basePrice: 16, unlockCost: 250,
        steps: [
          { type: 'tap', label: 'Pound Cutlet', taps: 5 },
          { type: 'sweetspot', label: 'Pan-Fry Crisp' },
          { type: 'build', label: 'Top & Broil' },
          { type: 'saywhen', label: 'Say When! Parm' }
        ],
        baseIngredients: ['Breaded Chicken', 'Marinara', 'Mozzarella', 'Basil', 'Parmesan'],
        allowedMods: [{ kind: 'EXTRA', item: 'Mozzarella' }, { kind: 'NO', item: 'Basil' }, { kind: 'EXTRA', item: 'Marinara' }],
        svgRecipe: { shape: 'cutlet', cutlet: '#D47F2A', sauce: '#C92A2A', top: '#FFF7D6', side: '#F2C96B' }
      },
      {
        id: 'it_carbonara', name: 'Creamy Carbonara', cuisine: 'italian', type: 'main', tier: 4,
        basePrice: 22, unlockCost: 530,
        steps: [
          { type: 'temp', label: 'Sear Pancetta' },
          { type: 'stir', label: 'Emulsify Al Dente' },
          { type: 'build', label: 'Finish Pasta' },
          { type: 'saywhen', label: 'Say When! Parm' }
        ],
        baseIngredients: ['Pasta', 'Pancetta', 'Egg Yolk', 'Parmesan', 'Black Pepper'],
        allowedMods: [{ kind: 'EXTRA', item: 'Pancetta' }, { kind: 'EXTRA', item: 'Black Pepper' }, { kind: 'NO', item: 'Black Pepper' }],
        svgRecipe: { shape: 'pasta', bowl: '#2B2523', pasta: '#F8DE8B', sauce: '#FCE8A6', garnish: '#B93838' }
      },
      {
        id: 'it_risotto', name: 'Truffle Risotto', cuisine: 'italian', type: 'main', tier: 5, unlockTier: 4,
        basePrice: 31, unlockCost: 960,
        steps: [
          { type: 'hold', label: 'Ladle Broth' },
          { type: 'stir', label: 'Stir Risotto' },
          { type: 'build', label: 'Shave Truffle' },
          { type: 'saywhen', label: 'Say When! Parm' }
        ],
        baseIngredients: ['Arborio Rice', 'Parmesan', 'Herb Butter', 'Truffle'],
        allowedMods: [{ kind: 'EXTRA', item: 'Truffle' }, { kind: 'EXTRA', item: 'Parmesan' }],
        svgRecipe: { shape: 'pasta', bowl: '#1E1B19', pasta: '#F7EBD2', sauce: '#EAD9B7', garnish: '#3F2E26' }
      },
      {
        id: 'it_garlic_knots', name: 'Garlic Knots', cuisine: 'italian', type: 'side', tier: 1,
        basePrice: 5, unlockCost: 55,
        steps: [
          { type: 'sweetspot', label: 'Bake Golden' },
          { type: 'tap', label: 'Brush Garlic', taps: 4 }
        ],
        baseIngredients: ['Garlic', 'Parmesan'],
        allowedMods: [{ kind: 'EXTRA', item: 'Garlic' }, { kind: 'EXTRA', item: 'Marinara' }],
        svgRecipe: { shape: 'fries_basket', itemColor: '#E5AE58', basket: '#2F7A4D', style: 'knots' }
      },
      {
        id: 'it_caesar_salad', name: 'Caesar Salad', cuisine: 'italian', type: 'side', tier: 2,
        basePrice: 7, unlockCost: 130,
        steps: [
          { type: 'tap', label: 'Toss Greens', taps: 4 },
          { type: 'saywhen', label: 'Say When! Parm' }
        ],
        baseIngredients: ['Lettuce', 'Parmesan'],
        allowedMods: [{ kind: 'EXTRA', item: 'Parmesan' }],
        svgRecipe: { shape: 'bowl_side', bowl: '#FFFDF7', fill: '#4AA84B', accent: '#E5C07B', style: 'salad' }
      },
      {
        id: 'it_bruschetta', name: 'Tomato Bruschetta', cuisine: 'italian', type: 'side', tier: 3,
        basePrice: 10, unlockCost: 250,
        steps: [
          { type: 'tap', label: 'Dice Tomatoes', taps: 4 },
          { type: 'sweetspot', label: 'Char Crostini' }
        ],
        baseIngredients: ['Tomato', 'Basil', 'Garlic'],
        allowedMods: [{ kind: 'NO', item: 'Garlic' }, { kind: 'EXTRA', item: 'Basil' }],
        svgRecipe: { shape: 'bowl_side', bowl: '#7C4A26', fill: '#DC2626', accent: '#2F9E44', style: 'bruschetta' }
      },
      {
        id: 'it_blood_orange', name: 'Blood Orange Soda', cuisine: 'italian', type: 'drink', tier: 1,
        basePrice: 4, unlockCost: 45,
        steps: [{ type: 'drink', label: 'Pour Aranciata' }],
        drinkConfig: { mode: 'iced', flavors: SODA_FLAVORS },
        baseIngredients: [],
        allowedMods: [],
        svgRecipe: { shape: 'drink_cup', liquid: '#EA580C', foam: '#FED7AA', glass: 'tall', straw: '#B32828', citrus: '#F97316', ice: true }
      },
      {
        id: 'it_espresso', name: 'Double Espresso', cuisine: 'italian', type: 'drink', tier: 2,
        basePrice: 5, unlockCost: 110,
        steps: [{ type: 'drink', label: 'Pull Crema Shot' }],
        drinkConfig: { mode: 'hot', flavors: ESPRESSO_ROASTS },
        baseIngredients: [],
        allowedMods: [],
        svgRecipe: { shape: 'drink_cup', liquid: '#3B1F14', foam: '#C68B59', glass: 'espresso', straw: null }
      },
      {
        id: 'it_grape_spritz', name: 'Reserve Grape Spritz', cuisine: 'italian', type: 'drink', tier: 3,
        basePrice: 8, unlockCost: 215,
        steps: [{ type: 'drink', label: 'Pour Citrus Spritz' }],
        drinkConfig: { mode: 'iced', flavors: SODA_FLAVORS },
        baseIngredients: [],
        allowedMods: [],
        svgRecipe: { shape: 'drink_cup', liquid: '#7E1D46', foam: '#FBCFE8', glass: 'wine', straw: null, ice: true }
      }
    ],
    secretDishes: [
      {
        id: 'it_secret_affogato',
        name: 'Affogato',
        cuisine: 'italian',
        type: 'secret',
        tier: 2,
        prereqs: ['it_espresso'],
        basePrice: 13,
        hint: 'Unlock Double Espresso — regulars whisper for a hot shot drowned straight over cold vanilla gelato.',
        customerQuip: 'Psst… drown a scoop of vanilla in hot espresso! Make me an off-menu Affogato!',
        steps: [
          { type: 'drink', label: 'Pull Hot Shot' },
          { type: 'tap', label: 'Drown Gelato', taps: 3 }
        ],
        drinkConfig: { mode: 'hot', flavors: ESPRESSO_ROASTS },
        baseIngredients: [],
        allowedMods: [],
        svgRecipe: { shape: 'drink_cup', liquid: '#3B1F14', foam: '#FFF7E0', glass: 'fountain', straw: null, scoop: true }
      },
      {
        id: 'it_secret_bistecca',
        name: 'Truffle Bistecca Tagliata',
        cuisine: 'italian',
        type: 'secret',
        tier: 2,
        prereqs: ['it_spaghetti'],
        basePrice: 24,
        hint: 'Unlock Spaghetti Marinara — Tuscan insiders ask for seared sliced steak with parmesan and herb butter.',
        customerQuip: 'I hear the chef sears an off-menu Tuscan Bistecca back there… hook me up!',
        steps: [
          { type: 'temp', label: 'Bistecca Temp' },
          { type: 'build', label: 'Plate & Garnish' },
          { type: 'saywhen', label: 'Say When! Parm' }
        ],
        baseIngredients: ['Patty', 'Herb Butter', 'Parmesan', 'Basil', 'Sea Salt'],
        allowedMods: [{ kind: 'EXTRA', item: 'Parmesan' }, { kind: 'NO', item: 'Basil' }],
        svgRecipe: { shape: 'steak', meat: '#7C2D12', sear: '#291008', butter: '#FDE68A', herb: '#2F9E44' }
      },
      {
        id: 'it_secret_vodka_rigatoni',
        name: 'Spicy Vodka Rigatoni',
        cuisine: 'italian',
        type: 'secret',
        tier: 2,
        prereqs: ['it_spaghetti'],
        basePrice: 18,
        hint: 'Unlock Spaghetti Marinara — foodies beg for creamy blush chili-oil pasta not printed on the board.',
        customerQuip: 'Don’t tell the other tables—whip me up that Spicy Vodka Rigatoni!',
        steps: [
          { type: 'stir', label: 'Al Dente Rigatoni' },
          { type: 'hold', label: 'Swirl Blush Sauce' },
          { type: 'saywhen', label: 'Say When! Parm' }
        ],
        baseIngredients: ['Pasta', 'Marinara', 'Parmesan', 'Basil', 'Chili Oil'],
        allowedMods: [{ kind: 'EXTRA', item: 'Chili Oil' }, { kind: 'EXTRA', item: 'Parmesan' }],
        svgRecipe: { shape: 'pasta', bowl: '#4C1D95', pasta: '#F6C26B', sauce: '#EA580C', garnish: '#2F9E44' }
      },
      {
        id: 'it_secret_garlic_parm_sub',
        name: 'Garlic-Knot Meatball Melt',
        cuisine: 'italian',
        type: 'secret',
        tier: 2,
        prereqs: ['it_meatball_sub', 'it_garlic_knots'],
        basePrice: 16,
        hint: 'Unlock Garlic Knots alongside Meatball Sub — garlic lovers mash both icons into one toasted melt!',
        customerQuip: 'Buttercup, brush my Meatball Sub in Garlic-Knot butter and double the cheese!',
        steps: [
          { type: 'tap', label: 'Brush Garlic Butter', taps: 4 },
          { type: 'sweetspot', label: 'Broil Bubbly' },
          { type: 'build', label: 'Stuff Melt' }
        ],
        baseIngredients: ['Hoagie Roll', 'Meatballs', 'Garlic', 'Provolone', 'Parmesan'],
        allowedMods: [{ kind: 'EXTRA', item: 'Garlic' }, { kind: 'EXTRA', item: 'Provolone' }],
        svgRecipe: { shape: 'sub', roll: '#E5AE58', ball: '#7C3220', sauce: '#B91C1C', cheese: '#FDE68A' }
      }
    ]
  };

  if (!window.OUB_CUISINE_ORDER.includes('italian')) {
    window.OUB_CUISINE_ORDER.push('italian');
  }
})();

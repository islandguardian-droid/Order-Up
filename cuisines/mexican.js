/* Order Up, Buttercup — Mexican Cuisine Module (v1.2.0) */
(() => {
  'use strict';

  window.OUB_CUISINES = window.OUB_CUISINES || {};
  window.OUB_CUISINE_ORDER = window.OUB_CUISINE_ORDER || [];

  const AGUA_FLAVORS = [
    { name: 'Horchata', color: '#F3E5CE', foam: '#D8B48A' },
    { name: 'Jamaica', color: '#9F1239', foam: '#FDA4AF' },
    { name: 'Tamarind', color: '#92400E', foam: '#FDE68A' },
    { name: 'Lime', color: '#84CC16', foam: '#ECFCCB' }
  ];

  window.OUB_CUISINES.mexican = {
    id: 'mexican',
    name: 'Mexican',
    emoji: '🌮',
    accent: '#CF431C',
    tagline: 'Charred tortillas, salsa heat dials & crisp cantina folds.',
    venues: ['Taco Cart', 'Street Taqueria', 'Neon Cantina', 'Casa Cocina', 'Mezcaleria Cinco'],
    heroDish: 'mx_street_tacos',
    drinkFlavors: AGUA_FLAVORS,
    customQuips: [
      'Double tortillas and don’t be shy with the salsa!',
      'That plancha sizzle brought me in from two blocks away!',
      'Fresh lime and smoky char—let’s go, chef!'
    ],
    dishes: [
      {
        id: 'mx_street_tacos', name: 'Street Tacos', cuisine: 'mexican', type: 'main', tier: 1,
        basePrice: 8, unlockCost: 0,
        steps: [
          { type: 'build', label: 'Top Tacos' },
          { type: 'salsa', label: 'Salsa Heat Dial' },
          { type: 'fold', foldStyle: 'taco', label: 'Pinch Fold Tacos' }
        ],
        baseIngredients: ['Tortilla', 'Carne Asada', 'Onions', 'Cilantro', 'Salsa'],
        allowedMods: [{ kind: 'NO', item: 'Onions' }, { kind: 'NO', item: 'Cilantro' }, { kind: 'EXTRA', item: 'Salsa' }],
        svgRecipe: { shape: 'tacos', shell: '#F1CA78', meat: '#6C3720', salsa: '#DC2626', herb: '#2F9E44' }
      },
      {
        id: 'mx_quesadilla', name: 'Cheese Quesadilla', cuisine: 'mexican', type: 'main', tier: 2,
        basePrice: 11, unlockCost: 110,
        steps: [
          { type: 'build', label: 'Load Quesadilla' },
          { type: 'salsa', label: 'Salsa Heat Dial' },
          { type: 'fold', foldStyle: 'quesadilla', label: 'Press & Sear' }
        ],
        baseIngredients: ['Tortilla', 'Cheese', 'Peppers', 'Sour Cream'],
        allowedMods: [{ kind: 'EXTRA', item: 'Cheese' }, { kind: 'NO', item: 'Sour Cream' }, { kind: 'EXTRA', item: 'Jalapeños' }],
        svgRecipe: { shape: 'quesadilla', shell: '#EAB865', cheese: '#F7C948', dip: '#DC2626' }
      },
      {
        id: 'mx_burrito', name: 'Loaded Burrito', cuisine: 'mexican', type: 'main', tier: 3,
        basePrice: 15, unlockCost: 240,
        steps: [
          { type: 'build', label: 'Stuff Burrito' },
          { type: 'salsa', label: 'Salsa Heat Dial' },
          { type: 'fold', foldStyle: 'burrito', label: 'Fold & Roll Burrito' }
        ],
        baseIngredients: ['Tortilla', 'Carne Asada', 'Rice', 'Beans', 'Guac'],
        allowedMods: [{ kind: 'NO', item: 'Beans' }, { kind: 'EXTRA', item: 'Guac' }, { kind: 'EXTRA', item: 'Cheese' }],
        svgRecipe: { shape: 'burrito', shell: '#EFC986', meat: '#6B3520', guac: '#65A30D', salsa: '#DC2626' }
      },
      {
        id: 'mx_enchiladas', name: 'Enchiladas Rojas', cuisine: 'mexican', type: 'main', tier: 4,
        basePrice: 21, unlockCost: 520,
        steps: [
          { type: 'fold', foldStyle: 'burrito', label: 'Roll Enchiladas' },
          { type: 'salsa', label: 'Salsa Heat Dial' },
          { type: 'build', label: 'Finish Dish' }
        ],
        baseIngredients: ['Tortilla', 'Roja Sauce', 'Cheese', 'Crema', 'Onions'],
        allowedMods: [{ kind: 'EXTRA', item: 'Roja Sauce' }, { kind: 'NO', item: 'Onions' }, { kind: 'EXTRA', item: 'Cheese' }],
        svgRecipe: { shape: 'enchiladas', dish: '#B4532A', sauce: '#B91C1C', crema: '#FFFDF7', cheese: '#FDE68A' }
      },
      {
        id: 'mx_fajitas', name: 'Sizzling Fajita Platter', cuisine: 'mexican', type: 'main', tier: 5, unlockTier: 4,
        basePrice: 30, unlockCost: 950,
        steps: [
          { type: 'temp', label: 'Skillet Temp' },
          { type: 'salsa', label: 'Salsa Heat Dial' },
          { type: 'build', label: 'Plate Platter' }
        ],
        baseIngredients: ['Carne Asada', 'Peppers', 'Onions', 'Guac', 'Tortilla'],
        allowedMods: [{ kind: 'EXTRA', item: 'Guac' }, { kind: 'NO', item: 'Onions' }, { kind: 'EXTRA', item: 'Jalapeños' }],
        svgRecipe: { shape: 'fajitas', meat: '#6A301D', pepper1: '#DC2626', pepper2: '#16A34A', guac: '#65A30D' }
      },
      {
        id: 'mx_elote', name: 'Street Elote', cuisine: 'mexican', type: 'side', tier: 1,
        basePrice: 5, unlockCost: 55,
        steps: [
          { type: 'sweetspot', label: 'Char Corn' },
          { type: 'salsa', label: 'Chili Heat Dial' }
        ],
        baseIngredients: ['Crema', 'Cheese'],
        allowedMods: [{ kind: 'EXTRA', item: 'Chili Oil' }],
        svgRecipe: { shape: 'bowl_side', bowl: '#D97706', fill: '#FACC15', accent: '#DC2626', style: 'elote' }
      },
      {
        id: 'mx_chips_guac', name: 'Chips & Fresh Guac', cuisine: 'mexican', type: 'side', tier: 2,
        basePrice: 7, unlockCost: 130,
        steps: [{ type: 'tap', label: 'Mash Avocado', taps: 5 }],
        baseIngredients: ['Guac', 'Cilantro'],
        allowedMods: [{ kind: 'NO', item: 'Cilantro' }, { kind: 'EXTRA', item: 'Salsa' }],
        svgRecipe: { shape: 'bowl_side', bowl: '#3B3430', fill: '#74B816', accent: '#F2C97D', style: 'guac' }
      },
      {
        id: 'mx_churros', name: 'Cinnamon Churros', cuisine: 'mexican', type: 'side', tier: 3,
        basePrice: 9, unlockCost: 245,
        steps: [
          { type: 'sweetspot', label: 'Fry Crisp' },
          { type: 'tap', label: 'Dust Sugar', taps: 4 }
        ],
        baseIngredients: ['Hot Fudge'],
        allowedMods: [{ kind: 'EXTRA', item: 'Hot Fudge' }],
        svgRecipe: { shape: 'fries_basket', itemColor: '#C57B32', basket: '#CF431C', style: 'churros' }
      },
      {
        id: 'mx_horchata', name: 'Cinnamon Horchata', cuisine: 'mexican', type: 'drink', tier: 1,
        basePrice: 4, unlockCost: 45,
        steps: [{ type: 'drink', label: 'Ladle Agua Fresca' }],
        drinkConfig: { mode: 'iced', flavors: AGUA_FLAVORS },
        baseIngredients: [],
        allowedMods: [],
        svgRecipe: { shape: 'drink_cup', liquid: '#F3E5CE', foam: '#D8B48A', glass: 'tall', straw: '#C57B32', ice: true }
      },
      {
        id: 'mx_lime_soda', name: 'Lime Soda', cuisine: 'mexican', type: 'drink', tier: 2,
        basePrice: 5, unlockCost: 110,
        steps: [{ type: 'drink', label: 'Pour Cantina Fizz' }],
        drinkConfig: { mode: 'iced', flavors: AGUA_FLAVORS },
        baseIngredients: [],
        allowedMods: [],
        svgRecipe: { shape: 'drink_cup', liquid: '#84CC16', foam: '#ECFCCB', glass: 'bottle', straw: '#15803D', citrus: '#65A30D', ice: true }
      },
      {
        id: 'mx_hibiscus', name: 'Hibiscus Agua Fresca', cuisine: 'mexican', type: 'drink', tier: 3,
        basePrice: 7, unlockCost: 205,
        steps: [{ type: 'drink', label: 'Pour Jamaica' }],
        drinkConfig: { mode: 'iced', flavors: AGUA_FLAVORS },
        baseIngredients: [],
        allowedMods: [],
        svgRecipe: { shape: 'drink_cup', liquid: '#9F1239', foam: '#FDA4AF', glass: 'tall', straw: '#F59E0B', ice: true, citrus: '#84CC16' }
      }
    ],
    secretDishes: [
      {
        id: 'mx_secret_quesabirria',
        name: 'Quesabirria Dip',
        cuisine: 'mexican',
        type: 'secret',
        tier: 2,
        prereqs: ['mx_street_tacos'],
        basePrice: 17,
        hint: 'Crispy red-dipped tacos with bubbling cheese and rich consomé—ordered by Street Tacos fans.',
        customerQuip: 'Tell me you’ve got a secret pot of consomé for Quesabirria Dip! Hook me up!',
        steps: [
          { type: 'temp', label: 'Plancha Sear' },
          { type: 'salsa', label: 'Consomé Heat' },
          { type: 'fold', foldStyle: 'taco', label: 'Pinch Crispy Tacos' }
        ],
        baseIngredients: ['Tortilla', 'Carne Asada', 'Cheese', 'Onions', 'Cilantro'],
        allowedMods: [{ kind: 'EXTRA', item: 'Cheese' }, { kind: 'NO', item: 'Cilantro' }],
        svgRecipe: { shape: 'tacos', shell: '#C2410C', meat: '#5C2214', salsa: '#F59E0B', herb: '#2F9E44' }
      },
      {
        id: 'mx_secret_elote_bowl',
        name: 'Flaming Esquites Cup',
        cuisine: 'mexican',
        type: 'secret',
        tier: 2,
        prereqs: ['mx_elote'],
        basePrice: 12,
        hint: 'Unlock Street Elote — locals ask for it shaved into a cup with extra crema and chili heat.',
        customerQuip: 'Shave that elote into a cup and drown it in chili oil—off-menu style!',
        steps: [
          { type: 'sweetspot', label: 'Blister Corn' },
          { type: 'salsa', label: 'Salsa Heat Dial' },
          { type: 'build', label: 'Layer Cup' }
        ],
        baseIngredients: ['Crema', 'Cheese', 'Chili Oil', 'Cilantro'],
        allowedMods: [{ kind: 'EXTRA', item: 'Chili Oil' }, { kind: 'NO', item: 'Cilantro' }],
        svgRecipe: { shape: 'bowl_side', bowl: '#7C3AED', fill: '#FACC15', accent: '#DC2626', style: 'mac' }
      },
      {
        id: 'mx_secret_cali_burrito',
        name: 'Surfside Cali Burrito',
        cuisine: 'mexican',
        type: 'secret',
        tier: 3,
        prereqs: ['mx_burrito'],
        basePrice: 22,
        hint: 'Unlock Loaded Burrito — beachgoers sneak crispy fries, guac, and sour cream right inside.',
        customerQuip: 'Yo chef! Stuff crispy potatoes & extra guac inside a Cali Burrito for me!',
        steps: [
          { type: 'build', label: 'Pack Monster Wrap' },
          { type: 'salsa', label: 'Salsa Heat Dial' },
          { type: 'fold', foldStyle: 'burrito', label: 'Roll Cali Burrito' }
        ],
        baseIngredients: ['Tortilla', 'Carne Asada', 'Cheese', 'Guac', 'Sour Cream'],
        allowedMods: [{ kind: 'EXTRA', item: 'Guac' }, { kind: 'NO', item: 'Sour Cream' }],
        svgRecipe: { shape: 'burrito', shell: '#EAB865', meat: '#6B3520', guac: '#84CC16', salsa: '#F59E0B' }
      },
      {
        id: 'mx_secret_horchata_coldbrew',
        name: 'Dirty Horchata Cold Brew',
        cuisine: 'mexican',
        type: 'secret',
        tier: 2,
        prereqs: ['mx_horchata'],
        basePrice: 11,
        hint: 'Unlock Cinnamon Horchata — night owls ask for a dark coffee float right over the cinnamon ice.',
        customerQuip: 'Need a kick, Buttercup—hit my Horchata with a secret cold-brew float!',
        steps: [
          { type: 'drink', label: 'Pour Horchata Base' },
          { type: 'hold', label: 'Float Cold Brew' }
        ],
        drinkConfig: { mode: 'iced', flavors: AGUA_FLAVORS },
        baseIngredients: [],
        allowedMods: [],
        svgRecipe: { shape: 'drink_cup', liquid: '#8B5E3C', foam: '#F3E5CE', glass: 'tall', straw: '#9333EA', ice: true }
      }
    ]
  };

  if (!window.OUB_CUISINE_ORDER.includes('mexican')) {
    window.OUB_CUISINE_ORDER.push('mexican');
  }
})();

/* Order Up, Buttercup — Pizza Cuisine Module (v1.2.0) */
(() => {
  'use strict';

  window.OUB_CUISINES = window.OUB_CUISINES || {};
  window.OUB_CUISINE_ORDER = window.OUB_CUISINE_ORDER || [];

  const SODA_FLAVORS = [
    { name: 'Root Beer', color: '#4E2210', foam: '#F7E7CE' },
    { name: 'Cream Soda', color: '#D97706', foam: '#FEF3C7' },
    { name: 'Ginger Ale', color: '#EAB308', foam: '#FEF9C3' }
  ];

  const SPRITZ_FLAVORS = [
    { name: 'Root Beer', color: '#4E2210', foam: '#F7E7CE' },
    { name: 'Cream Soda', color: '#D97706', foam: '#FEF3C7' },
    { name: 'Ginger Ale', color: '#EAB308', foam: '#FEF9C3' },
    { name: 'Lemon', color: '#FDE047', foam: '#FEF9C3' }
  ];

  window.OUB_CUISINES.pizza = {
    id: 'pizza',
    name: 'Pizza',
    emoji: '🍕',
    accent: '#C93518',
    tagline: 'Blistered crusts, half-and-half pies & brick-oven crisp.',
    venues: ['By-the-Slice Window', 'Corner Pizzeria', 'Brick Oven Joint', 'Artisan Pie House', 'Il Forno Royale'],
    heroDish: 'pz_cheese_slice',
    drinkFlavors: SODA_FLAVORS,
    customQuips: [
      'Foldable crust, leopard char, zero flop—let’s see it!',
      'That 900-degree oven smell just saved my whole day!',
      'Crisp undercarriage and stretchy cheese, Buttercup!'
    ],
    dishes: [
      {
        id: 'pz_cheese_slice', name: 'Classic Cheese Slice', cuisine: 'pizza', type: 'main', tier: 1,
        basePrice: 8, unlockCost: 0,
        steps: [
          { type: 'tap', label: 'Stretch Dough', taps: 4 },
          { type: 'bake', label: 'Deck Oven Crisp' },
          { type: 'build', label: 'Dress Slice' }
        ],
        baseIngredients: ['Dough', 'Marinara', 'Mozzarella', 'Basil'],
        allowedMods: [{ kind: 'EXTRA', item: 'Mozzarella' }, { kind: 'NO', item: 'Basil' }, { kind: 'EXTRA', item: 'Marinara' }],
        svgRecipe: { shape: 'pizza_slice', crust: '#E09F4B', sauce: '#C92A2A', cheese: '#FCE283', topping: 'none' }
      },
      {
        id: 'pz_pepperoni_pie', name: 'Pepperoni Pie', cuisine: 'pizza', type: 'main', tier: 2,
        basePrice: 13, unlockCost: 115,
        steps: [
          { type: 'halfbuild', label: 'Half & Half Pie' },
          { type: 'bake', label: 'Brick Oven Crisp' },
          { type: 'slice', label: 'Slice Pie' }
        ],
        halfPool: ['Pepperoni', 'Mushrooms', 'Basil', 'Sausage'],
        baseIngredients: ['Dough', 'Marinara', 'Mozzarella', 'Pepperoni', 'Mushrooms'],
        allowedMods: [{ kind: 'EXTRA', item: 'Pepperoni' }, { kind: 'EXTRA', item: 'Mozzarella' }, { kind: 'NO', item: 'Basil' }],
        svgRecipe: { shape: 'pizza_pie', crust: '#DD9844', sauce: '#C92A2A', cheese: '#FCE07A', topping: 'pepperoni' }
      },
      {
        id: 'pz_meat_lovers', name: 'Meat Lovers Pie', cuisine: 'pizza', type: 'main', tier: 3,
        basePrice: 17, unlockCost: 255,
        steps: [
          { type: 'halfbuild', label: 'Half & Half Meats' },
          { type: 'bake', label: 'Brick Bake' },
          { type: 'slice', label: 'Slice Pie' }
        ],
        halfPool: ['Pepperoni', 'Sausage', 'Bacon', 'Mushrooms'],
        baseIngredients: ['Dough', 'Marinara', 'Mozzarella', 'Pepperoni', 'Sausage', 'Bacon'],
        allowedMods: [{ kind: 'EXTRA', item: 'Bacon' }, { kind: 'NO', item: 'Sausage' }, { kind: 'EXTRA', item: 'Pepperoni' }],
        svgRecipe: { shape: 'pizza_pie', crust: '#D98E3A', sauce: '#B91C1C', cheese: '#FAD96E', topping: 'meat' }
      },
      {
        id: 'pz_calzone', name: 'Folded Calzone', cuisine: 'pizza', type: 'main', tier: 4,
        basePrice: 22, unlockCost: 530,
        steps: [
          { type: 'build', label: 'Stuff Ricotta' },
          { type: 'bake', label: 'Blister Dome' },
          { type: 'hold', label: 'Side Marinara' }
        ],
        baseIngredients: ['Dough', 'Ricotta', 'Mozzarella', 'Pepperoni', 'Marinara'],
        allowedMods: [{ kind: 'EXTRA', item: 'Ricotta' }, { kind: 'NO', item: 'Pepperoni' }, { kind: 'EXTRA', item: 'Marinara' }],
        svgRecipe: { shape: 'calzone', crust: '#DF9945', sauce: '#C92A2A', herb: '#2F9E44' }
      },
      {
        id: 'pz_truffle_pie', name: 'Wood-Fired Truffle Pie', cuisine: 'pizza', type: 'main', tier: 5, unlockTier: 4,
        basePrice: 30, unlockCost: 950,
        steps: [
          { type: 'halfbuild', label: 'Artisan Half & Half' },
          { type: 'bake', label: '900° Wood Fire' },
          { type: 'slice', label: 'Slice Artisan Pie' }
        ],
        halfPool: ['Truffle', 'Mushrooms', 'Arugula', 'Parmesan'],
        baseIngredients: ['Dough', 'Mozzarella', 'Truffle', 'Arugula', 'Parmesan'],
        allowedMods: [{ kind: 'EXTRA', item: 'Truffle' }, { kind: 'NO', item: 'Arugula' }, { kind: 'EXTRA', item: 'Parmesan' }],
        svgRecipe: { shape: 'pizza_pie', crust: '#CE8639', sauce: '#F7EBD2', cheese: '#FFF8DE', topping: 'truffle' }
      },
      {
        id: 'pz_breadsticks', name: 'Cheesy Breadsticks', cuisine: 'pizza', type: 'side', tier: 1,
        basePrice: 5, unlockCost: 55,
        steps: [
          { type: 'bake', label: 'Melt Gold' },
          { type: 'tap', label: 'Slice Strips', taps: 4 }
        ],
        baseIngredients: ['Mozzarella', 'Garlic'],
        allowedMods: [{ kind: 'EXTRA', item: 'Marinara' }],
        svgRecipe: { shape: 'fries_basket', itemColor: '#F3CB6E', basket: '#C93518', style: 'sticks' }
      },
      {
        id: 'pz_wings', name: 'Garlic Parm Wings', cuisine: 'pizza', type: 'side', tier: 2,
        basePrice: 8, unlockCost: 135,
        steps: [
          { type: 'sweetspot', label: 'Crisp Wings' },
          { type: 'tap', label: 'Toss Sauce', taps: 5 }
        ],
        baseIngredients: ['Garlic', 'Parmesan'],
        allowedMods: [{ kind: 'EXTRA', item: 'Garlic' }, { kind: 'EXTRA', item: 'Chili Oil' }],
        svgRecipe: { shape: 'fries_basket', itemColor: '#B85A26', basket: '#2A221E', style: 'wings' }
      },
      {
        id: 'pz_antipasto', name: 'Antipasto Cup', cuisine: 'pizza', type: 'side', tier: 3,
        basePrice: 10, unlockCost: 255,
        steps: [{ type: 'build', label: 'Pack Cup' }],
        baseIngredients: ['Pepperoni', 'Mozzarella', 'Tomato', 'Basil'],
        allowedMods: [{ kind: 'NO', item: 'Tomato' }, { kind: 'EXTRA', item: 'Mozzarella' }],
        svgRecipe: { shape: 'bowl_side', bowl: '#FFFDF7', fill: '#C92A2A', accent: '#2F9E44', style: 'antipasto' }
      },
      {
        id: 'pz_root_beer', name: 'Craft Root Beer', cuisine: 'pizza', type: 'drink', tier: 1,
        basePrice: 4, unlockCost: 45,
        steps: [{ type: 'drink', label: 'Pour Craft Soda' }],
        drinkConfig: { mode: 'iced', flavors: SODA_FLAVORS },
        baseIngredients: [],
        allowedMods: [],
        svgRecipe: { shape: 'drink_cup', liquid: '#4E2210', foam: '#F7E7CE', glass: 'mug', straw: null, ice: true }
      },
      {
        id: 'pz_lemon_spritz', name: 'Lemon Spritz', cuisine: 'pizza', type: 'drink', tier: 2,
        basePrice: 5, unlockCost: 110,
        steps: [{ type: 'drink', label: 'Pour Pizzeria Fizz' }],
        drinkConfig: { mode: 'iced', flavors: SPRITZ_FLAVORS },
        baseIngredients: [],
        allowedMods: [],
        svgRecipe: { shape: 'drink_cup', liquid: '#FDE047', foam: '#FEF9C3', glass: 'tall', straw: '#16A34A', citrus: '#EAB308', ice: true }
      },
      {
        id: 'pz_amber_draft', name: 'Cold Amber Draft', cuisine: 'pizza', type: 'drink', tier: 3,
        basePrice: 7, unlockCost: 205,
        steps: [{ type: 'drink', label: 'Tilt & Pour Draft' }],
        drinkConfig: { mode: 'iced', flavors: SODA_FLAVORS },
        baseIngredients: [],
        allowedMods: [],
        svgRecipe: { shape: 'drink_cup', liquid: '#D97706', foam: '#FFFBEB', glass: 'mug', straw: null, ice: true }
      }
    ],
    secretDishes: [
      {
        id: 'pz_secret_hot_honey_pep',
        name: 'Hot Honey Pep Slice',
        cuisine: 'pizza',
        type: 'secret',
        tier: 2,
        prereqs: ['pz_pepperoni_pie'],
        basePrice: 17,
        hint: 'Unlock Pepperoni Pie — slice hounds beg for charred cup-and-char pep drizzled in fiery hot honey.',
        customerQuip: 'Psst… hit a crispy pep slice with that secret spicy honey drizzle! Hook me up!',
        steps: [
          { type: 'bake', label: 'Blister Pep Cups' },
          { type: 'hold', label: 'Drizzle Hot Honey' },
          { type: 'build', label: 'Crown Slice' }
        ],
        baseIngredients: ['Dough', 'Mozzarella', 'Pepperoni', 'Chili Oil', 'Basil'],
        allowedMods: [{ kind: 'EXTRA', item: 'Pepperoni' }, { kind: 'EXTRA', item: 'Chili Oil' }],
        svgRecipe: { shape: 'pizza_slice', crust: '#C97B2C', sauce: '#C92A2A', cheese: '#F59E0B', topping: 'pepperoni' }
      },
      {
        id: 'pz_secret_detroit_corner',
        name: 'Crispy Corner Detroit Square',
        cuisine: 'pizza',
        type: 'secret',
        tier: 2,
        prereqs: ['pz_cheese_slice'],
        basePrice: 16,
        hint: 'A crunchy caramelized-cheese corner square baked in a hidden blue-steel pan.',
        customerQuip: 'Save me a lacy-cheese Detroit corner square from the back oven, chef!',
        steps: [
          { type: 'halfbuild', label: 'Top Corner Square' },
          { type: 'bake', label: 'Frico Edge Bake' },
          { type: 'slice', label: 'Slice Squares' }
        ],
        halfPool: ['Pepperoni', 'Mushrooms', 'Basil', 'Parmesan'],
        baseIngredients: ['Dough', 'Mozzarella', 'Marinara', 'Parmesan', 'Basil'],
        allowedMods: [{ kind: 'EXTRA', item: 'Mozzarella' }, { kind: 'NO', item: 'Basil' }],
        svgRecipe: { shape: 'enchiladas', dish: '#7C4410', sauce: '#FACC15', crema: '#DC2626', cheese: '#FFF8DE' }
      },
      {
        id: 'pz_secret_garlic_knot_sliders',
        name: 'Pepperoni Knot Sliders',
        cuisine: 'pizza',
        type: 'secret',
        tier: 2,
        prereqs: ['pz_breadsticks'],
        basePrice: 13,
        hint: 'Unlock Cheesy Breadsticks — late-shift crews split warm garlic rolls and stuff them with pep & mozz.',
        customerQuip: 'Hook me up with those off-menu Pepperoni Garlic-Knot Sliders, Buttercup!',
        steps: [
          { type: 'sweetspot', label: 'Bake Garlic Buns' },
          { type: 'build', label: 'Stuff Sliders' }
        ],
        baseIngredients: ['Dough', 'Garlic', 'Pepperoni', 'Mozzarella', 'Marinara'],
        allowedMods: [{ kind: 'EXTRA', item: 'Garlic' }, { kind: 'EXTRA', item: 'Mozzarella' }],
        svgRecipe: { shape: 'fries_basket', itemColor: '#E5AE58', basket: '#6D28D9', style: 'knots' }
      },
      {
        id: 'pz_secret_float_pitcher',
        name: 'Frosted Pizzeria Float',
        cuisine: 'pizza',
        type: 'secret',
        tier: 2,
        prereqs: ['pz_root_beer'],
        basePrice: 10,
        hint: 'Unlock Craft Root Beer — insiders ask for a frothy frosty-mug soda topped with sweet vanilla cream.',
        customerQuip: 'Slide a frosty-mug Craft Soda Float my way—I know you keep vanilla in back!',
        steps: [
          { type: 'drink', label: 'Pour Frothy Soda' },
          { type: 'tap', label: 'Drop Cream Scoop', taps: 3 }
        ],
        drinkConfig: { mode: 'iced', flavors: SODA_FLAVORS },
        baseIngredients: [],
        allowedMods: [],
        svgRecipe: { shape: 'drink_cup', liquid: '#4E2210', foam: '#FFF7E0', glass: 'mug', straw: '#9333EA', scoop: true }
      }
    ]
  };

  if (!window.OUB_CUISINE_ORDER.includes('pizza')) {
    window.OUB_CUISINE_ORDER.push('pizza');
  }
})();

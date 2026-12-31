/* Order Up — Core Game Engine (v2.2.0)
 * Trash Can & Dish Pit Split, Table X! Drop-Off, 4 Closing Chores & Staff Brigade Payroll,
 * Morning Market & Cold-Chain Pantry, Spatial Kitchen Blueprint, Clockless Service & 6 Spins.
 */
(() => {
  'use strict';

  const APP_VERSION = 'v2.2.0';
  const SAVE_KEY = 'order_up_v1_save';
  const LEGACY_SAVE_KEY = 'order_up_buttercup_v1_save';
  const PATIENCE_DRAIN_MULT = 0.70;
  const MAX_UPGRADE_LEVEL = 10;
  const GRID = window.OUB_GRID || null;
  const MARKET = window.OUB_MARKET || null;
  const CHORES = window.OUB_CHORES || null;

  const SFX = window.SFX || {
    unlock() {}, setMuted() {}, isMuted() { return false; }, stopAll() {},
    uiClick() {}, chop() {}, pop() {}, iceClink() {}, sizzle() {}, sizzleRamp() {},
    pourTick() {}, sweetPerfect() {}, sweetGood() {}, sloppy() {}, bell() {},
    cash() {}, secretChime() {}, critic() {}, upgrade() {},
    pizzaSlice() {}, ovenCrackle() {}, cheeseGrate() {}, whenDing() {},
    salsaSplash() {}, knifeShing() {}, scoopPop() {}, meltDrip() {},
    stirSwirl() {}, tortillaFold() {},
    gridPlace() {}, gridRotate() {}, gridConflict() {}, weedsGroan() {},
    crateBuy() {}, eightySix() {}, spoilThud() {},
    tableDeliver() {}, wrongTable() {}, spongeScrub() {}, spraySpritz() {},
    squeegeeSwipe() {}, dumpsterThump() {}, busClatter() {}, plungerPop() {},
    flushChime() {}, spotlessSparkle() {}
  };

  /* =====================================================================
     1. MODULAR CUISINE REGISTRY (FUTURE-PROOF FOR 20+ CUISINES)
     ===================================================================== */
  const REGISTRY = window.OUB_CUISINES || {};
  const ORDERED_IDS = (Array.isArray(window.OUB_CUISINE_ORDER) ? window.OUB_CUISINE_ORDER : [])
    .filter((id) => REGISTRY[id]);
  for (const id of Object.keys(REGISTRY)) {
    if (!ORDERED_IDS.includes(id)) ORDERED_IDS.push(id);
  }

  const CUISINES = ORDERED_IDS.map((id) => REGISTRY[id]);
  const CUISINE_MAP = Object.fromEntries(CUISINES.map((c) => [c.id, c]));

  const DISHES = [];
  const SECRET_DISHES = [];
  for (const c of CUISINES) {
    if (Array.isArray(c.dishes)) {
      for (const d of c.dishes) DISHES.push(d);
    }
    if (Array.isArray(c.secretDishes)) {
      for (const s of c.secretDishes) SECRET_DISHES.push(s);
    }
  }
  const ALL_DISHES = DISHES.concat(SECRET_DISHES);
  const DISH_MAP = Object.fromEntries(ALL_DISHES.map((d) => [d.id, d]));

  /* =====================================================================
     2. SLOW-BURN PROGRESSION, UPGRADES, EVENTS, CUSTOMERS, ROASTS
     ===================================================================== */
  const TIER_STAR_CAPS = {
    1: 0.14,
    2: 0.12,
    3: 0.10,
    4: 0.08,
    5: 0.06
  };

  const TIER_REQUIREMENTS = {
    2: { stars: 2.0, cost: 320, criticIdx: 0, minDishes: 3, minUpgrades: 3, minHelpers: 0 },
    3: { stars: 3.0, cost: 750, criticIdx: 1, minDishes: 5, minUpgrades: 8, minHelpers: 0 },
    4: { stars: 4.0, cost: 1650, criticIdx: 2, minDishes: 8, minUpgrades: 14, minHelpers: 1 },
    5: { stars: 4.8, cost: 3400, criticIdx: 3, minDishes: 11, minUpgrades: 22, minHelpers: 2 }
  };

  const GEAR_DEFS = [
    {
      id: 'knives', name: 'Sharp Knives', icon: '🔪',
      desc: 'Shaves rapid taps off chop, smash & scoop steps (Lv 1-10).',
      costs: [55, 110, 195, 310, 470, 680, 950, 1300, 1750]
    },
    {
      id: 'heat', name: 'Steady Heat', icon: '🔥',
      desc: 'Widens sweet-spot, oven crispness & 5-band Temp Gauge target zones (Lv 1-10).',
      costs: [55, 110, 195, 310, 470, 680, 950, 1300, 1750]
    },
    {
      id: 'spout', name: 'Precision Spout', icon: '🫗',
      desc: 'Smoother pour control & wider Drink / Hold / Swirl target bands (Lv 1-10).',
      costs: [55, 110, 195, 310, 470, 680, 950, 1300, 1750]
    },
    {
      id: 'lamp', name: 'Heat Lamp', icon: '💡',
      desc: 'Slows customer patience decay so tips stay Blazing (Lv 1-10).',
      costs: [55, 110, 195, 310, 470, 680, 950, 1300, 1750]
    }
  ];

  const INGREDIENT_QUALITY_COSTS = [65, 135, 240, 380, 560, 800, 1100, 1500, 2000];

  const HELPER_DEFS = [
    { id: 'prepCook', name: 'Prep Cook', icon: '🧑‍🍳', tierReq: 3, cost: 360, desc: 'Auto-shaves 1 tap off every chop, smash, or scoop step.' },
    { id: 'busser', name: 'Friendly Busser', icon: '🛎️', tierReq: 3, cost: 440, desc: '+15% extra ticket patience for every customer.' },
    { id: 'expediter', name: 'Line Expediter', icon: '📋', tierReq: 3, cost: 540, desc: '+15% bonus Flow Streak tip multiplier.' }
  ];

  const ING_COLORS = {
    'Bun': '#E2A452', 'Patty': '#6E3721', 'Cheese': '#F6B92B', 'Lettuce': '#3CA34E',
    'Onions': '#D8B4E2', 'Pickles': '#4C9A2A', 'Tomato': '#DC2626', 'Bacon': '#A62C2B',
    'BBQ Sauce': '#5C2214', 'Crispy Chicken': '#D9822B', 'Mayo': '#FFF6D6', 'Frank': '#C84B31',
    'Mustard': '#EAB308', 'Relish': '#3B8F3B', 'Herb Butter': '#FDE047', 'Garlic': '#F7EBD2',
    'Sea Salt': '#E2E8F0', 'Tortilla': '#F2D08B', 'Carne Asada': '#6E3721', 'Cilantro': '#2F9E44',
    'Salsa': '#DC2626', 'Guac': '#65A30D', 'Sour Cream': '#F8FAFC', 'Beans': '#5C3A28',
    'Rice': '#FFFDF5', 'Peppers': '#EA580C', 'Roja Sauce': '#B91C1C', 'Crema': '#FFFBEB',
    'Hoagie Roll': '#DF9F4D', 'Meatballs': '#7C3220', 'Marinara': '#C82323', 'Provolone': '#FEF3C7',
    'Basil': '#2F9E44', 'Parmesan': '#FDE68A', 'Pasta': '#F3C669', 'Breaded Chicken': '#D9822B',
    'Pancetta': '#B93838', 'Egg Yolk': '#F59E0B', 'Black Pepper': '#334155', 'Truffle': '#3F2E26',
    'Arborio Rice': '#FEF9E7', 'Dough': '#F2D6A7', 'Mozzarella': '#FFFDF0', 'Pepperoni': '#C42021',
    'Mushrooms': '#A1887F', 'Sausage': '#7A3E2D', 'Ricotta': '#FFFDF7', 'Arugula': '#2D8A4E',
    'Seasoned Rice': '#FFFDF5', 'Nori': '#1F362B', 'Salmon': '#FA8072', 'Umeboshi': '#DC2626',
    'Chicken Skewer': '#B45309', 'Tare Glaze': '#5C2C16', 'Scallions': '#22C55E',
    'Pork Katsu': '#D97706', 'Curry Sauce': '#92400E', 'Noodles': '#F6D365', 'Chashu Pork': '#9A4A35',
    'Soft Egg': '#FBBF24', 'Tuna': '#E11D48', 'Tamago': '#FACC15', 'Wasabi': '#65A30D',
    'Waffle Cone': '#D99445', 'Vanilla Swirl': '#FFF9E8', 'Vanilla Scoop': '#FFF9E8',
    'Sprinkles': '#EC4899', 'Choc Dip': '#4A2511', 'Choc Scoop': '#6B3E26', 'Berry Scoop': '#E11D48',
    'Mint Chip': '#6EE7B7', 'Banana': '#FDE047', 'Hot Fudge': '#3E1F14', 'Whipped Cream': '#FFFFFF',
    'Nuts': '#B47B44', 'Cherry': '#DC2626', 'Warm Brownie': '#452315', 'Pistachio': '#84CC16',
    'Stracciatella': '#E2E8F0', 'Wafer': '#D9A05B', 'Spicy Mayo': '#F97316',
    'Jalapeños': '#16A34A', 'Chili Oil': '#DC2626'
  };

  const TEMP_BANDS = [
    { name: 'Rare', short: 'Rare' },
    { name: 'Med-Rare', short: 'Med-R' },
    { name: 'Medium', short: 'Med' },
    { name: 'Med-Well', short: 'Med-W' },
    { name: 'Well Done', short: 'Well' }
  ];

  const BAKE_BANDS = [
    { name: 'Light Bake', short: 'Light', color: '#FDE68A' },
    { name: 'Golden', short: 'Golden', color: '#F59E0B' },
    { name: 'Crispy Well-Done', short: 'Crispy', color: '#C2410C' }
  ];

  const SALSA_LEVELS = [
    { id: 'mild', name: 'Mild Verde', icon: '🌶️', color: '#16A34A', bg: '#DCFCE7', ink: '#14532D' },
    { id: 'medium', name: 'Medium Roja', icon: '🌶️🌶️', color: '#D97706', bg: '#FEF3C7', ink: '#78350F' },
    { id: 'hot', name: 'Hot Habanero', icon: '🔥', color: '#EA580C', bg: '#FFEDD5', ink: '#7C2D12' },
    { id: 'diablo', name: 'Diablo', icon: '💀🔥', color: '#DC2626', bg: '#FEE2E2', ink: '#7F1D1D' }
  ];

  const NOODLE_FIRMNESS = ['Soft', 'Regular', 'Firm'];

  const ICE_OPTIONS = ['No Ice', 'Reg Ice', 'Extra Ice'];
  const WHIP_OPTIONS = ['No Whip', 'Reg Whip', 'Extra Whip'];

  const FLAW_TAGS = {
    tap: 'Under-Prepped',
    sweetspot: 'Charred',
    hold: 'Overflowed',
    build_wrong: 'Wrong Topping',
    build_short: 'Crooked Stack',
    drink_too_much_ice: 'Too Much Ice',
    drink_wrong_ice: 'Wrong Ice',
    drink_wrong_whip: 'Wrong Whip',
    drink_wrong_syrup: 'Wrong Syrup',
    drink_overflow: 'Foam Volcano',
    drink_underfill: 'Half-Empty Cup',
    temp_under: 'Still Mooing!',
    temp_over: 'Hockey Puck',
    half_wrong: 'Wrong Half!',
    bake_under: 'Doughy Pie',
    bake_burnt: 'Coal Crust',
    slice_messy: 'Wild Cuts',
    stir_under: 'Crunchy Pasta',
    stir_over: 'Mushy Pot',
    saywhen_snowdrift: 'Parm Avalanche',
    salsa_diablo: 'Diablo Burn!',
    salsa_wrong: 'Wrong Heat',
    fold_messy: 'Burrito Blowout',
    knife_shred: 'Shredded Cuts',
    ramen_firmness: 'Wrong Noodles',
    ramen_broth: 'Broth Spill',
    scoop_order: 'Wrong Scoop Order',
    ice_melted: 'Melted Soup!',
    swirl_erupt: 'Foam Eruption',
    swirl_flat: 'Tiny Swirl'
  };

  const SPECIFIC_ROASTS = {
    temp_under: [
      'This steak is still mooing! Did you just show it a picture of a grill?',
      'Whoa chef, a good vet could still save this patty!',
      'I said seared, not "gently whispered over a warm candle."'
    ],
    temp_over: [
      'Congrats, you forged a hockey puck. Stanley Cup awaits!',
      'I asked for juicy, not a charcoal briquette for next week’s BBQ!',
      'Careful—if I drop this sear on my foot, I’ll break a toe.'
    ],
    drink_too_much_ice: [
      'Bro, this cup is 90% glacier and two drops of soda!',
      'Did the Titanic sink in my drink? Too much ice, chef!',
      'Hope I’m thirsty for solid water—that’s a mountain of ice!'
    ],
    drink_wrong_ice: [
      'I gave you one tiny ice note and you freestyle-improvised it!',
      'My ice ratio is completely off, chef—still sipping it though.'
    ],
    drink_wrong_whip: [
      'Hey! My whipped-cream request got totally lost in translation!',
      'Not the whip level I asked for, chef—cheeky!'
    ],
    drink_wrong_syrup: [
      'Wait… this is mystery syrup! Not the flavor on my ticket!',
      'Plot twist in a cup—definitely the wrong soda flavor, chef!',
      'Bold flavor swap! Didn’t order this syrup, but I admire the chaos.'
    ],
    drink_overflow: [
      'Foam volcano!! Grab a stack of napkins over here!',
      'Whoa, it’s fizzing over the rim like a middle-school science fair!',
      'Sticky fingers guaranteed—that pour went full Mt. Vesuvius!'
    ],
    drink_underfill: [
      'What happened to the top half of my cup? Evaporation?!',
      'Half a drink for full price? Bold strategy, chef.'
    ],
    build_wrong: [
      'I literally crossed that ingredient out—and you put it right on top!',
      'Guess my "NO" request was treated as a polite suggestion, huh?'
    ],
    half_wrong: [
      'Half-and-half means SEPARATE halves, chef! Now my friend and I have to negotiate!',
      'You put my toppings on the wrong half of the pie! Pizza diplomacy is in shambles!'
    ],
    bake_under: [
      'This crust is still thinking about becoming bread, chef!',
      'Floppy dough alert—did the brick oven take a coffee break?'
    ],
    bake_burnt: [
      'That brick oven turned my crust into Pompeii!',
      'Whoa, extra leopard char… more like total solar eclipse!'
    ],
    slice_messy: [
      'Did a toddler cut this pie? One slice is the size of a steering wheel!',
      'Picasso-style pizza slices! Bold geometry, chef!'
    ],
    stir_under: [
      'Crunchy pasta?! Did you boil this in thoughts and prayers?',
      'That’s not al dente, chef—that’s a dental hazard!'
    ],
    stir_over: [
      'Mushy pasta soup! Nonna just felt a disturbance in the force!',
      'Over-stirred to smithereens—still smells good though!'
    ],
    saywhen_snowdrift: [
      'Whoa, did it snow in Tuscany?! I can’t even find my pasta under this cheese drift!',
      'I yelled WHEN three snowstorms ago, chef! Need a shovel for this Parm!'
    ],
    salsa_diablo: [
      'MY MOUTH IS ON FIRE!! I asked for Mild Verde, call the fire department!',
      'DIABLO?! Are you trying to launch me into orbit, chef?! Water!!'
    ],
    salsa_wrong: [
      'Wrong salsa heat, chef—my tastebuds were NOT briefed on this plot twist!',
      'Definitely not the chili level on my ticket, cheeky chef!'
    ],
    fold_messy: [
      'Burrito blowout!! Beans and guac are making a break for the door!',
      'That tortilla fold surrendered immediately—grab me a fork!'
    ],
    knife_shred: [
      'Shredded the toro! Treat that sashimi with zen precision, chef!',
      'Whoa—did you slice this with a butter knife in the dark?'
    ],
    ramen_firmness: [
      'Wrong noodle firmness! A ramen purist knows on the very first slurp!',
      'I asked for my exact noodle texture, chef—still slurping it though!'
    ],
    ramen_broth: [
      'Broth tsunami across the cedar counter! Grab a towel!',
      'My ramen bowl is either a drought or a flood—wild ladle work!'
    ],
    scoop_order: [
      'I said that flavor on the BOTTOM! My cone architecture is ruined!',
      'Wrong scoop order, chef! Every true ice-cream pro eats bottom-to-top!'
    ],
    ice_melted: [
      'Nice warm soup cone, chef. Got a straw for this puddle?',
      'It melted into a milkshake before it even reached the counter!'
    ],
    swirl_erupt: [
      'Foam eruption!! That float went full volcano over the rim!',
      'Sticky elbows guaranteed—that swirl towered straight into orbit!'
    ],
    swirl_flat: [
      'Where’s the rest of my swirl, chef? That’s a thimble of soft-serve!',
      'Mini swirl alert—I needed a real parlor peak!'
    ]
  };

  const SHIFT_EVENTS = [
    {
      id: 'lunch_rush',
      name: 'Lunch Rush',
      icon: '⚡',
      desc: 'Hungry office crowd! Blazing serves pay +20% extra tip.',
      blazingTipBonus: 0.20,
      patienceMult: 0.94,
      baseBonus: 0,
      starMult: 1.0,
      comboBonus: 0,
      favArchetypes: ['commuter', 'tech_bro']
    },
    {
      id: 'truck_rally',
      name: 'Food Truck Rally',
      icon: '🎪',
      desc: 'Street-food festival! +20% base payout on every Main dish.',
      blazingTipBonus: 0,
      patienceMult: 1.0,
      baseBonus: 0.20,
      starMult: 1.0,
      comboBonus: 0.1,
      favArchetypes: ['yelper', 'stoner']
    },
    {
      id: 'date_night',
      name: 'Date Night',
      icon: '🕯️',
      desc: 'Couples dressed to impress! +25% tips across all tickets.',
      blazingTipBonus: 0.25,
      patienceMult: 1.04,
      baseBonus: 0,
      starMult: 1.05,
      comboBonus: 0.15,
      favArchetypes: ['first_date', 'yelper']
    },
    {
      id: 'hangover_sunday',
      name: 'Hangover Sunday',
      icon: '🕶️',
      desc: 'Mellow vibes & big cravings. +20% extra customer patience.',
      blazingTipBonus: 0.05,
      patienceMult: 1.20,
      baseBonus: 0.05,
      starMult: 1.0,
      comboBonus: 0.1,
      favArchetypes: ['stoner', 'regular_3am']
    },
    {
      id: 'rainy_cozy',
      name: 'Rainy Cozy Day',
      icon: '☔',
      desc: 'Warm comfort food weather! +25% patience & +15% Star momentum.',
      blazingTipBonus: 0.10,
      patienceMult: 1.25,
      baseBonus: 0,
      starMult: 1.15,
      comboBonus: 0,
      favArchetypes: ['grandma', 'regular_3am']
    },
    {
      id: 'office_catering',
      name: 'Office Catering Boom',
      icon: '💼',
      desc: 'Big appetites! More combos & +20% bonus on multi-item orders.',
      blazingTipBonus: 0.05,
      patienceMult: 1.0,
      baseBonus: 0.10,
      starMult: 1.0,
      comboBonus: 0.30,
      favArchetypes: ['soccer_mom', 'tech_bro']
    }
  ];
  const EVENT_MAP = Object.fromEntries(SHIFT_EVENTS.map((e) => [e.id, e]));

  const ARCHETYPES = [
    {
      id: 'commuter',
      name: 'Hangry Commuter',
      patienceMult: 0.88,
      tipMult: 1.15,
      modBias: 0.05,
      appearance: { skin: '#F2C19E', hair: '#3B2820', shirt: '#334155', accessory: 'tie', hairStyle: 'short' },
      greetings: ['Train leaves in 4 minutes—make it snappy!', 'Running on fumes here, chef!', 'I skipped breakfast. Save my soul.'],
      perfect: ['Literal lifesaver! Catching my train AND fed!', 'Fastest spatula in the West. Five stars!', 'Instant mood cure. Bless you!'],
      good: ['Solid fuel! Made it with seconds to spare.', 'Hits the spot. Back to the grind!', 'Pretty quick! My stomach forgives me.'],
      sloppy: ['Looks like it fell off the subway, still eating it.', 'I have zero time to complain, so… grimace.', 'Chaotic, mildly tragic, yet weirdly edible.']
    },
    {
      id: 'yelper',
      name: 'Picky Yelper',
      patienceMult: 0.94,
      tipMult: 1.30,
      modBias: 0.25,
      appearance: { skin: '#F6CFAF', hair: '#B45309', shirt: '#9D174D', accessory: 'glasses', hairStyle: 'bob' },
      greetings: ['Lighting is decent… impress my 412 followers.', 'I read the menu twice. Follow my notes!', 'My keyboard is warmed up, chef.'],
      perfect: ['OMG—aesthetic, crisp, accurate! 5-star review incoming!', 'Wait… no notes?! Updating my Top 10 list!', 'Chef’s kiss! My followers are gonna lose it.'],
      good: ['Four stars—strong flavor, minor plating drama.', 'Respectable! Definitely bookmark-worthy.', 'Good crunch, decent vibes. I’ll allow it.'],
      sloppy: ['Oh honey… my review is going to have *paragraphs*.', 'Bold choice ignoring culinary physics. 2 stars.', 'Did you drop this on the counter first? Asking for Yelp.']
    },
    {
      id: 'stoner',
      name: 'Chill Stoner',
      patienceMult: 1.30,
      tipMult: 1.25,
      modBias: -0.1,
      appearance: { skin: '#E5B28A', hair: '#5C3A21', shirt: '#15803D', accessory: 'beanie', hairStyle: 'long' },
      greetings: ['Whoa… everything smells like heaven in here, dude.', 'Take your time, man. Time is a flat griddle.', 'Dude. Yes. Whatever’s sizzling right now.'],
      perfect: ['BRO. I think I just saw sound. Masterpiece!!', 'Whoa… you put magic in this, didn’t you?!', 'Best day of my week. Keep the change, wizard!'],
      good: ['Yooo this slaps so hard right now.', 'Solid munchies, my friend. Respect.', 'Totally hits the cosmic spot, dude.'],
      sloppy: ['Haha it’s kinda abstract art… still demolishing it!', 'A little crispy, a little wild—just like me, man.', 'Wait, is it supposed to look like that? Still yummy though.']
    },
    {
      id: 'first_date',
      name: 'Nervous First Date',
      patienceMult: 1.0,
      tipMult: 1.35,
      modBias: 0.1,
      appearance: { skin: '#C98A63', hair: '#1E1B18', shirt: '#1D4ED8', accessory: 'blush', hairStyle: 'curly' },
      greetings: ['Please make this look amazing—I talked this place up!', 'Do I have spinach in my teeth? No? Cool, one order!', 'Trying to act smooth here, help a pal out!'],
      perfect: ['You just guaranteed me a second date! Huge tip!', 'They literally gasped when it arrived—thank you!!', 'I look like a culinary genius for picking this spot!'],
      good: ['Crisis averted! Tastes great, smiles all around.', 'Nice save, chef! Conversation is flowing.', 'Really tasty—definitely scoring points tonight.'],
      sloppy: ['Well… at least we’re bonding over how crooked it is?', 'Oof, I’ll just laugh it off and hope they’re nice.', 'Not quite the romantic centerpiece I pictured…']
    },
    {
      id: 'regular_3am',
      name: '3 AM Regular',
      patienceMult: 1.18,
      tipMult: 1.10,
      modBias: -0.05,
      appearance: { skin: '#DDA984', hair: '#6B7280', shirt: '#78350F', accessory: 'cap', hairStyle: 'short' },
      greetings: ['Same booth, same hunger. Hit me, kid.', 'You’re the only kitchen in town that gets me.', 'Long night shift. Fire up the good stuff.'],
      perfect: ['Now THAT’S why I never go anywhere else.', 'Pure diner poetry. Never change, chef.', 'Spot-on as always. You’ve got the magic touch.'],
      good: ['Hot, hearty, honest. Gets the job done.', 'Good grub, fair price. See ya tomorrow.', 'Can’t beat a warm plate at this hour.'],
      sloppy: ['Heh, little rough around the edges—like me before coffee.', 'I’ve eaten worse at 3 AM, kid. Try again tomorrow.', 'Bit charred, bit lopsided… builds character I guess.']
    },
    {
      id: 'soccer_mom',
      name: 'Soccer Mom',
      patienceMult: 0.96,
      tipMult: 1.20,
      modBias: 0.2,
      appearance: { skin: '#F5CBB0', hair: '#D97706', shirt: '#0F766E', accessory: 'visor', hairStyle: 'pony' },
      greetings: ['Minivan’s idling—gotta feed the squad before practice!', 'Quick order, sweetie! And double-check my tweak!', 'We just won in overtime, bring on the treats!'],
      perfect: ['Absolute perfection! You’re getting recommended to the whole PTA!', 'Zero complaints from the back seat—miracle worker!', 'So fresh and quick! Gold star for you, hon!'],
      good: ['Yum! The kids are gonna devour this in two minutes.', 'Great job! Just what we needed between games.', 'Tasty and warm—thanks a bunch!'],
      sloppy: ['Oh… that’s *creative* plating. Well, we’re late anyway.', 'Hmm, somebody’s gonna notice the missing detail…', 'Bless it, looks like it went through a tackle drill.']
    },
    {
      id: 'tech_bro',
      name: 'Tech Bro',
      patienceMult: 0.92,
      tipMult: 1.40,
      modBias: 0.15,
      appearance: { skin: '#ECC09B', hair: '#27272A', shirt: '#475569', accessory: 'vest', hairStyle: 'fade' },
      greetings: ['Love how you’re disrupting local carbs. Let’s optimize lunch.', 'Putting this on the Series A card—surprise me.', 'High-throughput flavor stack, please!'],
      perfect: ['10x flavor velocity! Are you raising a seed round?!', 'Frictionless bite UX. Insane product-market fit!', 'This scales. Dropping a massive tip, founder-to-founder!'],
      good: ['Solid MVP! Good mouthfeel, shippable quality.', 'Clean execution. Definitely iterating in the right direction.', 'Respectable latency and flavor throughput.'],
      sloppy: ['Feels like a Friday 5 PM deploy… lots of bugs in this bite.', 'Major QA regression on the toppings, my dude.', 'Gonna have to file a ticket on that char level.']
    },
    {
      id: 'grandma',
      name: 'Sweet Grandma',
      patienceMult: 1.35,
      tipMult: 1.15,
      modBias: -0.05,
      appearance: { skin: '#F3C9B0', hair: '#E2E8F0', shirt: '#7C3AED', accessory: 'pearls', hairStyle: 'bun' },
      greetings: ['Hello dearie! Take your sweet time, no rush at all.', 'My, doesn’t your little kitchen smell heavenly!', 'Just a little something delicious for an old foodie.'],
      perfect: ['Oh my stars, dearie—even better than my Sunday recipe!', 'What a gifted chef you are! Here’s a little extra for your jar.', 'Melt-in-your-mouth lovely! You made my whole afternoon!'],
      good: ['Why, that’s just delightful, sweetheart. Thank you!', 'Warm and comforting, just how I like it.', 'Lovely job, dear! Keep smiling behind that counter.'],
      sloppy: ['Oh, bless your heart… you certainly tried your best, dearie!', 'A bit crispy, sweetheart, good thing I brought my strong teeth!', 'Well, it has… personality! Next time will be prettier, hon.']
    }
  ];

  const CRITICS = [
    {
      id: 'barnaby',
      targetTier: 2,
      name: 'Barnaby Sniff',
      title: 'Local Food Columnist',
      appearance: { skin: '#F0C0A0', hair: '#57534E', shirt: '#713F12', accessory: 'beret', hairStyle: 'short' },
      greeting: 'Barnaby Sniff, Weekly Gazette. Show me if this cart deserves a real counter!',
      pass: 'Shockingly competent! Crisp, soulful, and worthy of a column—and a bigger kitchen!',
      fail: 'Hmph! Charming hustle, dreadful execution. I shall return tomorrow for a proper taste!'
    },
    {
      id: 'vivienne',
      targetTier: 3,
      name: 'Vivienne Velour',
      title: 'Viral Gastro-Influencer',
      appearance: { skin: '#D49A74', hair: '#18181B', shirt: '#BE123C', accessory: 'shades', hairStyle: 'bob' },
      greeting: 'Live to 2 million foodies! Don’t make me edit this out, darling.',
      pass: 'OBSESSED!! The crunch, the drama, the flavor—you’re going viral! Tier 3 awaits!',
      fail: 'Yikes, chat… not the slay we hoped for. I’ll give you a redemption arc next shift!'
    },
    {
      id: 'henri',
      targetTier: 4,
      name: 'Chef Henri de la Crème',
      title: 'Retired Culinary Tyrant',
      appearance: { skin: '#F6CDB2', hair: '#CBD5E1', shirt: '#1E293B', accessory: 'monocle', hairStyle: 'toque' },
      greeting: 'Bon appétit? We shall see! My palate detects mediocrity at forty paces.',
      pass: 'Mon Dieu… balance! Heat! Precision! You have earned an upscale dining room!',
      fail: 'Sacré bleu! A tragedy on a plate! Sharpen your knives—I return on your next shift!'
    },
    {
      id: 'beatrice',
      targetTier: 5,
      name: 'Lady Beatrice Sterling',
      title: 'Diamond Guide Inspector',
      appearance: { skin: '#F2C6B0', hair: '#E2E8F0', shirt: '#4C1D95', accessory: 'pearls', hairStyle: 'bun' },
      greeting: 'The Diamond Guide does not hand out Flagship honors lightly. Begin.',
      pass: 'Exquisite! Truly transcendental craft. Welcome to the 5-Star Flagship pantheon!',
      fail: 'A noble attempt, yet slightly untidy for a Flagship seal. I shall revisit tomorrow.'
    },
    {
      id: 'antonius',
      targetTier: 6,
      name: 'Antonius "The Palate" Vance',
      title: 'World Culinary Sovereign',
      appearance: { skin: '#C68B66', hair: '#1F2937', shirt: '#854D0E', accessory: 'crown', hairStyle: 'short' },
      greeting: 'Legends speak of this flagship. Serve me perfection, chef.',
      pass: 'Magnificent!! I bestow upon you the Golden Order Up Seal of Culinary Immortality!',
      fail: 'Close to greatness, yet a slip of the wrist! I shall dine again next shift.'
    }
  ];

  /* =====================================================================
     3. PERSISTENT MULTI-SLOT SAVE & SAFE v1.0.0 -> v1.1.0 MIGRATION
     ===================================================================== */
  function createFreshSlot(cuisineId) {
    const t1Main = DISHES.find((d) => d.cuisine === cuisineId && d.type === 'main' && d.tier === 1);
    const slot = {
      started: false,
      day: 1,
      cash: 0,
      tier: 1,
      starRating: 1.0,
      unlockedDishes: t1Main ? [t1Main.id] : [],
      secretMenuFound: [],
      gear: { knives: 1, heat: 1, spout: 1, lamp: 1 },
      ingredientQuality: 1,
      helpers: { prepCook: false, busser: false, expediter: false },
      staff: CHORES ? CHORES.createDefaultStaff() : {},
      pendingChorePenalty: 0,
      spotlessOpen: false,
      dirtyBathroom: false,
      kitchenGrid: GRID ? GRID.createStarterGrid(1) : null,
      pantry: null,
      market: null,
      criticPassedTier: 1,
      goldenSeal: false,
      dailySpecialId: t1Main ? t1Main.id : null,
      todayEventId: SHIFT_EVENTS[0].id,
      stats: {
        dishesServed: 0,
        ticketsServed: 0,
        perfects: 0,
        goods: 0,
        sloppies: 0,
        bestShiftCash: 0,
        bestStreak: 0,
        totalEarned: 0,
        criticsPassed: 0,
        secretsServed: 0
      }
    };
    if (MARKET) MARKET.ensureSlotMarket(slot, cuisineId, GRID ? GRID.evaluate(slot) : null);
    if (CHORES) CHORES.ensureSlotChores(slot);
    return slot;
  }

  function migrateState(raw) {
    const st = (raw && typeof raw === 'object') ? Object.assign({}, raw) : {};
    st.version = APP_VERSION;
    st.muted = !!st.muted;
    if (st.activeCuisine && !CUISINE_MAP[st.activeCuisine]) {
      st.activeCuisine = null;
    }
    if (!st.slots || typeof st.slots !== 'object') {
      st.slots = {};
    }
    for (const c of CUISINES) {
      const fresh = createFreshSlot(c.id);
      const cur = (st.slots[c.id] && typeof st.slots[c.id] === 'object') ? st.slots[c.id] : {};
      const slot = Object.assign({}, fresh, cur);
      slot.day = Math.max(1, Number(slot.day) || 1);
      slot.cash = Math.max(0, Math.round(Number(slot.cash) || 0));
      slot.tier = Math.min(5, Math.max(1, Number(slot.tier) || 1));
      slot.starRating = Math.min(5.0, Math.max(1.0, Math.round((Number(slot.starRating) || 1.0) * 100) / 100));
      slot.ingredientQuality = Math.min(MAX_UPGRADE_LEVEL, Math.max(1, Number(slot.ingredientQuality) || 1));
      slot.criticPassedTier = Math.max(1, Number(slot.criticPassedTier) || 1);
      slot.goldenSeal = !!slot.goldenSeal;
      slot.gear = Object.assign({}, fresh.gear, cur.gear || {});
      for (const k of ['knives', 'heat', 'spout', 'lamp']) {
        slot.gear[k] = Math.min(MAX_UPGRADE_LEVEL, Math.max(1, Number(slot.gear[k]) || 1));
      }
      slot.helpers = Object.assign({}, fresh.helpers, cur.helpers || {});
      slot.staff = (cur.staff && typeof cur.staff === 'object') ? cur.staff : fresh.staff;
      slot.pendingChorePenalty = Number(cur.pendingChorePenalty) || 0;
      slot.spotlessOpen = !!cur.spotlessOpen;
      slot.dirtyBathroom = !!cur.dirtyBathroom;
      if (CHORES) CHORES.ensureSlotChores(slot);
      slot.stats = Object.assign({}, fresh.stats, cur.stats || {});
      if (!Array.isArray(slot.unlockedDishes)) slot.unlockedDishes = [];
      const t1Main = DISHES.find((d) => d.cuisine === c.id && d.type === 'main' && d.tier === 1);
      if (t1Main && !slot.unlockedDishes.includes(t1Main.id)) {
        slot.unlockedDishes.unshift(t1Main.id);
      }
      slot.unlockedDishes = Array.from(new Set(
        slot.unlockedDishes.filter((id) => DISH_MAP[id] && DISH_MAP[id].cuisine === c.id && DISH_MAP[id].type !== 'secret')
      ));
      const validSecretIds = new Set((c.secretDishes || []).map((sd) => sd.id));
      slot.secretMenuFound = Array.isArray(cur.secretMenuFound)
        ? Array.from(new Set(cur.secretMenuFound.filter((id) => validSecretIds.has(id))))
        : [];
      if (!slot.dailySpecialId || !slot.unlockedDishes.includes(slot.dailySpecialId)) {
        slot.dailySpecialId = slot.unlockedDishes[0];
      }
      if (!EVENT_MAP[slot.todayEventId]) {
        slot.todayEventId = SHIFT_EVENTS[0].id;
      }
      slot.kitchenGrid = (cur.kitchenGrid && typeof cur.kitchenGrid === 'object') ? cur.kitchenGrid : null;
      if (GRID) GRID.ensureKitchenGrid(slot);
      slot.pantry = (cur.pantry && typeof cur.pantry === 'object') ? cur.pantry : null;
      slot.market = (cur.market && typeof cur.market === 'object') ? cur.market : null;
      if (MARKET) MARKET.ensureSlotMarket(slot, c.id, GRID ? GRID.evaluate(slot) : null);
      st.slots[c.id] = slot;
    }
    return st;
  }

  function loadState() {
    try {
      const txt = localStorage.getItem(SAVE_KEY);
      if (txt) {
        return migrateState(JSON.parse(txt));
      }
      const legacyTxt = localStorage.getItem(LEGACY_SAVE_KEY);
      if (legacyTxt) {
        const migrated = migrateState(JSON.parse(legacyTxt));
        try {
          localStorage.setItem(SAVE_KEY, JSON.stringify(migrated));
        } catch (_) {}
        return migrated;
      }
      return migrateState({});
    } catch (_) {
      return migrateState({});
    }
  }

  function saveState() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  let state = loadState();
  let currentTab = 'service';
  let confirmCallback = null;
  let toastTimer = null;

  /* =====================================================================
     4. SHARED DISH VISUAL RENDERER (1:1 JPG PIPELINE + LIVE LAYERED SVG)
     ===================================================================== */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeIng(str) {
    return String(str || '').trim().toLowerCase();
  }

  function slugifyIngredient(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');
  }

  function buildDishSVG(dish, opts = {}) {
    const r = dish.svgRecipe || { shape: 'burger' };
    const finished = opts.finished !== false;
    const progress = finished ? 1 : Math.max(0, Math.min(1, opts.progress || 0));
    const stepType = opts.stepType || '';
    const built = Array.isArray(opts.builtIngredients) ? opts.builtIngredients : [];
    const hasFlaw = !!opts.flaw;

    const showSear = finished
      || ((stepType === 'sweetspot' || stepType === 'temp' || stepType === 'bake' || stepType === 'fold') && progress > 0.25)
      || (opts.stepIndex || 0) >= 1;
    const layerCount = finished ? 6 : Math.max(1, built.length + (opts.stepIndex || 0));
    const fillPct = finished
      ? 0.84
      : ((stepType === 'hold' || stepType === 'drink' || stepType === 'swirl_cap' || stepType === 'ramen_balance')
          ? Math.max(0.08, Math.min(0.98, progress))
          : 0.72);
    const tiltTransform = hasFlaw ? ' transform="rotate(-6 60 60)"' : '';

    let inner = '';
    inner += '<ellipse cx="60" cy="100" rx="44" ry="10" fill="rgba(45,30,18,0.14)"/>';

    if (r.shape === 'burger') {
      inner += `<g${tiltTransform}>`;
      inner += `<path d="M22 80 Q60 92 98 80 L94 90 Q60 99 26 90 Z" fill="${r.bun}" stroke="#6B3E16" stroke-width="2.5"/>`;
      if (finished || layerCount >= 1) {
        inner += `<path d="M20 76 Q30 70 40 76 Q50 70 60 76 Q70 70 80 76 Q90 70 100 76 Q90 83 80 79 Q60 85 40 79 Q28 83 20 76 Z" fill="${r.accent}" stroke="#1E6B32" stroke-width="2"/>`;
      }
      inner += `<rect x="22" y="63" width="76" height="15" rx="7" fill="${r.patty}" stroke="#3B1A0D" stroke-width="2.5"/>`;
      if (showSear) {
        inner += '<path d="M35 66 L41 75 M52 66 L58 75 M69 66 L75 75 M84 66 L88 74" stroke="#2D1008" stroke-width="2.5" stroke-linecap="round"/>';
      }
      if (finished || layerCount >= 2) {
        inner += `<path d="M22 63 L98 63 L92 73 L76 68 L62 76 L46 68 L29 73 Z" fill="${r.cheese}" stroke="#A66B0B" stroke-width="2" stroke-linejoin="round"/>`;
      }
      if (r.double && (finished || layerCount >= 3)) {
        inner += `<rect x="24" y="51" width="72" height="13" rx="6" fill="${r.patty}" stroke="#3B1A0D" stroke-width="2.2"/>`;
        inner += '<path d="M26 52 Q42 46 60 51 Q78 46 94 52" fill="none" stroke="#991B1B" stroke-width="5" stroke-linecap="round"/>';
      }
      const topY = r.double ? 48 : 58;
      if (finished || layerCount >= 3) {
        inner += `<path d="M22 ${topY} C22 ${topY - 29} 98 ${topY - 29} 98 ${topY} Z" fill="${r.bun}" stroke="#6B3E16" stroke-width="2.5"/>`;
        inner += `<ellipse cx="44" cy="${topY - 14}" rx="3.2" ry="1.8" fill="#FFF7D6" transform="rotate(-18 44 ${topY - 14})"/>`;
        inner += `<ellipse cx="60" cy="${topY - 18}" rx="3.2" ry="1.8" fill="#FFF7D6"/>`;
        inner += `<ellipse cx="76" cy="${topY - 13}" rx="3.2" ry="1.8" fill="#FFF7D6" transform="rotate(18 76 ${topY - 13})"/>`;
      }
      inner += '</g>';
    } else if (r.shape === 'hotdog') {
      inner += `<g${tiltTransform}>`;
      inner += `<rect x="16" y="52" width="88" height="34" rx="16" fill="${r.bun}" stroke="#7A4618" stroke-width="2.5"/>`;
      inner += `<rect x="10" y="56" width="100" height="19" rx="9.5" fill="${r.frank}" stroke="#6B1E11" stroke-width="2.5"/>`;
      if (showSear) {
        inner += '<path d="M26 59 L30 72 M46 59 L50 72 M66 59 L70 72 M86 59 L90 72" stroke="#5A1A0E" stroke-width="2.2" stroke-linecap="round"/>';
      }
      if (finished || layerCount >= 2) {
        inner += `<path d="M20 65 Q28 57 36 65 T52 65 T68 65 T84 65 T100 65" fill="none" stroke="${r.sauce}" stroke-width="4.5" stroke-linecap="round"/>`;
        inner += `<circle cx="38" cy="56" r="3" fill="${r.garnish}"/><circle cx="62" cy="55" r="3" fill="${r.garnish}"/><circle cx="82" cy="56" r="3" fill="${r.garnish}"/>`;
      }
      inner += '</g>';
    } else if (r.shape === 'steak') {
      inner += `<g${tiltTransform}>`;
      inner += '<ellipse cx="60" cy="68" rx="48" ry="28" fill="#2A2421" stroke="#52463E" stroke-width="3"/>';
      inner += `<path d="M24 68 C22 50 48 42 74 46 C96 49 102 68 92 80 C82 90 30 88 24 68 Z" fill="${r.meat}" stroke="#3A150B" stroke-width="2.5"/>`;
      if (showSear) {
        inner += `<path d="M36 56 L54 78 M52 52 L72 78 M68 52 L84 74 M36 74 L74 52 M48 80 L86 58" stroke="${r.sear}" stroke-width="2.8" stroke-linecap="round"/>`;
      }
      if (finished || layerCount >= 2) {
        inner += `<ellipse cx="62" cy="64" rx="12" ry="7" fill="${r.butter}" stroke="#CA8A04" stroke-width="1.8"/>`;
        inner += `<path d="M56 54 Q66 44 78 48" fill="none" stroke="${r.herb}" stroke-width="3" stroke-linecap="round"/>`;
      }
      inner += '</g>';
    } else if (r.shape === 'tacos') {
      inner += `<g${tiltTransform}>`;
      [-16, 14].forEach((dx, idx) => {
        inner += `<g transform="translate(${dx},${idx * 4})">`;
        inner += `<path d="M26 78 C26 44 78 44 78 78 Z" fill="${r.shell}" stroke="#9A6B21" stroke-width="2.5"/>`;
        inner += `<path d="M32 70 Q52 52 72 70" fill="${r.meat}" stroke="#441E0F" stroke-width="2"/>`;
        if (finished || layerCount >= 2) {
          inner += `<circle cx="44" cy="60" r="4" fill="${r.salsa}"/><circle cx="58" cy="58" r="4" fill="${r.herb}"/><circle cx="64" cy="64" r="3.5" fill="#FFF7D6"/>`;
        }
        inner += '<path d="M28 78 Q52 84 76 78" fill="none" stroke="#9A6B21" stroke-width="2.5"/>';
        inner += '</g>';
      });
      inner += '<path d="M84 82 A12 12 0 0 1 104 72 Z" fill="#84CC16" stroke="#365314" stroke-width="2"/>';
      inner += '</g>';
    } else if (r.shape === 'quesadilla') {
      inner += `<g${tiltTransform}>`;
      inner += `<path d="M18 82 L60 30 L102 82 Z" fill="${r.shell}" stroke="#9A6B21" stroke-width="2.5" stroke-linejoin="round"/>`;
      if (showSear) {
        inner += '<circle cx="54" cy="56" r="4" fill="#9A5B1A" opacity="0.5"/><circle cx="70" cy="68" r="5" fill="#9A5B1A" opacity="0.45"/><circle cx="44" cy="70" r="3.5" fill="#9A5B1A" opacity="0.45"/>';
      }
      if (finished || layerCount >= 2) {
        inner += `<path d="M22 82 L98 82 L90 88 L30 88 Z" fill="${r.cheese}" stroke="#B45309" stroke-width="2"/>`;
        inner += `<circle cx="92" cy="48" r="11" fill="${r.dip}" stroke="#7F1D1D" stroke-width="2"/>`;
      }
      inner += '</g>';
    } else if (r.shape === 'burrito') {
      inner += `<g${tiltTransform}>`;
      inner += `<rect x="18" y="42" width="84" height="40" rx="18" fill="${r.shell}" stroke="#9A6B21" stroke-width="2.5" transform="rotate(-12 60 62)"/>`;
      inner += '<path d="M20 66 L54 58 L60 88 L26 94 Z" fill="#CBD5E1" stroke="#64748B" stroke-width="2"/>';
      inner += '<ellipse cx="86" cy="56" rx="14" ry="17" fill="#FFFDF5" stroke="#9A6B21" stroke-width="2.5" transform="rotate(-12 86 56)"/>';
      inner += `<circle cx="84" cy="51" r="6" fill="${r.meat}"/>`;
      inner += `<circle cx="91" cy="58" r="5" fill="${r.guac}"/>`;
      inner += `<circle cx="82" cy="62" r="4.5" fill="${r.salsa}"/>`;
      inner += '</g>';
    } else if (r.shape === 'enchiladas') {
      inner += `<g${tiltTransform}>`;
      inner += `<rect x="16" y="42" width="88" height="48" rx="14" fill="${r.dish}" stroke="#5C230D" stroke-width="3"/>`;
      inner += `<rect x="22" y="48" width="76" height="36" rx="9" fill="${r.sauce}"/>`;
      [54, 65, 76].forEach((y) => {
        inner += `<rect x="26" y="${y - 4}" width="68" height="9" rx="4.5" fill="#DC2626" stroke="#7F1D1D" stroke-width="1.5"/>`;
      });
      if (finished || layerCount >= 2) {
        inner += `<path d="M28 54 Q44 48 60 54 T92 54 M28 68 Q44 62 60 68 T92 68" fill="none" stroke="${r.crema}" stroke-width="3" stroke-linecap="round"/>`;
        inner += `<circle cx="46" cy="60" r="3" fill="${r.cheese}"/><circle cx="72" cy="64" r="3" fill="${r.cheese}"/>`;
      }
      inner += '</g>';
    } else if (r.shape === 'fajitas') {
      inner += `<g${tiltTransform}>`;
      inner += '<rect x="88" y="64" width="22" height="10" rx="5" fill="#2A2421"/>';
      inner += '<ellipse cx="56" cy="68" rx="42" ry="26" fill="#26211E" stroke="#52463E" stroke-width="3"/>';
      inner += `<path d="M26 66 Q45 52 72 64" fill="none" stroke="${r.pepper1}" stroke-width="7" stroke-linecap="round"/>`;
      inner += `<path d="M32 76 Q56 62 84 74" fill="none" stroke="${r.pepper2}" stroke-width="7" stroke-linecap="round"/>`;
      inner += `<path d="M30 60 Q58 72 80 58" fill="none" stroke="${r.meat}" stroke-width="8" stroke-linecap="round"/>`;
      if (finished || layerCount >= 2) {
        inner += `<circle cx="78" cy="50" r="9" fill="${r.guac}" stroke="#365314" stroke-width="2"/>`;
      }
      inner += '</g>';
    } else if (r.shape === 'sub') {
      inner += `<g${tiltTransform}>`;
      inner += `<rect x="14" y="48" width="92" height="38" rx="18" fill="${r.roll}" stroke="#7A4618" stroke-width="2.5"/>`;
      inner += `<rect x="20" y="54" width="80" height="22" rx="10" fill="${r.sauce}"/>`;
      [34, 52, 70, 86].forEach((x) => {
        inner += `<circle cx="${x}" cy="64" r="9.5" fill="${r.ball}" stroke="#441A0E" stroke-width="2"/>`;
      });
      if (finished || layerCount >= 2) {
        inner += `<path d="M24 58 Q42 50 60 58 T96 58 Q80 68 60 64 Q40 68 24 58 Z" fill="${r.cheese}" opacity="0.92"/>`;
        inner += '<circle cx="48" cy="58" r="3.5" fill="#2F9E44"/><circle cx="74" cy="59" r="3.5" fill="#2F9E44"/>';
      }
      inner += '</g>';
    } else if (r.shape === 'pasta') {
      inner += `<g${tiltTransform}>`;
      inner += `<path d="M16 62 Q18 96 60 96 Q102 96 104 62 Z" fill="${r.bowl}" stroke="#786A5E" stroke-width="2.5"/>`;
      inner += `<ellipse cx="60" cy="62" rx="44" ry="15" fill="${r.pasta}" stroke="#B4842C" stroke-width="2"/>`;
      inner += '<path d="M30 62 Q45 50 60 62 T90 62 M34 68 Q52 56 70 68 T88 64" fill="none" stroke="#D99B26" stroke-width="3" stroke-linecap="round"/>';
      if (finished || layerCount >= 2) {
        inner += `<ellipse cx="60" cy="60" rx="26" ry="10" fill="${r.sauce}"/>`;
        inner += `<circle cx="52" cy="58" r="4" fill="${r.garnish}"/><circle cx="68" cy="61" r="4" fill="${r.garnish}"/>`;
      }
      inner += '</g>';
    } else if (r.shape === 'cutlet') {
      inner += `<g${tiltTransform}>`;
      inner += '<ellipse cx="60" cy="68" rx="46" ry="26" fill="#FFFDF7" stroke="#CDBFA8" stroke-width="2.5"/>';
      inner += `<ellipse cx="76" cy="68" rx="22" ry="15" fill="${r.side}" stroke="#D6C29F" stroke-width="1.5"/>`;
      inner += `<ellipse cx="48" cy="66" rx="28" ry="18" fill="${r.cutlet}" stroke="#7C3F0E" stroke-width="2.5"/>`;
      if (finished || layerCount >= 2) {
        inner += `<path d="M30 62 Q48 52 68 62 Q64 76 46 74 Q32 74 30 62 Z" fill="${r.sauce}"/>`;
        inner += `<circle cx="48" cy="62" r="7" fill="${r.top}" opacity="0.9"/>`;
      }
      inner += '</g>';
    } else if (r.shape === 'pizza_slice') {
      inner += `<g${tiltTransform}>`;
      inner += `<path d="M22 36 Q60 22 98 36 L60 98 Z" fill="${r.cheese}" stroke="#B87A1D" stroke-width="2.5" stroke-linejoin="round"/>`;
      inner += `<path d="M20 35 Q60 20 100 35 L95 45 Q60 32 25 45 Z" fill="${r.crust}" stroke="#8B4F14" stroke-width="2.5"/>`;
      inner += `<path d="M28 45 Q60 36 92 45 L60 93 Z" fill="${r.sauce}" opacity="0.22"/>`;
      if (r.topping === 'pepperoni') {
        [[50, 54], [68, 56], [58, 72]].forEach(([x, y]) => {
          inner += `<circle cx="${x}" cy="${y}" r="5.5" fill="#C42021" stroke="#7F1D1D" stroke-width="1.5"/>`;
        });
      } else {
        inner += '<circle cx="52" cy="56" r="5" fill="#FDE68A"/><circle cx="68" cy="60" r="4.5" fill="#FDE68A"/>';
      }
      if (finished || layerCount >= 2) {
        inner += '<ellipse cx="60" cy="68" rx="6" ry="3.5" fill="#2F9E44" transform="rotate(-20 60 68)"/>';
      }
      inner += '</g>';
    } else if (r.shape === 'pizza_pie') {
      inner += `<g${tiltTransform}>`;
      inner += `<circle cx="60" cy="62" r="40" fill="${r.crust}" stroke="#8B4F14" stroke-width="2.8"/>`;
      inner += `<circle cx="60" cy="62" r="33" fill="${r.sauce}"/>`;
      inner += `<circle cx="60" cy="62" r="30" fill="${r.cheese}"/>`;
      if (finished || layerCount >= 2) {
        if (r.topping === 'pepperoni' || r.topping === 'meat') {
          [[46, 48], [72, 50], [60, 64], [44, 72], [74, 72]].forEach(([x, y]) => {
            inner += `<circle cx="${x}" cy="${y}" r="6.2" fill="#C42021" stroke="#7F1D1D" stroke-width="1.5"/>`;
          });
          if (r.topping === 'meat') {
            [[58, 46], [52, 62], [68, 60], [60, 78]].forEach(([x, y]) => {
              inner += `<circle cx="${x}" cy="${y}" r="4" fill="#6E3721"/>`;
            });
          }
        } else if (r.topping === 'truffle') {
          [[48, 50], [70, 54], [56, 70], [68, 72]].forEach(([x, y]) => {
            inner += `<ellipse cx="${x}" cy="${y}" rx="6" ry="3.5" fill="#2D8A4E" transform="rotate(-25 ${x} ${y})"/>`;
            inner += `<circle cx="${x + 4}" cy="${y + 4}" r="3.5" fill="#3F2E26"/>`;
          });
        }
      }
      inner += '<path d="M60 29 L60 95 M27 62 L93 62" stroke="rgba(139,79,20,0.35)" stroke-width="1.5"/>';
      inner += '</g>';
    } else if (r.shape === 'calzone') {
      inner += `<g${tiltTransform}>`;
      inner += `<path d="M18 76 C18 32 102 32 102 76 Q60 86 18 76 Z" fill="${r.crust}" stroke="#7C4410" stroke-width="2.8"/>`;
      inner += '<path d="M22 75 Q30 70 38 76 Q46 70 54 76 Q62 70 70 76 Q78 70 86 76 Q94 70 100 75" fill="none" stroke="#8B4F14" stroke-width="2.5"/>';
      inner += '<path d="M46 52 L52 60 M60 48 L60 58 M74 52 L68 60" stroke="#7C4410" stroke-width="2.5" stroke-linecap="round"/>';
      inner += `<circle cx="94" cy="84" r="10" fill="${r.sauce}" stroke="#7F1D1D" stroke-width="2"/>`;
      inner += '</g>';
    } else if (r.shape === 'onigiri') {
      inner += `<g${tiltTransform}>`;
      [[-20, 6, r.fill1], [20, 6, r.fill2], [0, -10, r.fill1]].forEach(([dx, dy, fill]) => {
        inner += `<g transform="translate(${dx},${dy})">`;
        inner += `<path d="M60 36 C70 36 82 64 78 74 C74 82 46 82 42 74 C38 64 50 36 60 36 Z" fill="${r.rice}" stroke="#CBD5E1" stroke-width="2"/>`;
        inner += `<rect x="49" y="62" width="22" height="17" rx="3" fill="${r.nori}"/>`;
        if (finished || layerCount >= 2) {
          inner += `<circle cx="60" cy="52" r="4.5" fill="${fill}"/>`;
        }
        inner += '</g>';
      });
      inner += '</g>';
    } else if (r.shape === 'skewer') {
      inner += `<g${tiltTransform}>`;
      [48, 72].forEach((y) => {
        inner += `<line x1="14" y1="${y}" x2="106" y2="${y}" stroke="#C8A26A" stroke-width="4" stroke-linecap="round"/>`;
        [34, 54, 74].forEach((x) => {
          inner += `<rect x="${x - 8}" y="${y - 8}" width="16" height="16" rx="6" fill="${r.meat}" stroke="#4E1F0A" stroke-width="2"/>`;
        });
        [44, 64].forEach((x) => {
          inner += `<rect x="${x - 3}" y="${y - 6}" width="6" height="12" rx="2" fill="${r.scallion}"/>`;
        });
      });
      inner += '</g>';
    } else if (r.shape === 'ramen') {
      inner += `<g${tiltTransform}>`;
      inner += `<path d="M16 58 Q18 98 60 98 Q102 98 104 58 Z" fill="${r.bowl}" stroke="#B5242E" stroke-width="3"/>`;
      inner += `<ellipse cx="60" cy="58" rx="44" ry="17" fill="${r.broth}" stroke="#B4842C" stroke-width="2"/>`;
      inner += '<path d="M28 58 Q44 50 60 58 T92 58 M34 64 Q48 56 64 64 T86 62" fill="none" stroke="#EAB308" stroke-width="3"/>';
      if (finished || layerCount >= 2) {
        inner += '<rect x="76" y="34" width="16" height="22" rx="2" fill="#1E3429" transform="rotate(14 84 45)"/>';
        inner += `<ellipse cx="44" cy="54" rx="12" ry="8" fill="${r.pork}" stroke="#5C2314" stroke-width="2"/>`;
        inner += '<ellipse cx="66" cy="55" rx="9" ry="7" fill="#FFFDF7" stroke="#D6C29F" stroke-width="1.5"/>';
        inner += `<circle cx="66" cy="55" r="4.5" fill="${r.egg}"/>`;
        inner += '<circle cx="56" cy="64" r="3" fill="#22C55E"/><circle cx="62" cy="65" r="3" fill="#22C55E"/>';
      }
      inner += '</g>';
    } else if (r.shape === 'sushi') {
      inner += `<g${tiltTransform}>`;
      inner += `<rect x="14" y="54" width="92" height="30" rx="6" fill="${r.board}" stroke="#7C4D1E" stroke-width="2.5"/>`;
      inner += '<rect x="22" y="84" width="10" height="8" fill="#9A642D"/><rect x="88" y="84" width="10" height="8" fill="#9A642D"/>';
      [[32, r.tuna], [56, r.salmon], [80, r.tamago]].forEach(([x, col]) => {
        inner += `<rect x="${x - 10}" y="52" width="20" height="14" rx="5" fill="#FFFDF7" stroke="#CBD5E1" stroke-width="1.5"/>`;
        inner += `<path d="M${x - 12} 54 Q${x} 40 ${x + 12} 54 L${x + 10} 60 Q${x} 54 ${x - 10} 60 Z" fill="${col}" stroke="rgba(0,0,0,0.22)" stroke-width="1.5"/>`;
      });
      inner += '<circle cx="96" cy="74" r="5" fill="#65A30D"/>';
      inner += '</g>';
    } else if (r.shape === 'soft_serve') {
      inner += `<g${tiltTransform}>`;
      inner += `<path d="M42 66 L78 66 L60 104 Z" fill="${r.cone}" stroke="#8B531A" stroke-width="2.5" stroke-linejoin="round"/>`;
      inner += '<path d="M47 72 L73 72 M51 82 L69 82" stroke="#A66524" stroke-width="1.5"/>';
      const swirlScale = finished ? 1 : Math.max(0.3, fillPct);
      inner += `<g transform="translate(60,66) scale(${swirlScale}) translate(-60,-66)">`;
      inner += `<ellipse cx="60" cy="60" rx="22" ry="11" fill="${r.cream}" stroke="#D8C8AE" stroke-width="2"/>`;
      inner += `<ellipse cx="60" cy="48" rx="17" ry="10" fill="${r.cream}" stroke="#D8C8AE" stroke-width="2"/>`;
      inner += `<path d="M48 44 Q58 20 66 24 Q62 32 72 44 Z" fill="${r.cream}" stroke="#D8C8AE" stroke-width="2"/>`;
      if (finished || layerCount >= 2) {
        inner += '<circle cx="52" cy="54" r="2.2" fill="#EC4899"/><circle cx="66" cy="50" r="2.2" fill="#38BDF8"/><circle cx="58" cy="40" r="2.2" fill="#F59E0B"/><circle cx="68" cy="58" r="2.2" fill="#22C55E"/>';
      }
      inner += '</g></g>';
    } else if (r.shape === 'double_cone') {
      inner += `<g${tiltTransform}>`;
      inner += `<path d="M42 68 L78 68 L60 104 Z" fill="${r.cone}" stroke="#8B531A" stroke-width="2.5"/>`;
      inner += `<circle cx="60" cy="58" r="18" fill="${r.scoop1}" stroke="#442212" stroke-width="2"/>`;
      if (finished || layerCount >= 2) {
        inner += `<circle cx="60" cy="36" r="16" fill="${r.scoop2}" stroke="#9D174D" stroke-width="2"/>`;
        inner += '<circle cx="60" cy="19" r="5" fill="#DC2626" stroke="#7F1D1D" stroke-width="1.5"/>';
      }
      inner += '</g>';
    } else if (r.shape === 'banana_split') {
      inner += `<g${tiltTransform}>`;
      inner += '<path d="M12 72 Q60 100 108 72 L100 84 Q60 102 20 84 Z" fill="#E0F2FE" stroke="#7DD3FC" stroke-width="2.2"/>';
      inner += `<path d="M16 70 Q60 88 104 70 Q94 60 86 68 Q60 76 34 68 Q24 60 16 70 Z" fill="${r.banana}" stroke="#CA8A04" stroke-width="2"/>`;
      inner += `<circle cx="38" cy="60" r="13" fill="${r.s1}" stroke="#D8C8AE" stroke-width="2"/>`;
      inner += `<circle cx="60" cy="55" r="14" fill="${r.s2}" stroke="#442212" stroke-width="2"/>`;
      inner += `<circle cx="82" cy="60" r="13" fill="${r.s3}" stroke="#BE185D" stroke-width="2"/>`;
      if (finished || layerCount >= 2) {
        inner += '<circle cx="60" cy="40" r="7" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5"/>';
        inner += '<circle cx="60" cy="33" r="4.5" fill="#DC2626"/>';
      }
      inner += '</g>';
    } else if (r.shape === 'sundae') {
      inner += `<g${tiltTransform}>`;
      inner += '<path d="M28 74 L92 74 L80 96 L40 96 Z" fill="#E0F2FE" stroke="#7DD3FC" stroke-width="2.2"/>';
      inner += `<rect x="34" y="60" width="52" height="20" rx="5" fill="${r.brownie}" stroke="#241008" stroke-width="2"/>`;
      inner += `<circle cx="60" cy="48" r="18" fill="${r.scoop}" stroke="#D8C8AE" stroke-width="2"/>`;
      if (finished || layerCount >= 2) {
        inner += `<path d="M44 44 Q60 28 76 44 L72 56 L64 48 L56 58 L48 48 Z" fill="${r.fudge}"/>`;
        inner += '<circle cx="60" cy="28" r="5" fill="#DC2626" stroke="#7F1D1D" stroke-width="1.5"/>';
      }
      inner += '</g>';
    } else if (r.shape === 'gelato_flight') {
      inner += `<g${tiltTransform}>`;
      inner += '<rect x="12" y="72" width="96" height="16" rx="6" fill="#2A2624" stroke="#57534E" stroke-width="2"/>';
      [[32, r.g1], [60, r.g2], [88, r.g3]].forEach(([x, col]) => {
        inner += `<path d="M${x - 11} 58 L${x + 11} 58 L${x + 8} 76 L${x - 8} 76 Z" fill="#FFFDF7" stroke="#CBD5E1" stroke-width="1.8"/>`;
        inner += `<circle cx="${x}" cy="54" r="11" fill="${col}" stroke="rgba(0,0,0,0.2)" stroke-width="1.5"/>`;
      });
      inner += `<rect x="64" y="34" width="6" height="18" rx="2" fill="${r.wafer}" transform="rotate(24 67 43)"/>`;
      inner += '</g>';
    } else if (r.shape === 'fries_basket') {
      inner += `<g${tiltTransform}>`;
      if (r.style === 'fries' || r.style === 'churros' || r.style === 'sticks') {
        [34, 46, 58, 70, 82].forEach((x, idx) => {
          const h = 42 + (idx % 2) * 8;
          inner += `<rect x="${x - 5}" y="${74 - h}" width="10" height="${h}" rx="3.5" fill="${r.itemColor}" stroke="#8B531A" stroke-width="2" transform="rotate(${(idx - 2) * 5} ${x} 66)"/>`;
        });
      } else if (r.style === 'rings') {
        [[46, 56], [72, 56], [58, 44], [58, 64]].forEach(([x, y]) => {
          inner += `<circle cx="${x}" cy="${y}" r="14" fill="none" stroke="${r.itemColor}" stroke-width="8"/>`;
          inner += `<circle cx="${x}" cy="${y}" r="14" fill="none" stroke="#8B4D12" stroke-width="2"/>`;
        });
      } else if (r.style === 'wings' || r.style === 'knots' || r.style === 'chips') {
        [[42, 58], [62, 50], [78, 60], [54, 66]].forEach(([x, y], i) => {
          inner += `<ellipse cx="${x}" cy="${y}" rx="14" ry="9" fill="${r.itemColor}" stroke="#7C3F0E" stroke-width="2" transform="rotate(${(i - 1.5) * 18} ${x} ${y})"/>`;
        });
      }
      inner += `<path d="M22 66 L98 66 L88 94 L32 94 Z" fill="${r.basket}" stroke="#3B1A0D" stroke-width="2.5"/>`;
      inner += '<path d="M32 76 L88 76" stroke="#FFFDF7" stroke-width="3" stroke-dasharray="8 8" opacity="0.7"/>';
      inner += '</g>';
    } else if (r.shape === 'bowl_side') {
      inner += `<g${tiltTransform}>`;
      if (r.style === 'elote') {
        inner += '<line x1="60" y1="80" x2="60" y2="104" stroke="#D9A05B" stroke-width="7" stroke-linecap="round"/>';
        inner += `<rect x="42" y="26" width="36" height="58" rx="18" fill="${r.fill}" stroke="#A16207" stroke-width="2.5"/>`;
        inner += '<path d="M44 42 L76 42 M44 56 L76 56 M44 70 L76 70" stroke="#FFFDF7" stroke-width="4" opacity="0.8"/>';
        inner += `<circle cx="54" cy="48" r="2.5" fill="${r.accent}"/><circle cx="66" cy="62" r="2.5" fill="${r.accent}"/>`;
      } else {
        inner += `<path d="M18 62 Q22 96 60 96 Q98 96 102 62 Z" fill="${r.bowl}" stroke="#52463E" stroke-width="2.5"/>`;
        inner += `<ellipse cx="60" cy="62" rx="41" ry="15" fill="${r.fill}" stroke="rgba(0,0,0,0.22)" stroke-width="2"/>`;
        [[42, 58], [58, 54], [74, 60], [52, 66], [68, 66]].forEach(([x, y]) => {
          inner += `<circle cx="${x}" cy="${y}" r="5.5" fill="${r.accent}" stroke="rgba(0,0,0,0.18)" stroke-width="1.2"/>`;
        });
      }
      inner += '</g>';
    } else if (r.shape === 'drink_cup') {
      inner += `<g${tiltTransform}>`;
      const liquidCol = opts.drinkColor || r.liquid;
      const foamCol = opts.drinkFoam || r.foam;
      const iceSel = opts.drinkIce || (r.ice ? 'Reg Ice' : 'No Ice');
      const liquidTop = 88 - Math.round(fillPct * 52);

      if (r.straw) {
        inner += `<path d="M68 38 L82 14 L92 16" fill="none" stroke="${r.straw}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
      }
      if (r.glass === 'espresso') {
        inner += '<path d="M84 60 C98 60 98 78 84 78" fill="none" stroke="#CBD5E1" stroke-width="5"/>';
        inner += '<rect x="30" y="50" width="54" height="40" rx="10" fill="#FFFDF7" stroke="#94A3B8" stroke-width="2.5"/>';
        inner += `<rect x="34" y="${Math.max(54, liquidTop + 14)}" width="46" height="${Math.max(8, 86 - Math.max(54, liquidTop + 14))}" rx="6" fill="${liquidCol}"/>`;
        inner += `<ellipse cx="57" cy="${Math.max(56, liquidTop + 15)}" rx="22" ry="5" fill="${foamCol}"/>`;
      } else {
        if (r.glass === 'mug') {
          inner += '<path d="M84 48 C100 48 100 78 84 78" fill="none" stroke="#CBD5E1" stroke-width="6"/>';
        }
        inner += '<path d="M32 34 L88 34 L82 94 L38 94 Z" fill="rgba(255,255,255,0.65)" stroke="#94A3B8" stroke-width="2.5" stroke-linejoin="round"/>';
        inner += `<path d="M36 ${liquidTop} L84 ${liquidTop} L80 91 L40 91 Z" fill="${liquidCol}"/>`;
        inner += `<ellipse cx="60" cy="${liquidTop}" rx="23" ry="5.5" fill="${foamCol}"/>`;

        // Dynamic ice cubes based on selected Ice Level
        if (iceSel === 'Reg Ice' || iceSel === 'Extra Ice') {
          const cubeY = Math.min(72, liquidTop + 4);
          inner += `<rect x="43" y="${cubeY}" width="11" height="11" rx="2" fill="rgba(255,255,255,0.52)" stroke="rgba(186,230,253,0.9)" stroke-width="1" transform="rotate(14 48 ${cubeY + 5})"/>`;
          inner += `<rect x="64" y="${cubeY + 4}" width="11" height="11" rx="2" fill="rgba(255,255,255,0.48)" stroke="rgba(186,230,253,0.9)" stroke-width="1" transform="rotate(-12 69 ${cubeY + 9})"/>`;
          if (iceSel === 'Extra Ice') {
            inner += `<rect x="53" y="${Math.max(40, cubeY - 8)}" width="11" height="11" rx="2" fill="rgba(255,255,255,0.58)" stroke="rgba(186,230,253,0.95)" stroke-width="1" transform="rotate(6 58 ${Math.max(40, cubeY - 8) + 5})"/>`;
            inner += `<rect x="47" y="${Math.min(76, cubeY + 13)}" width="10" height="10" rx="2" fill="rgba(255,255,255,0.45)" stroke="rgba(186,230,253,0.85)" stroke-width="1" transform="rotate(-18 52 ${Math.min(76, cubeY + 13) + 5})"/>`;
          }
        }
        if (iceSel === 'Reg Whip' || iceSel === 'Extra Whip') {
          const whipR = iceSel === 'Extra Whip' ? 17 : 12;
          inner += `<circle cx="60" cy="${liquidTop - 6}" r="${whipR}" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5"/>`;
        }
        if (r.scoop && (finished || fillPct > 0.5)) {
          inner += `<circle cx="60" cy="${liquidTop - 6}" r="14" fill="#FFF8E6" stroke="#D8C8AE" stroke-width="2"/>`;
        }
        if (r.cherry && finished) {
          inner += `<circle cx="60" cy="${liquidTop - 20}" r="5.5" fill="#DC2626" stroke="#7F1D1D" stroke-width="1.5"/>`;
        }
        if (r.citrus) {
          inner += `<circle cx="84" cy="36" r="10" fill="${r.citrus}" stroke="#FFFDF7" stroke-width="2"/>`;
        }
        inner += '<path d="M40 42 L43 84" stroke="rgba(255,255,255,0.55)" stroke-width="4" stroke-linecap="round"/>';
      }
      inner += '</g>';
    }

    if (showSear && r.shape !== 'drink_cup' && r.shape !== 'soft_serve' && r.shape !== 'double_cone' && r.shape !== 'banana_split' && r.shape !== 'gelato_flight') {
      inner += '<path d="M40 24 Q36 16 42 10 M60 20 Q56 12 62 6 M80 24 Q76 16 82 10" fill="none" stroke="rgba(160,130,100,0.42)" stroke-width="2.5" stroke-linecap="round"/>';
    }
    if (hasFlaw) {
      inner += '<circle cx="86" cy="34" r="10" fill="rgba(80,70,65,0.45)"/><circle cx="96" cy="24" r="7" fill="rgba(80,70,65,0.32)"/>';
    }

    return `<svg viewBox="0 0 120 112" aria-hidden="true">${inner}</svg>`;
  }

  function getDishTierForBackdrop(dish, opts) {
    if (opts && opts.tier) return Math.min(5, Math.max(1, Number(opts.tier) || 1));
    if (shift && shift.slot && (!dish || shift.cuisine.id === dish.cuisine)) {
      return Math.min(5, Math.max(1, Number(shift.slot.tier) || 1));
    }
    if (typeof state !== 'undefined' && state && state.slots && dish && state.slots[dish.cuisine]) {
      return Math.min(5, Math.max(1, Number(state.slots[dish.cuisine].tier) || 1));
    }
    return 1;
  }

  function renderTierBackdropHtml(tier, extraCls = '') {
    const t = Math.min(5, Math.max(1, Number(tier) || 1));
    const cls = extraCls ? `tier-backdrop ${extraCls}` : 'tier-backdrop';
    return `<div class="${cls}" data-tier="${t}">` +
      `<img class="tier-backdrop-img" src="./assets/backdrops/tier_${t}.jpg" alt="" loading="lazy" ` +
      `onload="this.classList.add('loaded')" onerror="this.style.display='none';">` +
      `</div>`;
  }

  function renderIngredientFallbackSVG(ingName, opts = {}) {
    const color = ING_COLORS[ingName] || '#E6A21E';
    const isScoop = !!opts.isScoop;
    const isHalf = opts.half === 'left' || opts.half === 'right';
    if (isScoop) {
      return `<svg viewBox="0 0 64 44" aria-hidden="true">` +
        `<ellipse cx="32" cy="28" rx="22" ry="13" fill="${color}" stroke="#3B1F16" stroke-width="2.4"/>` +
        `<circle cx="32" cy="20" r="16" fill="${color}" stroke="#3B1F16" stroke-width="2.4"/>` +
        `<path d="M22 14 Q28 9 36 12" fill="none" stroke="rgba(255,255,255,0.65)" stroke-width="3" stroke-linecap="round"/>` +
        `</svg>`;
    }
    if (isHalf) {
      return `<svg viewBox="0 0 48 48" aria-hidden="true">` +
        `<circle cx="18" cy="18" r="7" fill="${color}" stroke="#3B1F16" stroke-width="2"/>` +
        `<circle cx="30" cy="28" r="6.5" fill="${color}" stroke="#3B1F16" stroke-width="2"/>` +
        `<circle cx="19" cy="34" r="5.5" fill="${color}" stroke="#3B1F16" stroke-width="2"/>` +
        `</svg>`;
    }
    return `<svg viewBox="0 0 80 28" aria-hidden="true">` +
      `<rect x="6" y="7" width="68" height="14" rx="7" fill="${color}" stroke="#3B1F16" stroke-width="2.4"/>` +
      `<path d="M16 12 H64" stroke="rgba(255,255,255,0.45)" stroke-width="2.5" stroke-linecap="round"/>` +
      `</svg>`;
  }

  const LAYER_PRIORITY = {
    // 0: Base / Carrier (ALWAYS bottom)
    bun: 0, hoagie_roll: 0, tortilla: 0, dough: 0, waffle_cone: 0,
    warm_brownie: 0, pasta: 0, noodles: 0, rice: 0, arborio_rice: 0,
    seasoned_rice: 0, nori: 0,
    // 1: Primary Protein / Bulk
    patty: 1, frank: 1, crispy_chicken: 1, breaded_chicken: 1, carne_asada: 1,
    chashu_pork: 1, pork_katsu: 1, meatballs: 1, chicken_skewer: 1, sausage: 1,
    beans: 1, salmon: 1, tuna: 1, tamago: 1, soft_egg: 1, egg_yolk: 1,
    pancetta: 1, banana: 1,
    // 2: Cheese & Heavy Toppings
    cheese: 2, mozzarella: 2, provolone: 2, ricotta: 2, pepperoni: 2,
    bacon: 2, mushrooms: 2,
    // 3: Veggies & Fresh Layers
    lettuce: 3, arugula: 3, tomato: 3, onions: 3, pickles: 3, jalapenos: 3,
    peppers: 3, relish: 3, guac: 3, umeboshi: 3, wasabi: 3,
    // 4: Sauces, Spreads & Whipped
    marinara: 4, bbq_sauce: 4, mayo: 4, spicy_mayo: 4, mustard: 4, ketchup: 4,
    salsa: 4, roja_sauce: 4, crema: 4, sour_cream: 4, curry_sauce: 4,
    tare_glaze: 4, chili_oil: 4, herb_butter: 4, hot_fudge: 4, choc_dip: 4,
    whipped_cream: 4,
    // 5: Finishing Garnishes & Spices
    parmesan: 5, basil: 5, cilantro: 5, scallions: 5, garlic: 5, truffle: 5,
    sea_salt: 5, black_pepper: 5, nuts: 5, pistachio: 5, sprinkles: 5,
    wafer: 5, cherry: 5
  };

  const ING_PNG_STATUS = Object.create(null);

  function getLayerPriority(ingSlug) {
    return Object.prototype.hasOwnProperty.call(LAYER_PRIORITY, ingSlug)
      ? LAYER_PRIORITY[ingSlug]
      : 3;
  }

  function sortBuiltLayers(builtIngredients, stepType) {
    const list = Array.isArray(builtIngredients) ? builtIngredients : [];
    const indexed = list.map((entry, tapIdx) => {
      const ingName = typeof entry === 'string' ? entry : (entry && entry.name) || '';
      const half = typeof entry === 'object' && entry ? (entry.half || 'whole') : 'whole';
      const ingId = slugifyIngredient(ingName);
      return { ingName, half, ingId, tapIdx, prio: getLayerPriority(ingId) };
    });
    if (stepType !== 'scoop_tower') {
      indexed.sort((a, b) => (a.prio - b.prio) || (a.tapIdx - b.tapIdx));
    }
    return indexed;
  }

  function isPrepPreviewStep(stepType) {
    return !!(
      stepType &&
      stepType !== 'build' &&
      stepType !== 'halfbuild' &&
      stepType !== 'scoop_tower' &&
      stepType !== 'drink' &&
      stepType !== 'swirl_cap'
    );
  }

  function isHeatCookStep(stepType) {
    return stepType === 'temp' || stepType === 'sweetspot' || stepType === 'bake';
  }

  function getDishCorePreviewLayers(dish) {
    if (!dish || !Array.isArray(dish.baseIngredients) || dish.baseIngredients.length === 0) return [];
    let baseLayer = null;
    let coreLayer = null;
    for (let i = 0; i < dish.baseIngredients.length; i++) {
      const name = dish.baseIngredients[i];
      const slug = slugifyIngredient(name);
      const prio = getLayerPriority(slug);
      if (prio === 0 && !baseLayer) {
        baseLayer = { name, slug, prio: 0 };
      } else if (prio === 1 && !coreLayer) {
        coreLayer = { name, slug, prio: 1 };
      }
      if (baseLayer && coreLayer) break;
    }
    const layers = [];
    if (baseLayer) layers.push(baseLayer);
    if (coreLayer) layers.push(coreLayer);
    if (layers.some((l) => ING_PNG_STATUS[l.slug] === 'missing')) return [];
    return layers;
  }

  function computeSearFilter(stepType, progress, flaw) {
    const baseShadow = 'drop-shadow(0 5px 7px rgba(0, 0, 0, 0.32))';
    if (!isHeatCookStep(stepType)) return baseShadow;
    const p = Math.max(0, Math.min(1, Number(progress) || 0));
    const isOvercooked = (
      flaw === 'temp_over' ||
      flaw === 'bake_burnt' ||
      ((stepType === 'temp' || stepType === 'bake') && p > 0.86)
    );
    if (isOvercooked) {
      return `${baseShadow} brightness(0.66) contrast(1.28) sepia(0.38) saturate(0.82)`;
    }
    const effP = stepType === 'sweetspot' ? Math.max(0.35, p) : p;
    const bright = (1.04 - effP * 0.18).toFixed(3);
    const contrast = (1.0 + effP * 0.18).toFixed(3);
    const sepia = (effP * 0.30).toFixed(3);
    const saturate = (1.02 + effP * 0.22).toFixed(3);
    return `${baseShadow} brightness(${bright}) contrast(${contrast}) sepia(${sepia}) saturate(${saturate})`;
  }

  function renderStackItemHtml(entry, sortedIdx, opts = {}) {
    const isScoop = !!opts.isScoop;
    const isHalf = !!opts.isHalf;
    const isNewest = !!opts.isNewest;
    const isTopSloppy = !!opts.isTopSloppy;

    const itemCls = [
      'ing-stack-item',
      isScoop ? 'is-scoop' : '',
      isHalf ? `is-half half-${entry.half}` : '',
      isNewest ? 'drop-bounce' : '',
      isTopSloppy ? (sortedIdx % 2 === 1 ? 'sloppy-tilt-alt' : 'sloppy-tilt') : ''
    ].filter(Boolean).join(' ');

    const fallbackSvg = renderIngredientFallbackSVG(entry.ingName, {
      isScoop,
      half: isHalf ? entry.half : 'whole'
    });
    const imgKnownMissing = ING_PNG_STATUS[entry.ingId] === 'missing';
    const imgKnownOk = ING_PNG_STATUS[entry.ingId] === 'ok';
    const imgHtml = imgKnownMissing
      ? ''
      : `<img class="ing-png${imgKnownOk ? ' loaded' : ''}" src="./assets/ingredients/${encodeURIComponent(entry.ingId)}.png" alt="${escapeHtml(entry.ingName)}" ` +
        `onload="this.classList.add('loaded');if(this.nextElementSibling)this.nextElementSibling.classList.remove('show');" ` +
        `onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.classList.add('show');">`;

    return `<div class="${itemCls}" style="--layer-idx:${sortedIdx};" data-tap-idx="${entry.tapIdx}" data-ing-slug="${escapeHtml(entry.ingId)}">` +
      imgHtml +
      `<span class="ing-svg-fallback${imgKnownMissing ? ' show' : ''}">${fallbackSvg}</span>` +
      `</div>`;
  }

  function renderIngredientStackOverlay(builtIngredients, opts = {}) {
    const stepType = opts.stepType || '';
    const isScoop = stepType === 'scoop_tower';
    const isHalf = stepType === 'halfbuild';
    const hasFlaw = !!opts.flaw;
    const sorted = sortBuiltLayers(builtIngredients, stepType);
    const total = sorted.length;

    if (total === 0) {
      return `<div class="ing-stack-layer ${isScoop ? 'stack-scoop' : ''} ${isHalf ? 'stack-half' : ''} is-empty"></div>`;
    }

    const shadowHtml = `<div class="stack-contact-shadow ${isScoop ? 'shadow-scoop' : ''}" aria-hidden="true"></div>`;
    const itemsHtml = sorted.map((entry, sortedIdx) => renderStackItemHtml(entry, sortedIdx, {
      isScoop,
      isHalf,
      isNewest: entry.tapIdx === total - 1,
      isTopSloppy: hasFlaw && sortedIdx >= Math.max(0, total - 2)
    })).join('');

    return `<div class="ing-stack-layer ${isScoop ? 'stack-scoop' : ''} ${isHalf ? 'stack-half' : ''}">${shadowHtml}${itemsHtml}</div>`;
  }

  function renderPrepPreviewStage(dish, previewLayers, fallbackCardHtml, opts = {}) {
    const tier = getDishTierForBackdrop(dish, opts);
    const stepType = opts.stepType || '';
    const hasFlaw = !!opts.flaw;
    const isHeat = isHeatCookStep(stepType);
    const p = Math.max(0, Math.min(1, Number(opts.progress) || 0));
    const effP = stepType === 'sweetspot' ? Math.max(0.35, p) : p;
    const isOvercooked = (
      opts.flaw === 'temp_over' ||
      opts.flaw === 'bake_burnt' ||
      ((stepType === 'temp' || stepType === 'bake') && p > 0.86)
    );
    const steamOpacity = isOvercooked ? 0.92 : Math.max(0.28, Math.min(0.85, 0.22 + effP * 0.7));
    const steamHtml = isHeat
      ? `<div class="prep-steam-layer${isOvercooked ? ' is-charred' : ''}" style="opacity:${steamOpacity.toFixed(2)}" aria-hidden="true">` +
        `<span class="steam-wisp wisp-1"></span>` +
        `<span class="steam-wisp wisp-2"></span>` +
        `<span class="steam-wisp wisp-3"></span>` +
        `</div>`
      : '';
    const shadowHtml = `<div class="stack-contact-shadow" aria-hidden="true"></div>`;
    const topIdx = previewLayers.length - 1;
    const layersHtml = previewLayers.map((layer, idx) => {
      const isTop = idx === topIdx;
      const imgKnownOk = ING_PNG_STATUS[layer.slug] === 'ok';
      const imgFilter = (isTop && isHeat)
        ? ` style="filter:${computeSearFilter(stepType, p, opts.flaw)}"`
        : '';
      return `<div class="ing-stack-item prep-layer${isTop ? ' prep-top-layer' : ''}" style="--layer-idx:${idx};" data-ing-slug="${escapeHtml(layer.slug)}">` +
        `<img class="ing-png${imgKnownOk ? ' loaded' : ''}" src="./assets/ingredients/${encodeURIComponent(layer.slug)}.png" alt="${escapeHtml(layer.name)}" data-prep-slug="${escapeHtml(layer.slug)}"${imgFilter} ` +
        `onload="this.classList.add('loaded')">` +
        `</div>`;
    }).join('');
    const parmSnowHtml = (stepType === 'saywhen' && p > 0.05)
      ? `<div class="parm-snow-overlay" style="opacity:${Math.min(1, p * 1.15).toFixed(2)}"></div>`
      : '';
    const cutLinesHtml = Array.isArray(opts.cutLines) && opts.cutLines.length > 0
      ? `<svg class="stage-cut-overlay" viewBox="0 0 100 100" aria-hidden="true">${opts.cutLines.map((l) => `<line x1="${l.x1}" y1="${l.y1}" x2="${l.x2}" y2="${l.y2}" stroke="#FFFDF7" stroke-width="2.6" stroke-linecap="round"/><line x1="${l.x1}" y1="${l.y1}" x2="${l.x2}" y2="${l.y2}" stroke="#3B1F16" stroke-width="1.2" stroke-dasharray="3 2"/>`).join('')}</svg>`
      : '';

    return `<div class="grounded-prep-stage${hasFlaw ? ' is-sloppy' : ''}" data-dish-id="${escapeHtml(dish.id)}" data-tier="${tier}" data-step-type="${escapeHtml(stepType)}">` +
      `<div class="ing-stack-layer prep-preview-layer">${shadowHtml}${layersHtml}${steamHtml}</div>` +
      parmSnowHtml + cutLinesHtml +
      `<div class="prep-svg-fallback-wrap" style="display:none">${fallbackCardHtml}</div>` +
      `</div>`;
  }

  /**
   * Dynamic 5-Tier Backdrop + Transparent PNG / JPG / SVG Dish Visual Pipeline.
   * - 'finished' mode: tries ./assets/dishes/<dishId>.png first (transparent plated hero),
   *   falls back to ./assets/dishes/<dishId>.jpg, then falls back to finished inline SVG —
   *   all sitting cleanly over the dynamic Tier 1-5 backdrop.
   * - 'live' mode: build/halfbuild/scoop_tower render the unboxed grounded transparent PNG
   *   ingredient stacker directly on the Tier backdrop (with smart culinary layer sorting on
   *   build/halfbuild). Prep/cook steps render unboxed foundational PNGs with live tap smash,
   *   heat sear, and steam feedback, falling back cleanly to the inline SVG preview if missing.
   */
  function renderDishVisual(dishId, opts = {}) {
    const dish = DISH_MAP[dishId];
    if (!dish) return '';
    const size = opts.size || 68;
    const mode = opts.mode || 'finished';
    const tier = getDishTierForBackdrop(dish, opts);
    const hasFlaw = !!opts.flaw;
    const extraCls = (dish.type === 'secret' && mode !== 'live' ? ' secret-frame' : '')
      + (hasFlaw ? ' is-sloppy' : '')
      + (opts.reveal ? ' is-reveal' : '');
    const cls = (mode === 'live' ? 'dish-visual live-stage-vis' : 'dish-visual') + extraCls;
    const style = `width:${size}px;height:${size}px;`;
    const backdropHtml = mode === 'live' ? '' : renderTierBackdropHtml(tier);

    if (mode === 'live') {
      const isGroundedBuild = (opts.stepType === 'build' || opts.stepType === 'halfbuild' || opts.stepType === 'scoop_tower');
      if (isGroundedBuild) {
        return `<div class="grounded-build-stage${hasFlaw ? ' is-sloppy' : ''}" data-dish-id="${escapeHtml(dish.id)}" data-tier="${tier}" data-step-type="${escapeHtml(opts.stepType)}">` +
          renderIngredientStackOverlay(opts.builtIngredients, opts) +
          `</div>`;
      }
      const svg = buildDishSVG(dish, Object.assign({ finished: false }, opts));
      const parmSnowHtml = (opts.stepType === 'saywhen' && (opts.progress || 0) > 0.05)
        ? `<div class="parm-snow-overlay" style="opacity:${Math.min(1, (opts.progress || 0) * 1.15).toFixed(2)}"></div>`
        : '';
      const cutLinesHtml = Array.isArray(opts.cutLines) && opts.cutLines.length > 0
        ? `<svg class="stage-cut-overlay" viewBox="0 0 100 100" aria-hidden="true">${opts.cutLines.map((l) => `<line x1="${l.x1}" y1="${l.y1}" x2="${l.x2}" y2="${l.y2}" stroke="#FFFDF7" stroke-width="2.6" stroke-linecap="round"/><line x1="${l.x1}" y1="${l.y1}" x2="${l.x2}" y2="${l.y2}" stroke="#3B1F16" stroke-width="1.2" stroke-dasharray="3 2"/>`).join('')}</svg>`
        : '';
      const fallbackCardHtml = `<div class="${cls}" data-tier="${tier}" style="${style}">` +
        `<div class="dish-svg-fallback">${svg}</div>` +
        parmSnowHtml + cutLinesHtml +
        `</div>`;

      if (isPrepPreviewStep(opts.stepType)) {
        const previewLayers = getDishCorePreviewLayers(dish);
        if (previewLayers.length > 0) {
          return renderPrepPreviewStage(dish, previewLayers, fallbackCardHtml, opts);
        }
      }
      return fallbackCardHtml;
    }

    const svg = buildDishSVG(dish, { finished: true, flaw: opts.flaw });
    const encId = encodeURIComponent(dish.id);
    const pngSrc = `./assets/dishes/${encId}.png`;
    const jpgSrc = `./assets/dishes/${encId}.jpg`;
    return `<div class="${cls}" data-tier="${tier}" style="${style}">` +
      backdropHtml +
      `<img class="dish-img dish-img-png" src="${pngSrc}" data-fallback-jpg="${jpgSrc}" alt="${escapeHtml(dish.name)}" loading="lazy" ` +
      `onload="this.classList.add('loaded')" ` +
      `onerror="if(!this.dataset.triedJpg){this.dataset.triedJpg='1';this.classList.remove('dish-img-png');this.src=this.dataset.fallbackJpg;}else{this.style.display='none';}">` +
      `<div class="dish-svg-fallback">${svg}</div>` +
      `</div>`;
  }

  /* =====================================================================
     5. CUSTOMER & CRITIC INLINE SVG PORTRAITS
     ===================================================================== */
  function renderCustomerPortrait(appearance, mood = 'neutral') {
    const a = appearance || { skin: '#F2C19E', hair: '#3B2820', shirt: '#334155', accessory: '', hairStyle: 'short' };
    let mouth = '<path d="M36 60 Q45 66 54 60" fill="none" stroke="#3B1F16" stroke-width="3" stroke-linecap="round"/>';
    if (mood === 'perfect') {
      mouth = '<path d="M34 58 Q45 72 56 58 Z" fill="#991B1B" stroke="#3B1F16" stroke-width="2.5"/>';
    } else if (mood === 'sloppy') {
      mouth = '<path d="M36 65 Q45 57 54 65" fill="none" stroke="#3B1F16" stroke-width="3" stroke-linecap="round"/>';
    }
    let eyes = '<circle cx="36" cy="48" r="3.4" fill="#1F1915"/><circle cx="54" cy="48" r="3.4" fill="#1F1915"/>';
    if (mood === 'perfect') {
      eyes = '<path d="M32 49 Q36 44 40 49 M50 49 Q54 44 58 49" fill="none" stroke="#1F1915" stroke-width="3" stroke-linecap="round"/>';
    } else if (mood === 'sloppy') {
      eyes = '<path d="M33 45 L39 51 M39 45 L33 51 M51 45 L57 51 M57 45 L51 51" stroke="#1F1915" stroke-width="2.5" stroke-linecap="round"/>';
    }

    let hairBack = '';
    let hairFront = `<path d="M22 44 C22 20 68 20 68 44 C62 32 28 32 22 44 Z" fill="${a.hair}"/>`;
    if (a.hairStyle === 'long' || a.hairStyle === 'bob') {
      hairBack = `<rect x="18" y="34" width="54" height="${a.hairStyle === 'long' ? 46 : 34}" rx="18" fill="${a.hair}"/>`;
    } else if (a.hairStyle === 'bun') {
      hairBack = `<circle cx="45" cy="18" r="13" fill="${a.hair}"/>`;
    } else if (a.hairStyle === 'pony') {
      hairBack = `<circle cx="68" cy="30" r="12" fill="${a.hair}"/>`;
    } else if (a.hairStyle === 'curly') {
      hairFront = `<g fill="${a.hair}"><circle cx="28" cy="32" r="9"/><circle cx="40" cy="25" r="10"/><circle cx="52" cy="25" r="10"/><circle cx="62" cy="32" r="9"/></g>`;
    } else if (a.hairStyle === 'toque') {
      hairFront = '<path d="M25 30 C18 14 34 8 45 12 C56 8 72 14 65 30 Z" fill="#FFFFFF" stroke="#94A3B8" stroke-width="2"/><rect x="26" y="28" width="38" height="9" rx="2" fill="#FFFFFF" stroke="#94A3B8" stroke-width="2"/>';
    }

    let acc = '';
    if (a.accessory === 'glasses') {
      acc = '<rect x="27" y="42" width="16" height="12" rx="4" fill="rgba(255,255,255,0.25)" stroke="#1F1915" stroke-width="2.2"/><rect x="47" y="42" width="16" height="12" rx="4" fill="rgba(255,255,255,0.25)" stroke="#1F1915" stroke-width="2.2"/><line x1="43" y1="48" x2="47" y2="48" stroke="#1F1915" stroke-width="2.2"/>';
    } else if (a.accessory === 'shades') {
      acc = '<rect x="25" y="42" width="18" height="12" rx="4" fill="#18181B"/><rect x="47" y="42" width="18" height="12" rx="4" fill="#18181B"/><line x1="43" y1="47" x2="47" y2="47" stroke="#F5B324" stroke-width="2.5"/>';
    } else if (a.accessory === 'beanie') {
      acc = '<path d="M22 36 C24 14 66 14 68 36 Z" fill="#D97706"/><rect x="20" y="32" width="50" height="8" rx="4" fill="#B45309"/>';
    } else if (a.accessory === 'cap' || a.accessory === 'visor') {
      acc = `<path d="M22 36 C24 18 66 18 68 36 Z" fill="${a.shirt}"/><path d="M20 35 L76 35 L72 41 L20 40 Z" fill="#1F1915"/>`;
    } else if (a.accessory === 'beret') {
      acc = '<ellipse cx="47" cy="24" rx="26" ry="11" fill="#78350F" transform="rotate(-8 47 24)"/><line x1="46" y1="12" x2="48" y2="17" stroke="#451A03" stroke-width="3"/>';
    } else if (a.accessory === 'monocle') {
      acc = '<circle cx="54" cy="48" r="8" fill="rgba(255,255,255,0.22)" stroke="#EAB308" stroke-width="2.2"/><path d="M34 57 Q45 52 56 57" fill="none" stroke="#CBD5E1" stroke-width="3.5" stroke-linecap="round"/>';
    } else if (a.accessory === 'crown') {
      acc = '<path d="M26 30 L30 14 L40 23 L45 10 L50 23 L60 14 L64 30 Z" fill="#F5B324" stroke="#92400E" stroke-width="2"/>';
    } else if (a.accessory === 'pearls') {
      acc = '<circle cx="35" cy="76" r="3" fill="#FFFDF7"/><circle cx="42" cy="78" r="3" fill="#FFFDF7"/><circle cx="49" cy="78" r="3" fill="#FFFDF7"/><circle cx="56" cy="76" r="3" fill="#FFFDF7"/>';
    } else if (a.accessory === 'blush') {
      acc = '<circle cx="30" cy="55" r="4.5" fill="#FB7185" opacity="0.45"/><circle cx="60" cy="55" r="4.5" fill="#FB7185" opacity="0.45"/>';
    } else if (a.accessory === 'tie') {
      acc = '<path d="M42 74 L48 74 L50 88 L45 92 L40 88 Z" fill="#DC2626"/>';
    }

    return '<svg viewBox="0 0 90 90" aria-hidden="true">' +
      '<rect width="90" height="90" fill="transparent"/>' +
      hairBack +
      `<path d="M14 90 C16 70 74 70 76 90 Z" fill="${a.shirt}"/>` +
      `<rect x="38" y="64" width="14" height="14" rx="5" fill="${a.skin}"/>` +
      `<circle cx="45" cy="48" r="22" fill="${a.skin}" stroke="rgba(0,0,0,0.12)" stroke-width="1.5"/>` +
      hairFront +
      eyes +
      mouth +
      acc +
      '</svg>';
  }

  /* =====================================================================
     6. ECONOMY & SLOW-BURN MILESTONE HELPERS
     ===================================================================== */
  function getActiveSlot() {
    return state.activeCuisine ? state.slots[state.activeCuisine] : null;
  }

  function getDishPrice(dish, slot) {
    const qualMult = 1 + (slot.ingredientQuality - 1) * 0.09;
    return Math.round(dish.basePrice * qualMult);
  }

  function getTotalUpgrades(slot) {
    return (slot.gear.knives - 1)
      + (slot.gear.heat - 1)
      + (slot.gear.spout - 1)
      + (slot.gear.lamp - 1)
      + (slot.ingredientQuality - 1);
  }

  function getHiredHelpersCount(slot) {
    const legacy = HELPER_DEFS.filter((h) => !!slot.helpers[h.id]).length;
    const brigade = CHORES ? CHORES.getHiredStaffCount(slot) : 0;
    return legacy + brigade;
  }

  function getDishUnlockTier(dish) {
    return dish.unlockTier || dish.tier || 1;
  }

  function getVenueRequirementsStatus(slot) {
    if (slot.tier >= 5) return null;
    const nextTier = slot.tier + 1;
    const req = TIER_REQUIREMENTS[nextTier];
    const totalUpgrades = getTotalUpgrades(slot);
    const hiredHelpers = getHiredHelpersCount(slot);
    const unlockedCount = slot.unlockedDishes.length;

    const starOk = slot.starRating >= req.stars;
    const criticOk = slot.criticPassedTier >= nextTier;
    const dishesOk = unlockedCount >= req.minDishes;
    const upgradesOk = totalUpgrades >= req.minUpgrades;
    const helpersOk = hiredHelpers >= req.minHelpers;
    const cashOk = slot.cash >= req.cost;

    return {
      nextTier,
      req,
      starOk,
      criticOk,
      dishesOk,
      upgradesOk,
      helpersOk,
      cashOk,
      unlockedCount,
      totalUpgrades,
      hiredHelpers,
      ready: starOk && criticOk && dishesOk && upgradesOk && helpersOk && cashOk
    };
  }

  function canUpgradeVenue(slot) {
    const status = getVenueRequirementsStatus(slot);
    return !!(status && status.ready);
  }

  function getNextCriticForSlot(slot) {
    if (slot.tier < 5) {
      const nextTier = slot.tier + 1;
      const req = TIER_REQUIREMENTS[nextTier];
      if (slot.criticPassedTier < nextTier) {
        return {
          critic: CRITICS[req.criticIdx],
          starReq: req.stars,
          ready: slot.starRating >= req.stars,
          nextTier
        };
      }
      return { critic: CRITICS[req.criticIdx], starReq: req.stars, ready: false, passed: true, nextTier };
    }
    if (!slot.goldenSeal) {
      return {
        critic: CRITICS[4],
        starReq: 4.9,
        ready: slot.starRating >= 4.9,
        nextTier: 6
      };
    }
    return { critic: CRITICS[4], starReq: 5.0, ready: false, passed: true, nextTier: 6 };
  }

  function getTrophyTotals() {
    let highestTier = 1;
    let highestStars = 1.0;
    let bestShiftCash = 0;
    let bestStreak = 0;
    let totalDishes = 0;
    let flagships = 0;
    let totalUnlocked = 0;
    let totalSecretsFound = 0;
    let criticsPassed = 0;
    let goldenSeals = 0;

    for (const c of CUISINES) {
      const s = state.slots[c.id];
      if (s.tier > highestTier) highestTier = s.tier;
      if (s.starRating > highestStars) highestStars = s.starRating;
      if (s.stats.bestShiftCash > bestShiftCash) bestShiftCash = s.stats.bestShiftCash;
      if (s.stats.bestStreak > bestStreak) bestStreak = s.stats.bestStreak;
      totalDishes += s.stats.dishesServed;
      totalUnlocked += s.unlockedDishes.length;
      totalSecretsFound += (s.secretMenuFound || []).length;
      criticsPassed += s.stats.criticsPassed;
      if (s.tier >= 5) flagships++;
      if (s.goldenSeal) goldenSeals++;
    }
    return {
      highestTier, highestStars, bestShiftCash, bestStreak, totalDishes,
      flagships, totalUnlocked, totalSecretsFound, criticsPassed, goldenSeals
    };
  }

  function rollNextEvent(prevId) {
    const pool = SHIFT_EVENTS.filter((e) => e.id !== prevId);
    return pool[Math.floor(Math.random() * pool.length)].id;
  }

  function showToast(msg) {
    const el = document.getElementById('app-toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  function renderSoundIcon(muted) {
    if (muted) {
      return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H2v6h4l5 4V5z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';
    }
    return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg>';
  }

  function syncMuteButtons() {
    SFX.setMuted(state.muted);
    const svg = renderSoundIcon(state.muted);
    ['hub-mute-btn', 'kitchen-mute-btn', 'shift-mute-btn'].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) btn.innerHTML = svg;
    });
  }

  /* =====================================================================
     7. SCREEN NAVIGATION & 4-TAB HUB RENDERERS
     ===================================================================== */
  function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
    const target = document.getElementById(screenId);
    if (target) target.classList.add('active');
  }

  function renderTitleHub() {
    document.getElementById('app').setAttribute('data-cuisine', 'american');
    document.getElementById('hub-version-pill').textContent = APP_VERSION;
    const summaryEl = document.getElementById('hub-cuisine-summary');
    if (summaryEl) {
      summaryEl.textContent = `${CUISINES.length} Cuisines · ${DISHES.length} Dishes · ${SECRET_DISHES.length} Secrets`;
    }

    const wall = getTrophyTotals();
    document.getElementById('hub-wall-medals').textContent = `${wall.flagships} / ${CUISINES.length} Flagships`;
    document.getElementById('hub-trophy-stats').innerHTML = `
      <div class="trophy-stat"><div class="trophy-val">T${wall.highestTier}</div><div class="trophy-lbl">Max Tier</div></div>
      <div class="trophy-stat"><div class="trophy-val">★${wall.highestStars.toFixed(2)}</div><div class="trophy-lbl">Top Stars</div></div>
      <div class="trophy-stat"><div class="trophy-val">$${wall.bestShiftCash}</div><div class="trophy-lbl">Best Shift</div></div>
      <div class="trophy-stat"><div class="trophy-val">🔮${wall.totalSecretsFound}</div><div class="trophy-lbl">Secrets</div></div>
      <div class="trophy-stat"><div class="trophy-val">${wall.totalDishes}</div><div class="trophy-lbl">Dishes</div></div>
    `;

    const grid = document.getElementById('cuisine-slot-grid');
    grid.innerHTML = CUISINES.map((c) => {
      const slot = state.slots[c.id];
      const venue = c.venues[slot.tier - 1];
      const isFresh = !slot.started && slot.day === 1 && slot.stats.dishesServed === 0;
      return `
        <button class="cuisine-card" data-select-cuisine="${c.id}" style="--card-accent:${c.accent}">
          <div class="cuisine-card-top">
            <div style="min-width:0;flex:1;">
              <div class="cuisine-name">${escapeHtml(c.name)}</div>
              <div class="cuisine-venue">${escapeHtml(venue)}</div>
            </div>
            ${renderDishVisual(c.heroDish, { mode: 'finished', size: 48 })}
          </div>
          ${isFresh
            ? '<div class="fresh-pill">Start New Truck! →</div>'
            : `
              <div style="display:flex;align-items:center;justify-content:space-between;gap:4px;">
                <span class="tier-badge">T${slot.tier}${slot.goldenSeal ? ' 👑' : ''}</span>
                <span style="font-size:0.74rem;font-weight:800;color:#B45309;">★ ${slot.starRating.toFixed(2)}</span>
              </div>
              <div class="cuisine-meta-row">
                <span>Day ${slot.day}</span>
                <span style="color:#15803D;font-family:var(--font-mono);">$${slot.cash}</span>
              </div>
            `
          }
        </button>
      `;
    }).join('');
  }

  function openCuisineSlot(cuisineId) {
    SFX.unlock();
    SFX.uiClick();
    state.activeCuisine = cuisineId;
    const slot = state.slots[cuisineId];
    slot.started = true;
    saveState();
    currentTab = 'service';
    renderKitchenHub();
    showScreen('screen-kitchen');
  }

  function updateNavDots(slot, cuisineId) {
    const dishes = DISHES.filter((d) => d.cuisine === cuisineId);
    const canBuyDish = dishes.some((d) => !slot.unlockedDishes.includes(d.id) && getDishUnlockTier(d) <= slot.tier && slot.cash >= d.unlockCost);
    document.getElementById('nav-dot-menu').style.display = canBuyDish ? 'block' : 'none';

    const canBuyGear = GEAR_DEFS.some((g) => slot.gear[g.id] < MAX_UPGRADE_LEVEL && slot.cash >= g.costs[slot.gear[g.id] - 1]);
    const canBuyQual = slot.ingredientQuality < MAX_UPGRADE_LEVEL && slot.cash >= INGREDIENT_QUALITY_COSTS[slot.ingredientQuality - 1];
    const canBuyHelper = HELPER_DEFS.some((h) => !slot.helpers[h.id] && slot.tier >= h.tierReq && slot.cash >= h.cost)
      || (CHORES ? CHORES.canBuyAnyStaff(slot) : false);
    const canBuyStation = GRID ? GRID.canBuyAnyStation(slot) : false;
    const gridNeedsFix = GRID ? !GRID.evaluate(slot).valid : false;
    const showKitchenDot = canUpgradeVenue(slot) || canBuyGear || canBuyQual || canBuyHelper || canBuyStation || gridNeedsFix;
    document.getElementById('nav-dot-kitchen').style.display = showKitchenDot ? 'block' : 'none';
  }

  function renderKitchenHub(preserveScroll = false) {
    const cuisineId = state.activeCuisine;
    if (!cuisineId || !CUISINE_MAP[cuisineId]) {
      renderTitleHub();
      showScreen('screen-hub');
      return;
    }
    const cuisine = CUISINE_MAP[cuisineId];
    const slot = state.slots[cuisineId];

    document.getElementById('app').setAttribute('data-cuisine', cuisineId);
    document.getElementById('top-cuisine-name').textContent = cuisine.name;
    document.getElementById('top-tier-badge').textContent = `Tier ${slot.tier}${slot.goldenSeal ? ' · 👑 Seal' : ''}`;
    document.getElementById('top-venue-name').textContent = cuisine.venues[slot.tier - 1];
    document.getElementById('top-day-pill').textContent = `Day ${slot.day}`;
    document.getElementById('top-star-pill').textContent = `★ ${slot.starRating.toFixed(2)}`;
    document.getElementById('top-cash-pill').textContent = `$${slot.cash}`;

    document.querySelectorAll('.bottom-nav .nav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === currentTab);
    });
    updateNavDots(slot, cuisineId);

    const container = document.getElementById('kitchen-tab-content');
    const prevScroll = container.scrollTop;
    if (currentTab === 'service') {
      container.innerHTML = renderServiceTab(cuisine, slot);
    } else if (currentTab === 'menu') {
      container.innerHTML = renderMenuTab(cuisine, slot);
    } else if (currentTab === 'kitchen') {
      container.innerHTML = renderKitchenTab(cuisine, slot);
    } else {
      container.innerHTML = renderTrophiesTab(cuisine, slot);
    }
    container.scrollTop = preserveScroll ? prevScroll : 0;
  }

  function renderServiceTab(cuisine, slot) {
    const evt = EVENT_MAP[slot.todayEventId] || SHIFT_EVENTS[0];
    const criticInfo = getNextCriticForSlot(slot);
    const nextTier = slot.tier < 5 ? slot.tier + 1 : null;
    const nextVenue = nextTier ? cuisine.venues[nextTier - 1] : null;
    const reqStars = nextTier ? TIER_REQUIREMENTS[nextTier].stars : 5.0;
    const prevStars = slot.tier === 1 ? 1.0 : TIER_REQUIREMENTS[slot.tier].stars;
    const pct = nextTier
      ? Math.max(0, Math.min(100, ((slot.starRating - prevStars) / Math.max(0.1, reqStars - prevStars)) * 100))
      : Math.min(100, ((slot.starRating - 4.0) / 1.0) * 100);

    const gridEval = GRID
      ? GRID.evaluate(slot)
      : { valid: true, flowScore: 50, baseOrders: 5, bonusOrders: 1, totalOrders: 6, conflicts: [], footstepCount: 4 };
    if (MARKET) MARKET.ensureSlotMarket(slot, cuisine.id, gridEval);
    if (CHORES) CHORES.ensureSlotChores(slot);

    let criticBadgeHtml = '';
    if (criticInfo.ready) {
      criticBadgeHtml = `<span class="critic-pill ready">★ ${escapeHtml(criticInfo.critic.name)} Visiting Today!</span>`;
    } else if (nextTier && slot.criticPassedTier >= nextTier) {
      criticBadgeHtml = '<span class="critic-pill passed">✓ Critic Passed! Check Kitchen</span>';
    } else if (slot.tier === 5 && slot.goldenSeal) {
      criticBadgeHtml = '<span class="critic-pill passed">👑 Golden Order Up Legend!</span>';
    } else {
      criticBadgeHtml = `<span class="critic-pill locked">Critic at ★ ${criticInfo.starReq.toFixed(1)}</span>`;
    }

    const unlockedObjs = slot.unlockedDishes.map((id) => DISH_MAP[id]).filter(Boolean);
    const specialChips = unlockedObjs.map((d) => {
      const sel = slot.dailySpecialId === d.id;
      const eqReady = !MARKET || MARKET.isDishEquipmentReady(d, slot);
      const stocked = !MARKET || MARKET.canMakeDish(d, slot);
      const warnHtml = !eqReady
        ? '<div class="special-chip-warn">🔧 Off-grid</div>'
        : !stocked
          ? '<div class="special-chip-warn">⚠ Out</div>'
          : '';
      return `
        <button class="special-chip ${sel ? 'selected' : ''}" data-pick-special="${d.id}">
          ${renderDishVisual(d.id, { mode: 'finished', size: 54 })}
          <div class="special-chip-name">${escapeHtml(d.name)}</div>
          <div class="special-chip-tag">${sel ? '★ +35% TIP' : `$${getDishPrice(d, slot)}`}</div>
          ${warnHtml}
        </button>
      `;
    }).join('');

    const tierCap = TIER_STAR_CAPS[slot.tier] || 0.08;

    const flowToneCls = !gridEval.valid ? 'invalid'
      : gridEval.flowScore >= 80 ? 'great'
      : gridEval.flowScore >= 60 ? 'good'
      : gridEval.flowScore >= 35 ? 'ok' : 'low';

    const conflictStatusHtml = !gridEval.valid
      ? '<span class="svc-flow-badge bad">⚠ Walkway Blocked / Missing Gear</span>'
      : gridEval.conflicts.length > 0
        ? `<span class="svc-flow-badge bad">⚠ ${gridEval.conflicts.length} Red Conflict${gridEval.conflicts.length > 1 ? 's' : ''}</span>`
        : `<span class="svc-flow-badge good">✨ Clean Flow · 👣 ${gridEval.footstepCount !== null ? gridEval.footstepCount : '—'} steps</span>`;

    const orderCalc = CHORES
      ? CHORES.computeEffectiveOrderCount(gridEval, slot)
      : { baseTotal: gridEval.totalOrders, penalty: 0, effectiveTotal: gridEval.totalOrders, actualReduction: 0 };

    const choreBannersHtml = CHORES ? CHORES.renderServiceBanners(slot, gridEval) : '';

    const marketClipboardHtml = MARKET
      ? MARKET.renderMorningClipboard(cuisine, slot, gridEval, DISH_MAP)
      : '';

    const launchBtnHtml = gridEval.valid
      ? `<button class="btn btn-primary btn-block btn-service-go" id="start-shift-btn">🔔 OPEN FOR SERVICE (${orderCalc.effectiveTotal} Orders)</button>`
      : `<button class="btn btn-danger btn-block btn-service-go" id="fix-kitchen-btn">⚠️ FIX KITCHEN LAYOUT →</button>`;

    const catchUpTag = orderCalc.actualReduction > 0
      ? ` − <strong style="color:#B91C1C;">${orderCalc.actualReduction} Catch-Up</strong>`
      : '';

    return `
      ${choreBannersHtml}

      <div class="card">
        <div class="card-title-row">
          <div class="card-title">Venue Ladder · Tier ${slot.tier} / 5</div>
          ${criticBadgeHtml}
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${pct.toFixed(1)}%"></div>
        </div>
        <div style="display:flex;justify-content:space-between;margin-top:6px;font-size:0.75rem;color:var(--ink-muted);font-weight:700;">
          <span>${escapeHtml(cuisine.venues[slot.tier - 1])}</span>
          <span>${nextVenue ? `Next: ${escapeHtml(nextVenue)} (★${reqStars.toFixed(1)})` : '5-Star Flagship!'}</span>
        </div>
        <div class="muted" style="margin-top:5px;font-size:0.72rem;">
          Shift Star Cap: up to <strong>+${tierCap.toFixed(2)} ★</strong> · ${slot.tier >= 2 ? `🔮 Secret Orders active (${slot.secretMenuFound.length}/4 found)` : 'Reach Tier 2 to unlock Off-Menu Secret Orders!'}
        </div>
      </div>

      <div class="card svc-flow-card ${gridEval.valid ? '' : 'invalid'}">
        <div class="card-title-row">
          <div class="card-title">📐 Kitchen Flow · <span class="kg-flow-score ${flowToneCls}">${gridEval.valid ? `${gridEval.flowScore}%` : 'FIX NEEDED'}</span></div>
          <button type="button" class="btn btn-outline btn-xs" data-jump-kitchen="1">Edit Layout →</button>
        </div>
        <div class="svc-flow-meta">
          <div class="svc-flow-line">Today's Line: <strong>${gridEval.baseOrders} Base</strong> + <strong style="color:#B45309;">${gridEval.bonusOrders} Flow</strong>${catchUpTag} = <strong>${orderCalc.effectiveTotal} Orders</strong></div>
          ${conflictStatusHtml}
        </div>
      </div>

      ${marketClipboardHtml}

      <div class="card card-gold">
        <div class="card-title-row">
          <div class="card-title">${evt.icon} Day ${slot.day} Event: ${escapeHtml(evt.name)}</div>
        </div>
        <div style="font-size:0.83rem;color:#4B320A;line-height:1.35;font-weight:600;">${escapeHtml(evt.desc)}</div>
      </div>

      <div class="card">
        <div class="card-title-row">
          <div class="card-title">⭐ Pick Today's Daily Special</div>
          <span class="muted">+35% Tip &amp; High Demand</span>
        </div>
        <div class="special-strip">${specialChips}</div>
      </div>

      ${launchBtnHtml}
      <div class="muted" style="text-align:center;margin-top:8px;">
        Clockless service · One order at a time · Stay out of the weeds to keep Flow Bonus Orders!
      </div>
    `;
  }

  const STEP_TAG_META = {
    temp: { cls: 'step-tag tag-temp', label: 'temp' },
    drink: { cls: 'step-tag tag-drink', label: 'drink' },
    halfbuild: { cls: 'step-tag tag-spin', label: '½ & ½' },
    bake: { cls: 'step-tag tag-temp', label: 'oven' },
    slice: { cls: 'step-tag tag-spin', label: 'slice' },
    stir: { cls: 'step-tag tag-spin', label: 'al dente' },
    saywhen: { cls: 'step-tag tag-spin', label: 'say when!' },
    salsa: { cls: 'step-tag tag-temp', label: 'salsa heat' },
    fold: { cls: 'step-tag tag-spin', label: 'fold' },
    slice_precision: { cls: 'step-tag tag-spin', label: 'knife cut' },
    ramen_balance: { cls: 'step-tag tag-drink', label: 'ramen' },
    scoop_tower: { cls: 'step-tag tag-spin', label: 'scoop order' },
    swirl_cap: { cls: 'step-tag tag-drink', label: 'swirl cap' }
  };

  function renderStepTags(steps) {
    return steps.map((s) => {
      const m = STEP_TAG_META[s.type] || { cls: 'step-tag', label: s.type };
      return `<span class="${m.cls}">${escapeHtml(m.label)}</span>`;
    }).join('');
  }

  function renderMenuTab(cuisine, slot) {
    const groups = [
      { key: 'main', label: 'Mains (5 Signature Courses)' },
      { key: 'side', label: 'Sides (Combos & Big Checks)' },
      { key: 'drink', label: 'Custom Drinks (Ice & Flavors)' }
    ];

    const baseHtml = groups.map((g) => {
      const items = DISHES.filter((d) => d.cuisine === cuisine.id && d.type === g.key);
      const rows = items.map((d) => {
        const unlocked = slot.unlockedDishes.includes(d.id);
        const reqTier = getDishUnlockTier(d);
        const tierOk = slot.tier >= reqTier;
        const canAfford = slot.cash >= d.unlockCost;
        const price = getDishPrice(d, slot);
        const isSpec = slot.dailySpecialId === d.id;
        const mktInfo = MARKET
          ? MARKET.renderMenuDishBadges(d, slot, cuisine.id)
          : { paused: false, outOfStock: false, costPill: '', badgeHtml: '' };

        let actionHtml = '';
        if (unlocked) {
          actionHtml = mktInfo.paused
            ? '<span class="critic-pill locked">⏸ Paused</span>'
            : mktInfo.outOfStock
              ? '<span class="critic-pill locked">86\'d</span>'
              : '<span class="critic-pill passed">✓ On Menu</span>';
        } else if (!tierOk) {
          actionHtml = `<span class="critic-pill locked">Tier ${reqTier}</span>`;
        } else {
          actionHtml = `<button class="btn btn-gold btn-sm" data-unlock-dish="${d.id}" ${canAfford ? '' : 'disabled'}>Unlock $${d.unlockCost}</button>`;
        }

        const tierLabel = d.tier === 5 ? 'T4★ Signature' : `T${d.tier}`;

        return `
          <div class="menu-row ${unlocked ? '' : 'locked'} ${mktInfo.paused ? 'equip-paused' : ''}">
            ${renderDishVisual(d.id, { mode: 'finished', size: 62 })}
            <div class="menu-info">
              <div class="menu-name">
                <span>${escapeHtml(d.name)}</span>
                ${isSpec ? '<span class="mod-badge extra">★ Special</span>' : ''}
              </div>
              <div class="menu-meta">
                <span>${tierLabel}</span>
                <span>Base <strong>$${price}</strong></span>
                <span>${d.steps.length} step${d.steps.length > 1 ? 's' : ''}</span>
                ${mktInfo.costPill}
              </div>
              <div class="step-dots">${renderStepTags(d.steps)}</div>
              ${mktInfo.badgeHtml}
            </div>
            <div>${actionHtml}</div>
          </div>
        `;
      }).join('');

      return `<div class="section-heading"><span>${g.label}</span><span>${items.filter((i) => slot.unlockedDishes.includes(i.id)).length}/${items.length}</span></div>${rows}`;
    }).join('');

    // Secret Menu Ledger (X/4)
    const secrets = cuisine.secretDishes || [];
    const foundSet = new Set(slot.secretMenuFound || []);
    const secretRows = secrets.map((sd) => {
      const discovered = foundSet.has(sd.id);
      if (discovered) {
        const price = getDishPrice(sd, slot);
        return `
          <div class="menu-row secret-found">
            ${renderDishVisual(sd.id, { mode: 'finished', size: 62 })}
            <div class="menu-info">
              <div class="menu-name">
                <span>${escapeHtml(sd.name)}</span>
                <span class="mod-badge secret">★ SECRET</span>
              </div>
              <div class="menu-meta">
                <span>Off-Menu</span>
                <span>Base <strong>$${price}</strong></span>
                <span>+50% Tip Bonus</span>
              </div>
              <div class="step-dots">${renderStepTags(sd.steps)}</div>
            </div>
            <div><span class="critic-pill secret">✓ Found</span></div>
          </div>
        `;
      }
      return `
        <div class="menu-row secret-locked">
          <div class="dish-visual secret-mystery" style="width:62px;height:62px;">???</div>
          <div class="menu-info">
            <div class="menu-name">
              <span style="color:#5B21B6;">??? Secret Request</span>
            </div>
            <div class="menu-meta" style="color:#6B21A8;line-height:1.3;">
              <span>${escapeHtml(sd.hint)}</span>
            </div>
          </div>
          <div><span class="critic-pill locked">Tier 2+</span></div>
        </div>
      `;
    }).join('');

    return `
      ${baseHtml}
      <div class="section-heading secret-heading">
        <span>🔮 Secret Menu (${foundSet.size}/${secrets.length})</span>
        <span>+50% Hooked 'Em Up Tip</span>
      </div>
      ${secretRows}
    `;
  }

  function renderKitchenTab(cuisine, slot) {
    // 1. Venue Tier Upgrade Card with Checkmark Progress Pills
    let venueCardHtml = '';
    const vStatus = getVenueRequirementsStatus(slot);
    if (vStatus) {
      const { nextTier, req } = vStatus;
      const nextName = cuisine.venues[nextTier - 1];
      const criticName = CRITICS[req.criticIdx].name;

      const pills = [
        {
          met: vStatus.starOk,
          label: vStatus.starOk
            ? `✓ ★ ${req.stars.toFixed(1)}`
            : `★ ${slot.starRating.toFixed(2)} / ${req.stars.toFixed(1)}`
        },
        {
          met: vStatus.criticOk,
          label: vStatus.criticOk
            ? '✓ Critic Passed'
            : `Critic: ${criticName.split(' ')[0]}`
        },
        {
          met: vStatus.dishesOk,
          label: vStatus.dishesOk
            ? `✓ Menu ${vStatus.unlockedCount}/${req.minDishes}`
            : `Menu ${vStatus.unlockedCount}/${req.minDishes} (${req.minDishes - vStatus.unlockedCount} left)`
        },
        {
          met: vStatus.upgradesOk,
          label: vStatus.upgradesOk
            ? `✓ Upgrades ${vStatus.totalUpgrades}/${req.minUpgrades}`
            : `Upgrades ${vStatus.totalUpgrades}/${req.minUpgrades} (${req.minUpgrades - vStatus.totalUpgrades} left)`
        }
      ];
      if (req.minHelpers > 0) {
        pills.push({
          met: vStatus.helpersOk,
          label: vStatus.helpersOk
            ? `✓ Helpers ${vStatus.hiredHelpers}/${req.minHelpers}`
            : `Helpers ${vStatus.hiredHelpers}/${req.minHelpers} (${req.minHelpers - vStatus.hiredHelpers} left)`
        });
      }
      pills.push({
        met: vStatus.cashOk,
        label: vStatus.cashOk
          ? `✓ Lease $${req.cost}`
          : `Lease $${slot.cash}/$${req.cost}`
      });

      venueCardHtml = `
        <div class="card card-gold">
          <div class="card-title-row">
            <div class="card-title">🚀 Venue Lease: Tier ${slot.tier} → ${nextTier}</div>
            <span class="tier-badge">${escapeHtml(nextName)}</span>
          </div>
          <div class="req-pills-grid">
            ${pills.map((p) => `<span class="req-pill ${p.met ? 'met' : 'unmet'}">${escapeHtml(p.label)}</span>`).join('')}
          </div>
          <button class="btn btn-green btn-block" id="upgrade-venue-btn" ${vStatus.ready ? '' : 'disabled'}>
            Sign Lease: ${escapeHtml(nextName)} ($${req.cost})
          </button>
        </div>
      `;
    } else {
      venueCardHtml = `
        <div class="card card-gold">
          <div class="card-title">👑 5-Star Flagship Achieved: ${escapeHtml(cuisine.venues[4])}</div>
          <div class="muted" style="margin-top:4px;color:#5C3D0C;">
            ${slot.goldenSeal
              ? 'You hold the Golden Order Up Seal! Every critic bows before your spatula.'
              : 'Reach ★ 4.90 to summon Antonius "The Palate" Vance for the Golden Order Up Seal!'}
          </div>
        </div>
      `;
    }

    // 2. Gear Upgrades (Lv 1-10)
    const pipIndices = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const gearRows = GEAR_DEFS.map((g) => {
      const lv = slot.gear[g.id];
      const maxed = lv >= MAX_UPGRADE_LEVEL;
      const cost = maxed ? 0 : g.costs[lv - 1];
      const pips = pipIndices.map((i) => `<span class="pip ${i <= lv ? 'filled' : ''}"></span>`).join('');
      const isIceCreamLamp = g.id === 'lamp' && cuisine.id === 'icecream';
      const gIcon = isIceCreamLamp ? '❄️' : g.icon;
      const gName = isIceCreamLamp ? 'Deep Freezer' : g.name;
      const gDesc = isIceCreamLamp
        ? 'Slows Ice Cream melt clock & customer patience decay (Lv 1-10).'
        : g.desc;
      return `
        <div class="upgrade-row">
          <div class="upgrade-info">
            <div class="upgrade-name">${gIcon} ${gName} <span class="muted">Lv ${lv}/${MAX_UPGRADE_LEVEL}</span></div>
            <div class="upgrade-desc">${gDesc}</div>
            <div class="level-pips">${pips}</div>
          </div>
          <div>
            ${maxed
              ? '<span class="critic-pill passed">MAX</span>'
              : `<button class="btn btn-primary btn-sm" data-buy-gear="${g.id}" ${slot.cash >= cost ? '' : 'disabled'}>$${cost}</button>`
            }
          </div>
        </div>
      `;
    }).join('');

    // 3. Ingredient Quality (Lv 1-10)
    const qLv = slot.ingredientQuality;
    const qMax = qLv >= MAX_UPGRADE_LEVEL;
    const qCost = qMax ? 0 : INGREDIENT_QUALITY_COSTS[qLv - 1];
    const qPips = pipIndices.map((i) => `<span class="pip ${i <= qLv ? 'filled' : ''}"></span>`).join('');

    // 4. Passive Helpers (Tier 3+)
    const helperRows = HELPER_DEFS.map((h) => {
      const hired = !!slot.helpers[h.id];
      const tierOk = slot.tier >= h.tierReq;
      let btn = '';
      if (hired) {
        btn = '<span class="critic-pill passed">✓ Hired</span>';
      } else if (!tierOk) {
        btn = `<span class="critic-pill locked">Tier ${h.tierReq}+</span>`;
      } else {
        btn = `<button class="btn btn-gold btn-sm" data-buy-helper="${h.id}" ${slot.cash >= h.cost ? '' : 'disabled'}>Hire $${h.cost}</button>`;
      }
      return `
        <div class="upgrade-row">
          <div class="upgrade-info">
            <div class="upgrade-name">${h.icon} ${h.name}</div>
            <div class="upgrade-desc">${h.desc}</div>
          </div>
          <div>${btn}</div>
        </div>
      `;
    }).join('');

    const blueprintHtml = GRID ? GRID.renderKitchenBlueprint(cuisine, slot) : '';
    const staffBrigadeHtml = CHORES ? CHORES.renderStaffRoster(slot) : '';

    return `
      ${blueprintHtml}
      ${venueCardHtml}
      ${staffBrigadeHtml}
      <div class="card">
        <div class="card-title-row">
          <div class="card-title">🛠️ Kitchen Gear</div>
          <span class="muted">${getTotalUpgrades(slot)} Total Upgrades</span>
        </div>
        ${gearRows}
      </div>

      <div class="card">
        <div class="card-title-row">
          <div class="card-title">🥩 Ingredient Quality</div>
          <span class="muted">+${(qLv - 1) * 9}% Menu Value</span>
        </div>
        <div class="upgrade-row">
          <div class="upgrade-info">
            <div class="upgrade-name">Prime Pantry <span class="muted">Lv ${qLv}/${MAX_UPGRADE_LEVEL}</span></div>
            <div class="upgrade-desc">Boosts base prices &amp; tips on all dishes by +9% per level.</div>
            <div class="level-pips">${qPips}</div>
          </div>
          <div>
            ${qMax
              ? '<span class="critic-pill passed">MAX</span>'
              : `<button class="btn btn-primary btn-sm" id="buy-quality-btn" ${slot.cash >= qCost ? '' : 'disabled'}>$${qCost}</button>`
            }
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-title-row">
          <div class="card-title">🤝 Line Boosters (One-Time)</div>
          <span class="muted">Unlock at Tier 3+</span>
        </div>
        ${helperRows}
      </div>
    `;
  }

  function renderTrophiesTab(cuisine, slot) {
    const wall = getTrophyTotals();
    const badges = [
      { title: 'First Bell', sub: 'Serve 10 dishes', earned: wall.totalDishes >= 10 },
      { title: 'Hot Streak', sub: 'Reach a 10+ Flow Streak', earned: wall.bestStreak >= 10 },
      { title: 'Secret Foodie', sub: 'Discover 4 Secret Requests', earned: wall.totalSecretsFound >= 4 },
      { title: 'Critic Charmer', sub: 'Pass 3 Food Critics', earned: wall.criticsPassed >= 3 },
      { title: 'Big Night', sub: 'Earn $350+ in one shift', earned: wall.bestShiftCash >= 350 },
      { title: 'Menu Maven', sub: 'Unlock 20+ dishes', earned: wall.totalUnlocked >= 20 },
      { title: 'Flagship Chef', sub: 'Reach Tier 5 anywhere', earned: wall.highestTier >= 5 },
      { title: 'Golden Seal', sub: 'Pass Sovereign Critic', earned: wall.goldenSeals >= 1 }
    ];

    const cuisineRows = CUISINES.map((c) => {
      const s = state.slots[c.id];
      return `
        <div class="wall-row">
          <div>
            <strong>${c.emoji} ${escapeHtml(c.name)}</strong>
            <span class="muted"> · ${escapeHtml(c.venues[s.tier - 1])}</span>
          </div>
          <div style="font-family:var(--font-mono);font-size:0.74rem;font-weight:800;">
            T${s.tier} · ★${s.starRating.toFixed(2)} · 🔮${(s.secretMenuFound || []).length}/4
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="card">
        <div class="card-title-row">
          <div class="card-title">${cuisine.emoji} ${escapeHtml(cuisine.name)} Career</div>
          <span class="version-pill" style="background:var(--chalk);color:#FFE599;">${APP_VERSION}</span>
        </div>
        <div class="receipt-line"><span>Days Operated</span><strong>${slot.day}</strong></div>
        <div class="receipt-line"><span>Dishes Served</span><strong>${slot.stats.dishesServed}</strong></div>
        <div class="receipt-line"><span>Perfect / Good / Sloppy</span><strong>${slot.stats.perfects} / ${slot.stats.goods} / ${slot.stats.sloppies}</strong></div>
        <div class="receipt-line"><span>Best Shift Cash</span><strong>$${slot.stats.bestShiftCash}</strong></div>
        <div class="receipt-line"><span>Best Flow Streak</span><strong>🔥 ${slot.stats.bestStreak}</strong></div>
        <div class="receipt-line"><span>Menu Unlocked</span><strong>${slot.unlockedDishes.length} / ${(cuisine.dishes || []).length}</strong></div>
        <div class="receipt-line"><span>Secret Menu Found</span><strong>🔮 ${(slot.secretMenuFound || []).length} / ${(cuisine.secretDishes || []).length}</strong></div>
      </div>

      <div class="card">
        <div class="card-title-row">
          <div class="card-title">🏆 Culinary Trophy Wall (${CUISINES.length} Cuisines)</div>
          <span class="muted">${wall.totalDishes} Dishes</span>
        </div>
        ${cuisineRows}
        <div class="badge-grid">
          ${badges.map((b) => `
            <div class="trophy-chip ${b.earned ? 'earned' : ''}">
              <div class="trophy-chip-title">${b.earned ? '🏅' : '🔒'} ${b.title}</div>
              <div class="trophy-chip-sub">${b.sub}</div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="card">
        <div class="card-title-row">
          <div class="card-title">⚙️ Settings &amp; Slots</div>
          <span class="muted">Order Up ${APP_VERSION}</span>
        </div>
        <div style="display:flex;flex-direction:column;gap:9px;">
          <button class="btn btn-outline btn-block" id="trophies-mute-btn">
            ${state.muted ? '🔇 Sound Effects: MUTED (Tap to Unmute)' : '🔊 Sound Effects: ON (Tap to Mute)'}
          </button>
          <button class="btn btn-gold btn-block" id="switch-cuisine-btn">
            🚚 Switch Cuisine (Title Hub)
          </button>
          <button class="btn btn-danger btn-block" id="reset-cuisine-btn">
            Reset ${escapeHtml(cuisine.name)} Slot
          </button>
        </div>
      </div>
    `;
  }

  /* =====================================================================
     8. ACTIVE 2-MINUTE SHIFT ENGINE & ALL 7 QTE MODES
     ===================================================================== */
  let shift = null;

  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function pickArchetypeForEvent(evt) {
    if (evt.favArchetypes && Math.random() < 0.42) {
      const fav = ARCHETYPES.filter((a) => evt.favArchetypes.includes(a.id));
      if (fav.length) return pickRandom(fav);
    }
    return pickRandom(ARCHETYPES);
  }

  function getEligibleSecrets(cuisine, slot) {
    if (slot.tier < 2) return [];
    const list = cuisine.secretDishes || [];
    return list.filter((sd) => {
      const prereqs = Array.isArray(sd.prereqs) ? sd.prereqs : [];
      return prereqs.every((pid) => slot.unlockedDishes.includes(pid));
    });
  }

  function buildOrderForCustomer(cuisine, slot, evt, isCritic, criticObj) {
    const isServable = (d, used) => !MARKET || (MARKET.isDishEquipmentReady(d, slot) && MARKET.canMakeDish(d, slot, used));
    const reserveUsed = (used, d) => {
      if (!MARKET || !d) return;
      const cost = MARKET.getDishCrateCost(d);
      for (const [b, n] of Object.entries(cost)) {
        used[b] = (used[b] || 0) + n;
      }
    };

    const unlocked = slot.unlockedDishes.map((id) => DISH_MAP[id]).filter(Boolean);
    const mains = unlocked.filter((d) => d.type === 'main' && isServable(d));
    const sides = unlocked.filter((d) => d.type === 'side' && isServable(d));
    const drinks = unlocked.filter((d) => d.type === 'drink' && isServable(d));

    // All unlocked, equipment-valid menu dishes ran completely dry mid-shift
    if (mains.length === 0 && sides.length === 0 && drinks.length === 0) {
      return null;
    }

    const forecast = MARKET ? MARKET.getForecast(slot) : null;

    const pickWeightedDish = (list) => {
      if (list.length === 1) return list[0];
      const bag = [];
      for (const d of list) {
        let w = 2 + d.tier;
        if (d.id === slot.dailySpecialId) w += 4;
        if (forecast && forecast.highTierBias && d.type === 'main' && d.tier >= 3) w += 3;
        if (forecast && forecast.coldSideBias > 0 && MARKET && MARKET.isColdSide(d)) w += 3;
        for (let i = 0; i < w; i++) bag.push(d);
      }
      return pickRandom(bag);
    };

    const tier = slot.tier;
    const baseModChance = [0, 0.14, 0.30, 0.48, 0.65, 0.80][tier] || 0.2;
    const cust = isCritic ? null : pickArchetypeForEvent(evt);
    const modChance = isCritic ? 0.85 : Math.max(0.08, Math.min(0.92, baseModChance + (cust ? cust.modBias : 0)));

    function makeOrderItem(dish, allowMod, isSecretOrder) {
      let mod = null;
      const hasBuild = dish.steps.some((s) => s.type === 'build' || s.type === 'halfbuild');
      if (allowMod && hasBuild && dish.allowedMods && dish.allowedMods.length > 0 && Math.random() < modChance) {
        mod = pickRandom(dish.allowedMods);
      }

      // Generate Doneness / Temp target if dish uses 'temp' QTE
      let tempTargetIdx = null;
      if (dish.steps.some((s) => s.type === 'temp')) {
        tempTargetIdx = tier === 1
          ? pickRandom([1, 2, 3])
          : pickRandom([0, 1, 2, 3, 4]);
      }

      // Generate Custom Drink order if dish uses 'drink' QTE
      let drinkOrder = null;
      if (dish.steps.some((s) => s.type === 'drink')) {
        const cfg = dish.drinkConfig || { mode: 'iced', flavors: cuisine.drinkFlavors || [{ name: 'House Soda', color: '#4A1F12', foam: '#EBD3B5' }] };
        const flavor = pickRandom(cfg.flavors);
        let iceLevel = null;
        if (cfg.mode === 'iced') {
          iceLevel = pickRandom(ICE_OPTIONS);
        } else if (cfg.mode === 'whip') {
          iceLevel = pickRandom(WHIP_OPTIONS);
        }
        drinkOrder = {
          mode: cfg.mode || 'iced',
          iceLevel,
          flavor
        };
      }

      // Pizza Half-and-Half order target
      let halfOrder = null;
      if (dish.steps.some((s) => s.type === 'halfbuild')) {
        const baseWhole = ['Dough', 'Marinara', 'Mozzarella'].filter((ing) =>
          dish.baseIngredients.some((b) => normalizeIng(b) === normalizeIng(ing))
        );
        if (baseWhole.length === 0) baseWhole.push('Dough', 'Mozzarella');
        const pool = Array.isArray(dish.halfPool) && dish.halfPool.length >= 2
          ? dish.halfPool.slice()
          : ['Pepperoni', 'Mushrooms', 'Sausage', 'Bacon', 'Basil'];
        const bannedNorm = (mod && mod.kind === 'NO') ? normalizeIng(mod.item) : '';
        const usable = pool.filter((p) => normalizeIng(p) !== bannedNorm);
        const left = pickRandom(usable.length > 0 ? usable : pool);
        const rightChoices = (usable.length > 1 ? usable : pool).filter((p) => normalizeIng(p) !== normalizeIng(left));
        const right = pickRandom(rightChoices.length > 0 ? rightChoices : ['Mushrooms']);
        halfOrder = { whole: baseWhole, left, right };
      }

      // Pizza Brick-Oven Bake Crispness target
      let bakeTargetIdx = null;
      if (dish.steps.some((s) => s.type === 'bake')) {
        bakeTargetIdx = pickRandom([0, 1, 2]);
      }

      // Pizza Slice Count target (4, 6, or 8 slices -> 2, 3, or 4 cuts)
      let sliceCount = null;
      if (dish.steps.some((s) => s.type === 'slice')) {
        sliceCount = tier <= 2 ? pickRandom([4, 6]) : pickRandom([4, 6, 8]);
      }

      // Mexican Salsa Spice Level target
      let salsaIdx = null;
      if (dish.steps.some((s) => s.type === 'salsa')) {
        salsaIdx = tier === 1 ? pickRandom([0, 1, 2]) : pickRandom([0, 1, 2, 3]);
      }

      // Japanese Ramen Noodle Firmness target
      let ramenFirmness = null;
      if (dish.steps.some((s) => s.type === 'ramen_balance')) {
        ramenFirmness = pickRandom(NOODLE_FIRMNESS);
      }

      // Ice Cream Strict Bottom-to-Top Scoop Order
      let scoopOrder = null;
      if (dish.steps.some((s) => s.type === 'scoop_tower')) {
        const pool = Array.isArray(dish.scoopPool) && dish.scoopPool.length >= 2
          ? dish.scoopPool.slice()
          : ['Vanilla Scoop', 'Choc Scoop', 'Berry Scoop'];
        const count = Math.min(pool.length, (dish.scoopCount || (tier >= 3 ? 3 : 2)));
        const shuffled = pool.slice().sort(() => Math.random() - 0.5);
        scoopOrder = shuffled.slice(0, count);
      }

      return {
        dish,
        mod,
        tempTargetIdx,
        drinkOrder,
        halfOrder,
        bakeTargetIdx,
        sliceCount,
        salsaIdx,
        ramenFirmness,
        scoopOrder,
        isSpecial: dish.id === slot.dailySpecialId,
        isSecret: !!isSecretOrder,
        quality: 'perfect',
        flaw: null,
        flawKey: null,
        done: false
      };
    }

    // Off-Menu Secret Request roll (~14% base, +4% bonus for American Diner Hacks)
    let isSecretTicket = false;
    let secretDish = null;
    if (!isCritic && tier >= 2) {
      const eligible = getEligibleSecrets(cuisine, slot).filter((sd) => isServable(sd));
      const secretRollChance = 0.14 + (cuisine.secretBonusChance || 0);
      if (eligible.length > 0 && Math.random() < secretRollChance) {
        // Gently favor undiscovered secrets so players can complete their ledger
        const unfound = eligible.filter((s) => !(slot.secretMenuFound || []).includes(s.id));
        secretDish = (unfound.length > 0 && Math.random() < 0.72) ? pickRandom(unfound) : pickRandom(eligible);
        isSecretTicket = true;
      }
    }

    const items = [];
    const used = {};
    const fSideBias = forecast ? (forecast.sideBias || 0) : 0;
    const fDrinkBias = forecast ? (forecast.drinkBias || 0) : 0;

    if (isSecretTicket && secretDish) {
      items.push(makeOrderItem(secretDish, true, true));
      reserveUsed(used, secretDish);
      // Occasionally pair a stocked drink with secret order in higher tiers
      const availDrinks = drinks.filter((d) => isServable(d, used));
      if (tier >= 3 && availDrinks.length > 0 && !secretDish.steps.some((s) => s.type === 'drink') && Math.random() < Math.min(0.85, 0.35 + fDrinkBias)) {
        const dr = pickWeightedDish(availDrinks);
        items.push(makeOrderItem(dr, false, false));
        reserveUsed(used, dr);
      }
    } else if (mains.length > 0) {
      const mainDish = isCritic
        ? mains.slice().sort((a, b) => b.tier - a.tier)[0]
        : pickWeightedDish(mains);
      items.push(makeOrderItem(mainDish, true, false));
      reserveUsed(used, mainDish);

      const comboBoost = evt.comboBonus || 0;
      const availSides = sides.filter((s) => isServable(s, used));
      const availDrinks = drinks.filter((dr) => isServable(dr, used));
      if (tier >= 2 || isCritic) {
        const sideChance = Math.min(0.92, Math.max(0.08, (isCritic ? 0.85 : (tier === 2 ? 0.38 : tier === 3 ? 0.62 : 0.78)) + comboBoost + fSideBias));
        const drinkChance = Math.min(0.92, Math.max(0.08, (isCritic ? 0.85 : (tier === 2 ? 0.38 : tier === 3 ? 0.62 : 0.78)) + comboBoost + fDrinkBias));
        if (availSides.length > 0 && Math.random() < sideChance) {
          const sd = pickWeightedDish(availSides);
          items.push(makeOrderItem(sd, tier >= 3, false));
          reserveUsed(used, sd);
        }
        const availDrinksAfter = availDrinks.filter((dr) => isServable(dr, used));
        if (availDrinksAfter.length > 0 && Math.random() < drinkChance) {
          const dr = pickWeightedDish(availDrinksAfter);
          items.push(makeOrderItem(dr, false, false));
          reserveUsed(used, dr);
        }
      } else if (tier === 1) {
        if (availDrinks.length > 0 && Math.random() < Math.min(0.85, Math.max(0.10, 0.38 + comboBoost + fDrinkBias))) {
          const dr = pickWeightedDish(availDrinks);
          items.push(makeOrderItem(dr, false, false));
          reserveUsed(used, dr);
        } else if (availSides.length > 0 && Math.random() < Math.min(0.85, Math.max(0.10, 0.32 + comboBoost + fSideBias))) {
          const sd = pickWeightedDish(availSides);
          items.push(makeOrderItem(sd, false, false));
          reserveUsed(used, sd);
        }
      }
    } else if (sides.length > 0) {
      // Graceful mid-shift 86 fallback: mains out of stock, serve remaining stocked sides & drinks
      const sd = pickWeightedDish(sides);
      items.push(makeOrderItem(sd, tier >= 3, false));
      reserveUsed(used, sd);
      const availDrinks = drinks.filter((dr) => isServable(dr, used));
      if (availDrinks.length > 0 && Math.random() < Math.min(0.85, 0.45 + fDrinkBias)) {
        const dr = pickWeightedDish(availDrinks);
        items.push(makeOrderItem(dr, false, false));
        reserveUsed(used, dr);
      }
    } else {
      // Only stocked drinks left on menu
      const dr = pickWeightedDish(drinks);
      items.push(makeOrderItem(dr, false, false));
      reserveUsed(used, dr);
    }

    const totalSteps = items.reduce((acc, it) => acc + it.dish.steps.length, 0);
    const baseSec = 17 + totalSteps * 5.4 + (tier === 1 ? 6 : tier === 2 ? 3 : 0) + (isSecretTicket ? 4 : 0);
    const lampMult = 1 + (slot.gear.lamp - 1) * 0.08;
    const busserMult = slot.helpers.busser ? 1.15 : 1.0;
    const archMult = isCritic ? 1.08 : (cust ? cust.patienceMult : 1.0);
    const maxPatience = baseSec * lampMult * busserMult * (evt.patienceMult || 1.0) * archMult;

    let quip = isCritic ? criticObj.greeting : pickRandom(cust.greetings);
    if (isSecretTicket && secretDish && secretDish.customerQuip) {
      quip = secretDish.customerQuip;
    } else if (!isCritic && Array.isArray(cuisine.customQuips) && cuisine.customQuips.length > 0 && Math.random() < 0.28) {
      quip = pickRandom(cuisine.customQuips);
    }

    // Ice Cream Live Melt Clock duration (slowed by Deep Freezer / lamp gear Lv 1-10)
    const meltDurationSec = (23 + totalSteps * 2.4) * (1 + (slot.gear.lamp - 1) * 0.09);

    return {
      isCritic,
      isSecret: isSecretTicket,
      secretDish,
      critic: criticObj,
      archetype: cust,
      name: isCritic ? criticObj.name : cust.name,
      quip,
      appearance: isCritic ? criticObj.appearance : cust.appearance,
      items,
      itemIdx: 0,
      stepIdx: 0,
      phase: 'cook',
      maxPatience,
      patience: maxPatience,
      melt: 0,
      meltActive: false,
      meltedSloppy: false,
      meltDurationSec,
      lastMeltTickSound: 0,
      inTheWeedsTriggered: false,
      mistakes: 0,
      flaws: [],
      flawKeys: []
    };
  }

  function formatServiceClock(currentNum, totalTickets) {
    // Advances smoothly from 11:00 AM (660m) to 9:00 PM (1260m) across shift tickets
    const total = Math.max(1, Number(totalTickets) || 1);
    const cur = Math.max(1, Math.min(total, Number(currentNum) || 1));
    const progress = total <= 1 ? 1 : (cur - 1) / (total - 1);
    const rawMins = 660 + Math.round((progress * 600) / 5) * 5;
    const clamped = Math.min(1260, Math.max(660, rawMins));
    const h24 = Math.floor(clamped / 60);
    const mins = clamped % 60;
    const suffix = h24 >= 12 ? 'PM' : 'AM';
    const h12 = h24 > 12 ? h24 - 12 : (h24 === 0 ? 12 : h24);
    return `${h12}:${String(mins).padStart(2, '0')} ${suffix}`;
  }

  function armStepGuard(ms = 320) {
    if (shift) shift.stepGuardUntil = performance.now() + ms;
  }

  function isStepGuarded() {
    return !!(shift && performance.now() < (shift.stepGuardUntil || 0));
  }

  function syncStageBackdrop(tier, isSloppy = false) {
    const t = Math.min(5, Math.max(1, Number(tier) || 1));
    const stage = document.getElementById('shift-cook-stage');
    if (stage) {
      stage.setAttribute('data-tier', String(t));
      stage.classList.toggle('sloppy-stage', !!isSloppy);
    }
    const bgEl = document.getElementById('stage-tier-backdrop');
    if (bgEl && bgEl.getAttribute('data-rendered-tier') !== String(t)) {
      bgEl.setAttribute('data-tier', String(t));
      bgEl.setAttribute('data-rendered-tier', String(t));
      bgEl.innerHTML = `<img class="tier-backdrop-img" src="./assets/backdrops/tier_${t}.jpg" alt="" loading="lazy" onload="this.classList.add('loaded')" onerror="this.style.display='none';">`;
    }
  }

  function getStreakBonusPct() {
    if (!shift || shift.streak <= 0) return 0;
    const isJapanese = shift.cuisine && shift.cuisine.id === 'japanese';
    const omakaseBonus = (isJapanese && shift.streak >= 5) ? 15 : 0;
    const cap = isJapanese ? 115 : 100;
    const expBonus = shift.slot.helpers.expediter ? 15 : 0;
    return Math.min(cap, shift.streak * 10 + expBonus + omakaseBonus);
  }

  function startShift() {
    SFX.unlock();
    const slot = getActiveSlot();
    const cuisine = CUISINE_MAP[state.activeCuisine];
    const gridEval = GRID
      ? GRID.evaluate(slot)
      : { valid: true, flowScore: 50, baseOrders: 5, bonusOrders: 1, totalOrders: 6 };

    if (!gridEval.valid) {
      SFX.gridConflict();
      currentTab = 'kitchen';
      renderKitchenHub();
      showToast('⚠️ Fix your Kitchen Layout before opening!');
      return;
    }

    if (MARKET) {
      MARKET.ensureSlotMarket(slot, cuisine.id, gridEval);
      if (!MARKET.canServeAnyDish(slot, DISH_MAP)) {
        SFX.gridConflict();
        const mktCard = document.getElementById('morning-market-card');
        if (mktCard) {
          mktCard.classList.remove('market-pulse');
          void mktCard.offsetWidth;
          mktCard.classList.add('market-pulse');
          mktCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        showToast('📋 Stock up on crates before flipping the Open sign!');
        return;
      }
    }

    SFX.bell();
    const evt = EVENT_MAP[slot.todayEventId] || SHIFT_EVENTS[0];
    const criticInfo = getNextCriticForSlot(slot);
    if (CHORES) CHORES.ensureSlotChores(slot);

    const orderCalc = CHORES
      ? CHORES.computeEffectiveOrderCount(gridEval, slot)
      : { baseTotal: gridEval.totalOrders, penalty: 0, effectiveTotal: gridEval.totalOrders, actualReduction: 0 };
    const effectiveTotal = orderCalc.effectiveTotal;
    const effectiveBase = Math.min(gridEval.baseOrders, effectiveTotal);
    const effectiveBonus = Math.max(0, effectiveTotal - effectiveBase);

    const shiftSpotlessOpen = !!slot.spotlessOpen;
    const shiftDirtyBathroom = !!slot.dirtyBathroom;
    // Consume morning chore flags once shift starts
    slot.pendingChorePenalty = 0;
    slot.spotlessOpen = false;
    slot.dirtyBathroom = false;
    saveState();

    shift = {
      cuisine,
      slot,
      evt,
      gridEval,
      forecast: MARKET ? MARKET.getForecast(slot) : null,
      soldOutEarly: false,
      flowScore: gridEval.flowScore,
      baseOrders: effectiveBase,
      initialBonusOrders: effectiveBonus,
      bonusOrdersRemaining: effectiveBonus,
      bonusOrdersLost: 0,
      choreOrderReduction: orderCalc.actualReduction,
      spotlessOpen: shiftSpotlessOpen,
      spotlessUsed: false,
      dirtyBathroom: shiftDirtyBathroom,
      bathroomRoastApplied: false,
      tableRunHandle: null,
      totalTickets: effectiveTotal,
      currentTicketNum: 0,
      lastTicketMode: false,
      paused: false,
      reacting: false,
      stepGuardUntil: 0,
      rafId: null,
      lastTs: 0,
      streak: 0,
      bestStreak: 0,
      ticketsServed: 0,
      dishesServed: 0,
      servedDishIds: [],
      perfects: 0,
      goods: 0,
      sloppies: 0,
      baseCash: 0,
      tipCash: 0,
      specialBonusCash: 0,
      secretBonusCash: 0,
      newSecretsDiscovered: [],
      criticScheduled: criticInfo.ready,
      criticInfo: criticInfo.ready ? criticInfo : null,
      criticVisited: false,
      criticResult: null,
      ticket: null,
      qte: null,
      autoNextTimer: null
    };

    document.getElementById('shift-reaction-banner').classList.remove('active');
    document.getElementById('modal-pause').classList.remove('active');
    document.getElementById('modal-receipt').classList.remove('active');
    const choresModal = document.getElementById('modal-chores');
    if (choresModal) choresModal.classList.remove('active');
    syncStageBackdrop(slot.tier, false);

    showScreen('screen-shift');
    spawnNextTicket();
    if (shift) {
      shift.lastTs = performance.now();
      shift.rafId = requestAnimationFrame(shiftLoop);
    }
  }

  function spawnNextTicket() {
    if (!shift) return;
    shift.currentTicketNum += 1;
    shift.lastTicketMode = shift.currentTicketNum >= shift.totalTickets;

    let summonCritic = false;
    if (shift.criticScheduled && !shift.criticVisited) {
      if (shift.ticketsServed >= 2 || shift.lastTicketMode) {
        summonCritic = true;
        shift.criticVisited = true;
      }
    }
    const nextTicket = buildOrderForCustomer(
      shift.cuisine,
      shift.slot,
      shift.evt,
      summonCritic,
      summonCritic ? shift.criticInfo.critic : null
    );

    if (!nextTicket) {
      shift.soldOutEarly = true;
      if (summonCritic) shift.criticVisited = false;
      SFX.upgrade();
      showToast('🎉 SOLD OUT! Closing Early — 100% earnings & stars kept!');
      finishShift();
      return;
    }

    shift.ticket = nextTicket;

    // Deduct crate costs from cold-chain pantry (FIFO) & fire snappy 86'd alert if any crate hit 0
    let eightySixMsg = null;
    if (MARKET) {
      const consumeRes = MARKET.consumeForItems(shift.ticket.items, shift.slot, shift.cuisine.id, DISH_MAP);
      saveState();
      if (consumeRes.eightySixAlerts.length > 0) {
        const first = consumeRes.eightySixAlerts[0];
        eightySixMsg = `📢 86 ${first.dishName}! Out of ${first.bucketName}`;
        SFX.eightySix();
      }
    }

    syncStageBackdrop(shift.slot.tier, false);
    if (summonCritic) {
      SFX.critic();
      showToast(`⭐ Food Critic ${shift.criticInfo.critic.name} arrived!`);
      if (eightySixMsg) setTimeout(() => { if (shift) showToast(eightySixMsg); }, 1100);
    } else if (shift.ticket.isSecret) {
      SFX.secretChime();
      showToast('🔮 Off-Menu Secret Request! +50% Tip!');
      if (eightySixMsg) setTimeout(() => { if (shift) showToast(eightySixMsg); }, 1100);
    } else if (eightySixMsg) {
      showToast(eightySixMsg);
    } else if (shift.lastTicketMode) {
      showToast('🔔 LAST TICKET of the shift!');
    }
    renderTicketCard();
    initCurrentStep();
  }

  function getPatienceTier(ratio) {
    if (ratio >= 0.72) return { name: 'BLAZING', mult: 2.0, color: '#22C55E', textColor: '#15803D' };
    if (ratio >= 0.42) return { name: 'HOT', mult: 1.5, color: '#EAB308', textColor: '#B45309' };
    if (ratio >= 0.15) return { name: 'WARM', mult: 1.0, color: '#F97316', textColor: '#C2410C' };
    return { name: 'LUKEWARM', mult: 0.0, color: '#94A3B8', textColor: '#475569' };
  }

  function renderTicketCard() {
    const t = shift.ticket;
    const card = document.getElementById('shift-ticket-card');
    card.classList.toggle('critic-ticket', !!t.isCritic);
    card.classList.toggle('secret-ticket', !!t.isSecret);
    document.getElementById('shift-cust-avatar').innerHTML = renderCustomerPortrait(t.appearance, 'neutral');
    document.getElementById('shift-cust-name').textContent = t.name;
    document.getElementById('shift-critic-tag').style.display = t.isCritic ? 'inline-block' : 'none';
    document.getElementById('shift-secret-tag').style.display = t.isSecret ? 'inline-block' : 'none';
    document.getElementById('shift-cust-quip').textContent = `“${t.quip}”`;

    const itemsEl = document.getElementById('shift-ticket-items');
    itemsEl.innerHTML = t.items.map((it, idx) => {
      let cls = 'ticket-item-pill';
      let prefix = '';
      if (it.done) {
        cls += it.quality === 'sloppy' ? ' sloppy-done' : ' done';
        prefix = it.quality === 'sloppy' ? '⚠ ' : '✓ ';
      } else if (t.phase === 'cook' && idx === t.itemIdx) {
        cls += ' active';
        prefix = '▶ ';
      }
      const modHtml = it.mod
        ? `<span class="mod-badge ${it.mod.kind === 'NO' ? 'no' : 'extra'}">${it.mod.kind} ${escapeHtml(it.mod.item)}</span>`
        : '';
      const tempHtml = it.tempTargetIdx !== null && it.tempTargetIdx !== undefined
        ? `<span class="mod-badge temp">🔥 ${escapeHtml(TEMP_BANDS[it.tempTargetIdx].name)}</span>`
        : '';
      const bakeHtml = it.bakeTargetIdx !== null && it.bakeTargetIdx !== undefined
        ? `<span class="mod-badge bake">🔥 ${escapeHtml(BAKE_BANDS[it.bakeTargetIdx].name)}</span>`
        : '';
      const halfHtml = it.halfOrder
        ? `<span class="mod-badge half">◐ L:${escapeHtml(it.halfOrder.left)} · R:${escapeHtml(it.halfOrder.right)}</span>`
        : '';
      const sliceHtml = it.sliceCount
        ? `<span class="mod-badge slice">🍕 ${it.sliceCount} Slices</span>`
        : '';
      let salsaHtml = '';
      if (it.salsaIdx !== null && it.salsaIdx !== undefined) {
        const sl = SALSA_LEVELS[it.salsaIdx];
        salsaHtml = `<span class="mod-badge salsa salsa-${sl.id}" style="background:${sl.color};color:#FFFDF7;">${sl.icon} ${escapeHtml(sl.name)}</span>`;
      }
      const ramenHtml = it.ramenFirmness
        ? `<span class="mod-badge ramen">🍜 ${escapeHtml(it.ramenFirmness)}</span>`
        : '';
      const scoopHtml = Array.isArray(it.scoopOrder) && it.scoopOrder.length > 0
        ? `<span class="mod-badge scoop">🍦 ${it.scoopOrder.map((s, i) => `${i + 1}.${escapeHtml(s.replace(/ Scoop| Swirl/g, ''))}`).join(' → ')}</span>`
        : '';
      let drinkHtml = '';
      if (it.drinkOrder) {
        const parts = [];
        if (it.drinkOrder.iceLevel) parts.push(it.drinkOrder.iceLevel);
        parts.push(it.drinkOrder.flavor.name);
        drinkHtml = `<span class="mod-badge drink">🥤 ${escapeHtml(parts.join(' · '))}</span>`;
      }
      const specHtml = it.isSpecial ? '<span class="mod-badge special">★ SPEC</span>' : '';
      const secHtml = it.isSecret ? '<span class="mod-badge secret">🔮 +50%</span>' : '';
      return `<span class="${cls}">${prefix}${escapeHtml(it.dish.name)}</span>${tempHtml}${bakeHtml}${halfHtml}${sliceHtml}${salsaHtml}${ramenHtml}${scoopHtml}${drinkHtml}${modHtml}${specHtml}${secHtml}`;
    }).join('');

    updateShiftHud();
  }

  function updateShiftHud() {
    if (!shift) return;
    const clockEl = document.getElementById('shift-clock');
    const serviceTime = formatServiceClock(shift.currentTicketNum, shift.totalTickets);
    const bonusBadge = shift.bonusOrdersRemaining > 0
      ? `<span class="clock-bonus">+${shift.bonusOrdersRemaining}</span>`
      : '';
    if (shift.lastTicketMode) {
      clockEl.innerHTML = `<span class="clock-time">9:00 PM</span><span class="clock-tickets">LAST TICKET!</span>`;
      clockEl.className = 'clock-pill last-ticket';
    } else {
      clockEl.innerHTML = `<span class="clock-time">${serviceTime}</span><span class="clock-tickets">Ticket ${shift.currentTicketNum}/${shift.totalTickets}${bonusBadge}</span>`;
      clockEl.className = 'clock-pill';
    }
    const earned = Math.round(shift.baseCash + shift.tipCash + shift.specialBonusCash + shift.secretBonusCash);
    document.getElementById('shift-cash').textContent = `$${earned}`;
    const streakBonusPct = getStreakBonusPct();
    const omakaseStar = (shift.cuisine && shift.cuisine.id === 'japanese' && shift.streak >= 5) ? ' ✨' : '';
    document.getElementById('shift-streak').textContent = shift.streak > 0
      ? `🔥 ${shift.streak} (+${streakBonusPct}%${omakaseStar})`
      : '🔥 0';

    const tickerEl = document.getElementById('shift-pantry-ticker');
    if (tickerEl && MARKET) {
      const tickerHtml = MARKET.renderPantryTicker(shift.slot, shift.cuisine.id);
      tickerEl.innerHTML = tickerHtml;
      tickerEl.classList.toggle('active', tickerHtml.length > 0);
    }

    if (shift.ticket) {
      const ratio = Math.max(0, Math.min(1, shift.ticket.patience / shift.ticket.maxPatience));
      const pt = getPatienceTier(ratio);
      const fill = document.getElementById('shift-patience-fill');
      const lbl = document.getElementById('shift-patience-label');
      fill.style.width = `${(ratio * 100).toFixed(1)}%`;
      fill.style.backgroundColor = pt.color;
      lbl.textContent = `${pt.name} ${pt.mult.toFixed(1)}×`;
      lbl.style.color = pt.textColor;

      // Ice Cream Live Melt Clock HUD
      const meltWrap = document.getElementById('shift-melt-wrap');
      if (meltWrap) {
        const isIceCream = shift.cuisine && shift.cuisine.id === 'icecream';
        meltWrap.style.display = isIceCream ? 'flex' : 'none';
        if (isIceCream) {
          const mPct = Math.round(Math.max(0, Math.min(1, shift.ticket.melt || 0)) * 100);
          const mFill = document.getElementById('shift-melt-fill');
          const mLbl = document.getElementById('shift-melt-label');
          if (mFill) {
            mFill.style.width = `${mPct}%`;
            mFill.style.background = mPct < 50
              ? 'linear-gradient(90deg, #38BDF8, #0EA5E9)'
              : mPct < 80
                ? 'linear-gradient(90deg, #0EA5E9, #F59E0B)'
                : 'linear-gradient(90deg, #F59E0B, #DC2626)';
          }
          if (mLbl) {
            if (!shift.ticket.meltActive) {
              mLbl.textContent = '❄️ CHILLED';
              mLbl.style.color = '#0284C7';
            } else if (mPct < 50) {
              mLbl.textContent = `❄️ FRESH ${mPct}%`;
              mLbl.style.color = '#0369A1';
            } else if (mPct < 100) {
              mLbl.textContent = `💧 MELTING ${mPct}%`;
              mLbl.style.color = '#C2410C';
            } else {
              mLbl.textContent = '🫠 PUDDLE!';
              mLbl.style.color = '#DC2626';
            }
          }
        }
      }
    }
  }

  function flashStageFeedback(text, kind) {
    const el = document.getElementById('stage-feedback');
    el.textContent = text;
    el.className = `stage-feedback ${kind}`;
    void el.offsetWidth;
    el.classList.add('show');
  }

  function triggerSloppyMistake(flawKey) {
    const t = shift.ticket;
    const item = t.items[Math.min(t.itemIdx, t.items.length - 1)];
    const tag = FLAW_TAGS[flawKey] || 'Sloppy!';
    SFX.sloppy();
    t.mistakes++;
    t.flaws.push(tag);
    t.flawKeys.push(flawKey);
    if (item) {
      item.quality = 'sloppy';
      item.flaw = tag;
      item.flawKey = flawKey;
    }
    shift.streak = 0;
    syncStageBackdrop(shift.slot.tier, true);
    updateShiftHud();

    const card = document.getElementById('shift-ticket-card');
    card.classList.remove('wobble');
    void card.offsetWidth;
    card.classList.add('wobble');

    flashStageFeedback(`SLOPPY: ${tag}!`, 'sloppy');
  }

  function computeTempBandRanges(targetIdx, heatLv) {
    // Target band widens gently with Steady Heat gear (Lv 1-10)
    const targetW = 0.20 + (heatLv - 1) * 0.014; // 20% -> 32.6%
    const otherW = (1.0 - targetW) / 4;
    const ranges = [];
    let cursor = 0;
    for (let i = 0; i < 5; i++) {
      const w = (i === targetIdx) ? targetW : otherW;
      ranges.push({ idx: i, start: cursor, end: cursor + w, width: w, mid: cursor + w / 2 });
      cursor += w;
    }
    ranges[4].end = 1.0;
    return ranges;
  }

  function computeBakeBandRanges(targetIdx, heatLv) {
    const targetW = 0.34 + (heatLv - 1) * 0.016; // 34% -> 48.4%
    const otherW = (1.0 - targetW) / 2;
    const ranges = [];
    let cursor = 0;
    for (let i = 0; i < 3; i++) {
      const w = (i === targetIdx) ? targetW : otherW;
      ranges.push({ idx: i, start: cursor, end: cursor + w, width: w, mid: cursor + w / 2 });
      cursor += w;
    }
    ranges[2].end = 1.0;
    return ranges;
  }

  function initCurrentStep() {
    const t = shift.ticket;
    if (t.phase === 'serve') {
      initServeStep();
      return;
    }
    armStepGuard(320);
    const item = t.items[t.itemIdx];
    const step = item.dish.steps[t.stepIdx];
    const slot = shift.slot;

    syncStageBackdrop(slot.tier, item.quality === 'sloppy' || t.mistakes > 0);
    document.getElementById('stage-dish-name').textContent = item.dish.name;
    document.getElementById('stage-step-pill').textContent = `Step ${t.stepIdx + 1}/${item.dish.steps.length}`;

    if (step.type === 'tap') {
      const baseTaps = step.taps || 5;
      const knifeReduction = Math.floor((slot.gear.knives - 1) * 0.45);
      const helperReduction = slot.helpers.prepCook ? 1 : 0;
      const needed = Math.max(2, baseTaps - knifeReduction - helperReduction);
      shift.qte = { type: 'tap', count: 0, needed, label: step.label };
      renderLiveStage(item, 0, 'tap', []);
      renderTapQTE();
    } else if (step.type === 'sweetspot') {
      const heatLv = slot.gear.heat;
      const perfectHalf = 0.078 + (heatLv - 1) * 0.012;
      const goodHalf = perfectHalf + 0.11 + (heatLv - 1) * 0.009;
      const speed = 1.24 + (slot.tier - 1) * 0.11;
      shift.qte = {
        type: 'sweetspot',
        pos: Math.random(),
        dir: Math.random() < 0.5 ? 1 : -1,
        speed,
        center: 0.5,
        perfectHalf,
        goodHalf,
        locked: false,
        label: step.label
      };
      renderLiveStage(item, 0.25, 'sweetspot', []);
      renderSweetspotQTE();
    } else if (step.type === 'hold') {
      const spoutLv = slot.gear.spout;
      const perfectHalf = 0.078 + (spoutLv - 1) * 0.011;
      const goodHalf = perfectHalf + 0.095 + (spoutLv - 1) * 0.008;
      const target = 0.74;
      const rate = Math.max(0.46, 0.70 - (spoutLv - 1) * 0.025);
      shift.qte = {
        type: 'hold',
        fill: 0,
        holding: false,
        resolved: false,
        target,
        perfectHalf,
        goodHalf,
        rate,
        lastPourSound: 0,
        label: step.label
      };
      renderLiveStage(item, 0.08, 'hold', []);
      renderHoldQTE();
    } else if (step.type === 'drink') {
      const spoutLv = slot.gear.spout;
      const cfg = item.dish.drinkConfig || { mode: 'iced', flavors: shift.cuisine.drinkFlavors || [] };
      const order = item.drinkOrder || {
        mode: cfg.mode || 'iced',
        iceLevel: cfg.mode === 'iced' ? 'Reg Ice' : cfg.mode === 'whip' ? 'Reg Whip' : null,
        flavor: cfg.flavors[0]
      };
      const perfectHalf = 0.082 + (spoutLv - 1) * 0.011;
      const goodHalf = perfectHalf + 0.095 + (spoutLv - 1) * 0.008;
      const baseRate = Math.max(0.46, 0.68 - (spoutLv - 1) * 0.024);

      shift.qte = {
        type: 'drink',
        label: step.label,
        mode: order.mode,
        flavors: cfg.flavors,
        targetIce: order.iceLevel,
        targetFlavor: order.flavor,
        selectedIce: null,
        selectedFlavor: null,
        fill: 0,
        holding: false,
        resolved: false,
        target: 0.75,
        perfectHalf,
        goodHalf,
        baseRate,
        lastPourSound: 0
      };
      renderLiveStage(item, 0.08, 'drink', [], {
        drinkColor: order.flavor ? order.flavor.color : null,
        drinkFoam: order.flavor ? order.flavor.foam : null,
        drinkIce: 'No Ice'
      });
      renderDrinkQTE();
    } else if (step.type === 'temp') {
      const heatLv = slot.gear.heat;
      const targetIdx = (item.tempTargetIdx !== null && item.tempTargetIdx !== undefined) ? item.tempTargetIdx : 2;
      const ranges = computeTempBandRanges(targetIdx, heatLv);
      const rate = Math.max(0.38, 0.56 - (heatLv - 1) * 0.016);

      shift.qte = {
        type: 'temp',
        label: step.label,
        targetIdx,
        ranges,
        pos: 0,
        holding: false,
        resolved: false,
        rate,
        lastSearSound: 0
      };
      renderLiveStage(item, 0.1, 'temp', []);
      renderTempQTE();
    } else if (step.type === 'build') {
      const req = {};
      const bannedNorms = new Set();
      const extraNorms = new Set();
      const pills = [];

      for (const ing of item.dish.baseIngredients) {
        pills.push(ing);
        req[ing] = 1;
      }
      if (item.mod) {
        const modNorm = normalizeIng(item.mod.item);
        if (item.mod.kind === 'NO') {
          bannedNorms.add(modNorm);
          for (const key of Object.keys(req)) {
            if (normalizeIng(key) === modNorm) delete req[key];
          }
          if (!pills.some((p) => normalizeIng(p) === modNorm)) {
            pills.push(item.mod.item);
          }
        } else if (item.mod.kind === 'EXTRA') {
          extraNorms.add(modNorm);
          const existing = pills.find((p) => normalizeIng(p) === modNorm);
          const targetKey = existing || item.mod.item;
          if (!existing) pills.push(targetKey);
          req[targetKey] = 2;
        }
      }

      const trimmedPills = pills.slice(0, 6);
      const counts = {};
      let totalNeeded = 0;
      for (const p of trimmedPills) {
        counts[p] = 0;
        if (req[p]) totalNeeded += req[p];
      }

      shift.qte = {
        type: 'build',
        pills: trimmedPills,
        req,
        bannedNorms,
        extraNorms,
        counts,
        wrongHit: new Set(),
        stacked: [],
        totalNeeded,
        doneCount: 0,
        label: step.label
      };
      renderLiveStage(item, 0.1, 'build', []);
      renderBuildQTE();
    } else if (step.type === 'halfbuild') {
      const ho = item.halfOrder || { whole: ['Dough', 'Marinara', 'Mozzarella'], left: 'Pepperoni', right: 'Mushrooms' };
      const tasks = [];
      const pillsSet = [];
      const addPill = (name) => {
        if (!pillsSet.some((p) => normalizeIng(p) === normalizeIng(name))) pillsSet.push(name);
      };
      const bannedNorms = new Set();
      const extraNorms = new Set();
      if (item.mod) {
        const modNorm = normalizeIng(item.mod.item);
        if (item.mod.kind === 'NO') bannedNorms.add(modNorm);
        else if (item.mod.kind === 'EXTRA') extraNorms.add(modNorm);
      }

      for (const wIng of ho.whole) {
        addPill(wIng);
        if (!bannedNorms.has(normalizeIng(wIng))) {
          const need = extraNorms.has(normalizeIng(wIng)) ? 2 : 1;
          tasks.push({ name: wIng, zone: 'whole', needed: need, got: 0 });
        }
      }
      addPill(ho.left);
      tasks.push({ name: ho.left, zone: 'left', needed: extraNorms.has(normalizeIng(ho.left)) ? 2 : 1, got: 0 });
      addPill(ho.right);
      tasks.push({ name: ho.right, zone: 'right', needed: extraNorms.has(normalizeIng(ho.right)) ? 2 : 1, got: 0 });

      if (item.mod) addPill(item.mod.item);
      const totalNeeded = tasks.reduce((acc, tk) => acc + tk.needed, 0);

      shift.qte = {
        type: 'halfbuild',
        label: step.label,
        selectedZone: 'whole',
        pills: pillsSet.slice(0, 6),
        tasks,
        bannedNorms,
        extraNorms,
        wrongHit: new Set(),
        stacked: [],
        totalNeeded,
        doneCount: 0,
        sloppyTriggered: false
      };
      renderLiveStage(item, 0.15, 'halfbuild', []);
      renderHalfBuildQTE();
    } else if (step.type === 'bake') {
      const heatLv = slot.gear.heat;
      const targetIdx = (item.bakeTargetIdx !== null && item.bakeTargetIdx !== undefined) ? item.bakeTargetIdx : 1;
      const ranges = computeBakeBandRanges(targetIdx, heatLv);
      const rate = Math.max(0.36, 0.54 - (heatLv - 1) * 0.015);
      shift.qte = {
        type: 'bake',
        label: step.label,
        targetIdx,
        ranges,
        pos: 0,
        holding: false,
        resolved: false,
        rate,
        lastSound: 0
      };
      renderLiveStage(item, 0.12, 'bake', []);
      renderBakeQTE();
    } else if (step.type === 'slice') {
      const slices = item.sliceCount || 6;
      const cutsNeeded = Math.max(2, Math.round(slices / 2));
      shift.qte = {
        type: 'slice',
        label: step.label,
        slices,
        cutsNeeded,
        cuts: [],
        sloppy: false,
        resolved: false
      };
      renderLiveStage(item, 0.9, 'slice', [], { cutLines: [] });
      renderSliceQTE();
    } else if (step.type === 'stir') {
      const heatLv = slot.gear.heat;
      const perfectLow = Math.max(0.58, 0.68 - (heatLv - 1) * 0.01);
      const perfectHigh = Math.min(0.92, 0.86 + (heatLv - 1) * 0.006);
      shift.qte = {
        type: 'stir',
        label: step.label,
        progress: 0,
        perfectLow,
        perfectHigh,
        goodLow: Math.max(0.45, perfectLow - 0.13),
        goodHigh: 0.95,
        resolved: false,
        lastRubX: null,
        lastSound: 0
      };
      renderLiveStage(item, 0.1, 'stir', []);
      renderStirQTE();
    } else if (step.type === 'saywhen') {
      const targetFill = 0.25 + Math.random() * 0.60;
      shift.qte = {
        type: 'saywhen',
        label: step.label,
        fill: 0,
        targetFill,
        holding: false,
        whenTriggered: false,
        whenTriggeredAt: 0,
        rate: 0.44,
        resolved: false,
        lastSound: 0
      };
      renderLiveStage(item, 0.05, 'saywhen', []);
      renderSayWhenQTE();
    } else if (step.type === 'salsa') {
      const targetIdx = (item.salsaIdx !== null && item.salsaIdx !== undefined) ? item.salsaIdx : 1;
      shift.qte = {
        type: 'salsa',
        label: step.label,
        targetIdx,
        resolved: false
      };
      renderLiveStage(item, 0.7, 'salsa', []);
      renderSalsaQTE();
    } else if (step.type === 'fold') {
      const style = step.foldStyle || 'taco';
      const heatLv = slot.gear.heat;
      shift.qte = {
        type: 'fold',
        label: step.label,
        style,
        stepIdx: 0,
        pinchLeft: false,
        pinchRight: false,
        fill: 0,
        holding: false,
        target: 0.72,
        perfectHalf: 0.09 + (heatLv - 1) * 0.011,
        goodHalf: 0.18 + (heatLv - 1) * 0.012,
        rate: Math.max(0.46, 0.68 - (heatLv - 1) * 0.02),
        lastSound: 0,
        sloppy: false,
        resolved: false
      };
      renderLiveStage(item, 0.4, 'fold', []);
      renderFoldQTE();
    } else if (step.type === 'slice_precision') {
      const cutsNeeded = step.cuts || 3;
      const rollLeft = 34;
      const rollWidth = 252;
      const guides = [];
      for (let i = 0; i < cutsNeeded; i++) {
        const frac = (i + 1) / (cutsNeeded + 1);
        const x = Math.round(frac * 100);
        const gx = Math.round(rollLeft + frac * rollWidth);
        guides.push({ x1: x, y1: 12, x2: x, y2: 88, gx, done: false });
      }
      shift.qte = {
        type: 'slice_precision',
        label: step.label,
        guides,
        currentIdx: 0,
        completedLines: [],
        misses: 0,
        resolved: false
      };
      renderLiveStage(item, 0.6, 'slice_precision', [], { cutLines: [] });
      renderSlicePrecisionQTE();
    } else if (step.type === 'ramen_balance') {
      const spoutLv = slot.gear.spout;
      const targetFirmness = item.ramenFirmness || 'Regular';
      shift.qte = {
        type: 'ramen_balance',
        label: step.label,
        targetFirmness,
        selectedFirmness: null,
        fill: 0,
        holding: false,
        target: 0.76,
        perfectHalf: 0.085 + (spoutLv - 1) * 0.011,
        goodHalf: 0.175 + (spoutLv - 1) * 0.012,
        rate: Math.max(0.45, 0.66 - (spoutLv - 1) * 0.02),
        lastSound: 0,
        resolved: false
      };
      renderLiveStage(item, 0.12, 'ramen_balance', []);
      renderRamenBalanceQTE();
    } else if (step.type === 'scoop_tower') {
      const order = Array.isArray(item.scoopOrder) && item.scoopOrder.length > 0
        ? item.scoopOrder.slice()
        : ['Vanilla Scoop', 'Choc Scoop'];
      const pool = Array.isArray(item.dish.scoopPool) && item.dish.scoopPool.length >= order.length
        ? item.dish.scoopPool.slice()
        : Array.from(new Set(order.concat(['Vanilla Scoop', 'Choc Scoop', 'Berry Scoop', 'Mint Chip']))).slice(0, 4);
      shift.qte = {
        type: 'scoop_tower',
        label: step.label,
        order,
        pool,
        stacked: [],
        wrongOrder: false,
        resolved: false
      };
      renderLiveStage(item, 0.12, 'scoop_tower', []);
      renderScoopTowerQTE();
    } else if (step.type === 'swirl_cap') {
      const spoutLv = slot.gear.spout;
      shift.qte = {
        type: 'swirl_cap',
        label: step.label,
        fill: 0,
        holding: false,
        target: 0.76,
        perfectHalf: 0.082 + (spoutLv - 1) * 0.011,
        goodHalf: 0.165 + (spoutLv - 1) * 0.012,
        rate: Math.max(0.46, 0.68 - (spoutLv - 1) * 0.022),
        lastSound: 0,
        resolved: false
      };
      renderLiveStage(item, 0.08, 'swirl_cap', []);
      renderSwirlCapQTE();
    }
  }

  function applyPrepHeatVisuals(prepRoot, stepType, progress, flaw) {
    if (!prepRoot || !isHeatCookStep(stepType)) return;
    const p = Math.max(0, Math.min(1, Number(progress) || 0));
    const effP = stepType === 'sweetspot' ? Math.max(0.35, p) : p;
    const isOvercooked = (
      flaw === 'temp_over' ||
      flaw === 'bake_burnt' ||
      ((stepType === 'temp' || stepType === 'bake') && p > 0.86)
    );
    const topImg = prepRoot.querySelector('.prep-top-layer .ing-png');
    if (topImg) {
      topImg.style.filter = computeSearFilter(stepType, p, flaw);
    }
    const steamEl = prepRoot.querySelector('.prep-steam-layer');
    if (steamEl) {
      const steamOpacity = isOvercooked ? 0.92 : Math.max(0.28, Math.min(0.85, 0.22 + effP * 0.7));
      steamEl.style.opacity = steamOpacity.toFixed(2);
      steamEl.classList.toggle('is-charred', isOvercooked);
    }
  }

  function bindPrepPreviewImages(prepRoot, stageEl, wrapEl) {
    if (!prepRoot) return;
    const triggerFallback = () => {
      if (prepRoot.dataset.fallbackActive === '1') return;
      prepRoot.dataset.fallbackActive = '1';
      const previewLayer = prepRoot.querySelector('.prep-preview-layer');
      if (previewLayer) previewLayer.style.display = 'none';
      const fallbackWrap = prepRoot.querySelector('.prep-svg-fallback-wrap');
      if (fallbackWrap) fallbackWrap.style.display = 'flex';
      if (stageEl) stageEl.classList.remove('is-grounded-build');
      if (wrapEl) wrapEl.classList.remove('is-grounded-build');
    };
    prepRoot.querySelectorAll('img.ing-png[data-prep-slug]').forEach((img) => {
      const slug = img.getAttribute('data-prep-slug');
      if (img.complete) {
        if (img.naturalWidth > 0) {
          ING_PNG_STATUS[slug] = 'ok';
          img.classList.add('loaded');
        } else {
          ING_PNG_STATUS[slug] = 'missing';
          triggerFallback();
        }
        return;
      }
      img.addEventListener('load', () => {
        ING_PNG_STATUS[slug] = 'ok';
        img.classList.add('loaded');
      }, { once: true });
      img.addEventListener('error', () => {
        ING_PNG_STATUS[slug] = 'missing';
        triggerFallback();
      }, { once: true });
    });
  }

  function renderLiveStage(item, progress, stepType, builtIngredients, extraOpts = {}) {
    const isGroundedBuild = (stepType === 'build' || stepType === 'halfbuild' || stepType === 'scoop_tower');
    const stage = document.getElementById('shift-cook-stage');
    const wrap = document.getElementById('stage-visual-wrap');
    const tier = shift ? shift.slot.tier : 1;

    if (isGroundedBuild) {
      if (stage) stage.classList.add('is-grounded-build');
      wrap.classList.add('is-grounded-build');

      const existing = wrap.firstElementChild;
      const list = Array.isArray(builtIngredients) ? builtIngredients : [];
      if (
        existing &&
        existing.classList.contains('grounded-build-stage') &&
        existing.getAttribute('data-dish-id') === item.dish.id &&
        existing.getAttribute('data-step-type') === stepType
      ) {
        const stackLayer = existing.querySelector('.ing-stack-layer');
        const existingNodes = stackLayer ? stackLayer.querySelectorAll('.ing-stack-item[data-tap-idx]') : [];
        if (stackLayer && list.length >= existingNodes.length) {
          const isScoop = stepType === 'scoop_tower';
          const isHalf = stepType === 'halfbuild';
          const hasFlaw = !!item.flaw;
          existing.classList.toggle('is-sloppy', hasFlaw);

          const sorted = sortBuiltLayers(list, stepType);
          const total = sorted.length;
          if (total > 0) {
            stackLayer.classList.remove('is-empty');
            if (!stackLayer.querySelector('.stack-contact-shadow')) {
              stackLayer.insertAdjacentHTML(
                'afterbegin',
                `<div class="stack-contact-shadow ${isScoop ? 'shadow-scoop' : ''}" aria-hidden="true"></div>`
              );
            }
          }

          const byTapIdx = new Map();
          existingNodes.forEach((node) => {
            byTapIdx.set(Number(node.getAttribute('data-tap-idx')), node);
          });

          sorted.forEach((entry, sortedIdx) => {
            const isTopSloppy = hasFlaw && sortedIdx >= Math.max(0, total - 2);
            const node = byTapIdx.get(entry.tapIdx);
            if (node) {
              node.classList.remove('drop-bounce');
              node.style.setProperty('--layer-idx', String(sortedIdx));
              node.classList.toggle('sloppy-tilt', isTopSloppy && sortedIdx % 2 === 0);
              node.classList.toggle('sloppy-tilt-alt', isTopSloppy && sortedIdx % 2 === 1);
            } else {
              const tmp = document.createElement('div');
              tmp.innerHTML = renderStackItemHtml(entry, sortedIdx, {
                isScoop,
                isHalf,
                isNewest: true,
                isTopSloppy
              });
              const newNode = tmp.firstElementChild;
              if (newNode) stackLayer.appendChild(newNode);
            }
          });
          return;
        }
      }

      wrap.innerHTML = renderDishVisual(item.dish.id, Object.assign({
        mode: 'live',
        size: 112,
        tier,
        progress,
        stepIndex: shift.ticket.stepIdx,
        stepType,
        builtIngredients,
        flaw: item.flaw
      }, extraOpts));
      return;
    }

    // Non-build prep & cook steps: update grounded PNG preview in-place when active
    const existingPrep = wrap.firstElementChild;
    if (
      existingPrep &&
      existingPrep.classList.contains('grounded-prep-stage') &&
      existingPrep.dataset.fallbackActive !== '1' &&
      existingPrep.getAttribute('data-dish-id') === item.dish.id &&
      existingPrep.getAttribute('data-step-type') === stepType
    ) {
      existingPrep.classList.toggle('is-sloppy', !!item.flaw);
      if (stepType === 'tap' && (progress || 0) > 0) {
        const topLayer = existingPrep.querySelector('.prep-top-layer');
        if (topLayer) {
          topLayer.classList.remove('tap-smash');
          void topLayer.offsetWidth;
          topLayer.classList.add('tap-smash');
        }
      }
      if (isHeatCookStep(stepType)) {
        applyPrepHeatVisuals(existingPrep, stepType, progress, item.flaw);
      }
      if (stepType === 'saywhen') {
        let snowEl = existingPrep.querySelector(':scope > .parm-snow-overlay');
        if ((progress || 0) > 0.05) {
          if (!snowEl) {
            snowEl = document.createElement('div');
            snowEl.className = 'parm-snow-overlay';
            existingPrep.appendChild(snowEl);
          }
          snowEl.style.opacity = Math.min(1, (progress || 0) * 1.15).toFixed(2);
        }
      }
      if (Array.isArray(extraOpts.cutLines) && extraOpts.cutLines.length > 0) {
        const oldCut = existingPrep.querySelector(':scope > .stage-cut-overlay');
        if (oldCut) oldCut.remove();
        existingPrep.insertAdjacentHTML(
          'beforeend',
          `<svg class="stage-cut-overlay" viewBox="0 0 100 100" aria-hidden="true">${extraOpts.cutLines.map((l) => `<line x1="${l.x1}" y1="${l.y1}" x2="${l.x2}" y2="${l.y2}" stroke="#FFFDF7" stroke-width="2.6" stroke-linecap="round"/><line x1="${l.x1}" y1="${l.y1}" x2="${l.x2}" y2="${l.y2}" stroke="#3B1F16" stroke-width="1.2" stroke-dasharray="3 2"/>`).join('')}</svg>`
        );
      }
      return;
    }

    const useGroundedPrep = isPrepPreviewStep(stepType) && getDishCorePreviewLayers(item.dish).length > 0;
    if (stage) stage.classList.toggle('is-grounded-build', useGroundedPrep);
    wrap.classList.toggle('is-grounded-build', useGroundedPrep);
    wrap.innerHTML = renderDishVisual(item.dish.id, Object.assign({
      mode: 'live',
      size: 112,
      tier,
      progress,
      stepIndex: shift.ticket.stepIdx,
      stepType,
      builtIngredients,
      flaw: item.flaw
    }, extraOpts));

    if (useGroundedPrep && wrap.firstElementChild && wrap.firstElementChild.classList.contains('grounded-prep-stage')) {
      bindPrepPreviewImages(wrap.firstElementChild, stage, wrap);
      if (isHeatCookStep(stepType)) {
        applyPrepHeatVisuals(wrap.firstElementChild, stepType, progress, item.flaw);
      }
    }
  }

  function bounceStage() {
    const wrap = document.getElementById('stage-visual-wrap');
    const prepRoot = wrap && wrap.firstElementChild;
    if (
      prepRoot &&
      prepRoot.classList.contains('grounded-prep-stage') &&
      prepRoot.dataset.fallbackActive !== '1' &&
      prepRoot.getAttribute('data-step-type') === 'tap'
    ) {
      return;
    }
    wrap.classList.remove('stage-bounce');
    void wrap.offsetWidth;
    wrap.classList.add('stage-bounce');
  }

  function activateIceCreamMeltIfApplicable() {
    if (shift && shift.cuisine && shift.cuisine.id === 'icecream' && shift.ticket && !shift.ticket.meltActive) {
      shift.ticket.meltActive = true;
    }
  }

  function advanceCookStep(stepQuality) {
    const t = shift.ticket;
    const item = t.items[t.itemIdx];
    if (stepQuality === 'good' && item.quality === 'perfect') {
      item.quality = 'good';
    } else if (stepQuality === 'sloppy') {
      item.quality = 'sloppy';
    }
    activateIceCreamMeltIfApplicable();

    t.stepIdx++;
    if (t.stepIdx < item.dish.steps.length) {
      initCurrentStep();
      return;
    }

    item.done = true;
    t.itemIdx++;
    t.stepIdx = 0;
    renderTicketCard();

    if (t.itemIdx < t.items.length) {
      initCurrentStep();
    } else {
      t.phase = 'serve';
      initServeStep();
    }
  }

  /* ---- QTE 1: TAP ---- */
  function renderTapQTE() {
    const q = shift.qte;
    const pct = Math.round((q.count / q.needed) * 100);
    const zone = document.getElementById('shift-qte-zone');
    zone.innerHTML = `
      <div class="qte-prompt-row">
        <div class="qte-instruction">${escapeHtml(q.label)}!</div>
        <div class="qte-sub" id="qte-tap-counter">${q.count} / ${q.needed}</div>
      </div>
      <div class="tap-meter"><div class="tap-meter-fill" id="qte-tap-fill" style="width:${pct}%"></div></div>
      <button class="qte-big-pad" id="qte-tap-btn" type="button">
        <span>${escapeHtml(q.label.toUpperCase())}!</span>
        <small>Rapid-tap to prep</small>
      </button>
    `;
    const btn = document.getElementById('qte-tap-btn');
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (!shift || shift.paused || shift.reacting || isStepGuarded() || !shift.qte || shift.qte.type !== 'tap') return;
      SFX.unlock();
      SFX.chop();
      q.count++;
      const p = Math.min(1, q.count / q.needed);
      const item = shift.ticket.items[shift.ticket.itemIdx];
      renderLiveStage(item, p, 'tap', []);
      bounceStage();
      const fillEl = document.getElementById('qte-tap-fill');
      const cntEl = document.getElementById('qte-tap-counter');
      if (fillEl) fillEl.style.width = `${Math.round(p * 100)}%`;
      if (cntEl) cntEl.textContent = `${q.count} / ${q.needed}`;
      if (q.count >= q.needed) {
        SFX.sweetPerfect(shift.streak);
        flashStageFeedback('NICE!', 'perfect');
        advanceCookStep('perfect');
      }
    });
  }

  /* ---- QTE 2: SWEETSPOT ---- */
  function renderSweetspotQTE() {
    const q = shift.qte;
    const gLeft = Math.max(0, (q.center - q.goodHalf) * 100);
    const gWidth = Math.min(100 - gLeft, q.goodHalf * 2 * 100);
    const pLeft = Math.max(0, (q.center - q.perfectHalf) * 100);
    const pWidth = Math.min(100 - pLeft, q.perfectHalf * 2 * 100);

    const zone = document.getElementById('shift-qte-zone');
    zone.innerHTML = `
      <div class="qte-prompt-row">
        <div class="qte-instruction">${escapeHtml(q.label)}</div>
        <div class="qte-sub">Hit Green = Perfect</div>
      </div>
      <div class="sweet-track" id="qte-sweet-track">
        <div class="sweet-zone-good" style="left:${gLeft}%;width:${gWidth}%"></div>
        <div class="sweet-zone-perfect" style="left:${pLeft}%;width:${pWidth}%"></div>
        <div class="sweet-needle" id="qte-sweet-needle" style="left:${q.pos * 100}%"></div>
      </div>
      <button class="qte-big-pad" id="qte-sweet-btn" type="button">
        <span>LOCK ${escapeHtml(q.label.toUpperCase())}!</span>
        <small>Tap anywhere when centered</small>
      </button>
    `;
    const lockAction = (e) => {
      e.preventDefault();
      if (!shift || shift.paused || shift.reacting || isStepGuarded() || !shift.qte || shift.qte.type !== 'sweetspot' || q.locked) return;
      SFX.unlock();
      q.locked = true;
      const dist = Math.abs(q.pos - q.center);
      const item = shift.ticket.items[shift.ticket.itemIdx];
      SFX.sizzle();
      if (dist <= q.perfectHalf) {
        SFX.sweetPerfect(shift.streak);
        renderLiveStage(item, 1, 'sweetspot', []);
        bounceStage();
        flashStageFeedback('PERFECT SEAR!', 'perfect');
        advanceCookStep('perfect');
      } else if (dist <= q.goodHalf) {
        SFX.sweetGood();
        renderLiveStage(item, 0.85, 'sweetspot', []);
        bounceStage();
        flashStageFeedback('GOOD!', 'good');
        advanceCookStep('good');
      } else {
        triggerSloppyMistake('sweetspot');
        renderLiveStage(item, 1, 'sweetspot', []);
        advanceCookStep('sloppy');
      }
    };
    document.getElementById('qte-sweet-btn').addEventListener('pointerdown', lockAction);
    document.getElementById('qte-sweet-track').addEventListener('pointerdown', lockAction);
  }

  /* ---- QTE 3: HOLD ---- */
  function renderHoldQTE() {
    const q = shift.qte;
    const gLeft = Math.max(0, (q.target - q.goodHalf) * 100);
    const gWidth = Math.min(100 - gLeft, q.goodHalf * 2 * 100);
    const pLeft = Math.max(0, (q.target - q.perfectHalf) * 100);
    const pWidth = Math.min(100 - pLeft, q.perfectHalf * 2 * 100);

    const zone = document.getElementById('shift-qte-zone');
    zone.innerHTML = `
      <div class="qte-prompt-row">
        <div class="qte-instruction">${escapeHtml(q.label)}</div>
        <div class="qte-sub">Release inside Green!</div>
      </div>
      <div class="hold-track">
        <div class="hold-band-good" style="left:${gLeft}%;width:${gWidth}%"></div>
        <div class="hold-band-perfect" style="left:${pLeft}%;width:${pWidth}%"></div>
        <div class="hold-fill" id="qte-hold-fill" style="width:0%"></div>
      </div>
      <button class="qte-big-pad qte-hold-pad" id="qte-hold-btn" type="button">
        <span>HOLD TO ${escapeHtml(q.label.toUpperCase())}</span>
        <small>Press &amp; hold, then let go in target</small>
      </button>
    `;

    const btn = document.getElementById('qte-hold-btn');
    const startHold = (e) => {
      e.preventDefault();
      if (!shift || shift.paused || shift.reacting || isStepGuarded() || !shift.qte || shift.qte.type !== 'hold' || q.resolved) return;
      SFX.unlock();
      q.holding = true;
      btn.classList.add('holding');
      SFX.pourTick(q.fill);
    };
    const endHold = (e) => {
      if (e) e.preventDefault();
      if (!shift || !shift.qte || shift.qte.type !== 'hold' || !q.holding || q.resolved) return;
      q.holding = false;
      btn.classList.remove('holding');
      resolveHoldQTE();
    };
    btn.addEventListener('pointerdown', startHold);
    btn.addEventListener('pointerup', endHold);
    btn.addEventListener('pointercancel', endHold);
    btn.addEventListener('pointerleave', (e) => {
      if (q.holding && e.buttons === 0) endHold(e);
    });
  }

  function resolveHoldQTE() {
    const q = shift.qte;
    if (!q || q.resolved) return;
    q.resolved = true;
    const dist = Math.abs(q.fill - q.target);
    const item = shift.ticket.items[shift.ticket.itemIdx];
    if (dist <= q.perfectHalf) {
      SFX.sweetPerfect(shift.streak);
      renderLiveStage(item, q.target, 'hold', []);
      bounceStage();
      flashStageFeedback('PERFECT POUR!', 'perfect');
      advanceCookStep('perfect');
    } else if (dist <= q.goodHalf) {
      SFX.sweetGood();
      renderLiveStage(item, q.fill, 'hold', []);
      bounceStage();
      flashStageFeedback('GOOD POUR!', 'good');
      advanceCookStep('good');
    } else {
      triggerSloppyMistake('hold');
      renderLiveStage(item, q.fill, 'hold', []);
      advanceCookStep('sloppy');
    }
  }

  /* ---- QTE 4: BUILD (Visual NO-X Red Slash & EXTRA x2 Gold Badges) ---- */
  function renderBuildQTE() {
    const q = shift.qte;
    const item = shift.ticket.items[shift.ticket.itemIdx];
    const modHint = item.mod
      ? (item.mod.kind === 'NO'
          ? `🚫 Skip ${item.mod.item}!`
          : `⭐ Tap ${item.mod.item} ×2!`)
      : 'Tap each ingredient!';

    const banSvg = '<svg class="ing-ban-icon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="9" fill="none" stroke="#FFFFFF" stroke-width="4.6"/>' +
      '<line x1="5.6" y1="5.6" x2="18.4" y2="18.4" stroke="#FFFFFF" stroke-width="4.6" stroke-linecap="round"/>' +
      '<circle cx="12" cy="12" r="9" fill="none" stroke="#dc2626" stroke-width="2.6"/>' +
      '<line x1="5.6" y1="5.6" x2="18.4" y2="18.4" stroke="#dc2626" stroke-width="2.6" stroke-linecap="round"/>' +
      '</svg>';

    const zone = document.getElementById('shift-qte-zone');
    zone.innerHTML = `
      <div class="qte-prompt-row">
        <div class="qte-instruction">${escapeHtml(q.label)}</div>
        <div class="qte-sub">${escapeHtml(modHint)}</div>
      </div>
      <div class="build-grid" id="qte-build-grid">
        ${q.pills.map((ing) => {
          const norm = normalizeIng(ing);
          const isBanned = q.bannedNorms.has(norm);
          const isExtra = q.extraNorms.has(norm);
          const needed = q.req[ing] || 0;
          const got = q.counts[ing] || 0;
          const remaining = Math.max(0, needed - got);
          const isDone = !isBanned && needed > 0 && got >= needed;
          const isWrong = q.wrongHit.has(ing);
          const color = ING_COLORS[ing] || '#E6A21E';

          let cls = 'ing-pill';
          if (isBanned) cls += ' ing-banned';
          if (isExtra) cls += ' ing-extra';
          if (isDone) cls += ' done';
          if (isWrong) cls += ' wrong-hit';

          let rightBadge = '';
          if (isBanned) {
            rightBadge = banSvg;
          } else if (isExtra) {
            if (remaining === 0) {
              rightBadge = '<span class="ing-extra-badge done">✓</span>';
            } else {
              rightBadge = `<span class="ing-extra-badge">×${remaining}</span>`;
            }
          } else if (isDone) {
            rightBadge = '<span class="ing-count">✓</span>';
          }

          // CRITICAL: Banned buttons MUST NEVER be disabled so accidental fast-rush taps trigger Serve It Sloppy!
          const disableAttr = (!isBanned && isDone) ? 'disabled' : '';

          return `
            <button class="${cls}" data-ing="${escapeHtml(ing)}" type="button" ${disableAttr}>
              <span style="display:flex;align-items:center;gap:6px;min-width:0;overflow:hidden;">
                <span class="ing-dot" style="background:${color}"></span>
                <span class="ing-label-text" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(ing)}</span>
              </span>
              ${rightBadge}
            </button>
          `;
        }).join('')}
      </div>
    `;

    zone.querySelectorAll('[data-ing]').forEach((btn) => {
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (!shift || shift.paused || shift.reacting || isStepGuarded() || !shift.qte || shift.qte.type !== 'build') return;
        SFX.unlock();
        const ing = btn.getAttribute('data-ing');
        const norm = normalizeIng(ing);

        if (q.bannedNorms.has(norm)) {
          q.wrongHit.add(ing);
          triggerSloppyMistake('build_wrong');
          renderLiveStage(item, q.doneCount / Math.max(1, q.totalNeeded), 'build', q.stacked);
          renderBuildQTE();
          return;
        }

        const needed = q.req[ing] || 0;
        if (needed > 0 && q.counts[ing] < needed) {
          q.counts[ing]++;
          q.doneCount++;
          q.stacked.push(ing);
          activateIceCreamMeltIfApplicable();
          SFX.pop(q.doneCount);
          renderLiveStage(item, q.doneCount / Math.max(1, q.totalNeeded), 'build', q.stacked);
          bounceStage();
          if (q.doneCount >= q.totalNeeded) {
            const stepQ = q.wrongHit.size > 0 ? 'sloppy' : 'perfect';
            if (stepQ === 'perfect') {
              SFX.sweetPerfect(shift.streak);
              flashStageFeedback('STACKED!', 'perfect');
            }
            advanceCookStep(stepQ);
          } else {
            renderBuildQTE();
          }
        }
      });
    });
  }

  /* ---- QTE 5: CUSTOM DRINK (Ice Level + Flavor + Dynamic Displacement Pour) ---- */
  function getDrinkEffectiveRate(q) {
    const sel = q.selectedIce || q.targetIce;
    if (q.mode === 'iced') {
      if (sel === 'Extra Ice') return q.baseRate * 1.30; // ~30% faster (ice displaces room)
      if (sel === 'No Ice') return q.baseRate * 0.75;    // ~25% slower (more room to fill)
      return q.baseRate;
    }
    if (q.mode === 'whip') {
      if (sel === 'Extra Whip') return q.baseRate * 1.15;
      if (sel === 'No Whip') return q.baseRate * 0.85;
      return q.baseRate;
    }
    return q.baseRate;
  }

  function renderDrinkQTE() {
    const q = shift.qte;
    const item = shift.ticket.items[shift.ticket.itemIdx];
    const gLeft = Math.max(0, (q.target - q.goodHalf) * 100);
    const gWidth = Math.min(100 - gLeft, q.goodHalf * 2 * 100);
    const pLeft = Math.max(0, (q.target - q.perfectHalf) * 100);
    const pWidth = Math.min(100 - pLeft, q.perfectHalf * 2 * 100);

    const specParts = [];
    if (q.targetIce) specParts.push(q.targetIce);
    if (q.targetFlavor) specParts.push(q.targetFlavor.name);

    const iceOptions = q.mode === 'iced' ? ICE_OPTIONS : (q.mode === 'whip' ? WHIP_OPTIONS : []);
    const iceRowHtml = iceOptions.length > 0
      ? `<div class="drink-row">
          ${iceOptions.map((opt) => {
            const sel = q.selectedIce === opt;
            const prefix = q.mode === 'iced' ? '🧊 ' : '🍦 ';
            return `<button type="button" class="drink-pill ice-pill ${sel ? 'selected' : ''}" data-drink-ice="${escapeHtml(opt)}">${prefix}${escapeHtml(opt)}</button>`;
          }).join('')}
        </div>`
      : '';

    const flavorRowHtml = `
      <div class="drink-row">
        ${q.flavors.map((fl) => {
          const sel = q.selectedFlavor && q.selectedFlavor.name === fl.name;
          return `
            <button type="button" class="drink-pill ${sel ? 'selected' : ''}" data-drink-flavor="${escapeHtml(fl.name)}">
              <span class="drink-swatch" style="background:${fl.color}"></span>
              <span>${escapeHtml(fl.name)}</span>
            </button>
          `;
        }).join('')}
      </div>
    `;

    const fillColor = q.selectedFlavor ? q.selectedFlavor.color : '#38BDF8';
    const zone = document.getElementById('shift-qte-zone');
    zone.innerHTML = `
      <div class="qte-prompt-row">
        <div class="qte-instruction">${escapeHtml(q.label)}</div>
        <div class="qte-sub" style="color:#7DD3FC;">Order: ${escapeHtml(specParts.join(' · '))}</div>
      </div>
      <div class="drink-panel">
        ${iceRowHtml}
        ${flavorRowHtml}
        <div class="hold-track">
          <div class="hold-band-good" style="left:${gLeft}%;width:${gWidth}%"></div>
          <div class="hold-band-perfect" style="left:${pLeft}%;width:${pWidth}%"></div>
          <div class="hold-fill" id="qte-drink-fill" style="width:${Math.min(100, q.fill * 100).toFixed(1)}%;background:${fillColor}"></div>
        </div>
        <button class="qte-big-pad qte-drink-pad" id="qte-drink-btn" type="button">
          <span>HOLD TO POUR</span>
          <small>${q.mode === 'hot' ? 'Pick roast, then hold &amp; release in green' : 'Pick ice &amp; flavor, then hold &amp; release in green'}</small>
        </button>
      </div>
    `;

    const syncLiveDrink = () => {
      renderLiveStage(item, Math.max(0.08, q.fill), 'drink', [], {
        drinkColor: q.selectedFlavor ? q.selectedFlavor.color : (q.targetFlavor ? q.targetFlavor.color : null),
        drinkFoam: q.selectedFlavor ? q.selectedFlavor.foam : (q.targetFlavor ? q.targetFlavor.foam : null),
        drinkIce: q.selectedIce || 'No Ice'
      });
    };

    zone.querySelectorAll('[data-drink-ice]').forEach((btn) => {
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (!shift || shift.paused || shift.reacting || isStepGuarded() || !shift.qte || shift.qte.type !== 'drink' || q.resolved) return;
        SFX.unlock();
        q.selectedIce = btn.getAttribute('data-drink-ice');
        if (q.mode === 'iced') SFX.iceClink(); else SFX.pop(2);
        syncLiveDrink();
        bounceStage();
        renderDrinkQTE();
      });
    });

    zone.querySelectorAll('[data-drink-flavor]').forEach((btn) => {
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (!shift || shift.paused || shift.reacting || isStepGuarded() || !shift.qte || shift.qte.type !== 'drink' || q.resolved) return;
        SFX.unlock();
        const name = btn.getAttribute('data-drink-flavor');
        q.selectedFlavor = q.flavors.find((f) => f.name === name) || q.flavors[0];
        SFX.pop(4);
        syncLiveDrink();
        bounceStage();
        renderDrinkQTE();
      });
    });

    const pourBtn = document.getElementById('qte-drink-btn');
    const startPour = (e) => {
      e.preventDefault();
      if (!shift || shift.paused || shift.reacting || isStepGuarded() || !shift.qte || shift.qte.type !== 'drink' || q.resolved) return;
      SFX.unlock();
      q.holding = true;
      pourBtn.classList.add('holding');
      SFX.pourTick(q.fill);
    };
    const endPour = (e) => {
      if (e) e.preventDefault();
      if (!shift || !shift.qte || shift.qte.type !== 'drink' || !q.holding || q.resolved) return;
      q.holding = false;
      pourBtn.classList.remove('holding');
      resolveDrinkQTE();
    };
    pourBtn.addEventListener('pointerdown', startPour);
    pourBtn.addEventListener('pointerup', endPour);
    pourBtn.addEventListener('pointercancel', endPour);
    pourBtn.addEventListener('pointerleave', (e) => {
      if (q.holding && e.buttons === 0) endPour(e);
    });
  }

  function resolveDrinkQTE() {
    const q = shift.qte;
    if (!q || q.resolved) return;
    q.resolved = true;
    const item = shift.ticket.items[shift.ticket.itemIdx];

    const liveOpts = {
      drinkColor: q.selectedFlavor ? q.selectedFlavor.color : (q.targetFlavor ? q.targetFlavor.color : null),
      drinkFoam: q.selectedFlavor ? q.selectedFlavor.foam : (q.targetFlavor ? q.targetFlavor.foam : null),
      drinkIce: q.selectedIce || 'No Ice'
    };

    // Evaluate Ice/Whip mismatch
    if (q.mode !== 'hot' && q.selectedIce !== q.targetIce) {
      let flawKey = q.mode === 'whip' ? 'drink_wrong_whip' : 'drink_wrong_ice';
      if (q.mode === 'iced') {
        const selRank = ICE_OPTIONS.indexOf(q.selectedIce);
        const tgtRank = ICE_OPTIONS.indexOf(q.targetIce);
        if (selRank > tgtRank) flawKey = 'drink_too_much_ice';
      }
      triggerSloppyMistake(flawKey);
      renderLiveStage(item, Math.max(0.15, q.fill), 'drink', [], liveOpts);
      advanceCookStep('sloppy');
      return;
    }

    // Evaluate Flavor mismatch
    if (!q.selectedFlavor || !q.targetFlavor || q.selectedFlavor.name !== q.targetFlavor.name) {
      triggerSloppyMistake('drink_wrong_syrup');
      renderLiveStage(item, Math.max(0.15, q.fill), 'drink', [], liveOpts);
      advanceCookStep('sloppy');
      return;
    }

    // Evaluate Pour accuracy
    const dist = Math.abs(q.fill - q.target);
    if (dist <= q.perfectHalf) {
      SFX.sweetPerfect(shift.streak);
      renderLiveStage(item, q.target, 'drink', [], liveOpts);
      bounceStage();
      flashStageFeedback('PERFECT POUR!', 'perfect');
      advanceCookStep('perfect');
    } else if (dist <= q.goodHalf) {
      SFX.sweetGood();
      renderLiveStage(item, q.fill, 'drink', [], liveOpts);
      bounceStage();
      flashStageFeedback('GOOD POUR!', 'good');
      advanceCookStep('good');
    } else {
      const flawKey = q.fill > q.target ? 'drink_overflow' : 'drink_underfill';
      triggerSloppyMistake(flawKey);
      renderLiveStage(item, q.fill, 'drink', [], liveOpts);
      advanceCookStep('sloppy');
    }
  }

  /* ---- QTE 6: 5-BAND DONENESS / TEMP GAUGE (Rare -> Well Done) ---- */
  function renderTempQTE() {
    const q = shift.qte;
    const targetRange = q.ranges[q.targetIdx];
    const targetName = TEMP_BANDS[q.targetIdx].name;

    const bandsHtml = q.ranges.map((rng) => {
      const isTarget = rng.idx === q.targetIdx;
      return `
        <div class="temp-band band-${rng.idx} ${isTarget ? 'is-target' : ''}" style="width:${(rng.width * 100).toFixed(2)}%">
          <span>${escapeHtml(TEMP_BANDS[rng.idx].short)}</span>
        </div>
      `;
    }).join('');

    const zone = document.getElementById('shift-qte-zone');
    zone.innerHTML = `
      <div class="qte-prompt-row">
        <div class="qte-instruction">${escapeHtml(q.label)}</div>
        <div class="qte-sub" style="color:#FCA5A5;">Target: ${escapeHtml(targetName)}</div>
      </div>
      <div class="temp-gauge-wrap">
        <div class="temp-target-pointer" style="left:${(targetRange.mid * 100).toFixed(2)}%">▼ ${escapeHtml(targetName)}</div>
        <div class="temp-track">
          ${bandsHtml}
          <div class="temp-needle" id="qte-temp-needle" style="left:${(q.pos * 100).toFixed(2)}%"></div>
        </div>
      </div>
      <button class="qte-big-pad qte-temp-pad" id="qte-temp-btn" type="button">
        <span>🔥 HOLD TO SEAR</span>
        <small>Release inside ${escapeHtml(targetName)} (adjacent = Good)</small>
      </button>
    `;

    const btn = document.getElementById('qte-temp-btn');
    const startSear = (e) => {
      e.preventDefault();
      if (!shift || shift.paused || shift.reacting || isStepGuarded() || !shift.qte || shift.qte.type !== 'temp' || q.resolved) return;
      SFX.unlock();
      q.holding = true;
      btn.classList.add('holding');
      SFX.sizzleRamp(q.pos);
    };
    const endSear = (e) => {
      if (e) e.preventDefault();
      if (!shift || !shift.qte || shift.qte.type !== 'temp' || !q.holding || q.resolved) return;
      q.holding = false;
      btn.classList.remove('holding');
      resolveTempQTE();
    };
    btn.addEventListener('pointerdown', startSear);
    btn.addEventListener('pointerup', endSear);
    btn.addEventListener('pointercancel', endSear);
    btn.addEventListener('pointerleave', (e) => {
      if (q.holding && e.buttons === 0) endSear(e);
    });
  }

  function resolveTempQTE() {
    const q = shift.qte;
    if (!q || q.resolved) return;
    q.resolved = true;
    const item = shift.ticket.items[shift.ticket.itemIdx];

    let hitIdx = 4;
    for (const rng of q.ranges) {
      if (q.pos >= rng.start && q.pos <= rng.end) {
        hitIdx = rng.idx;
        break;
      }
    }

    const diff = Math.abs(hitIdx - q.targetIdx);
    SFX.sizzle();
    if (diff === 0) {
      SFX.sweetPerfect(shift.streak);
      renderLiveStage(item, 1, 'temp', []);
      bounceStage();
      flashStageFeedback(`PERFECT ${TEMP_BANDS[q.targetIdx].name.toUpperCase()}!`, 'perfect');
      advanceCookStep('perfect');
    } else if (diff === 1) {
      SFX.sweetGood();
      renderLiveStage(item, 0.85, 'temp', []);
      bounceStage();
      flashStageFeedback(`GOOD (${TEMP_BANDS[hitIdx].name})!`, 'good');
      advanceCookStep('good');
    } else {
      const flawKey = hitIdx < q.targetIdx ? 'temp_under' : 'temp_over';
      triggerSloppyMistake(flawKey);
      renderLiveStage(item, 1, 'temp', []);
      advanceCookStep('sloppy');
    }
  }

  /* ---- QTE 8: PIZZA HALF-AND-HALF BUILD (halfbuild) ---- */
  function renderHalfBuildQTE() {
    const q = shift.qte;
    const item = shift.ticket.items[shift.ticket.itemIdx];
    const banSvg = '<svg class="ing-ban-icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="9" fill="none" stroke="#FFFFFF" stroke-width="4.4"/>' +
      '<line x1="5.6" y1="5.6" x2="18.4" y2="18.4" stroke="#FFFFFF" stroke-width="4.4" stroke-linecap="round"/>' +
      '<circle cx="12" cy="12" r="9" fill="none" stroke="#dc2626" stroke-width="2.4"/>' +
      '<line x1="5.6" y1="5.6" x2="18.4" y2="18.4" stroke="#dc2626" stroke-width="2.4" stroke-linecap="round"/>' +
      '</svg>';

    const ho = item.halfOrder || { left: 'Pepperoni', right: 'Mushrooms' };
    const zone = document.getElementById('shift-qte-zone');
    zone.innerHTML = `
      <div class="qte-prompt-row">
        <div class="qte-instruction">${escapeHtml(q.label)}</div>
        <div class="qte-sub">◐ L:${escapeHtml(ho.left)} · R:${escapeHtml(ho.right)}</div>
      </div>
      <div class="half-zone-toggle" id="half-zone-toggle">
        <button type="button" class="half-zone-btn ${q.selectedZone === 'left' ? 'active' : ''}" data-half-zone="left">◐ LEFT</button>
        <button type="button" class="half-zone-btn ${q.selectedZone === 'whole' ? 'active' : ''}" data-half-zone="whole">● WHOLE</button>
        <button type="button" class="half-zone-btn ${q.selectedZone === 'right' ? 'active' : ''}" data-half-zone="right">◑ RIGHT</button>
      </div>
      <div class="build-grid" id="qte-halfbuild-grid">
        ${q.pills.map((ing) => {
          const norm = normalizeIng(ing);
          const isBanned = q.bannedNorms.has(norm);
          const isExtra = q.extraNorms.has(norm);
          const tk = q.tasks.find((t) => normalizeIng(t.name) === norm);
          const needed = tk ? tk.needed : 0;
          const got = tk ? tk.got : 0;
          const remaining = Math.max(0, needed - got);
          const isDone = !isBanned && needed > 0 && got >= needed;
          const isWrong = q.wrongHit.has(ing);
          const color = ING_COLORS[ing] || '#E6A21E';
          const zoneTag = tk ? (tk.zone === 'left' ? 'L' : tk.zone === 'right' ? 'R' : 'ALL') : '';

          let cls = 'ing-pill';
          if (isBanned) cls += ' ing-banned';
          if (isExtra) cls += ' ing-extra';
          if (isDone) cls += ' done';
          if (isWrong) cls += ' wrong-hit';

          let rightBadge = '';
          if (isBanned) {
            rightBadge = banSvg;
          } else if (isDone) {
            rightBadge = '<span class="ing-count">✓</span>';
          } else if (isExtra && remaining > 0) {
            rightBadge = `<span class="ing-extra-badge">${zoneTag} ×${remaining}</span>`;
          } else if (zoneTag) {
            rightBadge = `<span class="half-tag half-${tk.zone}">${zoneTag}</span>`;
          }

          const disableAttr = (!isBanned && isDone) ? 'disabled' : '';
          return `
            <button class="${cls}" data-half-ing="${escapeHtml(ing)}" type="button" ${disableAttr}>
              <span style="display:flex;align-items:center;gap:5px;min-width:0;overflow:hidden;">
                <span class="ing-dot" style="background:${color}"></span>
                <span class="ing-label-text" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(ing)}</span>
              </span>
              ${rightBadge}
            </button>
          `;
        }).join('')}
      </div>
    `;

    zone.querySelectorAll('[data-half-zone]').forEach((btn) => {
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (!shift || shift.paused || shift.reacting || isStepGuarded() || !shift.qte || shift.qte.type !== 'halfbuild') return;
        SFX.unlock();
        SFX.uiClick();
        q.selectedZone = btn.getAttribute('data-half-zone');
        renderHalfBuildQTE();
      });
    });

    zone.querySelectorAll('[data-half-ing]').forEach((btn) => {
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (!shift || shift.paused || shift.reacting || isStepGuarded() || !shift.qte || shift.qte.type !== 'halfbuild') return;
        SFX.unlock();
        const ing = btn.getAttribute('data-half-ing');
        const norm = normalizeIng(ing);

        if (q.bannedNorms.has(norm)) {
          q.wrongHit.add(ing);
          q.sloppyTriggered = true;
          triggerSloppyMistake('build_wrong');
          renderLiveStage(item, q.doneCount / Math.max(1, q.totalNeeded), 'halfbuild', q.stacked);
          renderHalfBuildQTE();
          return;
        }

        const tk = q.tasks.find((t) => normalizeIng(t.name) === norm);
        if (tk && tk.got < tk.needed) {
          if (q.selectedZone !== tk.zone) {
            q.wrongHit.add(ing);
            q.sloppyTriggered = true;
            triggerSloppyMistake('half_wrong');
          } else {
            SFX.pop(q.doneCount + 1);
          }
          tk.got++;
          q.doneCount++;
          q.stacked.push({ name: ing, half: q.selectedZone });
          renderLiveStage(item, q.doneCount / Math.max(1, q.totalNeeded), 'halfbuild', q.stacked);
          bounceStage();
          if (q.doneCount >= q.totalNeeded) {
            const stepQ = q.sloppyTriggered ? 'sloppy' : 'perfect';
            if (stepQ === 'perfect') {
              SFX.sweetPerfect(shift.streak);
              flashStageFeedback('HALF & HALF NAILED!', 'perfect');
            }
            advanceCookStep(stepQ);
          } else {
            renderHalfBuildQTE();
          }
        }
      });
    });
  }

  /* ---- QTE 9: PIZZA BRICK-OVEN CRISPNESS (bake) ---- */
  function renderBakeQTE() {
    const q = shift.qte;
    const targetRange = q.ranges[q.targetIdx];
    const targetBand = BAKE_BANDS[q.targetIdx];

    const bandsHtml = q.ranges.map((rng) => {
      const isTarget = rng.idx === q.targetIdx;
      return `
        <div class="bake-band bake-band-${rng.idx} ${isTarget ? 'is-target' : ''}" style="width:${(rng.width * 100).toFixed(2)}%">
          <span>${escapeHtml(BAKE_BANDS[rng.idx].short)}</span>
        </div>
      `;
    }).join('');

    const zone = document.getElementById('shift-qte-zone');
    zone.innerHTML = `
      <div class="qte-prompt-row">
        <div class="qte-instruction">${escapeHtml(q.label)}</div>
        <div class="qte-sub" style="color:#FCD34D;">Target: ${escapeHtml(targetBand.name)}</div>
      </div>
      <div class="temp-gauge-wrap">
        <div class="temp-target-pointer" style="left:${(targetRange.mid * 100).toFixed(2)}%">▼ ${escapeHtml(targetBand.name)}</div>
        <div class="temp-track">
          ${bandsHtml}
          <div class="temp-needle" id="qte-bake-needle" style="left:${(q.pos * 100).toFixed(2)}%"></div>
        </div>
      </div>
      <button class="qte-big-pad qte-temp-pad" id="qte-bake-btn" type="button">
        <span>🔥 HOLD IN BRICK OVEN</span>
        <small>Release inside ${escapeHtml(targetBand.name)}</small>
      </button>
    `;

    const btn = document.getElementById('qte-bake-btn');
    const startBake = (e) => {
      e.preventDefault();
      if (!shift || shift.paused || shift.reacting || isStepGuarded() || !shift.qte || shift.qte.type !== 'bake' || q.resolved) return;
      SFX.unlock();
      q.holding = true;
      btn.classList.add('holding');
      SFX.ovenCrackle(q.pos);
    };
    const endBake = (e) => {
      if (e) e.preventDefault();
      if (!shift || !shift.qte || shift.qte.type !== 'bake' || !q.holding || q.resolved) return;
      q.holding = false;
      btn.classList.remove('holding');
      resolveBakeQTE();
    };
    btn.addEventListener('pointerdown', startBake);
    btn.addEventListener('pointerup', endBake);
    btn.addEventListener('pointercancel', endBake);
    btn.addEventListener('pointerleave', (e) => {
      if (q.holding && e.buttons === 0) endBake(e);
    });
  }

  function resolveBakeQTE() {
    const q = shift.qte;
    if (!q || q.resolved) return;
    q.resolved = true;
    const item = shift.ticket.items[shift.ticket.itemIdx];

    if (q.pos >= 0.99) {
      triggerSloppyMistake('bake_burnt');
      renderLiveStage(item, 1, 'bake', []);
      advanceCookStep('sloppy');
      return;
    }

    let hitIdx = 2;
    for (const rng of q.ranges) {
      if (q.pos >= rng.start && q.pos <= rng.end) {
        hitIdx = rng.idx;
        break;
      }
    }

    const diff = Math.abs(hitIdx - q.targetIdx);
    SFX.ovenCrackle(1);
    if (diff === 0) {
      SFX.sweetPerfect(shift.streak);
      renderLiveStage(item, 1, 'bake', []);
      bounceStage();
      flashStageFeedback(`PERFECT ${BAKE_BANDS[q.targetIdx].short.toUpperCase()}!`, 'perfect');
      advanceCookStep('perfect');
    } else if (diff === 1) {
      SFX.sweetGood();
      renderLiveStage(item, 0.85, 'bake', []);
      bounceStage();
      flashStageFeedback(`GOOD (${BAKE_BANDS[hitIdx].short})!`, 'good');
      advanceCookStep('good');
    } else {
      const flawKey = hitIdx < q.targetIdx ? 'bake_under' : 'bake_burnt';
      triggerSloppyMistake(flawKey);
      renderLiveStage(item, 1, 'bake', []);
      advanceCookStep('sloppy');
    }
  }

  /* ---- QTE 10: PIZZA SWIPE-TO-SLICE (slice) ---- */
  function getPizzaGuideLine(idx, totalCuts) {
    const angle = (idx * Math.PI) / totalCuts;
    const r = 44;
    return {
      x1: Math.round(50 - Math.cos(angle) * r),
      y1: Math.round(50 - Math.sin(angle) * r),
      x2: Math.round(50 + Math.cos(angle) * r),
      y2: Math.round(50 + Math.sin(angle) * r)
    };
  }

  function renderSliceQTE() {
    const q = shift.qte;
    const item = shift.ticket.items[shift.ticket.itemIdx];
    const doneCount = q.cuts.length;
    const nextGuide = doneCount < q.cutsNeeded ? getPizzaGuideLine(doneCount, q.cutsNeeded) : null;

    const cutLinesSvg = q.cuts.map((l) =>
      `<line x1="${l.x1}" y1="${l.y1}" x2="${l.x2}" y2="${l.y2}" stroke="#FFFDF7" stroke-width="3.2" stroke-linecap="round"/>` +
      `<line x1="${l.x1}" y1="${l.y1}" x2="${l.x2}" y2="${l.y2}" stroke="#7C2D12" stroke-width="1.3"/>`
    ).join('');
    const guideSvg = nextGuide
      ? `<line x1="${nextGuide.x1}" y1="${nextGuide.y1}" x2="${nextGuide.x2}" y2="${nextGuide.y2}" stroke="#FDE047" stroke-width="2.6" stroke-dasharray="5 4" stroke-linecap="round"/>`
      : '';

    const zone = document.getElementById('shift-qte-zone');
    zone.innerHTML = `
      <div class="qte-prompt-row">
        <div class="qte-instruction">${escapeHtml(q.label)} (${q.slices} Slices)</div>
        <div class="qte-sub">${doneCount} / ${q.cutsNeeded} Cuts</div>
      </div>
      <div class="slice-pad-row">
        <div class="slice-board" id="qte-slice-board">
          <svg viewBox="0 0 100 100" class="slice-svg" aria-hidden="true">
            <circle cx="50" cy="50" r="44" fill="#D98E3A" stroke="#7C3E12" stroke-width="3"/>
            <circle cx="50" cy="50" r="37" fill="#C92A2A"/>
            <circle cx="50" cy="50" r="34" fill="#FCE07A"/>
            ${guideSvg}
            ${cutLinesSvg}
          </svg>
          <span class="slice-board-hint">SWIPE ACROSS PIE</span>
        </div>
        <div class="slice-side-actions">
          <button type="button" class="qte-big-pad slice-tap-btn" id="qte-slice-tap-btn">
            <span>🍕 CUT (${doneCount}/${q.cutsNeeded})</span>
            <small>Swipe pie or tap</small>
          </button>
        </div>
      </div>
    `;

    const applyCut = (line, isWild) => {
      if (!shift || shift.paused || shift.reacting || !shift.qte || shift.qte.type !== 'slice' || q.resolved) return;
      SFX.unlock();
      SFX.pizzaSlice();
      q.cuts.push(line);
      if (isWild) {
        q.sloppy = true;
        triggerSloppyMistake('slice_messy');
      }
      renderLiveStage(item, 0.92, 'slice', [], { cutLines: q.cuts });
      bounceStage();
      if (q.cuts.length >= q.cutsNeeded) {
        q.resolved = true;
        const stepQ = q.sloppy ? 'sloppy' : 'perfect';
        if (stepQ === 'perfect') {
          SFX.sweetPerfect(shift.streak);
          flashStageFeedback(`${q.slices} CLEAN SLICES!`, 'perfect');
        }
        advanceCookStep(stepQ);
      } else {
        renderSliceQTE();
      }
    };

    const board = document.getElementById('qte-slice-board');
    let startPt = null;
    board.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (isStepGuarded() || q.resolved) return;
      const rect = board.getBoundingClientRect();
      startPt = {
        x: ((e.clientX - rect.left) / rect.width) * 100,
        y: ((e.clientY - rect.top) / rect.height) * 100
      };
    });
    board.addEventListener('pointerup', (e) => {
      e.preventDefault();
      if (!startPt || isStepGuarded() || q.resolved) { startPt = null; return; }
      const rect = board.getBoundingClientRect();
      const endX = ((e.clientX - rect.left) / rect.width) * 100;
      const endY = ((e.clientY - rect.top) / rect.height) * 100;
      const dist = Math.hypot(endX - startPt.x, endY - startPt.y);
      const sp = startPt;
      startPt = null;
      if (dist >= 32) {
        const cleanGuide = getPizzaGuideLine(q.cuts.length, q.cutsNeeded);
        const midX = (sp.x + endX) / 2;
        const midY = (sp.y + endY) / 2;
        const offCenter = Math.hypot(midX - 50, midY - 50) > 30;
        applyCut(offCenter ? { x1: sp.x, y1: sp.y, x2: endX, y2: endY } : cleanGuide, offCenter);
      } else if (dist >= 10) {
        applyCut({ x1: sp.x, y1: sp.y, x2: Math.min(92, sp.x + 25), y2: Math.min(92, sp.y + 18) }, true);
      }
    });

    document.getElementById('qte-slice-tap-btn').addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (isStepGuarded() || q.resolved) return;
      applyCut(getPizzaGuideLine(q.cuts.length, q.cutsNeeded), false);
    });
  }

  /* ---- QTE 11: ITALIAN AL DENTE STIR (stir) ---- */
  function renderStirQTE() {
    const q = shift.qte;
    const item = shift.ticket.items[shift.ticket.itemIdx];
    const gLeft = Math.round(q.goodLow * 100);
    const gWidth = Math.round((q.goodHigh - q.goodLow) * 100);
    const pLeft = Math.round(q.perfectLow * 100);
    const pWidth = Math.round((q.perfectHigh - q.perfectLow) * 100);

    const zone = document.getElementById('shift-qte-zone');
    zone.innerHTML = `
      <div class="qte-prompt-row">
        <div class="qte-instruction">${escapeHtml(q.label)}</div>
        <div class="qte-sub" style="color:#86EFAC;">Stop in Green = Al Dente</div>
      </div>
      <div class="hold-track">
        <div class="hold-band-good" style="left:${gLeft}%;width:${gWidth}%"></div>
        <div class="hold-band-perfect" style="left:${pLeft}%;width:${pWidth}%"></div>
        <div class="hold-fill" id="qte-stir-fill" style="width:${Math.round(q.progress * 100)}%"></div>
      </div>
      <div class="dual-qte-row">
        <button type="button" class="qte-big-pad stir-pad" id="qte-stir-btn">
          <span>🥄 STIR POT</span>
          <small>Tap or rub to cook</small>
        </button>
        <button type="button" class="qte-big-pad pull-aldente-btn" id="qte-stir-done-btn">
          <span>✓ AL DENTE!</span>
          <small>Pull when in green</small>
        </button>
      </div>
    `;

    const addStir = (amt) => {
      if (!shift || shift.paused || shift.reacting || isStepGuarded() || !shift.qte || shift.qte.type !== 'stir' || q.resolved) return;
      SFX.unlock();
      q.progress = Math.min(1, q.progress + amt);
      const now = performance.now();
      if (now - q.lastSound > 110) {
        q.lastSound = now;
        SFX.stirSwirl();
      }
      const fillEl = document.getElementById('qte-stir-fill');
      if (fillEl) fillEl.style.width = `${Math.round(q.progress * 100)}%`;
      renderLiveStage(item, q.progress, 'stir', []);
      if (q.progress >= 0.97) {
        q.resolved = true;
        triggerSloppyMistake('stir_over');
        advanceCookStep('sloppy');
      }
    };

    const stirBtn = document.getElementById('qte-stir-btn');
    stirBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      q.lastRubX = e.clientX;
      addStir(0.14);
      bounceStage();
    });
    stirBtn.addEventListener('pointermove', (e) => {
      if (e.buttons === 0 && e.pointerType === 'mouse') return;
      if (q.lastRubX === null) { q.lastRubX = e.clientX; return; }
      const dx = Math.abs(e.clientX - q.lastRubX);
      if (dx >= 14) {
        q.lastRubX = e.clientX;
        addStir(0.06);
      }
    });
    stirBtn.addEventListener('pointerup', () => { q.lastRubX = null; });

    document.getElementById('qte-stir-done-btn').addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (!shift || shift.paused || shift.reacting || isStepGuarded() || !shift.qte || shift.qte.type !== 'stir' || q.resolved) return;
      SFX.unlock();
      q.resolved = true;
      if (q.progress >= q.perfectLow && q.progress <= q.perfectHigh) {
        SFX.sweetPerfect(shift.streak);
        renderLiveStage(item, 1, 'stir', []);
        bounceStage();
        flashStageFeedback('AL DENTE!', 'perfect');
        advanceCookStep('perfect');
      } else if (q.progress >= q.goodLow && q.progress <= q.goodHigh) {
        SFX.sweetGood();
        renderLiveStage(item, 0.85, 'stir', []);
        bounceStage();
        flashStageFeedback('GOOD TEXTURE!', 'good');
        advanceCookStep('good');
      } else {
        triggerSloppyMistake(q.progress < q.goodLow ? 'stir_under' : 'stir_over');
        advanceCookStep('sloppy');
      }
    });
  }

  /* ---- QTE 12: ITALIAN "SAY WHEN!" PARM GRATER (saywhen) ---- */
  function renderSayWhenQTE() {
    const q = shift.qte;
    const bubbleText = q.whenTriggered ? '🗣️ “WHEN!!”' : '💬 “Keep grating, chef…”';
    const bubbleCls = q.whenTriggered ? 'when-bubble active-when' : 'when-bubble';

    const zone = document.getElementById('shift-qte-zone');
    zone.innerHTML = `
      <div class="qte-prompt-row">
        <div class="qte-instruction">${escapeHtml(q.label)}</div>
        <div class="${bubbleCls}" id="qte-when-bubble">${bubbleText}</div>
      </div>
      <div class="hold-track saywhen-track">
        <div class="hold-fill saywhen-fill" id="qte-saywhen-fill" style="width:${Math.round(q.fill * 100)}%"></div>
      </div>
      <div class="dual-qte-row">
        <button type="button" class="qte-big-pad qte-hold-pad" id="qte-saywhen-btn" style="flex:1.4;">
          <span>🧀 HOLD TO GRATE PARM</span>
          <small>Let go the instant they yell WHEN!</small>
        </button>
        <button type="button" class="qte-big-pad saywhen-stop-btn" id="qte-saywhen-stop" style="flex:0.8;display:${q.whenTriggered ? 'flex' : 'none'};">
          <span>✋ STOP!</span>
          <small>Lock cheese</small>
        </button>
      </div>
    `;

    const grateBtn = document.getElementById('qte-saywhen-btn');
    const stopBtn = document.getElementById('qte-saywhen-stop');

    const startGrate = (e) => {
      e.preventDefault();
      if (!shift || shift.paused || shift.reacting || isStepGuarded() || !shift.qte || shift.qte.type !== 'saywhen' || q.resolved) return;
      SFX.unlock();
      q.holding = true;
      grateBtn.classList.add('holding');
      q.fill = Math.min(1.0, q.fill + 0.06);
      const fillEl = document.getElementById('qte-saywhen-fill');
      if (fillEl) fillEl.style.width = `${Math.min(100, q.fill * 100).toFixed(1)}%`;
      SFX.cheeseGrate();
      if (!q.whenTriggered && q.fill >= q.targetFill) {
        q.whenTriggered = true;
        q.whenTriggeredAt = performance.now();
        SFX.whenDing();
        const bub = document.getElementById('qte-when-bubble');
        if (bub) { bub.textContent = '🗣️ “WHEN!!”'; bub.classList.add('active-when'); }
        if (stopBtn) stopBtn.style.display = 'flex';
      } else if (q.whenTriggered && (q.fill >= 1.0 || (performance.now() - q.whenTriggeredAt) > 1250)) {
        q.holding = false;
        resolveSayWhenQTE(true);
      }
    };
    const endGrate = (e) => {
      if (e) e.preventDefault();
      if (!shift || !shift.qte || shift.qte.type !== 'saywhen' || !q.holding || q.resolved) return;
      q.holding = false;
      grateBtn.classList.remove('holding');
      if (q.whenTriggered) {
        resolveSayWhenQTE();
      }
    };
    grateBtn.addEventListener('pointerdown', startGrate);
    grateBtn.addEventListener('pointerup', endGrate);
    grateBtn.addEventListener('pointercancel', endGrate);
    grateBtn.addEventListener('pointerleave', (e) => {
      if (q.holding && e.buttons === 0) endGrate(e);
    });

    stopBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (!shift || shift.paused || shift.reacting || isStepGuarded() || !shift.qte || shift.qte.type !== 'saywhen' || q.resolved) return;
      q.holding = false;
      resolveSayWhenQTE();
    });
  }

  function resolveSayWhenQTE(forcedSnowdrift = false) {
    const q = shift.qte;
    if (!q || q.resolved) return;
    q.resolved = true;
    const item = shift.ticket.items[shift.ticket.itemIdx];
    const elapsed = q.whenTriggered ? (performance.now() - q.whenTriggeredAt) : 9999;

    if (forcedSnowdrift || q.fill >= 0.99 || elapsed > 1250) {
      triggerSloppyMistake('saywhen_snowdrift');
      renderLiveStage(item, 1, 'saywhen', []);
      advanceCookStep('sloppy');
    } else if (elapsed <= 750) {
      SFX.sweetPerfect(shift.streak);
      renderLiveStage(item, q.fill, 'saywhen', []);
      bounceStage();
      flashStageFeedback('BELLISSIMO! 🧀', 'perfect');
      advanceCookStep('perfect');
    } else {
      SFX.sweetGood();
      renderLiveStage(item, q.fill, 'saywhen', []);
      bounceStage();
      flashStageFeedback('EXTRA CHEESY!', 'good');
      advanceCookStep('good');
    }
  }

  /* ---- QTE 13: MEXICAN SALSA HEAT DIAL (salsa) ---- */
  function renderSalsaQTE() {
    const q = shift.qte;
    const item = shift.ticket.items[shift.ticket.itemIdx];
    const target = SALSA_LEVELS[q.targetIdx];

    const zone = document.getElementById('shift-qte-zone');
    zone.innerHTML = `
      <div class="qte-prompt-row">
        <div class="qte-instruction">${escapeHtml(q.label)}</div>
        <div class="qte-sub" style="color:#FDE047;">Want: ${target.icon} ${escapeHtml(target.name)}</div>
      </div>
      <div class="salsa-grid">
        ${SALSA_LEVELS.map((sl, idx) => `
          <button type="button" class="salsa-ladle-btn" data-salsa-idx="${idx}" style="--salsa-col:${sl.color};--salsa-bg:${sl.bg};--salsa-ink:${sl.ink};">
            <span class="salsa-icon">${sl.icon}</span>
            <span class="salsa-name">${escapeHtml(sl.name)}</span>
          </button>
        `).join('')}
      </div>
    `;

    zone.querySelectorAll('[data-salsa-idx]').forEach((btn) => {
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (!shift || shift.paused || shift.reacting || isStepGuarded() || !shift.qte || shift.qte.type !== 'salsa' || q.resolved) return;
        SFX.unlock();
        q.resolved = true;
        const pickedIdx = Number(btn.getAttribute('data-salsa-idx'));
        SFX.salsaSplash();
        renderLiveStage(item, 1, 'salsa', []);
        bounceStage();
        if (pickedIdx === q.targetIdx) {
          SFX.sweetPerfect(shift.streak);
          flashStageFeedback(`¡${SALSA_LEVELS[pickedIdx].name.toUpperCase()}!`, 'perfect');
          advanceCookStep('perfect');
        } else {
          const flawKey = (pickedIdx === 3 && q.targetIdx === 0) ? 'salsa_diablo' : 'salsa_wrong';
          triggerSloppyMistake(flawKey);
          advanceCookStep('sloppy');
        }
      });
    });
  }

  /* ---- QTE 14: MEXICAN TORTILLA FOLD / PRESS (fold) ---- */
  function renderFoldQTE() {
    const q = shift.qte;
    const item = shift.ticket.items[shift.ticket.itemIdx];
    const zone = document.getElementById('shift-qte-zone');

    if (q.style === 'quesadilla') {
      const gLeft = Math.max(0, (q.target - q.goodHalf) * 100);
      const gWidth = Math.min(100 - gLeft, q.goodHalf * 2 * 100);
      const pLeft = Math.max(0, (q.target - q.perfectHalf) * 100);
      const pWidth = Math.min(100 - pLeft, q.perfectHalf * 2 * 100);
      zone.innerHTML = `
        <div class="qte-prompt-row">
          <div class="qte-instruction">${escapeHtml(q.label)}</div>
          <div class="qte-sub">Release inside Golden Press!</div>
        </div>
        <div class="hold-track">
          <div class="hold-band-good" style="left:${gLeft}%;width:${gWidth}%"></div>
          <div class="hold-band-perfect" style="left:${pLeft}%;width:${pWidth}%"></div>
          <div class="hold-fill" id="qte-fold-fill" style="width:0%"></div>
        </div>
        <button class="qte-big-pad qte-temp-pad" id="qte-fold-press-btn" type="button">
          <span>🌮 HOLD TO PRESS &amp; SEAR</span>
          <small>Press golden melt, release in green</small>
        </button>
      `;
      const btn = document.getElementById('qte-fold-press-btn');
      const startP = (e) => {
        e.preventDefault();
        if (!shift || shift.paused || shift.reacting || isStepGuarded() || !shift.qte || shift.qte.type !== 'fold' || q.resolved) return;
        SFX.unlock();
        q.holding = true;
        btn.classList.add('holding');
        SFX.tortillaFold();
      };
      const endP = (e) => {
        if (e) e.preventDefault();
        if (!shift || !shift.qte || shift.qte.type !== 'fold' || !q.holding || q.resolved) return;
        q.holding = false;
        btn.classList.remove('holding');
        resolveFoldPressQTE();
      };
      btn.addEventListener('pointerdown', startP);
      btn.addEventListener('pointerup', endP);
      btn.addEventListener('pointercancel', endP);
      btn.addEventListener('pointerleave', (e) => {
        if (q.holding && e.buttons === 0) endP(e);
      });
      return;
    }

    if (q.style === 'burrito') {
      const seq = [
        { key: 'left', label: '◀ LEFT' },
        { key: 'right', label: '▶ RIGHT' },
        { key: 'roll', label: '▲ ROLL!' }
      ];
      zone.innerHTML = `
        <div class="qte-prompt-row">
          <div class="qte-instruction">${escapeHtml(q.label)}</div>
          <div class="qte-sub">Beat ${q.stepIdx + 1}/3: ${seq[q.stepIdx].label}</div>
        </div>
        <div class="fold-seq-row" id="qte-fold-burrito-row">
          ${seq.map((s, idx) => `
            <button type="button" class="fold-dir-btn ${idx < q.stepIdx ? 'done' : idx === q.stepIdx ? 'active' : ''}" data-fold-dir="${s.key}">
              <span>${idx < q.stepIdx ? '✓' : s.label}</span>
            </button>
          `).join('')}
        </div>
      `;
      const hitDir = (dir) => {
        if (!shift || shift.paused || shift.reacting || isStepGuarded() || !shift.qte || shift.qte.type !== 'fold' || q.resolved) return;
        SFX.unlock();
        const expected = seq[q.stepIdx].key;
        if (dir !== expected) {
          q.sloppy = true;
          triggerSloppyMistake('fold_messy');
        } else {
          SFX.tortillaFold();
        }
        q.stepIdx++;
        renderLiveStage(item, 0.4 + q.stepIdx * 0.2, 'fold', []);
        bounceStage();
        if (q.stepIdx >= 3) {
          q.resolved = true;
          const stepQ = q.sloppy ? 'sloppy' : 'perfect';
          if (stepQ === 'perfect') {
            SFX.sweetPerfect(shift.streak);
            flashStageFeedback('TIGHT WRAP! 🌯', 'perfect');
          }
          advanceCookStep(stepQ);
        } else {
          renderFoldQTE();
        }
      };
      zone.querySelectorAll('[data-fold-dir]').forEach((btn) => {
        btn.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          hitDir(btn.getAttribute('data-fold-dir'));
        });
      });
      return;
    }

    // Default: Taco Pinch Fold
    zone.innerHTML = `
      <div class="qte-prompt-row">
        <div class="qte-instruction">${escapeHtml(q.label)}</div>
        <div class="qte-sub">Pinch both sides together!</div>
      </div>
      <div class="dual-qte-row">
        <button type="button" class="qte-big-pad fold-pinch-btn ${q.pinchLeft ? 'done' : ''}" id="qte-pinch-left">
          <span>${q.pinchLeft ? '✓ PINCHED' : '▶ PINCH LEFT'}</span>
        </button>
        <button type="button" class="qte-big-pad fold-pinch-btn ${q.pinchRight ? 'done' : ''}" id="qte-pinch-right">
          <span>${q.pinchRight ? '✓ PINCHED' : 'PINCH RIGHT ◀'}</span>
        </button>
      </div>
    `;
    const pinchSide = (side) => {
      if (!shift || shift.paused || shift.reacting || isStepGuarded() || !shift.qte || shift.qte.type !== 'fold' || q.resolved) return;
      SFX.unlock();
      SFX.tortillaFold();
      if (side === 'left') q.pinchLeft = true; else q.pinchRight = true;
      renderLiveStage(item, (q.pinchLeft && q.pinchRight) ? 1 : 0.7, 'fold', []);
      bounceStage();
      if (q.pinchLeft && q.pinchRight) {
        q.resolved = true;
        SFX.sweetPerfect(shift.streak);
        flashStageFeedback('CRISP FOLD! 🌮', 'perfect');
        advanceCookStep('perfect');
      } else {
        renderFoldQTE();
      }
    };
    document.getElementById('qte-pinch-left').addEventListener('pointerdown', (e) => { e.preventDefault(); pinchSide('left'); });
    document.getElementById('qte-pinch-right').addEventListener('pointerdown', (e) => { e.preventDefault(); pinchSide('right'); });
  }

  function resolveFoldPressQTE() {
    const q = shift.qte;
    if (!q || q.resolved) return;
    q.resolved = true;
    const item = shift.ticket.items[shift.ticket.itemIdx];
    const dist = Math.abs(q.fill - q.target);
    SFX.sizzle();
    if (dist <= q.perfectHalf) {
      SFX.sweetPerfect(shift.streak);
      renderLiveStage(item, 1, 'fold', []);
      bounceStage();
      flashStageFeedback('GOLDEN MELT!', 'perfect');
      advanceCookStep('perfect');
    } else if (dist <= q.goodHalf) {
      SFX.sweetGood();
      renderLiveStage(item, 0.85, 'fold', []);
      bounceStage();
      flashStageFeedback('GOOD PRESS!', 'good');
      advanceCookStep('good');
    } else {
      triggerSloppyMistake('fold_messy');
      renderLiveStage(item, 1, 'fold', []);
      advanceCookStep('sloppy');
    }
  }

  /* ---- QTE 15: JAPANESE PRECISION KNIFE SWIPES (slice_precision) ---- */
  function renderSlicePrecisionQTE() {
    const q = shift.qte;
    const item = shift.ticket.items[shift.ticket.itemIdx];
    const isKatsu = /katsu|tonkatsu|cutlet|tempura/i.test(item.dish.name || '');
    const rollLeft = 34;
    const rollRight = 286;
    const rollTop = 26;
    const rollH = 68;
    const edges = [rollLeft, ...q.guides.map((g) => g.gx), rollRight];
    const numPieces = edges.length - 1;
    const guideSpacing = (rollRight - rollLeft) / Math.max(1, numPieces);
    const corridorHalf = Math.max(32, Math.min(46, guideSpacing * 0.58));

    const getPieceShift = (p) => {
      let leftCuts = 0;
      let rightCuts = 0;
      for (let i = 0; i < q.guides.length; i++) {
        if (!q.guides[i].done) continue;
        if (i < p) leftCuts++;
        else rightCuts++;
      }
      return (leftCuts - rightCuts) * 5;
    };

    const getGuideSeamX = (idx) => {
      const g = q.guides[idx];
      if (!g) return 160;
      return g.gx + getPieceShift(idx);
    };

    const buildPiecesHtml = () => {
      let html = '';
      for (let p = 0; p < numPieces; p++) {
        const x0 = edges[p];
        const w = Math.max(8, edges[p + 1] - x0);
        const shiftX = getPieceShift(p);
        const isFirst = p === 0;
        const isLast = p === numPieces - 1;
        const bodyRx = (isFirst || isLast) ? 10 : 3;
        const innerPadL = isFirst ? 5 : 1.5;
        const innerPadR = isLast ? 5 : 1.5;
        const innerW = Math.max(4, w - innerPadL - innerPadR);

        if (isKatsu) {
          html += `<g class="knife-piece" data-piece-idx="${p}" style="transform:translateX(${shiftX}px)">` +
            `<rect x="${x0}" y="${rollTop + 4}" width="${w}" height="${rollH}" rx="${bodyRx}" fill="rgba(48,24,8,0.28)"/>` +
            `<rect x="${x0}" y="${rollTop}" width="${w}" height="${rollH}" rx="${bodyRx}" fill="#B45309" stroke="#78350F" stroke-width="2"/>` +
            `<rect x="${x0 + innerPadL}" y="${rollTop + 5}" width="${innerW}" height="${rollH - 10}" rx="${Math.max(2, bodyRx - 3)}" fill="#EAB308"/>` +
            `<rect x="${x0 + innerPadL + 2}" y="${rollTop + 14}" width="${Math.max(2, innerW - 4)}" height="${rollH - 34}" rx="4" fill="#FDE68A" opacity="0.55"/>` +
            `<circle cx="${x0 + w * 0.35}" cy="${rollTop + 20}" r="2.2" fill="#92400E" opacity="0.5"/>` +
            `<circle cx="${x0 + w * 0.68}" cy="${rollTop + 46}" r="2.4" fill="#92400E" opacity="0.5"/>` +
            `</g>`;
        } else {
          html += `<g class="knife-piece" data-piece-idx="${p}" style="transform:translateX(${shiftX}px)">` +
            `<rect x="${x0}" y="${rollTop + 4}" width="${w}" height="${rollH}" rx="${bodyRx}" fill="rgba(20,16,12,0.3)"/>` +
            `<rect x="${x0}" y="${rollTop}" width="${w}" height="${rollH}" rx="${bodyRx}" fill="#1E293B" stroke="#0F172A" stroke-width="2"/>` +
            `<rect x="${x0 + innerPadL}" y="${rollTop + 7}" width="${innerW}" height="${rollH - 14}" rx="${Math.max(2, bodyRx - 4)}" fill="#FAF7F0"/>` +
            `<rect x="${x0 + innerPadL + 1}" y="${rollTop + 19}" width="${Math.max(2, innerW - 2)}" height="18" rx="4" fill="#FB7185"/>` +
            `<rect x="${x0 + innerPadL + 1}" y="${rollTop + 39}" width="${Math.max(2, innerW - 2)}" height="10" rx="3" fill="#4ADE80"/>` +
            `<line x1="${x0 + innerPadL + 3}" y1="${rollTop + 13}" x2="${x0 + w - innerPadR - 3}" y2="${rollTop + 13}" stroke="rgba(255,255,255,0.75)" stroke-width="2" stroke-linecap="round"/>` +
            `</g>`;
        }
      }
      return html;
    };

    const buildGuidesHtml = () => q.guides.map((g, idx) => {
      const seamX = getGuideSeamX(idx);
      if (g.done) {
        const gapCenter = g.gx + (getPieceShift(idx) + getPieceShift(idx + 1)) / 2;
        return `<line x1="${gapCenter}" y1="14" x2="${gapCenter}" y2="106" stroke="rgba(134,239,172,0.75)" stroke-width="2.5" stroke-linecap="round"/>`;
      }
      const isCur = idx === q.currentIdx;
      if (isCur) {
        return `<g class="knife-guide-cur">` +
          `<rect x="${seamX - 18}" y="10" width="36" height="100" rx="9" fill="rgba(56,189,248,0.16)" stroke="rgba(125,211,252,0.35)" stroke-width="1"/>` +
          `<line class="knife-guide-active" x1="${seamX}" y1="10" x2="${seamX}" y2="110" stroke="#38BDF8" stroke-width="4" stroke-dasharray="7 5" stroke-linecap="round"/>` +
          `<path d="M${seamX - 6} 11 L${seamX} 19 L${seamX + 6} 11" fill="none" stroke="#E0F2FE" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>` +
          `<path d="M${seamX - 6} 109 L${seamX} 101 L${seamX + 6} 109" fill="none" stroke="#E0F2FE" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>` +
          `</g>`;
      }
      return `<line x1="${seamX}" y1="16" x2="${seamX}" y2="104" stroke="rgba(255,255,255,0.48)" stroke-width="2.4" stroke-dasharray="5 5" stroke-linecap="round"/>`;
    }).join('');

    const zone = document.getElementById('shift-qte-zone');
    zone.innerHTML = `
      <div class="qte-prompt-row">
        <div class="qte-instruction">${escapeHtml(q.label)}</div>
        <div class="qte-sub" id="qte-knife-counter" style="color:#7DD3FC;">Cut ${Math.min(q.currentIdx + 1, q.guides.length)} / ${q.guides.length}</div>
      </div>
      <div class="knife-stage-wrap">
        <div class="knife-board-wide" id="qte-knife-board">
          <svg viewBox="0 0 320 120" preserveAspectRatio="none" class="knife-svg-wide" aria-hidden="true">
            <rect x="10" y="10" width="300" height="100" rx="12" fill="none" stroke="rgba(120,53,15,0.22)" stroke-width="2"/>
            <g id="qte-knife-pieces">${buildPiecesHtml()}</g>
            <g id="qte-knife-guides">${buildGuidesHtml()}</g>
            <g class="knife-slash-group" id="qte-knife-slash-group">
              <path class="knife-slash-glow" id="qte-knife-slash-glow" d=""/>
              <path class="knife-slash-core" id="qte-knife-slash-core" d=""/>
            </g>
          </svg>
          <span class="knife-board-hint">SWIPE ACROSS GLOWING GUIDE</span>
        </div>
        <button type="button" class="knife-tap-bar" id="qte-knife-tap-btn">
          🔪 CLEAN CUT (TAP FALLBACK)
        </button>
      </div>
    `;

    const board = document.getElementById('qte-knife-board');
    const piecesLayer = document.getElementById('qte-knife-pieces');
    const guidesLayer = document.getElementById('qte-knife-guides');
    const slashGroup = document.getElementById('qte-knife-slash-group');
    const slashGlow = document.getElementById('qte-knife-slash-glow');
    const slashCore = document.getElementById('qte-knife-slash-core');
    const counterEl = document.getElementById('qte-knife-counter');

    const setSlashPath = (pts) => {
      if (!pts || pts.length < 2) return;
      const d = pts.map((pt, i) => {
        const cx = Math.max(4, Math.min(316, pt.x)).toFixed(1);
        const cy = Math.max(-4, Math.min(124, pt.y)).toFixed(1);
        return `${i === 0 ? 'M' : 'L'}${cx} ${cy}`;
      }).join(' ');
      slashGlow.setAttribute('d', d);
      slashCore.setAttribute('d', d);
    };

    const flashSlash = (pts) => {
      if (pts && pts.length >= 2) setSlashPath(pts);
      slashGroup.classList.remove('drawing', 'slash-flash');
      void slashGroup.getBoundingClientRect();
      slashGroup.classList.add('slash-flash');
    };

    const syncBoardVisuals = () => {
      piecesLayer.querySelectorAll('.knife-piece').forEach((el) => {
        const p = Number(el.getAttribute('data-piece-idx'));
        el.style.transform = `translateX(${getPieceShift(p)}px)`;
      });
      guidesLayer.innerHTML = buildGuidesHtml();
      if (counterEl) {
        counterEl.textContent = q.currentIdx >= q.guides.length
          ? `Cut ${q.guides.length} / ${q.guides.length}`
          : `Cut ${q.currentIdx + 1} / ${q.guides.length}`;
      }
    };

    const commitCut = (isClean, slashPts) => {
      if (!shift || shift.paused || shift.reacting || !shift.qte || shift.qte.type !== 'slice_precision' || q.resolved) return;
      const g = q.guides[q.currentIdx];
      if (!g) return;
      const seamX = getGuideSeamX(q.currentIdx);
      SFX.unlock();
      SFX.knifeShing();
      flashSlash(slashPts && slashPts.length >= 2 ? slashPts : [{ x: seamX - 5, y: 4 }, { x: seamX + 5, y: 116 }]);
      g.done = true;
      q.completedLines.push({ x1: g.x1, y1: g.y1, x2: g.x2, y2: g.y2 });
      if (!isClean) {
        q.misses++;
        triggerSloppyMistake('knife_shred');
      }
      renderLiveStage(item, 0.7 + (q.currentIdx + 1) * 0.1, 'slice_precision', [], { cutLines: q.completedLines });
      bounceStage();
      q.currentIdx++;
      syncBoardVisuals();
      if (q.currentIdx >= q.guides.length) {
        q.resolved = true;
        const stepQ = q.misses > 0 ? 'sloppy' : 'perfect';
        if (stepQ === 'perfect') {
          SFX.sweetPerfect(shift.streak);
          flashStageFeedback('RAZOR CLEAN! 🔪', 'perfect');
        }
        setTimeout(() => {
          if (shift && !shift.ended && shift.qte === q) {
            advanceCookStep(stepQ);
          }
        }, 190);
      }
    };

    const toBoardPt = (e) => {
      const rect = board.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * 320,
        y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * 120
      };
    };

    const crossesGuideCorridor = (pts, targetX) => {
      if (!pts || pts.length < 2) return false;
      for (let i = 0; i < pts.length; i++) {
        const pt = pts[i];
        if (pt.y >= 10 && pt.y <= 110 && Math.abs(pt.x - targetX) <= corridorHalf) {
          return true;
        }
      }
      const checkSeg = (a, b) => {
        const dy = b.y - a.y;
        const t = Math.abs(dy) < 0.01 ? 0.5 : Math.max(0, Math.min(1, (60 - a.y) / dy));
        const ix = a.x + (b.x - a.x) * t;
        return Math.abs(ix - targetX) <= corridorHalf;
      };
      if (checkSeg(pts[0], pts[pts.length - 1])) return true;
      for (let i = 1; i < pts.length; i++) {
        if (checkSeg(pts[i - 1], pts[i])) return true;
      }
      return false;
    };

    const getVerticalBounds = (pts) => {
      let minY = Infinity;
      let maxY = -Infinity;
      for (let i = 0; i < pts.length; i++) {
        if (pts[i].y < minY) minY = pts[i].y;
        if (pts[i].y > maxY) maxY = pts[i].y;
      }
      return { minY, maxY, spanY: maxY - minY };
    };

    let dragPts = null;
    let activePointerId = null;
    let swipeCommitted = false;

    board.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (isStepGuarded() || q.resolved) return;
      try { board.setPointerCapture(e.pointerId); } catch (_) {}
      activePointerId = e.pointerId;
      swipeCommitted = false;
      dragPts = [toBoardPt(e)];
      slashGroup.classList.remove('slash-flash');
      slashGroup.classList.add('drawing');
      slashGlow.setAttribute('d', '');
      slashCore.setAttribute('d', '');
    });

    board.addEventListener('pointermove', (e) => {
      if (!dragPts || e.pointerId !== activePointerId || swipeCommitted || q.resolved) return;
      e.preventDefault();
      const pt = toBoardPt(e);
      const prev = dragPts[dragPts.length - 1];
      if (Math.hypot(pt.x - prev.x, pt.y - prev.y) >= 2) {
        dragPts.push(pt);
        setSlashPath(dragPts);
      }
      const { minY, maxY, spanY } = getVerticalBounds(dragPts);
      const seamX = getGuideSeamX(q.currentIdx);
      if (spanY >= 24 && minY <= 72 && maxY >= 48 && crossesGuideCorridor(dragPts, seamX)) {
        swipeCommitted = true;
        commitCut(true, dragPts.slice());
      }
    });

    const endSwipe = (e) => {
      if (!dragPts || e.pointerId !== activePointerId) return;
      e.preventDefault();
      const pt = toBoardPt(e);
      dragPts.push(pt);
      const pts = dragPts;
      dragPts = null;
      activePointerId = null;

      if (swipeCommitted) return;
      if (isStepGuarded() || q.resolved) {
        slashGroup.classList.remove('drawing');
        return;
      }
      const { minY, maxY, spanY } = getVerticalBounds(pts);
      const seamX = getGuideSeamX(q.currentIdx);
      if (spanY >= 16 && minY <= 88 && maxY >= 32 && crossesGuideCorridor(pts, seamX)) {
        commitCut(true, pts);
      } else if (spanY >= 28) {
        commitCut(false, pts);
      } else {
        slashGroup.classList.remove('drawing');
      }
    };

    board.addEventListener('pointerup', endSwipe);
    board.addEventListener('pointercancel', endSwipe);

    document.getElementById('qte-knife-tap-btn').addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (isStepGuarded() || q.resolved) return;
      commitCut(true);
    });
  }

  /* ---- QTE 16: JAPANESE RAMEN BALANCE 2-BEAT COMBO (ramen_balance) ---- */
  function renderRamenBalanceQTE() {
    const q = shift.qte;
    const gLeft = Math.max(0, (q.target - q.goodHalf) * 100);
    const gWidth = Math.min(100 - gLeft, q.goodHalf * 2 * 100);
    const pLeft = Math.max(0, (q.target - q.perfectHalf) * 100);
    const pWidth = Math.min(100 - pLeft, q.perfectHalf * 2 * 100);

    const zone = document.getElementById('shift-qte-zone');
    zone.innerHTML = `
      <div class="qte-prompt-row">
        <div class="qte-instruction">${escapeHtml(q.label)}</div>
        <div class="qte-sub" style="color:#FDE68A;">Noodles: ${escapeHtml(q.targetFirmness)}</div>
      </div>
      <div class="drink-select-row">
        ${NOODLE_FIRMNESS.map((nf) => `
          <button type="button" class="drink-chip ${q.selectedFirmness === nf ? 'selected' : ''}" data-ramen-firm="${escapeHtml(nf)}">
            🍜 ${escapeHtml(nf)}
          </button>
        `).join('')}
      </div>
      <div class="hold-track">
        <div class="hold-band-good" style="left:${gLeft}%;width:${gWidth}%"></div>
        <div class="hold-band-perfect" style="left:${pLeft}%;width:${pWidth}%"></div>
        <div class="hold-fill" id="qte-ramen-fill" style="width:${Math.round(q.fill * 100)}%"></div>
      </div>
      <button class="qte-big-pad qte-hold-pad" id="qte-ramen-btn" type="button">
        <span>🍲 HOLD TO LADLE BROTH</span>
        <small>Pick firmness first, then pour to green</small>
      </button>
    `;

    zone.querySelectorAll('[data-ramen-firm]').forEach((btn) => {
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (!shift || shift.paused || shift.reacting || isStepGuarded() || !shift.qte || shift.qte.type !== 'ramen_balance' || q.resolved) return;
        SFX.unlock();
        SFX.pop(3);
        q.selectedFirmness = btn.getAttribute('data-ramen-firm');
        bounceStage();
        renderRamenBalanceQTE();
      });
    });

    const pourBtn = document.getElementById('qte-ramen-btn');
    const startBroth = (e) => {
      e.preventDefault();
      if (!shift || shift.paused || shift.reacting || isStepGuarded() || !shift.qte || shift.qte.type !== 'ramen_balance' || q.resolved) return;
      SFX.unlock();
      q.holding = true;
      pourBtn.classList.add('holding');
      SFX.pourTick(q.fill);
    };
    const endBroth = (e) => {
      if (e) e.preventDefault();
      if (!shift || !shift.qte || shift.qte.type !== 'ramen_balance' || !q.holding || q.resolved) return;
      q.holding = false;
      pourBtn.classList.remove('holding');
      resolveRamenBalanceQTE();
    };
    pourBtn.addEventListener('pointerdown', startBroth);
    pourBtn.addEventListener('pointerup', endBroth);
    pourBtn.addEventListener('pointercancel', endBroth);
    pourBtn.addEventListener('pointerleave', (e) => {
      if (q.holding && e.buttons === 0) endBroth(e);
    });
  }

  function resolveRamenBalanceQTE() {
    const q = shift.qte;
    if (!q || q.resolved) return;
    q.resolved = true;
    const item = shift.ticket.items[shift.ticket.itemIdx];

    if (q.selectedFirmness !== q.targetFirmness) {
      triggerSloppyMistake('ramen_firmness');
      renderLiveStage(item, Math.max(0.2, q.fill), 'ramen_balance', []);
      advanceCookStep('sloppy');
      return;
    }

    const dist = Math.abs(q.fill - q.target);
    if (dist <= q.perfectHalf) {
      SFX.sweetPerfect(shift.streak);
      renderLiveStage(item, q.target, 'ramen_balance', []);
      bounceStage();
      flashStageFeedback('UMAMI BALANCE! 🍜', 'perfect');
      advanceCookStep('perfect');
    } else if (dist <= q.goodHalf) {
      SFX.sweetGood();
      renderLiveStage(item, q.fill, 'ramen_balance', []);
      bounceStage();
      flashStageFeedback('GOOD BOWL!', 'good');
      advanceCookStep('good');
    } else {
      triggerSloppyMistake('ramen_broth');
      renderLiveStage(item, q.fill, 'ramen_balance', []);
      advanceCookStep('sloppy');
    }
  }

  /* ---- QTE 17: ICE CREAM STRICT SCOOP TOWER ORDER (scoop_tower) ---- */
  function renderScoopTowerQTE() {
    const q = shift.qte;
    const item = shift.ticket.items[shift.ticket.itemIdx];
    const nextIdx = q.stacked.length;

    const blueprintHtml = q.order.map((sc, idx) => {
      const done = idx < nextIdx;
      const isCur = idx === nextIdx;
      const shortName = sc.replace(/ Scoop| Swirl/g, '');
      return `<span class="scoop-step-chip ${done ? 'done' : isCur ? 'current' : ''}">${done ? '✓' : `${idx + 1}.`} ${escapeHtml(shortName)}</span>`;
    }).join('<span class="scoop-arrow">→</span>');

    const zone = document.getElementById('shift-qte-zone');
    zone.innerHTML = `
      <div class="qte-prompt-row">
        <div class="qte-instruction">${escapeHtml(q.label)} (Bottom → Top)</div>
        <div class="qte-sub">${nextIdx} / ${q.order.length}</div>
      </div>
      <div class="scoop-blueprint">${blueprintHtml}</div>
      <div class="build-grid">
        ${q.pool.map((flavor) => {
          const color = ING_COLORS[flavor] || '#F472B6';
          return `
            <button type="button" class="ing-pill scoop-pill" data-scoop-flavor="${escapeHtml(flavor)}">
              <span style="display:flex;align-items:center;gap:6px;min-width:0;overflow:hidden;">
                <span class="ing-dot" style="background:${color}"></span>
                <span class="ing-label-text" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(flavor)}</span>
              </span>
              <span class="ing-count">🍨</span>
            </button>
          `;
        }).join('')}
      </div>
    `;

    zone.querySelectorAll('[data-scoop-flavor]').forEach((btn) => {
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (!shift || shift.paused || shift.reacting || isStepGuarded() || !shift.qte || shift.qte.type !== 'scoop_tower' || q.resolved) return;
        SFX.unlock();
        const flavor = btn.getAttribute('data-scoop-flavor');
        const expected = q.order[q.stacked.length];
        activateIceCreamMeltIfApplicable();
        q.stacked.push(flavor);
        if (normalizeIng(flavor) !== normalizeIng(expected)) {
          q.wrongOrder = true;
          triggerSloppyMistake('scoop_order');
        } else {
          SFX.scoopPop(q.stacked.length);
        }
        renderLiveStage(item, q.stacked.length / q.order.length, 'scoop_tower', q.stacked);
        bounceStage();
        if (q.stacked.length >= q.order.length) {
          q.resolved = true;
          const stepQ = q.wrongOrder ? 'sloppy' : 'perfect';
          if (stepQ === 'perfect') {
            SFX.sweetPerfect(shift.streak);
            flashStageFeedback('TOWER STACKED! 🍦', 'perfect');
          }
          advanceCookStep(stepQ);
        } else {
          renderScoopTowerQTE();
        }
      });
    });
  }

  /* ---- QTE 18: ICE CREAM SWIRL / FLOAT FOAM CAP (swirl_cap) ---- */
  function renderSwirlCapQTE() {
    const q = shift.qte;
    const gLeft = Math.max(0, (q.target - q.goodHalf) * 100);
    const gWidth = Math.min(100 - gLeft, q.goodHalf * 2 * 100);
    const pLeft = Math.max(0, (q.target - q.perfectHalf) * 100);
    const pWidth = Math.min(100 - pLeft, q.perfectHalf * 2 * 100);

    const zone = document.getElementById('shift-qte-zone');
    zone.innerHTML = `
      <div class="qte-prompt-row">
        <div class="qte-instruction">${escapeHtml(q.label)}</div>
        <div class="qte-sub" style="color:#7DD3FC;">Stop before Rim Eruption!</div>
      </div>
      <div class="hold-track swirl-track">
        <div class="hold-band-good" style="left:${gLeft}%;width:${gWidth}%"></div>
        <div class="hold-band-perfect" style="left:${pLeft}%;width:${pWidth}%"></div>
        <div class="swirl-danger-cap"></div>
        <div class="hold-fill swirl-fill" id="qte-swirl-fill" style="width:0%"></div>
      </div>
      <button class="qte-big-pad qte-hold-pad" id="qte-swirl-btn" type="button">
        <span>🍦 HOLD TO SWIRL / CAP FOAM</span>
        <small>Release cleanly inside green peak</small>
      </button>
    `;

    const btn = document.getElementById('qte-swirl-btn');
    const startSwirl = (e) => {
      e.preventDefault();
      if (!shift || shift.paused || shift.reacting || isStepGuarded() || !shift.qte || shift.qte.type !== 'swirl_cap' || q.resolved) return;
      SFX.unlock();
      activateIceCreamMeltIfApplicable();
      q.holding = true;
      btn.classList.add('holding');
      SFX.pourTick(q.fill);
    };
    const endSwirl = (e) => {
      if (e) e.preventDefault();
      if (!shift || !shift.qte || shift.qte.type !== 'swirl_cap' || !q.holding || q.resolved) return;
      q.holding = false;
      btn.classList.remove('holding');
      resolveSwirlCapQTE();
    };
    btn.addEventListener('pointerdown', startSwirl);
    btn.addEventListener('pointerup', endSwirl);
    btn.addEventListener('pointercancel', endSwirl);
    btn.addEventListener('pointerleave', (e) => {
      if (q.holding && e.buttons === 0) endSwirl(e);
    });
  }

  function resolveSwirlCapQTE() {
    const q = shift.qte;
    if (!q || q.resolved) return;
    q.resolved = true;
    const item = shift.ticket.items[shift.ticket.itemIdx];
    const dist = Math.abs(q.fill - q.target);
    if (q.fill >= 0.98) {
      triggerSloppyMistake('swirl_erupt');
      renderLiveStage(item, 1, 'swirl_cap', []);
      advanceCookStep('sloppy');
    } else if (dist <= q.perfectHalf) {
      SFX.sweetPerfect(shift.streak);
      renderLiveStage(item, q.target, 'swirl_cap', []);
      bounceStage();
      flashStageFeedback('VELVET PEAK! 🍦', 'perfect');
      advanceCookStep('perfect');
    } else if (dist <= q.goodHalf) {
      SFX.sweetGood();
      renderLiveStage(item, q.fill, 'swirl_cap', []);
      bounceStage();
      flashStageFeedback('NICE SWIRL!', 'good');
      advanceCookStep('good');
    } else {
      triggerSloppyMistake(q.fill > q.target ? 'swirl_erupt' : 'swirl_flat');
      renderLiveStage(item, q.fill, 'swirl_cap', []);
      advanceCookStep('sloppy');
    }
  }

  /* ---- QTE 7: SERVE (320ms Ghost-Tap Guard + Finished Dish Reveal + Tier 2+ Table X!) ---- */
  function initServeStep() {
    armStepGuard(320);
    if (shift && shift.tableRunHandle) {
      shift.tableRunHandle.destroy();
      shift.tableRunHandle = null;
    }
    const t = shift.ticket;
    shift.qte = { type: 'serve', served: false };
    const anySloppy = t.items.some((it) => it.quality === 'sloppy') || t.mistakes > 0;
    syncStageBackdrop(shift.slot.tier, anySloppy);

    const useTableRun = !!(CHORES && CHORES.shouldUseTableRun(shift.slot, shift.gridEval));
    const waiterActive = !!(shift.slot.tier >= 2 && CHORES && CHORES.isStaffOnDuty(shift.slot, 'waiter'));
    const waiterTable = waiterActive ? CHORES.getWaiterTableNumber(shift.slot.tier) : null;

    document.getElementById('stage-dish-name').textContent = useTableRun
      ? 'Order Up! Run to Dining Table'
      : 'Order Up! Ready to Pass';
    document.getElementById('stage-step-pill').textContent = `${t.items.length} item${t.items.length > 1 ? 's' : ''}`;

    const traySize = t.items.length === 1 ? 124 : t.items.length === 2 ? 96 : 76;
    const stageEl = document.getElementById('shift-cook-stage');
    if (stageEl) stageEl.classList.remove('is-grounded-build');
    const wrap = document.getElementById('stage-visual-wrap');
    wrap.classList.remove('is-grounded-build');
    wrap.innerHTML = `<div class="stage-tray-row serve-reveal-row">${t.items.map((it) => renderDishVisual(it.dish.id, { mode: 'finished', size: traySize, tier: shift.slot.tier, flaw: it.flaw, reveal: true })).join('')}</div>`;
    bounceStage();

    const zone = document.getElementById('shift-qte-zone');

    // Tier 2+ without active Waiter: mount interactive "Table X!" portrait floorplan drop-off
    if (useTableRun) {
      shift.tableRunHandle = CHORES.mountTableRun({
        zoneEl: zone,
        tier: shift.slot.tier,
        gridEval: shift.gridEval,
        isStepGuarded: () => isStepGuarded(),
        isPaused: () => !shift || shift.paused || shift.reacting,
        SFX,
        onComplete: (deliveryResult) => {
          if (!shift || !shift.qte || shift.qte.served) return;
          shift.qte.served = true;
          shift.tableRunHandle = null;
          SFX.unlock();
          completeTicketServe(deliveryResult);
        }
      });
      return;
    }

    const waiterBadgeHtml = waiterActive
      ? `<div class="waiter-run-badge">🛎️ Waiter running it to Table ${waiterTable}!</div>`
      : '';

    zone.innerHTML = `
      <div class="serve-tray-box" id="serve-swipe-area">
        ${waiterBadgeHtml}
        <div class="swipe-hint">▲ Swipe Up OR Tap Bell to Serve ▲</div>
        <button class="qte-big-pad qte-serve-pad" id="qte-serve-btn" type="button">
          <span>🔔 DING! SERVE</span>
          <small>${waiterActive ? `Waiter handles Table ${waiterTable} drop-off` : 'Slide tray up or tap to ring bell'}</small>
        </button>
      </div>
    `;

    const btn = document.getElementById('qte-serve-btn');
    const swipeArea = document.getElementById('serve-swipe-area');
    let startY = null;
    let swiped = false;

    const fireServe = () => {
      if (!shift || shift.paused || shift.reacting || isStepGuarded() || !shift.qte || shift.qte.served) return;
      shift.qte.served = true;
      SFX.unlock();
      completeTicketServe(waiterActive ? { outcome: 'waiter', tableNum: waiterTable } : null);
    };

    swipeArea.addEventListener('pointerdown', (e) => {
      if (isStepGuarded()) {
        e.preventDefault();
        startY = null;
        return;
      }
      startY = e.clientY;
      swiped = false;
    });
    swipeArea.addEventListener('pointermove', (e) => {
      if (startY === null || swiped || isStepGuarded()) return;
      const dy = startY - e.clientY;
      if (dy > 10) {
        btn.style.transform = `translateY(${-Math.min(28, dy * 0.45)}px)`;
      }
      if (dy >= 46) {
        swiped = true;
        btn.style.transform = 'translateY(-36px)';
        fireServe();
      }
    });
    swipeArea.addEventListener('pointerup', (e) => {
      if (isStepGuarded()) {
        e.preventDefault();
        startY = null;
        return;
      }
      startY = null;
      if (!swiped) btn.style.transform = '';
    });
    btn.addEventListener('pointerdown', (e) => {
      if (isStepGuarded()) {
        e.preventDefault();
      }
    });
    btn.addEventListener('pointerup', (e) => {
      if (isStepGuarded()) {
        e.preventDefault();
      }
    });
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (isStepGuarded()) return;
      if (!swiped) fireServe();
    });
  }

  function downgradeQuality(q) {
    if (q === 'perfect') return 'good';
    return 'sloppy';
  }

  function completeTicketServe(deliveryResult = null) {
    const t = shift.ticket;
    const slot = shift.slot;
    const evt = shift.evt;
    if (!deliveryResult || deliveryResult.outcome === 'waiter') {
      SFX.bell();
    }

    const anySloppy = t.items.some((it) => it.quality === 'sloppy') || t.mistakes > 0;
    const allPerfect = !anySloppy && t.items.every((it) => it.quality === 'perfect');
    let quality = anySloppy ? 'sloppy' : (allPerfect ? 'perfect' : 'good');
    let forceResetStreak = false;

    if (deliveryResult && deliveryResult.outcome === 'wrong_table') {
      quality = downgradeQuality(quality);
      forceResetStreak = true;
      if (!t.flaws.includes('Wrong Table')) t.flaws.unshift('Wrong Table');
    } else if (deliveryResult && deliveryResult.outcome === 'chilly') {
      quality = downgradeQuality(quality);
      if (!t.flaws.includes('Chilly Plate')) t.flaws.push('Chilly Plate');
    }

    const ratio = Math.max(0, Math.min(1, t.patience / t.maxPatience));
    const pt = getPatienceTier(ratio);

    if (quality === 'sloppy' || forceResetStreak) {
      shift.streak = 0;
    } else {
      shift.streak++;
      if (shift.streak > shift.bestStreak) shift.bestStreak = shift.streak;
    }

    // Payout math: Sloppy ALWAYS pays 100% base price
    let baseTotal = 0;
    let specialExtra = 0;
    for (const it of t.items) {
      let price = getDishPrice(it.dish, slot);
      if ((it.dish.type === 'main' || it.dish.type === 'secret') && evt.baseBonus > 0) {
        price = Math.round(price * (1 + evt.baseBonus));
      }
      baseTotal += price;
      if (it.isSpecial && quality !== 'sloppy') {
        specialExtra += Math.round(price * 0.35);
      }
      if (!shift.servedDishIds.includes(it.dish.id)) {
        shift.servedDishIds.push(it.dish.id);
      }
    }
    if (t.items.length >= 2 && evt.id === 'office_catering') {
      baseTotal = Math.round(baseTotal * 1.2);
    }

    let tipTotal = 0;
    let secretExtra = 0;
    let brainFreezeBonus = 0;
    let spotlessBonus = 0;
    if (quality !== 'sloppy') {
      const qualFactor = quality === 'perfect' ? 0.34 : 0.22;
      const archTip = t.isCritic ? 1.5 : (t.archetype ? t.archetype.tipMult : 1.0);
      const streakMult = 1 + getStreakBonusPct() / 100;
      const eventTipBonus = (pt.name === 'BLAZING' || evt.id === 'date_night') ? (1 + (evt.blazingTipBonus || 0)) : 1.0;
      const forecastTipMult = 1 + ((shift.forecast && shift.forecast.tipBonus) || 0);
      tipTotal = Math.round(baseTotal * qualFactor * pt.mult * archTip * streakMult * eventTipBonus * forecastTipMult);

      // Spotless Open (+20% 1st ticket tip)
      if (shift.spotlessOpen && !shift.spotlessUsed) {
        spotlessBonus = Math.max(1, Math.round(tipTotal * 0.20));
        tipTotal += spotlessBonus;
      }

      // Ice Cream Brain-Freeze Fresh mini tip bonus (<50% melt)
      if (shift.cuisine.id === 'icecream' && (t.melt || 0) < 0.50) {
        brainFreezeBonus = Math.max(2, Math.round(baseTotal * 0.15));
        tipTotal += brainFreezeBonus;
      }

      // +50% Hooked 'Em Up Secret Order Tip Bonus
      if (t.isSecret) {
        secretExtra = Math.max(Math.round(baseTotal * 0.50), Math.round(tipTotal * 0.50));
      }
    }
    if (shift.spotlessOpen && !shift.spotlessUsed) {
      shift.spotlessUsed = true;
    }

    // Secret Menu permanent discovery on Good or Perfect serve
    let discoveredSecretNow = null;
    if (t.isSecret && t.secretDish && quality !== 'sloppy') {
      slot.stats.secretsServed = (slot.stats.secretsServed || 0) + 1;
      if (!slot.secretMenuFound.includes(t.secretDish.id)) {
        slot.secretMenuFound.push(t.secretDish.id);
        shift.newSecretsDiscovered.push(t.secretDish);
        discoveredSecretNow = t.secretDish;
        saveState();
        SFX.secretChime();
      }
    }

    // Critic & Customer Quotes (with targeted cuisine-spin, wrong-table & dirty-bathroom roasts)
    let quote = '';
    if (t.isCritic) {
      const passed = quality !== 'sloppy';
      quote = passed ? t.critic.pass : t.critic.fail;
      if (passed) {
        tipTotal += Math.round(baseTotal * 0.8);
      }
      if (shift.dirtyBathroom && CHORES) {
        const bathRoast = CHORES.getBathroomRoast();
        quote = `${quote} ${bathRoast}`;
        tipTotal = Math.max(0, Math.round(tipTotal * 0.78));
        shift.bathroomRoastApplied = true;
      }
      shift.criticResult = {
        passed,
        critic: t.critic,
        quote,
        targetTier: shift.criticInfo.nextTier,
        bathroomRoast: shift.bathroomRoastApplied
      };
    } else if (deliveryResult && deliveryResult.outcome === 'wrong_table') {
      quote = deliveryResult.roast || 'Wrong table! Someone else just stole their dinner, chef!';
    } else if (quality === 'sloppy') {
      const firstKey = t.flawKeys[0];
      if (firstKey && SPECIFIC_ROASTS[firstKey]) {
        quote = pickRandom(SPECIFIC_ROASTS[firstKey]);
      } else {
        quote = pickRandom(t.archetype.sloppy);
      }
    } else {
      quote = pickRandom(t.archetype[quality]);
    }

    shift.ticketsServed++;
    shift.dishesServed += t.items.length;
    if (quality === 'perfect') shift.perfects++;
    else if (quality === 'good') shift.goods++;
    else shift.sloppies++;

    shift.baseCash += baseTotal;
    shift.tipCash += tipTotal;
    shift.specialBonusCash += specialExtra;
    shift.secretBonusCash += secretExtra;

    if (quality !== 'sloppy' && !forceResetStreak) {
      SFX.cash(shift.streak);
    } else {
      SFX.sloppy();
    }
    updateShiftHud();

    // Reaction Banner (with compact 1:1 thumbnail of the served dish!)
    shift.reacting = true;
    const banner = document.getElementById('shift-reaction-banner');
    const card = document.getElementById('shift-reaction-card');
    card.className = `reaction-card ${quality}`;

    const badgeText = t.isCritic
      ? (quality === 'sloppy' ? 'CRITIC UNIMPRESSED!' : '★ CRITIC PASSED! ★')
      : (deliveryResult && deliveryResult.outcome === 'wrong_table')
        ? `WRONG TABLE! (${quality.toUpperCase()})`
        : (quality === 'perfect' ? 'PERFECT SERVE!' : quality === 'good' ? 'GOOD SERVE!' : `SLOPPY (${t.flaws[0] || 'Messy'})`);

    document.getElementById('react-badge').textContent = badgeText;
    document.getElementById('react-avatar').innerHTML = renderCustomerPortrait(t.appearance, quality);

    const primaryItem = t.items[0];
    const thumbEl = document.getElementById('react-dish-thumb');
    if (thumbEl && primaryItem) {
      thumbEl.innerHTML = renderDishVisual(primaryItem.dish.id, {
        mode: 'finished',
        size: 60,
        tier: slot.tier,
        flaw: quality === 'sloppy' ? (primaryItem.flaw || t.flaws[0] || 'Sloppy') : null
      });
    }

    const secretPill = document.getElementById('react-secret-pill');
    if (discoveredSecretNow) {
      secretPill.textContent = `🔮 SECRET DISCOVERED: ${discoveredSecretNow.name}!`;
      secretPill.style.display = 'inline-block';
    } else if (t.isSecret && quality !== 'sloppy') {
      secretPill.textContent = '🔮 HOOKED \'EM UP! +50% TIP BONUS';
      secretPill.style.display = 'inline-block';
    } else {
      secretPill.style.display = 'none';
    }

    const bonusPill = document.getElementById('react-bonus-pill');
    if (bonusPill) {
      const notes = [];
      if (spotlessBonus > 0) notes.push(`✨ Spotless Open (+$${spotlessBonus})`);
      if (deliveryResult && deliveryResult.outcome === 'hot') notes.push('🔥 Piping Hot!');
      else if (deliveryResult && deliveryResult.outcome === 'chilly') notes.push('❄️ Arrived Chilly (-1 tier)');
      else if (deliveryResult && deliveryResult.outcome === 'waiter') notes.push(`🛎️ Waiter → T${deliveryResult.tableNum}`);
      if (brainFreezeBonus > 0) notes.push(`❄️ Brain-Freeze (+$${brainFreezeBonus})`);
      else if (shift.cuisine.id === 'japanese' && shift.streak >= 5 && quality !== 'sloppy') notes.push('✨ Omakase Streak');

      if (notes.length > 0) {
        bonusPill.textContent = notes.join(' · ');
        bonusPill.style.display = 'inline-block';
      } else {
        bonusPill.style.display = 'none';
      }
    }

    document.getElementById('react-quote').textContent = `“${quote}”`;
    const totalTicketCash = baseTotal + tipTotal + specialExtra + secretExtra;
    document.getElementById('react-payout').innerHTML = `
      <span style="color:#15803D;">+$${totalTicketCash}</span>
      <span style="color:#685A50;">(Base $${baseTotal}${tipTotal ? ` + Tip $${tipTotal}` : ''}${specialExtra ? ` + ★$${specialExtra}` : ''}${secretExtra ? ` + 🔮$${secretExtra}` : ''})</span>
    `;
    document.getElementById('react-next-btn').textContent = shift.lastTicketMode ? 'Close Register & View Receipt →' : 'Next Ticket →';
    banner.classList.add('active');

    clearTimeout(shift.autoNextTimer);
    if (!t.isCritic && !discoveredSecretNow) {
      shift.autoNextTimer = setTimeout(() => {
        if (shift && shift.reacting) proceedAfterReaction();
      }, 1700);
    }
  }

  function proceedAfterReaction() {
    if (!shift || !shift.reacting) return;
    clearTimeout(shift.autoNextTimer);
    shift.reacting = false;
    document.getElementById('shift-reaction-banner').classList.remove('active');

    if (shift.lastTicketMode || shift.ticketsServed >= shift.totalTickets) {
      finishShift();
    } else {
      spawnNextTicket();
    }
  }

  function shiftLoop(ts) {
    if (!shift) return;
    const rawDt = (ts - shift.lastTs) / 1000;
    shift.lastTs = ts;
    const dt = Math.min(0.08, Math.max(0, rawDt));

    if (!shift.paused && !shift.reacting) {
      // 1. Forgiving Per-Order Pace Bar (~30% slower drain; zero rage-quits)
      if (shift.ticket && shift.ticket.patience > 0) {
        shift.ticket.patience = Math.max(0, shift.ticket.patience - dt * PATIENCE_DRAIN_MULT);
      }

      // 1b. "In the Weeds" Bonus-Order Knock (never touches guaranteed Base Orders)
      if (shift.ticket && !shift.ticket.inTheWeedsTriggered) {
        const pRatio = shift.ticket.patience / Math.max(1, shift.ticket.maxPatience);
        if (pRatio < 0.15) {
          shift.ticket.inTheWeedsTriggered = true;
          if (shift.bonusOrdersRemaining > 0 && shift.totalTickets > shift.currentTicketNum) {
            shift.bonusOrdersRemaining -= 1;
            shift.bonusOrdersLost += 1;
            shift.totalTickets -= 1;
            if (shift.currentTicketNum >= shift.totalTickets) {
              shift.lastTicketMode = true;
            }
            SFX.weedsGroan();
            showToast('⚠️ In the Weeds! A walk-in left (-1 Bonus Order)');
          }
        }
      }

      // 2b. Ice Cream Shop Live Melt Clock
      if (shift.cuisine && shift.cuisine.id === 'icecream' && shift.ticket && shift.ticket.meltActive && shift.ticket.melt < 1) {
        const dur = shift.ticket.meltDurationSec || 25;
        shift.ticket.melt = Math.min(1, shift.ticket.melt + dt / dur);
        if (shift.ticket.melt >= 0.70 && shift.ticket.melt < 1 && ts - (shift.ticket.lastMeltTickSound || 0) > 1650) {
          shift.ticket.lastMeltTickSound = ts;
          SFX.meltDrip();
        }
        if (shift.ticket.melt >= 1 && !shift.ticket.meltedSloppy) {
          shift.ticket.meltedSloppy = true;
          triggerSloppyMistake('ice_melted');
        }
      }

      // 3. Active QTE animations
      const q = shift.qte;
      if (q && q.type === 'sweetspot' && !q.locked) {
        q.pos += q.dir * q.speed * dt;
        if (q.pos >= 1) {
          q.pos = 1;
          q.dir = -1;
        } else if (q.pos <= 0) {
          q.pos = 0;
          q.dir = 1;
        }
        const needle = document.getElementById('qte-sweet-needle');
        if (needle) needle.style.left = `${(q.pos * 100).toFixed(2)}%`;
      } else if (q && q.type === 'hold' && q.holding && !q.resolved) {
        q.fill += q.rate * dt;
        const fillEl = document.getElementById('qte-hold-fill');
        if (fillEl) fillEl.style.width = `${Math.min(100, q.fill * 100).toFixed(1)}%`;
        if (ts - q.lastPourSound > 130) {
          q.lastPourSound = ts;
          SFX.pourTick(Math.min(1, q.fill));
          const item = shift.ticket.items[shift.ticket.itemIdx];
          renderLiveStage(item, Math.min(1, q.fill), 'hold', []);
        }
        if (q.fill >= 1.0) {
          q.fill = 1.0;
          q.holding = false;
          resolveHoldQTE();
        }
      } else if (q && q.type === 'drink' && q.holding && !q.resolved) {
        const effRate = getDrinkEffectiveRate(q);
        q.fill += effRate * dt;
        const fillEl = document.getElementById('qte-drink-fill');
        if (fillEl) fillEl.style.width = `${Math.min(100, q.fill * 100).toFixed(1)}%`;
        if (ts - q.lastPourSound > 125) {
          q.lastPourSound = ts;
          SFX.pourTick(Math.min(1, q.fill));
          const item = shift.ticket.items[shift.ticket.itemIdx];
          renderLiveStage(item, Math.min(1, q.fill), 'drink', [], {
            drinkColor: q.selectedFlavor ? q.selectedFlavor.color : (q.targetFlavor ? q.targetFlavor.color : null),
            drinkFoam: q.selectedFlavor ? q.selectedFlavor.foam : (q.targetFlavor ? q.targetFlavor.foam : null),
            drinkIce: q.selectedIce || 'No Ice'
          });
        }
        if (q.fill >= 1.0) {
          q.fill = 1.0;
          q.holding = false;
          resolveDrinkQTE();
        }
      } else if (q && q.type === 'temp' && q.holding && !q.resolved) {
        q.pos += q.rate * dt;
        const needle = document.getElementById('qte-temp-needle');
        if (needle) needle.style.left = `${Math.min(100, q.pos * 100).toFixed(2)}%`;
        if (ts - q.lastSearSound > 125) {
          q.lastSearSound = ts;
          SFX.sizzleRamp(Math.min(1, q.pos));
          const item = shift.ticket.items[shift.ticket.itemIdx];
          renderLiveStage(item, Math.min(1, q.pos), 'temp', []);
        }
        if (q.pos >= 1.0) {
          q.pos = 1.0;
          q.holding = false;
          resolveTempQTE();
        }
      } else if (q && q.type === 'bake' && q.holding && !q.resolved) {
        q.pos += q.rate * dt;
        const needle = document.getElementById('qte-bake-needle');
        if (needle) needle.style.left = `${Math.min(100, q.pos * 100).toFixed(2)}%`;
        if (ts - q.lastSound > 130) {
          q.lastSound = ts;
          SFX.ovenCrackle(Math.min(1, q.pos));
          const item = shift.ticket.items[shift.ticket.itemIdx];
          renderLiveStage(item, Math.min(1, q.pos), 'bake', []);
        }
        if (q.pos >= 1.0) {
          q.pos = 1.0;
          q.holding = false;
          resolveBakeQTE();
        }
      } else if (q && q.type === 'saywhen' && !q.resolved) {
        if (q.holding) {
          q.fill = Math.min(1.0, q.fill + q.rate * dt);
          const fillEl = document.getElementById('qte-saywhen-fill');
          if (fillEl) fillEl.style.width = `${Math.min(100, q.fill * 100).toFixed(1)}%`;
          if (ts - q.lastSound > 115) {
            q.lastSound = ts;
            SFX.cheeseGrate();
            const item = shift.ticket.items[shift.ticket.itemIdx];
            renderLiveStage(item, q.fill, 'saywhen', []);
          }
          if (!q.whenTriggered && q.fill >= q.targetFill) {
            q.whenTriggered = true;
            q.whenTriggeredAt = performance.now();
            SFX.whenDing();
            const bub = document.getElementById('qte-when-bubble');
            if (bub) {
              bub.textContent = '🗣️ “WHEN!!”';
              bub.classList.add('active-when');
            }
            const stopBtn = document.getElementById('qte-saywhen-stop');
            if (stopBtn) stopBtn.style.display = 'flex';
          }
          if (q.fill >= 1.0 || (q.whenTriggered && (performance.now() - q.whenTriggeredAt) > 1350)) {
            q.holding = false;
            resolveSayWhenQTE(true);
          }
        }
      } else if (q && q.type === 'fold' && q.style === 'quesadilla' && q.holding && !q.resolved) {
        q.fill += q.rate * dt;
        const fillEl = document.getElementById('qte-fold-fill');
        if (fillEl) fillEl.style.width = `${Math.min(100, q.fill * 100).toFixed(1)}%`;
        if (ts - q.lastSound > 130) {
          q.lastSound = ts;
          SFX.sizzleRamp(Math.min(1, q.fill));
          const item = shift.ticket.items[shift.ticket.itemIdx];
          renderLiveStage(item, Math.min(1, q.fill), 'fold', []);
        }
        if (q.fill >= 1.0) {
          q.fill = 1.0;
          q.holding = false;
          resolveFoldPressQTE();
        }
      } else if (q && q.type === 'ramen_balance' && q.holding && !q.resolved) {
        q.fill += q.rate * dt;
        const fillEl = document.getElementById('qte-ramen-fill');
        if (fillEl) fillEl.style.width = `${Math.min(100, q.fill * 100).toFixed(1)}%`;
        if (ts - q.lastSound > 130) {
          q.lastSound = ts;
          SFX.pourTick(Math.min(1, q.fill));
          const item = shift.ticket.items[shift.ticket.itemIdx];
          renderLiveStage(item, Math.min(1, q.fill), 'ramen_balance', []);
        }
        if (q.fill >= 1.0) {
          q.fill = 1.0;
          q.holding = false;
          resolveRamenBalanceQTE();
        }
      } else if (q && q.type === 'swirl_cap' && q.holding && !q.resolved) {
        q.fill += q.rate * dt;
        const fillEl = document.getElementById('qte-swirl-fill');
        if (fillEl) fillEl.style.width = `${Math.min(100, q.fill * 100).toFixed(1)}%`;
        if (ts - q.lastSound > 125) {
          q.lastSound = ts;
          SFX.pourTick(Math.min(1, q.fill));
          const item = shift.ticket.items[shift.ticket.itemIdx];
          renderLiveStage(item, Math.min(1, q.fill), 'swirl_cap', []);
        }
        if (q.fill >= 1.0) {
          q.fill = 1.0;
          q.holding = false;
          resolveSwirlCapQTE();
        }
      }

      updateShiftHud();
    }

    shift.rafId = requestAnimationFrame(shiftLoop);
  }

  function stopShiftEngine() {
    SFX.stopAll();
    if (shift) {
      if (shift.rafId) cancelAnimationFrame(shift.rafId);
      clearTimeout(shift.autoNextTimer);
      if (shift.tableRunHandle) {
        try { shift.tableRunHandle.destroy(); } catch (_) {}
        shift.tableRunHandle = null;
      }
    }
  }

  function computeShiftStarGain(s) {
    const tierCap = TIER_STAR_CAPS[s.slot.tier] || 0.08;
    if (s.ticketsServed === 0) return 0;

    const perfectRatio = s.perfects / s.ticketsServed;
    const cleanRatio = (s.perfects + s.goods) / s.ticketsServed;
    const sloppyRatio = s.sloppies / s.ticketsServed;

    // Sloppy shifts earn minimal/zero gain or a slight dip
    if (sloppyRatio >= 0.5) {
      const dip = -Math.min(0.05, Math.round((sloppyRatio - 0.35) * 0.08 * 100) / 100);
      return dip;
    }

    const volumeFactor = Math.min(1, s.ticketsServed / 4);
    const streakBoost = 1 + Math.min(0.28, s.bestStreak * 0.035);
    const qualityScore = (perfectRatio * 0.78 + cleanRatio * 0.22) * streakBoost * (s.evt.starMult || 1.0) - sloppyRatio * 0.65;
    const clampedFactor = Math.max(0, Math.min(1, qualityScore)) * volumeFactor;

    let gain = tierCap * clampedFactor;
    if (s.criticResult && s.criticResult.passed) {
      gain = Math.min(tierCap, gain + 0.02);
    }
    if (s.bathroomRoastApplied) {
      gain = Math.max(0, gain - 0.02);
    }
    return Math.round(gain * 100) / 100;
  }

  function finishShift() {
    if (!shift) return;
    stopShiftEngine();

    const s = shift;
    shift = null;
    const slot = s.slot;
    const cuisine = s.cuisine;
    const gridEval = s.gridEval || (GRID ? GRID.evaluate(slot) : null);

    // Hand off shift close to Closing Time Checklist (optional chores; skip anytime)
    if (CHORES && typeof CHORES.openClosingModal === 'function') {
      CHORES.openClosingModal({
        slot,
        cuisine,
        gridEval,
        SFX,
        onFinish: (closingSummary) => {
          finalizeShiftReceipt(s, closingSummary);
        }
      });
    } else {
      finalizeShiftReceipt(s, null);
    }
  }

  function finalizeShiftReceipt(s, closingSummary) {
    const slot = s.slot;
    const cuisine = s.cuisine;
    const gridEval = s.gridEval || (GRID ? GRID.evaluate(slot) : null);
    const totalEarned = Math.round(s.baseCash + s.tipCash + s.specialBonusCash + s.secretBonusCash);
    const tableTips = Math.max(0, Math.round((closingSummary && closingSummary.tableTipsEarned) || 0));
    const supplySpend = Math.round((slot.market && slot.market.shiftSupplySpend) || 0);
    const oldStars = slot.starRating;
    const shiftStarGain = computeShiftStarGain(s);
    const newStars = Math.min(5.0, Math.max(1.0, Math.round((oldStars + shiftStarGain) * 100) / 100));

    // Run overnight cold-chain freshness decay & spoilage check
    const spoilage = MARKET ? MARKET.runOvernightSpoilage(slot, gridEval) : null;
    if (spoilage && spoilage.totalSpoiled > 0) {
      SFX.spoilThud();
    }

    slot.cash += totalEarned + tableTips;
    // Settle Staff Brigade daily shift payroll (clamped >= $0; excess covered from tip jar)
    const payrollInfo = CHORES ? CHORES.settleShiftPayroll(slot) : { totalWage: 0, paidFromCash: 0, tipJarCovered: 0, onDutyList: [] };

    slot.starRating = newStars;
    slot.day += 1;
    slot.todayEventId = rollNextEvent(slot.todayEventId);
    if (MARKET) {
      MARKET.rollDailyMarket(slot, cuisine.id, gridEval, true);
    }
    slot.stats.dishesServed += s.dishesServed;
    slot.stats.ticketsServed += s.ticketsServed;
    slot.stats.perfects += s.perfects;
    slot.stats.goods += s.goods;
    slot.stats.sloppies += s.sloppies;
    slot.stats.totalEarned += totalEarned + tableTips;
    if (totalEarned + tableTips > slot.stats.bestShiftCash) slot.stats.bestShiftCash = totalEarned + tableTips;
    if (s.bestStreak > slot.stats.bestStreak) slot.stats.bestStreak = s.bestStreak;

    if (s.criticResult && s.criticResult.passed) {
      slot.stats.criticsPassed++;
      if (s.criticResult.targetTier <= 5) {
        slot.criticPassedTier = Math.max(slot.criticPassedTier, s.criticResult.targetTier);
      } else {
        slot.goldenSeal = true;
      }
      SFX.upgrade();
    }

    saveState();

    // Compact 1:1 Dish Highlights Strip in Shift Summary
    const highlightIds = s.servedDishIds.slice(0, 4);
    const dishesStripHtml = highlightIds.length > 0
      ? `<div class="receipt-dishes-strip">${highlightIds.map((id) => renderDishVisual(id, { mode: 'finished', size: 54 })).join('')}</div>`
      : '';

    let criticBox = '';
    if (s.criticResult) {
      const cr = s.criticResult;
      criticBox = `
        <div class="critic-review-box">
          <div style="font-weight:900;font-size:0.86rem;color:#78350F;margin-bottom:4px;">
            ${cr.passed ? '🏆 CRITIC REVIEW PASSED!' : '📝 CRITIC REVIEW: TRY AGAIN NEXT SHIFT'}
          </div>
          <div style="font-size:0.8rem;color:#4B320A;margin-bottom:5px;">
            <strong>${escapeHtml(cr.critic.name)}:</strong> “${escapeHtml(cr.quote)}”
          </div>
          ${cr.passed
            ? `<div style="font-size:0.76rem;font-weight:800;color:#15803D;">${cr.targetTier <= 5 ? `✓ Critic approved for Tier ${cr.targetTier}! Check Kitchen tab milestones.` : '👑 Golden Order Up Seal earned!'}</div>`
            : `<div style="font-size:0.74rem;color:#685A50;">No harsh penalty — ${escapeHtml(cr.critic.name)} will return tomorrow!</div>`
          }
        </div>
      `;
    }

    let secretBox = '';
    if (s.newSecretsDiscovered.length > 0) {
      const names = s.newSecretsDiscovered.map((sd) => sd.name).join(', ');
      secretBox = `<div class="secret-summary-box">🔮 New Secret Menu Unlocked: ${escapeHtml(names)}! View in Menu tab.</div>`;
    }

    const soldOutBannerHtml = s.soldOutEarly
      ? `<div class="receipt-soldout-banner">🎉 SOLD OUT! Closing Early — 100% of earnings &amp; stars kept!</div>`
      : '';

    const pnlHtml = CHORES
      ? CHORES.renderReceiptPnL({
          grossRevenue: totalEarned,
          supplySpend,
          payrollInfo,
          tableTips,
          spoilage,
          cuisineId: cuisine.id,
          marketApi: MARKET,
          closingSummary
        })
      : (MARKET
          ? MARKET.renderReceiptPnL(totalEarned, supplySpend, spoilage, cuisine.id)
          : `<div class="receipt-line total"><span>SHIFT TOTAL</span><span>+$${totalEarned}</span></div>`);

    const starDiff = Math.round((newStars - oldStars) * 100) / 100;
    const starDiffStr = starDiff >= 0 ? `+${starDiff.toFixed(2)}` : starDiff.toFixed(2);
    const tierCap = TIER_STAR_CAPS[slot.tier] || 0.08;

    document.getElementById('receipt-content').innerHTML = `
      <div class="receipt-header">
        <div class="receipt-title">🧾 Shift Receipt</div>
        <div class="muted">${escapeHtml(cuisine.venues[slot.tier - 1])} · Day ${slot.day - 1} · ${escapeHtml(s.evt.name)}</div>
      </div>
      ${soldOutBannerHtml}
      ${dishesStripHtml}
      <div class="receipt-line"><span>Orders Served</span><strong>${s.ticketsServed} (${s.dishesServed} dishes)</strong></div>
      <div class="receipt-line"><span>Kitchen Flow (${s.flowScore}%)</span><strong>${s.baseOrders} Base + ${s.initialBonusOrders} Flow${s.bonusOrdersLost > 0 ? ` (-${s.bonusOrdersLost} Weeds)` : ''}${s.choreOrderReduction > 0 ? ` (-${s.choreOrderReduction} Catch-Up)` : ''}</strong></div>
      <div class="receipt-line"><span>Perfect / Good / Sloppy</span><strong>${s.perfects} / ${s.goods} / ${s.sloppies}</strong></div>
      <div class="receipt-line"><span>Best Shift Streak</span><strong>🔥 ${s.bestStreak}</strong></div>
      <div class="receipt-line"><span>Base Food Sales</span><strong>$${s.baseCash}</strong></div>
      <div class="receipt-line"><span>Tips Earned</span><strong>$${s.tipCash}</strong></div>
      ${s.specialBonusCash > 0 ? `<div class="receipt-line"><span>Daily Special Bonus</span><strong>$${s.specialBonusCash}</strong></div>` : ''}
      ${s.secretBonusCash > 0 ? `<div class="receipt-line"><span>🔮 Secret Hook-Up Bonus</span><strong>$${s.secretBonusCash}</strong></div>` : ''}
      <div class="receipt-line"><span>Star Rating (Cap +${tierCap.toFixed(2)})</span><strong>★ ${oldStars.toFixed(2)} → ★ ${newStars.toFixed(2)} (${starDiffStr})</strong></div>
      ${pnlHtml}
      ${secretBox}
      ${criticBox}
      <button class="btn btn-primary btn-block" id="receipt-close-btn" style="margin-top:14px;">
        Back to Kitchen →
      </button>
    `;

    document.getElementById('modal-receipt').classList.add('active');
    document.getElementById('receipt-close-btn').addEventListener('click', () => {
      SFX.uiClick();
      document.getElementById('modal-receipt').classList.remove('active');
      renderKitchenHub();
      showScreen('screen-kitchen');
    });
  }

  /* =====================================================================
     9. EVENT DELEGATION & ACTIONS
     ===================================================================== */
  function openConfirm(title, body, onOk) {
    document.getElementById('confirm-title').textContent = title;
    document.getElementById('confirm-body').textContent = body;
    confirmCallback = onOk;
    document.getElementById('modal-confirm').classList.add('active');
  }

  document.getElementById('confirm-cancel-btn').addEventListener('click', () => {
    SFX.uiClick();
    confirmCallback = null;
    document.getElementById('modal-confirm').classList.remove('active');
  });

  document.getElementById('confirm-ok-btn').addEventListener('click', () => {
    SFX.uiClick();
    document.getElementById('modal-confirm').classList.remove('active');
    const cb = confirmCallback;
    confirmCallback = null;
    if (cb) cb();
  });

  ['hub-mute-btn', 'kitchen-mute-btn', 'shift-mute-btn'].forEach((id) => {
    document.getElementById(id).addEventListener('click', () => {
      state.muted = !state.muted;
      saveState();
      syncMuteButtons();
      if (!state.muted) {
        SFX.unlock();
        SFX.uiClick();
      }
      if (document.getElementById('screen-kitchen').classList.contains('active') && currentTab === 'trophies') {
        renderKitchenHub();
      }
    });
  });

  document.getElementById('cuisine-slot-grid').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-select-cuisine]');
    if (!btn) return;
    openCuisineSlot(btn.getAttribute('data-select-cuisine'));
  });

  document.querySelectorAll('.bottom-nav .nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      SFX.unlock();
      SFX.uiClick();
      currentTab = btn.dataset.tab;
      renderKitchenHub();
    });
  });

  document.getElementById('kitchen-tab-content').addEventListener('click', (e) => {
    const slot = getActiveSlot();
    if (!slot) return;
    const cuisineId = state.activeCuisine;
    const cuisine = CUISINE_MAP[cuisineId];

    // Jump straight to Kitchen tab (Fix Kitchen Layout, Edit Layout, or Menu equipment pill)
    if (e.target.closest('#fix-kitchen-btn') || e.target.closest('[data-jump-kitchen]')) {
      SFX.unlock();
      SFX.uiClick();
      currentTab = 'kitchen';
      renderKitchenHub();
      return;
    }

    // Morning Market Clipboard interactions (+5/+10 crate buys, Auto-Stock, Emergency Crate)
    const curGridEval = GRID ? GRID.evaluate(slot) : null;
    if (MARKET && MARKET.handleClick(e, cuisine, slot, curGridEval, DISH_MAP, {
      saveState,
      rerender: () => renderKitchenHub(true),
      showToast,
      SFX
    })) {
      return;
    }

    // Spatial Kitchen Blueprint & Equipment Shop interactions
    if (GRID && GRID.handleClick(e, cuisine, slot, {
      saveState,
      rerender: () => renderKitchenHub(true),
      showToast,
      SFX
    })) {
      return;
    }

    // Pick Daily Special
    const specBtn = e.target.closest('[data-pick-special]');
    if (specBtn) {
      SFX.unlock();
      SFX.uiClick();
      slot.dailySpecialId = specBtn.getAttribute('data-pick-special');
      saveState();
      renderKitchenHub();
      showToast(`⭐ Daily Special: ${DISH_MAP[slot.dailySpecialId].name}`);
      return;
    }

    // Start Shift
    if (e.target.closest('#start-shift-btn')) {
      startShift();
      return;
    }

    // Unlock Dish
    const unlockBtn = e.target.closest('[data-unlock-dish]');
    if (unlockBtn) {
      const dish = DISH_MAP[unlockBtn.getAttribute('data-unlock-dish')];
      if (!dish || slot.unlockedDishes.includes(dish.id) || slot.tier < getDishUnlockTier(dish) || slot.cash < dish.unlockCost) return;
      SFX.unlock();
      SFX.upgrade();
      slot.cash -= dish.unlockCost;
      slot.unlockedDishes.push(dish.id);
      saveState();
      renderKitchenHub();
      showToast(`🍽️ Added ${dish.name} to the menu!`);
      return;
    }

    // Upgrade Venue Tier (preserve placed stations safely inside expanded grid bounds)
    if (e.target.closest('#upgrade-venue-btn')) {
      if (!canUpgradeVenue(slot)) return;
      const nextTier = slot.tier + 1;
      const req = TIER_REQUIREMENTS[nextTier];
      SFX.unlock();
      SFX.upgrade();
      slot.cash -= req.cost;
      slot.tier = nextTier;
      const gridMove = GRID ? GRID.ensureKitchenGrid(slot) : null;
      saveState();
      renderKitchenHub();
      if (gridMove && gridMove.displaced.length > 0) {
        showToast(`🎉 Welcome to ${cuisine.venues[nextTier - 1]}! Check your tray for moved gear.`);
      } else {
        showToast(`🎉 Welcome to ${cuisine.venues[nextTier - 1]} (Tier ${nextTier})!`);
      }
      return;
    }

    // Buy Gear (Lv 1-10)
    const gearBtn = e.target.closest('[data-buy-gear]');
    if (gearBtn) {
      const gId = gearBtn.getAttribute('data-buy-gear');
      const def = GEAR_DEFS.find((g) => g.id === gId);
      if (!def) return;
      const lv = slot.gear[gId];
      if (lv >= MAX_UPGRADE_LEVEL) return;
      const cost = def.costs[lv - 1];
      if (slot.cash < cost) return;
      SFX.unlock();
      SFX.upgrade();
      slot.cash -= cost;
      slot.gear[gId] = lv + 1;
      saveState();
      renderKitchenHub();
      showToast(`🛠️ ${def.name} upgraded to Lv ${lv + 1}!`);
      return;
    }

    // Buy Ingredient Quality (Lv 1-10)
    if (e.target.closest('#buy-quality-btn')) {
      if (slot.ingredientQuality >= MAX_UPGRADE_LEVEL) return;
      const cost = INGREDIENT_QUALITY_COSTS[slot.ingredientQuality - 1];
      if (slot.cash < cost) return;
      SFX.unlock();
      SFX.upgrade();
      slot.cash -= cost;
      slot.ingredientQuality++;
      saveState();
      renderKitchenHub();
      showToast(`🥩 Ingredient Quality Lv ${slot.ingredientQuality}! Prices boosted!`);
      return;
    }

    // Staff Brigade (Hire + On/Off Duty toggle)
    if (CHORES && CHORES.handleKitchenClick(e, slot, {
      saveState,
      rerender: () => renderKitchenHub(true),
      showToast,
      SFX
    })) {
      return;
    }

    // Hire Helper
    const helperBtn = e.target.closest('[data-buy-helper]');
    if (helperBtn) {
      const hId = helperBtn.getAttribute('data-buy-helper');
      const def = HELPER_DEFS.find((h) => h.id === hId);
      if (!def || slot.helpers[hId] || slot.tier < def.tierReq || slot.cash < def.cost) return;
      SFX.unlock();
      SFX.upgrade();
      slot.cash -= def.cost;
      slot.helpers[hId] = true;
      saveState();
      renderKitchenHub();
      showToast(`🤝 Hired ${def.name}!`);
      return;
    }

    // Trophies tab: Mute toggle
    if (e.target.closest('#trophies-mute-btn')) {
      state.muted = !state.muted;
      saveState();
      syncMuteButtons();
      renderKitchenHub();
      return;
    }

    // Switch Cuisine -> Title Hub
    if (e.target.closest('#switch-cuisine-btn')) {
      SFX.uiClick();
      state.activeCuisine = null;
      saveState();
      renderTitleHub();
      showScreen('screen-hub');
      return;
    }

    // Reset Current Cuisine Slot
    if (e.target.closest('#reset-cuisine-btn')) {
      SFX.uiClick();
      openConfirm(
        `Reset ${cuisine.name}?`,
        `This clears all Day, Cash, Tier, Stars, Menu, Secret Discoveries & Upgrades for ${cuisine.name} only. Your other cuisine slots stay untouched.`,
        () => {
          state.slots[cuisineId] = createFreshSlot(cuisineId);
          state.slots[cuisineId].started = true;
          saveState();
          currentTab = 'service';
          renderKitchenHub();
          showToast(`Fresh start for ${cuisine.name}!`);
        }
      );
    }
  });

  // Shift Controls
  document.getElementById('react-next-btn').addEventListener('click', () => {
    SFX.uiClick();
    proceedAfterReaction();
  });

  document.getElementById('shift-pause-btn').addEventListener('click', () => {
    if (!shift) return;
    SFX.uiClick();
    shift.paused = true;
    if (shift.qte && (shift.qte.type === 'hold' || shift.qte.type === 'drink' || shift.qte.type === 'temp')) {
      shift.qte.holding = false;
    }
    document.getElementById('modal-pause').classList.add('active');
  });

  document.getElementById('pause-resume-btn').addEventListener('click', () => {
    if (!shift) return;
    SFX.uiClick();
    shift.paused = false;
    shift.lastTs = performance.now();
    document.getElementById('modal-pause').classList.remove('active');
  });

  document.getElementById('pause-end-btn').addEventListener('click', () => {
    if (!shift) return;
    SFX.uiClick();
    document.getElementById('modal-pause').classList.remove('active');
    finishShift();
  });

  // Safe visibility handling so holds never get stuck if user switches apps
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && shift && shift.qte && (shift.qte.type === 'hold' || shift.qte.type === 'drink' || shift.qte.type === 'temp')) {
      shift.qte.holding = false;
    }
  });

  /* =====================================================================
     10. SERVICE WORKER REGISTRATION & INITIAL BOOT
     ===================================================================== */
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  syncMuteButtons();
  if (state.activeCuisine && CUISINE_MAP[state.activeCuisine]) {
    renderKitchenHub();
    showScreen('screen-kitchen');
  } else {
    renderTitleHub();
    showScreen('screen-hub');
  }
})();

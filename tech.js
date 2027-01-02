/* What you can come up with in the ship's workshop. Every dish you eat for the first time gives inspiration, and ideas cost it.
   Nothing here draws or changes the land: the simulation asks world.has('sieve'), and so does the screen.
   after: what has to be made first. In the end there is inspiration enough for all of it. */
const BRANCHES = [
  { id: 'ground', name: 'Ground' },
  { id: 'planting', name: 'Planting' },
  { id: 'water', name: 'Water' },
  { id: 'ship', name: 'Ship' },
];
const TECHS = [
  {
    id: 'shovel',
    branch: 'ground',
    name: 'Shovel',
    cost: 1,
    does: 'Dig earth up and pour it out again. A hollow keeps its floor calm and damp, and a ridge shelters what grows behind it.',
    icon: '<path d="M12 3v9M9.500 3h5M8 12h8v4c0 2.500-1.800 4-4 5.500-2.200-1.500-4-3-4-5.500z"/>',
  },
  {
    id: 'rake',
    branch: 'ground',
    name: 'Rake',
    cost: 1,
    after: ['shovel'],
    does: 'Bring ground to one height, for terraces, flat beds and dams.',
    icon: '<path d="M12 3v11M5 14h14M5 14v5M9.700 14v5M14.300 14v5M19 14v5"/>',
  },
  {
    id: 'hopper',
    branch: 'ground',
    name: 'Bigger hopper',
    cost: 4,
    after: ['shovel'],
    does: 'Carry four times as much earth before you have to pour some out.',
    icon: '<path d="M3.500 5h17l-5.500 8v4h-6v-4zM12 20v.01M9 21v.01M15 21v.01M8 8.500h8"/>',
  },
  {
    id: 'pick',
    branch: 'ground',
    name: 'Pickaxe',
    cost: 5,
    after: ['shovel'],
    does: 'Break rock off the cliffs. It falls apart into sandy rubble, and that lightens heavy clay for good.',
    icon: '<path d="M3.500 9.500C8 4.500 16 4.500 20.500 9.500M12 6v15"/>',
  },
  {
    id: 'sieve',
    branch: 'ground',
    name: 'Sieve',
    cost: 7,
    after: ['shovel'],
    does: 'Sort what is in your hopper into rock, sand, silt, clay and organic matter, and pour just the one the ground needs.',
    icon: '<path d="M3.500 7h17l-2 6h-13zM8 7l1 6M12 7v6M16 7l-1 6M4.500 10h15M8 17v.01M12 17v.01M16 17v.01M10 20.500v.01M14 20.500v.01"/>',
  },
  {
    id: 'blade',
    branch: 'ground',
    name: 'Wide blade',
    cost: 7,
    after: ['shovel'],
    does: 'Dig, pour and level ten metres across.',
    icon: '<path d="M12 3v7M3.500 10h17v6c-5 3-12 3-17 0zM7 20.500h10"/>',
  },
  {
    id: 'patch',
    branch: 'planting',
    name: 'Patch planter',
    cost: 2,
    does: 'Sow a whole patch at once. Plants shelter each other, so they do better in company.',
    icon: '<path d="M12 20v-6M12 15c-2.500 0-4-1.500-4-4 2.500 0 4 1.500 4 4zM12 14c0-2.500 1.500-4 4-4 0 2.500-1.500 4-4 4zM5 20v-3.500M5 17c-1.500 0-2.500-1-2.500-2.500M19 20v-3.500M19 17c1.500 0 2.500-1 2.500-2.500M2.500 20.500h19"/>',
  },
  {
    id: 'pouches',
    branch: 'planting',
    name: 'Deeper pouches',
    cost: 4,
    after: ['patch'],
    does: 'Keep twice as many seeds of every kind.',
    icon: '<path d="M8 7c-3 3.500-4 6-4 8.500C4 19 7 21 12 21s8-2 8-5.500c0-2.500-1-5-4-8.500zM8 7l-1-3.500h10L16 7zM12 12v5M9.500 14.500h5"/>',
  },
  {
    id: 'rooting',
    branch: 'planting',
    name: 'Rooting mix',
    cost: 7,
    after: ['patch'],
    does: 'What you sow comes up strong, and past the stage where its neighbours hold it back.',
    icon: '<path d="M12 12V4M12 8c2.500 0 4-1.500 4-4-2.500 0-4 1.500-4 4zM4 12h16M12 12v8M12 14l-4 4M12 14l4 4M8 12l-3 4M16 12l3 4"/>',
  },
  {
    id: 'mixer',
    branch: 'planting',
    name: 'Seed mixer',
    cost: 9,
    after: ['patch'],
    does: 'Sow two or three kinds in one patch. Choose them in the seed vault.',
    icon: '<circle cx="8" cy="9" r="4.500"/><circle cx="16" cy="9" r="4.500"/><circle cx="12" cy="16" r="4.500"/>',
  },
  {
    id: 'mulch',
    branch: 'water',
    name: 'Mulch',
    cost: 8,
    after: ['shovel'],
    does: 'Spread organic matter from your hopper on top of the ground. What lies under it dries far more slowly, and in time it turns to soil.',
    icon: '<path d="M3 20.500h18M5 17c2-3 4-3 6 0M10 17c2-3 4-3 6 0M14.500 17c1.500-2.500 3-2.500 5 0M8 12c2-3 4-3 6 0M12 8c0-2.500 1.500-4 4-4 0 2.500-1.500 4-4 4z"/>',
  },
  {
    id: 'clouds',
    branch: 'water',
    name: 'Cloud seeding',
    cost: 14,
    does: 'Send up salts from the ship, and a shower comes down where you stand. It takes half a month to make more, and there has to be weather at all.',
    icon: '<path d="M7 14a4 4 0 0 1 0-8 5.500 5.500 0 0 1 10.500 1.500A3.300 3.300 0 0 1 17 14zM8 17l-1 3M12.500 17l-1 3M17 17l-1 3"/>',
  },
  {
    id: 'engine',
    branch: 'ship',
    name: 'Engine repair',
    cost: 9,
    does: 'The engine has been silent since the landing. Put it right, and the ship can take you to other places on this planet.',
    icon: '<path d="M9 3.500h6l1.500 6.500h-9zM7.500 10h9l2.500 5H5zM9 18v2.500M12 17.500v3.500M15 18v2.500"/>',
  },
  {
    id: 'finder',
    branch: 'ship',
    name: 'Seed finder',
    cost: 1,
    does: 'Shows where seeds of one kind lie in the ground: asleep, or left where a plant died. It has a little trowel, so you can dig them up and try again.',
    icon: '<circle cx="10.500" cy="9.500" r="6.500"/><path d="M15.300 14.300l5.700 6.200M10.500 13c-2.500-2-2.500-4.500 0-7 2.500 2.500 2.500 5 0 7z"/>',
  },
  {
    id: 'basket',
    branch: 'ship',
    name: 'Gathering basket',
    cost: 3,
    does: 'Gather everything ripe inside the ring at once.',
    icon: '<path d="M3.500 11h17l-2 9h-13zM7 11c0-9 10-9 10 0M9 14v3M12 14v3M15 14v3"/>',
  },
  {
    id: 'larder',
    branch: 'ship',
    name: 'Bigger pantry',
    cost: 3,
    does: 'Keep twice as much of every food aboard.',
    icon: '<path d="M5 3.500h14v17H5zM5 9h14M5 14.500h14M8.500 9V6.500h2V9M14 14.500V12h2v2.500"/>',
  },
  {
    id: 'watch',
    branch: 'ship',
    name: 'Weather watch',
    cost: 4,
    does: 'See what weather is on its way, a few minutes ahead.',
    icon: '<path d="M12 21V9M5 9l14 3.500V5.500zM8.500 21h7"/>',
  },
  {
    id: 'flavour',
    branch: 'ship',
    name: 'Flavour notes',
    cost: 5,
    does: 'The printer says more about a mix that goes wrong: everything that has no business in there, and what it is missing.',
    icon: '<path d="M5 3.500h11l3 3v14H5zM8.500 9h7M8.500 12.500h7M8.500 16h4"/>',
  },
];
const techOf = (id) => TECHS.find((t) => t.id === id);
// Planets from before the workshop keep the tools they were tended with
const KEPT = { shovel: 0, rake: 0, pick: 0, patch: 0 };
/* What a dish is worth the first time: 1, and 1 more each for three foods or more, and for a big batch or foods that no single place can grow.
   placesOf(id): where a food grows, in the order you get there */
const placesOf = (id) => {
  const plants = Object.keys(FOODS.find((f) => f.id === id).from).map((p) => SPECIES[kindOf(p)]);
  return Object.keys(BIOMES).filter((place) => plants.some((s) => s.lives.includes(place)));
};
const worth = (d) => {
  const foods = Object.keys(d.need),
    together = foods.map(placesOf).reduce((a, b) => a.filter((p) => b.includes(p))),
    all = Object.values(d.need).reduce((a, n) => a + n, 0);
  return d.secret ? 1 : 1 + (foods.length > 2) + (!together.length || all > 8);
};
if (typeof module !== 'undefined') module.exports = { BRANCHES, TECHS, techOf, KEPT, worth };

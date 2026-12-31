/* What you grow, and what the ship can make of it. No drawing in here, so the simulation can use it (see galley.js for the shapes).
   To add a food: an entry in FOODS and a picture in FOOD_ART, and a shape for the ground in FOOD_SHAPES. To add a dish: an entry in DISHES and a picture in DISH_ART. */
// from: the plants that drop it, and how many come from one ripe plant
const FOODS = [
  { id: 'grain', name: 'Wheat grain', from: { wheat: 2 } },
  { id: 'salt', name: 'Salty leaves', from: { saltbush: 2 } },
  { id: 'seed', name: 'Grass seed', from: { galleta: 2, deergrass: 2 } },
  { id: 'bean', name: 'Lupini beans', from: { lupine: 2 } },
  { id: 'heart', name: 'Agave hearts', from: { agave: 2 } },
  { id: 'blossom', name: 'Ocotillo blossom', from: { ocotillo: 3 } },
  { id: 'pea', name: 'Palo verde peas', from: { paloverde: 4 } },
  { id: 'pod', name: 'Mesquite pods', from: { mesquite: 4 } },
  { id: 'shoot', name: 'Cattail shoots', from: { cattail: 2 } },
  { id: 'pear', name: 'Saguaro fruit', from: { saguaro: 4 } },
  { id: 'date', name: 'Palm dates', from: { fanpalm: 5 } },
  { id: 'fig', name: 'Figs', from: { fig: 5 } },
  { id: 'nut', name: 'Kapok nuts', from: { kapok: 5 } },
  { id: 'fern', name: 'Fern leaves', from: { fern: 2 } },
  // From the crater
  { id: 'cane', name: 'Sugar cane', from: { cane: 3 } },
  { id: 'pineapple', name: 'Pineapple', from: { pineapple: 1 } },
  { id: 'peanut', name: 'Peanuts', from: { peanut: 2 } },
  { id: 'banana', name: 'Bananas', from: { banana: 4 } },
  { id: 'ginger', name: 'Ginger root', from: { ginger: 2 } },
  { id: 'coffee', name: 'Coffee cherries', from: { coffee: 4 } },
  { id: 'breadfruit', name: 'Breadfruit', from: { breadfruit: 3 } },
  { id: 'cocoa', name: 'Cocoa pods', from: { cocoa: 3 } },
  { id: 'vanilla', name: 'Vanilla pods', from: { vanilla: 2 } },
];
const PANTRY = 40; // the most of one food the ship can keep
// Roughly in the order you can reach them. memory: what comes back to you with the first bite
const DISHES = [
  {
    id: 'bread',
    name: 'Warm flatbread',
    need: { grain: 4, salt: 1 },
    memory: 'It tears. I had forgotten that food could tear, and that steam comes out.',
  },
  {
    id: 'crackers',
    name: 'Salted crackers',
    need: { grain: 2, seed: 3, salt: 2 },
    memory: 'We ate these out of the box on long drives. There were always crumbs in the map.',
  },
  {
    id: 'lupini',
    name: 'Salted lupini',
    need: { bean: 4, salt: 2 },
    memory: 'A paper cone of them, on a harbour wall. You flick the skins into the sea.',
  },
  {
    id: 'pancakes',
    name: 'Pancakes and syrup',
    need: { grain: 3, heart: 2 },
    memory: 'Sunday. Somebody else is up first, and the whole house smells of it.',
  },
  {
    id: 'falafel',
    name: 'Falafel wrap',
    need: { bean: 4, grain: 2, seed: 1, salt: 1 },
    memory: 'Half past one in the morning, outside the station, too hot to hold.',
  },
  {
    id: 'lemonade',
    name: 'Blossom lemonade',
    need: { blossom: 3, heart: 1 },
    memory: 'A folding table at the end of the drive, and a jar of coins.',
  },
  {
    id: 'soup',
    name: 'Pea soup',
    need: { pea: 5, salt: 1 },
    memory: 'Rain on the kitchen window. I used to complain about this soup.',
  },
  {
    id: 'caramel',
    name: 'Caramel ice cream',
    need: { pod: 4, heart: 2, salt: 1 },
    memory: 'It ran down my wrist faster than I could eat it. I was five. I am five.',
  },
  {
    id: 'cocoa',
    name: 'Almost hot chocolate',
    need: { pod: 4, heart: 1, seed: 1 },
    memory: 'Gloves drying on the radiator. It was never really about the chocolate.',
  },
  {
    id: 'gingerbread',
    name: 'Gingerbread',
    need: { pod: 3, grain: 3, heart: 1 },
    memory: 'We always ate the chimney before the glue had set.',
  },
  {
    id: 'noodles',
    name: 'Noodle soup',
    need: { grain: 3, shoot: 3, salt: 1 },
    memory: 'The corner place with six stools, and glasses that steamed up.',
  },
  { id: 'jam', name: 'Jam on toast', need: { pear: 3, heart: 1, grain: 2 }, memory: 'Red jam, burnt toast, late for school.' },
  {
    id: 'sorbet',
    name: 'Cactus fruit sorbet',
    need: { pear: 3, blossom: 2, heart: 1 },
    memory: 'The cold goes straight to my forehead. Nothing on the ship was ever cold on purpose.',
  },
  {
    id: 'cordial',
    name: 'Fern cordial',
    need: { fern: 3, heart: 1, blossom: 1 },
    memory: 'My grandmother kept a green bottle on the highest shelf. So this is what was in it.',
  },
  {
    id: 'pudding',
    name: 'Sticky date pudding',
    need: { date: 4, grain: 2, heart: 2 },
    memory: 'Two spoons, one bowl, and an argument about the last bit.',
  },
  {
    id: 'tart',
    name: 'Fig tart',
    need: { fig: 4, grain: 2, heart: 1 },
    memory: 'A bakery window in a town I was only passing through.',
  },
  {
    id: 'curry',
    name: 'Nut curry',
    need: { nut: 3, bean: 2, pea: 2, salt: 1 },
    memory: 'It has been years since anything was too hot for me. My eyes are watering. I am so happy.',
  },
  {
    id: 'popcorn',
    name: 'Popcorn, more or less',
    need: { seed: 4, nut: 1, salt: 1 },
    memory: 'The lights go down, and everybody stops talking.',
  },
  {
    id: 'sundae',
    name: 'Fig and nut sundae',
    need: { nut: 3, fig: 2, heart: 2, pod: 1 },
    memory: 'Tall glass, long spoon. You have to start at the side or it falls over.',
  },
  {
    id: 'cake',
    name: 'Birthday cake',
    need: { grain: 4, heart: 3, pear: 2, fig: 2, nut: 2, date: 2 },
    memory: 'I missed eleven birthdays on the way here. This one is for all of them.',
  },
  // Things that need the crater, some of them together with the desert
  {
    id: 'juice',
    name: 'Pineapple juice',
    need: { pineapple: 2, cane: 1 },
    memory: 'A paper umbrella, and a plastic chair that stuck to my legs.',
  },
  {
    id: 'brittle',
    name: 'Peanut brittle',
    need: { peanut: 4, cane: 2 },
    memory: 'It came in a tin at New Year. You had to break it on the edge of the table.',
  },
  {
    id: 'pizza',
    name: 'Pineapple pizza',
    need: { pineapple: 1, grain: 4, salt: 1 },
    memory: 'We nearly stopped being friends over this. I would give anything to argue about it again.',
  },
  {
    id: 'tea',
    name: 'Ginger tea',
    need: { ginger: 3, cane: 1 },
    memory: 'For a sore throat, for a bad day, for no reason. Somebody always put the kettle on.',
  },
  {
    id: 'split',
    name: 'Banana split',
    need: { banana: 3, cane: 2, peanut: 1 },
    memory: 'We shared one, and drew a line down the middle with a spoon.',
  },
  {
    id: 'satay',
    name: 'Peanut noodles',
    need: { peanut: 3, grain: 3, ginger: 1 },
    memory: 'A night market, a paper bowl, and rain hammering on the plastic roof.',
  },
  {
    id: 'chips',
    name: 'Breadfruit chips',
    need: { breadfruit: 2, salt: 2 },
    memory: 'Hot out of the paper on a cold beach, with a gull watching every one.',
  },
  {
    id: 'loaf',
    name: 'Banana bread',
    need: { banana: 3, grain: 3, nut: 1 },
    memory: 'There was a month when everyone on Earth seemed to be baking this. The whole street smelled of it.',
  },
  {
    id: 'coffee',
    name: 'A proper coffee',
    need: { coffee: 5 },
    memory: 'Nobody spoke to me before this, and they were right.',
  },
  {
    id: 'hotchoc',
    name: 'Hot chocolate, for real',
    need: { cocoa: 3, cane: 1, vanilla: 1 },
    memory: 'I take it back. It was about the chocolate.',
  },
  {
    id: 'tiramisu',
    name: 'Tiramisu',
    need: { coffee: 3, cocoa: 2, cane: 2, grain: 2 },
    memory: 'Somebody told me the recipe once, over the noise of a full table. I said I would remember it. I did.',
  },
  {
    id: 'chocolate',
    name: 'Chocolate ice cream',
    need: { cocoa: 4, vanilla: 2, cane: 3 },
    memory: 'All the way across the dark, this is the one I thought about.',
  },
];
// What a species drops when it is ripe: [its place in FOODS, how many], or null
const foodOf = (s) => {
  const f = FOODS.findIndex((d) => d.from[s.id]);
  return f < 0 ? null : [f, FOODS[f].from[s.id]];
};
if (typeof module !== 'undefined') module.exports = { FOODS, PANTRY, DISHES, foodOf };

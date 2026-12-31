/* What you grow, and what the ship can make of it. No drawing in here, so the simulation can use it (see pictures.js).
   To add a food: an entry in FOODS and a picture in FOOD_ART. If it drops by itself, also a shape for the ground in FOOD_SHAPES (galley.js).
   To add a dish: an entry in DISHES and a picture in DISH_ART. */
// Only plants people really eat from, and the part of them they eat. from: the plant, and how many you get each time it is ripe
const FOODS = [
  { id: 'grain', name: 'Wheat grain', from: { wheat: 2 } },
  { id: 'salt', name: 'Salty leaves', from: { saltbush: 2 } },
  { id: 'syrup', name: 'Agave syrup', from: { agave: 3 } },
  { id: 'blossom', name: 'Ocotillo flowers', from: { ocotillo: 3 } },
  { id: 'bean', name: 'Palo verde beans', from: { paloverde: 4 } },
  { id: 'pod', name: 'Mesquite pods', from: { mesquite: 4 } },
  { id: 'pear', name: 'Saguaro fruit', from: { saguaro: 4 } },
  { id: 'date', name: 'Palm dates', from: { fanpalm: 5 } },
  { id: 'fig', name: 'Figs', from: { fig: 5 } },
  // From the crater
  { id: 'cane', name: 'Sugar cane', from: { cane: 3 } },
  { id: 'pineapple', name: 'Pineapple', from: { pineapple: 1 } },
  { id: 'peanut', name: 'Peanuts', from: { peanut: 2 } },
  { id: 'banana', name: 'Bananas', from: { banana: 4 } },
  { id: 'ginger', name: 'Ginger root', from: { ginger: 2 } },
  { id: 'coffee', name: 'Coffee beans', from: { coffee: 4 } },
  { id: 'breadfruit', name: 'Breadfruit', from: { breadfruit: 3 } },
  { id: 'cocoa', name: 'Cocoa beans', from: { cocoa: 3 } },
  { id: 'vanilla', name: 'Vanilla pods', from: { vanilla: 2 } },
];
// What older pantries held, and what it counts as now
const SWAPS = { heart: 'syrup', pea: 'bean', seed: 'grain', nut: 'peanut', shoot: 'salt', fern: 'salt', lupini: 'beans' };
const PANTRY = 40; // the most of one food the ship can keep
// Roughly in the order you can reach them. memory: what comes back to you with the first bite
const DISHES = [
  {
    id: 'bread',
    name: 'Warm flatbread',
    need: { grain: 4, salt: 1 },
    memory: 'It tears, and the steam gets out. Elbows on the yellow table. Nobody cuts it, we just pull.',
  },
  {
    id: 'crackers',
    name: 'Salted crackers',
    need: { grain: 3, salt: 3 },
    memory: 'The back seat, windows down, the box between us. There are crumbs in the map again.',
  },
  {
    id: 'pancakes',
    name: 'Pancakes and syrup',
    need: { grain: 3, syrup: 2 },
    memory: 'Sunday. The radio is on low downstairs, and the whole house smells of it. I can stay here one more minute.',
  },
  {
    id: 'popcorn',
    name: 'Popcorn, more or less',
    need: { grain: 4, syrup: 1, salt: 1 },
    memory: 'The lights go down. Your hand is already in the bucket.',
  },
  {
    id: 'lemonade',
    name: 'Blossom lemonade',
    drink: true,
    need: { blossom: 3, syrup: 1 },
    memory: 'A folding table at the end of the drive. Two chairs, one jar of coins. A car is slowing down.',
  },
  {
    id: 'beans',
    name: 'Salted beans',
    need: { bean: 4, salt: 2 },
    memory: 'A paper cone, the harbour wall, our feet over the edge. The skins go in the sea.',
  },
  {
    id: 'falafel',
    name: 'Falafel wrap',
    need: { bean: 4, grain: 2, salt: 1 },
    memory: 'Half past one in the morning, outside the station, too hot to hold. The last bus goes without us.',
  },
  {
    id: 'soup',
    name: 'Green soup',
    need: { bean: 5, salt: 1 },
    memory: 'Rain on the kitchen window. I am pushing it around the bowl. Why am I pushing it around the bowl?',
  },
  {
    id: 'noodles',
    name: 'Noodle soup',
    need: { grain: 3, bean: 2, salt: 1 },
    memory: 'Six stools, and the window all steamed up. Somebody has drawn a face in it. Same face as last time.',
  },
  {
    id: 'caramel',
    name: 'Caramel ice cream',
    need: { pod: 4, syrup: 2, salt: 1 },
    memory: 'It is running down my wrist faster than I can eat it. I am five, and there is a whole afternoon left.',
  },
  {
    id: 'cocoa',
    name: 'Almost hot chocolate',
    drink: true,
    need: { pod: 5, syrup: 1 },
    memory: 'Gloves on the radiator, dripping. My toes are starting to hurt, the good way. Something is missing, though.',
  },
  {
    id: 'jam',
    name: 'Jam on toast',
    need: { pear: 3, syrup: 1, grain: 2 },
    memory: 'Red jam, burnt toast, one shoe on. You are holding the door, and the bus is at the corner.',
  },
  {
    id: 'sorbet',
    name: 'Cactus fruit sorbet',
    need: { pear: 3, blossom: 2, syrup: 1 },
    memory: 'Straight to the forehead. Eyes shut. There should be a striped awning when I open them.',
  },
  {
    id: 'pudding',
    name: 'Sticky date pudding',
    need: { date: 4, grain: 2, syrup: 2 },
    memory: 'Two spoons, one bowl. You are looking at the last bit. I am looking at you looking.',
  },
  {
    id: 'tart',
    name: 'Fig tart',
    need: { fig: 4, grain: 2, syrup: 1 },
    memory: 'A bakery window, in a town I am only passing through. The train is not for an hour.',
  },
  {
    id: 'cake',
    name: 'Birthday cake',
    need: { grain: 4, syrup: 3, pear: 2, fig: 2, date: 2 },
    memory: 'Somebody gets the lights. Everyone breathes in to sing.',
  },
  // Things that need the crater, some of them together with the desert
  {
    id: 'gingerbread',
    name: 'Gingerbread',
    need: { grain: 3, ginger: 2, syrup: 2 },
    memory: 'The roof is still sliding. The chimney has gone missing, and there is icing on your chin.',
  },
  {
    id: 'curry',
    name: 'Peanut curry',
    need: { peanut: 3, bean: 3, ginger: 1, salt: 1 },
    memory: 'My eyes are streaming. So are yours. Neither of us is going to be the one who asks for water.',
  },
  {
    id: 'sundae',
    name: 'Fig and peanut sundae',
    need: { fig: 3, peanut: 2, syrup: 2, pod: 1 },
    memory: 'Tall glass, long spoon. Start at the side or it goes over. It is going over.',
  },
  {
    id: 'juice',
    name: 'Pineapple juice',
    drink: true,
    need: { pineapple: 2, cane: 1 },
    memory: "A paper umbrella, and a plastic chair sticking to my legs. It is four o'clock. Nothing else has to happen today.",
  },
  {
    id: 'brittle',
    name: 'Peanut brittle',
    need: { peanut: 4, cane: 2 },
    memory:
      'The tin with the lighthouse on it. You hit it on the edge of the yellow table and it goes everywhere. Nearly midnight.',
  },
  {
    id: 'pizza',
    name: 'Pineapple pizza',
    need: { pineapple: 1, grain: 4, salt: 1 },
    memory: 'No, listen. Listen. It is a fruit. You are laughing too much to answer.',
  },
  {
    id: 'tea',
    name: 'Ginger tea',
    drink: true,
    need: { ginger: 3, cane: 1 },
    memory: 'I have a sore throat. I have not told anyone. The kettle is already on.',
  },
  {
    id: 'split',
    name: 'Banana split',
    need: { banana: 3, cane: 2, peanut: 1 },
    memory: 'A line down the middle, drawn with a spoon. Your half is bigger. It was bigger last time.',
  },
  {
    id: 'satay',
    name: 'Peanut noodles',
    need: { peanut: 3, grain: 3, ginger: 1 },
    memory: "Rain hammering on a plastic roof, a paper bowl, somebody's elbow. All the lights of the market are in the puddles.",
  },
  {
    id: 'chips',
    name: 'Breadfruit chips',
    need: { breadfruit: 2, salt: 2 },
    memory: 'Hot paper, cold beach. One gull, standing very close, looking the other way.',
  },
  {
    id: 'loaf',
    name: 'Banana bread',
    need: { banana: 3, grain: 3, peanut: 1 },
    memory: 'The whole street smells of it. Every window is open, and everybody is home.',
  },
  {
    id: 'coffee',
    name: 'A proper coffee',
    drink: true,
    need: { coffee: 5 },
    memory: 'Quarter to seven. The chair by the window, the latch that sticks. Nobody says a word yet.',
  },
  {
    id: 'hotchoc',
    name: 'Hot chocolate, for real',
    drink: true,
    need: { cocoa: 3, cane: 1, vanilla: 1 },
    memory: 'Gloves on the radiator. There it is. That is the one.',
  },
  {
    id: 'tiramisu',
    name: 'Tiramisu',
    need: { coffee: 3, cocoa: 2, cane: 2, grain: 2 },
    memory: 'A full table, everyone talking at once. You are telling me how it is made, and I am not writing it down.',
  },
  {
    id: 'chocolate',
    name: 'Chocolate ice cream',
    need: { cocoa: 4, vanilla: 2, cane: 3 },
    memory: 'The light is still on in the kitchen. I know which drawer the spoons are in.',
  },
];
// What a species gives when it is ripe: [its place in FOODS, how many], or null
const foodOf = (s) => {
  const f = FOODS.findIndex((d) => d.from[s.id]);
  return f < 0 ? null : [f, FOODS[f].from[s.id]];
};
if (typeof module !== 'undefined') module.exports = { FOODS, SWAPS, PANTRY, DISHES, foodOf };

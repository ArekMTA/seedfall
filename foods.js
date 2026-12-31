/* What you grow, and what the ship can make of it. No drawing in here, so the simulation can use it (see pictures.js).
   To add a food: an entry in FOODS and a picture in FOOD_ART. If it drops by itself, also a shape for the ground in FOOD_SHAPES (galley.js).
   To add a dish: an entry in DISHES and a picture in DISH_ART. */
// Only plants people really eat from, and the part of them they eat. from: the plant, and how many you get each time it is ripe
const FOODS = [
  { id: 'grain', name: 'Wheat grain', is: 'floury', from: { wheat: 2 } },
  { id: 'salt', name: 'Salty leaves', is: 'salty', from: { saltbush: 2 } },
  { id: 'syrup', name: 'Agave syrup', is: 'sweet and sticky', from: { agave: 3 } },
  { id: 'blossom', name: 'Ocotillo flowers', is: 'that smells of flowers', from: { ocotillo: 3 } },
  { id: 'bean', name: 'Palo verde beans', is: 'small, green and filling', from: { paloverde: 4 } },
  { id: 'pod', name: 'Mesquite pods', is: 'toasty, almost like caramel', from: { mesquite: 4 } },
  { id: 'pear', name: 'Saguaro fruit', is: 'red, that stains your fingers', from: { saguaro: 4 } },
  { id: 'date', name: 'Palm dates', is: 'chewy, from the top of a palm', from: { fanpalm: 5 } },
  { id: 'fig', name: 'Figs', is: 'soft and full of tiny seeds', from: { fig: 5 } },
  // From the crater
  { id: 'cane', name: 'Sugar cane', is: 'you crunch the sugar out of', from: { cane: 3 } },
  { id: 'pineapple', name: 'Pineapple', is: 'sharp and golden', from: { pineapple: 1 } },
  { id: 'peanut', name: 'Peanuts', is: 'nutty', from: { peanut: 2 } },
  { id: 'banana', name: 'Bananas', is: 'soft and yellow', from: { banana: 4 } },
  { id: 'ginger', name: 'Ginger root', is: 'that burns without being a chilli', from: { ginger: 2 } },
  { id: 'coffee', name: 'Coffee beans', is: 'dark, that keeps you awake', from: { coffee: 4 } },
  { id: 'breadfruit', name: 'Breadfruit', is: 'starchy, as big as your head', from: { breadfruit: 3 } },
  { id: 'cocoa', name: 'Cocoa beans', is: 'dark and bitter', from: { cocoa: 3 } },
  { id: 'vanilla', name: 'Vanilla pods', is: 'that smells like every cake at once', from: { vanilla: 2 } },
];
// What older pantries held, and what it counts as now
const SWAPS = { heart: 'syrup', pea: 'bean', seed: 'grain', nut: 'peanut', shoot: 'salt', fern: 'salt', lupini: 'beans' };
const PANTRY = 40; // the most of one food the ship can keep
/* Roughly in the order you can reach them. need: what goes in, and how much. No two dishes use the same set of foods.
   wish: what you catch yourself thinking about before you know the recipe. memory: what comes back to you with the first bite. */
const DISHES = [
  {
    id: 'bread',
    name: 'Warm flatbread',
    need: { grain: 4 },
    wish: 'bread, still warm',
    memory: 'It tears, and the steam gets out. Elbows on the yellow table. Nobody cuts it, we just pull.',
  },
  {
    id: 'crackers',
    name: 'Salted crackers',
    need: { grain: 3, salt: 3 },
    wish: 'something dry and salty, out of a box',
    memory: 'The back seat, windows down, the box between us. There are crumbs in the map again.',
  },
  {
    id: 'pancakes',
    name: 'Pancakes and syrup',
    need: { grain: 3, syrup: 2 },
    wish: 'a whole stack of something, with syrup running off it',
    memory: 'Sunday. The radio is on low downstairs, and the whole house smells of it. I can stay here one more minute.',
  },
  {
    id: 'popcorn',
    name: 'Popcorn, more or less',
    need: { grain: 4, syrup: 1, salt: 1 },
    wish: 'whatever it was that crunched in the dark',
    memory: 'The lights go down. Your hand is already in the bucket.',
  },
  {
    id: 'lemonade',
    name: 'Blossom lemonade',
    drink: true,
    need: { blossom: 3, syrup: 1 },
    wish: 'something cold, sold for a coin at the end of a drive',
    memory: 'A folding table at the end of the drive. Two chairs, one jar of coins. A car is slowing down.',
  },
  {
    id: 'beans',
    name: 'Salted beans',
    need: { bean: 4, salt: 2 },
    wish: 'something salty, out of a paper cone',
    memory: 'A paper cone, the harbour wall, our feet over the edge. The skins go in the sea.',
  },
  {
    id: 'falafel',
    name: 'Falafel wrap',
    need: { bean: 4, grain: 2, salt: 1 },
    wish: 'what we ate outside the station',
    memory: 'Half past one in the morning, outside the station, too hot to hold. The last bus goes without us.',
  },
  {
    id: 'soup',
    name: 'Green soup',
    need: { salt: 5 },
    wish: 'something green that I never finished',
    memory: 'Rain on the kitchen window. I am pushing it around the bowl. Why am I pushing it around the bowl?',
  },
  {
    id: 'caramel',
    name: 'Caramel ice cream',
    need: { pod: 4, syrup: 2, salt: 1 },
    wish: 'something cold, running down my wrist',
    memory: 'It is running down my wrist faster than I can eat it. I am five, and there is a whole afternoon left.',
  },
  {
    id: 'cocoa',
    name: 'Almost hot chocolate',
    drink: true,
    need: { pod: 5, syrup: 1 },
    wish: 'something hot and sweet, straight after snow',
    memory: 'Gloves on the radiator, dripping. My toes are starting to hurt, the good way. Something is missing, though.',
  },
  {
    id: 'jam',
    name: 'Jam on toast',
    need: { pear: 3, syrup: 1, grain: 2 },
    wish: 'something red, on burnt toast',
    memory: 'Red jam, burnt toast, one shoe on. You are holding the door, and the bus is at the corner.',
  },
  {
    id: 'sorbet',
    name: 'Cactus fruit sorbet',
    need: { pear: 3, blossom: 2, syrup: 1 },
    wish: 'something cold enough to hurt',
    memory: 'Straight to the forehead. Eyes shut. There should be a striped awning when I open them.',
  },
  {
    id: 'pudding',
    name: 'Sticky date pudding',
    need: { date: 4, grain: 2, syrup: 2 },
    wish: 'something sticky, with two spoons',
    memory: 'Two spoons, one bowl. You are looking at the last bit. I am looking at you looking.',
  },
  {
    id: 'tart',
    name: 'Fig tart',
    need: { fig: 4, grain: 2, syrup: 1 },
    wish: 'that bakery window',
    memory: 'A bakery window, in a town I am only passing through. The train is not for an hour.',
  },
  {
    id: 'cake',
    name: 'Birthday cake',
    need: { grain: 4, syrup: 3, pear: 2, fig: 2, date: 2 },
    wish: 'candles',
    memory: 'Somebody gets the lights. Everyone breathes in to sing.',
  },
  // Things that need the crater, some of them together with the desert
  {
    id: 'gingerbread',
    name: 'Gingerbread',
    need: { grain: 3, ginger: 2, syrup: 2 },
    wish: 'a very small house, with a roof that slides',
    memory: 'The roof is still sliding. The chimney has gone missing, and there is icing on your chin.',
  },
  {
    id: 'noodles',
    name: 'Noodle soup',
    need: { grain: 3, bean: 2, ginger: 1, salt: 1 },
    wish: 'broth, and a window all steamed up',
    memory: 'Six stools, and the window all steamed up. Somebody has drawn a face in it. Same face as last time.',
  },
  {
    id: 'curry',
    name: 'Peanut curry',
    need: { peanut: 3, bean: 3, ginger: 1, salt: 1 },
    wish: 'something that makes your eyes water',
    memory: 'My eyes are streaming. So are yours. Neither of us is going to be the one who asks for water.',
  },
  {
    id: 'sundae',
    name: 'Fig and peanut sundae',
    need: { fig: 3, peanut: 2, syrup: 2, pod: 1 },
    wish: 'a tall glass and a long spoon',
    memory: 'Tall glass, long spoon. Start at the side or it goes over. It is going over.',
  },
  {
    id: 'juice',
    name: 'Pineapple juice',
    drink: true,
    need: { pineapple: 2, cane: 1 },
    wish: 'a paper umbrella',
    memory: "A paper umbrella, and a plastic chair sticking to my legs. It is four o'clock. Nothing else has to happen today.",
  },
  {
    id: 'brittle',
    name: 'Peanut brittle',
    need: { peanut: 4, cane: 2 },
    wish: 'something you have to hit on the edge of a table',
    memory:
      'The tin with the lighthouse on it. You hit it on the edge of the yellow table and it goes everywhere. Nearly midnight.',
  },
  {
    id: 'pizza',
    name: 'Pineapple pizza',
    need: { pineapple: 1, grain: 4, salt: 1 },
    wish: 'an argument about fruit',
    memory: 'No, listen. Listen. It is a fruit. You are laughing too much to answer.',
  },
  {
    id: 'tea',
    name: 'Ginger tea',
    drink: true,
    need: { ginger: 3, cane: 1 },
    wish: 'something for a sore throat',
    memory: 'I have a sore throat. I have not told anyone. The kettle is already on.',
  },
  {
    id: 'split',
    name: 'Banana split',
    need: { banana: 3, cane: 2, peanut: 1 },
    wish: 'half of something. The bigger half',
    memory: 'A line down the middle, drawn with a spoon. Your half is bigger. It was bigger last time.',
  },
  {
    id: 'satay',
    name: 'Peanut noodles',
    need: { peanut: 3, grain: 3, ginger: 1 },
    wish: 'noodles, in the rain',
    memory: "Rain hammering on a plastic roof, a paper bowl, somebody's elbow. All the lights of the market are in the puddles.",
  },
  {
    id: 'chips',
    name: 'Breadfruit chips',
    need: { breadfruit: 2, salt: 2 },
    wish: 'hot paper, on a cold beach',
    memory: 'Hot paper, cold beach. One gull, standing very close, looking the other way.',
  },
  {
    id: 'loaf',
    name: 'Banana bread',
    need: { banana: 3, grain: 3, peanut: 1 },
    wish: 'whatever makes a whole street smell like that',
    memory: 'The whole street smells of it. Every window is open, and everybody is home.',
  },
  {
    id: 'coffee',
    name: 'A proper coffee',
    drink: true,
    need: { coffee: 5 },
    wish: 'a quarter to seven in the morning',
    memory: 'Quarter to seven. The chair by the window, the latch that sticks. Nobody says a word yet.',
  },
  {
    id: 'hotchoc',
    name: 'Hot chocolate, for real',
    drink: true,
    need: { cocoa: 3, cane: 2 },
    wish: 'something hot after snow. The real one, not the almost one',
    memory: 'Gloves on the radiator. There it is. That is the one.',
  },
  {
    id: 'tiramisu',
    name: 'Tiramisu',
    need: { coffee: 3, cocoa: 2, cane: 2, grain: 2 },
    wish: 'something in layers, at a very full table',
    memory: 'A full table, everyone talking at once. You are telling me how it is made, and I am not writing it down.',
  },
  {
    id: 'chocolate',
    name: 'Chocolate ice cream',
    need: { cocoa: 4, vanilla: 2, cane: 3 },
    wish: 'the light in the kitchen, late, and a spoon',
    memory: 'The light is still on in the kitchen. I know which drawer the spoons are in.',
  },
];
// What a species gives when it is ripe: [its place in FOODS, how many], or null
const foodOf = (s) => {
  const f = FOODS.findIndex((d) => d.from[s.id]);
  return f < 0 ? null : [f, FOODS[f].from[s.id]];
};
/* The mixing game. You put a few foods in the printer, and if some dish is made of exactly those, you have found it.
   If not, the printer says how close you were to the nearest dish you don't know yet. */
const TRAY = 5; // the most foods that fit in at once
const FIRST = 'bread'; // the one recipe the ship comes with
const PARTS = DISHES.map((d) => FOODS.map((f, k) => k).filter((k) => d.need[FOODS[k].id])); // the foods in each dish, as places in FOODS
const dishOf = (ks) => DISHES.findIndex((d, n) => PARTS[n].length === ks.length && ks.every((k) => PARTS[n].includes(k)));
const maskOf = (ks) => ks.reduce((a, k) => a | (1 << k), 0);
/* The dish you were nearest to. hidden(n): it is still to be found, and every food in it can be had.
   Returns [its place in DISHES, what it shares with the tray, what it lacks, what doesn't belong], or null */
function nearest(ks, hidden) {
  let best = null,
    top = -99;
  DISHES.forEach((d, n) => {
    if (!hidden(n)) return;
    const both = ks.filter((k) => PARTS[n].includes(k)),
      lacks = PARTS[n].filter((k) => !ks.includes(k)),
      extra = ks.filter((k) => !PARTS[n].includes(k)),
      v = both.length * 0.5 - lacks.length - extra.length;
    if (both.length && v > top) {
      top = v;
      best = [n, both, lacks, extra];
    }
  });
  return best;
}
/* What the printer has to say about a tray that made nothing. knew: the foods you had already placed in that dish.
   Returns { say, sure: foods that certainly belong in it } */
function verdict(near, knew = []) {
  const called = (k) => FOODS[k].name.toLowerCase(),
    like = (k) => `something ${FOODS[k].is}`;
  if (!near) return { say: 'Beige. Nothing in there has anything to do with the rest.', sure: [] };
  const [, both, lacks, extra] = near,
    more = ['no', 'one', 'two', 'three', 'four'][lacks.length],
    told = lacks.find((k) => knew.includes(k)), // you had this one already, and left it out
    next = told ?? lacks[0];
  if (lacks.length === 1 && !extra.length)
    return told === undefined && !knew.includes(~next)
      ? { say: `So close. It only wants ${like(next)}.`, sure: [...both, ~next] }
      : { say: `So close. It is the ${called(next)}. It has to be the ${called(next)}.`, sure: [...both, next] };
  if (!lacks.length && extra.length === 1)
    return { say: `So close. Everything belongs but the ${called(extra[0])}.`, sure: both };
  if (lacks.length === 1 && extra.length === 1)
    return { say: `Nearly. Not the ${called(extra[0])}, but ${like(next)} instead.`, sure: both };
  if (!extra.length)
    return {
      say: `${both.length > 1 ? 'These belong together, but it is only half of something.' : 'It is the start of something.'} It wants ${more} more things, and one is ${like(next)}.`,
      sure: both,
    };
  if (!lacks.length)
    return { say: `It is in there somewhere, under too much else. Leave out the ${called(extra[0])}, for a start.`, sure: both };
  if (both.length > 1)
    return { say: `The ${called(both[0])} and the ${called(both[1])} belong together. The rest doesn't.`, sure: both };
  return { say: `Beige. The ${called(both[0])} is good for something, but not with this.`, sure: [] };
}
if (typeof module !== 'undefined')
  module.exports = { FOODS, SWAPS, PANTRY, DISHES, foodOf, TRAY, FIRST, PARTS, dishOf, maskOf, nearest, verdict };

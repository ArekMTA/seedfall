/* What you grow, and what the ship can make of it. No drawing in here, so the simulation can use it (see pictures.js).
   To add a food: an entry in FOODS and a picture in FOOD_ART. If it drops by itself, also a shape for the ground in FOOD_SHAPES (galley.js).
   To add a dish: an entry in DISHES and a picture in DISH_ART. */
// Only plants people really eat from, and the part of them they eat. from: the plant, and how many you get each time it is ripe
const FOODS = [
  { id: 'grain', name: 'Grain', is: 'floury', from: { wheat: 2, eelgrass: 2 } },
  { id: 'salt', name: 'Salty leaves', is: 'salty', from: { saltbush: 2, purslane: 2 } },
  { id: 'syrup', name: 'Syrup', is: 'sweet and sticky', from: { agave: 3, nipa: 3 } },
  { id: 'blossom', name: 'Ocotillo flowers', is: 'that smells of flowers', from: { ocotillo: 3 } },
  { id: 'bean', name: 'Palo verde beans', is: 'small, green and filling', from: { paloverde: 4 } },
  { id: 'pod', name: 'Mesquite pods', is: 'toasty, almost like caramel', from: { mesquite: 4 } },
  { id: 'pear', name: 'Cactus fruit', is: 'red, that stains your fingers', from: { saguaro: 4, nopal: 3 } },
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
  { id: 'cocoa', name: 'Cocoa beans', is: 'dark and bitter', from: { cocoa: 4 } },
  { id: 'vanilla', name: 'Vanilla pods', is: 'that smells like every cake at once', from: { vanilla: 2 } },
  // From the highland
  { id: 'blueberry', name: 'Blueberries', is: 'small and blue, that leaves your tongue blue too', from: { blueberry: 4 } },
  { id: 'potato', name: 'Potatoes', is: 'plain, dug up by hand', from: { potato: 3 } },
  { id: 'mint', name: 'Mint leaves', is: 'green and cold', from: { mint: 3 } },
  { id: 'strawberry', name: 'Wild strawberries', is: 'red and tiny, with its seeds on the outside', from: { strawberry: 2 } },
  { id: 'apple', name: 'Crab apples', is: 'crisp and sour', from: { apple: 4 } },
  { id: 'pinenut', name: 'Pine nuts', is: 'buttery, out of a cone', from: { stonepine: 4 } },
  // Later ones go at the end: the mixes you have tried are saved by place in this list. Open desert first, then the highland
  { id: 'melon', name: 'Desert melon', is: 'cool, and mostly water', from: { melon: 2 } },
  { id: 'gum', name: 'Acacia gum', is: 'clear and chewy, like amber', from: { acacia: 4 } },
  { id: 'baobab', name: 'Baobab fruit', is: 'chalky, and sour enough to tingle', from: { baobab: 5 } },
  { id: 'birch', name: 'Birch syrup', is: 'dark and sweet, tapped from a trunk', from: { birch: 3 } },
  { id: 'juniper', name: 'Juniper berries', is: 'that tastes the way a forest smells', from: { juniper: 3 } },
  // And the riverlands
  { id: 'radish', name: 'Radishes', is: 'crisp and peppery', from: { radish: 2 } },
  { id: 'wolfberry', name: 'Wolfberries', is: 'red and bright, somewhere near a tomato', from: { wolfberry: 3 } },
  // And the mangrove coast
  { id: 'samphire', name: 'Samphire', is: 'green that snaps, and tastes like a wave', from: { glasswort: 3 } },
  { id: 'coconut', name: 'Coconuts', is: 'white and milky, that you need a rock to get at', from: { coconut: 3 } },
  { id: 'seagrape', name: 'Sea grapes', is: 'purple, with more stone than grape', from: { seagrape: 3 } },
  { id: 'mangoapple', name: 'Mangrove apples', is: 'green and sour, a little like cheese', from: { mangroveapple: 4 } },
];
// What older pantries held, and what it counts as now
const SWAPS = { heart: 'syrup', pea: 'bean', seed: 'grain', nut: 'peanut', shoot: 'salt', fern: 'salt', lupini: 'beans' };
const PANTRY = 40; // the most of one food the ship can keep
/* Roughly in the order you can reach them. need: what goes in, and how much. No two dishes use the same set of foods.
   wish: what you catch yourself thinking about before you know the recipe. memory: what comes back to you with the first bite.
   secret: a silly one, to stumble on, and tell: what slips out when you are halfway there. eat: what the button says, if not Eat. */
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
    need: { pod: 4, date: 2, salt: 1 },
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
  // Out of the open desert
  {
    id: 'slices',
    name: 'Melon, with salt',
    need: { melon: 3, salt: 1 },
    wish: 'something with a rind, eaten outdoors',
    memory:
      'On the back step, leaning forward so it misses our shirts. You can spit a seed as far as the gate. I can nearly do it.',
  },
  {
    id: 'slush',
    name: 'Melon slush',
    drink: true,
    need: { melon: 3, syrup: 2 },
    wish: 'the machine by the till that never stopped turning',
    memory: 'The machine by the till, turning and turning. We mix every colour. It comes out brown. We drink it anyway.',
  },
  {
    id: 'porridge',
    name: 'Porridge',
    need: { grain: 3, baobab: 2, salt: 1 },
    wish: 'a spoon that stood up by itself',
    memory: 'Dark outside, school in an hour. The spoon stands up by itself. You start at the edge, where it is cooler.',
  },
  {
    id: 'sherbet',
    name: 'Sherbet dip',
    need: { baobab: 3, syrup: 1 },
    wish: 'something that fizzed, out of a paper bag',
    memory: 'A paper bag, a licked finger, back in, and again. One eye shuts by itself.',
  },
  {
    id: 'mallows',
    name: 'Toasted marshmallows',
    need: { gum: 3, syrup: 2 },
    wish: 'something on the end of a stick',
    memory: 'Mine has caught fire. You blow it out and tell me the black ones are the best ones. Then you give me yours.',
  },
  {
    id: 'gums',
    name: 'Fruit gums',
    need: { gum: 2, pear: 2, syrup: 1 },
    wish: 'a bag, going round the car',
    memory: 'The bag comes round again. There are only green ones left. Everybody is looking out of the window.',
  },
  // Out of the riverlands
  {
    id: 'pudding',
    name: 'Sticky date pudding',
    need: { date: 4, grain: 2, pod: 1 },
    wish: 'something sticky, with two spoons',
    memory: 'Two spoons, one bowl. You are looking at the last bit. I am looking at you looking.',
  },
  {
    id: 'tart',
    name: 'Fig tart',
    need: { fig: 4, grain: 2, wolfberry: 1 },
    wish: 'that bakery window',
    memory: 'A bakery window, in a town I am only passing through. The train is not for an hour.',
  },
  {
    id: 'dumplings',
    name: 'Bean dumplings',
    need: { bean: 3, grain: 3 },
    wish: 'flour, on everybody',
    memory: 'Flour to the elbows. Yours sit up like little purses. Mine look posted.',
  },
  {
    id: 'cookies',
    name: 'Cookies, still soft',
    need: { grain: 3, pod: 3 },
    wish: 'the plate that was only for visitors',
    memory: 'The good plate, out for visitors. There are no visitors. You slide it one inch closer.',
  },
  {
    id: 'stew',
    name: 'Campfire stew',
    need: { bean: 4, pod: 2, salt: 1 },
    wish: 'sparks going up in the dark',
    memory: 'Sparks going up. One guitar, three chords. My boots are too close to the fire again.',
  },
  {
    id: 'jelly',
    name: 'Jelly',
    need: { pear: 3, syrup: 2 },
    wish: 'something that would not keep still',
    memory: 'It is still moving. Nobody has touched the table. We are all watching it.',
  },
  {
    id: 'trail',
    name: 'Trail bar',
    need: { date: 3, grain: 2 },
    wish: 'something in a coat pocket, slightly bent',
    memory: 'Halfway up, in the wind, slightly bent from the pocket. You said it was flat. You said there was a view.',
  },
  {
    id: 'fruit',
    name: 'Fruit salad',
    need: { wolfberry: 2, fig: 2, date: 2 },
    wish: 'the bowl with the chip in it',
    memory: 'The bowl with the chip in it. Somebody has been through already and had all the good bits.',
  },
  {
    id: 'cake',
    name: 'Birthday cake',
    need: { grain: 4, date: 3, fig: 2, wolfberry: 2 },
    wish: 'candles',
    memory: 'Somebody gets the lights. Everyone breathes in to sing.',
  },
  {
    id: 'pickles',
    name: 'Pickled radishes',
    need: { radish: 3, salt: 2 },
    wish: 'the jar at the back, the one nobody could open',
    memory: 'You tap the lid on the worktop twice and hand it to me, as if that helped. It opens. You say you loosened it.',
  },
  {
    id: 'toastie',
    name: 'Radishes on toast',
    need: { radish: 2, grain: 2, salt: 1 },
    wish: 'something standing up, before anyone else was awake',
    memory: 'Eaten standing up, by the back door, in somebody else’s boots. The tap is still running outside.',
  },
  {
    id: 'tacos',
    name: 'Tacos',
    need: { radish: 2, bean: 3, grain: 3 },
    wish: 'food you have to lean over',
    memory: 'Three of us on one wall, all leaning forward. Most of it is on the pavement. Same again?',
  },
  {
    id: 'jug',
    name: 'Red cordial',
    drink: true,
    need: { wolfberry: 4 },
    wish: 'a jug on the grass, and a wasp to go with it',
    memory: 'A jug on the grass with a saucer over it. Your top lip is red. So is everybody’s.',
  },
  {
    id: 'leather',
    name: 'Fruit leather',
    need: { wolfberry: 3, fig: 2 },
    wish: 'something flat, swapped at a school gate',
    memory: 'You want two of mine for one of yours. We have been over this. It is not worth two.',
  },
  {
    id: 'granola',
    name: 'Granola',
    need: { grain: 3, wolfberry: 2, date: 1 },
    wish: 'a Sunday with nothing in it',
    memory: 'The radio is on low. Nobody has anywhere to be. You are picking the red ones out of mine.',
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
    id: 'fritters',
    name: 'Banana fritters',
    need: { banana: 2, breadfruit: 2, cane: 1 },
    wish: 'the cart on the corner, and the queue for it',
    memory: 'The oil spits, and the queue shuffles up by one. There is always an extra one in the bag. Nobody ever mentions it.',
  },
  {
    id: 'rocky',
    name: 'Rocky road',
    need: { cocoa: 2, gum: 2, peanut: 2, cane: 1 },
    wish: 'the tray that never had time to set',
    memory: 'It has to set overnight, it says. There is a corner gone. There are two corners gone.',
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
    id: 'sandwich',
    name: 'Peanut butter sandwich',
    need: { peanut: 3, grain: 3 },
    wish: 'triangles',
    memory: 'Cut corner to corner. It has to be corner to corner.',
  },
  {
    id: 'waffles',
    name: 'Banana waffles',
    need: { grain: 3, banana: 2, syrup: 2 },
    wish: 'a grid, and filling every square of it',
    memory: 'Every square gets filled, one at a time, before anyone may start. That is the rule.',
  },
  {
    id: 'lolly',
    name: 'Ice lolly',
    need: { pineapple: 1, pear: 2 },
    wish: 'a tune, two streets away',
    memory: 'That tune, two streets away. Shoes, or no shoes? No shoes. Run.',
  },
  {
    id: 'burger',
    name: 'Burger and fries',
    need: { breadfruit: 2, bean: 3, grain: 2, salt: 1 },
    wish: 'the drive home, with the bag between us',
    memory: 'One bag, two hands in it, every window down. Nobody is saving any for when we get in.',
  },
  {
    id: 'milkshake',
    name: 'Banana milkshake',
    drink: true,
    need: { banana: 3, cane: 1, vanilla: 1 },
    wish: 'the noise a straw makes at the end',
    memory: 'The noise the straw makes at the end. You do it again, because of my face.',
  },
  {
    id: 'doughnuts',
    name: 'Doughnuts',
    need: { grain: 4, cane: 3, vanilla: 1 },
    wish: 'a pink box, on the passenger seat',
    memory: 'A pink box on the passenger seat. There were six when I left.',
  },
  {
    id: 'iced',
    name: 'Iced coffee',
    drink: true,
    need: { coffee: 4, cane: 1, vanilla: 1 },
    wish: 'my name, spelled wrong',
    memory: 'Far too cold, far too expensive, and the name on the cup is nobody I know.',
  },
  {
    id: 'bar',
    name: 'Chocolate bar',
    need: { cocoa: 3, peanut: 2, cane: 2 },
    wish: 'counting squares',
    memory: 'Four squares each. You are counting out loud, and looking at mine.',
  },
  {
    id: 'mash',
    name: 'Buttery mash',
    need: { potato: 4, salt: 1 },
    wish: 'a well in the middle, for the gravy',
    memory: 'The back of the spoon makes a well in the middle. It holds. It holds. It goes.',
  },
  {
    id: 'mintea',
    name: 'Mint tea',
    drink: true,
    need: { mint: 4, syrup: 1 },
    wish: 'a small glass, poured from very high up',
    memory: 'Poured from high up, into a glass too hot to hold. Three of them, or it would be rude.',
  },
  {
    id: 'muffins',
    name: 'Blueberry muffins',
    need: { blueberry: 3, grain: 3, syrup: 1 },
    wish: 'the top half, and leaving the rest',
    memory: 'Only the tops are missing. Everyone at the table is looking at somebody else.',
  },
  {
    id: 'gnocchi',
    name: 'Gnocchi',
    need: { potato: 3, grain: 2, pinenut: 1 },
    wish: 'pressing a fork into every single one',
    memory: 'Flour up to the elbows. You press the fork in, I roll. Two hundred to go.',
  },
  {
    id: 'rosti',
    name: 'Potato rösti',
    need: { potato: 3, apple: 1 },
    wish: 'skis by the door, dripping',
    memory: 'Skis by the door, dripping. My face has not thawed yet. Somebody puts a hot plate down in front of me.',
  },
  {
    id: 'berries',
    name: 'A bowl of berries',
    need: { strawberry: 2, blueberry: 2, mint: 1 },
    wish: 'the ones that never made it home',
    memory: 'The bucket should be full by now. Show me your tongue.',
  },
  {
    id: 'jacket',
    name: 'Jacket potato',
    need: { potato: 5 },
    wish: 'something hot in each pocket',
    memory: 'One in each coat pocket, one for each hand. We are supposed to be eating them. We are nearly home.',
  },
  {
    id: 'taffy',
    name: 'Taffy on snow',
    need: { birch: 4 },
    wish: 'something poured straight onto the snow',
    memory: 'You pour it, and I have to count to ten. Six. I have never once got past six.',
  },
  {
    id: 'candied',
    name: 'Sugared nuts',
    need: { pinenut: 3, birch: 2 },
    wish: 'a hot paper bag, beside the ice',
    memory: 'The bag is hot inside my coat. You have the rail in one hand, and me in the other.',
  },
  {
    id: 'ripple',
    name: 'Blueberry ripple',
    need: { blueberry: 3, birch: 2 },
    wish: 'a little wooden spoon',
    memory: 'Little wooden spoons that taste of wood. The lights are up for the interval. Do not tell me how it ends.',
  },
  {
    id: 'fizz',
    name: 'Juniper fizz',
    drink: true,
    need: { juniper: 3, birch: 1, mint: 1 },
    wish: 'a tall glass, the same as everybody else had',
    memory: 'Laughing, from the next room. I am allowed one too, in a tall glass, with ice, the same as theirs.',
  },
  {
    id: 'hotpot',
    name: 'Mountain hotpot',
    need: { potato: 3, juniper: 2, pinenut: 1 },
    wish: 'a lid, and everybody waiting for it to come off',
    memory: 'The lid comes off, and nobody can see anybody. Your glasses are white. You are holding out your plate to the wall.',
  },
  {
    id: 'strawberries',
    name: 'Strawberries and cream',
    need: { strawberry: 4, vanilla: 1 },
    wish: 'folding chairs, and a match nobody was watching',
    memory: 'Folding chairs on the grass. Somebody is winning something. Pass the bowl back.',
  },
  {
    id: 'toffee',
    name: 'Toffee apple',
    need: { apple: 3, cane: 3 },
    wish: 'the smell of fireworks',
    memory: 'Gloves with no fingers. Everyone looks up at once, and the whole field turns green, then gold.',
  },
  {
    id: 'pesto',
    name: 'Pesto pasta',
    need: { pinenut: 3, mint: 2, grain: 3, salt: 1 },
    wish: 'the only thing I could cook, that first year',
    memory: 'The first kitchen that is mine. One pan, one fork, the window open. I could eat this every night, and I do.',
  },
  {
    id: 'breakfast',
    name: 'The full breakfast',
    need: { potato: 3, bean: 2, coffee: 1, salt: 1 },
    wish: 'a cafe with steamed up windows',
    memory: 'Steamed up windows and a red bottle on every table. Nobody says a word until the second cup.',
  },
  {
    id: 'spiced',
    name: 'Hot spiced apple',
    drink: true,
    need: { apple: 4, ginger: 1 },
    wish: 'holding a cup just to hold it',
    memory: 'Snow on the stalls, a brass band, a cup in both hands. I have not drunk any yet. I am only holding it.',
  },
  {
    id: 'pie',
    name: 'Apple pie',
    need: { apple: 4, grain: 3, cane: 1 },
    wish: 'something on a windowsill, cooling',
    memory: 'It is on the sill, cooling. Ten minutes, she says. The gate bangs. We are all home.',
  },
  {
    id: 'crumble',
    name: 'Apple and blueberry crumble',
    need: { apple: 3, blueberry: 3, pinenut: 2 },
    wish: 'the corner piece, where it has caught a little',
    memory: 'Rain on the glass, the good bowls, the corner piece. Nobody has to be anywhere.',
  },
  {
    id: 'mintchoc',
    name: 'Mint chocolate ice cream',
    need: { mint: 3, cocoa: 2, cane: 2 },
    wish: 'the green one. It was always the green one',
    memory: 'Every flavour there is, and you point at the green one. You do not even look at the others.',
  },
  {
    id: 'gateau',
    name: 'Chocolate cake',
    need: { cocoa: 3, grain: 3, cane: 3, vanilla: 1 },
    wish: 'two in the morning, and the light of the fridge',
    memory: 'Two in the morning, by the light of the fridge. It was for everyone. It was for everyone.',
  },
  {
    id: 'chocolate',
    name: 'Chocolate ice cream',
    need: { cocoa: 4, vanilla: 2, cane: 3 },
    wish: 'the light in the kitchen, late, and a spoon',
    memory: 'The light is still on in the kitchen. I know which drawer the spoons are in.',
  },
  // Off the coast
  {
    id: 'seachips',
    name: 'Salt and vinegar crisps',
    need: { samphire: 3, salt: 2 },
    wish: 'the packet you could hear from the next room',
    memory: 'You tear the bag down the side and lay it flat, so everyone can reach. Lips stinging. One more. One more.',
  },
  {
    id: 'focaccia',
    name: 'Focaccia',
    need: { grain: 3, samphire: 2, salt: 1 },
    wish: 'the oily bread that came in brown paper',
    memory: 'The paper has gone see-through. Salt on our fingers, and the ferry still an hour away. Nobody minds.',
  },
  {
    id: 'grapeice',
    name: 'Grape ice lolly',
    need: { seagrape: 3, syrup: 2 },
    wish: 'the purple kind, that stuck to your lip',
    memory: 'Wet footprints on hot paving. We show each other our tongues. Mine is worse. I have never been so proud.',
  },
  {
    id: 'macaroons',
    name: 'Coconut macaroons',
    need: { coconut: 3, syrup: 2 },
    wish: 'the ones on the top shelf, in the blue tin',
    memory: 'The blue tin, top shelf. I know which stair creaks. So do you, it turns out.',
  },
  {
    id: 'ricepudding',
    name: 'Coconut rice pudding',
    need: { grain: 3, coconut: 2, syrup: 1 },
    wish: 'whatever you made me when I couldn’t sleep',
    memory: 'Past midnight, one lamp on. You stir, and you don’t ask. By the time the bowl is empty I have told you.',
  },
  {
    id: 'sourfruit',
    name: 'Sour fruit with chilli salt',
    need: { mangoapple: 3, salt: 1, syrup: 1 },
    wish: 'something from a cart, out of a plastic bag, with a stick',
    memory: 'The cart by the school gate. It is so sour that we have to hold on to the railings. We go back every day.',
  },
  {
    id: 'greencurry',
    name: 'Green curry',
    need: { coconut: 3, samphire: 2, mangoapple: 2 },
    wish: 'the one you said wasn’t hot',
    memory: '“It isn’t hot,” you say, watching me. My ears are ringing. You push the water across the table, very slowly.',
  },
  {
    id: 'pbj',
    name: 'Peanut butter and jelly',
    need: { peanut: 3, seagrape: 3, grain: 2 },
    wish: 'something in the lunch box, cut into triangles',
    memory: 'Triangles, crusts off, and a note folded small under the apple. I read it under the desk. I still have it.',
  },
  {
    id: 'colada',
    name: 'Piña colada',
    drink: true,
    need: { coconut: 2, pineapple: 1, cane: 2 },
    wish: 'a drink with a tiny umbrella in it',
    memory: 'You put the umbrella behind my ear. The band knows four songs. They are starting again from the first.',
  },
  {
    id: 'bounty',
    name: 'Coconut chocolate bar',
    need: { coconut: 2, cocoa: 2, cane: 2 },
    wish: 'the last one left in the box at New Year',
    memory: 'Only these are left in the box. Everybody says they don’t like them. In the morning the box is empty.',
  },
  // Nobody has ever cooked these. They are not counted, and all the printer gives away is the tell
  {
    id: 'scale',
    name: 'Banana, for scale',
    secret: true,
    need: { banana: 1 },
    memory: 'It is exactly one banana long. At last, something I can be sure of.',
  },
  {
    id: 'letters',
    name: 'Alphabet soup',
    secret: true,
    need: { grain: 2, salt: 1, blossom: 1 },
    tell: 'For a moment it spelled something.',
    memory: 'It says HELLO. I stir it. It says HELLO AGAIN.',
  },
  {
    id: 'disco',
    name: 'A small disco',
    secret: true,
    eat: 'Dance',
    need: { pear: 1, blossom: 1, pod: 1 },
    tell: 'Is that a bass line?',
    memory: 'Somebody finds the switch for the big light, and turns it off. Oh, I know this one.',
  },
  {
    id: 'shades',
    name: 'A pineapple in sunglasses',
    secret: true,
    eat: 'Nod back',
    need: { pineapple: 1, coffee: 1 },
    tell: 'It looked at you over the top of something.',
    memory: 'It says nothing. It has clearly been somewhere better than this.',
  },
  {
    id: 'sock',
    name: 'One sock',
    secret: true,
    eat: 'Put it on',
    need: { cane: 2, pod: 1, salt: 1, coffee: 1 },
    tell: 'It smells faintly of laundry.',
    memory: 'Left foot. Still warm. The printer will not be taking questions.',
  },
  {
    id: 'planet',
    name: 'A very small planet',
    secret: true,
    need: { fig: 1, ginger: 1, cocoa: 1, blossom: 1 },
    tell: 'It has its own gravity. Only a little.',
    memory: 'It has a ring. It has weather. I look out of the window, and then back at the plate.',
  },
  {
    id: 'deluxe',
    name: 'Beige, deluxe',
    secret: true,
    need: { grain: 1, peanut: 1, banana: 1, breadfruit: 1, vanilla: 1 },
    tell: 'It has folded you a napkin.',
    memory: 'All those years of it, three times a day. Now it comes with a sprig on top.',
  },
  {
    id: 'bottle',
    name: 'A message in a bottle',
    secret: true,
    eat: 'Read it',
    need: { samphire: 1, coconut: 1, salt: 1 },
    tell: 'Something in there rustled.',
    memory: 'It is a shopping list. Milk, eggs, the good bread. It is in my handwriting.',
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
const REAL = DISHES.filter((d) => !d.secret); // the ones that count
const PARTS = DISHES.map((d) => FOODS.map((f, k) => k).filter((k) => d.need[FOODS[k].id])); // the foods in each dish, as places in FOODS
const dishOf = (ks) => DISHES.findIndex((d, n) => PARTS[n].length === ks.length && ks.every((k) => PARTS[n].includes(k)));
// One bit for each food, added up as plain numbers, so there is room for 52 of them. The first 31 come out as they always did
const maskOf = (ks) => ks.reduce((a, k) => a + 2 ** k, 0);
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
/* Tasting notes, by food: what a dish is like without it, and with it where it has no business. None of them names it. */
const TASTE = {
  grain: ['It falls apart on the fork. Nothing holds it together.', 'Heavy, and a bit like paste.'],
  salt: ['Flat. Nothing in it wakes the rest up.', 'Your mouth goes dry after one bite.'],
  syrup: ['Dry at the edges. Something ought to run down the sides.', 'It sticks to your teeth, and stays there.'],
  blossom: ['It tastes of something, and smells of nothing.', 'A little like soap.'],
  bean: ['It would leave you hungry. There is no body to it.', 'Mealy, where it should be smooth.'],
  pod: ['It wants a warmer, browner taste, as if it had seen a fire.', 'A toasted taste, right over the top of everything.'],
  pear: ['Pale. It should be brighter, and get on your hands.', 'Far too juicy. It has all gone pink.'],
  date: ['Gone too quickly. There should be something to chew on.', 'Chewy, where it ought to give.'],
  fig: ['Too smooth. You expect a tiny crunch, deep in something soft.', 'Soft and seedy, all of a sudden.'],
  cane: ['Not quite sweet enough, in a clean, plain sort of way.', 'Sweet on top of sweet.'],
  pineapple: ['It needs an edge. Something to make you squint.', 'Sharp enough to fight the rest.'],
  peanut: ['Thin. It should coat the roof of your mouth.', 'It coats your mouth, and the rest goes missing.'],
  banana: ['It should be softer than this, almost a cushion.', 'Mushy in the middle.'],
  ginger: ['It stays cool all the way down. There should be a glow at the back of the throat.', 'It burns, and not kindly.'],
  coffee: ['It would send you to sleep. It should do the opposite.', 'Now your heart is racing.'],
  breadfruit: ['It wants something plain and filling underneath.', 'A great deal of stodge, for no reason.'],
  cocoa: ['Bright all the way through. It needs something dark behind it.', 'A bitter, dusty finish that came from nowhere.'],
  vanilla: [
    'Almost round. One soft note is missing, the kind you smell before you taste.',
    'It smells like cake. It is not cake.',
  ],
  blueberry: ['It should burst a little, and stain.', 'It has all turned purple.'],
  potato: ['There is no comfort in it. The middle should be soft and earthy.', 'Earthy, and heavy with it.'],
  mint: ['It never cools down. The end of it should feel like breathing in.', 'Cold, like brushing your teeth.'],
  strawberry: ['It wants a quick, summery sort of sweetness.', 'Jam, out of nowhere.'],
  apple: ['Too soft and too kind. It needs a sour snap.', 'Sour enough to flatten the rest.'],
  melon: ['It could do with a long drink of water.', 'Watery. Somebody has left the tap on.'],
  gum: ['It gives up at the first bite. It ought to put up a fight.', 'You are still chewing. You will be for some time.'],
  baobab: ['Too polite. It should tingle at the sides of your tongue.', 'Chalky, and it makes one eye shut.'],
  birch: ['It is missing a dark, woody sort of sweetness.', 'Like licking a very sweet tree.'],
  radish: ['Too gentle. It wants a cold, peppery bite.', 'It snaps, and then it stings.'],
  wolfberry: ['There is a bright red note missing, halfway to a tomato.', 'Tart, and oddly like ketchup.'],
  juniper: ['There is no outdoors in it. It wants a breath of the woods.', 'Like a hedge.'],
  samphire: ['It wants something that snaps, and tastes of outdoors by the water.', 'You have swallowed a bit of sea.'],
  coconut: ['It is thin. Something rich and pale should be going round the edges.', 'It tastes like sun cream.'],
  seagrape: ['It should stain something. A dark, winey sort of sweet.', 'Purple, and full of stones.'],
  mangoapple: ['Too friendly. It needs a green sourness that makes your ears move.', 'Sour, with a whiff of the cheese drawer.'],
  pinenut: ['It could be richer. A buttery crunch, now and then.', 'Oily, and it gets between your teeth.'],
};
/* What the printer has to say about a tray that made nothing. knew: the foods you had already placed in that dish.
   few: you are down to the last dishes, and one right food is worth a proper hint. notes: you have the flavour notes. before: how often you have been
   near this dish. At first you only get a taste of what is wrong, then something like the food it wants, and only after that the food itself.
   Returns { say, sure: foods that certainly belong in it } */
function verdict(near, knew = [], few = false, notes = false, before = 9) {
  const called = (k) => FOODS[k].name.toLowerCase(),
    like = (k) => `something ${FOODS[k].is}`;
  if (!near) return { say: 'Nothing in there has anything to do with the rest.', sure: [] };
  const [, both, lacks, extra] = near,
    more = ['no', 'one', 'two', 'three', 'four'][lacks.length],
    told = lacks.find((k) => knew.includes(k)), // you had this one already, and left it out
    next = told ?? lacks[0],
    tastes = (k, much) => TASTE[FOODS[k].id][+much],
    stage = before + (notes ? 2 : 0);
  if (stage < 4) {
    const off = lacks.length + extra.length,
      opening = off === 1 ? 'So close.' : both.length > 1 ? 'There is something in this.' : 'One mouthful of it is right.';
    // One thing at a time: what it lacks, and on the next try what gets in the way
    if (stage < 2)
      return {
        say: `${opening} ${tastes(...(lacks.length && !(extra.length && before % 2) ? [next, false] : [extra[0], true]))}`,
        sure: [],
      };
    return {
      say: `${opening} ${lacks.length ? `It wants ${like(next)}.` : ''} ${extra.length ? tastes(extra[0], true) : ''}`
        .replace(/ +/g, ' ')
        .trim(),
      sure: both.length > 1 || off === 1 ? [...both, ...(lacks.length && !knew.includes(next) ? [~next] : [])] : [],
    };
  }
  if (lacks.length === 1 && !extra.length)
    return told === undefined && !knew.includes(~next)
      ? { say: `So close. It only wants ${like(next)}.`, sure: [...both, ~next] }
      : { say: `So close. It is the ${called(next)}. It has to be the ${called(next)}.`, sure: [...both, next] };
  if (!lacks.length && extra.length === 1)
    return { say: `So close. Everything belongs but the ${called(extra[0])}.`, sure: both };
  if (lacks.length === 1 && extra.length === 1)
    return { say: `Nearly. Swap the ${called(extra[0])} for ${like(next)}.`, sure: both };
  if (!extra.length)
    return {
      say: `${both.length > 1 ? 'These belong together, but it is only half of something.' : 'It is the start of something.'} It wants ${more} more things, and one is ${like(next)}.`,
      sure: both,
    };
  if (!lacks.length)
    return {
      say: `It is in there somewhere, under too much else. Leave out the ${notes ? extra.map(called).join(' and the ') : `${called(extra[0])}, for a start`}.`,
      sure: both,
    };
  if (both.length > 1 && notes)
    return {
      say: `The ${both.map(called).join(' and the ')} belong together. The ${extra.map(called).join(' and the ')} can go, and it wants ${like(next)}.`,
      sure: [...both, ~next],
    };
  if (both.length > 1)
    return { say: `The ${called(both[0])} and the ${called(both[1])} belong together. The rest doesn't.`, sure: both };
  if (few) return { say: `The ${called(both[0])} would go with ${like(next)}, and not with this.`, sure: [...both, ~next] };
  return { say: `The ${called(both[0])} would be good for something, but not with this.`, sure: [] };
}
/* What comes out of the printer when a mix is no dish at all (the pictures are FLOP_ART). of: the foods that lead to it.
   names: {a} is the food to blame. The same mix always goes wrong in the same way. */
const FLOPS = [
  {
    id: 'brick',
    of: ['grain', 'breadfruit', 'peanut', 'potato', 'pinenut'],
    names: ['Load-bearing {a}', 'Doorstop', 'A brick, still warm'],
    sound: 'stone',
  },
  {
    id: 'burnt',
    of: ['coffee', 'cocoa', 'pod'],
    names: ['Charcoal', 'Well done. Too well done', 'Used to be {a}'],
    sound: 'hiss',
  },
  {
    id: 'goo',
    of: ['syrup', 'cane', 'date', 'gum', 'birch'],
    names: ['Glue', 'The spoon lives here now', '{a}, in every direction'],
    sound: 'splat',
  },
  { id: 'wobble', of: ['salt', 'bean', 'blossom'], names: ['Pond', 'Salad, technically', 'It moved first'], sound: 'splat' },
  {
    id: 'puddle',
    of: ['pear', 'fig', 'banana', 'pineapple', 'strawberry', 'blueberry', 'apple', 'melon', 'wolfberry'],
    names: ['Puddle of the day', 'Smoothie, sort of', '{a}, but flatter'],
    sound: 'splat',
  },
  {
    id: 'fizz',
    of: ['ginger', 'vanilla', 'mint', 'baobab', 'juniper', 'radish'],
    names: ['It should not be hissing', 'Hold it away from your face', 'Lively'],
    sound: 'hiss',
  },
  { id: 'cube', of: [], names: ['Beige, again', 'Cube, medium', 'The usual'], sound: 'stone' },
  { id: 'hat', of: [], names: ['Beige, but it is trying'], sound: 'stone' },
];
function flopOf(ks) {
  const luck = (Math.imul(maskOf(ks) + 7, 2654435761) >>> 9) % 9973,
    blame = (f) => ks.filter((k) => f.of.includes(FOODS[k].id)),
    most = Math.max(...FLOPS.map((f) => blame(f).length)),
    by = (id) => FLOPS.find((f) => f.id === id),
    worst = FLOPS.filter((f) => blame(f).length === most),
    // Now and then it has made an effort. And when too many different things meet, it gives up
    f = luck % 23 === 0 ? by('hat') : most === 1 && ks.length > 2 && luck % 3 === 0 ? by('cube') : worst[luck % worst.length],
    name = f.names[(luck >> 3) % f.names.length].replace('{a}', () => FOODS[blame(f)[0]].name.toLowerCase());
  return { id: f.id, sound: f.sound, blame: FOODS[blame(f)[0]]?.id, name: name[0].toUpperCase() + name.slice(1) };
}
if (typeof module !== 'undefined')
  module.exports = {
    FOODS,
    SWAPS,
    PANTRY,
    DISHES,
    REAL,
    foodOf,
    TRAY,
    FIRST,
    PARTS,
    dishOf,
    maskOf,
    nearest,
    verdict,
    FLOPS,
    flopOf,
  };

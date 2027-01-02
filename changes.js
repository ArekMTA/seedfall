/* Patch notes. Every update that goes out gets an entry at the top, in plain words: what you will notice, not how it was done.
   id goes up by one each time. Whoever has not seen the newest is shown it when the game opens (`news` in main.js). */
const CHANGES = [
  {
    id: 19,
    date: '2 January 2027',
    title: 'The mangrove coast',
    parts: {
      New: [
        'A fifth place to fly to, on the west shore of the big lake: the mangrove coast.',
        'The tide comes in and goes out. At high water the sea covers most of the land and runs up the creeks, at low water it leaves bare mud. The panel in the corner says which way it is going.',
        'Salt: open sea on one side, nearly fresh water up the creek on the other. There is a map layer for it. Just above the tide the sun leaves ground saltier than the sea.',
        'Fourteen new plants: eelgrass under the water, cordgrass, glasswort and sea lavender on the salt marsh, purslane on the salt pans, red and black mangroves, nipa palms and mangrove apples up the creek, coconuts and sea grapes on the dry sand, and more.',
        'Roots catch mud. Every tide leaves a little where plants slow the water down, and new land rises out of the sea.',
        'Storm tides push the sea higher for a while.',
        'Four new foods and eleven new recipes. One of them is a secret.',
        'Twelve goals, and the coast shows on the planet as it turns green.',
      ],
    },
  },
  {
    id: 18,
    date: '2 January 2027',
    title: 'Open moor, and a better suit',
    parts: {
      New: [
        'The cold highland no longer ends up as forest. The wind blows straight over open ground however much you plant, so that stays moor: purple with heather at the end of summer, scarlet with blueberry in autumn.',
        'Woodland only grows where the land gives shelter: in hollows, and on the east side of cliffs and ridges. You can raise a ridge to make your own.',
        'Low ground around the tarn turns to bog as it thaws, white with cottongrass. Pour earth on it to plant anything else there.',
        'Two new highland goals at the end: 150 tiles of cottongrass, and heather and blueberry over 45% of the land.',
        'When a goal teaches you a recipe, it pops up with its picture and name.',
        'Keep an eye on the sky at night, wherever you are.',
        'The workshop has a new branch, Suit, with two levels of everything in it.',
        'Seed magnet: ripe seeds and food near you come to you as you walk. Settings can turn it off.',
        'Boots: walk and run faster.',
        'Spring heels and jump jets: jump higher, and in the end onto low cliffs.',
      ],
      Better: [
        'The Riverlands are inland now, south of the big lake and across it from the open desert.',
        'Stone pines have proper boughs of needles.',
        'Birch, apple and stone pine stand more wind, and so does lupine in the highland.',
        'Engine repair costs 4 inspiration, down from 9.',
        'The northern lights are seen from the highland only. The other places are too far from the pole.',
      ],
      Fixed: [
        'Fly there could do nothing at all when the browser had no room left for the place you were leaving. Places now take up a fifth of the space, and if the ship can’t leave it tells you why.',
        'Some goals read “You undefined 20% of the land” when you met them.',
      ],
    },
  },
  {
    id: 17,
    date: '2 January 2027',
    title: 'The jungle keeps the crater',
    parts: {
      New: [
        'The steamy crater grows into thick, humid jungle: giants overhead, tree ferns and bananas under them, mist between the trunks and green light below.',
        'Getting there is harder. Bare lava bakes in the sun, heat burns soil away in the open, and rain drains straight through and takes the nitrogen with it. Roots hold on to what the rain would take, and shade keeps the soil.',
        'Vanilla is a vine now. Plant it against the trunk of a grown kapok, banyan or breadfruit and it climbs as it grows, with flowers and pods all the way up. One to a tree. Vanilla you had away from those trees is gone, and its seeds are back in the vault, as many as fit.',
        'Two new goals at the end: close the roof over half the crater, and let vines hang from 30 trees.',
      ],
      Better: [
        'The planet from space has no green at all until you have grown something, and then it spreads outward from the places you have brought to life, quickest along coasts and rivers.',
        'Bananas make way for the big trees as the forest closes.',
        'Desert lupine and mint no longer grow in the crater. Mint is at home in the highland.',
        'Tree ferns and bananas look right from close by.',
      ],
    },
  },
  {
    id: 16,
    date: '2 January 2027',
    title: 'A planet worth looking at',
    parts: {
      New: [
        'The planet has seas, rivers and ice caps now. It starts out barren, and every goal you meet shows from space: green around that place, then clouds, then green along the coasts.',
        'Places you finished keep spreading as the others come alive. There are seven stages between barren and lush.',
        'When you open the travel page you see the planet as you last saw it, and then what has changed.',
      ],
      Better: [
        'A new tutorial for the open desert: shelter, feeding the ground, asking a plant what it lacks, and then your first grain, your first meal and your first tool, in your own time. You can replay it from the menu.',
      ],
    },
  },
  {
    id: 15,
    date: '2 January 2027',
    title: 'The river decides',
    parts: {
      New: [
        'The Riverlands grow in bands now: shady woods along the banks, tall golden grass across the flood plain, and dry scrub under the mesas.',
        'Floods keep leaving mud on the low ground, and it sets into clay. Trees on their own stay stunted in it. Mix in plants that break it up.',
        'Three new plants: wild radish, giant sacaton and wolfberry. The cactuses and other dry plants live in the open desert, and the kapok in the crater.',
        'Two new ingredients and six new dishes.',
      ],
      Better: [
        'Cattails grow taller, and can stand in water up to about a metre deep.',
        'The six sweet dishes of the Riverlands can be made from what grows there. Recipes you know stay known.',
        'Riverlands you had already planted are bare ground again, with the same hills. Your seeds, food, recipes and workshop ideas are all still with you.',
      ],
    },
  },
  {
    id: 14,
    date: '2 January 2027',
    title: 'The open desert',
    parts: {
      New: [
        'A new place to begin: a flat, stony plain where it never rains. Feed the ground, catch the dew, and it can become golden grassland with acacias, baobabs and cactuses.',
        'Deep water lies under the plain in a few pockets only, and the big trees need it. The Groundwater layer shows where.',
        'Five new plants: prickly pear, red oat grass, desert melon, umbrella acacia and baobab.',
        'Five new ingredients, from the open desert and the highland, and fourteen new dishes. Every place now has enough of its own to cook with.',
        'The engine is broken when you land. Mending it is an idea in the workshop, and after that the ship can fly.',
      ],
      Better: [
        'The desert you know is now the Riverlands, and comes second. Then the crater, then the highland. Planets you have already begun keep everything, and every place stays open to them.',
        'The later ideas in the workshop cost more, so there is something to look forward to in every place.',
        'Recipes you get for reaching a goal can be made from what grows there.',
        'The ringed planet hangs higher or lower in the sky, depending on how far you are from the equator.',
      ],
    },
  },
  {
    id: 13,
    date: '1 January 2027',
    title: 'Footprints',
    parts: {
      New: [
        'Snow has real depth under your feet. You leave boot prints in thin snow, and a trench with raised sides where it lies deep.',
        'Falling snow slowly fills your tracks, and a blizzard does it faster. Until then you can follow them back.',
      ],
      Better: ['The snow opens less widely around you as you walk through it.'],
    },
  },
  {
    id: 12,
    date: '1 January 2027',
    title: 'Red on the map too',
    parts: { Fixed: ['The highland’s red lichen layer is drawn in reds on the map, not in moss green.'] },
  },
  {
    id: 11,
    date: '1 January 2027',
    title: 'Hard country',
    parts: {
      New: [
        'Every place has a real year now. The highland swings hard, the desert has hot summers and mild winters, and the crater hardly changes. Plants go by the average over the year, so no single summer or winter will kill what suits a place.',
        'In the highland, plants that grow up in cold wind stay low and lean away from it. In shelter they grow tall. Nothing you already have gets shorter.',
        'Red lichens cover the highland’s cliffs and tree trunks in place of green moss: crusts, scarlet cups and hanging beards.',
      ],
      Balance: [
        'The highland is much windier, most of all in winter and in blizzards. Stone pine, birch, heather, cottongrass and blueberry stand it better than they did. Crab apple, strawberry, mint, potato and bluebell need good shelter.',
        'The highland is about 5 °C cooler, and its plants and the melting snow are adjusted to match.',
      ],
      Fixed: ['Fallen leaves no longer smear into yellow streaks down cliffs.'],
    },
  },
  {
    id: 10,
    date: '1 January 2027',
    title: 'Deep snow',
    parts: {
      Better: [
        'The highland sky now clouds over and turns grey when it snows, even before the first rain. Between falls, winter skies are paler.',
        'It snows a little more often in winter.',
        'Snow on low plants melts together into one smooth, rolling surface instead of many separate lumps.',
        'The snow gets deeper as it falls, settles in clear weather and sinks away in spring. It parts around you and around the spot you are working on.',
      ],
    },
  },
  {
    id: 9,
    date: '1 January 2027',
    title: 'Out of sight',
    parts: {
      Better: [
        'Hiding the struggling plants on the big map now hides their dots and the count on the round map too. It stays that way until you press Show.',
      ],
    },
  },
  {
    id: 8,
    date: '1 January 2027',
    title: 'First snow',
    parts: {
      New: [
        'The highland has seasons. From November it slowly freezes, and by December everything lies under snow. It melts again in spring.',
        'In winter it snows over the whole highland instead of raining, from a few flakes to a thick fall, with clear days between.',
        'The northern lights are different every night. Most are faint, but some fill the sky, more often in the highland.',
        'Every plant there has a snowy model. Snow settles on it piece by piece as winter deepens, and birches and crab apples drop their leaves.',
        'Plants rest through the winter. They stop growing and setting seed, but the cold does them no harm, and nothing you have thawed is lost.',
        'Fruit and seeds drop when the snow settles, so gather what is ripe before then. You get a warning.',
        'Blizzards are more likely in winter. In spring the meltwater soaks into the ground.',
      ],
      Better: [
        'The printer starts with tasting notes now. It only describes the food a dish wants once you have been near it twice, and only names foods after four tries.',
        'The struggling plants list on the map is much smaller, and Hide folds it away.',
        'The rising note when you gather seeds starts again after six clicks.',
        'New highland trips land in April.',
      ],
    },
  },
  {
    id: 7,
    date: '1 January 2027',
    title: 'Clearer scanning',
    parts: {
      Better: [
        'The seed scan no longer counts deep water as something to fix. Water too deep for the seed in your hand is grey, like the cliffs, and the other colours show only what you can put right.',
      ],
    },
  },
  {
    id: 6,
    date: '1 January 2027',
    title: 'Out of their depth',
    parts: {
      New: [
        'Plants drown if their roots stay under water too long. Plants of dry land last days, river trees weeks or months. Short floods do them no harm, and they recover between them.',
        'Cattails live in water up to 60 cm deep, banyan figs up to 35 cm, and cottongrass up to 20 cm. Their seedlings need it shallower.',
        'Point at a plant to see how long it has left. The struggling plants marker warns you too.',
        'A new map and scan layer shows where water usually stands, and how deep.',
      ],
      Better: [
        'Wild seeds no longer come up in lakes and rivers, and the seed scan counts deep water as something to fix.',
        'On planets you have already grown, plants standing in deep water will die back over the coming weeks and months. The seed finder can find the seeds of those you planted.',
      ],
      Fixed: [
        'The seed vault no longer says the ship is growing seeds for you.',
        'River and lake water no longer hides the colours of a scanned map.',
      ],
    },
  },
  {
    id: 5,
    date: '1 January 2027',
    title: 'Lost and found',
    parts: {
      New: [
        'A seed finder in the workshop, for 1 inspiration. Choose a seed, and it shows where others like it lie in the ground: asleep, or left where a plant died. Dig them up to use them again.',
        'If you run out of a seed before you have any inspiration, the seed finder is free.',
        'Digging with the shovel turns up seeds too.',
        'The seed vault shows how many seeds of each plant lie in the ground.',
      ],
      Better: [
        'The ship no longer grows seeds for you when you run low. Every seed you plant can be found again instead.',
        'New pictures for the workshop and for travelling, to match the food.',
      ],
      Gone: [
        'The watering tool, with the bigger can and the sprinkler head. Shelter, hollows, mulch and plants keep the ground damp. If you had made either, its inspiration is back.',
      ],
    },
  },
  {
    id: 4,
    date: '1 January 2027',
    title: 'Every seed counts',
    parts: {
      New: [
        'Fruit, pods and flowers leave the plant when you pick them, and grow back green at first. Blueberries, cocoa pods, bananas and apples all go. Cane and mint are cut back. Most flowers stay where they are.',
        'Point at a plant with the gather tool to see when its seeds are due, or what it still lacks.',
        'The seed vault shows how many of each plant are setting seed.',
        'Dates, figs, mesquite pods, palo verde beans, breadfruit and saguaro fruit can now be seen on the plant.',
      ],
      Better: [
        'You land with far fewer seeds, so where you put each one matters. Seeds you already have are yours to keep.',
        'Only a grown plant with everything it needs sets seed, and it takes its time. Look after a few, gather from them, and build up from there.',
        'Any grown plant still gives food, about half as often as before. It stays on the plant longer, so there is no rush.',
        'Plants are a little hardier once they are in the ground, and wheat, lupine and potatoes live longer.',
      ],
    },
  },
  {
    id: 3,
    date: '1 January 2027',
    title: 'Keep an eye on things',
    parts: {
      New: [
        'Pin a dish on the food screen. What it still needs stays in sight while you walk, with the plants that give it.',
        'Struggling plants: a small marker by the round map tells you when a kind is in trouble. The map shows where, and why.',
        'Bigger text, if you want it, under Settings.',
        'Scan colours that work for colour-blind eyes, under Settings. The coloured dots get shapes too.',
        'These notes, whenever something has changed. You can read them again from the menu.',
      ],
    },
  },
  {
    id: 2,
    date: '1 January 2027',
    title: 'Smoother all round',
    parts: {
      Better: ['Less stutter in big, grown worlds, and quicker saving.'],
      Fixed: [
        'Every idea in the workshop can be reached on small screens.',
        'The tutorial no longer covers the walking stick on a phone.',
        'Digs show at once, and the rake fills hollows with a full hopper.',
        'The scan goes off when you fly to another place.',
      ],
    },
  },
  {
    id: 1,
    date: '1 January 2027',
    title: 'The workshop',
    parts: { New: ['New dishes give you inspiration, and inspiration makes new tools in the ship.'] },
  },
];
if (typeof module !== 'undefined') module.exports = { CHANGES };

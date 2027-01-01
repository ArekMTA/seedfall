/* Patch notes. Every update that goes out gets an entry at the top, in plain words: what you will notice, not how it was done.
   id goes up by one each time. Whoever has not seen the newest is shown it when the game opens (`news` in main.js). */
const CHANGES = [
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

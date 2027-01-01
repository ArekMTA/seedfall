/* Patch notes. Every update that goes out gets an entry at the top, in plain words: what you will notice, not how it was done.
   id goes up by one each time. Whoever has not seen the newest is shown it when the game opens (`news` in main.js). */
const CHANGES = [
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

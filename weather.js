/* Spells of weather that come by chance once the planet has had its first rain. No DOM in here; the rules are in sim.js (`forecast`)
   and the look of them is in life.js.
   weeks: how many steps it lasts. odds: how likely now, given the planet w. warm: °C it pulls the ground towards. dry: how much faster
   the ground dries. gust: how much stronger the wind is. blow: wind where there is none, in m/s. damp: humidity added each step. */
const SPELLS = [
  {
    id: 'thunder',
    name: 'Thunderstorm',
    note: 'Heavy rain on the move. Each lightning strike feeds nitrogen to the soil',
    weeks: [4, 6],
    odds: (w) => (1 + Math.max(0, w.season)) * (1 - w.winter),
  },
  {
    id: 'soak',
    name: 'Soft rain',
    note: 'Light, steady rain everywhere. It soaks in instead of running off, so it is a good time to sow',
    weeks: [6, 9],
    dry: 0.7,
    odds: (w) => (1 + Math.max(0, -w.season)) * (w.bio.cold ? Math.min(1, w.green * 3) * (1 - w.winter) : 1), // where it is cold it would be snow
  },
  {
    id: 'mist',
    name: 'Mist',
    note: 'The air is thick with water, and leaves and soil drink it in',
    weeks: [6, 9],
    dry: 0.55,
    damp: 0.5,
    odds: (w) => (w.green > 0.12 ? 1.2 - 0.6 * w.season : 0),
  },
  {
    id: 'dust',
    name: 'Dust storm',
    note: 'Bare ground is on the move. Plants hold it, and the greener your planet, the fewer of these come',
    weeks: [4, 6],
    gust: 1.4,
    odds: (w) => Math.max(0, 1.6 - w.green * 3.2),
  },
  {
    id: 'heat',
    name: 'Heatwave',
    note: 'The ground dries fast. Shade, shelter and organic matter help',
    weeks: [6, 9],
    warm: 7,
    dry: 1.35,
    odds: (w) => (w.season > 0.2 ? 1.5 : 0),
  },
  {
    id: 'gale',
    name: 'Gale over the rim',
    note: 'Wind hardly ever finds its way down here. Tall plants are taking the worst of it for the small ones',
    weeks: [4, 6],
    blow: 9,
    odds: (w) => (w.bio.wind < 2 ? 0.4 : 0),
  },
  {
    id: 'blizzard',
    name: 'Blizzard',
    note: 'Snow on a hard wind. What you have planted close together will hardly feel it',
    weeks: [4, 6],
    warm: -5,
    gust: 1.35,
    odds: (w) => (w.bio.cold ? Math.max(0.4, 1.7 - w.green * 2) * (0.6 + 1.8 * w.winter) : 0),
  },
  {
    id: 'thaw',
    name: 'Warm wind',
    note: 'It comes down off the peaks, and the snow goes with it. Wet ground and bare patches are a good place to sow',
    weeks: [6, 9],
    warm: 6,
    odds: (w) => (w.bio.cold ? 1.2 * (1 - w.winter) : 0),
  },
  {
    id: 'flood',
    name: 'Flash flood',
    note: 'It rained hard in the hills, and the water is coming down the riverbed',
    weeks: [2, 3],
    odds: (w) => (w.course.length ? 0.9 : 0),
  },
  {
    id: 'surge',
    name: 'Storm tide',
    note: 'The wind has piled the sea up against the shore. For a while the tide comes much higher, and brings its salt with it',
    weeks: [60, 90],
    gust: 1.3,
    odds: (w) => (w.bio.sea ? 0.8 : 0),
  },
];
const CALM = [180, 420]; // seconds of play from one spell to the next, five minutes on average, however fast the planet's time goes by
if (typeof module !== 'undefined') module.exports = { SPELLS, CALM };

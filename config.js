/* What the tools, buttons and graphics settings are. Change numbers here, not in main.js. */
const KEY = 'seedfall-remastered-1',
  PREFS = 'seedfall-remastered-prefs';
const TICKS = 1.6; // steps per second at normal speed (see calendar.js)
const REACH = 26, // how far the tools reach, in metres
  NEAR = 13, // up to here ripe seeds show through leaves, in metres. Farther ones can be hidden by what stands in front
  EYE = 1.64,
  DAYLEN = 720; // a day lasts twelve minutes
// An element with a class, holding some text or other elements
const el = (tag, cls = '', ...kids) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  e.append(...kids);
  return e;
};
const I = (p) => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
// The first three are there from the start. The workshop makes the others (see TOOL_TECH)
const TOOLS = [
  ['plant', 'Plant', ''],
  [
    'gather',
    'Gather',
    '<path d="M4 12.500h16c0 4.500-3.500 7.500-8 7.500s-8-3-8-7.500zM12 10V7.500M8.500 9.500L7 7M15.500 9.500L17 7M12 4v.01M6 4.500v.01M18 4.500v.01"/>',
  ],
  [
    'clear',
    'Remove',
    '<path d="M12 12v-8M12 8c-3 0-4.500-1.500-4.500-4C10 4 12 5.500 12 8zM12 9.500c0-2.500 1.500-4 4.500-4 0 2.500-1.500 4-4.500 4zM8 15l8 6M16 15l-8 6"/>',
  ],
  ['dig', 'Dig', '<path d="M14.5 3.5l6 6M17.5 6.500L10 14M7.500 11.500l5 5c-1.500 3-4.500 4-8 4 0-3.500 0-7 3-9z"/>'],
  ['raise', 'Pour', '<path d="M4 4h16l-5.500 7v3h-5v-3zM12 17v.01M9.500 20.500v.01M14.500 20.500v.01M12 21v.01"/>'],
  ['level', 'Level', '<path d="M3 18.500h18M12 4v9M8.500 9.800L12 13.300l3.500-3.500M4 15l2-1.500M20 15l-2-1.500"/>'],
  [
    'find',
    'Find',
    '<circle cx="10.500" cy="9.500" r="6.500"/><path d="M15.300 14.300l5.700 6.200M10.500 13c-2.500-2-2.500-4.500 0-7 2.500 2.500 2.500 5 0 7z"/>',
  ],
];
const TOOL_TECH = { dig: 'shovel', raise: 'shovel', level: 'rake', find: 'finder' };
// Which parts of the hopper you can pour by themselves, and what makes that possible
const PORTIONS = [
  ['', 'Everything'],
  ['rock', 'Rock', 'sieve'],
  ['sand', 'Sand', 'sieve'],
  ['silt', 'Silt', 'sieve'],
  ['clay', 'Clay', 'sieve'],
  ['organic', 'Organic', 'sieve'],
  ['mulch', 'Mulch', 'mulch'],
];
// How to use what the workshop has made: with a mouse, and by touch
const HOW = {
  engine: ['Mended. Go back to the ship and choose where to go', 'Mended. Go back to the ship and choose where to go'],
  finder: [
    'Made. Find is tool 7. Choose which seed to look for in the vault, or with the wheel',
    'Made. Find is with your other tools. Choose which seed to look for in the vault',
  ],
  shovel: ['Made. Dig is tool 4, and Pour is tool 5', 'Made. Dig and Pour are with your other tools'],
  rake: ['Made. Level is tool 6', 'Made. Level is with your other tools'],
  pick: ['Made. Dig at the foot of a cliff', 'Made. Dig at the foot of a cliff'],
  sieve: ['Made. Hold Pour, and press B to choose what comes out', 'Made. Hold Pour, and choose what comes out above the tools'],
  blade: ['Made. Press R with Dig, Pour or Level in hand', 'Made. Tap the size button with Dig, Pour or Level in hand'],
  patch: ['Made. Press R with seeds in hand', 'Made. Tap Single with seeds in hand'],
  mixer: [
    'Made. Open the seed vault and add two or three kinds to the mix',
    'Made. Open the seed vault and add two or three kinds to the mix',
  ],
  mulch: ['Made. Hold Pour, and press B until it says Mulch', 'Made. Hold Pour, and choose Mulch above the tools'],
  clouds: ['Made. Press V where you want the rain', 'Made. Tap Shower where you want the rain'],
  basket: ['Made. Press R with Gather in hand', 'Made. Tap the size button with Gather in hand'],
  magnet: ['Made, and on. Settings can turn it off', 'Made, and on. Settings can turn it off'],
  magnet2: ['Made, and on. Settings can turn it off', 'Made, and on. Settings can turn it off'],
  spring2: [
    'Made. Press Space at the foot of a low cliff, and keep walking',
    'Made. Tap Jump at the foot of a low cliff, and keep walking',
  ],
  watch: ['Made. Look under the climate, top left', 'Made. Look under the climate, top left'],
};
const ACTS = [
  ['vault', 'Seeds', 'Q'],
  ['size', 'Patch', 'R'],
  ['scan', 'Scan', 'F'],
  ['about', 'About', 'E'],
  ['rest', 'Rest', 'C'],
  ['cloud', 'Shower', 'V'],
];
const SCREENS = { KeyQ: 'vault', Tab: 'vault', KeyM: 'map', KeyJ: 'notes', KeyN: 'graphs' }; // these keys open and close them
// Every other key that does one thing
const KEYS = {
  KeyR: 'size',
  KeyF: 'scan',
  KeyE: 'about',
  KeyC: 'rest',
  KeyG: 'same',
  KeyX: 'swap',
  KeyB: 'portion',
  KeyV: 'cloud',
  Escape: 'menu',
};
const SPEEDS = [
  [0, 'Pause time', '<path d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z"/>'],
  [1, 'Normal speed', '<path d="M8 5l11 7-11 7z"/>'],
  [3, 'Three times faster', '<path d="M4 5l8.500 7L4 19zM12.500 5l8.500 7-8.500 7z"/>'],
  [8, 'Eight times faster', '<path d="M2 6l6.500 6L2 18zM8.700 6l6.500 6-6.500 6zM15.400 6l6.500 6-6.500 6z"/>'],
];
const SIZES = [
  [0, 'Single'],
  [1, 'Patch'],
];
const DIGS = [
  [0.8, 'Narrow', 1.3],
  [2, 'Medium', 0.95],
  [5, 'Wide', 0.6],
]; // earth tools: radius in metres, name, metres a second in soft ground
// near, mid, far: metres out to which ground cover, shrubs and trees are drawn as full, simpler and simplest shapes. Past far, as pictures.
const QUALITY = {
  low: {
    px: 1,
    samples: 2,
    shadow: 1024,
    reach: 24,
    moss: 60, // metres at which cliff plants are still drawn
    grass: 4400,
    greach: 22,
    near: [5, 7, 9],
    mid: [12, 18, 28],
    far: [16, 24, 50],
    rays: false,
    fine: 0,
    soft: 0,
    shade: 6,
    motes: 160,
  },
  medium: {
    px: 1.25,
    samples: 4,
    shadow: 2048,
    reach: 34,
    moss: 100,
    grass: 10500,
    greach: 32,
    near: [9, 13, 17],
    mid: [22, 34, 48],
    far: [28, 40, 75],
    rays: true,
    fine: 1,
    soft: 0,
    shade: 4,
    motes: 300,
  },
  high: {
    px: 1.6,
    samples: 4,
    shadow: 2048,
    reach: 44,
    moss: 140,
    grass: 19500,
    greach: 44,
    near: [15, 21, 27],
    mid: [36, 56, 80],
    far: [42, 60, 120],
    rays: true,
    fine: 1,
    soft: 1,
    shade: 2,
    motes: 420,
  },
};
// The map shows the whole planet from far above
const FROM_ABOVE = { near: [0, 0, 0], mid: [0, 0, 40], far: [999, 999, 999] };
// Places nobody has photographed yet are drawn
const sketch = (sky, body) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient><radialGradient id="m"><stop stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><path fill="url(#s)" d="M0 0h320v180H0z"/>${body}</svg>`)}`;
const SKETCH = {
  coast: sketch(
    ['#7fb3c6', '#f6dcb4'],
    '<circle cx="92" cy="74" r="15" fill="#fff2cd"/><path fill="#5f9fae" d="M0 104h320v76H0z"/><path fill="#8cc0c4" d="M58 112h70v3H58zm96 9h58v3h-58zM30 128h44v3H30z"/><path fill="#3f6b4a" d="M196 108q6-34 34-32 12-20 38-12 30-6 52 18v26z"/><path stroke="#5d4a3e" stroke-width="4" fill="none" d="M214 104l-10 30m22-30v32m14-32l8 32m14-32l-4 34m18-34l12 32m10-32l2 34"/><path fill="#a58a6a" d="M320 130q-60-6-110 8t-210 14v28h320z"/>',
  ),
  savanna: sketch(
    ['#8fb3c4', '#f8cf94'],
    '<circle cx="86" cy="70" r="17" fill="#fff0c4"/><path fill="#c9906a" d="M0 108h34l8-9h46l7 9h94l9-13h58l8 13h56v72H0z"/><path fill="#cf9559" d="M0 116q160-10 320 0v64H0z"/><path fill="#dfae63" d="M0 136q150-16 320 2v42H0z"/><g fill="#5c4a34"><path d="M228 132l3-34-20-14 2-2 20 12 14-14 2 2-14 17 1 33z"/><ellipse cx="232" cy="80" rx="42" ry="7"/><ellipse cx="216" cy="74" rx="24" ry="5"/></g>',
  ),
  desert: sketch(
    ['#7fb0cf', '#f6d2a6'],
    '<circle cx="236" cy="62" r="15" fill="#fff1cf"/><path fill="#c98d6c" d="M0 112l24-3 6-34h48l8 30 34 6h70l7-46h58l9 42 56 6v67H0z"/><path fill="#b5744f" d="M0 128q70-20 150-4t170-6v62H0z"/><path fill="#dba06c" d="M0 146q90-22 170-3t150-4v41H0z"/>',
  ),
  crater: sketch(
    ['#6f979c', '#dfe0c8'],
    '<path fill="#66777c" d="M0 74l40-8 22-22 38 6 26 22 70 2 30-26 44-4 26 24 24 4v108H0z"/><path fill="#454a50" d="M0 98l30-34 34 8 12 34 60 12h70l20-36 40-14 54 20v92H0z"/><path fill="#2c2b30" d="M0 140q80-24 160-8t160-10v58H0z"/><g fill="url(#m)"><ellipse cx="96" cy="104" rx="30" ry="46"/><ellipse cx="226" cy="92" rx="36" ry="54"/><ellipse cx="164" cy="112" rx="22" ry="34"/></g>',
  ),
  highland: sketch(
    ['#6d9ccb', '#dfe9f2'],
    '<path fill="#8d93a3" d="M0 104l38-46 22 20 34-56 30 40 26-18 44 52 30-38 34 30 24-22 38 40v92H0z"/><path fill="#f6f9fc" d="M60 78l34-56 30 40-12 8-10-8-12 16-10-8zM12 90l26-32 14 13-12 12-10-4zM196 96l28-38 20 18-14 12-8-6-14 14z"/><path fill="#e6edf4" d="M0 128q70-24 150-6t170-8v84H0z"/><ellipse cx="206" cy="152" rx="66" ry="13" fill="#9fc3cf"/><path fill="#fff" d="M0 158q80-20 150-2t170 4v38H0z"/><path fill="#3f5f4c" d="M44 150l11-34 11 34zM66 158l9-28 9 28z"/>',
  ),
};
// How a goal is put once you have met it
const DONE = {
  Build: 'built',
  Break: 'broke',
  Bring: 'brought',
  Close: 'closed',
  Cool: 'cooled',
  Cover: 'covered',
  Establish: 'established',
  Feed: 'fed',
  Grow: 'grew',
  Hold: 'held',
  Keep: 'kept',
  Let: 'let',
  Make: 'made',
  Melt: 'melted',
  Raise: 'raised',
  Shade: 'shaded',
  Shelter: 'sheltered',
  Thaw: 'thawed',
  Turn: 'turned',
};
const LANDING = { x: 5.5, z: 14, y: 0, vy: 0, gx: 0, gz: 0, yaw: 0.34, pitch: -0.06 }; // where you stand when you arrive
// Sowing. GAP: metres each kind of plant likes between itself and the next: ground cover, shrubs, trees. SPAN: radius of each brush size.
const GAP = [1.5, 2.3, 4.6],
  SPAN = [0, 4.9];
const TONES = {
  plant: '#a9d46a',
  dig: '#6fd0de',
  raise: '#ffc27a',
  level: '#f6dcb4',
  clear: '#ff8f86',
  gather: '#ffd98a',
  find: '#c4e58a',
};
const HELP = {
  touch: [
    ['Left thumb', 'Walk. Push to the edge to run'],
    ['Right thumb', 'Look around'],
    ['Use', 'Plant, gather, or hold to dig and pour. Slide it to aim'],
    ['Tools', 'Tap the one in hand to put it away'],
    ['Round map', 'Open the map, its layers, and any plants in trouble'],
    ['Season dial', 'Open your field notes'],
    ['Your ship', 'Walk up and tap it, to make food, come up with new tools or fly to a new biome'],
  ],
  keys: [
    ['W A S D', 'Walk. Shift to run, Space to jump'],
    ['Mouse', 'Look. Click to use. The wheel changes seed with Plant or Find, or the size of other tools'],
    ['1 to 7', 'Tools. The same key again puts the tool away'],
    ['Q', 'Seed vault. A dot means a seed has just woken'],
    ['G', 'Take the seed of the plant you point at'],
    ['X', 'Swap back to the last seed'],
    ['R', 'Tool size, once the workshop has made a bigger one'],
    ['B', 'Which part of your hopper to pour, with the sieve or mulch'],
    ['V', 'Call down a shower, with cloud seeding'],
    ['F', 'Scan the ground'],
    ['E', 'About this seed or tool'],
    ['M', 'Map, and any plants in trouble'],
    ['J', 'Field notes'],
    ['N', 'Graphs'],
    ['Your ship', 'Walk up and click it, to make food, come up with new tools or fly to a new biome'],
    ['C', 'Sit and rest, or sleep until morning'],
    ['H', 'Hide everything but the view'],
    ['T, P', 'Faster time, pause time'],
  ],
};

/* What the tools, buttons and graphics settings are. Change numbers here, not in main.js. */
const KEY = 'seedfall-remastered-1',
  PREFS = 'seedfall-remastered-prefs';
const TICKS = 1.6; // weeks per second at normal speed
const NAMES = ['Winter', 'Spring', 'Summer', 'Autumn'],
  REACH = 26, // how far the tools reach, in metres
  EYE = 1.64,
  DAYLEN = 720; // a day lasts twelve minutes
const I = (p) => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const TOOLS = [
  ['plant', 'Plant', ''],
  ['dig', 'Dig', '<path d="M14.5 3.5l6 6M17.5 6.500L10 14M7.500 11.500l5 5c-1.500 3-4.500 4-8 4 0-3.500 0-7 3-9z"/>'],
  ['raise', 'Pour', '<path d="M4 4h16l-5.500 7v3h-5v-3zM12 17v.01M9.500 20.500v.01M14.500 20.500v.01M12 21v.01"/>'],
  ['level', 'Level', '<path d="M3 18.500h18M12 4v9M8.500 9.800L12 13.300l3.500-3.500M4 15l2-1.500M20 15l-2-1.500"/>'],
  [
    'wall',
    'Wall',
    '<rect x="3" y="14" width="8.500" height="5.500" rx="2"/><rect x="12.500" y="14" width="8.500" height="5.500" rx="2"/><rect x="7.500" y="7" width="9" height="5.500" rx="2"/>',
  ],
  [
    'clear',
    'Remove',
    '<path d="M12 12v-8M12 8c-3 0-4.500-1.500-4.500-4C10 4 12 5.500 12 8zM12 9.500c0-2.500 1.500-4 4.500-4 0 2.500-1.500 4-4.500 4zM8 15l8 6M16 15l-8 6"/>',
  ],
  [
    'water',
    'Water',
    '<path d="M12 3.500c3.500 4.500 5.500 7.300 5.500 10a5.500 5.500 0 0 1-11 0c0-2.700 2-5.500 5.500-10zM9.300 14a2.800 2.800 0 0 0 2.500 2.700"/>',
  ],
  [
    'gather',
    'Gather',
    '<path d="M4 12.500h16c0 4.500-3.500 7.500-8 7.500s-8-3-8-7.500zM12 10V7.500M8.500 9.500L7 7M15.500 9.500L17 7M12 4v.01M6 4.500v.01M18 4.500v.01"/>',
  ],
];
const ACTS = [
  ['vault', 'Seeds', 'Q'],
  ['size', 'Patch', 'R'],
  ['scan', 'Scan', 'F'],
  ['about', 'About', 'E'],
  ['rest', 'Rest', 'C'],
];
const SPEEDS = [
  [0, 'Pause time', '<path d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z"/>'],
  [1, 'Normal speed', '<path d="M8 5l11 7-11 7z"/>'],
  [3, 'Three times faster', '<path d="M4 5l8.500 7L4 19zM12.500 5l8.500 7-8.500 7z"/>'],
  [8, 'Eight times faster', '<path d="M2 6l6.500 6L2 18zM8.700 6l6.500 6-6.500 6zM15.400 6l6.500 6-6.500 6z"/>'],
];
const SIZES = [
  [0, 'Single'],
  [1, 'Patch'],
  [2, 'Field'],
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
    moss: 100, // metres at which cliff plants are still drawn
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
    moss: 140, // metres at which cliff plants are still drawn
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
// Sowing. GAP: metres each kind of plant likes between itself and the next: ground cover, shrubs, trees. SPAN: radius of each brush size.
const GAP = [1.5, 2.3, 4.6],
  SPAN = [0, 4.9, 8.6];
const TONES = {
  plant: '#a9d46a',
  dig: '#6fd0de',
  raise: '#ffc27a',
  level: '#f6dcb4',
  wall: '#d8c6b8',
  clear: '#ff8f86',
  water: '#7fd2f0',
  gather: '#ffd98a',
};
const HELP = {
  touch: [
    ['Left thumb', 'Walk. Push to the edge to run'],
    ['Right thumb', 'Look around'],
    ['Use', 'Plant, gather, or hold to dig and pour. Slide it to aim'],
    ['Round map', 'Open the map and its layers'],
    ['Season dial', 'Open your field notes'],
  ],
  keys: [
    ['W A S D', 'Walk. Shift to run, Space to jump'],
    ['Mouse', 'Look. Click to use. The wheel changes seed, or the size of other tools'],
    ['1 to 8', 'Tools. 8 gathers ripe seeds'],
    ['Q', 'Seed vault. A dot means a seed has just woken'],
    ['G', 'Take the seed of the plant you point at'],
    ['X', 'Swap back to the last seed'],
    ['R', 'Tool size'],
    ['F', 'Scan the ground'],
    ['E', 'About this seed or tool'],
    ['M', 'Map'],
    ['J', 'Field notes'],
    ['N', 'Graphs'],
    ['C', 'Sit and rest, or sleep until morning'],
    ['H', 'Hide everything but the view'],
    ['T, P', 'Faster time, pause time'],
  ],
};

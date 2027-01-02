/* The ecosystem model. No drawing or DOM in here, so it can run headless (see test.js).
   One tick is one step, which the code calls a week (see calendar.js). */
if (typeof module !== 'undefined')
  Object.assign(
    globalThis,
    require('./calendar.js'),
    require('./species.js'),
    require('./biomes.js'),
    require('./foods.js'),
    require('./tech.js'),
    require('./terrain.js'),
    require('./records.js'),
    require('./weather.js'),
  );

const W = 96,
  H = 64,
  N = W * H;
const FKEYS = FACTORS.map((f) => f.id); // order used by packed needs
const SHADE = FKEYS.indexOf('shade'),
  WIND = FKEYS.indexOf('wind'),
  WATER = FKEYS.indexOf('water'),
  FLOOD = FKEYS.indexOf('flood');
const WAIT = 8 / ONE_DAY; // days in one count of a sleeping seed's patience
const mixed = ([a, b], t) => a + (b - a) * t;
const LOAM_CLAY = 20,
  LOAM_SILT = 40; // %, what good soil settles at
const POND_CLAY = 80; // %, the most that gathers under deep water
const CRUMBLE = 0.004, // how fast clay left by water crumbles again: the share of the way it goes every fourth step
  BAKE = 0.0026; // how fast rain and sun seal open ground
const CHIP = 2; // metres a cliff can be cut down
const RUBBLE = { swell: 1.5, rock: 0.35, clay: 2, silt: 6 }; // broken cliff takes up more room than it did, and is stones and sand
const VENTS = 12; // steam vents in the crater
const LANDS = { savanna: Savanna, crater: Crater, highland: Highland, coast: Coast }; // the lie of the land, where it isn't mesas and a river
// Cold places. Snow lies where the ground is colder than this, in °C, and is gone where it is warmer than that. In between, patches
const SNOW = [-5, 0],
  BARE = 25, // %, under which the ground counts as free of snow, and a pool as free of ice
  FROST = 25; // added to temperatures where they are saved, so they are never below zero
// Wind carries moisture off, out of the ground, the ponds and the air alike. How fast at so many m/s: 1 in the open desert, a quarter of that in still air
const airing = (v) => 0.18 + v * 0.089;
const PATCHY = 0.174; // how much the wind differs from tile to tile
const WAKE = 0.88; // how much of the shelter behind a plant is left one tile further on
const SLOPE = 0.18; // the wind drifts this many tiles down for each tile across
// Keeping their distance in the driest place: [tiles around, how many of their layer fit in there], for ground plants, shrubs and trees
const APART = [[0], [3, 5], [4, 2]],
  ROOMS = [0, 1, 2].map((l) => [...PLACES.keys()].filter((q) => PLACES[q] === l && q !== UNDER));
const HOLD = [60, 240]; // cubic metres of earth the hopper carries, before and after the bigger one
const MULCH = 0.05, // metres of organic matter that cover the ground completely
  ROT = 0.003; // the share of it that turns to soil each week
const SALTS = MONTH / 2; // weeks between two showers you call down yourself
const AHEAD = 180; // seconds before it comes that the next weather is settled
const DEW = 0.026,
  DEW_MAX = 0.37; // water the night air leaves on the ground each week, for each % of humidity, and the most it can leave
const MAX_H = 3; // metres you can dig or raise
const FINE = 4,
  FW = W * FINE,
  FH = H * FINE,
  FN = FW * FH,
  CELL = 2 / FINE,
  CELL_V = CELL * CELL; // the ground itself is finer: 4 x 4 cells of half a metre in every tile
const WALL_H = 1.6; // height of a stone wall in metres
// Water. DEEP units on a tile stand one metre deep.
const DEEP = 200,
  STEPS_W = 14, // steps the water takes each week
  CM = 100 / DEEP,
  POOL = 7, // from here on a tile counts as under water
  WEIR = -1.7, // how high the river stands where it leaves the map, in metres. The plain around it is at 0.
  FULL = 46, // how much water, in %, soil can hold against its own weight. The rest drains away below
  DRAIN = 5, // what open land loses from standing water each week
  SPRING = 6; // what a full water table feeds into each tile of the riverbed in a week
// The eight ways out of a tile, and how long a step is each way
const AROUND = [
  { a: 1, b: 0, l: 1 },
  { a: -1, b: 0, l: 1 },
  { a: 0, b: 1, l: 1 },
  { a: 0, b: -1, l: 1 },
  { a: 1, b: 1, l: 1.4 },
  { a: 1, b: -1, l: 1.4 },
  { a: -1, b: 1, l: 1.4 },
  { a: -1, b: -1, l: 1.4 },
];
// Runs f(tile, x, y) for every tile within r tiles of a point, and stops if f says true
const nearby = (x, y, r, f) => {
  const x0 = Math.max(0, Math.floor(x) - r),
    x1 = Math.min(W - 1, Math.floor(x) + r),
    y1 = Math.min(H - 1, Math.floor(y) + r);
  for (let b = Math.max(0, Math.floor(y) - r); b <= y1; b++)
    for (let a = x0; a <= x1; a++) if (f(b * W + a, a, b) === true) return;
};
// The average of a tile's four neighbours. Past the edge of the map, the tile counts for itself
const beside = (v, i) => {
  const x = i % W;
  return (v[x ? i - 1 : i] + v[x < W - 1 ? i + 1 : i] + v[i >= W ? i - W : i] + v[i < N - W ? i + W : i]) / 4;
};
// What the wind brings to a tile (x > 0) from the column before it
const upwind = (v, x, y) => {
  const p = Math.max(0, y - SLOPE),
    j = p | 0,
    m = p - j,
    a = j * W + x - 1;
  return v[a] * (1 - m) + v[j + 1 < H ? a + W : a] * m;
};

// The soil triangle: the twelve standard names for a mix of clay, silt and sand, in %
const texture = (clay, silt) => {
  const sand = 100 - clay - silt;
  if (silt + 1.5 * clay < 15) return 'sand';
  if (silt + 2 * clay < 30) return 'loamy sand';
  if (clay >= 40) return silt >= 40 ? 'silty clay' : sand > 45 ? 'sandy clay' : 'clay';
  if (clay >= 35 && sand > 45) return 'sandy clay';
  if (clay >= 27) return sand > 45 ? 'sandy clay loam' : sand > 20 ? 'clay loam' : 'silty clay loam';
  if (clay < 12 && silt >= 80) return 'silt';
  if (silt >= 50) return 'silt loam';
  if (clay >= 20 && silt < 28 && sand > 45) return 'sandy clay loam';
  return clay >= 7 && silt >= 28 && sand <= 52 ? 'loam' : 'sandy loam';
};

// How many tiles must suit a sleeping seed before it wakes
const ROOM = 12;
// How well a value suits a need: 1 where the plant is happy, 0 where it dies, and less the further off it is
// n: where its four limits start in the list
const grade = (v, r, n = 0) =>
  v < r[n + 1] ? (v - r[n]) / (r[n + 1] - r[n]) : v > r[n + 2] ? (r[n + 3] - v) / (r[n + 3] - r[n + 2]) : 1;
const THRIVING = 0.97, // every condition graded at least this well: nothing left to put right
  HARDY = 0.27, // what an established plant can do without
  STRAY = 0.33, // how often seeds blow about without a proper crop, next to how often there is one
  HANG = 1.6; // seeds and food stay on the plant from 1 up to this, then drop
const FATAL = 0.3; // one condition graded this low is enough to kill a plant
// Growth per week for each layer, as a share of a species' own pace: ground cover fills out in a year or two, shrubs in about five, trees in fifteen to twenty-five
const PACE = [0.11, 0.06, 0.03];
// Leaves come before height: a half-grown plant already does three quarters of the work
const leaf = (z) => z * (2 - z);
// How much of a crown's shade falls 0, 1 and 2 tiles away, for ordinary trees and giants
const CROWN = { 1: [1, 0.55], 2: [1, 0.75, 0.4] };
const OLD_GOALS = ['pioneers', 'hollows', 'calm', 'builders', 'rich', 'trees', 'saguaro', 'humid', 'cottonwood', 'fern'];

/* The species table is made to be read. The hot loops use these flat lists instead, which are several times quicker.
   WANTS: five numbers for each need of a kind, its four limits and then which factor it is. YOUNG: the same for a seedling.
   EACH: one list for each other property, by kind. */
const flat = (needs) => Float64Array.from(Object.entries(needs).flatMap(([id, r]) => [...r, FKEYS.indexOf(id)])),
  WANTS = SPECIES.map((s) => flat(s.needs)),
  YOUNG = SPECIES.map((s) => flat({ ...s.needs, ...s.young }));
const EACH = {};
for (const g of ['shade', 'block', 'litter', 'fix', 'sweat', 'hold', 'bind', 'loosen', 'crack', 'warm', 'lift'])
  EACH[g] = Float64Array.from(SPECIES, (s) => s.gives[g] || 0);
for (const p of ['layer', 'roots', 'grow', 'life', 'tall', 'wide']) EACH[p] = Float64Array.from(SPECIES, (s) => s[p] || 0);
EACH.wades = Float64Array.from(SPECIES, (s) => s.needs.flood[2]); // cm of standing water it can live in
EACH.lasts = Float64Array.from(SPECIES, (s) => s.wade.hold); // steps it lasts in deeper water
// Grasses of open country, as they are numbered on the land
const GRASS = new Set(['wheat', 'galleta', 'oatgrass'].map((id) => kindOf(id) + 1));
const MANGROVES = new Set(['redmangrove', 'blackmangrove', 'mangroveapple', 'nipa'].map((id) => kindOf(id) + 1));
const MOOR = new Set(['heather', 'blueberry'].map((id) => SPECIES.findIndex((s) => s.id === id) + 1));
// Which kinds give food
const EATEN = SPECIES.map((s) => !!foodOf(s));
// How much of its height a plant gives up where it grows in a hard, cold wind
EACH.stoop = Float64Array.from(SPECIES, (s) => s.stoop ?? [0.15, 0.4, 0.62][s.layer]);
EACH.every = Float64Array.from(SPECIES, (s) => s.seed.every);
EACH.quenched = Float64Array.from(SPECIES, (s) => (s.needs.water ? s.needs.water[2] : 100)); // the water it is happy up to
// How much of a tile a full-grown plant covers, for each place in it
const GROUND = [0, 4]; // the places a climber can root in
const CLIMBS = SPECIES.map((s) => s.climbs && new Set(s.climbs.map((id) => SPECIES.findIndex((h) => h.id === id) + 1))), // the trees a climber can go up
  STOUT = 0.4; // and how far grown they have to be
const COVERS = PLACES.map((l) => [0.4, 0.6, 1][l]);
// How much of a crown's shade reaches the tiles around it: for a tree by steps taken, for a giant by rings
const UNDER_TREE = [0.95, 0.62, 0.4],
  UNDER_GIANT = [0.95, 0.7, 0.35];

// Smooth value noise, 0..1
function noiseField(rand, cell, octaves = 3) {
  const out = new Float32Array(N);
  let amp = 1,
    tot = 0;
  for (let o = 0; o < octaves; o++) {
    const c = cell / 2 ** o,
      gw = Math.ceil(W / c) + 2,
      g = Float32Array.from({ length: gw * (Math.ceil(H / c) + 2) }, rand);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const u = x / c,
          v = y / c,
          i = u | 0,
          j = v | 0;
        let a = u - i,
          b = v - j;
        a = a * a * (3 - 2 * a);
        b = b * b * (3 - 2 * b);
        const p = j * gw + i;
        out[y * W + x] += amp * ((g[p] * (1 - a) + g[p + 1] * a) * (1 - b) + (g[p + gw] * (1 - a) + g[p + gw + 1] * a) * b);
      }
    tot += amp;
    amp /= 2;
  }
  return out.map((v) => v / tot);
}

// Packing numbers into text for the save: one byte each, or two bytes in thousandths
const bytes = (a) => {
  let s = '';
  for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode.apply(null, a.subarray(i, i + 8192));
  return btoa(s);
};
const pack = (a, by) => {
  const o = new Uint8ClampedArray(a.length); // rounds and clamps by itself
  for (let i = 0; i < o.length; i++) o[i] = a[i] * by;
  return bytes(o);
};
const unpack = (s, to, by = 1) => {
  const t = atob(s);
  if (t.length !== N) throw Error('bad save');
  for (let i = 0; i < N; i++) to[i] = t.charCodeAt(i) / by;
};
const pairs = (a) => {
  const o = new Uint16Array(a.length);
  for (let i = 0; i < o.length; i++) o[i] = Math.round(a[i] * 1000) + 32768;
  return bytes(new Uint8Array(o.buffer));
};
const unpair = (s) => {
  const t = atob(s);
  return Float32Array.from(
    { length: t.length / 2 },
    (_, i) => (t.charCodeAt(i * 2) + t.charCodeAt(i * 2 + 1) * 256 - 32768) / 1000,
  );
};
// The fine cells of a tile
const cells = (i) =>
  Array.from({ length: FINE * FINE }, (_, k) => (((i / W) | 0) * FINE + ((k / FINE) | 0)) * FW + (i % W) * FINE + (k % FINE));

const SMOOTH = new Set(['fanpalm', 'saguaro', 'banana']); // trunks that nothing can climb

class World {
  constructor(seed = (Math.random() * 1e9) | 0, flat = false, biome = 'desert') {
    this.seed = seed;
    this.bio = BIOMES[biome]; // which place this is
    this.lean = this.bio.lean ?? 5; // nitrogen in bare ground, %
    this.kinds = this.bio.kinds; // the SPECIES that belong here, by number
    this.flat = flat;
    this.rand = rng(seed);
    const r = this.rand;
    const f = () => new Float32Array(N);
    // One number per tile for each of these
    for (const k of [
      ...['land', 'cliff', 'high', 'lofty', 'gravel'], // the lie of the land: see carve and shape
      ...['temp', 'hum', 'wind', 'water', 'soil', 'nitro', 'shade', 'shadeShrub', 'shadeTree', 'brew'], // conditions
      ...['plain', 'verge'], // how far into the flood plain a tile lies, and how close to the banks, 0..1
      ...['risen'], // deep water that tree roots let out around them at night, 0..1
      ...['mulch'], // how much of the ground lies under it, 0..1
      ...['rock', 'dead', 'grip', 'silt'], // rock in %, litter not yet rotted, how firmly the ground is held in %, and earth carried by water in metres
      ...['wet', 'pool', 'fx', 'fy', 'seep'], // water: see below
      ...['brim'], // the height of the water on a tile, or reaching into its low side from the next one. -99 for none
      ...['flood'], // how deep water usually stands here, in cm. It rises over days, so puddles hardly show
      ...['salt', 'brine', 'sea', 'mud'], // salt in the ground and in the water that comes in, in % of sea water, and 1 where the sea stands right now
      ...['lee', 'walls', 'haven'], // wind and shade caused by the lie of the land
      ...['rime'], // snow of this winter in %, on top of what lies all year
      ...['snow', 'sunny', 'tarn'], // snow in %, how much the ground faces the sun (-1..1), and how deep the lake should be
      ...['lichen', 'moss', 'vine'], // these come by themselves, 0..100. A vine under 40 is only moss getting older
      ...['asleep', 'guard'], // years left for the seeds in the soil, and how far nearby plants hold back seedlings, 0..1
      ...['_s', '_q', '_h', '_o', '_t', '_u'], // room to work in
    ])
      this[k] = f();
    this.brim.fill(-99);
    // Fixed character of the land. Flat, but not uniform.
    const [g, h, v] = [26, 14, 20].map((n) => noiseField(r, n));
    this.ground0 = g.map((a) => clamp((a - 0.48) * 4.2) * 100); // groundwater within root reach of the original surface, %
    this.hollow = h.map((a) => clamp((a - 0.5) * 3)); // shallow dips where runoff collects
    this.vary = v.map((a) => a - 0.5);
    // The landform: mesas, cliffs and the wash, in metres per fine cell. It never changes. `fine` and `elev` below are measured from it,
    // so digging, sand and floods work the same on a mesa top as on the flat. `bed` marks bare cliff, too steep to hold anything.
    this.base = new Float32Array(FN);
    this.bed = new Uint8Array(FN);
    this.terrain = flat ? null : new (LANDS[this.bio.id] || Terrain)(seed);
    if (!flat) this.carve();
    // Height of the ground in metres. elev0 is how you found it: gentle dips, never deeper than 30 cm.
    this.elev0 = this.hollow.map((a) => -a * 0.3);
    this.elev = this.elev0.slice();
    this.ground = this.ground0.slice();
    // What the ground is made of. `soil` is organic matter in %, `stone` is how much of the rest is rock (0..1), and what remains is fine earth.
    // Of that, `clay` and `silty` are % and sand is the rest, so every tile has a place on the soil triangle (see `texture`).
    // The desert starts sandy, with a few old lakebeds: hard clay with few stones in it.
    const st = noiseField(rng(seed ^ 0x51ed), 17),
      fines = noiseField(rng(seed ^ 0x3c0a), 15),
      lake = noiseField(rng(seed ^ 0x77e1), 13);
    this.stone0 = st.map((a, i) =>
      clamp((a - 0.5) * 2.1 + 0.34 + this.cliff[i] * 0.5 + clamp(this.land[i] / 12) * 0.2, 0.04, 0.92),
    );
    this.clay = fines.map((v, i) => 2 + v * 11 + (flat ? 0 : smooth(0.7, 0.86, lake[i]) * 42 * (1 - this.cliff[i])));
    this.silty = fines.map((v, i) => clamp(6 + (1 - v) * 14 + this.hollow[i] * 8 + smooth(0.6, 0.86, lake[i]) * 14, 0, 60));
    if (!flat)
      for (let i = 0; i < N; i++) {
        this.clay[i] *= 1 - 0.75 * this.gravel[i];
        this.silty[i] *= 1 - 0.75 * this.gravel[i];
        this.stone0[i] *= 1 - 0.85 * smooth(0.64, 0.82, lake[i]) * (1 - this.cliff[i]);
      }
    this.clay0 = this.clay.slice();
    this.stone = this.stone0.slice();
    // The ground in detail. `fine` is height per cell, `elev` the average of each tile; `loose` marks earth that has been moved,
    // `cut` earth freshly exposed and `tread` where you have walked
    for (const k of ['fine', 'loose', 'cut']) this[k] = new Float32Array(FN);
    this.tread = new Uint8Array(FN);
    this.active = new Uint8Array(N);
    this.slid = 0;
    this.touched = null; // [x0, y0, x1, y1]: the tiles being dug or walked on
    this.shifted = false; // the whole land has weathered a little
    this.stale = false;
    this.hopper = { rock: 0, sand: 0, organic: 0, water: 0, clay: 0, silt: 0 }; // `sand` is all the fine earth; clay and silt are parts of it
    this.lay(this.elev0);
    this.average();
    this.elev0.set(this.elev);
    // Water. `wet` is what the ground holds now and `water` its running average; `pool` stands on top, and seeps sideways into the banks.
    // `fx` and `fy` are what passes to the tile east and south in one step. It has momentum, so floods travel and pools settle level.
    this._list = new Uint16Array(N * 2);
    this._near = new Uint8Array(N);
    this.table = 0; // how full the water table under the riverbed is, 0..1. Every shower tops it up.
    this.pack = 0; // how deep the winter's snow lies, 1 on an ordinary day. It builds as it falls and settles in between
    this.surge = 0; // the flood still coming down from the hills
    this.steady = 0; // steps the river has run without a break
    this.river();
    if (this.bio.mud && this.course.length) this.flats();
    // Plants, per place in the tile (see PLACES): species index + 1, size 0..1, health 0..1, age in weeks
    this.sp = PLACES.map(() => new Uint8Array(N));
    for (const k of ['size', 'hp', 'age']) this[k] = PLACES.map(f);
    this.ripe = PLACES.map(f); // food on the plant: 1 and over is ready
    this.set = PLACES.map(f); // seeds on the plant, the same
    this.soak = PLACES.map(f); // how long its roots have been under water, 1 being as long as it can stand
    this.low = PLACES.map(f); // how much cold wind each plant has grown up in, 0-1 (see `stoop`)
    this.vigour = PLACES.map(f); // how well each plant has done lately. Not saved: it starts again from the present
    // Where in its tile each plant stands, in 1/256 of a tile from the middle. Looks only: the climate works in whole tiles.
    this.sx = PLACES.map(() => new Int8Array(N));
    this.sy = PLACES.map(() => new Int8Array(N));
    this.dice = rng(seed ^ 0x2f6b);
    // Seeds waiting in the soil, one kind per tile and layer: which (species + 1), and how much longer, in steps of 8 weeks
    this.dorm = [0, 1, 2].map(() => new Uint8Array(N));
    this.left = [0, 1, 2].map(() => new Uint8Array(N));
    this.seeds = SPECIES.map((s) => s.seed.start); // in your vault
    this.food = FOODS.map(() => 0); // in the ship's pantry
    this.made = {}; // DISHES the ship has made: the week of the first one, by id
    this.known = { [FIRST]: 1 }; // the recipes you have found or been given
    this.hunch = {}; // recipes you are on to: the foods you have worked out so far, as places in FOODS. ~k is a food only hinted at
    this.tech = {}; // what the workshop has made, and the inspiration it took
    this.called = -SALTS; // the week you last called down a shower
    this.sips = {}; // how often you have been near a dish you don't know, by id
    this.tried = new Set(); // every mix that came to nothing
    this.gifts = []; // the recipes that goals have brought back, until the game has shown them
    this.breeze = this.bio.wind; // the wind over the whole place, m/s
    this.vents = []; // steam vents, [x, y] in tiles, and the tiles they take up, where nothing can root
    this.hot = new Uint8Array(N);
    this.aloft = []; // plants that have just let seeds go on the wind, for the picture: [place, tile]
    this.sown = new Set(); // what you put in yourself, by place * N + tile. Seeds asleep in the soil come after all the places
    this.spent = SPECIES.map(() => []); // where plants of each kind died and left a seed behind, for the seed finder: [x, y] in tiles
    this.turned = []; // seeds just dug up, as [kind, x, y], for the screen to show
    this.lost = []; // plants that just came out of the ground with the earth
    for (let i = 0; i < N; i++) {
      this.temp[i] = this.bio.temp + this.vary[i] * 5;
      this.hum[i] = this.bio.hum;
      this.wind[i] = this.bio.wind;
      this.wet[i] = this.water[i] = 7 + this.hollow[i] * 6 + this.ground[i] * 0.03;
      this.soil[i] = 2 + this.hollow[i] * 3;
      this.nitro[i] = this.lean + this.hollow[i] * 3 + this.vary[i] * 4;
      this.rock[i] = this.stone[i] * (100 - this.soil[i]);
    }
    if (this.bio.id === 'crater') this.harden();
    if (this.bio.arid) this.pave();
    if (this.bio.cold) this.scour();
    if (this.bio.sea) this.shoal();
    this.week = this.bio.begins || 0;
    // Rain has to be earned. `brew` is how close the air over each tile is to forming cloud, %. Once enough of the land is there it rains,
    // and from then on the planet has weather. `rained` is the week that happened, `showers` counts the rains since.
    this.records = new Records();
    this.spell = null; // the weather passing through: { id, left } (see weather.js)
    this.fate = rng(seed ^ 0x6e3d); // its own dice, so weather doesn't change where plants land
    this.calm = mixed(CALM, this.fate()); // seconds until the next one
    this.births = this.deaths = 0; // plants, ever
    this.rained = this.showers = this.bio.rains ? 1 : 0;
    if (this.bio.rains) this.table = 1;
    this.guest = [W / 2, H / 2]; // where the player stands
    this.part = 0;
    this.goal = 0;
    this.best = {};
    this.storms = [];
    this.swell = 0; // how much higher a storm has pushed the sea, m
    this.green = 0;
    this.wall = new Uint8Array(N); // stone walls
    // Things buried in the ground, waiting for a spade: [fine cell, depth in metres, which kind, found]
    this.buried = [];
    this.dug = [];
    const q = rng(seed ^ 0x3b1d);
    for (let n = 0; n < 900 && this.buried.length < 84; n++) {
      const c = (q() * FN) | 0,
        i = this.tileOf(c);
      if (this.bed[c] || this.cliff[i] > 0.3 || Math.hypot((i % W) - W / 2, ((i / W) | 0) - H / 2) < 4) continue;
      this.buried.push([c, 0.22 + q() * q() * 1.5, this.buried.length % 12, 0]);
    }
    // Every seed is aboard, but each stays asleep until the planet has room for it
    this.awake = new Uint8Array(SPECIES.length);
    for (const s of this.bio.starters) this.awake[SPECIES.findIndex((p) => p.id === s)] = 1;
    this.woke = []; // seeds that have just woken, for the game to announce
    this.turn = 0;
    this.felt = FKEYS.map((k) => this[k]); // what plants feel, in the order of FACTORS
    this.shape();
    this.lee0 = this.lee.slice();
    if (this.bio.cold) this.freeze();
    if (this.bio.sea) this.fill();
    this.climate();
    this.measure();
    this.rouse(this.kinds.length);
    this.woke.length = 0;
  }
  // Young lava: nearly all rock, with neither soil nor clay, and steam rising where it is still hot underneath
  harden() {
    this.warmth = new Float32Array(N); // how near a steam vent, 0..1
    const r = rng(this.seed ^ 0x57ea);
    for (let n = 0; n < 900 && this.vents.length < VENTS; n++) {
      const x = 4 + r() * (W - 8),
        y = 4 + r() * (H - 8),
        i = (y | 0) * W + (x | 0);
      if (this.cliff[i] > 0.1 || this.gravel[i] > 0.1 || Math.hypot(x - W / 2, y - H / 2) < 8) continue;
      if (this.vents.some(([a, b]) => Math.hypot(a - x, b - y) < 14)) continue;
      this.vents.push([x, y]);
      this.hot[i] = 1;
      nearby(x, y, 5, (j, a, b) => {
        this.warmth[j] = Math.max(this.warmth[j], 1 - Math.hypot(a + 0.5 - x, b + 0.5 - y) / 5.5);
      });
    }
    for (let i = 0; i < N; i++) {
      this.stone0[i] = this.stone[i] = clamp(0.8 + this.stone0[i] * 0.2 - this.hollow[i] * 0.08, 0.6, 0.97);
      this.soil[i] = this.hollow[i] * 1.5;
      this.nitro[i] = 1;
      this.clay0[i] = this.clay[i] = 4 + this.clay[i] * 0.2;
      this.silty[i] = 30;
      this.rock[i] = this.stone[i] * (100 - this.soil[i]);
    }
  }
  // A desert pavement: gravel nearly everywhere, sandier in the dips, and no clay to speak of. Deep water lies in a few pockets, and only there
  pave() {
    const at = noiseField(rng(this.seed ^ 0x6d21), 15, 2),
      rank = at.slice().sort(),
      [from, full] = [0.85, 0.95].map((q) => rank[(q * N) | 0]);
    this.ground0 = at.map((v) => 100 * smooth(from, full, v));
    this.ground.set(this.ground0);
    for (let i = 0; i < N; i++) {
      this.stone0[i] = this.stone[i] = clamp(
        0.28 + this.stone0[i] * 0.58 + this.cliff[i] * 0.4 - this.hollow[i] * 0.12,
        0.1,
        0.92,
      );
      this.clay0[i] = this.clay[i] = Math.min(12, this.clay[i]);
      this.rock[i] = this.stone[i] * (100 - this.soil[i]);
    }
  }
  // Ground the sea has laid down: sand on the rise, and the lower you go the finer and blacker the mud
  shoal() {
    const { terrain: t, land } = this;
    for (let i = 0; i < N; i++) {
      const x = ((i % W) + 0.5) * 2 - W,
        z = (((i / W) | 0) + 0.5) * 2 - H,
        low = t ? smooth(SEA.mean + SEA.range + 0.5, SEA.mean + SEA.range - 0.25, land[i]) : 0;
      this.stone0[i] = this.stone[i] = clamp(0.05 + this.cliff[i] * 0.85 + this.stone0[i] * 0.12 * (1 - low), 0.03, 0.95);
      this.clay0[i] = this.clay[i] = 4 + 24 * low + this.vary[i] * 8;
      this.silty[i] = 14 + 38 * low;
      this.soil[i] = 1.5 + 4 * low * (0.6 + this.hollow[i]);
      this.nitro[i] = 4 + 4 * low;
      this.rock[i] = this.stone[i] * (100 - this.soil[i]);
      // Water in the creek gets fresher the further in it is
      this.brine[i] = t ? 14 + 86 * smooth(-88, 34, t.out(x, z)) : 0;
      this.ground0[i] = 60 * (1 - smooth(-0.2, 1.3, land[i]));
    }
    this.ground.set(this.ground0);
  }
  // How high the sea stands, in metres, so many steps from now. The ringed planet pulls it up and lets it go, more in some months than in others
  tide(in_ = 0) {
    const t = ((this.week + in_ + this.part / WEEK.length) / this.bio.tide) * Math.PI * 2;
    return SEA.mean + SEA.range * Math.sin(t) * (0.84 + 0.16 * Math.sin(t / 7)) + this.swell;
  }
  // How many steps until the tide turns, and whether the next turn is high water
  turning() {
    const q = ((this.week / this.bio.tide) % 1) * 4, // it is high at 1 and low at 3
      high = q < 1 || q >= 3;
    return { high, left: (((high ? 1 : 3) - q + 4) % 4) * (this.bio.tide / 4) };
  }
  // The tide as it is when you arrive, and the ground as many tides have left it
  fill() {
    for (let i = 0; i < N; i++) {
      this.salt[i] = this.salty(i);
      const f = (this.flood[i] = this.drowned(i));
      if (f > 0.5) this.wet[i] = this.water[i] = Math.max(this.wet[i], Math.min(100, 30 + f * 8));
    }
    this.flow();
  }
  // The salt a tile settles at. What the sea covers is as salt as the water. Just above its reach the sun dries what the last high tide left, and that
  // is saltier than the sea. Higher up, rain has washed it out.
  salty(i) {
    const up = this.land[i] + this.elev[i] - SEA.mean - SEA.range * 0.86,
      pan = smooth(-0.22, 0.02, up) * (0.42 * (1 - this.shade[i] * 0.008));
    return this.brine[i] * (1 + pan) * smooth(0.75, 0.12, up);
  }
  // How deep the sea stands on a tile, averaged over a whole tide, in cm
  drowned(i) {
    const d = (SEA.mean - this.land[i] - this.elev[i]) / SEA.range,
      a = clamp(d, -1, 1);
    return d >= 1 ? d * SEA.range * 100 : ((a * (Math.PI / 2 + Math.asin(a)) + Math.sqrt(1 - a * a)) / Math.PI) * SEA.range * 100;
  }
  /* The sea comes in from the east and up the creeks, to every tile it can reach without climbing. Behind a bank you have raised it stays dry.
     Where roots slow it down it drops its mud, so a marsh grows upwards until the tide hardly covers it. */
  tideIn() {
    this.swell += ((this.spell?.id === 'surge' ? 0.45 : 0) - this.swell) * 0.06;
    const { sea, land, elev, wall, pool, wet, silty, clay, grip, _list: list } = this,
      level = this.tide(),
      floor = (i) => land[i] + elev[i] + wall[i] * WALL_H;
    sea.fill(0);
    let n = 0;
    const reach = (i) => {
      if (!sea[i] && floor(i) < level) ((sea[i] = 1), (list[n++] = i));
    };
    for (let y = 0; y < H; y++) reach(y * W + W - 1);
    for (let q = 0; q < n; q++) {
      const i = list[q],
        x = i % W;
      if (x) reach(i - 1);
      if (x < W - 1) reach(i + 1);
      if (i >= W) reach(i - W);
      if (i < N - W) reach(i + W);
    }
    const top = SEA.mean + SEA.range * 0.3;
    for (let q = 0; q < n; q++) {
      const i = list[q],
        f = floor(i);
      pool[i] += ((level - f) * DEEP - pool[i]) * 0.7;
      wet[i] = 100;
      const laid = 0.9e-4 * smooth(25, 90, grip[i]) * clamp((top - f) / 0.5) * (1 - this.cliff[i]);
      if (laid > 0 && elev[i] < MAX_H) {
        elev[i] += laid;
        this.mud[i] += laid;
        silty[i] += (52 - silty[i]) * laid * 2;
        clay[i] += (24 - clay[i]) * laid * 2;
      }
    }
    for (let i = 0; i < N; i++) this.salt[i] += (this.salty(i) - this.salt[i]) * (sea[i] ? 0.02 : 0.004);
  }
  // Ground the ice has scraped over: rubble and gravel, a little moss-thin soil in the dips, and the tarn
  scour() {
    const { terrain: t, land, cliff } = this;
    for (let i = 0; i < N; i++) {
      this.stone0[i] = this.stone[i] = clamp(0.3 + this.stone0[i] * 0.62 - this.hollow[i] * 0.16, 0.12, 0.95);
      this.soil[i] = 1 + this.hollow[i] * 3;
      this.nitro[i] = 4 + this.hollow[i] * 3;
      this.clay0[i] = this.clay[i] = 4 + this.clay[i] * 0.3;
      this.silty[i] = 26;
      this.rock[i] = this.stone[i] * (100 - this.soil[i]);
      if (!t || cliff[i] > 0.3) continue;
      const x = ((i % W) + 0.5) * 2 - W,
        z = (((i / W) | 0) + 0.5) * 2 - H;
      if (land[i] < t.tarn.level - 0.03 && t.shore(x, z) < 1.5) {
        this.pool[i] = this.tarn[i] = (t.tarn.level - land[i]) * DEEP;
        this.flood[i] = this.pool[i] * CM;
      }
      // Near the water the ground is never far from wet
      this.ground0[i] = Math.max(this.ground0[i], 85 * (1 - smooth(1, 1.8, t.shore(x, z))));
    }
    this.ground.set(this.ground0);
  }
  // How it lies when you arrive: cold as the wind leaves it, and white except where the sun or a rock has kept a patch bare
  freeze() {
    this.blow();
    for (let n = 0; n < 40; n++)
      for (let i = 0; i < N; i++) {
        this.temp[i] = this.warmed(i, 0, 0, 0, 0);
        this.snow[i] += (100 * smooth(SNOW[1], SNOW[0], this.temp[i]) - this.snow[i]) * 0.3;
      }
    this.white = this.snow.map((v) => +(v > 60)); // what was under snow to begin with
  }
  /* What warms the ground where it is cold: still air, above all, then a slope towards the sun, leaves and dark soil. Snow throws the sun's
     warmth back, so ground that is nearly warm enough goes quickly once it starts. */
  warmed(i, cover, glow, sh, warm) {
    return (
      this.bio.temp +
      6 * (1 - Math.min(1, this.wind[i] / this.bio.wind)) +
      4.5 * this.sunny[i] +
      2.5 * cover +
      3 * Math.min(1, glow) +
      0.05 * Math.min(40, this.soil[i]) +
      0.04 * clamp(this.hum[i] - this.bio.hum, 0, 30) +
      (this.tarn[i] ? 5 * this.green : 0) + // open water follows the whole valley
      this.vary[i] * 3 -
      0.03 * this.snow[i] -
      1.5 * sh +
      warm
    );
  }
  // Snow comes and goes with the cold, and what melts soaks in
  settleSnow(i, chill, fall = 0.5) {
    const { snow, rime } = this,
      d = (100 * smooth(SNOW[1], SNOW[0], this.temp[i]) - snow[i]) * 0.02;
    snow[i] += d;
    if (d < 0) this.wet[i] = Math.min(100, this.wet[i] - d * 0.4);
    if (!chill && !rime[i]) return;
    // Winter: it takes weeks to whiten, the coldest ground first, and goes rather faster
    const to = chill ? 100 * smooth(-2, -7, this.temp[i] - chill + this.vary[i] * 4) : 0,
      c = (to - rime[i]) * (to > rime[i] ? 0.004 + 0.007 * fall : 0.014);
    rime[i] = to || rime[i] > 0.5 ? rime[i] + c : 0;
    if (c < 0) this.wet[i] = Math.min(100, this.wet[i] - c * 0.15);
  }
  /* How deep in winter it is, 0 to 1. Only some places have one. It cools the air on top of everything else, and that is all it touches:
     `temp` stays what the land would be in the growing season, so plants rest through the winter and nothing they have thawed is lost. */
  get winter() {
    if (!this.bio.winter) return 0;
    const m = (this.week % YEAR) / MONTH; // 0 is the first of January
    return m > 6 ? smooth(9.5, 11.3, m) : smooth(3, 1.8, m);
  }
  get chill() {
    return this.winter * (this.bio.winter || 0);
  }
  // How many °C today is above or below the average of the year
  get seasonal() {
    return (this.bio.swing || 0) * this.season - this.chill;
  }
  // Cold enough that whatever falls is snow
  get frosty() {
    return this.winter > 0.35;
  }
  /* In winter it never rains: snow falls on the whole place at once instead. How hard right now, 0 to 1. It comes and goes, with still
     days in between. */
  get snowfall() {
    const t = this.week;
    return smooth(0.35, 0.5, this.winter) * smooth(-0.35, 0.8, Math.sin(t * 0.061) + 0.55 * Math.sin(t * 0.0227 + 2));
  }
  // The same, with a blizzard counted in
  get falling() {
    return this.spell?.id === 'blizzard' && this.frosty ? 1.5 : this.snowfall;
  }
  // How much snow there is now, in %
  snowed(i) {
    return Math.max(this.snow[i], this.rime[i]);
  }
  // A layer as it is today, for showing. Plants reckon with the average of the year, so no summer or winter kills what suits a place
  today(id, i) {
    return id === 'snow' ? this.snowed(i) : id === 'temp' ? this.temp[i] + this.seasonal : this[id][i];
  }
  // Wakes seeds that at least ROOM tiles would suit. Looks at n species at a time and takes turns, because each look covers the whole land.
  rouse(n) {
    const { kinds } = this;
    for (let t = 0; t < kinds.length && n > 0; t++) {
      const k = kinds[(this.turn = (this.turn + 1) % kinds.length)];
      if (this.awake[k]) continue;
      n--;
      let room = 0;
      for (let i = 0; i < N && room < ROOM; i++) room += this.cliff[i] < 0.3 && this.fit(k, i) > 0.5;
      if (room < ROOM) continue;
      this.awake[k] = 1;
      this.woke.push(k);
    }
  }
  // The share of the map where a seed would live if planted now. Cliffs and walls count as ground it can't use.
  share(k) {
    let n = 0;
    for (let i = 0; i < N; i++)
      n += this.cliff[i] <= 0.5 && !this.wall[i] && !(CLIMBS[k] && !this.held(k, i)) && this.fit(k, i) > 0.3;
    return n / N;
  }
  // Lichen wants only slightly humid air. Moss wants more, and shade, which cliffs have of their own. Both spread slowly from where they are.
  creepers() {
    const { hum, shade, cliff } = this,
      [dry, damp] = this.bio.moss,
      go = (a, i, want, rate) => {
        a[i] += (want - a[i]) * (want > a[i] ? rate * (0.3 + beside(a, i) / 100) : 0.012);
      };
    for (let i = 0; i < N; i++) {
      const rough = clamp(cliff[i] * 4);
      go(this.lichen, i, clamp((hum[i] - dry) / 7) * (45 + 55 * Math.max(rough, this.stone[i])), 0.02);
      go(this.moss, i, clamp((hum[i] - damp) / 13) * Math.max(rough, 0.15 + (0.85 * shade[i]) / 100) * 100, 0.014);
      this.climb(i);
    }
  }
  // Moss that has sat on a tree for half a month may turn to vines. Slowly on giants, hardly ever on short trees, never on palms and cacti.
  climb(i) {
    const { vine, moss } = this,
      k = this.sp[2][i] - 1;
    if (k < 0 || SMOOTH.has(SPECIES[k].id) || this.bio.cold) return; // vines are for warm places
    const high = SPECIES[k].tall * this.size[2][i],
      up = vine[i] > 40; // vines take a while to reach the crown, and wither slowly if the air dries out
    if (high < 4) return;
    if (up ? moss[i] <= 30 : moss[i] < 45) vine[i] = Math.max(0, vine[i] - 0.4);
    else if (vine[i] !== 40) vine[i] = Math.min(up ? 100 : 40, vine[i] + (up ? 0.4 : 40 / 200));
    else if (this.dice() < 0.007 * (this.bio.vines || 1) * ((high - 3) / 18) ** 2) vine[i] = 41;
  }
  tileOf(c) {
    return ((((c / FW) | 0) / FINE) | 0) * W + (((c % FW) / FINE) | 0);
  }
  carve() {
    const { base: B, terrain: t, bed, cliff, land } = this;
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) B[y * FW + x] = t.h((x + 0.5) * CELL - W, (y + 0.5) * CELL - H);
    for (let y = 0; y < FH; y++)
      for (let x = 0; x < FW; x++) {
        const c = y * FW + x,
          a = B[y * FW + Math.min(FW - 1, x + 1)] - B[y * FW + Math.max(0, x - 1)],
          b = B[Math.min(FH - 1, y + 1) * FW + x] - B[Math.max(0, y - 1) * FW + x];
        bed[c] = +(Math.hypot(a, b) > 1.05);
        cliff[this.tileOf(c)] += bed[c] / 16;
        land[this.tileOf(c)] += B[c] / 16;
      }
    // Mesa tops stand far above the groundwater. The wash runs closer to it, so its floor is where trees find water first.
    for (let i = 0; i < N; i++) {
      const w = t.bed(((i % W) + 0.5) * 2 - W, (((i / W) | 0) + 0.5) * 2 - H);
      this.ground0[i] = clamp(this.ground0[i] * (1 - clamp((land[i] - 1) / 4)) + w * 34, 0, 100);
      this.hollow[i] = Math.max(this.hollow[i] * (1 - cliff[i]), w * 0.55);
      this.gravel[i] = w;
    }
  }
  // Finds the riverbed: its tiles, and where it enters and leaves the map. It runs downhill between the two.
  river() {
    this.course = [];
    const ends = [[], []];
    for (let i = 0; i < N; i++) {
      if (this.gravel[i] <= 0.5 || this.cliff[i] > 0.3) continue;
      this.course.push(i);
      const x = i % W;
      if (x === 0) ends[0].push(i);
      else if (x === W - 1) ends[1].push(i);
    }
    const low = (e) => e.reduce((a, i) => a + this.land[i], 0) / e.length;
    if (low(ends[0]) < low(ends[1])) ends.reverse();
    [this.source, this.mouth] = ends;
  }
  /* The land as the river made it: a flood plain that follows it, and groundwater close to its banks. Away from there only a few
     pockets have any, and the ground is stonier. Going uphill counts as going further. */
  flats() {
    const { course, land } = this;
    this.muddy = true;
    let low = 0;
    for (const i of course) low += land[i] / course.length;
    for (let i = 0; i < N; i++) {
      const x = i % W,
        y = (i / W) | 0;
      let d = 1e9;
      for (const c of course) d = Math.min(d, (x - (c % W)) ** 2 + (y - ((c / W) | 0)) ** 2);
      d = Math.sqrt(d) + Math.max(0, land[i] - low - 2.5) * 1.6 + this.vary[i] * 7;
      this.plain[i] = 1 - smooth(9, 21, d);
      const near = (this.verge[i] = 1 - smooth(2, 9, d));
      this.ground0[i] = Math.max(85 * near, this.ground0[i] * (this.ground0[i] > 75 ? 0.6 : 0.12));
      this.stone0[i] = this.stone[i] = clamp(
        this.stone0[i] * (1 - 0.45 * this.plain[i]) + 0.12 * (1 - this.plain[i]),
        0.04,
        0.92,
      );
    }
    this.ground.set(this.ground0);
  }
  get season() {
    return Math.sin(((this.week % YEAR) / YEAR) * Math.PI * 2 - Math.PI / 2);
  } // -1 winter .. 1 summer

  /* How well a species does on a tile, 0..1. Growth follows the scarcest factor (Liebig's law of the minimum);
     this.limit is set to that factor's index. */
  fit(k, i, young = true) {
    const list = (young ? YOUNG : WANTS)[k];
    let best = 1;
    this.limit = -1;
    for (let n = 0; n < list.length; n += 5) {
      const f = list[n + 4],
        q = grade(this.value(f, i, k), list, n);
      if (q < best) {
        best = q;
        this.limit = f;
      }
    }
    return best < 0 ? 0 : best;
  }
  brims() {
    const { pool, land, elev, brim } = this;
    for (let i = 0; i < N; i++) {
      const g = land[i] + elev[i];
      brim[i] = -99;
      if (pool[i] > POOL) brim[i] = g + pool[i] / DEEP;
      else
        for (let d = 0; d < 4; d++) {
          const j = d === 0 ? i - 1 : d === 1 ? i + 1 : d === 2 ? i - W : i + W;
          if (!(pool[j] > POOL) || (d < 2 && ((i / W) | 0) !== ((j / W) | 0))) continue;
          const s = land[j] + elev[j] + pool[j] / DEEP;
          if (s < g + 0.06 && s > brim[i]) brim[i] = s; // higher than that, it would have run in
        }
    }
  }
  // How deep the foot of a plant stands in water, in cm
  depth(l, i) {
    const c = Math.min(FH - 1, (this.py(l, i) * FINE) | 0) * FW + Math.min(FW - 1, (this.px(l, i) * FINE) | 0);
    return (this.brim[i] - this.base[c] - this.fine[c]) * 100;
  }
  // How fast a plant in water this deep runs out of air: twice as fast once it is right under
  gasp(k, l, i, cm) {
    return !this.bio.sea && cm > EACH.tall[k] * this.size[l][i] * 100 ? 2 : 1;
  }
  // Steps until a plant drowns if the water stays as it is, 0 if it is drowning, and -1 if it is in no danger
  drowns(l, i) {
    const k = this.sp[l][i] - 1;
    if (this.brim[i] < -98) return -1;
    const cm = this.bio.sea ? this.flood[i] : this.depth(l, i);
    return cm > EACH.wades[k] ? Math.max(0, ((1 - this.soak[l][i]) * EACH.lasts[k]) / this.gasp(k, l, i, cm)) : -1;
  }
  // How many conditions would kill a seed on this tile: what you would have to fix first. this.limit becomes the last of them
  lacks(k, i) {
    const list = YOUNG[k];
    let bad = 0;
    for (let n = 0; n < list.length; n += 5)
      if (list[n + 4] !== FLOOD && grade(this.value(list[n + 4], i, k), list, n) <= FATAL) {
        bad++;
        this.limit = list[n + 4];
      }
    return bad;
  }
  // Is there a tree here for a climber to go up?
  held(k, i) {
    return CLIMBS[k].has(this.sp[2][i]) && this.size[2][i] >= STOUT;
  }
  // Is the water here too deep for a seedling of this kind, or is there no tree for a climber? Like a cliff, that is no place to plant,
  // and not something to fix
  under(k, i) {
    if (CLIMBS[k] && !this.held(k, i)) return true;
    const r = SPECIES[k].young?.flood || SPECIES[k].needs.flood;
    return grade(this.flood[i], r) <= FATAL;
  }
  // Does this plant have everything it needs? Only then does it set seed
  thrives(l, i) {
    return this.fit(this.sp[l][i] - 1, i, false) >= THRIVING;
  }
  /* Plants past their first weeks that are losing health, by kind, the most first: { k, f: what is wrong (its place in FACTORS), low: too
     little of it, all: how many there are, at: [[place, tile]], grave: enough of them that it is more than the odd one }.
     In any grown land a few plants are always on their way out. */
  ailing() {
    const kinds = new Map();
    for (let l = 0; l < PLACES.length; l++)
      for (let i = 0; i < N; i++) {
        const k = this.sp[l][i] - 1;
        if (k < 0 || this.size[l][i] < 0.15) continue;
        let o = kinds.get(k);
        if (!o) kinds.set(k, (o = { k, all: 0, at: [], why: {} }));
        o.all++;
        const under = this.soak[l][i] > 0.5;
        if (!under && (this.hp[l][i] > 0.9 || this.fit(k, i, false) + HARDY >= 0.3)) continue;
        o.at.push([l, i]);
        if (under) this.limit = FLOOD;
        const r = SPECIES[k].needs[FKEYS[this.limit]],
          why = this.limit * 2 + (this.value(this.limit, i, k) < r[1]);
        o.why[why] = (o.why[why] || 0) + 1;
      }
    return [...kinds.values()]
      .filter((o) => o.at.length)
      .map(({ k, all, at, why }) => {
        const w = +Object.keys(why).sort((a, b) => why[b] - why[a])[0];
        return { k, all, at, f: w >> 1, low: !!(w & 1), grave: at.length > 2 && at.length > all * 0.2 };
      })
      .sort((a, b) => b.grave - a.grave || b.at.length - a.at.length);
  }
  /* How much of the map has nothing to fix, one thing, two, three, and more, as shares of 1. `only` is the commonest single thing
     in the way: { f: its place in FACTORS, low: whether there is too little of it, share } */
  survey(k) {
    const s = SPECIES[k],
      steps = [0, 0, 0, 0, 0],
      alone = {};
    for (let i = 0; i < N; i++) {
      if (this.cliff[i] > 0.5 || this.wall[i] || this.under(k, i)) continue;
      const n = this.lacks(k, i);
      steps[Math.min(4, n)] += 1 / N;
      if (n !== 1) continue;
      const f = this.limit,
        low = this.value(f, i, k) < { ...s.needs, ...s.young }[FKEYS[f]][1],
        o = (alone[`${f}${low}`] ??= { f, low, share: 0 });
      o.share += 1 / N;
    }
    return { steps, only: Object.values(alone).sort((a, b) => b.share - a.share)[0] };
  }
  // The value a given species experiences: roots reach groundwater, and shade counts only what is above it.
  value(f, i, k) {
    if (f === WATER) return this.sip(i, k);
    if (f !== SHADE)
      return f === WIND && this.bio.crouch ? this.felt[f][i] * (this.bio.crouch[SPECIES[k].id] ?? 1) : this.felt[f][i];
    const l = EACH.layer[k];
    return l === 0 ? this.shade[i] : l === 1 ? this.shadeTree[i] : this.shadeNext(i);
  }
  // Deep roots reach groundwater when the soil above is dry. They only ever quench a thirst: they never drown the plant.
  sip(i, k) {
    const top = this.water[i],
      enough = EACH.quenched[k];
    return top >= enough ? top : Math.min(100, enough, top + EACH.roots[k] * this.ground[i] * 0.45);
  }
  // Shade on a tree seedling: shrubs on the tile plus neighbouring crowns, not its own crown.
  shadeNext(i) {
    const own = this.sp[2][i] ? EACH.shade[this.sp[2][i] - 1] * leaf(this.size[2][i]) : 0;
    const t = 1 - (1 - this.shadeTree[i] / 100) / Math.max(0.02, 1 - own * 0.95);
    return clamp(1 - (1 - t) * (1 - this.shadeShrub[i])) * 100;
  }

  /* One week. `tick` runs it in one go. The game calls `step` instead, one part per frame, so a week never holds up the picture.
     Returns true when the week is complete. */
  tick() {
    while (!this.step());
  }
  step() {
    this[WEEK[this.part]]();
    this.part = (this.part + 1) % WEEK.length;
    return !this.part;
  }
  begin() {
    this.week++;
    // The snow gets deeper as it falls, settles in between, and sinks away in the thaw
    const { falling } = this;
    this.pack = clamp(this.pack * (this.frosty ? 0.991 : 0.975) + falling * 0.02, 0, 1.8);
    if (this.stale) this.shape();
    this.rain();
    this.forecast();
  }
  get air() {
    return this.spell ? SPELLS.find((s) => s.id === this.spell.id) : null;
  }
  // A week of whatever weather is passing through
  forecast() {
    if (!this.spell) return;
    if (--this.spell.left <= 0) this.spell = null;
    else this.pass(this.spell.id);
  }
  // Weather comes by chance, once there is weather at all. It keeps the player's time, not the planet's, so `seconds` are real ones.
  wait(seconds) {
    if (!this.showers && !(this.bio.arid && this.green > 0.03)) return; // where it never rains, weather comes once there is something to feel it
    this.calm -= seconds;
    if (this.calm < AHEAD) this.coming ||= this.brewing();
    if (this.calm > 0) return;
    const next = this.coming;
    this.coming = null;
    this.begins(next);
  }
  brewing() {
    const r = this.fate,
      odds = SPELLS.map((s) => (s.id === this.lastSpell ? 0 : s.odds(this) * (this.bio.odds[s.id] ?? 1))); // never the same twice running
    if (!odds.some((o) => o > 0)) return this.lastSpell; // unless nothing else is possible here
    let n = r() * odds.reduce((a, b) => a + b, 0),
      k = 0;
    while (k < SPELLS.length - 1 && (n -= odds[k]) > 0) k++;
    return SPELLS[k].id;
  }
  // Salts sent up from the ship bring a shower down on x, y
  get salted() {
    return this.has('clouds') && this.showers > 0 && this.week - this.called >= SALTS;
  }
  call(x, y) {
    if (!this.salted) return false;
    this.called = this.week;
    this.table = Math.min(1, this.table + 0.017);
    this.shower({ x, y, rad: 17, amt: 16, left: 4 });
    return true;
  }
  begins(id) {
    const { weeks } = SPELLS.find((s) => s.id === id);
    this.spell = { id, left: Math.round(mixed(weeks, this.fate())) };
    this.lastSpell = id;
    this.calm = Math.round(mixed(CALM, this.fate()));
    if (id === 'flood') {
      this.surge = 1.6;
      this.table = Math.min(1, this.table + 0.05);
    } else this.pass(id);
  }
  // A week of it
  pass(id) {
    const r = this.fate;
    if (id === 'soak') {
      for (let i = 0; i < N; i++) if (this.cliff[i] <= 0.5) this.wet[i] += 1.5 * (1 - this.rock[i] * 0.004);
      this.table = Math.min(1, this.table + 0.004);
    } else if (id === 'thunder') {
      this.shower({ x: r() * W, y: r() * H, rad: 14 + r() * 10, amt: 9 + r() * 6, left: 3 });
      for (let n = 0; n < 3; n++) {
        const x = r() * W,
          y = r() * H;
        nearby(x, y, 4, (i, a, b) => {
          this.nitro[i] = Math.min(100, this.nitro[i] + 7 * Math.max(0, 1 - Math.hypot(a - x, b - y) / 4));
        });
      }
    } else if (id === 'blizzard') {
      for (let i = 0; i < N; i++) {
        if (this.temp[i] < 2) this.snow[i] = Math.min(100, this.snow[i] + 6);
        if (this.chill > 4) this.rime[i] = Math.min(100, this.rime[i] + 4);
      }
    } else if (id === 'dust')
      // Fine dust settles wherever plants or walls slow the wind
      for (let i = 0; i < N; i++) if (this.wind[i] < 6 && this.silty[i] < 45 && this.cliff[i] < 0.4) this.silty[i] += 0.12;
  }
  // The month's erosion, in three parts
  erode() {
    const n = this.week % 4;
    if (!n) {
      if (!this.bio.sea) this.drift(4 * (this.air?.gust || 1) ** 2); // the sea does this work on a coast
    } else if (n === 1) {
      this.sync();
      this.creep();
      this.shifted = true;
    } else if (n === 2) this.shape();
    else this.weather();
    this.slide(3);
  }
  /* How soil changes type, every fourth step. Each kind of ground has a mix it settles at, however old the planet gets.
     Under water mud gathers. On land, living damp soil weathers sand into some clay, and dust caught by plants adds silt: both lead to loam.
     On the desert, ground that nothing covers slowly seals into hard clay once it rains: sandy flats worst, stony ground least.
     Clay above what a place settles at crumbles again, much faster among strong roots, and stones work their way up. */
  weather() {
    const { clay, clay0, silty, soil, water, pool, grip, cliff, wall, stone, stone0, sp, size } = this;
    for (let i = 0; i < N; i++) {
      if (cliff[i] > 0.4 || wall[i]) continue;
      if (pool[i] > POOL) silty[i] += (55 - silty[i]) * 0.012;
      else {
        silty[i] += silty[i] < LOAM_SILT ? (LOAM_SILT - silty[i]) * 0.016 * (grip[i] / 100) : (LOAM_SILT - silty[i]) * 0.004;
        const loam = LOAM_CLAY * Math.min(1, soil[i] / 25) * Math.min(1, water[i] / 20);
        if (clay[i] < loam) clay[i] += (loam - clay[i]) * 0.014;
        else {
          let roots = 0,
            open = 1 - soil[i] / 40 - this.mulch[i]; // neither crumbly soil nor ground under leaves seals
          for (let l = 0; l < PLACES.length; l++)
            if (sp[l][i]) {
              roots += EACH.loosen[sp[l][i] - 1] * size[l][i];
              open -= size[l][i] * 1.4;
            }
          if (clay[i] > LOAM_CLAY) clay[i] += (LOAM_CLAY - clay[i]) * 0.04 * Math.min(1.5, roots);
          // The lakebeds that were here before you stay clay until roots get to them
          const rest = Math.max(clay0[i], loam, this.rained ? this.pan(i) * clamp(open) : 0);
          clay[i] += (rest - clay[i]) * (clay[i] > rest ? CRUMBLE : BAKE);
        }
        // On the flood plain every flood leaves more, whether anything grows there or not
        if (this.muddy && this.rained) clay[i] += Math.max(0, this.bio.pan - clay[i]) * this.bio.mud * this.plain[i];
        if (this.bio.heave && stone[i] < stone0[i] * 0.6) stone[i] += (stone0[i] * 0.6 - stone[i]) * 0.006;
      }
      if (silty[i] > 100 - clay[i]) silty[i] = 100 - clay[i];
    }
  }
  // How much clay open ground ends up with, in %
  pan(i) {
    return this.bio.pan * clamp(1 - 1.1 * this.stone[i]);
  }
  // Planets from before soil settled: open ground goes at once to the most clay it can now have
  mend() {
    const { clay, clay0, silty, stone, stone0, pool, cliff } = this;
    for (let i = 0; i < N; i++) {
      if (pool[i] > POOL || cliff[i] > 0.4) continue;
      if (this.bio.heave) stone[i] = Math.max(stone[i], stone0[i] * 0.5);
      clay[i] = Math.min(clay[i], Math.max(clay0[i], LOAM_CLAY, this.plain[i] ? this.bio.pan : this.pan(i)));
      silty[i] = Math.min(silty[i], LOAM_SILT + 8, 100 - clay[i]);
      this.rock[i] = stone[i] * (100 - this.soil[i]);
    }
  }
  // The shares of the land behind the goals, once a month
  tally() {
    this.creepers();
    this.rouse(4);
    if (this.week % 4 === 0) this.measure();
  }

  rain() {
    const r = this.rand,
      s = this.season;
    this.storms = this.storms.filter((q) => --q.left > 0);
    if (!this.rained) return; // the air is still too hot and dry to hold a cloud
    // Summer and winter are a little wetter. Vegetation feeds moisture back and makes rain likelier.
    const p = (0.2 + 0.12 * s * s) * (1 + this.green * 1.3) * (this.bio.rains || 1) * (this.bio.spells || 1);
    const first = this.showers === 0; // the first rain always comes, and falls where you are
    if (r() > p && !first) return;
    if (first && this.winter) return; // it waits for spring
    const q = { x: r() * W, y: r() * H, rad: 13 + r() * 15, amt: 11 + r() * 11, left: 3 };
    if (first) Object.assign(q, { x: this.guest[0], y: this.guest[1], rad: 28, amt: 13, left: 4 });
    if (!this.showers++) this.records.note(this.week, 'The first rain');
    this.surge = Math.min(1.6, this.surge + 1);
    this.table = Math.min(1, this.table + 0.017 / (this.bio.spells || 1)); // it still rains in the hills when it stays dry here
    this.shower(q);
  }
  // One storm lets go of its rain
  shower(q) {
    const { chill } = this,
      frost = this.frosty ? 0 : 1; // all of it is snow then
    if (frost) this.storms.push(q);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const d = ((x - q.x) ** 2 + (y - q.y) ** 2) / q.rad ** 2;
        if (d > 1) continue;
        const i = y * W + x,
          a = q.amt * (1 - d),
          soak =
            clamp(0.52 - this.rock[i] * 0.0028 + this.soil[i] * 0.006 + this.holds(i), 0, 0.97) *
            (1 - this.clay[i] * 0.005) *
            (1 - this.silty[i] * 0.001);
        // Where it is cold it comes down as snow, and waits
        const falls = this.bio.cold ? frost * smooth(-4, -1, this.temp[i] - chill) : 1;
        if (falls < 1) {
          const on = chill ? this.rime : this.snow;
          on[i] = Math.min(100, on[i] + a * (1 - falls) * (chill ? 0.3 : 1));
        }
        this.wet[i] += a * soak * falls;
        this.pool[i] += a * (1 - soak) * falls * (this.bio.porous ? 0.2 : 1); // what doesn't soak in runs off, or falls through the cracks in lava
      }
  }
  /* Water runs downhill, piles up behind whatever is in its way, and finds its level. Each step, the difference in height between
     two tiles pushes the water between them, and the bed slows it: a thin film hardly moves, a deep river keeps going.
     With `cutting`, it also wears the ground away. The game takes extra steps between weeks, without wear, so you can watch it move. */
  swash(steps, cutting) {
    const { pool, elev, silt, grip, wall, stone, soil, land, cliff, lofty, clay, gravel, elev0, fx, fy, _q: S, _o: out } = this,
      near = this._near, // water, and the tiles it could run to or from
      list = this._list; // the links between them: tile * 2, plus 1 for the one to the south
    for (let n = 0; n < steps; n++) {
      if (cutting) this.ends();
      // Most of the land is dry, and there is nothing to work out there
      near.fill(0);
      for (let i = 0; i < N; i++) {
        if (pool[i] < 0.05) continue;
        near[i] = 1;
        if (i) near[i - 1] = 1;
        if (i >= W) near[i - W] = 1;
      }
      out.fill(0);
      let links = 0;
      for (let i = 0; i < N; i++) {
        if (!near[i]) {
          fx[i] = fy[i] = 0;
          continue;
        }
        S[i] = land[i] + elev[i] + wall[i] * WALL_H + pool[i] / DEEP;
        for (let d = 0; d < 2; d++) {
          const j = d ? i + W : i + 1,
            F = d ? fy : fx;
          if (d ? j >= N : j % W === 0) continue;
          if (pool[i] < 0.05 && pool[j] < 0.05) {
            F[i] = 0;
            continue;
          }
          S[j] = land[j] + elev[j] + wall[j] * WALL_H + pool[j] / DEEP;
          let f = F[i] + (S[i] - S[j]) * DEEP * 0.2;
          const from = f > 0 ? i : j,
            to = f > 0 ? j : i;
          if (S[from] <= S[to] - pool[to] / DEEP) {
            F[i] = 0; // it can't climb a dry bank
            continue;
          }
          f *= (0.992 * pool[from]) / (pool[from] + 1.5);
          F[i] = f;
          if (!f) continue;
          out[from] += f > 0 ? f : -f;
          list[links++] = i * 2 + d;
        }
      }
      if (!links) continue;
      // No tile gives more than it has
      for (let i = 0; i < N; i++) out[i] = out[i] > pool[i] * 0.9 ? (pool[i] * 0.9) / out[i] : 1;
      for (let q = 0; q < links; q++) {
        const i = list[q] >> 1,
          d = list[q] & 1,
          F = d ? fy : fx,
          f = F[i],
          j = d ? i + W : i + 1,
          a = f > 0 ? i : j,
          b = f > 0 ? j : i,
          v = (f > 0 ? f : -f) * out[a];
        F[i] = f > 0 ? v : -v;
        if (cutting) {
          // Moving water cuts loose ground, more so where it is fast and plentiful, and carries the earth along. A riverbed is worn already.
          let cut = 0;
          if (S[a] > S[b] && elev[a] > -MAX_H && cliff[a] < 1) {
            const worn = gravel[a] > 0.3 ? 0.25 * clamp(1 - (elev0[a] - elev[a]) / 0.4) : 1,
              drop = Math.min(lofty[a], S[a] - S[b]);
            cut = 0.0008 * v * worn * drop * (1 - grip[a] / 100) * (1 - clay[a] * 0.007) * (1 - cliff[a]);
            elev[a] -= cut;
            soil[a] *= 1 - Math.min(0.5, cut * 1.5);
            stone[a] += (1 - stone[a]) * Math.min(0.2, cut * 1.2); // the sand goes and the stones stay
          }
          const ride = pool[a] > 0 ? silt[a] * Math.min(1, v / pool[a]) : 0;
          silt[a] -= ride;
          silt[b] += ride + cut;
        }
        pool[a] = Math.max(0, pool[a] - v);
        pool[b] += v;
      }
    }
  }
  // Where the river comes in from the hills, and where it leaves
  ends() {
    const { pool, land, elev, wall } = this,
      floor = (i) => land[i] + elev[i] + wall[i] * WALL_H;
    const head = WEIR + 0.12 + this.table * 0.16 + Math.min(1, this.surge) * 0.42;
    if (this.surge > 0.05 || this.table > 0.35)
      for (const i of this.source) pool[i] += Math.max(0, head - Math.max(floor(i), floor(i) + pool[i] / DEEP)) * DEEP * 0.4;
    for (const i of this.mouth) pool[i] -= Math.min(pool[i], Math.max(0, floor(i) + pool[i] / DEEP - WEIR) * DEEP * 0.7);
  }
  // A week of water: floods and springs, running, soaking in and drying up
  flow() {
    const { porous, cold = 0 } = this.bio;
    const { pool, elev, wet, wind, shade, temp, soil, hum, silt, stone, rock, land, clay, silty, seep, gravel, dead } = this;
    for (const i of this.course) {
      const top = (land[i] + elev[i] - WEIR) * DEEP + pool[i], // how far the water stands above the weir
        flood = clamp((160 - top) / 80); // a full river spills no higher
      pool[i] += this.surge * 11 * flood + Math.min(Math.max(0, 16 - top), SPRING * this.table); // gullies bring the storm in, springs rise from below
    }
    this.surge *= 0.55;
    this.table *= 0.997;
    if (this.bio.sea) this.tideIn();
    this.swash(STEPS_W, !this.bio.sea);
    for (let i = 0; i < N; i++) {
      if (silt[i] > 0) {
        const s = Math.min(MAX_H - elev[i], pool[i] > 5 ? silt[i] * 0.3 : silt[i]);
        elev[i] += s;
        silt[i] -= s;
        stone[i] *= 1 - Math.min(0.5, s * this.bio.silt);
      } // settles as the water slows
      if (wet[i] > 100) {
        pool[i] += wet[i] - 100;
        wet[i] = 100;
      }
      // A deep hollow over shallow groundwater fills from below, as desert oases do
      const deep = -elev[i] - 1;
      if (!porous && deep > 0 && this.ground0[i] > 35 && pool[i] < deep * DEEP * 0.4)
        pool[i] += this.ground0[i] * 0.03 * Math.min(1, deep);
      // Water spreads through the ground beside it, so banks stay damp
      seep[i] += ((pool[i] > POOL ? 100 : beside(seep, i) * 0.94) - seep[i]) * 0.12;
      // Ground wetter than it can hold drains to the depths, quickly through sand and slowly through clay. Beside water it stays damp.
      // Broken lava holds next to nothing until there is some soil in it, and lets the rest straight through.
      const full = porous ? 8 + (47 * soil[i]) / (soil[i] + 25) + clay[i] * 0.2 : FULL;
      if (pool[i] <= POOL && wet[i] > full) {
        const gone = (wet[i] - full) * (porous ? 0.35 : 0.11) * (1 - clay[i] * 0.007) * (1 - seep[i] * 0.006);
        wet[i] -= gone;
        if (this.bio.leach) this.nitro[i] *= 1 - Math.min(0.2, this.bio.leach * gone * (1 - this.grip[i] / 110)); // and takes what it can carry, where no roots catch it
      }
      // The tarn has springs under it, and keeps its level
      if (this.tarn[i]) {
        pool[i] += (this.tarn[i] - elev[i] * DEEP - pool[i]) * 0.2;
        wet[i] = 100;
      }
      if (pool[i] <= 0.01) {
        pool[i] = 0;
        continue;
      }
      if (this.tarn[i] || this.sea[i]) continue;
      const open = Math.max(0.01, 1 - clay[i] * 0.0096 - Math.max(0, clay[i] - 55) * 0.0046) ** 1.5 * (1 - silty[i] * 0.002); // what the clay still lets through
      // It soaks in, and once the ground is full it sinks on through to the depths, unless clay is in the way
      const soak = Math.min(pool[i], (1.35 - rock[i] * 0.008 + soil[i] * 0.03 + this.holds(i) * 2) * open);
      wet[i] = Math.min(100, wet[i] + soak);
      pool[i] -= soak;
      // A riverbed over a low water table drinks its floods, until rain and clay have done their work
      if (gravel[i] > 0.3 && elev[i] > -0.8) pool[i] = Math.max(0, pool[i] - gravel[i] * 13 * open * (1 - this.table) ** 2);
      // Thin sheets of water on open land find cracks and roots and are gone in a few weeks. Only real hollows and the river hold water.
      if (gravel[i] <= 0.3 && elev[i] > -0.8) pool[i] = Math.max(0, pool[i] - DRAIN * (1 - clay[i] * 0.004) - pool[i] * 0.06);
      if (porous) pool[i] = Math.max(0, pool[i] * 0.55 - DRAIN);
      const dry = Math.min(
        pool[i],
        2.5 *
          Math.max(0, (temp[i] + cold) / 36) *
          airing(wind[i]) *
          (1 - shade[i] * 0.006) *
          (1.9 - 0.9 * Math.min(1, pool[i] / 40)),
      ); // a warm puddle goes faster than a deep pond
      pool[i] -= dry;
      hum[i] = Math.min(92, hum[i] + dry * 0.14);
      if (pool[i] > POOL) {
        wet[i] += (100 - wet[i]) * 0.1; // ground under water is wet through, even beneath clay
        // Fine mud settles out of still water, and rotting leaves turn it to clay. Puddles leave hardly any: only a real pond or river gets a clay bed
        const deep = Math.min(1, pool[i] / 30),
          more =
            Math.max(0, POND_CLAY * deep - clay[i]) *
            0.0048 *
            deep *
            (0.4 + Math.min(1.4, soil[i] / 18) + Math.min(0.8, dead[i] / 8) + gravel[i] * 0.4);
        silty[i] *= 1 - more / (100.001 - clay[i]);
        clay[i] += more;
        if (soil[i] < 10) soil[i] += 0.03;
      }
    }
    this.brims();
    for (let i = 0; i < N; i++) {
      if (this.bio.sea) {
        this.flood[i] += (Math.max(this.drowned(i), this.sea[i] ? 0 : pool[i] * CM) - this.flood[i]) * 0.02;
        continue;
      }
      const d = pool[i] * CM - this.flood[i];
      if (d) this.flood[i] += d * (d > 0 ? 0.04 : 0.15);
    }
  }

  /* Blown sand. The wind arrives carrying as much as it can. Where it slows, in a hollow or behind a ridge, sand drops;
     where it is fast over loose dry ground it picks more up. Plants catch passing sand and keep the ground under them.
     Measured against lee0, so land you have never touched stays as it was. */
  drift(weeks) {
    const { elev: e, grip, water, wall, lee, lee0, stone, soil, rock, cliff, _t, _q: q } = this,
      Q = 0.007 * weeks;
    for (let x = 0; x < W; x++)
      for (let y = 0; y < H; y++) {
        const i = y * W + x,
          held = grip[i] / 100,
          g = wall[i] ? 1 : clamp(1 - (1 - held) / ((1 - soil[i] * 0.004) * (1 - rock[i] * 0.006))),
          w = (lee[i] / lee0[i]) * (1 - _t[i] * 0.92),
          can = Q * clamp((w - 0.3) / 0.7, 0, 1.6);
        let load = x ? upwind(q, x, y) : Q;
        if (cliff[i] > 0.4 || wall[i]) {
          q[i] = load * (cliff[i] > 0.4 ? 1 : 0.1); // a wall stops most of the sand
          continue;
        }
        load *= 1 - 0.3 * g;
        if (load > can) {
          const d = Math.min((load - can) * 0.3 * (1 - 0.9 * g), MAX_H - e[i]);
          e[i] += d;
          load -= d;
          stone[i] *= 1 - Math.min(0.5, d * 1.2);
          soil[i] *= 1 - Math.min(0.5, d * 0.5);
        } else {
          const d = Math.min((can - load) * 0.064 * (1 - held) * clamp(1.6 - water[i] / 25), e[i] + MAX_H);
          e[i] -= d;
          load += d;
          stone[i] += (1 - stone[i]) * Math.min(0.2, d * 1.2);
        } // stones are left behind as desert pavement
        q[i] = load;
      }
  }

  /* ---- The ground in detail ---- */
  // Smoothly spreads one value per tile over the fine cells, adding to what is there
  lay(v) {
    const F = this.fine;
    for (let y = 0; y < FH; y++) {
      const ty = clamp((y + 0.5) / FINE - 0.5, 0, H - 1),
        j = Math.min(H - 2, ty | 0),
        b = ty - j;
      for (let x = 0; x < FW; x++) {
        const tx = clamp((x + 0.5) / FINE - 0.5, 0, W - 1),
          i = Math.min(W - 2, tx | 0),
          a = tx - i,
          p = j * W + i;
        F[y * FW + x] += (v[p] * (1 - a) + v[p + 1] * a) * (1 - b) + (v[p + W] * (1 - a) + v[p + W + 1] * a) * b;
      }
    }
  }
  mean(i) {
    let s = 0;
    const o = ((i / W) | 0) * FINE * FW + (i % W) * FINE;
    for (let k = 0; k < FINE * FINE; k++) s += this.fine[o + ((k / FINE) | 0) * FW + (k % FINE)];
    return s / (FINE * FINE);
  }
  average() {
    for (let i = 0; i < N; i++) this.elev[i] = this.mean(i);
  }
  // Wind and water work on whole tiles. This carries their changes into the detail.
  sync() {
    const d = this._s;
    let any = 0;
    for (let i = 0; i < N; i++) any = Math.max(any, Math.abs((d[i] = this.elev[i] - this.mean(i))));
    if (any > 1e-5) {
      this.lay(d);
      this.average();
    }
  }
  touch(x0, y0, x1, y1) {
    const t = this.touched || [W, H, 0, 0];
    this.touched = [
      Math.max(0, Math.min(t[0], x0)),
      Math.max(0, Math.min(t[1], y0)),
      Math.min(W - 1, Math.max(t[2], x1)),
      Math.min(H - 1, Math.max(t[3], y1)),
    ];
  }

  /* Weathering, every few weeks. Wind and rain blur small bare features, moved earth packs down, and any bank that has become
     too steep for its new dampness is woken up so it can slide. */
  creep() {
    const { fine: F, loose, cut, grip, active, tread } = this,
      d = (this._f ||= new Float32Array(FN)),
      fade = this.week % 12 === 1; // paths nobody walks are gone in about two months
    d.fill(0);
    for (let ty = 0; ty < H; ty++)
      for (let tx = 0; tx < W; tx++) {
        const t = ty * W + tx,
          k = 1 - grip[t] / 100,
          kx = tx < W - 1 ? Math.min(k, 1 - grip[t + 1] / 100) : 0,
          ky = ty < H - 1 ? Math.min(k, 1 - grip[t + W] / 100) : 0;
        let most = 0; // the steepest step from cell to cell
        for (let b = 0; b < FINE; b++)
          for (let a = 0; a < FINE; a++) {
            const x = tx * FINE + a,
              y = ty * FINE + b,
              c = y * FW + x;
            loose[c] *= 0.86;
            cut[c] *= 0.8;
            if (fade && tread[c]) tread[c] = Math.max(0, tread[c] - 3);
            if (x < FW - 1) {
              const s = F[c + 1] - F[c],
                m = s * 0.014 * (a === FINE - 1 ? kx : k);
              d[c] += m;
              d[c + 1] -= m;
              most = Math.max(most, s, -s);
            }
            if (y < FH - 1) {
              const s = F[c + FW] - F[c],
                m = s * 0.014 * (b === FINE - 1 ? ky : k);
              d[c] += m;
              d[c + FW] -= m;
              most = Math.max(most, s, -s);
            }
          }
        this.bank(t);
        if (most > this._lim * CELL * 1.08) {
          active[t] = 3;
          if (tx < W - 1) active[t + 1] = 3;
          if (ty < H - 1) active[t + W] = 3;
        }
      }
    for (let c = 0; c < FN; c++) F[c] += d[c];
    this.average();
  }
  /* How steep a bank of this tile's earth can stand (rise over run), given what it is made of and how wet it is.
     Dry sand lies at about 33 degrees. Damp sand clings and holds a steep face. Soaked sand runs like slurry.
     Rock locks together, organic matter and roots bind. `_lim` is for undisturbed ground, `_run` for earth already moving. */
  bank(i) {
    if (this.wall[i]) {
      this._lim = this._run = 9;
      this._pace = 0;
      return;
    }
    const rock = this.rock[i] / 100,
      org = this.soil[i] / 100,
      wet = this.pool[i] > 12 ? 100 : this.wet[i],
      soaked = smooth(62, 96, wet) * (1 - rock * 0.7) * (1 - org * 0.5),
      damp = smooth(12, 26, wet) * (1 - smooth(55, 85, wet));
    let bind = 1;
    for (let l = 0; l < PLACES.length; l++) {
      const k = this.sp[l][i];
      if (k) bind *= 1 - EACH.bind[k - 1] * leaf(this.size[l][i]);
    }
    this._run = 0.64 + rock * 0.42 + org * 0.2 + damp * 0.22 - soaked * 0.34;
    this._lim =
      this._run +
      damp * (1.5 - rock * 0.6) +
      org * 1.1 +
      rock * 0.35 +
      this.clay[i] * 0.004 * (1 - soaked) +
      (1 - bind) * 1.3 * (1 - soaked * 0.6);
    this._pace = 0.5 - rock * 0.22 - damp * 0.12;
  }
  // One word for the ground, for the readout
  nature(i) {
    const o = this.soil[i],
      r = this.rock[i],
      w = this.pool[i] > 12 ? 100 : this.wet[i],
      what =
        r > 62 ? 'rock and rubble' : (r > 38 ? 'stony ' : '') + (o > 34 ? 'rich ' : '') + texture(this.clay[i], this.silty[i]);
    this.bank(i);
    return {
      what: `${w > 78 ? 'Soaked' : w > 22 ? 'Wet' : w > 13 ? 'Damp' : 'Dry'} ${what}`,
      bank:
        this._lim > 2.2
          ? 'stands steep'
          : this._lim > 1.15
            ? 'holds a bank'
            : this._lim > 0.6
              ? 'slides easily'
              : 'runs like slurry',
    };
  }
  // Mixes earth into the top of a tile. dz is how many metres deep it would lie across the whole tile.
  blend(i, stone, soil, wet, dz, clay = 0, silt = 0) {
    const k = 1 - Math.exp(-dz / 0.22);
    this.stone[i] += (stone - this.stone[i]) * k;
    this.soil[i] += (soil - this.soil[i]) * k;
    this.wet[i] += (wet - this.wet[i]) * k;
    this.dead[i] *= 1 - k;
    this.clay[i] += (clay - this.clay[i]) * k;
    this.silty[i] += (silt - this.silty[i]) * k;
    this.rock[i] = this.stone[i] * (100 - this.soil[i]);
  }
  // Takes dz off the top of a tile, which shows what lies beneath: less organic matter, more rock the deeper you go
  bare(i, dz) {
    const under = clamp(this.stone0[i] + Math.max(0, this.elev0[i] - this.elev[i] - 0.3) * 0.24, 0, 0.96),
      k = 1 - Math.exp(-dz / 0.3);
    this.stone[i] += (under - this.stone[i]) * k;
    this.soil[i] *= Math.exp(-dz / 0.55);
    this.dead[i] *= Math.exp(-dz / 0.1);
    this.mulch[i] *= Math.exp(-dz / 0.1);
    if (this.clay[i] > this.clay0[i]) this.clay[i] += (this.clay0[i] - this.clay[i]) * (1 - Math.exp(-dz / 0.35)); // a layer of new clay is thin
    this.rock[i] = this.stone[i] * (100 - this.soil[i]);
  }

  /* Landslides. Wherever a slope is steeper than its earth can hold, some runs down to the lowest neighbour and takes its mix with it.
     Only disturbed tiles are worked on. Call it often for smooth movement; returns the volume moved in cubic metres. */
  slide(rounds = 1) {
    const { fine: F, base: B, bed, loose, active, elev, wall } = this;
    let total = 0;
    this._n = this._n || 0;
    for (let n = 0; n < rounds; n++) {
      const back = this._n++ & 1;
      let busy = false;
      for (let q = 0; q < N; q++) {
        const t = back ? N - 1 - q : q;
        if (!active[t]) continue;
        busy = true;
        active[t]--;
        this.bank(t);
        if (!this._pace) continue;
        const lim = this._lim,
          run = this._run,
          pace = this._pace,
          tx = t % W,
          ty = (t / W) | 0;
        for (let k = 0; k < FINE * FINE; k++) {
          const z = back ? FINE * FINE - 1 - k : k,
            x = tx * FINE + (z % FINE),
            y = ty * FINE + ((z / FINE) | 0),
            c = y * FW + x,
            h = F[c];
          let best = 0,
            to = -1,
            len = CELL;
          for (let e = 0; e < 8; e++) {
            const X1 = x + AROUND[e].a,
              Y1 = y + AROUND[e].b;
            if (X1 < 0 || Y1 < 0 || X1 >= FW || Y1 >= FH) continue;
            const j = Y1 * FW + X1,
              L = CELL * AROUND[e].l,
              s = (h - F[j] + B[c] - B[j]) / L;
            if (s > best) {
              best = s;
              to = j;
              len = L;
            }
          }
          const L = Math.min(1, loose[c]),
            still = to < 0 ? 0 : (B[c] - B[to]) / len,
            hold = Math.max((lim + (run - lim) * L) * (0.93 + ((c * 7919) % 97) / 690), bed[c] ? 0 : still * 1.02 * (1 - L));
          if (to < 0 || best <= hold || (bed[c] && h <= 0.001)) continue;
          const u = ((((to / FW) | 0) / FINE) | 0) * W + (((to % FW) / FINE) | 0);
          if (wall[u] && F[to] + WALL_H > h) continue; // a wall holds the bank back
          const m = Math.min(0.3, (best - hold) * len * 0.5 * pace + 0.002, bed[c] ? h : 9);
          F[c] -= m;
          F[to] += m;
          total += m * CELL_V;
          loose[c] = Math.min(1, loose[c] + m * 5);
          loose[to] = Math.min(1, loose[to] + m * 9);
          active[t] = 3;
          active[u] = Math.max(active[u], 3);
          if (tx) active[t - 1] ||= 1;
          if (tx < W - 1) active[t + 1] ||= 1;
          if (ty) active[t - W] ||= 1;
          if (ty < H - 1) active[t + W] ||= 1;
          if (u !== t) {
            const dz = m / (FINE * FINE);
            elev[t] -= dz;
            elev[u] += dz;
            this.blend(u, this.stone[t], this.soil[t], this.wet[t], dz, this.clay[t], this.silty[t]);
            this.bare(t, dz);
          }
          this.touch(tx - 1, ty - 1, tx + 1, ty + 1);
        }
      }
      if (!busy) break;
    }
    if (total) this.stale = true;
    this.slid = total;
    return total;
  }

  /* The earth tools. x, y and r are in tiles and can be fractions; `by` is metres at the middle of the brush.
     Nothing is created or lost: earth dug up goes into the hopper with its own mix, and only what is in there can be poured. */
  // moves: whether f changes the shape of the ground
  each(x, y, r, f, moves = true) {
    const a = r * FINE,
      cx = x * FINE - 0.5,
      cy = y * FINE - 0.5,
      box = [
        Math.max(0, Math.floor(cx - a)),
        Math.max(0, Math.floor(cy - a)),
        Math.min(FW - 1, Math.ceil(cx + a)),
        Math.min(FH - 1, Math.ceil(cy + a)),
      ];
    for (let j = box[1]; j <= box[3]; j++)
      for (let i = box[0]; i <= box[2]; i++) {
        const d = Math.hypot(i - cx, j - cy) / a;
        if (d < 1) {
          const t = ((j / FINE) | 0) * W + ((i / FINE) | 0);
          if (!this.wall[t]) f(j * FW + i, t, 1 - smooth(0.55, 1, d));
        }
      }
    if (!moves) return;
    const [x0, y0, x1, y1] = box.map((v) => (v / FINE) | 0);
    this.touch(x0 - 1, y0 - 1, x1 + 1, y1 + 1);
    for (let v = Math.max(0, y0 - 1); v <= Math.min(H - 1, y1 + 1); v++)
      for (let u = Math.max(0, x0 - 1); u <= Math.min(W - 1, x1 + 1); u++) this.active[v * W + u] = 4;
    this.stale = true;
  }
  get load() {
    const h = this.hopper;
    return h.rock + h.sand + h.organic;
  }
  take(c, t, m) {
    m = Math.min(m, this.bed[c] ? this.fine[c] : this.fine[c] + MAX_H);
    if (m <= 0) return 0;
    const v = m * CELL_V,
      h = this.hopper,
      dz = m / (FINE * FINE),
      o = this.soil[t] / 100,
      r = this.rock[t] / 100;
    h.rock += v * r;
    h.organic += v * o;
    h.sand += v * (1 - o - r);
    h.clay += (v * (1 - o - r) * this.clay[t]) / 100;
    h.silt += (v * (1 - o - r) * this.silty[t]) / 100;
    h.water += v * this.wet[t];
    this.fine[c] -= m;
    this.elev[t] -= dz;
    this.cut[c] = Math.min(1, this.cut[c] + m * 6);
    this.loose[c] *= 1 - Math.min(1, m * 6);
    this.tread[c] = 0;
    this.bare(t, dz);
    return v;
  }
  // How much of one part is in the hopper, in cubic metres. `sand` in there is all the fine earth, so sand alone is what is left of it
  sifted(part) {
    const h = this.hopper;
    return Math.max(0, part === 'sand' ? h.sand - h.clay - h.silt : part === 'mulch' ? h.organic : h[part]);
  }
  // Pours one part and leaves the rest. Only what it is made of changes the ground: rock doesn't thin the clay between the stones
  giveOne(c, t, m, part) {
    const have = this.sifted(part),
      h = this.hopper;
    m = Math.min(m, MAX_H - this.fine[c], have / CELL_V);
    if (m <= 0) return 0;
    const v = m * CELL_V,
      k = v / this.load,
      dz = m / (FINE * FINE),
      fine = part === 'sand' || part === 'clay' || part === 'silt';
    this.blend(
      t,
      part === 'rock' ? 1 : fine ? 0 : this.stone[t],
      part === 'organic' ? 100 : 0,
      h.water / this.load,
      dz,
      fine ? (part === 'clay' ? 100 : 0) : this.clay[t],
      fine ? (part === 'silt' ? 100 : 0) : this.silty[t],
    );
    h[part] = Math.max(0, h[part] - v);
    if (part === 'clay' || part === 'silt') h.sand = Math.max(0, h.sand - v);
    h.water *= 1 - Math.min(1, k);
    this.laid(c, t, m, dz);
    return v;
  }
  // A thin cover of organic matter, which adds no height
  cover(x, y, r, by) {
    const h = this.hopper;
    let v = 0;
    const spread = (c, t, k) => {
      const m = Math.min(by * k * CELL_V, h.organic, (1 - this.mulch[t]) * MULCH * CELL_V * FINE * FINE);
      if (m <= 0 || this.cliff[t] > 0.5 || this.pool[t] > POOL) return;
      h.water *= 1 - m / this.load;
      h.organic -= m;
      this.mulch[t] = Math.min(1, this.mulch[t] + m / (MULCH * CELL_V * FINE * FINE));
      v += m;
    };
    this.each(x, y, r, spread, false);
    return v;
  }
  // Breaks rock off a cliff. It is cut back from its face, never below the ground beside it.
  chip(c, t, m) {
    const { fine: F, base: B, hopper: h } = this,
      x = c % FW,
      y = (c / FW) | 0;
    let low = F[c] + B[c];
    for (const { a, b } of AROUND)
      if (x + a >= 0 && y + b >= 0 && x + a < FW && y + b < FH) low = Math.min(low, F[c + b * FW + a] + B[c + b * FW + a]);
    m = Math.min(m * 0.7, F[c] + B[c] - low, F[c] + CHIP);
    if (m <= 1e-4) return 0;
    const v = m * CELL_V * RUBBLE.swell,
      fine = v * (1 - RUBBLE.rock);
    h.rock += v * RUBBLE.rock;
    h.sand += fine;
    h.clay += (fine * RUBBLE.clay) / 100;
    h.silt += (fine * RUBBLE.silt) / 100;
    h.water += v * 4;
    F[c] -= m;
    this.elev[t] -= m / (FINE * FINE);
    this.chipped = true;
    return v;
  }
  give(c, t, m) {
    const have = this.load,
      h = this.hopper;
    m = Math.min(m, MAX_H - this.fine[c], have / CELL_V);
    if (m <= 0) return 0;
    const v = m * CELL_V,
      k = v / have,
      dz = m / (FINE * FINE),
      min = h.rock + h.sand;
    this.blend(
      t,
      min > 0 ? h.rock / min : this.stone[t],
      (h.organic / have) * 100,
      h.water / have,
      dz,
      ...(h.sand > 1e-6 ? [((h.clay || 0) / h.sand) * 100, ((h.silt || 0) / h.sand) * 100] : [this.clay[t], this.silty[t]]),
    );
    for (const p in h) h[p] = Math.max(0, h[p] * (1 - k));
    this.laid(c, t, m, dz);
    return v;
  }
  // Fresh earth on top
  laid(c, t, m, dz) {
    this.fine[c] += m;
    this.elev[t] += dz;
    this.loose[c] = Math.min(1, this.loose[c] + m * 8);
    this.cut[c] = Math.max(this.cut[c], 0.5);
    this.tread[c] = 0;
    this.mulch[t] *= Math.exp(-dz / 0.1);
    this.harm(t, dz);
  }
  // Burying a plant damages it. Small ones go first.
  harm(t, dz) {
    for (let l = 0; l < PLACES.length; l++)
      if (this.sp[l][t]) {
        this.hp[l][t] -= dz / ([0.3, 0.7, 1.5][PLACES[l]] * (0.4 + 0.6 * this.size[l][t]));
        if (this.hp[l][t] <= 0) {
          this.shed(l, t);
          this.kill(l, t);
          this.uprooted = true;
        }
      }
  }
  // Rock is slow going, clay is heavy, and roots a little. Damp sand cuts cleanly.
  ease(t) {
    return 1 / (1 + (this.rock[t] / 100) ** 1.5 * 3.2 + this.soil[t] * 0.004 + this.clay[t] * 0.008);
  }
  // hard: whether you can break rock off a cliff
  dig(x, y, r, by, hard = true) {
    let v = 0;
    this.each(x, y, r, (c, t, k) => {
      const m = by * k * this.ease(t);
      v += this.bed[c] && this.fine[c] < 0.001 ? (hard ? this.chip(c, t, m) : 0) : this.take(c, t, m);
    });
    if (v > 0) {
      this.glean(x, y, r);
      this.lift(x, y, r);
    }
    this.unearth(x, y, r);
    return v;
  }
  // part: only this, out of everything in the hopper
  pour(x, y, r, by, part) {
    if (part === 'mulch') return this.cover(x, y, r, by);
    let v = 0;
    this.each(x, y, r, (c, t, k) => {
      v += part ? this.giveOne(c, t, by * k, part) : this.give(c, t, by * k);
    });
    return v;
  }
  // Eases everything under the brush to one height: shaves the high parts into the hopper, fills the low parts from it
  level(x, y, r, to, rate) {
    let v = 0,
      cut = 0;
    // With a full hopper it can still fill
    for (const up of this.load < this.hold ? [false, true] : [true])
      this.each(x, y, r, (c, t, k) => {
        const d = to - this.fine[c] - this.base[c];
        if (up ? d > 0.004 : d < -0.004)
          v += up
            ? this.give(c, t, Math.min(d, rate * k))
            : (d < -0.03 && cut++, this.take(c, t, Math.min(-d, rate * k * this.ease(t))));
      });
    if (cut > 6) this.lift(x, y, r);
    return v;
  }
  // Which plants stand inside a circle: [layer, tile]
  within(x, y, r) {
    const o = [];
    nearby(x, y, Math.ceil(r) + 1, (i) => {
      for (let l = 0; l < PLACES.length; l++)
        if (this.sp[l][i] && Math.hypot(this.px(l, i) - x, this.py(l, i) - y) < r) o.push([l, i]);
    });
    return o;
  }
  // A spade takes up whatever is rooted there. Leaves, stem and root go into the hopper as organic matter, ready to feed other ground.
  lift(x, y, r) {
    for (const [l, i] of this.within(x, y, r)) {
      const k = this.sp[l][i] - 1,
        z = this.size[l][i],
        v = [0.05, 0.14, 0.4][PLACES[l]] * (0.25 + z);
      this.hopper.organic += v;
      this.hopper.water += v * 30;
      this.lost.push({ l, i, k, size: z, x: this.px(l, i), y: this.py(l, i), v });
      this.kill(l, i);
      this.uprooted = true;
    }
  }
  // Anything buried that the digging has reached
  unearth(x, y, r) {
    for (const b of this.buried) {
      if (b[3]) continue;
      const c = b[0],
        d = Math.hypot(((c % FW) + 0.5) / FINE - x, (((c / FW) | 0) + 0.5) / FINE - y);
      if (d < r + 0.2 && this.elev0[this.tileOf(c)] - this.fine[c] > b[1]) {
        b[3] = 1;
        this.dug.push(b);
      }
    }
  }
  // Feet press a path into bare ground. Where you stop walking it slowly fades.
  walkOn(x, y) {
    const cx = x * FINE - 0.5,
      cy = y * FINE - 0.5;
    for (let b = Math.floor(cy); b <= Math.floor(cy) + 1; b++)
      for (let a = Math.floor(cx); a <= Math.floor(cx) + 1; a++)
        if (a >= 0 && b >= 0 && a < FW && b < FH) {
          const c = b * FW + a;
          this.tread[c] = Math.min(255, this.tread[c] + 20);
        }
  }
  reform() {
    if (!this.stale) return;
    this.shape();
    this.light();
    this.blow();
  }

  /* Stone walls. Solid, so they shelter the ground behind them like a ridge does, stop blown sand, and dam running water. */
  build(tiles, up = true) {
    let n = 0;
    for (const i of tiles) {
      if (this.wall[i] === +up) continue;
      if (up) this.clear(i);
      this.wall[i] = +up;
      this.stale = true;
      n++;
    }
    this.reform();
    return n;
  }
  // Everything that depends only on the shape of the land. Runs when it changes.
  shape() {
    this.stale = false;
    const { elev: e, lee, walls, wall, land, high, lofty, _s: s, _h: h, _u: u } = this;
    for (let i = 0; i < N; i++) {
      h[i] = e[i] + wall[i] * WALL_H;
      high[i] = e[i] + land[i];
    }
    if (!this.flat)
      for (let x = 0; x < W; x++)
        for (let y = 0; y < H; y++) {
          const i = y * W + x;
          u[i] = Math.max(land[i], x ? upwind(u, x, y) - 0.5 : -9);
        } // a cliff shelters a long stretch of ground behind it
    for (let x = 0; x < W; x++)
      for (let y = 0; y < H; y++) {
        const i = y * W + x;
        s[i] = x ? Math.max(h[i], upwind(s, x, y) - 0.16) : h[i]; // sheltered air behind high ground thins out downwind
        let sum = 0,
          n = 0,
          sky = 0;
        for (let b = y - 4; b <= y + 4; b += 2) {
          if (b < 0 || b >= H) continue;
          for (let a = x - 4; a <= x + 4; a += 2)
            if (a >= 0 && a < W) {
              sum += e[b * W + a];
              n++;
            }
        }
        for (const { a, b, l } of AROUND) {
          // Four steps out, or up to the edge of the map
          const far = Math.min(4, a > 0 ? W - 1 - x : a < 0 ? x : 4, b > 0 ? H - 1 - y : b < 0 ? y : 4);
          let t = 0;
          for (let k = 1, j = i; k <= far; k++) {
            j += b * W + a;
            t = Math.max(t, (h[j] - e[i] + (land[j] - land[i]) * 0.8) / (k * l));
          }
          sky += t;
        }
        walls[i] = Math.min(0.4, (sky / 8) * 0.55);
        // Below the sheltered line the wind passes overhead; a crest squeezes it and speeds it up
        lee[i] = (1 - clamp((s[i] - e[i]) / 1.1) * 0.8) * (1 + clamp((e[i] - sum / n) * 0.28, 0, 0.35));
        lofty[i] = this.flat ? 1 : 0.12;
        if (!this.flat) lee[i] *= (1 - clamp((u[i] - land[i]) / 4.5) * 0.62) * (1 + clamp((land[i] - 3) / 14) * 0.22);
        // How well plants can shelter this spot. On open ground in a strong wind it gets over and through them; behind a ridge, under a cliff or in a hollow it does not
        this.haven[i] = this.bio.gale
          ? clamp((u[i] - land[i]) / 2.2 + (s[i] - e[i]) / 0.5 + this.hollow[i] * 2 + smooth(0, -1, land[i]) * 0.6)
          : 1;
        this.ground[i] = this.ground0[i] > 0 ? clamp(this.ground0[i] - (e[i] - this.elev0[i]) * 14, 0, 100) : 0;
        // The sun stands in the south, which is towards you on the map
        if (this.bio.cold) {
          const a = y ? i - W : i,
            b = y < H - 1 ? i + W : i;
          this.sunny[i] = this.tarn[i] ? 0 : clamp(((high[a] - high[b]) / 4) * 1.8, -1, 1);
        }
      }
  }

  holds(i) {
    let h = 0;
    for (let l = 0; l < PLACES.length; l++) {
      const k = this.sp[l][i];
      if (k) h += EACH.hold[k - 1] * leaf(this.size[l][i]);
    }
    return h;
  }

  light() {
    const { sp, size, shade, shadeShrub, shadeTree, walls, risen } = this;
    // Light: tree crowns reach over neighbouring tiles
    for (let i = 0; i < N; i++) shadeTree[i] = 1 - walls[i];
    shadeShrub.fill(0);
    risen.fill(0);
    for (let i = 0; i < N; i++) {
      for (const l of [1, 5])
        if (sp[l][i]) shadeShrub[i] = 1 - (1 - shadeShrub[i]) * (1 - EACH.shade[sp[l][i] - 1] * leaf(size[l][i]));
      if (!sp[2][i]) continue;
      const k = sp[2][i] - 1,
        c = EACH.shade[k] * leaf(size[2][i]),
        x = i % W,
        y = (i / W) | 0,
        L = EACH.lift[k] * leaf(size[2][i]),
        giant = EACH.wide[k] > 1 && size[2][i] > 0.4,
        R = giant ? 2 : 1;
      for (let b = Math.max(0, y - R); b <= Math.min(H - 1, y + R); b++)
        for (let a = Math.max(0, x - R); a <= Math.min(W - 1, x + R); a++) {
          const u = Math.abs(a - x),
            v = Math.abs(b - y);
          const near = giant ? UNDER_GIANT[Math.max(u, v)] : UNDER_TREE[u + v];
          shadeTree[b * W + a] *= 1 - c * near;
          if (L) risen[b * W + a] = Math.max(risen[b * W + a], L * near);
        }
    }
    // Plants that keep the ground around them to themselves
    this.guard.fill(0);
    for (let l = 0; l < PLACES.length; l++)
      for (let i = 0; i < N; i++) {
        const g = sp[l][i] && SPECIES[sp[l][i] - 1].seed.guard;
        if (!g) continue;
        const v = g[0] * leaf(size[l][i]);
        nearby(i % W, i / W, g[1], (j) => {
          if (v > this.guard[j]) this.guard[j] = v;
        });
      }
    for (let i = 0; i < N; i++) {
      shade[i] = (1 - shadeTree[i] * (1 - shadeShrub[i])) * 100;
      shadeTree[i] = (1 - shadeTree[i]) * 100;
    }
  }

  blow() {
    const { sp, size, wind, _t, lee, week, haven } = this,
      { gale = 1 } = this.bio,
      // The wind over the whole planet has its breezy and its quieter days. Nothing you grow slows it: plants only shelter the land close by
      sway =
        (this.air?.gust || 1) *
        (1 + (this.bio.bite || 0) * this.winter) *
        (1 + 0.05 * Math.sin(week / 31) + 0.03 * Math.sin(week / 11.3));
    this.breeze = this.bio.wind * sway + (this.air?.blow || 0);
    // It blows left to right and slightly down. Each plant casts shelter that fades downwind.
    _t.fill(0);
    for (let x = 0; x < W; x++)
      for (let y = 0; y < H; y++) {
        const i = y * W + x;
        let up = x ? upwind(_t, x, y) : 0;
        // Shelter also leaks sideways, so a single bush casts a short wake and a long hedge a deep one
        const a = x ? _t[i - 1 - (y ? W : 0)] : 0,
          b = x ? _t[i - 1 + (y < H - 1 ? W : 0)] : 0;
        up = (up * 0.7 + a * 0.15 + b * 0.15) * WAKE;
        let block = 0;
        for (let l = 0; l < PLACES.length; l++) {
          const k = sp[l][i];
          if (k) block = 1 - (1 - block) * (1 - EACH.block[k - 1] * leaf(size[l][i]));
        }
        _t[i] = Math.max(up, 1 - (1 - up * 0.92) * (1 - block * 0.8));
        wind[i] = this.breeze * (1 + this.vary[i] * PATCHY) * (1 - _t[i] * 0.92 * (gale + (1 - gale) * haven[i])) * lee[i];
      }
  }

  climate() {
    this.light();
    this.blow();
    const {
      sp,
      size,
      age,
      shade,
      wind,
      hum,
      temp,
      soil,
      nitro,
      wet,
      water,
      ground,
      elev,
      grip,
      stone,
      rock,
      dead,
      clay,
      silty,
      mulch,
      risen,
      lean,
    } = this;

    // Water, air, soil
    const {
        temp: T0,
        hum: H0,
        wash,
        cold = 0,
        thirst = 0,
        sear = 1,
        bake = 0,
        mire = 0,
        dew: most = DEW_MAX,
        mild = 1,
      } = this.bio,
      { warmth, chill, snowfall: falling, muddy } = this,
      baseHum = H0 + this.green * 9,
      { warm = 0, dry = 1, damp = 0 } = this.air || {},
      hot = (1 + this.season * this.bio.swing * 0.02) * dry; // a season lasts long enough to feel, so it is gentle
    let green = 0;
    for (let y = 0; y < H; y++)
      for (let x = W - 1; x >= 0; x--) {
        // right to left: reads last week's upwind air
        const i = y * W + x;
        let litter = 0,
          fix = 0,
          sweat = 0,
          cover = 0,
          crack = 0,
          glow = 0,
          loose = (1 - soil[i] * 0.004) * (1 - rock[i] * 0.006);
        for (let l = 0; l < PLACES.length; l++) {
          const k = sp[l][i];
          if (!k) continue;
          const z = leaf(size[l][i]);
          litter += EACH.litter[k - 1] * z * (0.85 + 0.3 * Math.min(1, age[l][i] / EACH.life[k - 1])); // older plants shed more
          fix += EACH.fix[k - 1] * z;
          sweat += EACH.sweat[k - 1] * z;
          crack += EACH.crack[k - 1] * z;
          glow += EACH.warm[k - 1] * z;
          loose *= 1 - EACH.bind[k - 1] * Math.min(1, z * 1.2);
          cover += z * COVERS[l];
        }
        grip[i] = this.wall[i] ? 100 : (1 - loose) * 100;
        cover = Math.min(1, cover);
        green += cover * (sweat > 0 ? 1 : 0.3);
        const drying = airing(wind[i]),
          sh = shade[i] / 100,
          drink = Math.min(1.6, sweat);
        const evap =
          0.048 *
          hot *
          Math.max(0, (temp[i] + cold) / 36) *
          drying *
          (1 - 0.55 * sh) *
          (1 - soil[i] * 0.006) *
          (1 - 0.3 * cover) *
          (1 - 0.6 * mulch[i]) *
          (1.1 - rock[i] * 0.003) * // stones on top slow drying
          (1.07 - clay[i] * 0.004 - silty[i] * 0.0018); // sand lets water go, silt and clay hold on to it
        wet[i] +=
          Math.min(most, DEW * hum[i]) +
          ground[i] * 0.0016 +
          this.seep[i] * 0.007 +
          risen[i] * ground[i] * 0.01 * clamp((34 - wet[i]) / 12) +
          mire * smooth(50, 85, ground[i]) * (1 - this.snow[i] / 100) * clamp((97 - wet[i]) / 4) -
          wet[i] * (evap + thirst * (muddy ? 1.2 - this.plain[i] : 1) * cover + 0.011 * drink * (1 - (hum[i] - H0) * 0.01));
        water[i] += (wet[i] - water[i]) * 0.05;
        const wetness = Math.min(1, (water[i] + ground[i] * 0.3) / 30);
        const up = x ? hum[i - 1] : baseHum,
          side = (hum[y ? i - W : i] + hum[y < H - 1 ? i + W : i]) / 2;
        const mix = Math.min(1, drying * 1.1),
          air = hum[i] * (1 - 0.6 * mix) + (up * 0.35 + side * 0.25) * mix; // still air stays put
        hum[i] = Math.min(
          92,
          air +
            (baseHum - air) * 0.078 * drying +
            this.bio.sweat * drink * wetness +
            water[i] * 0.003 +
            damp +
            (warmth ? warmth[i] * 0.3 : 0),
        );
        const heads = cold
          ? this.warmed(i, cover, glow, sh, warm)
          : T0 +
            (warmth ? warmth[i] * 1.5 : 0) +
            warm * (1 - 0.6 * sh) +
            this.vary[i] * 5 -
            mild * (8.5 * sh + 1.5 * cover + 0.13 * Math.min(24, hum[i] - H0)) -
            0.035 * Math.max(0, water[i] - 10) +
            (rock[i] - 32) * 0.012 +
            bake * (rock[i] / 100) * (1 - sh) * (1 - cover); // bare black rock in the sun
        temp[i] += (heads - temp[i]) * 0.08;
        if (cold) this.settleSnow(i, chill, falling);
        const baseSoil = (2 + this.hollow[i] * 3) * clamp(1.5 - wind[i] / 14) + clamp(-elev[i] - 0.3, 0, 1.5) * 2; // blown dust and litter settle in hollows
        // Leaves and stems fall as litter, then rot into the ground. Rot needs damp, and in turn uses the organic matter up
        const moist = clamp((water[i] + ground[i] * 0.1) / 30),
          rot = dead[i] * (0.03 + 0.07 * moist);
        if (mulch[i] > 0) {
          // Mulch turns to soil from below, and is gone in a month or two
          const gone = mulch[i] * ROT;
          mulch[i] -= gone;
          soil[i] = Math.min(100, soil[i] + gone * 14);
        }
        dead[i] += 0.0075 * litter - rot;
        soil[i] = clamp(
          soil[i] +
            rot +
            0.0075 * (baseSoil - soil[i] * (0.88 + 0.16 * moist) * (bake ? 1 + (sear - 1) * (1 - sh) ** 1.5 : sear)),
          0,
          100,
        ); // in the crater, shade keeps soil from burning away
        stone[i] *= 1 - 0.00012 * drink - 0.00008 * Math.min(1, fix / 10) * (fix > 0) - 0.000002 * soil[i];
        if (crack) stone[i] *= 1 - 0.0011 * Math.min(1.6, crack);
        if (wash) {
          // Rain carries off whatever nothing holds
          const gone = wash * (1 - grip[i] / 100) ** 2;
          soil[i] *= 1 - gone;
          nitro[i] *= 1 - gone;
        }
        rock[i] = stone[i] * (100 - soil[i]); // roots, crusts and acids slowly break rock down
        nitro[i] = clamp(
          nitro[i] + 0.01 * (lean + this.hollow[i] * 3 + this.vary[i] * 4 + fix + soil[i] * 0.55 + clay[i] * 0.05 - nitro[i]),
          0,
          100,
        );
      }
    this.green += (Math.min(1, green / N) - this.green) * 0.1;
    // Litter and nutrients creep to neighbouring tiles
    for (const a of [soil, nitro, wet])
      for (let i = W; i < N - W; i++) {
        const x = i % W;
        if (x && x < W - 1) a[i] += (beside(a, i) - a[i]) * 0.02;
      }
  }

  /* Plants only ever get bigger. How fast, and how big in the end, follows how well they have done over the last couple of years, so a dry
     season slows a tree but never shrinks it, and a tree on poor ground stays small. */
  grow() {
    this.growIn([0, 1, 2]);
  }
  growOn() {
    this.growIn([3, 4, 5]);
    this.sprout();
  }
  // A week for the plants in these places of every tile
  growIn(places) {
    const { rand: r, brim, bio } = this,
      warm = 1 + this.season * this.bio.swing * 0.025,
      awake = 1 - 0.95 * this.winter, // plants rest under the snow
      bitter = this.winter > 0.3;
    for (const l of places) {
      const sp = this.sp[l],
        size = this.size[l],
        hp = this.hp[l],
        age = this.age[l],
        vigour = this.vigour[l],
        low = this.low[l],
        soak = this.soak[l];
      for (let i = 0; i < N; i++) {
        if (!sp[i]) continue;
        const k = sp[i] - 1,
          young = size[i] < 0.15,
          fit = this.fit(k, i, young),
          q = young ? fit + 0.05 : Math.min(1, fit + HARDY),
          sun = l === 2 ? this.sun(i) : 1,
          well = fit * (0.25 + 0.75 * sun),
          brisk = this.bio.cold ? (0.3 + 0.7 * smooth(-5, 5, this.temp[i])) * awake : 1; // little happens where it is hardly ever above freezing
        age[i] += awake;
        vigour[i] += (well - vigour[i]) * (vigour[i] ? 0.012 : 1);
        const cap = this.cap(l, i),
          before = size[i];
        if (size[i] < cap)
          size[i] += Math.min(
            cap - size[i],
            EACH.grow[k] *
              PACE[PLACES[l]] *
              warm *
              brisk *
              (0.15 + 0.85 * well) *
              (1 - (size[i] / cap) ** 2 + 0.02) *
              (young ? 1 - (this.bio.arid || this.muddy ? 0.97 : 0.6) * this.hush(k, i) : 1),
          );
        // New growth in a cold wind stays low. It is an average over all a plant has grown, so it never gets shorter. Shelter lets it straighten up
        if (this.bio.cold) {
          const e = this.exposed(i);
          low[i] =
            size[i] > before
              ? (low[i] * before + e * (size[i] - before)) / size[i]
              : low[i] - Math.max(0, low[i] - e) * 0.0002 * awake;
        }
        // Time spent in water deeper than it can take, as a share of what it can stand. On dry ground it recovers three times as fast.
        const held = soak[i] >= 1,
          cm = bio.sea ? this.flood[i] : brim[i] > -98 ? this.depth(l, i) : 0;
        if (cm > EACH.wades[k]) soak[i] = Math.min(1.2, soak[i] + this.gasp(k, l, i, cm) / EACH.lasts[k]);
        else if (soak[i]) soak[i] = Math.max(0, soak[i] - 3 / EACH.lasts[k]);
        if (held)
          hp[i] -= 0.02; // drowned: it withers within days
        else hp[i] = Math.min(1, hp[i] + (q - 0.3) * (q < 0.3 ? (young ? 0.14 : [0.14, 0.08, 0.04][PLACES[l]]) : 0.05));
        if (age[i] > EACH.life[k] * (0.8 + ((i * 7919) % 100) / 250)) {
          // old age: its seeds are already in the soil, or maybe it leaves a seedling in place
          this.shed(l, i);
          if (!SPECIES[k].seed.keep && q > 0.4 && r() < 0.8) {
            const mine = this.sown.delete(l * N + i);
            this.place(k, i, undefined, undefined, l);
            if (mine) this.sown.add(l * N + i);
            hp[i] = 0.6;
          } else {
            this.leave(k, l, i);
            this.kill(l, i);
          }
          continue;
        }
        if (hp[i] <= 0) {
          this.shed(l, i);
          this.leave(k, l, i);
          this.kill(l, i);
          continue;
        }
        // As winter sets in, a plant lets go of everything that hangs on it
        if (bitter && (this.ripe[l][i] || this.set[l][i])) {
          if (this.set[l][i] >= 1) this.scatter(k, l, i);
          this.ripe[l][i] = this.set[l][i] = 0;
        }
        if (!bitter && this.mature(l, i)) {
          const { seed, spread, reach } = SPECIES[k];
          if (seed.way === 'creep' && r() < spread * brisk) this.settle(k, i, reach, 0, reach, 1);
          // Any grown plant bears food. It sets seed only while it lacks nothing. Both hang for a while so you can gather them.
          const set = this.set[l],
            ripe = this.ripe[l];
          if (EATEN[k] && (ripe[i] += ((0.4 + 0.6 * well) * brisk * (ripe[i] < 1 ? 2 : 0.5)) / EACH.every[k]) > HANG) ripe[i] = 0;
          // In fair conditions a few poor seeds get away too, too few to gather. That is how the land fills in by itself
          if (fit > 0.5 && r() < (fit * brisk * STRAY) / EACH.every[k]) this.scatter(k, l, i);
          if ((fit >= THRIVING || set[i] >= 1) && (set[i] += brisk / EACH.every[k]) > HANG) {
            set[i] = 0;
            this.scatter(k, l, i);
          }
        }
      }
    }
  }
  // Old enough to set seed. Stunted plants never are.
  mature(l, i) {
    return this.size[l][i] >= [0.62, 0.55, 0.5][PLACES[l]];
  }
  // A plant lets go of a whole crop
  scatter(k, l, i) {
    const { way, n, far } = SPECIES[k].seed,
      r = this.rand;
    if (way === 'creep') return;
    if (way === 'wind' && this.aloft.length < 200) this.aloft.push([l, i]);
    // Pods and dates fall near the river and wash up along it
    const bed =
      way === 'water' && this.course.length
        ? this.course.filter((c) => this.pool[c] > POOL && Math.hypot((c % W) - (i % W), ((c / W) | 0) - ((i / W) | 0)) < far)
        : [];
    if (way === 'tide') {
      // The tide carries it until it runs aground. What lands on dry sand came down from the tree by itself
      for (let a = 0; a < n; a++) {
        const d = r() ** 1.4 * far,
          t = r() * 6.283,
          x = Math.round((i % W) + Math.cos(t) * d),
          y = Math.round(((i / W) | 0) + Math.sin(t) * d);
        if (x < 0 || y < 0 || x >= W || y >= H) continue;
        const j = y * W + x;
        this.settle(k, d < 2.5 || (this.flood[j] > 0.5 && this.flood[j] < 70) ? j : i, 1, 0, 1);
      }
      return;
    }
    for (let a = 0; a < n; a++) {
      if (way === 'wind') {
        const d = r() ** 1.6 * far; // most come down close by, a few go a very long way
        this.settle(k, i, d, d * 0.85 * Math.min(1, this.breeze / 6), d * 0.45 + 1);
      } else if (bed.length && a) this.settle(k, bed[(r() * bed.length) | 0], 3, 0, 3);
      else this.settle(k, i, Math.min(far, 4), 0, Math.min(far, 4));
    }
  }
  // One seed comes down within dx, dy tiles of a point `on` tiles downwind. It comes up, waits in the soil or is lost.
  settle(k, i, dx, on, dy, luck = SPECIES[k].seed.luck) {
    if (CLIMBS[k]) {
      // Its seeds only come to something on another trunk
      const trees = [];
      nearby(i % W, (i / W) | 0, dx, (j) => void (this.placeIn(k, j, true) >= 0 && trees.push(j)));
      const j = trees[(this.rand() * trees.length) | 0];
      if (trees.length && this.rand() < luck && this.fit(k, j) > 0.45) this.place(k, j);
      return;
    }
    const r = this.rand,
      s = SPECIES[k],
      x = (i % W) + Math.round(on + (r() * 2 - 1) * (on ? dx * 0.4 + 1 : dx)),
      y = ((i / W) | 0) + Math.round((r() * 2 - 1) * dy);
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const j = y * W + x;
    if (s.seed.keep) this.bury(k, j);
    else if (this.placeIn(k, j, true) >= 0 && r() < luck * (1 - this.hush(k, j)) * (1 - this.seal(j)) && this.fit(k, j) > 0.45)
      this.place(k, j);
  }
  // Into the soil to wait. Later-stage seeds take the place of earlier ones.
  bury(k, i, mine = false) {
    const l = SPECIES[k].layer,
      o = this.dorm[l][i],
      key = (PLACES.length + l) * N + i;
    if (this.wall[i] || this.hot[i] || this.cliff[i] > 0.5 || (o && SPECIES[o - 1].stage > SPECIES[k].stage)) return false;
    // A seed of yours that has to make way is not gone, only spent
    if (o && (mine || o - 1 !== k) && this.sown.delete(key)) this.drop(o - 1, ...this.lies(l, i));
    if (mine) this.sown.add(key);
    this.dorm[l][i] = k + 1;
    this.left[l][i] = SPECIES[k].seed.keep / 8;
    this.asleep[i] = Math.max(this.asleep[i], this.left[l][i] * WAIT);
    return true;
  }
  // What a grown plant leaves in the ground when it dies
  leave(k, l, i) {
    if (!this.mature(l, i)) return;
    if (SPECIES[k].seed.keep) this.bury(k, i);
    else if (!this.sown.has(l * N + i)) this.drop(k, this.px(l, i), this.py(l, i));
  }
  /* Seeds in the ground that you can get back. Every seed you sow stays somewhere: in a plant, asleep, or spent where its plant died.
     Each kind keeps its last twelve spent ones, so there is always a way back from losing them all. */
  drop(k, x, y) {
    const a = this.spent[k];
    a.push([x, y]);
    if (a.length > 12) a.shift();
  }
  // Where in its tile a sleeping seed lies
  lies(l, i) {
    return [
      (i % W) + 0.15 + (((i * 7919 + l * 331) % 97) / 97) * 0.7,
      ((i / W) | 0) + 0.15 + (((i * 4231 + l * 613) % 89) / 89) * 0.7,
    ];
  }
  // Every seed of a kind that lies in the ground: { k, x, y, i, l } with l the layer it sleeps in, or -1 if it is spent
  lying(k) {
    const o = this.spent[k].map(([x, y]) => ({ k, x, y, i: (y | 0) * W + (x | 0), l: -1 })),
      l = SPECIES[k].layer;
    this.dorm[l].forEach((v, i) => {
      if (v !== k + 1) return;
      const [x, y] = this.lies(l, i);
      o.push({ k, x, y, i, l });
    });
    return o;
  }
  // Takes one of those out of the ground and into the vault
  retrieve({ k, x, y, i, l }) {
    if (this.seeds[k] >= this.most(k)) return false;
    if (l < 0) {
      const n = this.spent[k].findIndex((s) => s[0] === x && s[1] === y);
      if (n < 0) return false;
      this.spent[k].splice(n, 1);
    } else {
      if (this.dorm[l][i] !== k + 1) return false;
      this.dorm[l][i] = this.left[l][i] = 0;
      this.sown.delete((PLACES.length + l) * N + i);
    }
    this.seeds[k]++;
    return true;
  }
  // A spade turns up whatever seeds lie under it
  glean(x, y, r) {
    const take = (e) => Math.hypot(e.x - x, e.y - y) < r && this.retrieve(e) && this.turned.push([e.k, e.x, e.y]);
    this.spent.forEach((list, k) => {
      for (const [x, y] of list.slice()) take({ k, x, y, l: -1 });
    });
    nearby(x, y, Math.ceil(r) + 1, (i) => {
      for (let l = 0; l < 3; l++) {
        const k = this.dorm[l][i] - 1;
        if (k < 0) continue;
        const [a, b] = this.lies(l, i);
        take({ k, x: a, y: b, i, l });
      }
    });
  }
  // How much the plants around hold back a seedling here, 0..1
  hush(k, i) {
    const near = SPECIES[k].seed.bold ? 0 : this.guard[i];
    if (this.bio.arid) return Math.max(near, this.crowd(k, i));
    // In the riverlands they stand closer towards the banks, but never so close that the ground goes dark
    return this.muddy && EACH.layer[k] ? Math.max(near, this.crowd(k, i, 0.5 + 3.9 * this.verge[i])) : near;
  }
  // Away from water, roots need room, and a seedling among too many others hardly grows. 0 with nobody about, 1 where there are as many trees, shrubs or melons near as the ground can water
  crowd(k, i, more = 1) {
    const l = EACH.layer[k],
      x = i % W,
      y = (i / W) | 0,
      count = ([r, most], same) => {
        let n = 0;
        if (r)
          nearby(x, y, r, (j) => {
            if (j !== i) for (const q of ROOMS[l]) if (this.size[q][j] > 0.15 && (!same || this.sp[q][j] === k + 1)) n++;
          });
        return n && n / (most * more);
      },
      { apart } = SPECIES[k].seed;
    return Math.min(1, apart ? count(apart, true) : count(APART[l])); // some only mind their own kind
  }
  // How hard it is for a wild seed to get into clay, 0..1. Wet clay is soft, and a seed you plant yourself always gets in.
  seal(i) {
    return 0.985 * clamp((this.clay[i] - 21) / 22) * clamp((64 - this.water[i]) / 12);
  }
  // Seeds asleep in the soil. An eighth of the land is looked at each week.
  sprout() {
    if (this.winter > 0.3) return; // nothing comes up through snow
    for (let l = 0; l < 3; l++) {
      const dorm = this.dorm[l],
        left = this.left[l];
      for (let i = this.week % 8; i < N; i += 8) {
        if (!dorm[i]) continue;
        const k = dorm[i] - 1,
          key = (PLACES.length + l) * N + i;
        if (
          this.placeIn(k, i, true) >= 0 &&
          this.fit(k, i) > 0.5 &&
          this.rand() < Math.min(1, SPECIES[k].seed.luck * 8) * (1 - this.hush(k, i)) * (1 - this.seal(i))
        ) {
          this.place(k, i);
          if (this.sown.delete(key)) this.sown.add(this.put * N + i);
          dorm[i] = left[i] = 0;
        } else if (!--left[i]) {
          dorm[i] = 0;
          if (this.sown.delete(key)) this.drop(k, ...this.lies(l, i));
        }
      }
    }
  }
  // What is ready on a plant: 1 for seeds, 2 for food, 3 for both
  bears(l, i) {
    const k = this.sp[l][i] - 1;
    return k < 0 ? 0 : (this.set[l][i] >= 1) + 2 * (EATEN[k] && this.ripe[l][i] >= 1);
  }
  // The same, but only what you still have room for
  offers(l, i) {
    const k = this.sp[l][i] - 1,
      b = this.bears(l, i);
    return (b & 1 && this.seeds[k] < this.most(k) ? 1 : 0) + (b & 2 && this.hasRoom(k) ? 2 : 0);
  }
  // Takes what is ready: seeds for the vault and food for the pantry. What you take, the plant can't spread. Returns how many seeds.
  gather(l, i) {
    const k = this.sp[l][i] - 1,
      b = this.offers(l, i);
    let n = 0;
    if (b & 1) {
      n = Math.min(this.most(k) - this.seeds[k], SPECIES[k].seed.crop + ((this.dice() * 3) | 0) - 1);
      this.seeds[k] += n;
      this.set[l][i] = 0;
    }
    if (b & 2) {
      const [f, m] = foodOf(SPECIES[k]);
      this.food[f] = Math.min(this.larder, this.food[f] + m);
      this.ripe[l][i] = 0;
    }
    return n;
  }
  /* The workshop. Inspiration is never stored: it is what every dish you have made was worth, less what you have spent */
  has(id) {
    return id in this.tech;
  }
  get spare() {
    const spent = Object.values(this.tech).reduce((a, n) => a + n, 0);
    return Math.max(0, DISHES.reduce((a, d) => a + (d.id in this.made ? worth(d) : 0), 0) - spent);
  }
  invent(id) {
    const t = techOf(id);
    if (this.has(id) || this.spare < this.price(t) || t.after?.some((a) => !this.has(a))) return false;
    this.tech[id] = this.price(t);
    return true;
  }
  /* Two things nobody can get stuck without. The seed finder costs nothing once you have run out of a kind before you had any ideas.
     The engine never costs more than you have and can still earn from what grows here, whatever you spent before. */
  price(t) {
    const { spare } = this;
    if (t.id === 'finder') return spare < t.cost && this.kinds.some((k) => this.awake[k] && !this.seeds[k]) ? 0 : t.cost;
    if (t.id !== 'engine') return t.cost;
    const ahead = DISHES.reduce((a, d, n) => a + (d.secret || d.id in this.made || !this.local(n) ? 0 : worth(d)), 0);
    return Math.min(t.cost, spare + ahead);
  }
  // Whether everything dish number n needs can grow in this place
  local(n) {
    return PARTS[n].every((k) => Object.keys(FOODS[k].from).some((id) => this.kinds.includes(kindOf(id))));
  }
  // Room for seeds of one kind, for each food, and for earth
  most(k) {
    return SPECIES[k].seed.most * (this.has('pouches') ? 2 : 1);
  }
  // What the suit can do: how far ripe things come from, how fast you go, and how hard you push off
  get suit() {
    const level = (id) => this.has(id) + this.has(id + '2');
    return { pull: [0, 3, 6][level('magnet')], pace: [1, 1.2, 1.4][level('boots')], leap: [4.4, 6.3, 8.4][level('spring')] };
  }
  get larder() {
    return PANTRY * (this.has('larder') ? 2 : 1);
  }
  get hold() {
    return HOLD[+this.has('hopper')];
  }
  // Does this plant give a food the pantry has room for?
  hasRoom(k) {
    const f = foodOf(SPECIES[k]);
    return !!f && this.food[f[0]] < this.larder;
  }
  // The vault and the pantry come along when you fly to another place
  board(from) {
    this.seeds = from.seeds.slice();
    this.food = from.food.slice();
    this.made = { ...from.made };
    this.tech = { ...from.tech };
    this.known = { ...from.known };
    this.hunch = JSON.parse(JSON.stringify(from.hunch));
    this.sips = { ...from.sips };
    this.tried = new Set(from.tried);
    this.recall();
  }
  // Recipes that came with the goals already met here
  recall() {
    for (const g of this.bio.goals.slice(0, this.goal)) if (g.gift) this.learn(g.gift);
  }
  learn(id) {
    this.known[id] = 1;
    delete this.hunch[id];
  }
  // Some goals bring a recipe back. If you had found it yourself, you get another that this place can grow
  reward({ gift }) {
    if (!gift) return;
    const id = !this.known[gift] ? gift : DISHES.find((d, n) => !d.secret && !this.known[d.id] && this.local(n))?.id;
    if (!id) return;
    this.learn(id);
    this.gifts.push(id);
  }
  /* Puts one of each of these foods (places in FOODS) in the printer. can(k): whether you have been where that food grows.
     Returns { dish, fresh } if they make a dish, and otherwise { say, near }: what the printer thinks of it, and the dish that is about */
  mix(ks, can = () => true) {
    const n = dishOf(ks);
    if (n >= 0) {
      const dish = DISHES[n],
        fresh = !this.known[dish.id];
      this.learn(dish.id);
      return { dish, fresh };
    }
    const lost = REAL.filter((d) => !this.known[d.id]),
      near = nearest(ks, (m) => lost.includes(DISHES[m]) && PARTS[m].every((k) => ks.includes(k) || can(k))),
      id = near && DISHES[near[0]].id,
      knew = this.hunch[id] || [],
      { say, sure } = verdict(near, knew, lost.length <= 12 || this.has('flavour'), this.has('flavour'), this.sips[id] || 0);
    if (id) this.sips[id] = (this.sips[id] || 0) + 1;
    if (sure.length) this.hunch[id] = [...new Set([...knew, ...sure])].filter((k) => k >= 0 || !sure.includes(~k));
    this.tried.add(maskOf(ks));
    for (const k of ks) this.food[k]--;
    // Half of a silly one, with nothing else in there, gives itself away
    const odd = DISHES.find(
      (d, m) => d.secret && !this.known[d.id] && ks.length * 2 >= PARTS[m].length && ks.every((k) => PARTS[m].includes(k)),
    );
    return { say: odd ? `${say} ${odd.tell}` : say, near: sure.length ? id : null };
  }
  canMake(d) {
    return FOODS.every((f, n) => this.food[n] >= (d.need[f.id] || 0));
  }
  make(d) {
    if (!this.known[d.id] || !this.canMake(d)) return false;
    FOODS.forEach((f, n) => (this.food[n] -= d.need[f.id] || 0));
    this.made[d.id] ??= this.week;
    return true;
  }
  // The size a plant is heading for, from how it has been doing
  cap(l, i) {
    return 0.22 + 0.78 * smooth(0.25, 0.85, this.vigour[l][i]);
  }
  // How hard cold and wind together bite at a tile, 0-1
  exposed(i) {
    const cold = smooth(9, -1, this.temp[i]);
    return 1 - (1 - smooth(1, 8, this.wind[i]) * (0.4 + 0.6 * cold)) * (1 - 0.35 * cold); // cold alone does a little
  }
  // The share of its usual height a plant has, from the wind it grew up in
  stoop(l, i) {
    return 1 - this.low[l][i] * EACH.stoop[this.sp[l][i] - 1];
  }
  // Light reaching a tree past its taller neighbours, 0..1. Trees of its own height don't count: the first one up wins.
  sun(i) {
    const sp = this.sp[2],
      size = this.size[2],
      x = i % W,
      y = (i / W) | 0,
      h = EACH.tall[sp[i] - 1] * size[i] * this.stoop(2, i);
    let sun = 1;
    for (let b = Math.max(0, y - 2); b <= Math.min(H - 1, y + 2); b++)
      for (let a = Math.max(0, x - 2); a <= Math.min(W - 1, x + 2); a++) {
        const j = b * W + a;
        if (!sp[j] || j === i) continue;
        const o = sp[j] - 1,
          t = EACH.tall[o] * size[j] * this.stoop(2, j),
          d = Math.max(Math.abs(a - x), Math.abs(b - y)),
          wide = EACH.wide[o];
        if (t > h && d <= wide) sun *= 1 - EACH.shade[o] * leaf(size[j]) * CROWN[wide][d] * smooth(0, 0.5, (t - h) / t);
      }
    return EACH.wide[sp[i] - 1] > 1 ? Math.sqrt(sun) : sun; // young giants make do with less, and push through in the end
  }
  // For the label on a plant: how far along it is, and what holds it back
  stature(l, i) {
    const k = this.sp[l][i] - 1,
      z = this.size[l][i],
      cap = this.cap(l, i),
      small = cap < 0.72 && PLACES[l] > 0;
    const bent = this.stoop(l, i) < 0.8;
    return {
      word:
        z < 0.15
          ? 'Seedling'
          : z < 0.4
            ? 'Young'
            : z < cap * 0.88
              ? 'Still growing'
              : small
                ? 'Stunted'
                : bent
                  ? 'Full grown, low and wind-bent'
                  : 'Full grown',
      bears: this.bears(l, i),
      thrives: this.thrives(l, i),
      seeds: Math.ceil((1 - this.set[l][i]) * EACH.every[k]), // weeks until there are any, if all stays well
      food: EATEN[k] ? Math.ceil(((1 - this.ripe[l][i]) * EACH.every[k]) / 2) : 0,
      held:
        z < 0.15 && this.hush(k, i) > 0.3
          ? 'Held back by the plants around it'
          : !small
            ? bent
              ? 'Kept low by the cold wind. In shelter it would grow taller'
              : ''
            : l === 2 && this.sun(i) < Math.min(0.75, this.fit(k, i, false))
              ? 'Held back by shade'
              : 'Held back by poor conditions',
    };
  }
  // A dead plant drops everything it was made of
  shed(l, i) {
    const k = this.sp[l][i];
    if (k) this.dead[i] = Math.min(60, this.dead[i] + EACH.litter[k - 1] * this.size[l][i] * 0.09);
  }
  kill(l, i) {
    this.deaths += this.sp[l][i] > 0;
    if (this.sown.delete(l * N + i)) this.drop(this.sp[l][i] - 1, this.px(l, i), this.py(l, i));
    if (l === 2) this.fell(i);
    this.sp[l][i] = 0;
    this.size[l][i] = this.hp[l][i] = this.age[l][i] = this.ripe[l][i] = this.set[l][i] = this.soak[l][i] = 0;
  }
  // Which place in the tile a plant could take, or -1. Free ones first. In a full tile, later-stage plants may take over from earlier ones:
  // that is succession. Wild seedlings don't come up beside their own kind in the same tile, so mixtures form by themselves.
  placeIn(k, i, wild) {
    if (this.wall[i] || this.hot[i] || this.cliff[i] > 0.5) return -1;
    const list = placesFor(k);
    let to = -1,
      free = -1;
    // One climber to a tree. It takes root at the foot of it, whatever grows there
    if (CLIMBS[k])
      return !this.held(k, i) || list.some((l) => this.sp[l][i] === k + 1) ? -1 : (list.find((l) => !this.sp[l][i]) ?? list[1]);
    for (const l of list) {
      const o = this.sp[l][i];
      if (!o) {
        if (free < 0) free = l;
      } else if (o - 1 === k) {
        if (wild) return -1;
      } else if (to < 0 && SPECIES[o - 1].stage < SPECIES[k].stage) to = l;
    }
    return free >= 0 ? free : to;
  }
  room(k, i) {
    return this.placeIn(k, i) >= 0;
  }
  // l: the place to take, when it is already known
  place(k, i, x, y, l = this.placeIn(k, i)) {
    if (l < 0) l = placesFor(k)[0];
    this.put = l;
    if (l === 2) this.fell(i);
    this.deaths += this.sp[l][i] > 0; // crowded out
    if (this.sown.delete(l * N + i) && this.sp[l][i]) this.drop(this.sp[l][i] - 1, this.px(l, i), this.py(l, i));
    this.births++;
    this.sp[l][i] = k + 1;
    this.size[l][i] = 0.05;
    this.hp[l][i] = 0.5;
    this.age[l][i] = 0;
    this.low[l][i] = this.vigour[l][i] = this.ripe[l][i] = this.set[l][i] = this.soak[l][i] = 0;
    if (CLIMBS[k]) this.cling(l, i);
    else if (x === undefined) this.nestle(l, i);
    else this.stand(l, i, x, y);
  }
  // A climber stands where its tree stands
  cling(l, i) {
    this.sx[l][i] = this.sx[2][i];
    this.sy[l][i] = this.sy[2][i];
  }
  // When a tree goes, so does everything that hung on it
  fell(i) {
    this.vine[i] = 0;
    for (const l of GROUND) if (CLIMBS[this.sp[l][i] - 1]) this.kill(l, i);
  }
  // x, y: the exact point, in tiles. Without them the plant finds its own place.
  plant(k, i, x, y) {
    if (!this.awake[k] || !this.seeds[k] || !this.room(k, i)) return false;
    // Hard seeds sown where nothing could live yet wait in the soil instead of dying
    if (this.waits(k, i)) {
      if (!this.bury(k, i, true)) return false;
      this.put = -1; // in the soil, not standing
    } else {
      this.place(k, i, x, y);
      this.sown.add(this.put * N + i);
      if (this.has('rooting')) {
        this.size[this.put][i] = 0.16; // past being a seedling
        this.hp[this.put][i] = 0.85;
      }
    }
    this.seeds[k]--;
    return true;
  }
  waits(k, i) {
    return SPECIES[k].seed.keep > 0 && this.fit(k, i) <= 0.3;
  }
  px(l, i) {
    return (i % W) + 0.5 + this.sx[l][i] / 256;
  }
  py(l, i) {
    return ((i / W) | 0) + 0.5 + this.sy[l][i] / 256;
  }
  stand(l, i, x, y) {
    this.sx[l][i] = clamp(Math.round((x - (i % W) - 0.5) * 256), -124, 124);
    this.sy[l][i] = clamp(Math.round((y - ((i / W) | 0) - 0.5) * 256), -124, 124);
  }
  // Of a few random places in the tile, take the one furthest from its neighbours, so wild growth is uneven but never piled up
  nestle(l, i) {
    const x0 = i % W,
      y0 = (i / W) | 0,
      d = this.dice;
    let best = -1,
      X,
      Y;
    for (let n = 0; n < 5; n++) {
      const x = x0 + 0.02 + d() * 0.96,
        y = y0 + 0.02 + d() * 0.96;
      let m = 1.3 + d() * 0.3;
      nearby(x0, y0, 1, (j, a, b) => {
        if (this.wall[j]) m = Math.min(m, Math.hypot(a + 0.5 - x, b + 0.5 - y) - 0.2);
        for (let o = 0; o < PLACES.length; o++)
          if (PLACES[o] === PLACES[l] && (o === UNDER) === (l === UNDER) && (j !== i || o !== l) && this.sp[o][j])
            m = Math.min(m, Math.hypot(this.px(o, j) - x, this.py(o, j) - y));
      });
      if (m > best) [best, X, Y] = [m, x, y];
    }
    this.stand(l, i, X, Y);
  }
  // Everything on a tile, or only the plant in one place
  clear(i, only = -1) {
    let any = false;
    for (let l = 0; l < PLACES.length; l++)
      if (this.sp[l][i] && (only < 0 || l === only)) {
        if (this.age[l][i] < 8 && this.sown.delete(l * N + i))
          this.seeds[this.sp[l][i] - 1]++; // you have only just sown it: take the seed back
        else {
          this.gather(l, i); // whatever is ready comes along, whoever planted it
          this.shed(l, i);
        }
        this.kill(l, i);
        any = true;
      }
    return any;
  }

  measure() {
    const s = {
      cloud: 0,
      rained: 0,
      cover: [0, 0, 0, 0],
      trees: 0,
      calm: 0,
      rich: 0,
      humid: 0,
      catch: 0,
      any: 0,
      kinds: 0,
      walls: 0,
      river: 0,
      steady: 0,
      broken: 0,
      held: 0,
      roofed: 0,
      moor: 0, // heather and blueberry
      baked: 0,
      thawed: 0,
      tarn: 0,
      fed: 0,
      cool: 0,
      dewy: 0,
      hung: 0, // trees with vines on them
      loam: 0,
      grass: 0,
      brined: 0, // plants on ground saltier than the sea
      built: 0, // ground that the tide has raised around roots
      swamp: 0, // the share of the shore between low and high water that is under mangroves
      made: this.made,
    };
    // Cliffs don't count as land, but they can go green
    const lull = this.bio.lull || 5.5,
      N1 = (this.open ||= this.cliff.reduce((n, c) => n + (c <= 0.5), 0)),
      rough = (this.rough ??= this.cliff.reduce((n, c) => n + (c > 0.3), 0));
    if (!rough) s.walls = 1; // old flat planets have none
    const grown = SPECIES.map(() => 0);
    let tidal = 0;
    const lake = (this.lake ??= this.tarn.reduce((n, v) => n + (v > 0), 0));
    for (let i = 0; i < N; i++) {
      const seen = [0, 0, 0, 0];
      const damp = (this.hum[i] - this.bio.hum) / (RAIN.hum - 12),
        cool = (38 - this.temp[i]) / (38 - RAIN.temp);
      this.brew[i] = this.bio.arid ? 0 : clamp(Math.min(damp, cool)) * 100;
      if (this.cliff[i] > 0.3 && this.moss[i] > 35) s.walls += 1 / rough;
      if (this.tarn[i] && this.snow[i] < BARE) s.tarn += 1 / lake;
      if (this.cliff[i] > 0.5) continue;
      if (this.white?.[i] && this.snow[i] < BARE) s.thawed += 1 / N1;
      if (damp >= 1 && cool >= 1) s.cloud += 100 / N1;
      for (let l = 0; l < PLACES.length; l++) {
        const k = this.sp[l][i];
        if (!k || this.size[l][i] < 0.3) continue;
        const p = SPECIES[k - 1];
        seen[p.stage] = 1;
        grown[k - 1]++;
        if (l === 2) s.trees++;
      }
      if (MOOR.has(this.sp[1][i]) || MOOR.has(this.sp[5][i])) s.moor += 1 / N1;
      for (let t = 0; t < 4; t++) s.cover[t] += seen[t] / N1;
      if (this.elev[i] - this.elev0[i] < -0.7 && this.water[i] > 18) s.catch++;
      s.any += Math.max(...seen) / N1;
      if (this.wind[i] < lull && this.bio.wind * (1 + this.vary[i] * PATCHY) * this.lee0[i] >= lull) s.calm += 1 / N1; // only shelter you made, not what the cliffs gave you
      if (this.soil[i] > 14) s.rich += 1 / N1;
      if (this.vine[i] > 40 && this.sp[2][i]) s.hung++;
      if (this.nitro[i] > 8) s.fed += 1 / N1;
      if (this.temp[i] < this.bio.temp - 3) s.cool += 1 / N1;
      if (this.water[i] > 12 && this.pool[i] < POOL) s.dewy += 1 / N1;
      if (GRASS.has(this.sp[0][i]) || GRASS.has(this.sp[4][i])) s.grass += 1 / N1;
      if (this.hum[i] > 25) s.humid += 1 / N1;
      if (this.salt[i] > 104 && seen.some(Boolean)) s.brined++;
      if (this.mud[i] > 0.1) s.built += 1 / N1;
      if (MANGROVES.has(this.sp[2][i]) && this.size[2][i] > 0.3) s.swamp++;
      if (this.bio.sea && this.flood[i] > 1 && this.flood[i] < 55) tidal++;
      if (this.clay[i] > 35 && this.clay0[i] < 30 && this.pool[i] < POOL) s.baked += 1 / N1;
      if (this.plain[i] > 0.5 && this.clay[i] < 35 && this.pool[i] < POOL && seen.some(Boolean)) s.loam++;
      if (this.rock[i] < 65) s.broken += 1 / N1;
      if (this.grip[i] > 60) s.held += 1 / N1;
      if (this.shadeTree[i] > 40) s.roofed += 1 / N1;
    }
    s.grown = Object.fromEntries(SPECIES.map((p, k) => [p.id, grown[k]]));
    s.loam /= this.lowland ??= Math.max(
      1,
      this.plain.reduce((n, v, i) => n + (v > 0.5 && this.cliff[i] <= 0.5 && this.gravel[i] <= 0.5), 0),
    );
    s.swamp /= Math.max(1, tidal);
    s.kinds = grown.filter(Boolean).length;
    for (let i = 0; i < N; i++) this.asleep[i] = Math.max(this.left[0][i], this.left[1][i], this.left[2][i]) * WAIT;
    // The river: how much of its bed is under water, and for how long that has lasted
    if (this.course.length) for (const i of this.course) s.river += (this.pool[i] > POOL) / this.course.length;
    this.steady = s.river > 0.6 ? this.steady + (this.week - (this.checked ?? this.week)) : 0;
    this.checked = this.week;
    s.steady = this.course.length ? this.steady : MONTH; // old flat planets have no river
    if (!this.rained && !this.bio.arid && s.cloud >= RAIN.share) this.rained = this.week || 1;
    s.rained = this.rained;
    this.stats = s;
    // Goals count the best you have ever done, so nothing is lost if woodland later grows over your saguaros
    const { goals } = this.bio;
    for (const g of goals) this.best[g.id] = Math.max(this.best[g.id] || 0, g.test(s)[0]);
    while (this.goal < goals.length && this.progress()[0] >= this.progress()[1]) {
      this.records.note(this.week, goals[this.goal].text);
      this.reward(goals[this.goal++]);
    }
    this.records.take(this);
  }
  // [best so far, target] for the goal in hand
  progress() {
    const g = this.bio.goals[this.goal];
    return [this.best[g.id], g.test(this.stats)[1]];
  }

  // What is saved, one byte for each value, and by how much it is multiplied to make good use of the byte
  static F = [
    ['temp', 4],
    ['hum', 2],
    ['wind', 20],
    ['water', 2.5],
    ['wet', 2.5],
    ['soil', 2.5],
    ['nitro', 2.5],
    ['stone', 255],
    ['dead', 4],
    ['lichen', 2.5],
    ['moss', 2.5],
    ['clay', 2.5],
    ['seep', 2.5],
    ['silty', 2.5],
    ['vine', 2.5],
    ['snow', 2.5],
    ['salt', 1.8],
    ['mud', 100],
    ['rime', 2.5],
    ['mulch', 250],
  ];
  save() {
    this.sync();
    // Height is stored per tile, plus the detail of tiles that have any (tile number, then its 16 cells, in millimetres)
    const full = this.fine,
      base = (this.fine = new Float32Array(FN)),
      detail = [];
    this.lay(this.elev);
    this.fine = full;
    for (let c = 0; c < FN; c++) base[c] = full[c] - base[c];
    for (let i = 0; i < N; i++) {
      const at = cells(i);
      if (at.some((c) => Math.abs(base[c]) > 0.006)) detail.push(i / 1000 - 32, ...at.map((c) => base[c]));
    }
    const paths = [];
    for (let c = 0; c < FN && paths.length < 6000; c++) if (this.tread[c] > 24) paths.push(c * 16 + (this.tread[c] >> 4));
    return {
      v: 4,
      bio: this.bio.id,
      rv: +!!this.bio.mud, // riverlands where the river decides
      t: this.flat ? 0 : 1,
      u: this.buried.map((b) => b[3]).join(''),
      k: paths,
      s: PLACES.map((_, l) => [this.sx[l], this.sy[l]].map((a) => bytes(new Uint8Array(a.buffer)))),
      b: bytes(this.wall),
      e: pairs(this.elev),
      d: pairs(detail),
      h: this.hopper,
      w: pack(this.pool, 1), // for older versions of the game, which hold no more than 255
      wd: pairs(this.pool.map((v) => v / 100)),
      seed: this.seed,
      week: this.week,
      goal: this.bio.goals[this.goal]?.id ?? 'done',
      best: this.best,
      r: [this.rained, this.showers, this.table, this.surge, this.steady, +this.pack.toFixed(3)],
      a: SPECIES.filter((s, k) => this.awake[k]).map((s) => s.id),
      n: SPECIES.map((s) => s.id), // what the plant numbers mean
      green: this.green,
      rec: this.records.save(),
      bl: [this.births, this.deaths],
      wx: [this.spell, Math.round(this.calm), this.lastSpell, 1, this.coming], // the 1: calm is in seconds
      sd: this.seeds,
      fd: Object.fromEntries(FOODS.map((f, n) => [f.id, this.food[n]])),
      ds: this.made,
      tk: this.tech,
      cs: this.called,
      kn: [Object.keys(this.known), this.hunch, [...this.tried], this.sips],
      cal: 1, // soil that settles, and long years
      rp: this.ripe.map((a) => pack(a, 120)),
      st: this.set.map((a) => pack(a, 120)),
      sk: this.soak.map((a) => pack(a, 200)),
      lw: this.bio.cold ? this.low.map((a) => pack(a, 250)) : undefined,
      so: [...this.sown],
      sq: this.spent.map((a) => a.map((p) => p.map((v) => +v.toFixed(3)))),
      dm: [0, 1, 2].map((l) => [bytes(this.dorm[l]), bytes(this.left[l])]),
      f: World.F.map(([k, m]) => pack(k === 'temp' && this.bio.cold ? this.temp.map((v) => v + FROST) : this[k], m)),
      p: PLACES.map((_, l) => [bytes(this.sp[l]), pack(this.size[l], 255), pack(this.hp[l], 255), pack(this.age[l], 1 / 32)]),
    };
  }
  // The same land before anything grew on it, with all that the traveller carries
  static anew(was) {
    const w = new World(was.seed, false, was.bio.id),
      start = w.seeds;
    w.board(was);
    w.seeds = w.seeds.map((n, k) => Math.max(n, start[k]));
    return w;
  }
  static load(d) {
    if (!d || !(d.v >= 1 && d.v <= 4)) return null;
    const w = new World(d.seed, !d.t, BIOMES[d.bio] ? d.bio : 'desert'),
      { goals } = w.bio;
    World.F.forEach(([k, m], n) => d.f[n] && unpack(d.f[n], w[k], m));
    if (w.bio.cold) w.temp.forEach((v, i) => (w.temp[i] = v - FROST));
    for (let i = 0; i < N; i++) w.rock[i] = w.stone[i] * (100 - w.soil[i]);
    if (d.u)
      [...d.u].forEach((v, n) => {
        if (w.buried[n]) w.buried[n][3] = +v;
      });
    if (d.k) for (const v of d.k) w.tread[v >> 4] = (v & 15) * 16 + 8;
    const names = (d.n || OLD_KINDS).map((id) => kindOf(id) + 1),
      rename = (a) => a.forEach((k, i) => k && (a[i] = names[k - 1]));
    d.p.forEach((p, l) => {
      unpack(p[0], w.sp[l]);
      rename(w.sp[l]);
      unpack(p[1], w.size[l], 255);
      unpack(p[2], w.hp[l], 255);
      unpack(p[3], w.age[l], 1 / 32);
    });
    Object.assign(w, { week: d.week, green: d.green, records: Records.load(d.rec, names) });
    [w.births, w.deaths] = d.bl || [0, 0];
    [w.spell, w.calm, w.lastSpell, , w.coming] = d.wx || [null];
    if (!d.wx?.[3]) w.calm = mixed(CALM, 0.5); // it used to be weeks
    w.fate = rng(d.seed + d.week * 3 + 1);
    if (d.sd) {
      d.sd.forEach((n, j) => (w.seeds[names[j] - 1] = n));
      // Before seeds had a clock of their own, one did for both
      d.rp.forEach((a, l) => unpack(a, w.ripe[l], d.st ? 120 : 180));
      if (d.st) d.st.forEach((a, l) => unpack(a, w.set[l], 120));
      else w.ripe.forEach((a, l) => w.set[l].set(a));
      d.dm.forEach(([a, c], l) => {
        unpack(a, w.dorm[l]);
        unpack(c, w.left[l]);
        rename(w.dorm[l]);
      });
    } else
      w.ripe.forEach((a, l) =>
        a.forEach((v, i) => w.sp[l][i] && w.mature(l, i) && (a[i] = w.set[l][i] = ((i * 7919 + l * 331) % 120) / 100)),
      ); // older planets: seeds at every stage
    if (d.sq) {
      d.so.forEach((n) => w.sown.add(n));
      d.sq.forEach((a, j) => (w.spent[names[j] - 1] = a));
    } else if (d.sd)
      // Nobody kept track of lost seeds before the seed finder, so the ship tops you up once, as it used to
      w.kinds.forEach((k) => (w.seeds[k] = Math.max(w.seeds[k], Math.min(4, SPECIES[k].seed.start))));
    // Plants that no longer belong here are gone: nothing would draw them. (Old riverlands begin again, see `anew`)
    if (!w.bio.mud)
      for (let l = 0; l < PLACES.length; l++)
        for (let i = 0; i < N; i++) {
          if (w.sp[l][i] && !w.kinds.includes(w.sp[l][i] - 1)) w.sp[l][i] = w.size[l][i] = 0;
          if (w.dorm[l]?.[i] && !w.kinds.includes(w.dorm[l][i] - 1)) w.dorm[l][i] = 0;
        }
    w.rand = rng(d.seed + d.week);
    if (d.v >= 3) {
      // Digging up crust used to spoil the hopper, and whatever was poured from it: such ground goes back to how it was
      const born = w.fine.slice(),
        spoilt = (v) => v < -8;
      unpair(d.e).forEach((v, i) => spoilt(v) || (w.elev[i] = v));
      w.fine.fill(0);
      w.lay(w.elev);
      unpack(d.w, w.pool);
      for (const k in w.hopper) w.hopper[k] = d.h[k] || 0;
      const t = unpair(d.d);
      for (let p = 0; p + 16 < t.length; p += 17)
        cells(Math.round((t[p] + 32) * 1000)).forEach((c, k) => (w.fine[c] += t[p + 1 + k]));
      born.forEach((v, c) => spoilt(w.fine[c]) && (w.fine[c] = v));
      w.average();
    } else if (d.v === 2) {
      unpack(d.e, w.elev, 42);
      for (let i = 0; i < N; i++) w.elev[i] -= MAX_H;
      w.fine.fill(0);
      w.lay(w.elev);
      w.average();
      unpack(d.w, w.pool);
    }
    if (d.wd) w.pool.set(unpair(d.wd).map((v) => Math.max(0, v * 100)));
    w.pool.forEach((v, i) => (w.flood[i] = w.bio.sea ? w.drowned(i) : v * CM));
    w.brims();
    d.sk?.forEach((a, l) => unpack(a, w.soak[l], 200));
    d.lw?.forEach((a, l) => unpack(a, w.low[l], 250));
    if (d.b) unpack(d.b, w.wall);
    // Planets saved before plants had their own places: everyone shuffles into one
    if (d.s)
      d.s.forEach((a, l) => {
        unpack(a[0], w.sx[l]);
        unpack(a[1], w.sy[l]);
      });
    else for (let l = 0; l < PLACES.length; l++) for (let i = 0; i < N; i++) if (w.sp[l][i]) w.nestle(l, i);
    // Planets from before crust had a place of its own: it moves under whatever comes next
    if (d.p.length < PLACES.length)
      for (let i = 0; i < N; i++)
        if (w.sp[0][i] === 1)
          for (const a of [w.sp, w.size, w.hp, w.age, w.ripe, w.set, w.sx, w.sy]) {
            a[UNDER][i] = a[0][i];
            a[0][i] = 0;
          }
    // Goals are saved by name. Before version 4 they were numbered, in another order, and it had rained from the first week.
    if (d.v >= 4) {
      [w.rained, w.showers] = d.r;
      w.table = d.r[2] ?? Math.min(1, w.showers * 0.04); // planets from before the river have had their rain already
      w.surge = d.r[3] ?? 0;
      w.pack = d.r[5] ?? w.winter;
      w.steady = d.r[4] ?? 0;
      Object.assign(w.best, d.best);
    } else w.rained = w.showers = 1;
    const at = d.v >= 4 ? goals.findIndex((g) => g.id === d.goal) : -1,
      n = d.goal + (d.v === 1 && d.goal > 1), // version 1 had no terrain, and no digging goal
      met = new Set(OLD_GOALS.slice(0, n));
    if (d.v < 4) w.goal = GOALS.findIndex((g) => g.id !== 'rain' && !met.has(g.id));
    else w.goal = at;
    if (w.goal < 0) w.goal = goals.length;
    // Vanilla used to grow on the ground. Where there is no tree for it, the seeds come back
    for (const l of GROUND)
      for (let i = 0; i < N; i++) {
        const k = w.sp[l][i] - 1;
        if (!CLIMBS[k]) continue;
        if (w.held(k, i)) w.cling(l, i);
        else {
          w.sp[l][i] = w.size[l][i] = 0;
          w.sown.delete(l * N + i);
          w.seeds[k] = Math.max(w.seeds[k], Math.min(w.most(k), w.seeds[k] + 1));
        }
      }
    for (const l of PLACES.keys()) for (let i = 0; i < N; i++) if (w.hot[i]) w.sp[l][i] = w.size[l][i] = 0; // vents that have opened since
    w.shape();
    if (!d.cal) w.mend();
    w.climate();
    w.measure();
    // Older saves don't say which seeds were awake: whatever grows there is, and whatever could
    const up = new Set((d.a || []).map((id) => HEIRS[id] || id));
    for (let l = 0; l < PLACES.length; l++) for (const k of w.sp[l]) if (k) up.add(SPECIES[k - 1].id);
    SPECIES.forEach((s, k) => up.has(s.id) && (w.awake[k] = 1));
    if (!d.a) w.rouse(w.kinds.length);
    w.woke.length = 0;
    for (const [id, n] of Object.entries(d.tk || KEPT)) if (techOf(id)) w.tech[id] = n;
    // Whoever could fly before the engine had to be mended still can
    if (w.rained > 0 || !['savanna', 'desert'].includes(w.bio.id)) w.tech.engine ??= 0;
    w.called = d.cs ?? -SALTS;
    for (const [id, n] of Object.entries(d.fd || {})) {
      const f = FOODS.findIndex((f) => f.id === (SWAPS[id] || id));
      if (f >= 0) w.food[f] = clamp(w.food[f] + (n | 0), 0, w.larder);
    }
    for (const [id, week] of Object.entries(d.ds || {})) {
      const now = SWAPS[id] || id;
      if (week >= 0 && DISHES.some((d) => d.id === now)) w.made[now] = w.known[now] = week;
    }
    // What you have worked out in the galley. Planets from before that keep what they had made, and what their goals would have brought
    const real = (id) => DISHES.some((d) => d.id === id),
      [known, hunch, tried, sips = {}] = d.kn || [[], {}, []];
    for (const id in sips) if (real(id)) w.sips[id] = sips[id];
    known.filter(real).forEach((id) => (w.known[id] = 1));
    for (const id in hunch) if (real(id) && !w.known[id]) w.hunch[id] = hunch[id].filter((k) => FOODS[k < 0 ? ~k : k]);
    w.tried = new Set(tried.filter((m) => !PARTS.some((ks) => maskOf(ks) === m))); // what made nothing then may be a dish now
    w.recall();
    return w;
  }
}
// The parts of a week, in order
const WEEK = ['begin', 'flow', 'erode', 'climate', 'grow', 'growOn', 'tally'];
if (typeof module !== 'undefined')
  module.exports = { World, CLIMBS, SALTS, texture, POOL, grade, FATAL, WEEK, ROOM, W, H, N, FINE, FW, FH, FN, CELL };

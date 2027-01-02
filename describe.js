/* Turns a species' numbers into plain words, so the descriptions always match the simulation. */
if (typeof module !== 'undefined') Object.assign(globalThis, require('./calendar.js'), require('./species.js'));

// First phrase whose threshold the value reaches. List thresholds from high to low.
const phrase = (v, steps) => (steps.find(([t]) => v >= t) || [])[1];
const listed = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);

// How it gets on in standing water
const wading = ({ wade: { deep, hold }, needs, lives }) =>
  needs.flood[1] > 0
    ? 'Lives under water, and dies where the tide leaves it dry.'
    : lives[0] === 'coast'
      ? `${deep ? `Can live where the sea stands ${Math.round(deep * 100)} cm deep on average over a tide, which is roughly ${deep > 0.4 ? 'two thirds of the time' : deep > 0.25 ? 'half the time' : deep > 0.15 ? 'a third of the time' : 'only at high water'}.` : 'Wants ground above the daily tide.'} Drowns lower down after about ${lasting(hold)}.`
      : deep
        ? `Can live in standing water up to ${Math.round(deep * 100)} cm deep. Drowns in anything deeper after about ${lasting(hold)}.`
        : `Drowns after about ${lasting(hold)} with its roots under water. Shorter floods do it no harm.`;
function suitedTo(s) {
  const n = s.needs,
    out = [];
  const taps = s.gives.lift > 0; // lives on water from far below
  out.push(
    phrase(taps ? 0 : n.water[1], [
      [75, 'standing water'],
      [30, 'wet ground'],
      [14, 'damp ground'],
      [7, 'dry ground with some moisture'],
      [0, taps ? 'deep water under its roots' : 'very dry ground'],
    ]),
  );
  out.push(
    n.soil
      ? phrase(n.soil[1], [
          [25, 'deep rich soil'],
          [12, 'established soil'],
          [0, 'a thin layer of soil'],
        ])
      : 'bare ground',
  );
  if (n.nitro && n.nitro[1] > 5)
    out.push(
      phrase(n.nitro[1], [
        [20, 'very fertile land'],
        [13, 'fertile land'],
        [0, 'a little nitrogen'],
      ]),
    );
  if (n.rock)
    out.push(
      n.rock[1] > 0
        ? 'some rock among the sand'
        : n.rock[2] < 47 && s.home === 'desert' && s.lives.length < 2
          ? 'loose sand'
          : 'ground that is not too rocky',
    );
  if (n.clay)
    out.push(
      n.clay[1] > 0
        ? 'soil with some clay in it'
        : phrase(n.clay[2], [
            [60, 'any soil, even heavy clay'],
            [42, 'light or heavy soil'],
            [26, 'soil without too much clay'],
            [0, 'light, free-draining soil'],
          ]),
    );
  if (n.salt)
    out.push(
      n.salt[1] > 0
        ? n.salt[2] > 120
          ? 'salt ground, even saltier than the sea'
          : n.salt[2] > 90
            ? 'sea water'
            : 'water between salt and fresh'
        : n.salt[2] > 60
          ? 'fresh or fairly salty ground'
          : 'fresh or brackish ground',
    );
  if (n.wind)
    out.push(
      // Against the wind where the plant comes from: what is open there would be a gale elsewhere
      phrase(n.wind[2] * (s.home === 'highland' ? 0.575 : 1), [
        [8.3, 'open wind'],
        [6.2, 'light shelter from the wind'],
        [4.8, 'good shelter from the wind'],
        [0, 'nearly still air'],
      ]),
    );
  if (n.hum)
    out.push(
      phrase(n.hum[1], [
        [28, 'humid air'],
        [0, 'air that has begun to moisten'],
      ]),
    );
  if (n.temp && n.temp[2] < 36)
    out.push(
      phrase(n.temp[2], [
        [34, 'cooler ground'],
        [0, 'cool ground'],
      ]),
    );
  if (n.shade)
    out.push(
      n.shade[1] > 0
        ? 'deep shade'
        : phrase(n.shade[2], [
            [70, 'sun or shade'],
            [50, 'sun or part shade'],
            [0, 'full sun'],
          ]),
    );
  if (s.young && s.young.shade) out.push('shade while it is a seedling');
  const t = listed(out);
  return (
    t[0].toUpperCase() +
    t.slice(1) +
    '.' +
    (taps ? ' The Groundwater layer shows where that is.' : s.roots >= 0.6 ? ' Its deep roots do best over groundwater.' : '')
  );
}

/* Everything a plant can do for the land. `max` scales the bars; `words` runs from strong to weak. */
const EFFECTS = [
  {
    id: 'block',
    name: 'Blocks wind',
    max: 0.85,
    words: [
      [0.5, 'Blocks a lot of wind, so the land east of it stays calmer and damper'],
      [0.25, 'Takes the edge off the wind'],
      [0.12, 'Slows the wind slightly'],
    ],
  },
  {
    id: 'shade',
    name: 'Gives shade',
    max: 0.88,
    words: [
      [0.5, 'Casts deep shade and cools the ground'],
      [0.25, 'Casts part shade and cools the ground a little'],
      [0.1, 'Casts a little shade'],
    ],
  },
  {
    id: 'litter',
    name: 'Builds soil',
    max: 52,
    words: [
      [30, 'Builds rich soil'],
      [16, 'Builds a good layer of soil'],
      [1, 'Builds a little soil'],
    ],
  },
  {
    id: 'fix',
    name: 'Adds nitrogen',
    max: 20,
    words: [
      [13, 'Adds a lot of nitrogen'],
      [5, 'Adds nitrogen'],
      [1, 'Adds a trace of nitrogen'],
    ],
  },
  {
    id: 'sweat',
    name: 'Moistens the air',
    max: 1,
    words: [
      [0.7, 'Draws up a lot of water and makes the air humid'],
      [0.3, 'Draws up water and moistens the air'],
      [0.1, 'Draws up a little water into the air'],
    ],
  },
  {
    id: 'warm',
    name: 'Warms the ground',
    max: 0.9,
    words: [
      [0.55, 'Traps the sun at its feet, and the snow draws back all round it'],
      [0.3, 'Keeps the ground under it warmer'],
      [0.12, 'Keeps a little warmth in'],
    ],
  },
  {
    id: 'lift',
    name: 'Lifts deep water',
    max: 1,
    words: [
      [0.8, 'Brings a lot of water up from far below at night, and shares it with everything under it'],
      [0.3, 'Brings water up from below at night, and shares some of it'],
    ],
  },
  {
    id: 'hold',
    name: 'Soaks in rain',
    max: 0.5,
    words: [
      [0.4, 'Helps far more rain soak in'],
      [0.2, 'Helps rain soak in'],
    ],
  },
  {
    id: 'loosen',
    name: 'Breaks up clay',
    max: 1,
    words: [
      [0.6, 'Strong roots break heavy clay into loam'],
      [0.35, 'Roots help break up clay'],
      [0.2, 'Loosens clay a little'],
    ],
  },
  {
    id: 'bind',
    name: 'Holds the ground',
    max: 0.85,
    words: [
      [0.7, 'Holds soil and banks firmly in place'],
      [0.4, 'Helps hold loose ground in place'],
      [0.25, 'Holds loose ground a little'],
    ],
  },
  {
    id: 'crack',
    name: 'Breaks up rock',
    max: 1,
    words: [
      [0.8, 'Pries solid rock apart and turns it into soil'],
      [0.3, 'Slowly breaks rock down into soil'],
      [0.15, 'Breaks up rock a little'],
    ],
  },
];
const effects = (s) =>
  EFFECTS.map((e) => ({
    ...e,
    text: phrase(s.gives[e.id], e.words),
    level: Math.max(0, Math.min(1, s.gives[e.id] / e.max)),
  })).filter((e) => e.text);

/* What to say when a condition is wrong: [short want, what is wrong, how to fix it, effect that helps]. */
const LACKS = {
  wind: {
    high: ['shelter', 'Too windy', 'Plant a windbreak to the west, or sow in a hollow.', 'block'],
    low: ['more wind', 'Too still', 'Choose a more open spot.'],
  },
  water: {
    low: [
      'water',
      'Too dry',
      'Wind dries the ground, so shelter it. Plant in a hollow, or grow plants that help water soak in.',
      'hold',
    ],
    high: ['drier ground', 'Too wet', 'Sow higher up the slope, or raise the ground.'],
  },
  flood: {
    low: ['deeper water', 'Too shallow', 'It dries out here at low tide. Go further out.'],
    high: [
      'shallower water',
      'Under water',
      'Its roots would drown. Sow on the bank, or pour earth in until the ground stands clear.',
    ],
  },
  soil: {
    low: [
      'soil',
      'Not enough organic matter',
      'Grow soil builders and let them die back, or dig rich soil elsewhere and pour it here.',
      'litter',
    ],
    high: ['poorer soil', 'Soil too rich', 'Choose barer ground.'],
  },
  rock: {
    low: ['rocky ground', 'Too little rock', 'Choose a rockier spot, or dig: there is more rock lower down.'],
    high: [
      'looser ground',
      'Too rocky',
      'Pour softer earth from elsewhere on top. On lava, plants that break up rock do it for you.',
      'crack',
    ],
  },
  clay: {
    low: ['some clay', 'Ground too sandy', 'Clay settles where water stands. You can also dig some up and pour it here.'],
    high: [
      'lighter soil',
      'Clay too heavy',
      'Grow plants that break up clay here first, or dig rubble from a cliff and pour it on.',
      'loosen',
    ],
  },
  nitro: {
    low: ['nitrogen', 'Not enough nitrogen', 'Grow plants that add nitrogen here first.', 'fix'],
    high: ['less nitrogen', 'Too much nitrogen', 'Choose barer ground.'],
  },
  shade: {
    low: ['shade', 'Not enough shade', 'Sow beside something taller.', 'shade'],
    high: ['sun', 'Too shaded', 'Choose an open spot, or remove what is above it.'],
  },
  hum: {
    low: [
      'humid air',
      'Air too dry',
      'Grow leafy plants to the west that moisten the air, and block the wind that carries it off.',
      'sweat',
    ],
    high: ['drier air', 'Air too humid', 'Choose a more open spot.'],
  },
  salt: {
    low: ['salt', 'Too fresh', 'Go towards the sea. Without salt, other plants would crowd it out.'],
    high: [
      'less salt',
      'Too salty',
      'Go further up the creek, or higher, where rain washes it out. Shade keeps the sun from drying salt onto the ground.',
      'shade',
    ],
  },
  temp: {
    high: ['cooler ground', 'Too hot', 'Add shade, or water: damp ground stays cooler.', 'shade'],
    low: [
      'warmer ground',
      'Too cold',
      'Shelter keeps the warmth in. Plant warm, low plants around it, or wait for the snow to draw back.',
      'warm',
    ],
  },
};
/* Compares a species with one tile, worst problem first. state: bad (it would die), poor (it would struggle), ok. */
// young: as a seedling, which can be choosier
function checkup(world, k, i, young = true) {
  const s = SPECIES[k],
    q = world.fit(k, i, young),
    list = Object.entries(young ? { ...s.needs, ...s.young } : s.needs)
      .map(([id, r]) => {
        const n = FACTORS.findIndex((f) => f.id === id),
          v = world.value(n, i, k),
          side = v < r[1] ? 'low' : v > r[2] ? 'high' : '';
        const fit = grade(v, r),
          state = !side || fit >= 0.97 ? 'ok' : fit > FATAL ? 'poor' : 'bad',
          L = state === 'ok' ? [] : LACKS[id][side];
        return {
          id,
          factor: FACTORS[n],
          v,
          r,
          fit,
          state,
          side,
          want: L[0],
          wrong: L[1],
          fix: L[2],
          helps: L[3],
          aim: side === 'low' ? r[1] : r[2],
        };
      })
      .sort((a, b) => a.fit - b.fit);
  const missing = list.filter((n) => n.state !== 'ok');
  return {
    q,
    list,
    missing,
    good: list.filter((n) => n.state === 'ok'),
    fatal: list.filter((n) => n.state === 'bad' && n.id !== 'flood').length, // how many things have to be fixed first. Deep water is no place to plant
    state: q <= FATAL ? 'bad' : missing.length ? 'poor' : 'ok',
    word:
      q <= FATAL
        ? 'Would die here'
        : !missing.length
          ? 'Ready to plant here'
          : q > 0.7
            ? 'Would grow well here'
            : 'Would struggle here',
  };
}
/* What a sleeping seed is waiting for. Each condition counts the tiles that already meet it; all must be met on ROOM tiles at once. */
function waiting(world, k) {
  const s = SPECIES[k],
    list = Object.entries({ ...s.needs, ...s.young }).map(([id, r]) => {
      const f = FACTORS.findIndex((x) => x.id === id);
      return { id, f, r, factor: FACTORS[f], tiles: 0, low: 0, high: 0 };
    });
  let tiles = 0;
  for (let i = 0; i < N; i++) {
    if (world.cliff[i] >= 0.3) continue;
    let all = true;
    for (const n of list) {
      const v = world.value(n.f, i, k),
        under = v < (n.r[0] + n.r[1]) / 2,
        over = v > (n.r[2] + n.r[3]) / 2;
      if (under) n.low++;
      if (over) n.high++;
      if (under || over) all = false;
      else n.tiles++;
    }
    tiles += all;
  }
  for (const n of list) {
    const side = n.low >= n.high ? 'low' : 'high',
      L = LACKS[n.id][side] || [];
    n.met = n.tiles >= ROOM;
    n.aim = side === 'low' ? (n.r[0] + n.r[1]) / 2 : (n.r[2] + n.r[3]) / 2;
    n.side = side;
    [n.want, , n.fix, n.helps] = L;
  }
  return { tiles, met: list.filter((n) => n.met), short: list.filter((n) => !n.met).sort((a, b) => a.tiles - b.tiles) };
}
const metres = (v) =>
  v < 0.95 ? `${Math.max(1, Math.round(v * 20) * 5 || Math.round(v * 100))} cm` : `${v < 9.5 ? +v.toFixed(1) : Math.round(v)} m`;
// How a plant multiplies, in a sentence or two
// still: there is no wind here to carry seeds east
function spreading(s, still) {
  const { way, far, keep, guard, bold } = s.seed,
    m = far * T_,
    out = [
      way === 'wind'
        ? far > 20
          ? `Sheds clouds of tiny seeds that ${still ? `drift down up to ${Math.round(m * 0.45)} m away` : `ride the wind east for up to ${m} m`}. Almost all are lost.`
          : still
            ? `Its light seeds drift down all around it, up to ${Math.round(m * 0.45)} m away.`
            : `Its light seeds blow up to ${m} m, mostly east.`
        : way === 'water'
          ? `The river carries its ${s.id === 'fanpalm' ? 'fruit' : 'pods'} up to ${m} m along the banks. Away from water they fall close by.`
          : way === 'creep'
            ? 'Creeps outwards by itself, a step at a time.'
            : way === 'tide'
              ? `The tide carries its seeds up to ${m} m, and leaves them on the mud.`
              : 'Drops its seeds close by.',
    ];
  if (keep) out.push(`They can sleep in the soil for ${lasting(keep)}, until conditions suit them.`);
  if (guard) out.push(`Holds back most other seedlings within ${guard[1] * T_} m.`);
  if (bold) out.push('Its seedlings also come up beside plants that hold others back.');
  const f = foodOf(s);
  if (f) out.push(`Gives food once it is grown: ${FOODS[f[0]].name.toLowerCase()}.`);
  return out.join(' ');
}
const T_ = 2; // metres to a tile
const GATHER = {
  name: 'Gather',
  note: 'A picture floats over every plant that has something for you: its seed, or its food. Tap or click one to gather it, however far off it is. Point at a plant to see how its seeds are coming along, and what it still lacks. Once your pouch of a kind is full, only its food shows.',
  does: [
    'A grown plant sets seed only while it has everything it needs, whoever planted it. If something is lacking it waits, and carries on once that is put right',
    'Food is easier: any grown plant gives it, and twice as often',
    'Ripe seeds hang for a few days, then the plant spreads them itself',
    'What you gather is not spread, so leave some if you want a patch to grow',
    'Removing a plant saves whatever is ready on it',
  ],
  care: 'If you run out, your lost seeds are still out there: asleep in the soil, or where a plant died. The seed finder from the workshop shows you where.',
};
const FIND = {
  name: 'Seed finder',
  note: 'Shows every seed of one kind that lies in the ground. Tap or click one to dig it up and put it back in the vault.',
  does: [
    'Choose the kind in the seed vault. The card there says how many lie in the ground',
    'Some are asleep, waiting for better conditions. Leave them and they may still come up by themselves',
    'Others were left where a plant died. Those never sprout, so they are yours to take',
    'The round map shows them as dots while you hold this',
  ],
  care: 'Digging with the shovel turns up any seeds under it too.',
};
if (typeof module !== 'undefined') module.exports = { wading, spreading, suitedTo, effects, checkup, waiting, EFFECTS };

/* The terraforming tools, described the same way as seeds. */
const TERRA = {
  dig: {
    name: 'Dig',
    note: 'Hold to dig exactly where the ring is, down to 3 m. The earth goes into your hopper.',
    does: [
      'Wind passes over a hollow, so its floor is calm',
      'Rain runs in from the land around it',
      'Its walls cast shade, and the damp floor stays cool',
      'Brings roots closer to groundwater. Where that is shallow, a deep hollow fills from below',
    ],
    care: 'Plants inside the ring come up with the first spadeful and go into your hopper as organic matter. Damp sand and rich soil hold a steep bank. Dry sand slides back in, soaked sand flows. Cliffs are slow going, and break into sandy rubble: just what heavy clay needs. Clay forms under standing water and slows a pond from draining. Digging the floor breaks it. Old things turn up now and then.',
  },
  raise: {
    name: 'Pour',
    note: 'Hold to pour earth out of your hopper, up to 3 m high. You can only pour what you have dug.',
    does: [
      'A ridge shelters the land east of it, further the taller it is',
      'Sheds rain onto the ground below',
      'Brings its own mix with it: pour rich soil on bare sand to give plants a start',
      'Mixes soil types: sandy rubble from a cliff lightens heavy clay for good, and clay helps sand hold water',
      'A layer of rock protects the sand under it from wind and water',
    ],
    care: 'Poured earth is loose and slides until it packs down over a few days. Pouring over plants buries them.',
  },
  level: {
    name: 'Level',
    note: 'Hold to bring the ground to the height where you first pressed.',
    does: [
      'Shaves off what is higher, into your hopper',
      'Fills what is lower, from your hopper',
      'Good for terraces, flat floors, and dams across the riverbed',
    ],
    care: 'It can only fill with earth you are carrying. Plants come up where the ground is cut down.',
  },
};
/* The mix of a tile as a bar and as words */
const mixBar = (w, i) => {
  const rock = w.rock[i],
    fine = Math.max(0, 100 - rock - w.soil[i]) / 100,
    parts = [
      ['rock', rock],
      ['sand', fine * (100 - w.clay[i] - w.silty[i])],
      ['silt', fine * w.silty[i]],
      ['clay', fine * w.clay[i]],
      ['organic', w.soil[i]],
    ];
  return `<span class="mix">${parts.map(([k, v]) => `<s class="${k}" style="width:${v}%"></s>`).join('')}</span><small class="parts">${parts.map(([k, v]) => `${Math.round(v)}% ${k}`).join(', ')}</small>`;
};
/* The soil triangle, with a dot where this tile falls. Corners are [clay, silt] in %. */
const TRIANGLE = [
  ['Sand', [0, 0, 0, 15, 10, 0]],
  ['', [0, 15, 0, 30, 15, 0, 10, 0]],
  ['Sandy loam', [0, 30, 0, 50, 7, 50, 7, 41, 20, 28, 20, 0, 15, 0]],
  ['Loam', [7, 41, 7, 50, 27, 50, 27, 28, 20, 28]],
  ['Silt loam', [0, 50, 0, 80, 12, 80, 12, 88, 27, 73, 27, 50]],
  ['Silt', [0, 80, 0, 100, 12, 88, 12, 80]],
  ['Sandy clay loam', [20, 0, 20, 28, 27, 28, 35, 20, 35, 0]],
  ['Clay loam', [27, 28, 27, 53, 40, 40, 40, 15]],
  ['Silty clay loam', [27, 53, 27, 73, 40, 60, 40, 40]],
  ['Sandy clay', [35, 0, 35, 20, 55, 0]],
  ['Silty clay', [40, 40, 40, 60, 60, 40]],
  ['Clay', [40, 15, 40, 40, 60, 40, 100, 0, 55, 0]],
];
const triangle = (w, i) => {
  const at = (c, s) => [(20 + (s + c / 2) * 2.6).toFixed(1), (238 - c * 2.25).toFixed(1)],
    pairs = (a) => a.flatMap((v, n) => (n % 2 ? [] : [at(v, a[n + 1])])),
    now = texture(w.clay[i], w.silty[i]),
    [x, y] = at(w.clay[i], w.silty[i]);
  return `<svg class="triangle" viewBox="0 0 300 262" role="img" aria-label="Soil triangle: this is ${now}">${TRIANGLE.map(
    ([name, a]) => {
      const p = pairs(a);
      return `<polygon points="${p.join(' ')}" class="${(name || 'Loamy sand').toLowerCase() === now ? 'on' : ''}"/>`;
    },
  ).join(
    '',
  )}<text x="20" y="256">Sand</text><text x="280" y="256" text-anchor="end">Silt</text><text x="162" y="18">Clay</text><circle cx="${x}" cy="${y}" r="6"/></svg><p class="type">${now[0].toUpperCase() + now.slice(1)}</p>`;
};

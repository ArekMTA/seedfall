/* The planet's diary in numbers: a reading every four weeks of every kind of plant and of the land itself.
   Drawn by graphs.js and kept in the save. No DOM in here. */
if (typeof module !== 'undefined')
  Object.assign(globalThis, require('./calendar.js'), require('./species.js'), require('./biomes.js'));

// Dry weight in kg of a plant at full size (for ground cover, one patch of it). Rough field figures, good for comparing.
const MASS = {
  crust: 0.4,
  wheat: 0.15,
  saltbush: 4,
  galleta: 2,
  lupine: 0.3,
  brittle: 1.5,
  agave: 12,
  ocotillo: 15,
  cattail: 4,
  paloverde: 120,
  mesquite: 250,
  saguaro: 400,
  deergrass: 3,
  willow: 90,
  cottonwood: 1800,
  fanpalm: 500,
  fig: 4000,
  kapok: 7000,
  fern: 0.5,
};
for (const s of SPECIES) s.mass ??= MASS[s.id];

/* What is read off the land. `sum` readings are running totals, shown as the change over the past month.
   `floor` false lets the scale start above zero, for things that never come near it. */
const READINGS = [
  { id: 'cover', name: 'Land with plants', unit: '%' },
  { id: 'kinds', name: 'Kinds of plant alive', unit: '' },
  { id: 'born', name: 'New plants in the past month', unit: '', sum: true },
  { id: 'lost', name: 'Plants lost in the past month', unit: '', sum: true },
  { id: 'asleep', name: 'Spots with seeds asleep', unit: '' },
  { id: 'hum', name: 'Air humidity', unit: '%' },
  { id: 'temp', name: 'Temperature', unit: ' °C', floor: false },
  { id: 'rain', name: 'Storms in the past month', unit: '', sum: true },
  { id: 'water', name: 'Soil moisture', unit: '%' },
  { id: 'pool', name: 'Land under water', unit: '%' },
  { id: 'soil', name: 'Organic matter in the soil', unit: '%' },
  { id: 'moss', name: 'Moss', unit: '%' },
];

class Records {
  static MOST = 360; // readings kept. When full, every other one goes and the gap between them doubles.
  constructor() {
    this.every = 4;
    this.weeks = [];
    this.count = SPECIES.map(() => []);
    this.mass = SPECIES.map(() => []);
    this.land = Object.fromEntries(READINGS.map((r) => [r.id, []]));
    this.events = []; // [week, what happened]
  }
  get series() {
    return [this.weeks, ...this.count, ...this.mass, ...Object.values(this.land)];
  }
  // Called often; takes a reading only when one is due
  take(w) {
    const last = this.weeks[this.weeks.length - 1];
    if (last !== undefined && w.week - last < this.every) return;
    const n = SPECIES.map(() => 0),
      kg = SPECIES.map(() => 0),
      size = w.sp[0].length;
    for (let l = 0; l < PLACES.length; l++)
      for (let i = 0; i < size; i++) {
        const k = w.sp[l][i] - 1;
        if (k < 0) continue;
        n[k]++;
        kg[k] += SPECIES[k].mass * w.size[l][i] ** 2.5; // weight climbs faster than height
      }
    let asleep = 0,
      pool = 0;
    for (let i = 0; i < size; i++) {
      asleep += w.asleep[i] > 0;
      pool += w.pool[i] > 1.5;
    }
    const mean = (a) => a.reduce((x, y) => x + y, 0) / size,
      now = {
        cover: w.stats.any * 100,
        kinds: n.filter(Boolean).length,
        born: w.births,
        lost: w.deaths,
        asleep,
        hum: mean(w.hum),
        temp: mean(w.temp) + w.seasonal,
        rain: w.showers,
        water: mean(w.water),
        pool: (pool / size) * 100,
        soil: mean(w.soil),
        moss: mean(w.moss),
      };
    this.weeks.push(w.week);
    n.forEach((v, k) => this.count[k].push(v));
    kg.forEach((v, k) => this.mass[k].push(+v.toPrecision(3)));
    for (const r of READINGS) this.land[r.id].push(Math.round(now[r.id] * 100) / 100);
    if (this.weeks.length > Records.MOST) {
      for (const a of this.series) {
        let to = 0;
        for (let i = 0; i < a.length; i += 2) a[to++] = a[i];
        a.length = to;
      }
      this.every *= 2;
    }
  }
  note(week, text) {
    if (this.events.length < 60) this.events.push([week, text]);
  }
  // A reading of the land as it should be shown
  reading(id) {
    const r = READINGS.find((q) => q.id === id),
      a = this.land[id];
    if (!r.sum) return a;
    let from = 0;
    return a.map((v, i) => {
      while (this.weeks[i] - this.weeks[from] > MONTH) from++;
      return v - a[from];
    });
  }
  save() {
    return { e: this.every, w: this.weeks, n: this.count, m: this.mass, l: this.land, x: this.events };
  }
  // kinds: which plant (index + 1) each saved row is today, as plants have been retired over time
  static load(d, kinds) {
    const r = new Records();
    if (!d?.w?.length) return r;
    const len = d.w.length;
    r.every = d.e;
    r.weeks = d.w;
    r.events = d.x || [];
    for (const [from, to] of [
      [d.n, r.count],
      [d.m, r.mass],
    ]) {
      to.forEach((a) => a.push(...new Array(len).fill(0)));
      from.forEach((a, j) => a.forEach((v, i) => (to[kinds[j] - 1][i] += v)));
    }
    for (const q of READINGS) r.land[q.id] = d.l[q.id] || new Array(len).fill(0);
    return r;
  }
}
if (typeof module !== 'undefined') module.exports = { Records, READINGS };

/* Headless checks: node test.js
   Plays with a simple bot and checks that succession has to happen in order. */
const { World, texture, POOL, grade, FATAL, ROOM, W, H, N, FINE, FW, FN, CELL } = require('./sim.js');
// Shapes the ground quickly: r in tiles, by in metres (up needs earth, so the hopper is filled first)
const mould = (p, x, y, r, by) => {
  if (by < 0) p.dig(x + 0.5, y + 0.5, r, -by * 1.6);
  else {
    if (p.load < 5000) p.hopper.sand += 9000;
    p.pour(x + 0.5, y + 0.5, r, by);
  }
  for (let n = 0; n < 40 && p.slide(1); n++);
  p.reform();
};
/* Shared by the three test players: looks after the kinds that have run out, as you would. Lost seeds are found again. If all that is
   left are plants that lack something, one is taken out, and its seed goes where it has all it needs. */
function rescue(w, t) {
  if (t % 48) return;
  for (const k of w.kinds) {
    if (!w.awake[k] || w.seeds[k]) continue;
    for (const e of w.lying(k).slice(-3)) w.retrieve(e);
    if (w.seeds[k]) continue;
    const grown = [];
    w.sp.forEach((a, l) => a.forEach((v, i) => v === k + 1 && w.mature(l, i) && grown.push([l, i])));
    const sad = grown.find(([l, i]) => w.sown.has(l * N + i));
    if (!sad || grown.some(([l, i]) => w.thrives(l, i))) continue;
    for (let n = 0, i = (w.rand() * N) | 0; n < N; n++, i = (i + 1009) % N)
      if (w.fit(k, i) >= 0.97 && w.room(k, i)) {
        w.clear(sad[1], sad[0]);
        for (const e of w.lying(k).slice(-1)) w.retrieve(e);
        w.plant(k, i);
        break;
      }
  }
}
const LAP = 48; // steps: the tests count time in these, and call them years, from when a year was this short
const assert = require('assert'),
  idx = (id) => SPECIES.findIndex((s) => s.id === id),
  fmt = (a) => a.map((v) => (v * 100).toFixed(1)).join('/');
// A world where it already rains, for testing what rain does
const rainy = (w) => Object.assign(w, { rained: 1, showers: 1 });
// How many of a kind are growing
const count = (w, k) => w.sp.reduce((n, a) => n + a.reduce((m, v) => m + (v === k + 1), 0), 0);
const avg = (a) => a.reduce((x, y) => x + y) / a.length;
const verbose = process.argv.includes('-v');

// node test.js 2 crater: only that planet, and only that part. The parts can run side by side
const picked = process.argv.slice(2).map(Number).filter(Boolean),
  parts = ['savanna', 'desert', 'crater', 'highland', 'coast'].filter((p) => process.argv.includes(p)),
  seeds = (part) => (parts.length && !parts.includes(part) ? [] : picked.length ? picked : [1, 2, 3]);
for (const seed of seeds('desert')) {
  // 1. Untouched desert stays desert; late species find no home in it
  let w = new World(seed);
  for (let t = 0; t < 10 * LAP; t++) w.tick();
  console.log(
    `seed ${seed} bare y10: temp ${avg(w.temp).toFixed(1)} hum ${avg(w.hum).toFixed(1)} wind ${avg(w.wind).toFixed(1)} water ${avg(w.water).toFixed(1)} (max ${Math.max(...w.water).toFixed(0)}) soil ${avg(w.soil).toFixed(1)} nitro ${avg(w.nitro).toFixed(1)} rock ${avg(w.rock).toFixed(0)} (${Math.min(...w.rock).toFixed(0)}-${Math.max(...w.rock).toFixed(0)})`,
  );
  // The scan: no kind is ready where something would kill it, and every step is counted once
  for (const k of w.kinds) {
    const { steps, only } = w.survey(k);
    assert(
      Math.abs(steps.reduce((a, b) => a + b) - w.cliff.filter((c, i) => c <= 0.5 && !w.under(k, i)).length / N) < 1e-6,
      'every open tile has a step',
    );
    assert(Math.abs(steps[0] - w.share(k)) < 1e-6, 'nothing to fix is where it would live');
    assert(!only || only.share <= steps[1] + 1e-6);
  }
  Object.assign(globalThis, { N, grade, FATAL, ROOM });
  const scan = require('./describe.js');
  for (let i = 0; i < N; i += 7)
    for (const k of w.kinds)
      assert.equal(scan.checkup(w, k, i).fatal, w.lacks(k, i), 'the card and the scan count the same things');
  const share = (w, k) => {
    let c = 0;
    for (let i = 0; i < N; i++) c += w.fit(k, i) > 0.5;
    return c / N;
  };
  if (verbose) console.log('   fits', SPECIES.map((s, k) => s.id + ' ' + (share(w, k) * 100).toFixed(0)).join(', '));
  w.kinds.forEach((k) => {
    const s = SPECIES[k];
    if (s.stage === 0) assert(share(w, k) > 0.4, s.id + ' should suit bare desert');
    if (s.stage >= 2) assert(share(w, k) < 0.02, s.id + ' should not suit bare desert');
  });

  assert.equal(w.showers, 0, 'an empty desert gets no rain');
  assert.equal(w.stats.cloud, 0);
  assert(w.awake[0] && w.awake[2] && !w.awake[idx('cottonwood')] && !w.awake[idx('fern')], 'late seeds start asleep');
  assert.equal(Math.max(...w.moss, ...w.lichen), 0, 'nothing creeps over dry rock');

  // 2. Cottonwoods first: all die
  w = new World(seed);
  assert.equal(w.plant(idx('cottonwood'), 7), false, 'a sleeping seed cannot be planted');
  for (let i = 0; i < N; i += 7) if (w.room(idx('cottonwood'), i)) w.place(idx('cottonwood'), i);
  for (let t = 0; t < 2 * LAP; t++) w.tick();
  assert.equal(
    w.sp[2].reduce((a, b) => a + (b > 0), 0),
    0,
  );

  // Terrain: the same planet, flat and with one hollow and one ridge, under the same weather
  const flat = rainy(new World(seed, true)),
    made = rainy(new World(seed, true)),
    mid = 32 * W + 30,
    spot = 40 * W + 66;
  for (let n = 0; n < 6; n++) mould(made, 30, 32, 4, -0.35);
  for (let y = 34; y <= 46; y++) for (let n = 0; n < 5; n++) mould(made, 60, y, 1.6, 0.16);
  // Loose sand slides back in, so the floor ends up shallower on sandy planets
  assert(made.elev[mid] < -1.2 && Math.max(...made.elev) <= 3);
  let sum = [0, 0, 0, 0, 0, 0, 0, 0],
    ticks = 5 * LAP;
  for (let t = 0; t < ticks; t++) {
    flat.tick();
    made.tick();
    [flat, made].forEach((p, o) => ['wind', 'water', 'hum', 'temp'].forEach((k, n) => (sum[o * 4 + n] += p[k][mid] / ticks)));
  }
  console.log(
    `   hollow vs flat: wind ${sum[4].toFixed(1)}/${sum[0].toFixed(1)} water ${sum[5].toFixed(0)}/${sum[1].toFixed(0)} hum ${sum[6].toFixed(1)}/${sum[2].toFixed(1)} temp ${sum[7].toFixed(1)}/${sum[3].toFixed(1)}; ridge: behind ${made.wind[spot - 3].toFixed(1)} crest ${made.wind[40 * W + 60].toFixed(1)} open ${flat.wind[spot].toFixed(1)}, crest water ${made.water[40 * W + 60].toFixed(0)}/${flat.water[40 * W + 60].toFixed(0)}, ponded tiles ${made.pool.filter((v) => v > 10).length}`,
  );
  assert(
    sum[4] < sum[0] * (made.elev[mid] < -1.4 ? 0.6 : 0.8) && sum[5] > sum[1] * 1.5 && sum[6] > sum[2] && sum[7] < sum[3] - 0.5,
    'a hollow should be calmer, wetter, more humid and cooler',
  );
  assert(
    made.wind[spot - 3] < flat.wind[spot - 3] * 0.7 && made.wind[40 * W + 60] > flat.wind[40 * W + 60],
    'a ridge should shelter its lee and speed up wind on top',
  );
  for (let n = 0; n < 60; n++) made.level(30.5, 32.5, 3, -0.5, 0.1);
  assert(Math.abs(made.elev[mid] + 0.5) < 0.1, 'level should bring the ground to one height');
  // A full hopper can't shave a bank, but the rake still fills a hollow from it
  {
    const p = new World(seed, true),
      low = 20 * W + 20,
      high = low + 20;
    mould(p, 20, 20, 2, -0.3);
    mould(p, 40, 20, 2, 0.3);
    for (const k in p.hopper) p.hopper[k] = 0;
    p.hopper.sand = p.hold + 5;
    const [was, top] = [p.elev[low], p.elev[high]];
    p.level(20.5, 20.5, 0.4, 0, 0.1);
    p.level(40.5, 20.5, 0.4, 0, 0.1);
    p.sync();
    assert(p.elev[low] > was + 0.02 && p.elev[high] === top, 'a full hopper fills, and does not shave');
    // Only weathering redraws the whole land. Saving and mulching leave it alone
    p.shifted = false;
    p.save();
    p.hopper.organic = 3;
    p.cover(30.5, 30.5, 1, 0.1);
    assert(p.mulch[30 * W + 30] > 0 && !p.shifted, 'mulch lies on the ground without moving it');
    p.week = 1;
    p.erode();
    assert(p.shifted, 'weathering moves it');
  }

  // Plants in trouble are found by kind, with what is wrong, and healthy ones are left out
  {
    const p = new World(seed, true),
      k = idx('mesquite'),
      water = FACTORS.findIndex((f) => f.id === 'water');
    assert.deepEqual(p.ailing(), []);
    for (let n = 0; n < 4; n++) {
      p.place(k, 20 * W + 20 + n * 4);
      p.size[2][20 * W + 20 + n * 4] = 0.6;
      p.hp[2][20 * W + 20 + n * 4] = n ? 0.5 : 1;
    }
    p.fit = function () {
      this.limit = water;
      return 0;
    };
    const [o] = p.ailing();
    assert(o.k === k && o.at.length === 3 && o.all === 4 && o.f === water && o.grave, 'three of four are in trouble');
    p.fit = () => 1;
    assert.equal(p.ailing().length, 0);
  }
  // Patch notes: the newest first, numbered without gaps, and every one says something
  {
    const { CHANGES } = require('./changes.js');
    CHANGES.forEach((c, n) => {
      assert.equal(c.id, CHANGES.length - n);
      assert(c.title && c.date && Object.values(c.parts).flat().length);
    });
  }

  // Earth is conserved, and how it lies depends on what it is and how wet it is
  {
    const heap = (stone, soil, wet) => {
      const p = new World(seed, true);
      p.elev.fill(0);
      p.fine.fill(0);
      p.elev0.fill(0);
      p.stone0.fill(stone);
      p.stone.fill(stone);
      p.soil.fill(soil);
      p.wet.fill(wet);
      p.rock.fill(stone * (100 - soil));
      const sum = () => p.fine.reduce((a, b) => a + b, 0) * CELL * CELL + p.load,
        tall = () => {
          let h = 0;
          for (let y = 20 * FINE; y < 44 * FINE; y++)
            for (let x = 20 * FINE; x < 40 * FINE; x++) {
              const c = y * FW + x;
              h = Math.max(h, Math.abs(p.fine[c + 1] - p.fine[c]) / CELL);
            }
          return Math.atan(h) * 57.3;
        },
        s0 = sum();
      for (let n = 0; n < 200 && p.fine[32 * FINE * FW + 30 * FINE] > -1.6; n++) p.dig(30, 32, 0.9, 0.1);
      const v = p.load;
      for (let n = 0; n < 900 && p.slide(1); n++);
      const bank = tall();
      assert(Math.abs(sum() - s0) < 0.02, 'digging conserves earth');
      const q = new World(seed, true);
      q.elev.fill(0);
      q.fine.fill(0);
      q.stone.fill(stone);
      q.stone0.fill(stone);
      q.soil.fill(soil);
      q.wet.fill(wet);
      q.rock.fill(stone * (100 - soil));
      q.hopper = {
        rock: 12 * stone * (1 - soil / 100),
        sand: 12 * (1 - stone) * (1 - soil / 100),
        organic: (12 * soil) / 100,
        water: 12 * wet,
      };
      for (let n = 0; n < 400 && q.load > 0.001; n++) {
        q.pour(30, 32, 0.6, 0.1);
        q.slide(4);
      }
      for (let n = 0; n < 900 && q.slide(1); n++);
      const top = Math.max(...q.fine);
      assert(Math.abs(q.fine.reduce((a, b) => a + b, 0) * CELL * CELL + q.load - 12) < 0.02, 'pouring conserves earth');
      return { bank: +bank.toFixed(0), top: +top.toFixed(2), vol: +v.toFixed(1) };
    };
    const dry = heap(0.1, 2, 6),
      damp = heap(0.1, 2, 32),
      soaked = heap(0.1, 2, 100),
      rocky = heap(0.85, 2, 6),
      rich = heap(0.1, 60, 20),
      say = (o) => `${o.bank}° heap ${o.top}`;
    console.log(
      `   banks: dry sand ${say(dry)} | damp ${say(damp)} | soaked ${say(soaked)} | rock ${say(rocky)} | rich ${say(rich)}`,
    );
    assert(
      dry.bank > 28 &&
        dry.bank < 40 &&
        damp.bank > 55 &&
        soaked.bank < dry.bank - 5 &&
        rocky.bank > dry.bank + 6 &&
        rich.bank > dry.bank + 6,
    );
    assert(soaked.top < dry.top && dry.top < rocky.top);
    const p = new World(seed, true);
    p.soil.fill(50);
    p.dig(30, 32, 1.5, 0.4);
    assert(p.hopper.organic / p.load > 0.25, 'topsoil goes into the hopper');
    const a = (p.soil[20 * W + 60] = 2);
    p.pour(60.5, 20.5, 1, 0.5);
    assert(p.soil[20 * W + 60] > a + 8, 'and enriches where it is poured');
    // Soil types: the triangle's names, clay carried in the hopper, and roots that break it up
    for (const [c, s, name] of [
      [3, 5, 'sand'],
      [6, 12, 'loamy sand'],
      [10, 25, 'sandy loam'],
      [18, 40, 'loam'],
      [15, 65, 'silt loam'],
      [5, 90, 'silt'],
      [25, 15, 'sandy clay loam'],
      [33, 34, 'clay loam'],
      [33, 57, 'silty clay loam'],
      [42, 6, 'sandy clay'],
      [45, 45, 'silty clay'],
      [70, 15, 'clay'],
    ])
      assert.equal(texture(c, s), name);
    {
      const c = new World(seed, true),
        at = (x) => 20 * W + x,
        kind = (id) => SPECIES.findIndex((s) => s.id === id);
      c.clay.fill(60);
      c.silty.fill(20);
      assert(c.fit(kind('agave'), at(5)) < 0.05 && c.fit(kind('saltbush'), at(5)) > 0.8, 'plants differ on clay');
      for (const [x, id] of [
        [20, 'mesquite'],
        [40, 'agave'],
      ]) {
        const k = kind(id),
          l = placesFor(k)[0];
        c.sp[l][at(x)] = k + 1;
        c.size[l][at(x)] = 1;
      }
      for (let n = 0; n < 24; n++) c.weather();
      assert(c.clay[at(20)] < 45 && c.clay[at(40)] > 52, 'some roots break up clay better than others');
      console.log(
        `   clay 60% after two years: under mesquite ${c.clay[at(20)].toFixed(0)}%, under agave ${c.clay[at(40)].toFixed(0)}%`,
      );
      c.clay.fill(60);
      for (let n = 0; n < 4; n++) c.dig(20.5, 40.5, 1.5, 0.15);
      c.clay.fill(5);
      c.pour(60.5, 40.5, 1, 0.5);
      assert(c.clay[40 * W + 60] > 20, 'poured clay stays clay');
      for (let i = 0; i < N; i++) assert(c.clay[i] >= 0 && c.clay[i] + c.silty[i] < 100.01);
    }
    // A planet saved when the vault held 34 kinds: every plant is still there, as itself or a relative in the same layer
    {
      const c = new World(seed, true),
        d = c.save(),
        put = Array(N).fill(0);
      OLD_KINDS.forEach((id, k) => (put[k] = k + 1));
      delete d.n;
      for (const a of ['n', 'm']) d.rec[a].length = OLD_KINDS.length; // it kept a record of those kinds only
      const b = btoa(String.fromCharCode(...put));
      for (const a of ['p', 's', 'rp']) d[a].length = 3; // as it was, with crust among the ground plants
      for (const l of [0, 1, 2]) d.p[l][0] = b;
      const e = World.load(d);
      OLD_KINDS.forEach((id, k) => {
        const s = SPECIES[(e.sp[0][k] || e.sp[UNDER][k]) - 1];
        assert(s && s.id === (HEIRS[id] || id), `${id} should live on`);
        assert.equal(e.sp[UNDER][k] > 0, s.id === 'crust', 'crust moves under the rest');
      });
      const f = World.load(JSON.parse(JSON.stringify(e.save())));
      assert(
        f.sp.every((a, l) => a.every((v, i) => v === e.sp[l][i])),
        'and is saved under its new number',
      );
    }
    const r0 = p.rock[10 * W + 20];
    for (let n = 0; n < 60; n++) p.dig(20.5, 10.5, 1.5, 0.15);
    assert(p.rock[10 * W + 20] > r0 + 15, 'rock lies deeper');
    p.place(0, 50 * W + 50);
    p.size[UNDER][50 * W + 50] = 1;
    for (let n = 0; n < 8; n++) p.dig(50.5, 50.5, 1, 0.2);
    assert.equal(p.sp[UNDER][50 * W + 50], 0);
  }

  // Weather: none before the first rain, then every kind in turn, and it always passes
  {
    const dry = new World(seed);
    for (let t = 0; t < 4 * LAP; t++) dry.tick();
    assert(!dry.showers && !dry.spell, 'no weather before the first rain');
    const p = rainy(new World(seed)),
      seen = {};
    // Five minutes of play on average, whether a second is a week or a season
    for (const weeks of [2, 13]) {
      let was = null,
        n = 0;
      const hours = 60;
      for (let t = 0; t < hours * 3600; t++) {
        p.green = t < hours * 1800 ? 0.05 : 0.5; // half the time a green planet
        p.wait(1);
        if (p.spell && p.spell !== was) {
          n++;
          seen[p.spell.id] = (seen[p.spell.id] || 0) + 1;
          assert(p.spell.left <= 9, 'none stays');
        }
        was = p.spell;
        if (p.spell) p.spell.left -= weeks;
        if (p.spell?.left <= 0) p.spell = null;
        p.week += weeks;
      }
      const gap = (hours * 60) / n;
      assert(gap > 4.6 && gap < 5.4, `weather every five minutes, not ${gap.toFixed(1)}`);
    }
    assert.equal(
      Object.keys(seen).length,
      SPELLS.length - 4,
      'every kind of weather comes, but for what belongs to the crater, the highland and the coast: ' + JSON.stringify(seen),
    );
    const under = (id, f) => {
      const [a, b] = [0, 1].map((on) => {
        const q = rainy(new World(seed));
        for (let t = 0; t < 30; t++) q.tick();
        q.rain = q.forecast = () => {};
        q.forecast = World.prototype.forecast;
        if (on) q.begins(id);
        for (let t = 0; t < 5; t++) q.tick();
        return f(q);
      });
      return b - a;
    };
    assert(under('heat', (q) => avg(q.temp)) > 1, 'heatwaves are hot');
    assert(under('soak', (q) => avg(q.water)) > 0.5, 'soft rain soaks in');
    assert(under('thunder', (q) => avg(q.nitro)) > 0.05, 'lightning feeds the soil');
    assert(under('mist', (q) => avg(q.hum)) > 0.5, 'mist is humid');
    const q = rainy(new World(seed));
    q.begins('dust');
    assert.equal(World.load(JSON.parse(JSON.stringify(q.save()))).spell.id, 'dust', 'weather survives a save');
    console.log('   weather in 120 hours of play: ' + JSON.stringify(seen));
  }
  // Records: they agree with the land, stay small, and come back from a save
  {
    const p = new World(seed);
    for (let n = 0; n < 60; n++) p.place(n % 3, 900 + n * 40);
    for (let t = 0; t < 60; t++) p.tick();
    const R = p.records,
      last = R.weeks.length - 1,
      n = SPECIES.map((s, k) => count(p, k));
    assert.equal(R.weeks[last], p.week - (p.week % 4), 'a reading every four weeks');
    if (p.week % 4 === 0)
      assert.deepEqual(
        R.count.map((a) => a[last]),
        n,
        'the count matches the land',
      );
    const alive = n.reduce((a, b) => a + b);
    assert.equal(p.births - p.deaths, alive, 'every plant is either alive or counted as lost');
    const q = World.load(JSON.parse(JSON.stringify(p.save())));
    assert.deepEqual(q.records.save(), R.save(), 'records survive a save');
    for (let t = 0; t < 2000; t++) {
      p.week += 4;
      R.take(p);
    }
    assert(R.weeks.length <= 360 && R.series.every((a) => a.length === R.weeks.length), 'records stay small and even');
    assert(R.weeks[0] === 0 && R.weeks.every((v, i) => !i || v > R.weeks[i - 1]), 'in order, from the first day');
    console.log(
      `   records: ${R.weeks.length} readings, one every ${R.every} weeks, ${(JSON.stringify(R.save()).length / 1024) | 0} KB`,
    );
  }
  // Deep roots quench a thirst but never drown a plant: mesquites over groundwater live through the rains
  {
    const p = new World(seed, true),
      k = idx('mesquite'),
      i = 20 * W + 20;
    p.ground[i] = 100;
    p.water[i] = 10;
    const dry = p.value(3, i, k);
    p.water[i] = 60;
    const damp = p.value(3, i, k);
    p.water[i] = 95;
    assert(dry > 45 && damp === SPECIES[k].needs.water[2] && p.value(3, i, k) === 95, 'rain over groundwater is not a flood');
    // A grown tree in trouble declines over years, not weeks
    p.place(k, i);
    p.size[2][i] = p.hp[2][i] = 1;
    p.fit = () => 0;
    p.vigour[2][i] = 0.8;
    for (let t = 0; t < LAP; t++) (p.grow(), p.growOn());
    assert(p.sp[2][i] === k + 1, 'a grown tree outlasts one bad year');
  }
  // Vines: only on trees that have been mossy for years, mostly on the tallest, and gone with the tree
  {
    const p = new World(seed, true),
      at = (n) => 10 * W + 5 + n * 3,
      vines = { kapok: 0, mesquite: 0, saguaro: 0 };
    Object.keys(vines).forEach((id, r) => {
      for (let n = 0; n < 25; n++) {
        p.place(idx(id), at(n) + r * 6 * W);
        p.size[2][at(n) + r * 6 * W] = 1;
      }
    });
    p.moss.fill(80);
    const run = (years) => {
      for (let t = 0; t < years * LAP; t++) for (let i = 0; i < N; i++) p.climb(i);
      for (const id in vines) vines[id] = 0;
      for (let i = 0; i < N; i++) if (p.vine[i] > 40) vines[SPECIES[p.sp[2][i] - 1].id]++;
    };
    run(3.9);
    assert(!vines.kapok && !vines.mesquite, 'moss has to be old first');
    run(8);
    console.log(`   vines after twelve mossy years: on ${vines.kapok} of 25 kapoks, ${vines.mesquite} of 25 mesquites`);
    assert(vines.kapok > 14 && vines.mesquite < 6 && !vines.saguaro, 'mostly on the tallest');
    const q = World.load(JSON.parse(JSON.stringify(p.save())));
    assert(
      q.vine.every((v, i) => Math.abs(v - p.vine[i]) < 0.5),
      'vines are saved',
    );
    const i = p.vine.findIndex((v) => v > 40);
    p.kill(2, i);
    assert.equal(p.vine[i], 0);
  }
  // Standing water leaves open ground, but stays in a real hollow
  {
    const p = new World(seed, true),
      open = 20 * W + 20,
      deep = 40 * W + 60;
    for (let n = 0; n < 5; n++) mould(p, 60, 40, 2.5, -0.35);
    p.clay.fill(45);
    p.wet.fill(100);
    for (const i of [open, open + 1, open + W]) p.pool[i] = 60;
    for (let i = 0; i < N; i++) if (p.elev[i] < -0.8) p.pool[i] = 150;
    for (let t = 0; t < 8; t++) p.flow();
    assert(p.pool[open] < POOL && p.wet[open] < 85, 'a flooded plain drains in weeks, even on clay');
    assert(p.pool[deep] > 20, 'a pond stays');
  }
  // Sharing ground: plants come up through crust and beside other kinds, until the tile is full
  {
    const p = new World(seed, true),
      i = 20 * W + 20,
      [crust, wheat, lupine, galleta, saltbush, brittle] = ['crust', 'wheat', 'lupine', 'galleta', 'saltbush', 'brittle'].map(
        idx,
      );
    p.awake.fill(1);
    p.fit = () => 1;
    for (const k of [crust, wheat, lupine, saltbush, brittle]) assert(p.plant(k, i), SPECIES[k].name + ' shares the tile');
    assert(p.sp[UNDER][i] === 1 && [wheat, lupine, saltbush, brittle].every((k) => count(p, k) === 1), 'and nothing is lost');
    assert(!p.room(crust, i) && !p.room(wheat, i), 'a full tile is full');
    assert(p.room(galleta, i) === SPECIES[galleta].stage > SPECIES[wheat].stage, 'except to later plants');
    assert(
      p.placeIn(wheat, i + 1) === 0 &&
        p.plant(wheat, i + 1) &&
        p.placeIn(wheat, i + 1, true) < 0 &&
        p.placeIn(wheat, i + 1) === 4,
    );
    const q = World.load(JSON.parse(JSON.stringify(p.save())));
    assert(
      q.sp.every((a, l) => a.every((v, j) => v === p.sp[l][j])),
      'all of it is saved',
    );
    assert(p.clear(i, UNDER) && !p.sp[UNDER][i] && p.sp[0][i], 'one plant can be taken out alone');
  }
  // Seeds: every kind can spread by itself, a few hold others back, hard seeds wait, and what you gather isn't spread
  {
    const spreads = SPECIES.map((s, k) => {
      const p = new World(seed, true),
        c = 32 * W + 40;
      p.awake.fill(1);
      p.fit = () => 1;
      let most = 0;
      for (let t = 0; t < 40 * LAP && most < 6; t++) {
        for (let b = -1; b < 2; b++)
          for (let a = -1; a < 2; a++) {
            const i = c + b * 5 * W + a * 5;
            const l = placesFor(k)[0];
            p.sp[l][i] = k + 1;
            p.size[l][i] = p.hp[l][i] = 1;
            p.age[l][i] = 9;
            // A climber needs the trees it is on, and some to go to
            if (s.climbs)
              for (const j of [i, i + 2]) [p.sp[2][j], p.size[2][j], p.hp[2][j], p.age[2][j]] = [idx(s.climbs[0]) + 1, 1, 1, 9];
          }
        p.week++;
        (p.grow(), p.growOn());
        most = Math.max(most, count(p, k) - 9);
      }
      assert(most > 0, s.id + ' should spread by itself');
      return s.id + ' ' + most;
    });
    console.log('   young in time from 9 plants in perfect ground:', spreads.join(', '));
    const p = new World(seed, true),
      i = 20 * W + 20,
      lupine = idx('lupine');
    p.awake.fill(1);
    const had = p.seeds[lupine];
    p.fit = () => 0;
    assert(p.plant(lupine, i) && !p.sp[0][i] && p.dorm[0][i] === lupine + 1, 'lupine waits in bad ground');
    assert.equal(p.seeds[lupine], had - 1);
    const q = World.load(JSON.parse(JSON.stringify(p.save())));
    assert(q.dorm[0][i] === lupine + 1 && q.seeds[lupine] === had - 1, 'and is saved');
    for (let t = 0; t < 4 * LAP; t++) (p.week++, p.grow(), p.growOn());
    assert(p.dorm[0][i] && !p.sp[0][i]);
    p.fit = () => 1;
    for (let t = 0; t < 2 * LAP && !p.sp[0][i]; t++) (p.week++, p.grow(), p.growOn());
    assert.equal(p.sp[0][i], lupine + 1, 'until the ground suits it');
    p.size[0][i] = 1;
    p.set[0][i] = 1.1;
    const n = p.gather(0, i);
    assert(n >= 2 && p.seeds[lupine] === had - 1 + n && !p.gather(0, i), 'a crop is gathered once');
    p.place(idx('fig'), i);
    p.size[2][i] = 1;
    p.light();
    assert(p.hush(lupine, i + 2) > 0.5 && !p.hush(idx('fern'), i + 2) && !p.hush(lupine, i + 6), 'figs hold back most seedlings');
    p.seeds[lupine] = 0;
    assert.equal(p.plant(lupine, i + 9), false, 'no seeds, no planting');
  }

  // Standing water: short floods do no harm, and only what is made for it lives in a lake, and not in a deep one
  {
    const i = 30 * W + 40,
      stand = (id, metres, steps, size = 0.9, dry = 0) => {
        const q = new World(seed, true),
          k = idx(id);
        q.place(k, i, 40.5, 30.5);
        const l = q.put;
        q.size[l][i] = size;
        q.hp[l][i] = 1;
        q.fit = () => 1; // everything else is fine
        let died = false;
        q.kill = (a, b) => ((died ||= a === l && b === i), World.prototype.kill.call(q, a, b));
        for (let t = 0; t < steps; t++) {
          q.pool[i] = dry && t % dry > dry / 3 ? 0 : metres * 200;
          q.brims();
          q.grow();
          q.growOn();
          q.age[l][i] = 5;
        }
        return !died;
      };
    for (const id of ['saltbush', 'mesquite', 'galleta', 'saguaro']) {
      assert(stand(id, 0.4, 25), `${id} sits out a flood`);
      assert(stand(id, 0.4, 900, 0.9, 60), `${id} can take being flooded now and then`);
      assert(!stand(id, 0.4, 500), `${id} drowns in a lake`);
    }
    assert(stand('fanpalm', 0.5, 500) && !stand('fanpalm', 0.5, 1000), 'a palm lasts for weeks, not for good');
    assert(stand('cattail', 0.4, 2000) && !stand('cattail', 1.2, 600), 'cattails like the shallows');
    assert(stand('fig', 0.3, 2000) && !stand('fig', 1, 1600));
    const q = new World(seed, true),
      flooded = (id, cm) => ((q.flood[i] = cm), q.fit(idx(id), i), [q.lacks(idx(id), i), q.under(idx(id), i)]);
    const [dry, wet] = [flooded('galleta', 0), flooded('galleta', 40)];
    assert(dry[0] === wet[0] && !dry[1] && wet[1], 'deep water is no place to plant, not one more thing to fix');
    assert(!flooded('cattail', 20)[1]);
    // Saved and loaded
    q.place(0, i);
    q.soak[q.put][i] = 0.5;
    assert(Math.abs(World.load(JSON.parse(JSON.stringify(q.save()))).soak[q.put][i] - 0.5) < 0.01);
  }

  // No seed you sow is ever lost: it grows, sleeps, or lies where its plant died. The finder and the spade bring it back
  {
    const names = ['saltbush', 'wheat', 'saguaro', 'fig', 'lupine', 'crust'].map(idx),
      p = new World(seed, true),
      total = (w, k) =>
        w.seeds[k] +
        w.lying(k).length +
        w.sp.reduce((a, l, n) => a + l.filter((v, i) => v === k + 1 && w.sown.has(n * N + i)).length, 0);
    p.awake.fill(1);
    names.forEach((k) => (p.seeds[k] = 8));
    names.forEach((k, n) => {
      for (let t = 0; t < 8; t++) p.plant(k, (12 + n * 8) * W + 14 + t * 8);
    });
    const went = names.filter((k) => p.seeds[k] < 8);
    assert(went.length > 4, 'most could be sown');
    for (let t = 0; t < 2 * LAP; t++) p.tick();
    for (const k of names) assert(total(p, k) >= 8, `${SPECIES[k].name}: ${total(p, k)} of 8 accounted for`);
    // Kept in a save, and every one can be dug up
    const q = World.load(JSON.parse(JSON.stringify(p.save())));
    for (const k of names) {
      assert.equal(q.lying(k).length, p.lying(k).length);
      const n = q.seeds[k],
        all = q.lying(k);
      assert(all.every((e) => q.retrieve(e)) || q.seeds[k] === q.most(k));
      assert.equal(q.seeds[k], Math.min(q.most(k), n + all.length));
    }
    // A plant that is taken out leaves its seed, and the spade that goes over it turns it up
    const k = idx('fig'),
      s = new World(seed, true),
      j = 20 * W + 60;
    s.awake[k] = 1;
    s.seeds[k] = 1;
    s.place(k, j, 60.5, 20.5);
    s.sown.add(s.put * N + j);
    s.seeds[k] = 0;
    s.age[s.put][j] = 50;
    s.clear(j);
    assert.deepEqual([s.seeds[k], s.lying(k).length], [0, 1]);
    assert.equal(s.price(require('./tech.js').techOf('finder')), 0, 'free when a kind has run out');
    s.dig(60.5, 20.5, 1, 0.02);
    assert.deepEqual([s.seeds[k], s.lying(k).length, s.turned.length], [1, 0, 1]);
    assert(s.invent('finder') === false || !s.kinds.every((k) => !s.awake[k] || s.seeds[k]), 'and not otherwise');
  }

  // Seeds only come from a plant that lacks nothing. Food comes from any grown one.
  {
    const p = new World(seed, true),
      i = 20 * W + 20,
      wheat = idx('wheat');
    const after = (fit, steps) => {
      p.place(wheat, i, undefined, undefined, 0);
      p.size[0][i] = p.hp[0][i] = 1;
      p.fit = () => fit;
      for (let t = 0; t < steps; t++) p.growIn([0]);
      return p.bears(0, i);
    };
    const { every } = SPECIES[wheat].seed;
    assert.equal(after(0.9, every * 1.1), 2, 'nearly right: grain, but no seed');
    assert.equal(after(1, every * 1.1), 3, 'all its needs met: both');
    assert(after(1, every * 0.9) < 3, 'and not before time');
    p.set[0][i] = 0.5;
    const q = World.load(JSON.parse(JSON.stringify(p.save())));
    assert(Math.abs(q.set[0][i] - 0.5) < 0.01, 'half-set seeds are saved');
  }

  // Growth is slow and only goes one way. Shade and poor ground leave a tree small.
  {
    const p = new World(seed, true),
      k = idx('cottonwood'),
      at = [20 * W + 20, 20 * W + 60, 40 * W + 40],
      real = p.fit.bind(p);
    let week = 0;
    p.fit = (kind, i) => (kind !== k ? real(kind, i) : i === at[2] ? 0.45 : 0.72 + 0.28 * Math.sin((week / LAP) * 6.283)); // seasons swing hard
    for (const i of at) p.place(k, i);
    p.place(idx('kapok'), at[1] + 1);
    p.size[2][at[1] + 1] = 1;
    const was = at.map(() => 0);
    let early = 0;
    for (; week < 30 * LAP; week++) {
      p.sp[2][at[1] + 1] = idx('kapok') + 1;
      p.hp[2][at[1] + 1] = 1;
      (p.grow(), p.growOn());
      at.forEach((i, n) => {
        assert(p.size[2][i] >= was[n], 'trees never shrink');
        was[n] = p.size[2][i];
      });
      if (week === 2 * LAP) early = was[0];
    }
    console.log(
      `   cottonwood: ${early.toFixed(2)} after 2 years, ${was[0].toFixed(2)} after 30 | in shade ${was[1].toFixed(2)}, on poor ground ${was[2].toFixed(2)}`,
    );
    assert(early < 0.35 && was[0] > 0.85, 'trees take years to grow up');
    assert(was[1] < was[0] * 0.7 && was[2] < was[0] * 0.7, 'shade and poor ground stunt them');
    assert(p.stature(2, at[1]).held.includes('shade') && p.stature(2, at[2]).held.includes('poor'), 'and the label says why');
  }

  // Digging takes plants out whole and into the hopper; cliffs can't be dug or planted; finds turn up; water soaks in
  {
    const p = new World(seed, true),
      i = 20 * W + 60;
    p.place(idx('mesquite'), i, 60.5, 20.5);
    p.size[2][i] = 1;
    p.place(0, i + 3, 63.5, 20.5);
    const o = p.hopper.organic;
    p.dig(60.5, 20.5, 1, 0.02);
    assert.equal(p.sp[2][i], 0);
    assert(p.hopper.organic > o + 0.4);
    assert.equal(p.lost.length, 1);
    assert(p.sp[UNDER][i + 3] > 0, 'plants outside the ring stay');
    // Every place a plant can stand in gives clean earth, and a planet spoilt by an older version is put right
    PLACES.forEach((l, q) => ((p.sp[q][i + 3] = SPECIES.findIndex((s) => s.layer === l) + 1), (p.size[q][i + 3] = 0.5)));
    p.dig(63.5, 20.5, 0.6, 0.02);
    assert(PLACES.every((_, q) => !p.sp[q][i + 3]) && Object.values(p.hopper).every(Number.isFinite), 'a clean hopper');
    p.sync();
    const bad = World.load(JSON.parse(JSON.stringify(p.save()))),
      was = bad.elev[i + 9];
    bad.elev[i + 9] = bad.fine[(20 * FW + 69) * FINE] = bad.hopper.organic = NaN;
    const mended = World.load(JSON.parse(JSON.stringify(bad.save())));
    assert(Math.min(...mended.fine) > -3 && Math.abs(mended.elev[i + 9] - was) < 0.3 && Number.isFinite(mended.load));
    // Seeds come back only for what you have just sown yourself
    p.plant(0, i + 6);
    p.place(0, i + 8);
    const had = p.seeds[0];
    p.clear(i + 6);
    p.clear(i + 8);
    assert.equal(p.seeds[0], had + 1);
    // Any grown plant gives seeds, whoever planted it. Seedlings that came by themselves don't
    const wild = (size, ripe, take) => {
      p.place(0, i + 8);
      const l = PLACES.findIndex((_, l) => p.sp[l][i + 8] === 1);
      p.size[l][i + 8] = size;
      p.set[l][i + 8] = ripe;
      p.age[l][i + 8] = 3;
      p.seeds[0] = 20;
      take === 'gather' ? p.gather(l, i + 8) : p.clear(i + 8);
      if (p.sp[l][i + 8]) p.kill(l, i + 8);
      return p.seeds[0] - 20;
    };
    assert(wild(0.9, 1, 'gather') > 0 && wild(0.9, 1, 'clear') > 0, 'wild plants give their crop');
    assert.equal(wild(0.9, 0.2, 'clear'), 0);
    assert.equal(wild(0.2, 0, 'clear'), 0);
    // Food: ripe plants give it even when their seed pouch is full, dishes use it up, and both are saved
    {
      const q = new World(4),
        i = 2000,
        bush = kindOf('saltbush'),
        salt = FOODS.findIndex((f) => f.id === 'salt'),
        bread = DISHES[0];
      assert(
        FOODS.every((f) => Object.keys(f.from).every((id) => kindOf(id) >= 0) && DISHES.some((d) => d.need[f.id])),
        'every food is used',
      );
      assert(SPECIES.filter((s) => !foodOf(s)).length > 12, 'only the plants people eat from give food');
      assert(DISHES.every((d) => Object.entries(d.need).every(([id, n]) => n <= PANTRY && FOODS.some((f) => f.id === id))));
      const ripen = () => {
        q.place(bush, i);
        q.size[q.put][i] = 0.9;
        q.ripe[q.put][i] = q.set[q.put][i] = 1;
      };
      ripen();
      q.seeds[bush] = SPECIES[bush].seed.most;
      q.gather(q.put, i);
      assert(q.food[salt] === 2 && q.ripe[q.put][i] === 0, 'a full pouch still leaves the food');
      q.food[salt] = PANTRY;
      ripen();
      q.gather(q.put, i);
      assert(q.ripe[q.put][i] === 1 && !q.offers(q.put, i), 'no room for either, so it stays on the plant');
      q.food[salt] = 4;
      assert(!q.make(bread));
      q.food[FOODS.findIndex((f) => f.id === 'grain')] = 4;
      assert(q.make(bread) && q.food[salt] === 4 && q.made.bread === q.week);
      const again = World.load(JSON.parse(JSON.stringify(q.save())));
      assert(again.food[salt] === 4 && again.made.bread === q.week);
      const old = q.save();
      delete old.fd;
      delete old.ds;
      old.cg = { wood: 5 };
      old.cp = ['fire'];
      assert(World.load(old).food.every((n) => n === 0));
      // A pantry from before the list was cut down
      const past = World.load({
        ...old,
        fd: { heart: 3, pea: 30, bean: 20, nut: 2, fern: 1, salt: 4, gone: 5 },
        ds: { lupini: 7, cordial: 8, bread: 9 },
      });
      const has = (id) => past.food[FOODS.findIndex((f) => f.id === id)];
      assert.deepEqual([has('syrup'), has('bean'), has('peanut'), has('salt')], [3, PANTRY, 2, 5]);
      assert.deepEqual(past.made, { beans: 7, bread: 9 });
      assert(past.known.beans && past.known.bread && !past.known.soup, 'what you had made before, you know');
      // Mixing: every dish is its own set of foods, and you can find every one of them by trying
      assert.equal(new Set(PARTS.map(maskOf)).size, DISHES.length, 'no two dishes are made of the same foods');
      assert(
        PARTS.every((ks) => ks.length && ks.length <= TRAY) &&
          REAL.every((d) => d.wish) &&
          DISHES.every((d) => d.memory) &&
          FOODS.every((f) => f.is),
      );
      const c = new World(4),
        F = (...ids) => ids.map((id) => FOODS.findIndex((f) => f.id === id));
      c.food.fill(9);
      assert.deepEqual(Object.keys(c.known), [FIRST]);
      assert(!c.make(DISHES.find((d) => d.id === 'tart')), 'you cannot make what you do not know');
      const [first, second] = [c.mix(F('fig', 'grain')), c.mix(F('grain', 'wolfberry'))];
      assert(/bright red note/.test(first.say) && !first.near && c.food[F('fig')[0]] === 8, 'first a tasting note: ' + first.say);
      assert(/So close/.test(second.say) && !c.hunch.tart, second.say);
      const third = c.mix(F('fig', 'grain'));
      assert(/near a tomato/.test(third.say) && third.near === 'tart', 'then what it is like: ' + third.say);
      const named = new RegExp(FOODS.map((f) => f.name.toLowerCase()).join('|'));
      for (const q of [first, second, third]) assert(!named.test(q.say), 'no names yet: ' + q.say);
      c.mix(F('fig', 'grain'));
      assert(named.test(c.mix(F('fig', 'grain')).say), 'and after a few more tries, the food itself');
      assert.equal(c.mix(F('fig', 'grain', 'wolfberry')).fresh, true);
      assert(c.known.tart && !c.hunch.tart && !c.mix(F('fig', 'grain', 'wolfberry')).fresh);
      c.mix(F('pod', 'salt'));
      const kept = World.load(JSON.parse(JSON.stringify(c.save())));
      assert.deepEqual([kept.known, kept.hunch, [...kept.tried]], [c.known, c.hunch, [...c.tried]]);
      // Following the hints always leads somewhere: a player who does only what the printer says finds everything
      const b = new World(9);
      let tries = 0;
      const deep = () => REAL.filter((d) => !b.known[d.id]).length;
      while (deep() && tries < 2500) {
        b.food.fill(9);
        const own = FOODS.map((f, k) => k).sort(() => b.rand() - 0.5);
        const on = Object.keys(b.hunch)[0],
          sure = on ? b.hunch[on].map((k) => (k < 0 ? ~k : k)) : [];
        const ks = [...new Set([...sure, ...own.slice(0, on ? (sure.length < 2 ? 1 : (b.rand() * 2) | 0) : 2)])].slice(0, TRAY);
        b.mix(ks);
        tries++;
      }
      assert(!deep(), `${deep()} dishes not found in ${tries} tries`);
      const odd = DISHES.filter((d) => d.secret);
      assert(!odd.some((d) => b.hunch[d.id]), 'the silly ones are never half remembered');
      assert(
        /bass line/.test(c.mix(F('pear', 'pod')).say) && !/bass line/.test(c.mix(F('pear', 'pod', 'salt')).say),
        'but one gives itself away',
      );
      console.log(
        `   all ${REAL.length} recipes found in ${tries} tries, and ${odd.filter((d) => b.known[d.id]).length} of ${odd.length} secrets`,
      );
      odd.forEach((d) => assert(c.food.fill(9) && c.mix(PARTS[DISHES.indexOf(d)]).dish === d && c.make(d)));
      // The workshop: inspiration is enough for everything, ideas come in order, and old planets keep their tools
      {
        const { TECHS, BRANCHES, worth, techOf } = require('./tech.js'),
          all = REAL.reduce((a, d) => a + worth(d), 0),
          cost = TECHS.reduce((a, t) => a + t.cost, 0);
        assert(all >= cost * 1.3, `inspiration for ${cost}, and ${all} to be had`);
        assert.equal(worth(DISHES[0]), techOf('shovel').cost, 'the first meal pays for the shovel');
        assert(TECHS.every((t) => BRANCHES.some((b) => b.id === t.branch) && (t.after || []).every(techOf)));
        const v = new World(5);
        assert(!v.invent('shovel') && v.spare === 0);
        v.made.bread = 1;
        assert(!v.invent('rake') && v.invent('shovel') && !v.invent('shovel') && v.spare === 0);
        REAL.forEach((d) => (v.made[d.id] = 1));
        for (let n = 0; n < TECHS.length; n++) TECHS.forEach((t) => v.invent(t.id));
        assert.deepEqual([Object.keys(v.tech).length, v.spare], [TECHS.length, all - cost]);
        assert.deepEqual(
          [new World(5).suit, v.suit],
          [
            { pull: 0, pace: 1, leap: 4.4 },
            { pull: 6, pace: 1.4, leap: 8.4 },
          ],
        );
        const saved = JSON.parse(JSON.stringify(v.save())),
          back = World.load(saved);
        assert.deepEqual([back.tech, back.spare], [v.tech, v.spare]);
        delete saved.tk;
        const older = World.load(saved);
        assert(older.has('shovel') && older.has('patch') && !older.has('sieve') && older.spare === all, 'kept for nothing');
        // The sieve pours one part and keeps the rest, and nothing is lost
        const at = 20 * W + 60;
        v.hopper = { rock: 2, sand: 10, organic: 3, water: 50, clay: 3, silt: 2 };
        const load = v.load,
          clay = v.clay[at];
        let out = 0;
        for (let n = 0; n < 30; n++) out += v.pour(60.5, 20.5, 1, 0.1, 'sand');
        assert(out > 3 && Math.abs(v.load + out - load) < 1e-4 && v.hopper.clay === 3 && v.hopper.rock === 2);
        assert(Math.abs(v.sifted('sand') - (5 - out)) < 1e-4 && v.clay[at] <= clay, 'sand thins the clay');
        v.pour(64.5, 20.5, 1, 0.3, 'organic');
        assert(v.soil[20 * W + 64] > 30 && v.hopper.organic < 3);
        // Mulch keeps the ground under it damp, and turns to soil
        const wet = [0, 1].map((m) => {
          const q = new World(5);
          q.hopper.organic = 9;
          if (m) for (let n = 0; n < 20; n++) q.pour(50.5, 30.5, 2, 0.05, 'mulch');
          const i = 30 * W + 50,
            soil = q.soil[i];
          assert(Math.abs(q.mulch[i] - m) < 0.05);
          q.wet[i] = 60;
          for (let n = 0; n < 60; n++) q.tick();
          return [q.wet[i], q.soil[i] - soil];
        });
        assert(wet[1][0] > wet[0][0] * 1.3 && wet[1][1] > wet[0][1] + 1, 'mulch holds water: ' + wet);
        // A shovel is no use on a cliff
        const c = v.base.findIndex(
            (_, c) => v.bed[c] && v.cliff[((c / FW / FINE) | 0) * W + (((c % FW) / FINE) | 0)] > 0.4 && v.fine[c] < 0.001,
          ),
          [cx, cy] = [((c % FW) + 0.5) / FINE, (((c / FW) | 0) + 0.5) / FINE],
          f = v.fine[c];
        for (let n = 0; n < 9; n++) v.dig(cx, cy, 0.3, 0.3, false);
        assert.equal(v.fine[c], f);
        // Rain on demand, once it rains at all
        assert(!v.call(48, 32));
        v.showers = v.rained = 1;
        const w0 = v.wet[32 * W + 48] + v.pool[32 * W + 48];
        assert(v.call(48, 32) && !v.call(48, 32) && v.wet[32 * W + 48] + v.pool[32 * W + 48] > w0);
        // The next weather is settled ahead of time, and comes as foretold
        v.calm = 200;
        v.coming = null;
        v.wait(100);
        const next = v.coming;
        v.wait(101);
        assert(next && v.spell.id === next && !v.coming);
      }
      // Whatever you put in, it goes wrong in a way that has a name, and always the same way
      const seen = {};
      for (let m = 1; m < 2 ** FOODS.length; m += 1 + ((m * 7) % 16001)) {
        const ks = FOODS.map((f, k) => k).filter((k) => (m >> k) & 1);
        if (ks.length > TRAY || dishOf(ks) >= 0) continue;
        const f = flopOf(ks);
        seen[f.id] = (seen[f.id] || 0) + 1;
        assert(FLOPS.some((o) => o.id === f.id) && f.name && !/[{}]|undefined/.test(f.name) && flopOf(ks).name === f.name);
        assert(!f.blame || ks.some((k) => FOODS[k].id === f.blame));
      }
      assert.equal(Object.keys(seen).length, FLOPS.length, 'every kind of failure happens: ' + Object.keys(seen));
      // Goals bring some back, and another one if you had it already
      const g = new World(4),
        gifts = Object.values(BIOMES).flatMap((o) => o.goals.map((e) => e.gift).filter(Boolean));
      assert(gifts.length > 8 && gifts.every((id) => REAL.some((d) => d.id === id)) && new Set(gifts).size === gifts.length);
      g.reward({ gift: 'cake' });
      assert(g.known.cake && g.gifts.join() === 'cake');
      g.reward({ gift: 'cake' });
      assert(
        g.gifts.length === 2 && g.gifts[1] !== 'cake' && g.known[g.gifts[1]] && Object.keys(g.known).length === 3,
        'another one instead',
      );
    }
    // Paths fade once nobody walks them
    p.tread.fill(9);
    for (let n = 0; n < 40; n++) p.tick();
    assert.equal(Math.max(...p.tread), 0);
    const b = p.buried[0],
      bx = ((b[0] % FW) + 0.5) / FINE,
      by = (((b[0] / FW) | 0) + 0.5) / FINE;
    for (let n = 0; n < 60 && !b[3]; n++) p.dig(bx, by, 0.8, 0.1);
    assert(b[3], 'a find turns up');
    const h = new World(seed),
      c = h.cliff.findIndex((v) => v > 0.8);
    assert(c > 0 && !h.room(0, c));
    const f = h.fine.slice();
    h.dig((c % W) + 0.5, ((c / W) | 0) + 0.5, 0.4, 0.5);
    for (let y = 0; y < 4; y++)
      for (let x = 0; x < 4; x++) {
        const q = (((c / W) | 0) * 4 + y) * FW + (c % W) * 4 + x;
        if (h.bed[q]) assert(Math.abs(h.fine[q] - f[q]) < 0.4);
      }
    const g = World.load(JSON.parse(JSON.stringify(h.save())));
    assert(!g.flat && g.base[5000] === h.base[5000]);
  }
  // A stone wall: calm behind it, no plants on it, sand and water stopped
  {
    const p = new World(seed, true),
      line = Array.from({ length: 11 }, (_, n) => (27 + n) * W + 50),
      at = 32 * W + 53,
      was = p.wind[at];
    p.place(0, line[0]);
    assert.equal(p.build(line), 11);
    assert(p.wind[at] < was * 0.5, 'a wall should shelter its east side');
    assert(p.wind[32 * W + 47] > 7, 'and not its west side');
    assert.equal(p.sp[UNDER][line[0]], 0);
    assert.equal(p.plant(0, line[0]), false);
    // Wind dries the land: behind the wall the ground and the air both keep more of their water
    {
      const [a, b] = [false, true].map((walled) => {
        const q = new World(seed, true);
        if (walled) q.build(line);
        q.wet.fill(40);
        q.water.fill(40);
        q.hum.fill(30);
        for (let t = 0; t < 40; t++) q.climate();
        return [q.wet[at], q.hum[at]];
      });
      assert(
        b[0] > a[0] * 1.25 && b[1] > a[1] * 1.1,
        `wind dries the ground (${a[0]} or ${b[0]}) and the air (${a[1]} or ${b[1]})`,
      );
      console.log(
        `   out of the wind: ground ${a[0].toFixed(0)}% or ${b[0].toFixed(0)}%, air ${a[1].toFixed(0)}% or ${b[1].toFixed(0)}%`,
      );
    }
    p.pool.fill(0);
    p.elev.fill(0);
    p.fine.fill(0);
    for (let y = 0; y < H; y++) for (let x = 45; x < 50; x++) p.pool[y * W + x] = 60;
    p.build(Array.from({ length: H }, (_, y) => y * W + 50));
    p.flow();
    let past = 0;
    for (let y = 0; y < H; y++) for (let x = 51; x < 60; x++) past += p.pool[y * W + x];
    assert(past < 1, 'a wall should dam water');
    const z = World.load(JSON.parse(JSON.stringify(p.save())));
    assert.deepEqual([...z.wall], [...p.wall]);
    console.log(`   wall: wind ${was.toFixed(1)} to ${p.wind[at].toFixed(1)} three tiles behind`);
    p.build(line, false);
    assert.equal(p.wall[line[5]], 0);
  }
  if (seed === 1) {
    const { checkup, suitedTo } = require('./describe.js');
    const p = new World(1);
    SPECIES.forEach((s, k) => {
      const c = checkup(p, k, 3000);
      assert(!/undefined|NaN/.test(suitedTo(s) + c.word + c.missing.map((m) => m.want + m.wrong + m.fix)), s.id);
      assert.equal(
        c.q <= 0.3,
        c.missing.some((m) => m.state === 'bad'),
        s.id,
      );
    });
  }

  // The calendar: an hour of play is a few years, and planets that counted 500 short years are in their fifth
  {
    assert.equal(dated(0), '1 January, year 1');
    assert.equal(dated(YEAR - 1), '30 December, year 1');
    assert.equal(year(499 * 48), 5);
    assert.deepEqual([lasting(3), lasting(200), lasting(400), lasting(1200)], ['1 day', '15 days', '4 weeks', '3 months']);
  }
  // Plants calm the land around them, never the planet
  {
    const p = new World(seed),
      free = [];
    for (let i = 0; i < N; i++) {
      if (p.cliff[i] < 0.3 && i % W > 20 && i % W < 50) [p.sp[2][i], p.size[2][i]] = [idx('mesquite') + 1, 1];
      else if (p.cliff[i] < 0.1 && p.lee0[i] > 0.9 && i % W > 68) free.push(i);
    }
    let low = 99;
    for (let t = 0; t < 200; t++) {
      p.week++;
      p.blow();
      low = Math.min(low, p.breeze);
    }
    const mean = (on) => on.reduce((t, i) => t + p.wind[i], 0) / on.length,
      wood = Array.from({ length: N }, (_, i) => i).filter((i) => p.sp[2][i]);
    assert(
      low > 8 && mean(wood) < 4 && mean(free) > 7.5,
      `wind: planet ${low}, in a wood ${mean(wood)}, far behind it ${mean(free)}`,
    );
  }
  // Clay: open desert seals up once it rains, plants and stones prevent it, clay breakers can start in the worst of it,
  // and rubble from a cliff mends it. Planets clogged by the old rules start to heal when they are opened.
  {
    BIOMES.still = { ...BIOMES.desert, id: 'still', mud: 0, thirst: 0, spells: 1, dew: undefined }; // the same land without the floods
    const p = new World(seed, false, 'still'),
      open = Array.from({ length: N }, (_, i) => i).filter((i) => p.cliff[i] < 0.1 && p.gravel[i] < 0.1 && p.clay0[i] < 12),
      mean = (a, on) => on.reduce((t, i) => t + a[i], 0) / on.length,
      [sandy, stony] = [open.filter((i) => p.stone[i] < 0.2), open.filter((i) => p.stone[i] > 0.7)],
      kept = sandy.filter((i) => i % 3 === 0),
      left = sandy.filter((i) => i % 3);
    for (const i of kept) for (const l of [0, 1]) [p.sp[l][i], p.size[l][i]] = [idx('mesquite') + 1, 0.8];
    p.water.fill(30);
    const weather = (years) => {
      for (let t = 0; t < (years * YEAR) / 4; t++) p.weather();
    };
    weather(0.5);
    assert(mean(p.clay, left) < 14, 'nothing seals before the first rain');
    p.rained = 1;
    weather(1);
    const [bare, green, stones] = [left, kept, stony].map((on) => mean(p.clay, on));
    weather(9);
    console.log(
      `   clay after a rainy year: open sand ${bare.toFixed(0)}%, under plants ${green.toFixed(0)}%, stony ground ${stones.toFixed(0)}%; open sand after ten ${mean(p.clay, left).toFixed(0)}%`,
    );
    assert(bare > 42 && green < 22 && stones < 25, 'only open sand should seal');
    assert(Math.max(...left.map((i) => p.clay[i])) < 76, 'and it never seals completely');
    const i = left.find((i) => p.clay[i] > 50);
    for (const id of ['saltbush', 'galleta', 'mesquite', 'deergrass', 'lupine'])
      for (const c of [p.clay[i], 100]) {
        const k = idx(id),
          need = SPECIES[k].needs.clay;
        assert(
          c <= need[2] || (need[3] - c) / (need[3] - need[2]) > (c === 100 ? 0.19 : 0.75),
          `${id} can start in ${c | 0}% clay`,
        );
      }
    assert(p.seal(i) > 0.9 && p.seal(kept[0]) < 0.1, 'wild seeds bounce off hard clay');
    // Rubble
    const young = new World(seed, false, 'still'),
      h = young.hopper;
    let v = 0;
    for (let c = 0; c < FN && v < 3; c++)
      if (young.bed[c] && young.cliff[young.tileOf(c)] === 1)
        v += young.dig(((c % FW) + 0.5) / FINE, (((c / FW) | 0) + 0.5) / FINE, 0.5, 0.6);
    assert(v >= 3 && h.rock / young.load > 0.25 && h.clay / h.sand < 0.1, 'cliffs break into stones and sand');
    const was = p.clay[i];
    p.hopper = { ...h };
    for (let n = 0; n < 2; n++) p.pour((i % W) + 0.5, ((i / W) | 0) + 0.5, 0.8, 0.12);
    assert(p.clay[i] < was * 0.72 && p.pan(i) < 60, 'and rubble lightens clay');
    const again = World.load(JSON.parse(JSON.stringify(young.save())));
    for (let c = 0; c < FN; c++)
      if (young.bed[c]) assert(Math.abs(young.fine[c] - again.fine[c]) < 0.01, 'a cut cliff stays cut');
    // The old rules
    const old = p.save();
    delete old.cal;
    const q = World.load(JSON.parse(JSON.stringify(old))),
      full = new World(seed, false, 'still');
    full.clay.fill(100);
    full.silty.fill(0);
    const d = full.save();
    delete d.cal;
    const m = World.load(JSON.parse(JSON.stringify(d)));
    assert(mean(m.clay, sandy) < 70 && mean(m.clay, stony) < 25 && q.week === p.week, 'a clogged planet can be worked again');
    delete BIOMES.still;
    // Ponds of pure clay, floods and all: every number must stay a number
    m.clay.fill(100);
    m.rained = 1;
    m.pool.forEach((_, i) => i % 5 || (m.pool[i] = 200));
    for (let t = 0; t < 30; t++) m.tick();
    for (const [k] of World.F) assert(m[k].every(Number.isFinite), `${k} stays a number on solid clay`);
    assert(m.pool.every(Number.isFinite) && m.elev.every(Number.isFinite));
  }

  // The flood plain: it follows the river, mud comes back under trees, and plants that break clay keep it out.
  // Trees and shrubs stand apart away from the banks. Planets from before it keep their rules, plants and goals
  {
    const p = new World(seed),
      all = Array.from({ length: N }, (_, i) => i).filter((i) => p.cliff[i] < 0.1 && p.gravel[i] < 0.1),
      [low, high] = [all.filter((i) => p.plain[i] > 0.9), all.filter((i) => p.plain[i] < 0.05)],
      mean = (a, on) => on.reduce((t, i) => t + a[i], 0) / on.length;
    assert(low.length > N * 0.1 && high.length > N * 0.1, `flood plain ${low.length}, upland ${high.length}`);
    assert(mean(p.ground0, low) > mean(p.ground0, high) * 1.5, 'deep water follows the river');
    for (const i of all) [p.sp[2][i], p.size[2][i]] = [idx('cottonwood') + 1, 0.8];
    const mixed = low.filter((i) => i % 2);
    for (const i of mixed) [p.sp[0][i], p.size[0][i]] = [idx('deergrass') + 1, 1];
    p.water.fill(30);
    p.soil.fill(25);
    p.rained = 1;
    for (let t = 0; t < 1000; t++) p.weather();
    const [trees, both, dry] = [low.filter((i) => !(i % 2)), mixed, high].map((on) => mean(p.clay, on));
    console.log(
      `   flood plain: clay under trees ${trees.toFixed(0)}%, with deergrass ${both.toFixed(0)}%, upland ${dry.toFixed(0)}%`,
    );
    assert(trees > 42 && both < 38 && dry < 25, 'mud comes back unless something breaks it up');
    // Three trees about: up there they fill the ground, on the bank there is room for more
    const q = new World(seed),
      inside = (i) => i % W > 6 && i % W < W - 6 && i > 6 * W && i < N - 6 * W,
      [up, bank] = [high.find(inside), all.find((i) => inside(i) && p.verge[i] > 0.9)];
    for (const i of [up, bank]) for (const d of [-2, 2, W * 2]) [q.sp[2][i + d], q.size[2][i + d]] = [idx('mesquite') + 1, 0.8];
    assert(q.hush(idx('willow'), up) > 0.9 && q.hush(idx('willow'), bank) < 0.6, 'trees stand closer on the banks');
    const again = World.load(JSON.parse(JSON.stringify(p.save())));
    assert(again.muddy && again.plain.every((v, i) => v === p.plain[i]), 'the plain is there again');
    // Riverlands from before all this begin again, with everything you carry
    const was = new World(seed);
    was.sp[0].fill(idx('kapok') + 1);
    was.known.bread = was.tech.engine = was.made.bread = 1;
    was.food[0] = 3;
    was.seeds.fill(0);
    const bare = World.anew(World.load(JSON.parse(JSON.stringify(was.save()))));
    assert(bare.known.bread && bare.made.bread && bare.has('engine') && bare.food[0] === 3 && !bare.sp[0].some((k) => k));
    assert(bare.muddy && !bare.week && !bare.goal && bare.kinds.every((k) => !bare.awake[k] || bare.seeds[k] > 0));
    assert(!p.kinds.includes(idx('kapok')) && p.kinds.includes(idx('radish')));
  }

  // Erosion, one force at a time. Plants are frozen in place so only the ground changes.
  const run = (force, planted, years = 15, hilly = false) => {
    const p = rainy(new World(seed, !hilly));
    p.grow = () => {};
    if (force !== 'water') p.rain = p.forecast = () => {};
    if (force === 'water') p.drift = () => {};
    if (force !== 'none')
      for (let n = 0; n < 6; n++) {
        mould(p, 30, 32, 4, -0.35);
        mould(p, 60, 32, 4, 0.35);
      }
    if (planted)
      for (let i = 0; i < N; i++)
        if (Math.hypot((i % W) - 30, ((i / W) | 0) - 32) < 9 || Math.hypot((i % W) - 60, ((i / W) | 0) - 32) < 9) {
          p.place(idx('galleta'), i);
          p.size[0][i] = 1;
        }
    const e = p.elev.slice(),
      sum = (a) => a.reduce((x, y) => x + y, 0),
      before = sum(p.elev),
      was = [e[mid], e[mid + 30]];
    for (let t = 0; t < years * LAP; t++) p.tick();
    let moved = 0;
    for (let i = 0; i < N; i++) moved += Math.abs(p.elev[i] - e[i]);
    return {
      pit: p.elev[mid] - was[0],
      hill: p.elev[mid + 30] - was[1],
      moved,
      lost: sum(p.elev) + sum(p.silt) - before,
      most: Math.max(...p.elev.map((v, i) => Math.abs(v - e[i]))),
    };
  };
  const wild = run('none', false, 15, true),
    storm = (() => {
      const p = rainy(new World(seed)),
        e = p.elev.slice();
      for (let t = 0; t < 15 * LAP; t++) p.tick();
      let m = 0,
        k = 0;
      for (let i = 0; i < N; i++) {
        const d = Math.abs(p.elev[i] - e[i]);
        m += d;
        k = Math.max(k, d);
      }
      return [m / N, k, p.pool.filter((v) => v > 7).length];
    })(),
    still = run('none'),
    wb = run('wind'),
    wp = run('wind', true),
    rb = run('water'),
    rp = run('water', true),
    f2 = (o) => `pit ${o.pit.toFixed(2)} hill ${o.hill.toFixed(2)} moved ${o.moved.toFixed(0)}`;
  console.log(
    `   15 years, metres. wind bare: ${f2(wb)} | planted: ${f2(wp)} || water bare: ${f2(rb)} | planted: ${f2(rp)} || untouched land, most change ${still.most.toFixed(3)}`,
  );
  console.log(
    `   hills, 15 bare years: calm air ${wild.most.toFixed(3)} most; all weather ${storm[0].toFixed(3)} m average, ${storm[1].toFixed(2)} m most, ${storm[2]} tiles under water`,
  );
  assert(wild.most < 0.06 && storm[0] < 0.12, 'hills should not wear away by themselves');
  assert(still.most < 0.05, 'wind should leave untouched land alone');
  assert(wb.pit > 0.5 && wp.pit < wb.pit * 0.3, 'plants should keep sand out of a hollow');
  assert(rb.moved > rp.moved * 2 && rb.pit > rp.pit * 1.5 && rb.pit > 0.2, 'water should cut bare ground more than planted');
  assert(Math.abs(rb.lost) < 1, 'water moves earth, it does not destroy it');

  // The river: one flood sinks away, many make it last. Clay slows a pond, digging breaks it. A dam holds water back.
  {
    const p = new World(seed),
      under = () => p.course.filter((i) => p.pool[i] > POOL).length / p.course.length,
      showers = (on) => (p.rained = on ? 1 : 0);
    assert(p.course.length > 200 && p.source.length && p.mouth.length, 'every planet has a riverbed that crosses it');
    for (let t = 0; t < 40; t++) p.tick();
    assert.equal(under(), 0, 'dry until it rains');
    showers(true);
    p.tick();
    showers(false);
    let first = 0;
    for (let t = 0; t < 40; t++) {
      p.tick();
      first = Math.max(first, under());
    }
    const after = under();
    showers(true);
    for (let t = 0; t < 4 * LAP; t++) p.tick();
    p.measure();
    showers(false);
    for (let t = 0; t < 16; t++) p.tick();
    assert(first > 0.15 && after < 0.05, 'the first flood should come and go');
    assert(p.stats.river > 0.85 && p.steady >= LAP, 'years of rain should make a river that stays');
    assert(under() > 0.6, 'and it should outlast a dry spell');
    let plain = 0;
    for (let i = 0; i < N; i++) plain += p.gravel[i] < 0.02 && p.pool[i] > 100;
    assert(plain < N * 0.03, 'the plain should not flood');
    const back = World.load(JSON.parse(JSON.stringify(p.save())));
    assert(back.pool.every((v, i) => Math.abs(v - p.pool[i]) < 0.2) && Math.abs(back.table - p.table) < 1e-6);

    const weeks = (clay) => {
      const q = new World(seed, true);
      for (let n = 0; n < 6; n++) mould(q, 30, 32, 3, -0.25);
      q.ground0.fill(0);
      q.clay.fill(clay);
      q.pool.fill(0);
      q.pool[mid] = 900;
      let t = 0;
      while (t < 400 && Math.max(...q.pool) > POOL) {
        q.flow();
        t++;
      }
      return t;
    };
    const sand = weeks(0),
      sealed = weeks(80);
    assert(sealed > sand * 1.25, 'clay should hold a pond longer');
    p.clay.fill(80);
    p.dig(60.5, 20.5, 1, 0.5);
    assert(p.clay[20 * W + 60] < 60, 'digging breaks the clay');
    console.log(
      `   river: first flood ${(first * 100).toFixed(0)}% then ${(after * 100).toFixed(0)}%, after four years ${(p.stats.river * 100).toFixed(0)}% | pond lasts ${sand} weeks on sand, ${sealed} on clay`,
    );
  }

  // 3. A bot that works one patch, planting the latest-stage seed that fits
  w = new World(seed);
  let best = 0,
    at = [48, 32],
    reached = {};
  for (let y = 12; y < H - 12; y += 4)
    for (let x = 14; x < W - 20; x += 4) {
      const g = w.ground[y * W + x] + w.hollow[y * W + x] * 30;
      if (g > best) {
        best = g;
        at = [x, y];
      }
    }
  for (const [a, b] of [
    [-5, -4],
    [3, -3],
    [-3, 4],
    [5, 4],
  ])
    for (let n = 0; n < 4; n++) mould(w, at[0] + a, at[1] + b, 3, -0.35);
  let lastGoal = 0;
  const woke = {},
    start = w.awake.reduce((a, b) => a + b, 0);
  const ever = new Set();
  // Longer where the trees are slow to spread and the air is still dry
  for (let t = 0; t < 60 * LAP || (t < 80 * LAP && w.goal < 9); t++) {
    rescue(w, t);
    // Gathers a dozen ripe plants nearby, then sows
    if (t % 6 === 0)
      for (let n = 0, got = 0; n < 160 && got < 12; n++) {
        const x = Math.round(at[0] + (w.rand() * 2 - 1) * (6 + (t / LAP) * 0.5)),
          y = Math.round(at[1] + (w.rand() * 2 - 1) * (6 + (t / LAP) * 0.5));
        if (x >= 0 && y >= 0 && x < W && y < H) for (let l = 0; l < PLACES.length; l++) if (w.gather(l, y * W + x)) got++;
      }
    if (t % 6 === 0)
      for (let n = 0; n < 25; n++) {
        const R = 6 + (t / LAP) * 0.5,
          x = Math.round(at[0] + (w.rand() * 2 - 1) * R),
          y = Math.round(at[1] + (w.rand() * 2 - 1) * R);
        if (x < 0 || y < 0 || x >= W || y >= H) continue;
        const i = y * W + x;
        let pick = -1,
          score = 0.5,
          now;
        w.kinds.forEach((k) => {
          const s = SPECIES[k];
          if (s.layer === 2 && (x + y) % 2) return;
          const q = w.fit(k, i);
          if (
            q > 0.5 &&
            w.seeds[k] &&
            w.room(k, i) &&
            (now =
              s.stage * 0.5 + q + w.rand() * 1.3 + (w.bio.goals[w.goal] && w.bio.goals[w.goal].text.includes(s.id) ? 1.5 : 0)) >
              score
          ) {
            score = now;
            pick = k;
          }
        });
        if (pick >= 0) w.plant(pick, i);
      }
    w.wait(1 / 1.6); // as at normal speed
    w.tick();
    if (t % 48 === 0) for (const k in w.stats.grown) if (w.stats.grown[k] > 2) ever.add(k);
    for (const k of w.woke.splice(0)) woke[SPECIES[k].id] = +(w.week / LAP).toFixed(1);
    if (w.goal !== lastGoal) {
      for (; lastGoal < w.goal; lastGoal++) reached[lastGoal + 1] = +(w.week / LAP).toFixed(1);
    }
    if (verbose && t % (6 * LAP) === 0)
      console.log(
        `   y${t / LAP} cover ${fmt(w.stats.cover)} humMax ${Math.max(...w.hum).toFixed(0)} waterMax ${Math.max(...w.water).toFixed(0)} soilMax ${Math.max(...w.soil).toFixed(0)} tMin ${Math.min(...w.temp).toFixed(1)} ` +
          JSON.stringify(w.stats.grown),
      );
  }
  const nth = w.bio.goals.findIndex((g) => g.id === 'rain') + 1;
  console.log('   first rain: year', (w.rained / LAP).toFixed(1), 'showers since', w.showers, `goal ${reached[nth]}`);
  assert(w.rained > 2 * LAP && w.rained < 20 * LAP, 'rain should be earned, but not take for ever');
  console.log(
    '   never established:',
    w.kinds
      .map((k) => SPECIES[k].id)
      .filter((id) => !ever.has(id))
      .join(' ') || 'none',
  );
  console.log('   goals reached (year):', JSON.stringify(reached), 'cover', fmt(w.stats.cover));
  console.log('   seeds left', SPECIES.map((s, k) => s.id + ' ' + w.seeds[k]).join(', '));
  console.log(
    '   growing',
    SPECIES.map((s, k) => s.id + ' ' + count(w, k)).join(', '),
    '| asleep in the soil',
    SPECIES.map((s, k) => [s.id, w.dorm[s.layer].filter((v) => v === k + 1).length])
      .filter((e) => e[1])
      .join(' '),
  );
  console.log('   awake at landing', start, '| woke (year)', JSON.stringify(woke));
  assert(
    w.kinds.every((k) => w.awake[k]),
    'every seed should wake in time',
  );
  console.log(
    '   cliffs mossy',
    (w.stats.walls * 100).toFixed(0) + '%',
    'lichen',
    fmt([w.lichen.reduce((a, b) => a + b, 0) / N / 100]),
  );
  assert(w.goal >= 9, 'bot should reach humid air');
  for (const a of [w.temp, w.hum, w.wind, w.water, w.soil, w.nitro]) assert(a.every(Number.isFinite));

  // 4. Save and load round trip
  const z = World.load(JSON.parse(JSON.stringify(w.save())));
  assert.equal(z.week, w.week);
  assert.deepEqual([...z.awake], [...w.awake]);
  assert(z.moss.every((v, i) => Math.abs(v - w.moss[i]) < 0.3));
  assert.deepEqual([z.goal, z.rained, z.showers], [w.goal, w.rained, w.showers]);
  assert.deepEqual([...z.sp[2]], [...w.sp[2]]);
  assert(z.elev.every((v, i) => Math.abs(v - w.elev[i]) < 0.006));
  assert(
    z.fine.every((v, i) => Math.abs(v - w.fine[i]) < 0.012),
    'detail survives saving',
  );
  assert(z.stone.every((v, i) => Math.abs(v - w.stone[i]) < 0.01));
  const old = w.save();
  old.v = 1;
  old.goal = 4;
  delete old.r;
  delete old.t;
  old.f.length = 7;
  delete old.e;
  delete old.w;
  delete old.d;
  assert(World.load(old).goal >= 5 && World.load(old).rained);
  const dry = new World(seed),
    v3 = Object.assign(dry.save(), { v: 3, goal: 2, r: undefined }), // pioneers and hollows done
    back = World.load(v3);
  assert.equal(GOALS[back.goal].id, 'calm');
  assert(back.rained, 'planets that already had rain keep it');
  const t0 = process.hrtime.bigint();
  for (let t = 0; t < 200; t++) z.tick();
  console.log(
    '   ms per tick',
    (Number(process.hrtime.bigint() - t0) / 2e8).toFixed(2),
    'save KB',
    JSON.stringify(w.save()).length >> 10,
  );
}
// The steamy crater: bare lava stays bare, soil has to be made and held, and what you carry goes with you
const { FIRST_PLACE } = require('./biomes.js');
for (const seed of seeds('savanna')) {
  assert.equal(FIRST_PLACE, 'savanna');
  const DRY = BIOMES.savanna,
    names = (w) => w.kinds.filter((k) => w.awake[k]).map((k) => SPECIES[k].id),
    share = (w, k) => w.share(k);
  let w = new World(seed, false, 'savanna');
  assert(
    w.kinds.length === 14 && w.kinds.filter((k) => BIOMES.desert.kinds.includes(k)).length === 4,
    'shares plants with the next place',
  );
  assert(!w.course.length && w.cliff.filter((c) => c > 0.3).length < N * 0.05, 'flat, and no river');
  assert(avg(w.rock) > 38 && avg(w.nitro) < 4 && avg(w.temp) > 38, 'stony, hungry and hot');
  for (const id of DRY.starters) assert(names(w).includes(id) && share(w, idx(id)) > 0.4, id + ' can start here');
  for (const id of ['oatgrass', 'acacia', 'melon', 'saguaro', 'baobab']) assert(!names(w).includes(id), id + ' has to wait');
  const deep = w.ground0.filter((v) => v > 50).length / N;
  assert(deep > 0.05 && deep < 0.15, `deep water in a few places only: ${deep}`);
  // The engine can always be earned here, even by somebody who spends everything on other things first
  {
    const { TECHS, techOf } = require('./tech.js'),
      engine = techOf('engine'),
      v = new World(seed, false, 'savanna'),
      here = DISHES.filter((d, n) => !d.secret && v.local(n));
    assert(!v.has('engine') && v.price(engine) === engine.cost && !v.invent('engine'), 'the engine is broken');
    for (const d of here) {
      v.made[d.id] = 1;
      for (let n = 0; n < 3; n++) for (const t of TECHS) if (t !== engine) v.invent(t.id);
    }
    assert(v.invent('engine') && v.spare >= 0, 'and can still be mended');
    const back = World.load(JSON.parse(JSON.stringify(v.save()))),
      next = new World(seed);
    next.board(back);
    assert(next.has('engine'), 'it stays mended on the way');
    assert(!World.load(JSON.parse(JSON.stringify(new World(seed).save()))).has('engine'), 'no rain yet, no engine');
    const old = new World(seed);
    old.rained = 1;
    assert(World.load(JSON.parse(JSON.stringify(old.save()))).has('engine'), 'whoever could fly before still can');
  }
  // Trees share deep water
  {
    const q = new World(seed, true, 'savanna'),
      i = 32 * W + 30,
      put = (k, at) => (q.place(k, at, undefined, undefined, 2), (q.size[2][at] = 1));
    q.ground.fill(80);
    q.ground0.fill(80);
    put(idx('acacia'), i);
    for (let t = 0; t < 300; t++) q.tick();
    assert(q.water[i + 1] > q.water[i + 12] + 3, `wetter under an acacia: ${q.water[i + 1]} over ${q.water[i + 12]}`);
    put(idx('acacia'), i - 2);
    put(idx('acacia'), i + 2 * W);
    assert(
      q.hush(idx('acacia'), i + 1) === 1 && !q.hush(idx('acacia'), i + 12) && !q.hush(idx('oatgrass'), i + 1),
      'trees need room, grass does not',
    );
  }
  const ever = new Set();
  for (let t = 0; t < 70 * LAP || (t < 100 * LAP && w.goal < DRY.goals.length); t++) {
    rescue(w, t);
    const R = 7 + (t / LAP) * 0.55,
      spot = () => {
        const x = Math.round(48 + (w.rand() * 2 - 1) * R * 1.3),
          y = Math.round(32 + (w.rand() * 2 - 1) * R);
        return x < 0 || y < 0 || x >= W || y >= H ? -1 : y * W + x;
      };
    if (t % 6 === 0) {
      for (let n = 0, got = 0; n < 160 && got < 12; n++) {
        const i = spot();
        if (i >= 0) for (let l = 0; l < w.sp.length; l++) if (w.gather(l, i)) got++;
      }
      for (let n = 0; n < 25; n++) {
        const i = spot();
        if (i < 0) continue;
        let pick = -1,
          score = 0.5;
        for (const k of w.kinds) {
          const q = w.fit(k, i);
          if (q <= 0.5 || !w.seeds[k] || !w.room(k, i)) continue;
          const now = SPECIES[k].stage * 0.5 + q + w.rand() * 1.3;
          if (now > score) ((score = now), (pick = k));
        }
        if (pick >= 0) w.plant(pick, i);
      }
    }
    w.wait(1 / 1.6);
    w.tick();
    if (w.spell) assert(['dust', 'heat', 'mist'].includes(w.spell.id), 'no rain in any weather: ' + w.spell.id);
    if (t % 48 === 0) for (const id in w.stats.grown) if (w.stats.grown[id] > 2) ever.add(id);
  }
  const trees = w.sp[2].reduce((n, k, i) => n + (k > 0 && w.size[2][i] > 0.3), 0);
  console.log(
    `savanna ${seed}: goal ${w.goal} of ${DRY.goals.length}, grown ${ever.size} of ${w.kinds.length}, grass ${w.stats.grass.toFixed(2)}, trees ${trees}, water ${avg(w.water).toFixed(0)}, ${avg(w.temp).toFixed(1)} °C`,
  );
  assert(!w.rained && !w.showers && !w.storms.length, 'it never rains');
  assert(
    w.pool.every((v) => v < POOL),
    'and nothing floods',
  );
  assert.equal(ever.size, w.kinds.length, 'everything can grow there: ' + names(w).filter((id) => !ever.has(id)));
  assert(w.goal >= DRY.goals.length - 1, 'and the last goals are within reach');
  assert(w.stats.grass > 0.6 && trees < N * 0.05, `it ends as grassland with trees in it, not forest: ${trees} trees`);
  assert(Math.max(...w.moss) < 5 && avg(w.water) < 26, 'and stays dry');
  const z = World.load(JSON.parse(JSON.stringify(w.save())));
  assert(z.bio === DRY && z.goal === w.goal, 'it is saved as a savanna');
  assert.deepEqual([...z.sp[2]], [...w.sp[2]]);
  for (const a of [w.temp, w.hum, w.water, w.soil, w.nitro, w.elev]) assert(a.every(Number.isFinite));
}
for (const seed of seeds('crater')) {
  const names = (w) => w.kinds.filter((k) => w.awake[k]).map((k) => SPECIES[k].id);
  const home = new World(seed);
  let w = new World(seed, false, 'crater');
  assert(
    w.kinds.every((k) => SPECIES[k].lives.includes('crater')) && w.kinds.filter((k) => home.kinds.includes(k)).length === 2,
    'its own plants grow there, and a few that suit both places',
  );
  // Hardly a breath of wind, no river, and vents where nothing can root
  assert(Math.max(...w.wind) <= 1 && Math.min(...w.wind) >= 0 && w.breeze <= 1, 'the walls keep the wind out');
  assert(!w.course.length && w.gravel.every((v) => !v), 'there is no river');
  assert(w.vents.length > 8 && w.vents.every(([x, y]) => w.placeIn(idx('ohia'), (y | 0) * W + (x | 0)) === -1), 'steam vents');
  for (let t = 0; t < 3 * LAP; t++) w.tick();
  // The air holds its damp and the lava holds nothing, until there is soil in it
  assert(avg(w.hum) > 48 && avg(w.water) < 22, `damp air over dry ground, not ${avg(w.hum)} over ${avg(w.water)}`);
  assert(w.pool.filter((v) => v > POOL).length < N * 0.02, 'rain runs straight through');
  {
    const wet = [0, 40].map((soil) => {
      const q = new World(seed, false, 'crater');
      q.soil.fill(soil);
      q.wet.fill(90);
      q.pool.fill(0);
      for (let t = 0; t < 12; t++) q.flow();
      return avg(q.wet);
    });
    assert(wet[0] < 16 && wet[1] > 32, `soil is what holds the water: ${wet}`);
  }
  {
    // Heat burns soil away in the open, and draining rain takes the nitrogen. Shade and roots keep both.
    const [open, grown] = [false, true].map((trees) => {
      const q = new World(seed, false, 'crater');
      if (trees) for (const l of [0, 1, 2]) (q.sp[l].fill(idx(['swordfern', 'cane', 'breadfruit'][l]) + 1), q.size[l].fill(0.9));
      q.soil.fill(40);
      q.nitro.fill(40);
      for (let t = 0; t < 40; t++) (q.wet.fill(70), q.flow(), q.climate());
      return [avg(q.soil), avg(q.nitro), avg(q.temp)];
    });
    assert(
      grown[0] > open[0] + 8 && grown[1] > open[1] + 8 && open[2] > grown[2] + 6,
      `a roof keeps the ground: ${open} against ${grown}`,
    );
  }
  // Vanilla goes up the big trees and nowhere else, one to a tree, and goes when the tree goes
  {
    const q = new World(seed, false, 'crater'),
      v = idx('vanilla'),
      i = 30 * W + 50;
    q.awake.fill(1);
    q.seeds[v] = 5;
    assert(!q.plant(v, i), 'there is nothing to climb');
    for (const [n, id] of ['kapok', 'fig', 'breadfruit', 'banana'].entries()) {
      const j = i + n;
      q.hot[j] = q.cliff[j] = 0;
      q.place(idx(id), j);
      assert(!q.room(v, j), 'a seedling is too thin');
      q.size[2][j] = 0.8;
      q.sp[0][j] = q.sp[4][j] = idx('fern') + 1;
      assert.equal(q.plant(v, j), n < 3, id);
    }
    assert(!q.room(v, i) && q.px(q.put, i) === q.px(2, i) && q.seeds[v] === 2, 'one to a tree, against its trunk');
    const z = World.load(JSON.parse(JSON.stringify(q.save())));
    assert(z.sp[0][i] === v + 1 || z.sp[4][i] === v + 1, 'and it is saved');
    q.kill(2, i);
    assert(q.sp[0][i] !== v + 1 && q.sp[4][i] !== v + 1, 'down with its tree');
  }
  // A save with plants that no longer live here, and a seed from elsewhere in hand
  {
    const q = new World(seed, false, 'crater');
    q.sp[0][9] = idx('mint') + 1;
    q.size[0][9] = 0.8;
    const z = World.load(JSON.parse(JSON.stringify(q.save())));
    assert(!z.sp[0][9] && !z.size[0][9], 'mint has left the crater');
  }
  w.showers ||= 1;
  w.begins('gale');
  w.tick();
  assert(w.breeze > 8 && Math.max(...w.wind) > 7, 'only a gale gets over the rim');
  while (w.spell) w.tick();
  w.tick();
  assert(Math.max(...w.wind) <= 1, 'and then it is still again');
  assert.deepEqual(names(w), BIOMES.crater.starters, 'nothing else wakes on bare lava');
  assert(avg(w.soil) < 2 && avg(w.rock) > 60, 'bare lava stays bare');
  w = new World(seed, false, 'crater');
  home.food.fill(9);
  home.made.bread = 3;
  home.seeds[0] = 7;
  w.board(home);
  assert(w.food[0] === 9 && w.made.bread === 3 && w.seeds[0] === 7, 'the pantry and the vault travel with you');
  w.food.fill(0);
  const ever = new Set();
  // A little longer where the last trees are slow to spread
  for (let t = 0; t < 40 * LAP || (t < 50 * LAP && w.goal < w.bio.goals.length - 2); t++) {
    rescue(w, t);
    const R = 7 + (t / LAP) * 0.55,
      spot = () => {
        const x = Math.round(48 + (w.rand() * 2 - 1) * R),
          y = Math.round(38 + (w.rand() * 2 - 1) * R);
        return x < 0 || y < 0 || x >= W || y >= H ? -1 : y * W + x;
      };
    if (t % 6 === 0) {
      for (let n = 0, got = 0; n < 160 && got < 12; n++) {
        const i = spot();
        if (i >= 0) for (let l = 0; l < w.sp.length; l++) if (w.gather(l, i)) got++;
      }
      for (let n = 0; n < 25; n++) {
        const i = spot();
        if (i < 0) continue;
        let pick = -1,
          score = 0.5;
        for (const k of w.kinds) {
          const s = SPECIES[k],
            q = w.fit(k, i);
          if (q <= 0.5 || !w.seeds[k] || !w.room(k, i) || (s.layer === 2 && (i + ((i / W) | 0)) % 2)) continue;
          const now = s.stage * 0.5 + q + w.rand() * 1.3;
          if (now > score) ((score = now), (pick = k));
        }
        if (pick >= 0) w.plant(pick, i);
      }
      w.make(DISHES.find((d) => d.id === 'chocolate')); // the vanilla goal brings the recipe
    }
    w.wait(1 / 1.6);
    w.tick();
    if (t % 48 === 0) for (const id in w.stats.grown) if (w.stats.grown[id] > 2) ever.add(id);
  }
  const { goals } = w.bio;
  console.log(
    `crater ${seed}: goal ${w.goal} of ${goals.length}, grown ${ever.size} of ${w.kinds.length}, cover ${fmt(w.stats.cover)}, soil ${avg(w.soil).toFixed(1)}`,
  );
  assert.equal(
    ever.size,
    w.kinds.length,
    'everything can grow there: ' + w.kinds.map((k) => SPECIES[k].id).filter((id) => !ever.has(id)),
  );
  assert(w.goal >= goals.length - 2, 'and the last goals are within reach');
  const z = World.load(JSON.parse(JSON.stringify(w.save())));
  assert(z.bio === BIOMES.crater && z.goal === w.goal && z.food.every((v, k) => v === w.food[k]), 'it is saved as a crater');
  assert.deepEqual([...z.sp[1]], [...w.sp[1]]);
  for (const a of [w.temp, w.hum, w.water, w.soil, w.nitro, w.elev]) assert(a.every(Number.isFinite));
}
const { monthOf } = require('./calendar.js');
// The cold highland: snow keeps nearly everything asleep until plants trap enough warmth to push it back
for (const seed of seeds('highland')) {
  const HIGH = BIOMES.highland;
  let w = new World(seed, false, 'highland');
  assert(
    w.kinds.every((k) => SPECIES[k].lives.includes('highland')) && w.kinds.some((k) => SPECIES[k].home !== 'highland'),
    'its own plants grow there, and some from elsewhere',
  );
  for (let t = 0; t < 3 * LAP; t++) w.tick();
  const snowy = (q) => q.snow.filter((v) => v > 30).length / N;
  assert(avg(w.temp) < -2 && snowy(w) > 0.5, `left alone it stays under snow, not ${avg(w.temp)} and ${snowy(w)}`);
  assert.deepEqual(
    w.kinds
      .filter((k) => w.awake[k])
      .map((k) => SPECIES[k].id)
      .sort(),
    [...HIGH.starters].sort(),
    'nothing else wakes in snow',
  );
  assert(!w.vents?.length && !w.course.length, 'no vents and no river');
  // Its weather is its own
  for (const id of ['blizzard', 'thaw'])
    for (const b in BIOMES) {
      const q = b === 'highland' ? w : new World(seed, false, b);
      assert.equal(SPELLS.find((s) => s.id === id).odds(q) > 0, b === 'highland', id + ' in ' + b);
    }
  // Winter comes every year, whitens everything, and takes nothing away
  {
    const q = new World(seed, false, 'highland'),
      grown = [];
    for (let i = 0; i < N; i++) {
      if (q.cliff[i] > 0.3 || q.pool[i] > 1 || i % 3) continue;
      q.soil[i] = 30;
      q.place(idx('juniper'), i);
      q.size[q.put][i] = 0.5;
      grown.push([q.put, i]);
    }
    const white = () => q.rime.filter((v) => v > 50).length / N;
    assert(q.winter === 0 && monthOf(q.week) === 'April', 'you land in spring');
    while (monthOf(q.week) !== 'September') q.tick();
    assert(white() === 0);
    const mild = avg(q.temp),
      firn = avg(q.snow);
    let slow = 0;
    for (let was = 0; monthOf(q.week) !== 'January'; was = avg(q.rime)) {
      q.tick();
      slow = Math.max(slow, avg(q.rime) - was);
    }
    assert(q.winter === 1 && avg(q.temp) - q.chill < -4, 'it freezes');
    assert(white() > 0.9, `snow over everything, not ${white()}`);
    {
      let lo = 9,
        hi = 0;
      const d = World.load(JSON.parse(JSON.stringify(q.save())));
      assert(Math.abs(d.pack - q.pack) < 0.01, 'its depth is saved');
      for (let t = 0; t < 400; t++) {
        d.tick();
        lo = Math.min(lo, d.pack);
        hi = Math.max(hi, d.pack);
      }
      assert(lo > 0.2 && hi < 1.81 && hi - lo > 0.2, `the snow gets deeper and shallower: ${lo.toFixed(2)} to ${hi.toFixed(2)}`);
    }
    assert(slow < 8, `it comes slowly, not ${slow}% at a time`);
    const at = grown.filter(([l, i]) => q.sp[l][i] === idx('juniper') + 1),
      size = at.map(([l, i]) => q.size[l][i]),
      hp = at.map(([l, i]) => q.hp[l][i]),
      z = World.load(JSON.parse(JSON.stringify(q.save())));
    assert(Math.abs(avg(z.rime) - avg(q.rime)) < 0.5, 'the snow is saved');
    for (let t = 0; t < 300; t++) q.tick();
    assert(
      at.every(([l, i], n) => q.size[l][i] - size[n] < 0.05),
      'plants rest',
    );
    assert(avg(at.map(([l, i]) => q.hp[l][i])) > avg(hp) - 0.05, 'and the cold does not hurt them');
    while (monthOf(q.week) !== 'May') q.tick();
    assert(q.pack < 0.02, 'no depth left in May');
    assert(white() === 0 && avg(q.temp) > mild - 1 && avg(q.snow) < firn + 5, 'spring gives it all back');
    assert(new World(seed, true).winter === 0, 'no winter in the desert');
    // Every place has a year of its own: hard in the highland, plain in the desert, hardly there in the tropics
    const range = (b) => {
      const o = new World(seed, false, b),
        days = [...Array(12).keys()].map((m) => ((o.week = m * 400 + 200), o.seasonal));
      return Math.max(...days) - Math.min(...days);
    };
    const [hi, de, cr] = ['highland', 'desert', 'crater'].map(range);
    assert(
      hi > 18 && de > 10 && de < 14 && cr > 2 && cr < 5,
      `warmest to coldest month: ${[hi, de, cr].map((v) => v.toFixed(1))}`,
    );
  }
  w = new World(seed, false, 'highland');
  const before = avg(w.temp),
    ever = new Set();
  // Twenty months, five of them winter: it thaws slowly. A few more where the tarn lies far from the patch being worked
  for (let t = 0; t < 20 * 400 || (t < 28 * 400 && w.goal < HIGH.goals.length - 2); t++) {
    rescue(w, t);
    const R = 7 + (t / 400) * 0.55,
      spot = () => {
        const x = Math.round(48 + (w.rand() * 2 - 1) * R),
          y = Math.round(36 + (w.rand() * 2 - 1) * R);
        return x < 0 || y < 0 || x >= W || y >= H ? -1 : y * W + x;
      };
    if (t % 6 === 0) {
      for (let n = 0, got = 0; n < 160 && got < 12; n++) {
        const i = spot();
        if (i >= 0) for (let l = 0; l < w.sp.length; l++) if (w.gather(l, i)) got++;
      }
      for (let n = 0; n < 25; n++) {
        const i = spot();
        if (i < 0) continue;
        let pick = -1,
          score = 0.5;
        for (const k of w.kinds) {
          const s = SPECIES[k],
            q = w.fit(k, i);
          if (q <= 0.5 || !w.seeds[k] || !w.room(k, i) || (s.layer === 2 && (i + ((i / W) | 0)) % 2)) continue;
          const now = s.stage * 0.5 + q + w.rand() * 1.3;
          if (now > score) ((score = now), (pick = k));
        }
        if (pick >= 0) w.plant(pick, i);
      }
      w.make(DISHES.find((d) => d.id === 'crumble'));
    }
    w.wait(1 / 1.6);
    w.tick();
    if (t % 48 === 0) for (const id in w.stats.grown) if (w.stats.grown[id] > 2) ever.add(id);
  }
  console.log(
    `highland ${seed}: goal ${w.goal} of ${HIGH.goals.length}, grown ${ever.size} of ${w.kinds.length}, ${before.toFixed(1)} to ${avg(w.temp).toFixed(1)} °C, snow ${(snowy(w) * 100).toFixed(0)}%, tarn ${(w.stats.tarn * 100).toFixed(0)}%`,
  );
  assert(avg(w.temp) > before + 4 && snowy(w) < 0.45, 'plants bring the thaw');
  assert.equal(
    ever.size,
    w.kinds.length,
    'everything can grow there: ' + w.kinds.map((k) => SPECIES[k].id).filter((id) => !ever.has(id)),
  );
  assert(w.goal >= HIGH.goals.length - 2, 'and the last goals are within reach');
  // Plants alone can't stop the wind out in the open. Low ground that has thawed is a bog
  {
    const mean = (a, f) => {
        const on = [...a].filter((_, i) => w.cliff[i] < 0.3 && !w.tarn[i] && f(i));
        return on.length > 20 ? avg(on) : NaN;
      },
      grown = (i) => w.size[2][i] > 0.5 || w.size[1][i] > 0.5,
      open = mean(w.wind, (i) => w.haven[i] < 0.2 && grown(i)),
      lee = mean(w.wind, (i) => w.haven[i] > 0.6 && grown(i)),
      low = mean(w.water, (i) => w.ground[i] > 75 && w.snow[i] < 20),
      dry = mean(w.water, (i) => w.ground[i] < 30 && w.snow[i] < 20);
    console.log(
      `   wind among plants ${open.toFixed(1)} in the open, ${lee.toFixed(1)} in shelter; water ${low.toFixed(0)}% low, ${dry.toFixed(0)}% high`,
    );
    assert(!(open < lee * 1.5) && !(open < 4), 'the open stays windy');
    assert(!(low < dry + 10), 'and the low ground wet');
  }
  // Cold wind keeps plants low. Shelter lets them grow, and nothing ever gets shorter
  {
    const q = new World(seed, false, 'highland'),
      k = SPECIES.findIndex((s) => s.id === 'stonepine'),
      [a, b] = [20 * W + 30, 50 * W + 60];
    let was = 0;
    for (let t = 0; t < 2400; t++) {
      for (const [i, wind] of [
        [a, 16],
        [b, 0.5],
      ]) {
        if (!t) ((q.sp[2][i] = k + 1), (q.size[2][i] = 0.05));
        q.hp[2][i] = 1;
        q.vigour[2][i] = 0.9;
        q.wind[i] = wind;
        q.temp[i] = i === a ? 2 : 9;
      }
      q.fit = () => 1;
      q.grow();
      q.growOn();
      const tall = q.size[2][a] * q.stoop(2, a);
      assert(tall >= was - 1e-6, 'a tree never gets shorter');
      was = tall;
    }
    console.log(
      `   stone pine in the wind ${(q.stoop(2, a) * 100).toFixed(0)}% of its height, sheltered ${(q.stoop(2, b) * 100).toFixed(0)}%`,
    );
    assert(q.stoop(2, a) < 0.75 && q.stoop(2, b) > 0.95, 'wind stunts trees, shelter does not');
  }
  const z = World.load(JSON.parse(JSON.stringify(w.save())));
  assert(z.bio === HIGH && z.goal === w.goal, 'it is saved as a highland');
  assert(
    z.low[2].every((v, i) => Math.abs(v - w.low[2][i]) < 0.01),
    'and its trees are as bent as they were',
  );
  assert(Math.abs(snowy(z) - snowy(w)) < 0.02 && Math.abs(avg(z.temp) - avg(w.temp)) < 0.2, 'with its snow and its warmth');
  for (const a of [w.temp, w.hum, w.water, w.soil, w.nitro, w.elev, w.snow]) assert(a.every(Number.isFinite));
}
// The mangrove coast: a tide that comes and goes, salt that runs from the sea to the creek, and plants that build land
for (const seed of seeds('coast')) {
  const SHORE = BIOMES.coast,
    w = new World(seed, false, 'coast'),
    mean = (a, f) => {
      const on = [...a].filter((_, i) => f(i));
      return on.length ? avg(on) : NaN;
    },
    id = (s) => idx(s),
    tiles = [...w.elev.keys()];
  assert(w.kinds.length >= 14 && w.kinds.every((k) => SPECIES[k].lives.includes('coast')));
  for (const b in BIOMES) {
    const q = new World(seed, false, b);
    assert.equal(SPELLS.find((s) => s.id === 'surge').odds(q) > 0, b === 'coast', 'storm tides in ' + b);
    if (b !== 'coast') assert(q.salt.every((v) => !v) && !q.sea.some(Boolean), 'no salt and no sea in ' + b);
  }
  // One whole tide: mud that is covered at high water and bare at low
  {
    const q = new World(seed, false, 'coast'),
      wet = [];
    let high = -9,
      low = 9;
    for (let t = 0; t < SHORE.tide; t++) {
      q.tick();
      const now = q.turning(),
        level = q.tide();
      q.week++;
      assert(
        q.tide() > level === now.high || now.left < 4 || now.left > SHORE.tide / 2 - 4,
        'it says which way the tide is going',
      );
      q.week--;
      ((high = Math.max(high, level)), (low = Math.min(low, level)));
      wet.push(q.sea.reduce((a, v) => a + v, 0) / q.sea.length);
    }
    const [most, least] = [Math.max(...wet), Math.min(...wet)];
    console.log(
      `coast ${seed}: sea between ${low.toFixed(2)} and ${high.toFixed(2)} m, over ${(least * 100).toFixed(0)} to ${(most * 100).toFixed(0)}% of the land`,
    );
    assert(high - low > 0.9 && most > least + 0.25 && least > 0.1, 'the tide comes and goes');
    // A storm pushes it higher, and it drops back after
    const calm = q.tide();
    q.spell = { id: 'surge', left: 1e9 };
    for (let t = 0; t < SHORE.tide; t++) q.tick();
    assert(q.swell > 0.4 && Math.abs(q.tide() - calm) < 0.75, 'a storm tide');
    q.spell = null;
    for (let t = 0; t < SHORE.tide; t++) q.tick();
    assert(q.swell < 0.01);
  }
  // Salt falls off up the creek. What lives in the sea can't live up there, and the other way round
  {
    const tidal = (i) => w.flood[i] > 6 && w.flood[i] < 50,
      [sea, creek] = [mean(w.salt, (i) => tidal(i) && i % W > 66), mean(w.salt, (i) => tidal(i) && i % W < 26)];
    assert(sea > 88 && creek < 45, `salt ${sea} by the sea and ${creek} up the creek`);
    const spots = (k, f) => tiles.filter((i) => f(i) && w.fit(k, i) > 0).length,
      salty = (i) => w.salt[i] > 90,
      fresh = (i) => w.salt[i] < 19;
    assert(spots(id('cordgrass'), salty) > 40 && !spots(id('cordgrass'), fresh), 'cordgrass keeps to the sea');
    assert(
      spots(id('eelgrass'), (i) => w.flood[i] > 70) > 100 && !spots(id('eelgrass'), (i) => w.flood[i] < 20),
      'eelgrass under it',
    );
    assert(!spots(id('nipa'), salty) && !spots(id('cattail'), salty), 'nipa and cattail stay away from it');
  }
  // Played for a year
  const ever = new Set(),
    bare = Float32Array.from(w.elev);
  let salty = 0;
  for (let t = 0; t < 11 * 400 || (t < 15 * 400 && w.goal < SHORE.goals.length); t++) {
    rescue(w, t);
    if (t % 4 === 0) {
      for (let n = 0, got = 0; n < 160 && got < 12; n++) {
        const i = (w.rand() * W * H) | 0;
        for (let l = 0; l < w.sp.length; l++) if (w.gather(l, i)) got++;
      }
      for (let n = 0; n < 22; n++) {
        const i = (w.rand() * W * H) | 0;
        let pick = -1,
          score = 0.5;
        for (const k of w.kinds) {
          const s = SPECIES[k],
            q = w.fit(k, i);
          if (q <= 0.45 || !w.seeds[k] || !w.room(k, i) || (s.layer === 2 && (i + ((i / W) | 0)) % 2)) continue;
          const now = s.stage * 0.4 + q + w.rand() * 1.5;
          if (now > score) ((score = now), (pick = k));
        }
        if (pick >= 0) w.plant(pick, i);
      }
      w.make(DISHES.find((d) => d.id === 'macaroons'));
    }
    w.wait(1 / 1.6);
    w.tick();
    if (t % 48 === 0) for (const g in w.stats.grown) if (w.stats.grown[g] > 2) ever.add(g);
    salty = Math.max(salty, w.stats.brined);
  }
  console.log(
    `   goal ${w.goal} of ${SHORE.goals.length}, grown ${ever.size} of ${w.kinds.length}, built ${(w.stats.built * 100).toFixed(0)}%, mangroves over ${(w.stats.swamp * 100).toFixed(0)}% of the tidal land, ${salty} on brine`,
  );
  assert(w.goal >= SHORE.goals.length - 1, 'the goals are within reach');
  assert(ever.size >= w.kinds.length - 1, 'missing: ' + w.kinds.map((k) => SPECIES[k].id).filter((g) => !ever.has(g)));
  assert(
    tiles.some((i) => w.elev[i] > bare[i] + 0.1),
    'mud has settled between the plants',
  );
  const where = (s, a) => mean(a, (i) => w.sp[SPECIES[id(s)].layer][i] === id(s) + 1);
  assert(where('cordgrass', w.salt) > where('redmangrove', w.salt) + 20, 'marsh by the sea, mangroves further in');
  assert(where('redmangrove', w.salt) > where('mangroveapple', w.salt) + 4, 'and the apples furthest up');
  const z = World.load(JSON.parse(JSON.stringify(w.save())));
  assert(z.bio === SHORE && z.goal === w.goal);
  assert(Math.abs(avg(z.salt) - avg(w.salt)) < 0.6 && Math.abs(avg(z.flood) - avg(w.flood)) < 2, 'with its salt and its tide');
  assert(
    tiles.every((i) => Math.abs(z.mud[i] - w.mud[i]) < 0.02),
    'and the land it has built',
  );
  for (const a of [w.temp, w.hum, w.water, w.soil, w.nitro, w.elev, w.salt]) assert(a.every(Number.isFinite));
}
// A packed save comes out as it went in, and much smaller
{
  const { Pack } = require('./pack.js'),
    w = new World(1, false, 'savanna');
  for (let t = 0; t < 40; t++) w.tick();
  const s = JSON.stringify(w.save()),
    p = Pack.pack(s);
  assert(Pack.unpack(p) === s && p.length * 2.5 < s.length, `${s.length} packed into ${p.length}`);
  assert(!/[\ud800-\udfff]/.test(p), 'nothing storage could mangle');
  const long = JSON.stringify(Array.from({ length: 90000 }, () => w.rand()).concat('“é', 'aaaaaaa'));
  assert.deepEqual(JSON.parse(Pack.unpack(Pack.pack(long))), JSON.parse(long), 'with a full book, and with other letters');
}
// Every goal can be put in the past: "You cooled 20% of the land"
{
  const done = new Set(
    require('fs')
      .readFileSync(__dirname + '/config.js', 'utf8')
      .match(/const DONE = \{([^}]*)\}/)[1]
      .match(/\w+(?=:)/g),
  );
  for (const b of Object.values(BIOMES)) for (const g of b.goals) assert(done.has(g.text.split(' ')[0]), g.text);
}
// The planet from space: barren with nothing done, lush with everything done, and every goal shows
{
  const { PLANET, planetOf, goalShare } = require('./planet.js'),
    bios = Object.values(BIOMES),
    all = bios.flatMap((b, n) => b.goals.map((_, g) => bios.map((_, m) => (m < n ? 1 : m === n ? (g + 1) / b.goals.length : 0))));
  let was = planetOf(bios.map(() => 0));
  assert(was.stage === 0 && !was.cloud && !was.lush && [...was.reach, ...was.spread].every((r) => !r));
  // Green only ever comes from a place that has been grown
  bios.forEach((_, n) => assert(planetOf(bios.map((_, m) => +(m !== n))).spread[n] === 0));
  for (const shares of all) {
    const now = planetOf(shares);
    for (const k of ['stage', 'cloud', 'lush', 'blue']) assert(now[k] >= was[k], `${k} never goes back`);
    assert(
      now.reach.every((r, n) => r >= was.reach[n] && now.spread[n] >= was.spread[n]) &&
        now.reach.some((r, n) => r > was.reach[n]),
      'every goal shows',
    );
    was = now;
  }
  assert(was.stage === PLANET.length - 1 && was.lush === 1);
  for (const b of bios) {
    const w = new World(1, false, b.id);
    assert(goalShare(b, w.goal) === 0 && goalShare(b, w.save().goal) === 0);
    w.goal = b.goals.length;
    assert(goalShare(b, w.goal) === 1 && goalShare(b, w.save().goal) === 1);
  }
}
console.log('ok');

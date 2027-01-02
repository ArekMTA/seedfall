/* Where seeds go: loose scatters, natural distances, and which plant you mean when you point at one. */
class Sower {
  pattern = null; // the scatter in hand. Set to null after sowing, so the next is dealt fresh.
  // A loose, lopsided scatter. Kept while you aim, so what you see is what you sow, then dealt again.
  deal(layer, size) {
    const l = layer,
      key = l + ',' + size;
    if (this.pattern?.[key]) return this.pattern[key];
    const R = SPAN[size],
      p = [],
      a0 = Math.random() * 6.28,
      a1 = Math.random() * 6.28;
    if (!R) p.push([rnd(0.12), rnd(0.12)]);
    else
      for (let n = 0; n < 700; n++) {
        const a = Math.random() * 6.28,
          d = Math.sqrt(Math.random()) * R * (0.86 + 0.13 * Math.sin(a * 2 + a0) + 0.09 * Math.sin(a * 3 + a1)),
          x = Math.cos(a) * d,
          z = Math.sin(a) * d,
          g = GAP[l] * (0.88 + Math.random() * 0.45);
        if (p.every((q) => Math.hypot(q[0] - x, q[1] - z) > g)) p.push([x, z]);
      }
    (this.pattern ||= {})[key] = p;
    return p;
  }
  // Metres from a point to the plant in one place of a tile
  far(world, l, i, x, z) {
    return Math.hypot(toX(world.px(l, i)) - x, toZ(world.py(l, i)) - z);
  }
  // The nearest plant to a point, in metres. l: only this layer. keep: only those this seed can't replace.
  nearest(world, x, z, l = -1, keep = -1) {
    let o = { d: 99, i: -1, l: 0 };
    nearby(toTX(x), toTY(z), l === 2 ? 3 : 2, (i) => {
      for (let q = 0; q < PLACES.length; q++) {
        if ((l >= 0 && PLACES[q] !== l) || !world.sp[q][i] || (keep >= 0 && world.room(keep, i))) continue;
        const d = this.far(world, q, i, x, z);
        if (d < o.d) o = { d, i, l: q };
      }
    });
    return o;
  }
  // Is there bare earth enough at a point for this seed? Its own kind likes some distance, other kinds need only a little,
  // and anything grows up through crust.
  open(world, k, x, z, size) {
    const l = SPECIES[k].layer,
      own = GAP[l] * (size ? 0.85 : 0.4),
      other = l === 2 ? own : [0.35, 0.8][l];
    let free = true;
    nearby(toTX(x), toTY(z), l === 2 ? 3 : 1, (i) => {
      for (let q = 0; q < PLACES.length; q++) {
        const o = world.sp[q][i] - 1;
        if (o < 0 || PLACES[q] !== l || (o !== k && (q === UNDER || k === 0))) continue;
        if (o !== k && SPECIES[o].stage < SPECIES[k].stage && world.placeIn(k, i) === q) continue; // it would give way
        if (this.far(world, q, i, x, z) < (o === k ? own : other)) free = false;
      }
      return !free;
    });
    return free;
  }
  // The same for several kinds at once: each gets its share of the scatter, so a mixed patch is no denser than any other
  mixed(world, kinds, size, x, z) {
    const o = [];
    kinds.forEach((k) => {
      const l = SPECIES[k].layer,
        same = kinds.filter((j) => SPECIES[j].layer === l),
        all = this.deal(l, size),
        mine = all.filter((_, n) => n % same.length === same.indexOf(k)).slice(0, Math.ceil(all.length / kinds.length));
      for (const s of this.spots(world, k, size, x, z, mine).slice(0, world.seeds[k]))
        if (!o.some((q) => q.i === s.i && SPECIES[q.k].layer === l)) o.push({ ...s, k });
    });
    return o;
  }
  // Where the seeds would go from here. A taken tile gives way to the nearest free one beside it.
  spots(world, seed, size, x, z, tries = this.deal(SPECIES[seed].layer, size)) {
    if (CLIMBS[seed]) {
      // Trunks, not ground: the one you point at, or all of them within the circle
      const on = [];
      nearby(toTX(x), toTY(z), Math.ceil(SPAN[size] / T) + 1, (i) => {
        if (!world.room(seed, i)) return;
        const d = this.far(world, 2, i, x, z);
        if (d < (size ? SPAN[size] : 1.7)) on.push({ i, d, x: world.px(2, i), y: world.py(2, i) });
      });
      return on.sort((a, b) => a.d - b.d).slice(0, size ? 99 : 1);
    }
    const o = [],
      taken = new Set();
    // A single seed finds the nearest gap, within a step of where you point
    if (!size)
      tries = [
        ...tries,
        ...[0.35, 0.7, 1.05].flatMap((d) => [0, 1, 2, 3, 4, 5].map((n) => [Math.cos(n + d * 3) * d, Math.sin(n + d * 3) * d])),
      ];
    for (const [ox, oz] of tries) {
      if (!size && o.length) break;
      const X1 = x + ox,
        Z1 = z + oz,
        u = toTX(X1),
        v = toTY(Z1),
        cell = (t, n) => clamp((t * FINE) | 0, n * FINE, n * FINE + FINE - 1); // the fine cell of tile n nearest to t
      let best = null,
        bd = 0.56;
      nearby(u, v, 1, (i, a, b) => {
        if (taken.has(i) || !world.room(seed, i) || world.bed[cell(v, b) * FW + cell(u, a)]) return;
        const p = clamp(u, a + 0.03, a + 0.97),
          q = clamp(v, b + 0.03, b + 0.97),
          d = Math.hypot(p - u, q - v);
        if (d < bd) [bd, best] = [d, { i, x: p, y: q }];
      });
      if (!best) continue;
      const bx = toX(best.x),
        bz = toZ(best.y);
      if (Math.hypot(bx, bz) < 3 || !this.open(world, seed, bx, bz, size)) continue;
      taken.add(best.i);
      o.push(best);
    }
    return o;
  }
  // Every plant with something you have room for: { l, i, x, z, on: within reach of the ring, food: it has food and no seeds }
  ripe(world) {
    const o = [];
    for (let l = 0; l < PLACES.length; l++)
      for (let i = 0; i < N; i++) {
        if (world.ripe[l][i] < 1 && world.set[l][i] < 1) continue;
        const has = world.offers(l, i);
        if (has) o.push({ l, i, x: toX(world.px(l, i)), z: toZ(world.py(l, i)), on: false, food: has === 2 });
      }
    return o;
  }
  // What floats over the ground with the seed finder in hand: every seed of one kind that lies there
  lost(world, k) {
    return world.lying(k).map((e) => ({ ...e, x: toX(e.x), z: toZ(e.y), seed: e, on: false }));
  }
  // What the remove tool would take: the plant you point at, or everything within reach of the ring
  pickings(world, size, x, z, i) {
    this.only = -1;
    const R = SPAN[size],
      o = [];
    if (!R) {
      const n = this.nearest(world, x, z);
      if (world.wall[i]) return [i];
      this.only = n.l; // just the one you point at
      return n.d < 1.3 ? [n.i] : [];
    }
    nearby(toTX(x), toTY(z), Math.ceil(R / T) + 1, (j, a, b) => {
      let d = world.wall[j] ? Math.hypot(toX(a + 0.5) - x, toZ(b + 0.5) - z) : 99;
      for (let l = 0; l < PLACES.length; l++) if (world.sp[l][j]) d = Math.min(d, this.far(world, l, j, x, z));
      if (d < R) o.push(j);
    });
    return o;
  }
}

/* Where seeds go: loose scatters, natural distances, and which plant you mean when you point at one. */
class Sower {
  pattern = null; // the scatter in hand. Set to null after sowing, so the next is dealt fresh.
  // A loose, lopsided scatter. Kept while you aim, so what you see is what you sow, then dealt again.
  deal(layer, size) {
    const l = layer,
      key = l + ',' + size;
    if (this.pattern?.key === key) return this.pattern;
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
    return (this.pattern = Object.assign(p, { key }));
  }
  // The nearest plant to a point, in metres. l: only this layer. keep: only those this seed can't replace.
  nearest(world, x, z, l = -1, keep = -1) {
    const tx = Math.floor(toTX(x)),
      ty = Math.floor(toTY(z)),
      R = l === 2 ? 3 : 2,
      o = { d: 99, i: -1, l: 0 };
    for (let b = Math.max(0, ty - R); b <= Math.min(H - 1, ty + R); b++)
      for (let a = Math.max(0, tx - R); a <= Math.min(W - 1, tx + R); a++) {
        const i = b * W + a;
        for (let q = 0; q < PLACES.length; q++) {
          if ((l >= 0 && PLACES[q] !== l) || !world.sp[q][i] || (keep >= 0 && world.room(keep, i))) continue;
          const d = Math.hypot(toX(world.px(q, i)) - x, toZ(world.py(q, i)) - z);
          if (d < o.d) {
            o.d = d;
            o.i = i;
            o.l = q;
          }
        }
      }
    return o;
  }
  // Is there bare earth enough at a point for this seed? Its own kind likes some distance, other kinds need only a little,
  // and anything grows up through crust.
  open(world, k, x, z, size) {
    const l = SPECIES[k].layer,
      own = GAP[l] * (size ? 0.85 : 0.4),
      other = l === 2 ? own : [0.35, 0.8][l],
      tx = Math.floor(toTX(x)),
      ty = Math.floor(toTY(z)),
      R = l === 2 ? 3 : 1;
    for (let b = Math.max(0, ty - R); b <= Math.min(H - 1, ty + R); b++)
      for (let a = Math.max(0, tx - R); a <= Math.min(W - 1, tx + R); a++) {
        const i = b * W + a;
        for (let q = 0; q < PLACES.length; q++) {
          const o = world.sp[q][i];
          if (!o || PLACES[q] !== l || (o - 1 !== k && (q === UNDER || k === 0))) continue;
          if (o - 1 !== k && SPECIES[o - 1].stage < SPECIES[k].stage && world.placeIn(k, i) === q) continue; // it would give way
          if (Math.hypot(toX(world.px(q, i)) - x, toZ(world.py(q, i)) - z) < (o - 1 === k ? own : other)) return false;
        }
      }
    return true;
  }
  // Where the seeds would go from here. A taken tile gives way to the nearest free one beside it.
  spots(world, seed, size, x, z) {
    const l = SPECIES[seed].layer,
      o = [],
      taken = new Set();
    let tries = this.deal(l, size);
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
        tx = Math.floor(u),
        ty = Math.floor(v);
      let best = null,
        bd = 0.56;
      for (let b = ty - 1; b <= ty + 1; b++)
        for (let a = tx - 1; a <= tx + 1; a++) {
          const i = b * W + a;
          if (
            a < 0 ||
            b < 0 ||
            a >= W ||
            b >= H ||
            taken.has(i) ||
            !world.room(seed, i) ||
            world.bed[
              clamp((v * FINE) | 0, b * FINE, b * FINE + FINE - 1) * FW + clamp((u * FINE) | 0, a * FINE, a * FINE + FINE - 1)
            ]
          )
            continue;
          const p = clamp(u, a + 0.03, a + 0.97),
            q = clamp(v, b + 0.03, b + 0.97),
            d = Math.hypot(p - u, q - v);
          if (d < bd) {
            bd = d;
            best = { i, x: p, y: q };
          }
        }
      if (!best) continue;
      const bx = toX(best.x),
        bz = toZ(best.y);
      if (Math.hypot(bx, bz) < 3 || !this.open(world, seed, bx, bz, size)) continue;
      taken.add(best.i);
      o.push(best);
    }
    return o;
  }
  // Ripe plants close to you (`by`), but none whose pouch is already full: { l, i, x, z, on: within reach of the ring }
  ripe(world, size, x, z, by) {
    const o = [],
      R = SPAN[size],
      tx = toTX(by.x) | 0,
      ty = toTY(by.z) | 0,
      r = Math.ceil(NEAR / T) + 1;
    for (let b = Math.max(0, ty - r); b <= Math.min(H - 1, ty + r); b++)
      for (let a = Math.max(0, tx - r); a <= Math.min(W - 1, tx + r); a++) {
        const i = b * W + a;
        for (let l = 0; l < PLACES.length; l++) {
          if (world.ripe[l][i] < 1) continue;
          const k = world.sp[l][i] - 1;
          if (k < 0 || world.seeds[k] >= SPECIES[k].seed.most) continue;
          const px = toX(world.px(l, i)),
            pz = toZ(world.py(l, i));
          if (Math.hypot(px - by.x, pz - by.z) > NEAR) continue;
          o.push({ l, i, x: px, z: pz, on: Math.hypot(px - x, pz - z) < R });
        }
      }
    return o;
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
    const tx = toTX(x) | 0,
      ty = toTY(z) | 0,
      r = Math.ceil(R / T) + 1;
    for (let b = Math.max(0, ty - r); b <= Math.min(H - 1, ty + r); b++)
      for (let a = Math.max(0, tx - r); a <= Math.min(W - 1, tx + r); a++) {
        const j = b * W + a;
        let d = world.wall[j] ? Math.hypot(toX(a + 0.5) - x, toZ(b + 0.5) - z) : 99;
        for (let l = 0; l < PLACES.length; l++)
          if (world.sp[l][j]) d = Math.min(d, Math.hypot(toX(world.px(l, j)) - x, toZ(world.py(l, j)) - z));
        if (d < R) o.push(j);
      }
    return o;
  }
}

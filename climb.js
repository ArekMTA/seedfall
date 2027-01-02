/* Climbers: vines you plant against the trunk of a tree. Each form of each tree that can hold one has its own model of the vine, made by
   feeling for the bark of that very tree, so it follows every bend, flare and buttress. It is drawn in the same place, size and lean as
   the tree, which makes the two one plant, and it climbs as it grows. */
const Climb = {
  // Two more things than PICKED has. aSpine: the middle of the stem at each corner, and how far up the vine that is. aGrown: how far this one has come
  HEAD: 'attribute vec4 aSpine;attribute float aGrown;\n',
  place: (head) =>
    head.replace('(position+aAt*aGone', '(mix(position+aAt*aGone,aSpine.xyz,smoothstep(aGrown-.045,aGrown,aSpine.w))'),
  // How far it is from the middle of a trunk to its bark, along a level line. Anything past `most` is a buttress or another stem
  feel(tris, x, y, z, dx, dz, most) {
    let far = 0,
      past = false;
    for (let t = 0; t < tris.length; t += 9) {
      const ax = tris[t] - x,
        ay = tris[t + 1] - y,
        az = tris[t + 2] - z,
        ux = tris[t + 3] - tris[t],
        uy = tris[t + 4] - tris[t + 1],
        uz = tris[t + 5] - tris[t + 2],
        vx = tris[t + 6] - tris[t],
        vy = tris[t + 7] - tris[t + 1],
        vz = tris[t + 8] - tris[t + 2],
        px = -dz * vy,
        py = dz * vx - dx * vz,
        pz = dx * vy,
        det = ux * px + uy * py + uz * pz;
      if (Math.abs(det) < 1e-9) continue;
      const a = -(ax * px + ay * py + az * pz) / det;
      if (a < 0 || a > 1) continue;
      const qx = -(ay * uz - az * uy),
        qy = -(az * ux - ax * uz),
        qz = -(ax * uy - ay * ux),
        b = (dx * qx + dz * qz) / det;
      if (b < 0 || a + b > 1) continue;
      const d = (vx * qx + vy * qy + vz * qz) / det;
      if (d <= 0) continue;
      if (d > most) past ||= d < most * 2.5;
      else far = Math.max(far, d);
    }
    return { far, past };
  },
  // The wood of a tree model below a height, as loose triangles
  wood(shape, top) {
    const { position: p, aK: k } = shape.attributes,
      { array: at } = shape.index,
      o = [];
    for (let t = 0; t < at.length; t += 3) {
      if (k.getX(at[t]) !== 1 || Math.min(p.getY(at[t]), p.getY(at[t + 1]), p.getY(at[t + 2])) > top) continue;
      for (let n = 0; n < 3; n++) o.push(p.getX(at[t + n]), p.getY(at[t + n]), p.getZ(at[t + n]));
    }
    return o;
  },
  // The middle and thickness of a trunk at a height
  core(bole, y) {
    let n = 1;
    while (n < bole.length - 1 && bole[n][1] < y) n++;
    const a = bole[n - 1],
      b = bole[n],
      t = clamp((y - a[1]) / (b[1] - a[1] || 1));
    return [0, 2, 3].map((c) => mix(a[c], b[c], t));
  },
  // A smooth, pointed leaf that arches out and hangs, folded a little along the middle
  leaf(g, x, y, z, a, len, wid, c, pale) {
    const rows = g.q === 1 ? 4 : 2,
      ca = Math.cos(a),
      sa = Math.sin(a),
      o = [];
    let pitch = 0.75,
      X = 0,
      Y = 0;
    for (let i = 0; i <= rows; i++) {
      const t = i / rows,
        w = (wid / 2) * Math.sin(Math.PI * Math.min(1, 0.1 + t * 0.9) ** 0.8);
      if (i) {
        pitch -= 1.9 / rows;
        X += (Math.cos(pitch) * len) / rows;
        Y += (Math.sin(pitch) * len) / rows;
      }
      const nx = Math.max(0.25, -Math.sin(pitch)),
        ny = Math.max(0.2, Math.cos(pitch));
      o.push(
        [-1, 0, 1].map((s) =>
          g.v(
            x + ca * X - sa * w * s,
            y + Y + Math.abs(s) * w * 0.3,
            z + sa * X + ca * w * s,
            ca * nx + sa * s * 0.45,
            ny,
            sa * nx - ca * s * 0.45,
            s ? c : pale,
            g.solid[0],
            g.solid[1],
            4,
            0.35 * t,
            mix(0.7, 1, t),
          ),
        ),
      );
      if (i) for (const s of [0, 1]) g.i.push(o[i - 1][s], o[i][s], o[i - 1][s + 1], o[i - 1][s + 1], o[i][s], o[i][s + 1]);
    }
  },
  // The vine for one form of a tree. Its dice are the same at every distance
  vine(shape, q, v, seed) {
    const g = new PlantGeo(rng(seed + v), q, rng(seed * 3 + v * 11), v),
      spine = [],
      // Everything f makes belongs to one point of the stem, and comes up when the vine gets there
      on = (c, t, f) => {
        const from = g.at;
        f();
        for (let j = from; j < g.at; j++) spine[j] = [...c, t];
      },
      reach = (b) => Math.min(b.at(-1)[1] * 0.97, 7.6),
      stout = shape.boles.reduce((a, b) => (b[0][3] > a[0][3] ? b : a)),
      boles = [stout, ...shape.boles.filter((b) => b !== stout).sort((a, b) => reach(b) - reach(a))], // the stoutest stem, and then the tallest
      top = Math.max(...boles.map(reach)),
      tris = Climb.wood(shape, top + 0.6),
      greens = C('#62b04c', '#8fd163', '#c6ee88'),
      stem = C('#7fb04f', '#a3cf66'),
      strands = g.of(4, 5, 4, 5, 4, 5) + (boles.length > 2 ? 2 : 0),
      turn = g.dice(0, 6.28),
      taken = [];
    for (let m = 0; m < strands; m++) {
      // Every other one takes a stem of its own, where there are more
      const bole = boles[m % 2 ? ((m + 1) / 2) % boles.length : 0],
        high = reach(bole) * (m ? g.dice(0.7, 1) : 1),
        sway = [g.dice(0.16, 0.3), g.dice(2.2, 3.6), g.dice(0, 6.28), g.dice(-0.5, 0.5)],
        bend = (t) => sway[0] * Math.sin(t * sway[1] * 2 + sway[2]) + sway[3] * t,
        touch = (a, y) => {
          const [x, z, r] = Climb.core(bole, y),
            dx = Math.cos(a),
            dz = Math.sin(a),
            { far, past } = Climb.feel(tris, x, y, z, dx, dz, r * 1.7 + 0.08);
          return { x, z, dx, dz, r: far || r, past };
        };
      // The side with the least in the way, and not where another strand already is
      let a0 = 0,
        least = 1e9;
      for (let n = 0; n < 24; n++) {
        const a = turn + m * 2.4 + n * 0.2618;
        let bad = n * 0.04;
        for (const [on, b] of taken)
          if (on === bole) bad += 3 * Math.max(0, 0.9 - Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))));
        for (let t = 0.04; t < 1; t += 0.16) bad += touch(a + bend(t), t * high).past;
        if (bad < least) [least, a0] = [bad, a];
      }
      taken.push([bole, a0]);
      const N1 = q === 1 ? Math.ceil(high / 0.16) : q > 0.2 ? Math.ceil(high / 0.5) : Math.ceil(high / 1),
        thick = g.dice(0.036, 0.05) * (q < 1 ? 1.25 : 1),
        P = [],
        at = (t) => {
          const y = 0.02 + t * high,
            a = a0 + bend(t),
            o = touch(a, y),
            R = o.r + thick * 0.7 + Math.max(0, 0.03 - t) * 8;
          return [o.x + o.dx * R, y, o.z + o.dz * R, a];
        };
      for (let j = 0; j <= N1; j++) P.push([...at(j / N1).slice(0, 3), thick * (1 - 0.45 * (j / N1))]);
      // Rough bark makes it jump about: even it out, but never into the wood
      const ring = (q < 1 ? 4 : 6) + 1,
        from = g.at;
      g.tube(P, ring - 1, (t) => tint(stem[0], stem[1], t), { kind: 2, ao: [0.7, 0.95] });
      for (let j = from; j < g.at; j++) {
        const n = ((j - from) / ring) | 0;
        spine[j] = [...P[n].slice(0, 3), (n / N1) * (high / top)];
      }
      // Leaves in two ranks, held flat to either side
      const leaves = Math.ceil((high / 0.15) * (q === 1 ? 1 : q > 0.2 ? 0.34 : 0.14)),
        big = q === 1 ? 1 : q > 0.2 ? 1.6 : 2.3;
      for (let j = 1; j <= leaves; j++) {
        const t = j / leaves,
          [x, y, z, a] = at(t),
          side = j % 2 ? 1 : -1;
        on([x, y, z], t * (high / top), () =>
          Climb.leaf(
            g,
            x,
            y,
            z,
            a + side * g.rand(0.2, 0.8),
            g.rand(0.42, 0.62) * Math.sqrt(big),
            0.19 * big,
            greens[(j + m) % 2],
            greens[2],
          ),
        );
      }
      if (q < 0.2) continue;
      // Green pods in bunches, and a few pale flowers between them
      for (let n = 0; n < 3; n++) {
        const t = 0.18 + n * 0.25 + m * 0.03,
          [x, y, z, a] = at(t);
        on([x, y, z], t * (high / top), () =>
          g.crop(x, y, z, () => {
            for (let j = 0; j < g.many(7); j++) {
              const b = a + (j - 3) * 0.2,
                d = 0.05 + (j % 3) * 0.03;
              g.tube(
                [
                  [x + Math.cos(b) * d * 0.4, y - 0.01, z + Math.sin(b) * d * 0.4, 0.011],
                  [x + Math.cos(b) * d, y - 0.16, z + Math.sin(b) * d, 0.019],
                  [x + Math.cos(b) * d * 1.25, y - g.rand(0.3, 0.46), z + Math.sin(b) * d * 1.25, 0.011],
                ],
                4,
                col(j % 3 ? '#93b94e' : '#5b3f26'),
                { kind: 2 },
              );
            }
          }),
        );
        const u = t + 0.09,
          [X, Y, Z, b] = at(u);
        on([X, Y, Z], u * (high / top), () => {
          for (let j = 0; j < 3; j++)
            g.stand(X, Y, Z, b + j * 0.9 - 0.9, 0.24, 0.24, 0.8, CELLS.trumpet, col('#fbf6c4'), {
              kind: 3,
              droop: 0.2,
              seg: 2,
              ao: 1,
            });
        });
      }
    }
    const out = g.done();
    out.setAttribute('aSpine', new THREE.BufferAttribute(new Float32Array(spine.flat()), 4));
    out.tall = top;
    return out;
  },
};

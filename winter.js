/* Winter coats. Every plant that grows where there is a winter has a second model: the same plant under snow. `winterCoat` makes it from
   the finished shape, whatever that is. Rounded pillows lie on the leaves that face the sky, and ridges along the upper side of the wood.
   A plant that drops its leaves keeps only its branches. Each piece of snow knows the spot it starts from and how much snow it takes
   to appear (aSnow), so a plant whitens piece by piece, and clears the same way. Kind 8 is snow. */
const COAT = new THREE.Color(0.72, 0.78, 0.87); // as SNOW in the shaders
const LAID = `
attribute vec4 aSnow;
// How far a piece of snow has settled, for a plant standing at root
float laid(vec3 root,float from){return from<.001||uCold<.5?1.:smoothstep(from,from+.34,snowAt(root));}
`;
/* Leaves that drop in winter. Each card goes at its own moment: its colour is as good as a number drawn for it. */
const LEAFLESS = (place) =>
  `if(uBare*uDrop>.01&&(aK.x<.5||aK.x>2.5&&aK.x<3.5||aK.x>6.5&&aK.x<7.5)&&uBare*uDrop>(aK.x>6.5?.4:fract(dot(color,vec3(91.7,37.3,53.1))*7.)))${place};`;

function winterCoat(shape, { l, q, drop = 0, seed = 1, fine = 1 }) {
  const r = rng(seed),
    from = Object.fromEntries(['position', 'normal', 'color', 'uv', 'aK', 'aAt'].map((n) => [n, shape.attributes[n]?.array])),
    { position: P, normal: Nn, aK: K } = from,
    size = P.length / 3,
    I = shape.index.array,
    out = Object.fromEntries(Object.entries(from).map(([n, a]) => [n, a && Array.from(a)])),
    snow = new Array(size * 4).fill(0),
    index = [];
  // Leaves that will fall come first, so that in deep winter drawing can start after them
  const falls = (i) => drop >= 1 && (K[I[i] * 3] === 0 || K[I[i] * 3] === 3 || K[I[i] * 3] === 7);
  for (let i = 0; i < I.length; i += 3) if (falls(i)) index.push(I[i], I[i + 1], I[i + 2]);
  const leaves = index.length;
  for (let i = 0; i < I.length; i += 3) if (!falls(i)) index.push(I[i], I[i + 1], I[i + 2]);
  const add = (x, y, z, nx, ny, nz, c, kind, sway, ao, home, when) => {
    const d = Math.hypot(nx, ny, nz) || 1;
    out.position.push(x, y, z);
    out.normal.push(nx / d, ny / d, nz / d);
    out.color.push(c.r, c.g, c.b);
    out.uv.push(0.125, 0.125);
    out.aK.push(kind, sway, ao);
    out.aAt?.push(0, 0, 0);
    if (home) snow.push(home[0] - x, home[1] - y, home[2] - z, when);
    else snow.push(0, 0, 0, 0);
    return out.position.length / 3 - 1;
  };
  const coarse = q === 1 ? 1 : q > 0.2 ? 1.5 : 2.2,
    thick = [0.012, 0.02, 0.06][l];

  // Ridges: the upper side of every branch again, lifted a little where it lies flat
  if (q > 0.2 || drop >= 1) {
    const copy = new Map(),
      lift = (v) => {
        if (copy.has(v)) return copy.get(v);
        const [x, y, z] = [P[v * 3], P[v * 3 + 1], P[v * 3 + 2]],
          [nx, ny, nz] = [Nn[v * 3], Nn[v * 3 + 1], Nn[v * 3 + 2]],
          up = smooth(0.15, 0.7, ny) * thick * (0.7 + r() * 0.7),
          at = [x - nx * 0.01, y - 0.01, z - nz * 0.01],
          n = add(
            x + nx * 0.006,
            y + up + 0.004,
            z + nz * 0.006,
            nx,
            ny + 0.5,
            nz,
            COAT,
            8,
            K[v * 3 + 1],
            1,
            at,
            0.14 + r() * 0.3,
          );
        copy.set(v, n);
        return n;
      };
    for (let i = 0; i < I.length; i += 3) {
      const t = [I[i], I[i + 1], I[i + 2]];
      if (t.some((v) => K[v * 3] !== 1 || Nn[v * 3 + 1] < 0.1) || t.reduce((a, v) => a + Nn[v * 3 + 1], 0) < 1.1) continue;
      // Thin twigs carry none: it would only be a white line
      const edge = (a, b) => Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2]);
      if (Math.min(edge(t[0], t[1]), edge(t[1], t[2]), edge(t[2], t[0])) < [0.006, 0.01, 0.028][l]) continue;
      index.push(...t.map(lift));
    }
  }

  // Pillows: the land over the leaves is cut into blocks, and each block open to the sky carries one
  if (drop < 1) {
    const most = q === 1 ? [26, 40, 170][l] : q > 0.2 ? [9, 15, 55][l] : [4, 6, 20][l] / fine;
    let g = [0.15, 0.19, 0.46][l] * coarse * fine,
      picks;
    do {
      const columns = new Map();
      for (let v = 0; v < size; v++) {
        const k = K[v * 3],
          y = P[v * 3 + 1];
        if (k === 1 || k > 4.5 || y < 0.02) continue;
        const key = `${Math.round(P[v * 3] / g)},${Math.round(P[v * 3 + 2] / g)}`,
          floor = Math.floor(y / g);
        if (!columns.has(key)) columns.set(key, new Map());
        const c = columns.get(key);
        if (!c.has(floor)) c.set(floor, { n: 0, x: 0, z: 0, y: 0, top: -9, sway: 0, floor });
        const b = c.get(floor);
        b.n++;
        b.x += P[v * 3];
        b.y += y;
        b.z += P[v * 3 + 2];
        b.top = Math.max(b.top, y);
        b.sway += K[v * 3 + 1];
      }
      picks = [];
      for (const c of columns.values()) {
        let above = 1e9;
        for (const b of [...c.values()].sort((a, b) => b.floor - a.floor)) {
          const open = above - b.floor;
          above = b.floor;
          if (open > 2.5) picks.push({ ...b, k: open > 1e6 ? 1 : 0.78 });
        }
      }
      const mean = picks.reduce((a, b) => a + b.n, 0) / (picks.length || 1);
      picks = picks.filter((b) => b.n > mean * 0.3);
      for (const b of picks) b.k *= clamp(0.55 + (0.45 * b.n) / mean, 0.6, 1.15);
      g *= 1.14;
    } while (picks.length > most);
    g /= 1.14;
    const mid = [0, 0];
    for (const b of picks) {
      mid[0] += b.x / b.n / picks.length;
      mid[1] += b.z / b.n / picks.length;
    }
    for (const b of picks) {
      const x = b.x / b.n,
        z = b.z / b.n,
        y = b.top * 0.55 + (b.y / b.n) * 0.45,
        R = g * b.k * (0.66 + r() * 0.3),
        h = R * (0.42 + r() * 0.16) * fine,
        when = 0.13 + r() * 0.42,
        sway = (b.sway / b.n) * 0.5,
        home = [x, y - h * 0.7, z],
        seg = q === 1 ? [6, 7, 7][l] : 5,
        turn = r() * 6.28,
        // It hangs over on the outside, where the boughs bend down
        out2 = [x - mid[0], z - mid[1]],
        far = Math.hypot(...out2) || 1,
        tip = add(x, y + h * 0.75, z, 0, 1, 0, COAT, 8, sway, 1, home, when),
        rings = [
          [0.62, 0.48],
          [1, -0.3],
        ].map(([w, up], j) =>
          Array.from({ length: seg }, (_, i) => {
            const a = turn + (i / seg) * 6.283,
              k = R * w * (0.82 + r() * 0.36),
              [cx, cz] = [Math.cos(a), Math.sin(a)],
              hang = Math.max(0, (cx * out2[0] + cz * out2[1]) / far) * smooth(0.1, 0.9, far / (g * 3)) * R * 0.5 * w;
            return add(
              x + cx * k,
              y + h * up - hang,
              z + cz * k,
              cx * (j ? 1.1 : 0.55),
              j ? 0.55 : 1,
              cz * (j ? 1.1 : 0.55),
              COAT,
              8,
              sway,
              j ? 0.82 : 1,
              home,
              when,
            );
          }),
        );
      for (let i = 0; i < seg; i++) {
        const j = (i + 1) % seg,
          [a, b2] = rings;
        index.push(tip, a[j], a[i], a[i], a[j], b2[i], a[j], b2[j], b2[i]);
      }
    }
  }

  const coat = new THREE.BufferGeometry();
  for (const [n, a] of Object.entries(out))
    if (a) coat.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), n === 'uv' ? 2 : 3));
  coat.setAttribute('aSnow', new THREE.BufferAttribute(new Float32Array(snow), 4));
  if (shape.attributes.aGone) coat.setAttribute('aGone', shape.attributes.aGone); // both models read how much was picked from one list
  coat.setIndex(new THREE.BufferAttribute(out.position.length > 196605 ? new Uint32Array(index) : new Uint16Array(index), 1));
  coat.leaves = leaves;
  return coat;
}

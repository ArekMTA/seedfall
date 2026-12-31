/* The land's measurements as colours, for scanning the ground and for the map. */
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rampLUT = (cols) => {
  const c = cols.map(hex),
    out = new Uint8Array(256 * 3);
  for (let i = 0; i < 256; i++) {
    const t = (i / 255) * (c.length - 1),
      a = Math.min(c.length - 2, t | 0);
    for (let k = 0; k < 3; k++) out[i * 3 + k] = c[a][k] + (c[a + 1][k] - c[a][k]) * (t - a);
  }
  return out;
};
// The lowest and highest values a layer is drawn for. Some places have their own
const spanOf = (L, bio) => bio.span?.[L.id] || [L.min, L.max];
const FIT_RAMP = ['#7c2350', '#c4697a', '#ecc794', '#a5c65b', '#2c7d3a'];
const LAYERS = [MIX, ...FACTORS, TEXTURE, BREW, MOSS, BANK, GROUNDWATER, HEIGHT, GRIP];
const LUT = Object.fromEntries([...LAYERS.map((l) => [l.id, rampLUT(l.ramp)]), ['fit', rampLUT(FIT_RAMP)]]);
const RGB = [0, 0, 0],
  blendRGB = (a, b, t) => {
    for (let k = 0; k < 3; k++) RGB[k] = a[k] + (b[k] - a[k]) * t;
    return RGB;
  },
  MIXC = MIX.ramp.map(hex);
const TEXC = TEXTURE.ramp.map(hex);
function textureRGB(w, i) {
  const c = clamp(w.clay[i] / 60),
    s = clamp(w.silty[i] / 60) * (1 - c);
  for (let k = 0; k < 3; k++) RGB[k] = TEXC[0][k] * (1 - c - s) + TEXC[1][k] * s + TEXC[2][k] * c;
  return RGB;
}
function mixRGB(w, i) {
  const r = w.rock[i] / 100,
    o = clamp(w.soil[i] / 60);
  blendRGB(MIXC[1], MIXC[0], r);
  return blendRGB(RGB.slice(), MIXC[2], o);
}

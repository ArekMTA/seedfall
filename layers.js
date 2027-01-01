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
// For colour-blind eyes: one run from light to dark, blue against yellow, which every kind of colour vision can read
const CLEAR = ['#fee838', '#bcaf6f', '#7d7c78', '#434e6c', '#00224e'],
  CLEAR_FIT = [
    ['4+', '#00224e'],
    ['3', '#434e6c'],
    ['2', '#8a8983'],
    ['1', '#c9b866'],
    ['0', '#ffe838', '#fffbd0'],
  ],
  CLEAR_TEXTURE = ['#f2cf7c', '#8f969c', '#1f3f86'];
/* The scan for the seed in hand, in five steps: four or more things to fix before it could live there, then three, two, one and none.
   Ground with nothing to fix gets greener the better the plant would do. */
const FIT = [
    ['4+', '#4f2058'],
    ['3', '#b23a66'],
    ['2', '#e2702c'],
    ['1', '#ffe27c'],
    ['0', '#74b84a', '#1f6a34'],
  ],
  fitAt = (w, k, i) => {
    const n = w.lacks(k, i);
    return n ? Math.max(0, 4 - n) * 0.2 + 0.1 : 0.805 + 0.195 * clamp((w.fit(k, i) - FATAL) / (1 - FATAL));
  },
  CLIFF_TONE = [92, 86, 92]; // cliffs and deep water: nothing can be planted there, so there is nothing to fix
const LAYERS = [MIX, ...FACTORS, TEXTURE, BREW, MOSS, SNOWFALL, BANK, GROUNDWATER, HEIGHT, GRIP];
const LUT = { fit: new Uint8Array(256 * 3) },
  TEXC = [];
let clearer = false;
const fitSteps = () => (clearer ? CLEAR_FIT : FIT),
  // The colours a layer is drawn in. The soil layers blend three of their own
  rampOf = (l) => (!clearer || l === MIX ? l.ramp : l === TEXTURE ? CLEAR_TEXTURE : CLEAR);
function scanColours(on) {
  clearer = on;
  for (const l of LAYERS) LUT[l.id] = rampLUT(rampOf(l));
  TEXC.splice(0, 3, ...rampOf(TEXTURE).map(hex));
  fitSteps().forEach(([, ...c], n) => {
    const part = rampLUT([c[0], c.at(-1)]),
      at = (k) => Math.round((k * 256) / FIT.length);
    for (let i = at(n); i < at(n + 1); i++)
      LUT.fit.set(part.subarray(Math.floor(((i - at(n)) / (at(n + 1) - at(n) - 1)) * 255) * 3).subarray(0, 3), i * 3);
  });
}
scanColours(false);
const RGB = [0, 0, 0],
  blendRGB = (a, b, t) => {
    for (let k = 0; k < 3; k++) RGB[k] = a[k] + (b[k] - a[k]) * t;
    return RGB;
  },
  MIXC = MIX.ramp.map(hex);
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

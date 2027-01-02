/* How alive the whole planet looks from space. Each place counts for the share of its goals that are met, so five finished
   places add up to 5. The stages below say what the planet has become by then, and it drifts from one into the next.
   cloud: how much of the sky they fill. lush: how far past its own land the green of each place has
   spread. All green starts at a place you have grown, and there is none before that.
   blue: thicker air, deeper seas and smaller ice caps. */
const PLANET = [
  { at: 0, name: 'Barren', say: 'Ice at the poles, a few shallow seas, and dust.', cloud: 0, lush: 0, blue: 0 },
  { at: 0.3, name: 'First green', say: 'One small patch that was not there before.', cloud: 0.03, lush: 0, blue: 0.06 },
  { at: 0.8, name: 'Taking hold', say: 'The patch has edges now, and they move.', cloud: 0.12, lush: 0.03, blue: 0.16 },
  { at: 1.4, name: 'First clouds', say: 'Something white drifts over the seas.', cloud: 0.24, lush: 0.1, blue: 0.34 },
  { at: 2.1, name: 'Green shores', say: 'The green follows the coasts and rivers outward.', cloud: 0.34, lush: 0.2, blue: 0.55 },
  { at: 3.3, name: 'Living world', say: 'The green patches have found each other.', cloud: 0.42, lush: 0.38, blue: 0.78 },
  { at: 5, name: 'Lush', say: 'From up here you would think it had always been like this.', cloud: 0.48, lush: 1, blue: 1 },
];
// How many of its goals a place has met, 0 to 1. goal: the one it is on, by its number or by its name as in a save
const goalShare = (bio, goal) => {
  const all = bio.goals.length,
    n = typeof goal === 'number' ? goal : bio.goals.findIndex((g) => g.id === goal);
  return n < 0 ? (goal === 'done' ? 1 : 0) : Math.min(1, n / all);
};
// shares: one for each place, in the order of BIOMES
function planetOf(shares) {
  const life = shares.reduce((t, v) => t + v, 0),
    n = PLANET.findLastIndex((s) => life >= s.at - 1e-6),
    a = PLANET[n],
    b = PLANET[n + 1] || a,
    k = b === a ? 0 : (life - a.at) / (b.at - a.at),
    at = (key) => a[key] + (b[key] - a[key]) * k,
    // How far its own kind of green goes, as a distance on a ball of radius 1. Every other place that comes alive carries it further
    reach = shares.map((v) => (v ? 0.06 + v * (0.15 + 0.09 * (life - v)) : 0));
  return {
    stage: n,
    shares,
    reach,
    spread: reach.map((r, n) => r + shares[n] * at('lush') * 2.6), // and the plain green beyond that, in the end all the way round
    cloud: at('cloud'),
    lush: at('lush'),
    blue: at('blue'),
  };
}
if (typeof module !== 'undefined') module.exports = { PLANET, planetOf, goalShare };

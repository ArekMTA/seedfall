/* One picture of the planet a month, always from the same place and in the same light, to be played back later.
   The album is stored apart from the planet, so it can never put a planet at risk. */
class Album {
  static W = 432;
  static H = 243;
  static MOST = 30; // then every other picture goes, and they are taken half as often
  constructor(studio, ground) {
    Object.assign(this, { studio, ground, pics: [], gap: 1, last: -1e9 });
    this.camera = new THREE.PerspectiveCamera(46, Album.W / Album.H, 6, 1900);
    this.canvas = Object.assign(document.createElement('canvas'), { width: Album.W, height: Album.H });
  }
  // The album of the planet now loaded. Its view is chosen from the land itself, so it is the same every time.
  open(world, saved) {
    const ok = Array.isArray(saved?.pics) && saved.seed === world.seed && saved.pics.every(([w]) => w <= world.week);
    this.pics = ok ? saved.pics : [];
    this.gap = ok ? (saved.monthly ? saved.gap : Math.max(1, Math.round((saved.gap * 48) / MONTH))) : 1; // it was once 48 steps to a picture
    this.seed = world.seed;
    this.want = null;
    if (this.snap) this.snap.fence = null;
    const h = (x, z) => ground0(world, x, z);
    let most = -1e9;
    for (let n = 0; n < 16; n++) {
      const a = (n / 16) * TAU,
        x = Math.sin(a) * 52,
        z = Math.cos(a) * 52,
        y = h(0, 0) + 37; // above the tallest trees
      let clear = y - h(x, z) - 6; // room over the land it stands on
      for (let t = 0.1; t < 0.95; t += 0.05) clear = Math.min(clear, mix(y, h(0, 0) + 2, t) - h(x * (1 - t), z * (1 - t)));
      const score = Math.min(clear, 1.5) * 10 + Math.cos(a - 0.7); // of the clear views, the one nearest the south-east
      if (score > most) {
        most = score;
        this.camera.position.set(x, Math.max(y, h(x, z) + 5), z);
      }
    }
    this.camera.lookAt(0, h(0, 0) + 1.5, 0);
    this.camera.updateMatrixWorld();
  }
  get latest() {
    return this.pics.length ? Math.floor(this.pics[this.pics.length - 1][0] / MONTH) : -1e9;
  }
  // Is it time for the next one? Never so often that it would be felt.
  due(week, now) {
    return !this.want && Math.floor(week / MONTH) >= this.latest + this.gap && now - this.last > 6000;
  }
  shoot(week, now) {
    this.last = now;
    this.want = week;
    this.snap ||= new Snap(this.studio.gl, Album.W, Album.H);
    this.snap.take(this.studio.scene, this.camera);
  }
  // Puts the picture in the album when the graphics card has it ready. True when it has just done so.
  collect() {
    if (!this.want && this.want !== 0) return false;
    if (!this.snap.fence || !this.snap.collect(this.canvas)) return false;
    this.pics.push([this.want, this.canvas.toDataURL('image/jpeg', 0.68)]);
    this.want = null;
    if (this.pics.length > Album.MOST) {
      this.pics = this.pics.filter((_, n) => n % 2 === 0);
      this.gap *= 2;
    }
    return true;
  }
  save() {
    return { seed: this.seed, monthly: true, gap: this.gap, pics: this.pics };
  }
}
// The height of the land as it was before anyone dug in it
const ground0 = (world, x, z) => {
  const a = clamp((toTX(x) * FINE) | 0, 0, FW - 1),
    b = clamp((toTY(z) * FINE) | 0, 0, FH - 1);
  return world.base[b * FW + a];
};
// Plays the album on the page: two pictures over each other, so each month melts into the next
class Lapse {
  constructor(root, still) {
    Object.assign(this, { root, still, n: 0, timer: 0 });
    root.innerHTML = `<div class="frame"><img alt=""><img alt=""><b></b></div><div class="reel"><button aria-label="Play"></button><input type="range" min="0" step="1" aria-label="Month"></div><p class="fine"></p>`;
    this.imgs = [...root.querySelectorAll('img')];
    this.bar = root.querySelector('input');
    this.key = root.querySelector('button');
    this.key.addEventListener('click', () => (this.timer ? this.stop() : this.play()));
    this.bar.addEventListener('input', () => {
      this.stop();
      this.show(+this.bar.value);
    });
  }
  open(pics) {
    this.pics = pics;
    this.root.hidden = !pics.length;
    if (!pics.length) return;
    this.bar.max = pics.length - 1;
    this.root.querySelector('.reel').hidden = pics.length < 2;
    this.root.querySelector('p').textContent =
      pics.length < 2
        ? 'The first picture is taken. One more follows each month, from the same place.'
        : 'One picture a month, from the same place.';
    this.show(pics.length - 1);
    this.stop();
  }
  show(n) {
    this.n = n;
    const [week, src] = this.pics[n],
      [under, over] = this.imgs;
    under.src = over.src || src;
    over.src = src;
    if (!this.still()) over.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 420 });
    over.alt = `The planet in ${monthOf(week)}, year ${year(week)}`;
    this.root.querySelector('b').textContent = `${monthOf(week)}, year ${year(week)}`;
    this.bar.value = n;
  }
  play() {
    if (this.n >= this.pics.length - 1) this.show(0);
    this.key.innerHTML = I('<path d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z"/>');
    this.key.setAttribute('aria-label', 'Pause');
    this.timer = setInterval(() => (this.n < this.pics.length - 1 ? this.show(this.n + 1) : this.stop()), 620);
  }
  stop() {
    clearInterval(this.timer);
    this.timer = 0;
    this.key.innerHTML = I('<path d="M8 5l11 7-11 7z"/>');
    this.key.setAttribute('aria-label', 'Play');
  }
}

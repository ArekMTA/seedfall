/* The tutorial. Nine short steps, each finished by doing the thing it asks for.
   On an empty planet the screen starts almost bare, and each step brings in the part it teaches. Time stands still until
   the step about time. It can be stopped, picked up again after a reload (notes.lesson), or replayed from the menu.
   `game` is a small set of hooks from main.js, so nothing here reaches into the game itself. */
const CRUST = SPECIES.findIndex((s) => s.id === 'crust'),
  SALTBUSH = SPECIES.findIndex((s) => s.id === 'saltbush');
// Each: title, words for keys, words for touch, glow (what to point out), start(game), done(game, since)
const LESSONS = [
  {
    title: 'Have a look around',
    keys: 'Move the mouse.',
    touch: 'Slide your right thumb across the screen.',
    done: (g, since) => since.turned > 1.4,
  },
  {
    title: 'Stretch your legs',
    keys: '<kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> to walk. Hold <kbd>Shift</kbd> to run.',
    touch: 'Slide your left thumb to walk. Push further to run.',
    done: (g, since) => since.walked > 6,
  },
  {
    title: 'Plant your first seed',
    keys: 'Point at open sand and click. You are holding saltbush, one of the few plants that can live out here.',
    touch: 'Point at open sand and tap Use. You are holding saltbush, one of the few plants that can live out here.',
    glow: '#use',
    start: (g) => g.hold(SALTBUSH),
    done: (g, since) => since.planted(SALTBUSH) > 0,
  },
  {
    title: 'Give it some company',
    keys: 'Plant three more close by. Plants shelter each other. You have only a few seeds of each kind, so choose good places.',
    touch: 'Plant three more close by. Plants shelter each other. You have only a few seeds of each kind, so choose good places.',
    glow: '#use',
    done: (g, since) => since.planted(SALTBUSH) > 2,
  },
  {
    title: 'Choose another seed',
    keys: 'Press <kbd>Q</kbd> for the seed vault. The ship has tested the ground and unlocked what might take. Choose living crust, which turns loose sand into the first soil.',
    touch:
      'Tap Seeds for the vault. The ship has tested the ground and unlocked what might take. Choose living crust, which turns loose sand into the first soil.',
    glow: '#acts [data-do=vault]',
    done: (g, since) => since.vault && g.seed === CRUST && g.screen === 'play',
  },
  {
    title: 'Ask the ground',
    keys: 'Press <kbd>F</kbd> to scan. Green ground suits the seed in your hand. Yellow has one thing to fix first, purple has many.',
    touch: 'Tap Scan. Green ground suits the seed in your hand. Yellow has one thing to fix first, purple has many.',
    glow: '#acts [data-do=scan]',
    start: (g) => g.scan(false),
    done: (g) => g.scanning,
  },
  {
    title: 'Plant living crust on the green',
    keys: 'Close to your saltbush is best. Later plants will need the soil it makes.',
    touch: 'Close to your saltbush is best. Later plants will need the soil it makes.',
    done: (g, since) => since.planted(CRUST) > 0,
  },
  {
    title: 'Let time pass',
    keys: 'Time has been standing still for you. It is moving now. Press <kbd>T</kbd> to hurry it along, and watch them grow.',
    touch: 'Time has been standing still for you. It is moving now. Tap the arrows to hurry it along, and watch them grow.',
    glow: '#speeds [data-v="3"]',
    start: (g) => {
      g.scan(false);
      g.time(1);
    },
    done: (g, since) => since.weeks > 20,
  },
  {
    title: 'The rest is up to you',
    keys: 'Plants calm the wind and build soil. As the land gets kinder more seeds wake up. It never rains on this plain, so shade and shelter are what keep the dew. A grown plant that has all it needs sets new seeds: point at it to see what it lacks. Some give real food. Sow Indian wheat, take the grain to your ship and make flatbread: a good meal gives you ideas, and the workshop turns ideas into tools, a shovel first. Press <kbd>E</kbd> to read about any tool.',
    touch:
      'Plants calm the wind and build soil. As the land gets kinder more seeds wake up. It never rains on this plain, so shade and shelter are what keep the dew. A grown plant that has all it needs sets new seeds: point at it to see what it lacks. Some give real food. Sow Indian wheat, take the grain to your ship and make flatbread: a good meal gives you ideas, and the workshop turns ideas into tools, a shovel first.',
    last: true,
    done: () => false,
  },
];
// Parts of the screen a newcomer has not met yet, and the step that brings each one in
const ARRIVES = [
  ['#tools', 2],
  ['#tools button:nth-child(n+2)', 8],
  ['#acts, #acts [data-do=vault]', 4],
  ['#acts [data-do=scan]', 5],
  ['#acts [data-do=about], #acts [data-do=rest]', 8],
  ['#season, #speeds, #climate', 7],
  ['#mini, #trends', 8],
];
class Guide {
  constructor(game) {
    this.game = game;
    this.step = -1;
    this.wait = 0;
    this.box = document.querySelector('#guide');
  }
  get on() {
    return this.step >= 0;
  }
  // from: the step to begin at. bare: start with an empty screen
  begin(from = 0, bare = false) {
    this.bare = bare;
    this.go(Math.min(from, LESSONS.length - 1));
    if (this.step < 7) this.game.time(0);
  }
  go(step) {
    const g = this.game,
      L = LESSONS[step];
    this.step = step;
    this.wait = 0;
    this.since = {
      yaw: g.me.yaw,
      pitch: g.me.pitch,
      x: g.me.x,
      z: g.me.z,
      turned: 0,
      walked: 0,
      vault: false,
      week: g.week,
      weeks: 0,
      had: { ...g.planted },
      planted: (k) => (g.planted[SPECIES[k].id] || 0) - (this.since.had[SPECIES[k].id] || 0),
    };
    g.remember({ step, bare: this.bare });
    L.start?.(g);
    this.show();
  }
  next() {
    if (!this.on) return;
    if (this.step >= LESSONS.length - 1) this.end();
    else {
      if (this.step === 5) this.game.scan(true); // the next step talks about the colours
      this.go(this.step + 1);
    }
  }
  // Finished, or told to stop
  end() {
    if (!this.on) return;
    this.leave();
    this.game.remember(null);
    this.game.scan(false);
    this.game.time(1);
    this.game.finished();
  }
  // Put away without ending it, as when another planet is loaded
  leave() {
    this.step = -1;
    this.show();
  }
  show() {
    const L = LESSONS[this.step],
      touch = this.game.touch,
      body = document.body;
    body.classList.toggle('learning', this.on);
    if (L) body.dataset.lesson = this.step;
    else delete body.dataset.lesson;
    for (const [what, step] of ARRIVES)
      for (const e of document.querySelectorAll(what)) e.classList.toggle('later', this.on && this.bare && this.step < step);
    for (const e of document.querySelectorAll('.glow')) e.classList.remove('glow');
    this.box.hidden = !L;
    if (!L) return;
    this.said = touch;
    if (L.glow) document.querySelector(L.glow)?.classList.add('glow');
    const key = (k) => (touch ? '' : ` <kbd>${k}</kbd>`);
    this.box.classList.remove('done');
    this.box.innerHTML =
      `<p class="count">${this.step + 1} of ${LESSONS.length}</p><h2>${L.title}</h2><p aria-live="polite">${touch ? L.touch : L.keys}</p>` +
      `<nav><button data-do="lesson">${L.last ? 'Start growing' : 'Next'}${key('Enter')}</button>${L.last ? '' : `<button data-do="unlearn">Skip tutorial${key('K')}</button>`}</nav>`;
  }
  // Called every frame while you are on the planet or in the vault
  update(dt) {
    if (!this.on) return;
    const g = this.game,
      s = this.since;
    if (this.said !== g.touch) this.show();
    if (g.screen === 'vault') s.vault = true;
    if (g.arriving) return;
    s.turned += Math.abs(g.me.yaw - s.yaw) + Math.abs(g.me.pitch - s.pitch);
    s.walked += Math.hypot(g.me.x - s.x, g.me.z - s.z);
    Object.assign(s, { yaw: g.me.yaw, pitch: g.me.pitch, x: g.me.x, z: g.me.z, weeks: g.week - s.week });
    // A moment to see what you did before the next one
    if (!this.wait && LESSONS[this.step].done(g, s)) {
      this.wait = 1.5;
      this.box.classList.add('done');
      g.praise();
    } else if (this.wait && g.screen === 'play' && (this.wait -= dt) <= 0) this.next();
  }
}

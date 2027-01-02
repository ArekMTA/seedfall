/* The tutorial, for the open desert. First ten short steps, each finished by doing the thing it asks for: shelter, a ground that
   feeds itself, and what a plant lacks. On an empty planet the screen starts almost bare, each step brings in the part it teaches,
   and time stands still until the step about time. Then a few `quiet` ones that wait for the land: the game goes on as usual
   around them, until the first meal has become the first tool.
   It can be stopped, picked up again after a reload (notes.lesson), or replayed from the menu.
   `game` is a small set of hooks from main.js, so nothing here reaches into the game itself. */
const CRUST = SPECIES.findIndex((s) => s.id === 'crust'),
  SALTBUSH = SPECIES.findIndex((s) => s.id === 'saltbush'),
  WHEAT = SPECIES.findIndex((s) => s.id === 'wheat');
// Each: title, words for keys, words for touch (if they differ), glow (what to point out), start(game), done(game, since)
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
    keys: 'Plant two more close by. The wind never stops on this plain, and plants stand behind each other out of it. You have only a few seeds of each kind, so choose good places.',
    glow: '#use',
    done: (g, since) => since.planted(SALTBUSH) > 1,
  },
  {
    title: 'Feed the ground',
    keys: 'This ground has hardly any nitrogen, and a hungry plant never sets seed. Living crust makes its own out of thin air. Press <kbd>Q</kbd> for the seed vault and choose it.',
    touch:
      'This ground has hardly any nitrogen, and a hungry plant never sets seed. Living crust makes its own out of thin air. Tap Seeds for the vault and choose it.',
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
    title: 'Lay crust around your saltbush',
    keys: 'Plant two patches on the green, right up against the saltbush. Crust feeds whatever stands next to it, and it grows between other plants without crowding them.',
    done: (g, since) => since.planted(CRUST) > 1,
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
    title: 'Ask a plant how it is doing',
    keys: 'Your hands are empty now, so you can take a good look. Point at one of your saltbushes, and it tells you what it still lacks. Once it lacks nothing it sets new seeds, and that is how you get more.',
    start: (g) => g.rest(),
    done: (g, since) => since.looked > 1.6,
  },
  {
    title: 'Sow something to eat',
    keys: 'Press <kbd>Q</kbd>, take Indian wheat and sow four or more, a little apart. It is quick, it can live on dew, and you have been eating printed food for a very long time.',
    touch:
      'Tap Seeds, take Indian wheat and sow four or more, a little apart. It is quick, it can live on dew, and you have been eating printed food for a very long time.',
    glow: '#acts [data-do=vault]',
    start: (g) => g.hold(SALTBUSH),
    done: (g, since) => since.planted(WHEAT) > 3,
  },
  {
    title: 'Gather four handfuls of grain',
    keys: 'The wheat needs a while. When a picture floats over it, press <kbd>2</kbd> and click the picture. Until then, keep planting: every bit of shade holds on to the night’s dew.',
    touch:
      'The wheat needs a while. When a picture floats over it, choose Gather and tap the picture. Until then, keep planting: every bit of shade holds on to the night’s dew.',
    quiet: true,
    done: (g) => g.grain > 3 || g.fed,
  },
  {
    title: 'Make flatbread',
    keys: 'That is enough grain. Walk up to your ship, click it and choose Make food.',
    touch: 'That is enough grain. Walk up to your ship, tap it and choose Make food.',
    quiet: true,
    done: (g) => g.fed,
  },
  {
    title: 'Make something of it',
    keys: 'Real food gives you ideas, and every new dish gives you more. In the ship’s workshop you turn them into tools. A shovel is a good first one: a hollow in the ground is calmer and holds more water.',
    quiet: true,
    done: (g) => g.tools > 0,
  },
  {
    title: 'The rest is up to you',
    keys: 'It never rains here, so this land lives on what it can keep. Feed the ground, hold on to the dew, and grass will come, and then trees. Your next goal is always on the left of the screen, and the seed vault shows what each plant is waiting for.',
    quiet: true,
    last: true,
    done: () => false,
  },
];
// Parts of the screen a newcomer has not met yet, and the step that brings each one in
const ARRIVES = [
  ['#tools', 2],
  ['#tools button:nth-child(n+2)', 10],
  ['#acts, #acts [data-do=vault]', 4],
  ['#acts [data-do=scan]', 5],
  ['#acts [data-do=about], #acts [data-do=rest]', 10],
  ['#season, #speeds, #climate', 7],
  ['#mini, #trends', 9],
];
class Guide {
  constructor(game) {
    this.game = game;
    this.step = -1;
    this.wait = 0;
    this.box = document.querySelector('#guide');
  }
  // Under way at all
  get going() {
    return this.step >= 0;
  }
  // Under way, and the rest of the game waits for it
  get on() {
    return this.going && !LESSONS[this.step].quiet;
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
      looked: 0,
      had: { ...g.planted },
      planted: (k) => (g.planted[SPECIES[k].id] || 0) - (this.since.had[SPECIES[k].id] || 0),
    };
    g.remember({ step, bare: this.bare });
    L.start?.(g);
    this.show();
  }
  next() {
    if (!this.going) return;
    if (this.step >= LESSONS.length - 1) this.end();
    else {
      if (this.step === 5) this.game.scan(true); // the next step talks about the colours
      this.go(this.step + 1);
    }
  }
  // Finished, or told to stop
  end() {
    if (!this.going) return;
    const { on } = this;
    this.leave();
    this.game.remember(null);
    if (on) {
      this.game.scan(false);
      this.game.time(1);
    }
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
    this.box.classList.toggle('quiet', !!L?.quiet);
    if (!L) return;
    this.said = touch;
    if (L.glow) document.querySelector(L.glow)?.classList.add('glow');
    const key = (k) => (touch ? '' : ` <kbd>${k}</kbd>`);
    this.box.classList.remove('done');
    this.box.innerHTML =
      `<p class="count">${L.quiet ? (L.last ? '' : 'In your own time') : `${this.step + 1} of ${LESSONS.filter((o) => !o.quiet).length}`}</p><h2>${L.title}</h2><p aria-live="polite">${(touch && L.touch) || L.keys}</p>` +
      `<nav><button data-do="lesson">${L.last ? 'Start growing' : 'Next'}${key('Enter')}</button>${L.last ? '' : `<button data-do="unlearn">${L.quiet ? 'Stop' : 'Skip'} tutorial${key('K')}</button>`}</nav>`;
  }
  // Called every frame while you are on the planet or in the vault
  update(dt) {
    if (!this.going) return;
    const g = this.game,
      s = this.since;
    if (this.said !== g.touch) this.show();
    if (g.screen === 'vault') s.vault = true;
    if (g.arriving) return;
    if (g.looking) s.looked += dt;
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

/* The player, the tools, the interface and the game loop. */
{
  const $ = (s) => document.querySelector(s),
    $$ = (s) => [...document.querySelectorAll(s)];
  function start(saved) {
    // A planet handed over by the page itself comes first, then the one saved here
    const data = saved?.w ? saved : Store.read(KEY);
    let world = Store.open(data);
    if (!world && data) Store.setAside();
    const fresh = !world,
      unread = fresh && !!data;
    world ||= new World(undefined, false, FIRST_PLACE);
    try {
      Store.tidy();
    } catch {
      /* no storage at all */
    }
    let away = Store.read(Store.AWAY) || {}; // the other places on this planet, as they were left
    const prefs = {
      controls: 'auto',
      quality: 'auto',
      fps: 'auto',
      nights: 'on',
      music: 0.7,
      sound: 0.8,
      look: 1,
      text: '1',
      colours: 'usual',
      magnet: 'on',
      ills: true, // whether the maps mark struggling plants
      ...Store.read(PREFS),
    };
    // How big the words are, and which colours mean what
    const comfort = () => {
      document.documentElement.style.setProperty('--text', prefs.text);
      document.body.classList.toggle('clear', prefs.colours === 'clear');
      scanColours(prefs.colours === 'clear');
    };
    comfort();
    const still = matchMedia('(prefers-reduced-motion:reduce)').matches;

    // Scene
    const canvas = $('#view'),
      gl = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      save();
      // Once is bad luck, and starting again brings it back. Twice in two minutes, and it would only go round in circles.
      const key = KEY + '-lost',
        again = Date.now() - Store.read(key) < 120000;
      Store.write(key, Date.now());
      if (again)
        toast('This device ran out of room to draw', 'Your planet is saved. Close other tabs, then reload the page', 60000);
      else setTimeout(() => location.reload(), 1200);
    });
    gl.debug.checkShaderErrors = location.hash === '#debug'; // checking makes the page wait for every shader
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    gl.shadowMap.autoUpdate = false;
    const scene = new THREE.Scene(),
      out = new THREE.Group(),
      cam = new THREE.PerspectiveCamera(68, 1, 0.06, 1900);
    cam.rotation.order = 'YXZ';
    scene.add(cam, out);
    const windPx = new Uint8Array(N * 2), // wind, snow
      windTex = dataTex(windPx, W, H, { format: THREE.RGFormat });
    U.uWind.value = windTex;
    const post = new Post(gl),
      sky = new Sky(scene),
      ground = new Ground(out),
      plants = new Plants(out),
      stones = new Walls(out, ground),
      home = buildHome(out, ground),
      windfall = new Windfall(out),
      creepers = new Creepers(out),
      quilt = (plants.quilt = new Quilt(out, ground)),
      tracks = new Tracks(),
      nearSnow = new Drift(out, ground),
      vents = new Vents(out),
      life = new Life(out),
      hand = new Hand(cam),
      sound = new Sound();
    sound.vol = { music: prefs.music, world: prefs.sound };

    // Player and state
    const me = { ...LANDING, step: 0, ...data?.me };
    let yaw = me.yaw,
      pitch = me.pitch;
    let tool = 'plant',
      seed = Math.max(0, data ? kindOf(data.kind || OLD_KINDS[data.seed]) : world.bio.first),
      inHand = world.awake[(seed = world.kinds.includes(seed) ? seed : world.bio.first)] ? seed : world.bio.first, // the last seed taken that was awake
      before = world.bio.first, // and the one before it
      size = 0,
      wanted = 1, // the size you last chose, for the tools that come in it
      portion = '', // what to pour out of the hopper: one of PORTIONS
      blend = [], // the kinds in the seed mixer
      layer = 'land',
      lastScan = 'fit',
      speed = 1,
      pace = 1, // the speed to go back to after a pause
      sort = 'stage', // or the id of an effect
      only = { ready: false, none: false }, // these two can be on together, and with an effect
      order = world.kinds.slice(),
      screen = 'menu',
      begun = false,
      using = false,
      aim = null,
      cleared = -1, // where the remove tool was last used, so holding it doesn't work the same spot over and over
      goalSeen = world.goal,
      owed = 0,
      hour = data?.hour ?? 16.6;
    // late: this planet was begun before plantings were counted
    const openNotes = (n) => {
      const o = { found: {}, seen: {}, finds: {}, fresh: {}, planted: {}, late: !!n && !n.planted, ...n };
      // Plants that have left the vault are counted with their relatives
      for (const id in HEIRS) {
        const to = HEIRS[id];
        if (id in o.found) o.found[to] = Math.min(o.found[to] ?? Infinity, o.found[id]);
        if (o.planted[id]) o.planted[to] = (o.planted[to] || 0) + o.planted[id];
        for (const part of ['found', 'planted', 'fresh']) delete o[part][id];
      }
      return o;
    };
    // The field notes count a plant once for each place it grows in
    const noted = (s) => (!s.home || s.home === world.bio.id ? s.id : `${world.bio.id}/${s.id}`);
    let notes = openNotes(data?.notes),
      touch = false,
      quality = QUALITY.high,
      dirty = true,
      relief = false,
      glide = null,
      quiet = false,
      sat = 0;
    const keys = new Set(),
      move = { x: 0, y: 0 };
    // Draws every plant again, as seen from here
    const replant = () => {
      quilt.finish(world, ground, plants);
      plants.all(world, ground, me, quality);
    };
    // Only the layers and orders that mean something in this place
    function choices() {
      const { arid } = world.bio;
      for (const b of $$('#layers button')) {
        b.hidden = (b.dataset.where && !world.bio[b.dataset.where]) || (b.dataset.l === 'brew' && !!arid);
        if (b.dataset.l === 'moss') b.textContent = MOSS.name;
      }
      for (const o of $$('#sorts option'))
        if (EFFECTS.some((e) => e.id === o.value)) o.hidden = !world.kinds.some((k) => SPECIES[k].gives[o.value] > 0);
    }
    // Puts the world that is loaded on the screen
    function present() {
      const { look } = world.bio;
      sky.tint(look);
      sky.hang(world.bio.at[0]);
      EARTH.sand.set(look.ground);
      EARTH.rock.set(look.rock);
      [SAND[0], SAND[1], SAND[2]] = look.map;
      LIE[0] = look.crag;
      LIE[2] = look.gold ? [196, 160, 78] : [128, 150, 72];
      Object.assign(MOSS, MOSSES[+!!world.bio.cold]);
      scanColours(clearer); // its colours on the map change with it
      choices();
      const fresh = plants.bring(world.kinds, gl, !!world.bio.winter);
      if (studio) studio.invite(fresh);
      ground.use(world);
      stones.build(world, ground);
      home.place();
      windfall.clear();
      plants.settle(world);
      creepers.use(world, ground);
      vents.use(world, ground);
      tracks.clear();
      snowClock = world.week;
      dirty = true;
    }
    let studio = null,
      snowClock = 0; // the step of the world up to which snow has fallen into your tracks
    present();
    // When each slow job last ran. True when it is due again, at most once in so many ms
    const at = {},
      every = (job, ms, now = performance.now()) => now - (at[job] ?? -1e9) > ms && ((at[job] = now), true);
    // True the first time only. With a text, it is shown then
    const once = (id, ...text) => {
      if (notes.seen[id]) return false;
      notes.seen[id] = 1;
      if (text.length) toast(...text);
      return true;
    };
    // A colour from 0 to 255 as light, for the shaders
    const light = (c) => c.map((v) => (v / 255) ** 2),
      RED = [255, 140, 125];
    // The tile under a point, or -1 off the map
    const tileAt = (x, z) => {
      const a = Math.floor(toTX(x)),
        b = Math.floor(toTY(z));
      return a < 0 || b < 0 || a >= W || b >= H ? -1 : b * W + a;
    };

    const fx = new Effects(out);
    const flight = new Flight(home, sky, out, fx),
      globe = new Globe(flight, $('#travel'));
    flight.spots.forEach((v, n) => v.copy(Globe.toward(Object.values(BIOMES)[n].at)));
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.16, 1, 20, 1, true).translate(0, -0.5, 0).rotateX(Math.PI / 2),
      airMaterial({
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: { uTone: { value: col('#ffd9a0') } },
        vert: '',
        fhead: 'uniform vec3 uTone;',
        frag: 'float s=nz(vec2(vUv.x*.6,vUv.y*.4-uTime*.9)).r;c=vec4(uTone,(.10+.5*s*s)*smoothstep(0.,.25,vUv.y)*.55);',
      }),
    );
    beam.visible = false;
    beam.frustumCulled = false;
    beam.renderOrder = 5;
    out.add(beam);
    const minimap = new MiniMap($('#mini canvas'));
    studio = new Studio(scene, plants, sky, gl);
    studio.invite(world.kinds);
    const shadowBox = (r) => studio.shadowBox(r);
    const stageOn = (on, k = -1) => {
      out.visible = !on;
      hand.root.visible &&= !on;
      studio.show(on, k);
    };
    const photo = (k) => studio.photo(k);
    // A picture a month from the same place, in the same afternoon light
    const album = new Album(studio, ground),
      lapse = new Lapse($('#lapse'), () => still);
    album.open(world, Store.read(Store.ALBUM));
    function yearbook(now) {
      if (album.collect()) {
        if (!Store.write(Store.ALBUM, album.save())) Store.drop(Store.ALBUM_LAST);
        if (album.pics.length === 4)
          once(
            'album',
            'Your planet has an album',
            'A picture every month from the same place. Watch them in your field notes',
            7000,
          );
      }
      if (screen !== 'play' || glide || !studio.done || tool === 'dig' || !album.due(world.week, now)) return;
      const eye = album.camera.position,
        hide = [ground.grass, hand.root, rings, marks, farMarks, beam].map((o) => [o, o.visible]),
        was = [U.uScan.value, U.uAutumn.value, sky.life];
      hide.forEach(([o]) => (o.visible = false));
      plants.view = null;
      plants.all(world, ground, eye, quality);
      ground.rockWait = 0;
      ground.sortRocks(0, eye);
      U.uScan.value = U.uAutumn.value = 0;
      ground.uni.uDisc.value = 0;
      shadowBox(70);
      sky.life = green();
      sky.update(0, Post.v.set(0, ground.at(0, 0), 0).clone(), 15.6, green(), 0, 140);
      gl.shadowMap.needsUpdate = true;
      album.shoot(world.week, now);
      [U.uScan.value, U.uAutumn.value, sky.life] = was;
      hide.forEach(([o, v]) => (o.visible = v));
      ground.rockWait = 0;
      shadowBox(quality.reach);
      gl.shadowMap.needsUpdate = true;
      replant();
      view.yaw = 99;
    }
    // One portrait per frame, soon after landing
    function takePhoto() {
      const was = out.visible,
        hv = hand.root.visible;
      stageOn(true);
      studio.shoot();
      stageOn(!was, screen === 'vault' ? seed : -1);
      hand.root.visible = hv;
      shadowBox(quality.reach);
      gl.shadowMap.needsUpdate = true;
      U.uScan.value = layer === 'land' ? 0 : 1;
    }

    // Interface
    $('#tools').innerHTML = TOOLS.map(
      ([t, n, p], i) =>
        `<button data-t="${t}" aria-label="${n}"><kbd>${i + 1}</kbd>${i ? '' : '<b></b>'}<span class="face">${p ? I(p) : ''}</span><span>${n}</span></button>`,
    ).join('');
    $('#acts').innerHTML = ACTS.map(([t, n, k]) => `<button data-do="${t}"><span>${n}</span><kbd>${k}</kbd></button>`).join('');
    $('#parts').innerHTML = PORTIONS.map(
      ([p, n]) => `<button data-part="${p}"><s class="${p}"></s>${n}<small></small></button>`,
    ).join('');
    $('#speeds').innerHTML = SPEEDS.map(([v, n, p]) => `<button data-v="${v}" aria-label="${n}">${I(p)}</button>`).join('');
    $('#layers').innerHTML = [
      ['land', 'Land'],
      ['fit', 'Seed fit'],
      ...LAYERS.map((l) => [l.id, l.name, l.cold ? 'cold' : l.only]),
    ]
      .map(([i, n, cold]) => `<button data-l="${i}"${cold ? ` data-where="${cold}"` : ''}>${n}</button>`)
      .join('');
    $('#sorts').innerHTML =
      `<button data-sort="stage">All</button><button data-only="ready">Ready here</button><button data-only="none">Not planted</button>` +
      `<select aria-label="Best plants for a job"><option value="">Best for\u2026</option>${EFFECTS.map((e) => `<option value="${e.id}">${e.name}</option>`).join('')}<option value="food">Gives food</option></select>`;
    choices();
    $('#sorts select').addEventListener('change', (e) => sortBy(e.target.value || 'stage', only));
    const packets = SPECIES.map((s, k) => {
      const b = el('button', 'seed', photo(k));
      b.dataset.k = k;
      b.insertAdjacentHTML('beforeend', `<b hidden></b><q></q><span>${s.name}</span><u hidden><i></i></u><em></em>`);
      return b;
    });
    const mixing = () => packets.forEach((b, k) => b.classList.toggle('mixed', blend.includes(k) && world.has('mixer')));
    // How many of each plant are growing now, whoever sowed them
    const living = () => {
      const n = SPECIES.map(() => 0);
      for (const layer of world.sp) for (const k of layer) if (k) n[k - 1]++;
      return n;
    };
    // How much of the map each seed could live on. Counted once a week at most, as it looks at every tile.
    const shares = { week: -1, world: null, of: [] };
    const percent = (v) => (v === 0 ? '0%' : v < 0.01 ? 'under 1%' : Math.round(v * 100) + '%');
    const share = (k) => {
      if (shares.week !== world.week || shares.world !== world) Object.assign(shares, { week: world.week, world, of: [] });
      return percent((shares.of[k] ??= world.share(k)));
    };
    // The trees a climber could go up now
    const trunks = (k) => world.sp[2].reduce((n, v, i) => n + (v > 0 && world.room(k, i) && world.fit(k, i) > 0.3), 0);
    const press = (sel, key, val) =>
      $$(sel).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset[key]) === String(val)));
    const said = [];
    // dish: shows a recipe that has come back, with its picture
    const toast = (t, sub = '', long = 4200, dish) => {
        if (said.some((q) => q.t === t)) return;
        if (said.length > 3) said.splice(1, 1); // old news
        said.push({ t, sub, long, dish });
        if (said.length === 1) speak();
      },
      speak = () => {
        const q = said[0];
        if (!q) return;
        const e = $('#toast');
        e.textContent = q.t;
        e.classList.toggle('recipe', !!q.dish);
        if (q.dish) {
          e.prepend(picture(DISH_ART[q.dish.id], 220), el('b', '', 'New recipe learnt'));
          sound.note('memory');
        }
        if (q.sub) e.append(el('small', '', q.sub));
        e.classList.add('on');
        setTimeout(() => {
          e.classList.remove('on');
          setTimeout(() => {
            said.shift();
            speak();
          }, 900);
        }, q.long);
      };
    const bullets = (a) => `<ul>${a.map((c) => `<li>${c}</li>`).join('')}</ul>`,
      target = () => (aim ? aim.i : spot()),
      amount = (n, v) =>
        (n.id === 'wind' ? v.toFixed(1) : v.toFixed(0)) + n.factor.unit + (n.id === 'temp' ? ' over the year' : '');
    const lackList = (list, line) =>
        list.length
          ? `<ul class="lacks">${list.map((n, j) => `<li class="${n.state || 'poor'}">${line(n, j)}</li>`).join('')}</ul>`
          : '',
      measured = (n) =>
        `<b>${n.wrong}</b> <span>${amount(n, n.v)}, wants ${amount(n, n.aim)} or ${n.side === 'low' ? 'more' : 'less'}</span>`,
      advice = (n, j) =>
        `<b>${n.wrong || `Needs ${n.want}`}</b><p>${n.fix}</p>${n.helps && !j ? `<button data-sort="${n.helps}">Show plants that help</button>` : ''}`,
      named = (label, list) =>
        list.length ? `<p class="fine">${label}: ${list.map((n) => n.factor.name.toLowerCase()).join(', ')}</p>` : '',
      about = (s) =>
        `<h4>What it does for the land</h4><div class="gives">${effects(s)
          .map((e) => `<span>${e.name}</span><div><i style="width:${Math.max(6, e.level * 100)}%"></i></div>`)
          .join('')}</div>${s.gives.fix < 0 ? '<p class="fine">Uses up some nitrogen</p>' : ''}` +
        `<h4>Where it likes to grow</h4><p>${suitedTo(s)}</p><p>${wading(s)}</p>`,
      more = (html) => `<details><summary>More about this plant</summary>${html}</details>`;
    // Where else its minerals are found
    const also = (s) => {
      const there = s.lives.filter((id) => id !== world.bio.id);
      return there.length ? `. Would take in the ${listed(there.map((id) => BIOMES[id].name.toLowerCase()))} too` : '';
    };
    // A seed that is still asleep: what the planet has to become first
    function asleep(k, best) {
      const s = SPECIES[k],
        c = waiting(world, k);
      return (
        `<p class="note">${s.note}</p>${best}<p class="verdict asleep">Still asleep</p>` +
        `<p class="fine">${c.tiles} of the ${ROOM} tiles it needs</p><div class="gives one"><div><i style="width:${clamp(c.tiles / ROOM) * 100}%"></i></div></div>` +
        (lackList(c.short.slice(0, 2), advice) ||
          '<p>Everything it needs exists somewhere, but not yet all in the same place.</p>') +
        more(named('Ready for it', c.met) + about(s))
      );
    }
    function overview(k, i) {
      const s = SPECIES[k],
        c = checkup(world, k, i);
      return (
        `<p class="note">${s.note}</p><p class="verdict ${c.state}">${world.wall[i] ? 'A wall stands here' : c.word}</p>` +
        lackList(c.missing, measured) +
        named('Fine here', c.good) +
        about(s)
      );
    }
    // Which way something lies, as on a compass. East is right on the map
    const heading = (x, z) =>
      ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'][
        (Math.round(Math.atan2(z, x) / (Math.PI / 4)) + 8) % 8
      ];
    const prefsSave = () => Store.write(PREFS, prefs);
    function card(on, linger) {
      const e = $('#card'),
        S = SPECIES[seed],
        X1 = { gather: GATHER, find: FIND }[tool] || TERRA[tool];
      clearTimeout(card.t);
      e.hidden = !on;
      $('#goal').style.display = on && innerHeight < 700 ? 'none' : '';
      if (!on) return;
      e.innerHTML =
        `<header><h2>${X1 ? X1.name : S.name}</h2><button data-do="about">Close</button></header>` +
        (X1
          ? `<p class="note">${X1.note}</p>${bullets(X1.does)}${X1.care ? `<h4>Good to know</h4><p>${X1.care}</p>` : ''}`
          : overview(seed, target()));
      e.scrollTop = 0;
      if (linger) card.t = setTimeout(() => card(false), 13000);
    }
    function setTool(t, quietly) {
      const same = tool === t;
      tool = t;
      size = Math.min(wanted, widths() - 1);
      if (t !== 'raise') portion = '';
      press('#tools button', 't', t);
      document.body.classList.toggle('free', !t);
      if (t) {
        hand.tone.set(TONES[t]);
        beam.material.uniforms.uTone.value.set(TONES[t]);
      }
      hand.load(
        t === 'plant' ? { geometry: plants.kinds[seed].lod[1].geometry, material: plants.kinds[seed].lod[0].material } : null,
      );
      unaim();
      if (!quietly) {
        if (!t) sound.note('close');
        else if (!same || t === 'plant')
          sound.note(
            'pick',
            TOOLS.findIndex((x) => x[0] === t),
          );
        if (!t || t === 'clear' || guide.on) card(false);
        else if (once('t-' + (t === 'plant' ? SPECIES[seed].id : t))) card(true, true);
        else if (!$('#card').hidden) card(true);
      } else if (!$('#card').hidden) card(true, true); // never describe the seed before
      label();
    }
    // Choosing the tool already in hand closes its panel if that is open, and otherwise puts the tool away: '' is empty hands
    function pickTool(t) {
      if (t !== tool || guide.on) return setTool(t);
      if ($('#card').hidden) return setTool('');
      card(false);
      sound.note('close');
    }
    function setSeed(k, quietly) {
      seed = (k + SPECIES.length) % SPECIES.length;
      if (world.awake[seed] && seed !== inHand) {
        before = inHand;
        inHand = seed;
      }
      press('.seed', 'k', seed);
      setTool(tool === 'find' && !guide.on ? 'find' : 'plant', quietly); // the seed finder looks for whichever seed you choose
      if (layer === 'fit') dirty = true;
      const f = $('#tools [data-t=plant] .face');
      f.replaceChildren(photo(seed));
      legend();
    }
    function setLayer(l) {
      layer = l;
      if (l !== 'land') lastScan = l;
      press('#layers button', 'l', l);
      dirty = true;
      delete at.paint; // now
      legend();
      label();
    }
    function setSpeed(v) {
      speed = v;
      pace = v || pace;
      press('#speeds button', 'v', v);
    }
    // Shows the tools and buttons the workshop has made so far
    function equip() {
      for (const t in TOOL_TECH) $(`#tools [data-t=${t}]`).hidden = !world.has(TOOL_TECH[t]);
      if (!owns(tool)) setTool('plant', true);
      else setTool(tool, true);
    }
    const owns = (t) => !TOOL_TECH[t] || world.has(TOOL_TECH[t]);
    // What to pour. B steps through what you have
    const portions = () => PORTIONS.filter(([, , t]) => !t || world.has(t)).map(([p]) => p);
    function setPortion(p) {
      portion = p;
      sound.note('pick', portions().indexOf(p));
      label();
    }
    function measures() {
      const e = $('#parts'),
        own = portions();
      e.hidden = tool !== 'raise' || own.length < 2;
      if (e.hidden) return;
      for (const b of e.children) {
        const p = b.dataset.part,
          n = p ? world.sifted(p) : world.load,
          text = n > 0.05 ? n.toFixed(1) : '0';
        b.hidden = !own.includes(p);
        b.classList.toggle('none', n <= 0.05);
        if (b.lastChild.textContent !== text) b.lastChild.textContent = text;
      }
      press('#parts button', 'part', portion);
    }
    // The kinds you would sow now: one, or the whole mix if the seed in hand belongs to it
    const mix = () => blend.filter((k) => world.awake[k] && world.kinds.includes(k)), // those of the mix that grow here
      toSow = () => {
        const all = mix();
        return size && all.length > 1 && all.includes(seed) && world.has('mixer') ? all : [seed];
      };
    function label() {
      $('#acts [data-do=size]').hidden = widths() < 2;
      $('#acts [data-do=cloud]').hidden = !world.has('clouds');
      $('#acts [data-do=cloud]').classList.toggle('wait', !world.salted);
      measures();
      $('#acts [data-do=size] span').textContent = tool in TERRA ? DIGS[size][1] : SIZES[size][1];
      const fresh = Object.keys(notes.fresh).length;
      $('#acts [data-do=vault]').toggleAttribute('data-new', fresh > 0);
      $('#acts [data-do=scan]').setAttribute('aria-pressed', layer !== 'land');
      $('#tools [data-t=plant]').lastChild.textContent = SPECIES[seed].name;
      stock();
    }
    // Seeds left of the kind in hand, on its button
    function stock() {
      const b = $('#tools [data-t=plant] b'),
        n = world.seeds[seed];
      b.textContent = n;
      b.classList.toggle('gone', !n);
    }
    function legend() {
      const e = $('#legend');
      e.hidden = layer === 'land';
      if (e.hidden) return;
      const fit = layer === 'fit',
        L = fit ? { name: SPECIES[seed].name, low: 'Things to fix', high: 'Ready' } : LAYERS.find((l) => l.id === layer),
        [name, bar, low, high, note] = e.children;
      name.textContent = L.mid ? `${L.name}, ${L.mid} between` : L.name;
      low.textContent = L.low;
      high.textContent = L.high;
      bar.classList.toggle('steps', fit);
      note.hidden = !fit;
      bar.style.background = fit ? '' : `linear-gradient(90deg,${rampOf(L)})`;
      if (!fit) return bar.replaceChildren();
      bar.replaceChildren(
        ...fitSteps().map(([n, ...c]) => {
          const s = el('s', '', n);
          s.style.background = `linear-gradient(90deg,${c[0]},${c.at(-1)})`;
          return s;
        }),
      );
      // And what would open up the most land
      const { steps, only } = world.survey(seed);
      note.textContent =
        `Ready on ${percent(steps[0])} of the map.` +
        (only && only.share > 0.005
          ? ` Another ${percent(only.share)} only needs ${LACKS[FACTORS[only.f].id][only.low ? 'low' : 'high'][0]}.`
          : '');
    }
    const lay = () => {
      const h = ground.rise(aim.x, aim.z) - world.elev0[aim.i];
      return Math.abs(h) < 0.1 ? 'Level' : `${Math.abs(h).toFixed(2)} m ${h < 0 ? 'deep' : 'high'}`;
    };
    const TALLEST = [2, 1, 5, 0, 4, UNDER]; // places in a tile, tallest first
    const climbsOn = (s) => listed(s.climbs.map((id) => SPECIES[kindOf(id)].name.toLowerCase())).replace(' and ', ' or ');
    function readout() {
      const e = $('#tag'),
        chips = [];
      let bar = '';
      if (aboard) {
        const html = `<b>Your ship</b><span class="row"><i class="ok">${touch ? 'Tap' : 'Click'} to go aboard</i></span>`;
        if (html !== readout.was) e.innerHTML = readout.was = html;
        return;
      }
      if (!aim) {
        if (readout.was) e.textContent = readout.was = '';
        return;
      }
      const i = aim.i,
        found = TALLEST.filter((l) => world.sp[l][i] && (aim.only === undefined || aim.only < 0 || aim.only === l)),
        here = [...new Set(found.map((l) => SPECIES[world.sp[l][i] - 1].name))],
        S = SPECIES[seed],
        most = innerWidth < 560 ? 2 : 3;
      const short = (k, j = i) => {
        const m = checkup(world, k, j).missing;
        m.slice(0, most).forEach((n) => chips.push([n.state, (n.state === 'bad' ? 'Needs ' : 'Better with ') + n.want]));
        if (m.length > most) chips.push(['', `${m.length - most} more`]);
      };
      // How a plant is getting on with its seeds and its food, and what it lacks if it can't set seed
      const progress = (k, l, j, g) => {
        const f = EATEN[k] && FOODS[foodOf(SPECIES[k])[0]].name;
        const left = world.drowns(l, j);
        if (left >= 0) chips.push(left ? ['poor', `Roots under water. Drowns in about ${lasting(left)}`] : ['bad', 'Drowning']);
        if (world.winter > 0.35) chips.push(['', 'Resting until spring']);
        if (!world.mature(l, j)) chips.push(['', g.word], g.held ? ['poor', g.held] : ['', 'Too small for seeds']);
        if (f && g.bears & 2) chips.push(['ok', `${f}, ready`]);
        else if (f && world.mature(l, j)) chips.push(['', `${f} in about ${lasting(g.food)}`]);
        if (g.bears & 1) chips.push(['ok', 'Seeds, ready']);
        else if (!g.thrives) {
          const m = checkup(world, k, j, false).missing;
          if (m.length) chips.push([m[0].state, `No seeds yet: needs ${m[0].want}`]);
          if (m.length > 1) chips.push(['', `${m.length - 1} more to fix`]);
        } else if (world.mature(l, j)) chips.push(['ok', `Thriving, seeds in about ${lasting(g.seeds)}`]);
      };
      let t;
      if (got && (picking() || tool === 'clear') && performance.now() - got.at < 2600) {
        t = got.text || got.crop;
        if (got.text) chips.push(['ok', got.note]);
        if (got.crop) chips.push(['ok', got.text ? got.crop : 'Into the pantry']);
      } else if (world.wall[i]) t = tool === 'plant' ? 'Stone wall. Nothing grows on it' : 'Stone wall';
      else if (world.hot[i]) {
        t = tool === 'plant' ? 'Steam vent. Nothing can root in it' : 'Steam vent';
        chips.push(['ok', 'Warms and dampens the land around it']);
      } else if (tool === 'plant' && world.cliff[i] > 0.5) t = 'Bare rock. Nothing can root here';
      else if (tool === 'plant') {
        const l =
            placesFor(seed).find((l) => (CLIMBS[seed] ? world.sp[l][i] === seed + 1 : world.sp[l][i])) ?? placesFor(seed)[0],
          o = CLIMBS[seed] && world.sp[l][i] !== seed + 1 ? 0 : world.sp[l][i];
        if (o && !aim.spots.length && world.seeds[seed]) {
          t =
            o - 1 === seed
              ? `${SPECIES[o - 1].name} grows ${CLIMBS[seed] ? 'up this tree' : 'here'}`
              : `${SPECIES[o - 1].name} fills this spot`;
          progress(o - 1, l, i, world.stature(l, i));
        } else if (toSow().length > 1) {
          const ks = toSow();
          t = `Mix of ${listed(ks.map((k) => SPECIES[k].name))}`;
          for (const k of ks) {
            const n = world.lacks(k, i),
              deep = world.under(k, i);
            chips.push([
              !world.seeds[k] || n || deep ? 'poor' : 'ok',
              `${SPECIES[k].name}: ${!world.seeds[k] ? 'no seeds left' : deep ? (CLIMBS[k] ? 'needs a big tree' : 'water too deep') : n ? `${n} to fix` : 'ready'}`,
            ]);
          }
        } else if (!world.seeds[seed]) {
          t = `No ${S.name} seeds left`;
          const n = world.lying(seed).length;
          chips.push([
            'poor',
            n ? `${n} still in the ground${world.has('finder') ? '. Look with Find' : ''}` : 'Only thriving plants set more',
          ]);
        } else {
          if (CLIMBS[seed] && !world.held(seed, i)) {
            t = `${S.name} climbs`;
            chips.push(['poor', `Point at the trunk of a grown ${climbsOn(S)}`]);
          } else {
            const { fatal, word } = checkup(world, seed, i);
            t = world.waits(seed, i)
              ? `${S.name}: sleeps until ${fatal > 1 ? `${fatal} things are` : 'one thing is'} fixed`
              : `${S.name}: ${fatal ? `${fatal} ${fatal > 1 ? 'things' : 'thing'} to fix here` : word.toLowerCase()}`;
            if (size && world.seeds[seed] <= aim.spots.length) chips.push(['poor', `Your last ${world.seeds[seed]} seeds`]);
            if (!S.wade.deep && world.course.includes(i) && world.pool[i] < POOL)
              chips.push(['poor', 'The river will drown it here']);
            if (world.hush(seed, i) > 0.3) chips.push(['poor', 'Slowed by the plants around it']);
            short(seed);
          }
        }
      } else if (tool === 'gather') {
        const p = sower.nearest(world, aim.x, aim.z),
          within = aim.ripe.filter((e) => e.on);
        if (within.length > 1) t = `${within.length} plants to gather from`;
        else if (within.length || (p.i >= 0 && p.d < 1.6)) {
          const { l, i: j } = within[0] || p,
            k = world.sp[l][j] - 1,
            g = world.stature(l, j);
          t = SPECIES[k].name;
          progress(k, l, j, g);
          chips.push(['', `${world.seeds[k]} in the vault`]);
        } else t = aim.ripe.length ? `${touch ? 'Tap' : 'Click'} a picture to gather it` : 'Nothing to gather right now';
      } else if (tool === 'find') {
        const e = aim.ripe.find((e) => e.on),
          n = aim.ripe.length;
        if (e) {
          t = S.name;
          chips.push(
            e.l < 0 ? ['', 'Left where a plant died'] : ['', 'Asleep in the soil'],
            world.seeds[seed] < world.most(seed)
              ? ['ok', `${touch ? 'Tap' : 'Click'} to dig it up`]
              : ['poor', 'That pouch is full'],
          );
          if (e.l >= 0) short(seed, e.i);
        } else if (n) {
          const far = (e) => Math.hypot(e.x - me.x, e.z - me.z),
            o = aim.ripe.reduce((a, b) => (far(b) < far(a) ? b : a));
          t = `${n} ${S.name} ${n > 1 ? 'seeds' : 'seed'} in the ground`;
          chips.push(['', `Nearest ${Math.round(far(o))} m ${heading(o.x - me.x, o.z - me.z)}`]);
        } else {
          t = `No ${S.name} seeds in the ground`;
          chips.push(['', touch ? 'Choose another in the vault' : 'Turn the wheel for another kind']);
        }
      } else if (tool === 'clear') {
        t = here.length ? here.join(', ') : 'Nothing growing here';
        if (here.length) {
          const g = world.stature(found[0], i);
          chips.push(['', g.word]);
          if (g.held) chips.push(['poor', g.held]);
        }
      } else if (!tool && found.length) {
        // Empty hands: how the plant you are looking at is doing
        const l = found[0],
          k = world.sp[l][i] - 1;
        t = here.join(', ') + (CLIMBS[k] && world.sp[2][i] ? ` on a ${SPECIES[world.sp[2][i] - 1].name.toLowerCase()}` : '');
        progress(k, l, i, world.stature(l, i));
      } else if (tool in TERRA && world.cliff[i] > 0.5) {
        t = 'Cliff';
        if (tool === 'dig')
          chips.push(world.has('pick') ? ['ok', 'Breaks into sandy rubble'] : ['poor', 'Too hard for a shovel'], [
            '',
            carrying(),
          ]);
      } else {
        const g = world.nature(i);
        t = `${g.what}, ${g.bank}`;
        bar = mixBar(world, i);
        const none = world.load < 0.05;
        chips.push(['', lay()]);
        if (world.plain[i] > 0.5) chips.push(['', 'Flood plain']);
        if (world.bio.sea)
          chips.push(
            ['', `${Math.round(world.salt[i])}% as salty as the sea`],
            ...(world.flood[i] > 1 ? [['', world.flood[i] > 62 ? 'Always under water' : 'Tidal']] : []),
          );
        if (world.clay[i] > 28 && world.pool[i] < POOL) chips.push(['poor', `${Math.round(world.clay[i])}% clay`]);
        if (tool in TERRA) chips.push([none && tool === 'raise' ? 'poor' : '', none ? 'Hopper empty' : carrying()]);
        if (world.mulch[i] > 0.1) chips.push(['ok', `${Math.round(world.mulch[i] * 100)}% mulched`]);
      }
      const asleep = tool === 'plant' || tool === 'gather' ? [0, 1, 2].filter((l) => world.dorm[l][i]) : [];
      if (asleep.length)
        chips.push(['', `${asleep.map((l) => SPECIES[world.dorm[l][i] - 1].name).join(' and ')} asleep in the soil`]);
      if (world.pool[i] > POOL) chips.unshift(['ok', `Water ${(world.pool[i] / DEEP).toFixed(1)} m deep`]);
      else if (tool === 'plant' && world.gravel[i] > 0.5 && !world.wall[i])
        chips.unshift(['poor', 'Riverbed, floods in the rain']);
      if (layer === 'mix' || layer === 'texture') bar = mixBar(world, i);
      else if (layer !== 'land' && layer !== 'fit') {
        const L = LAYERS.find((l) => l.id === layer);
        chips.unshift(['', `${L.name} ${world.today(layer, i).toFixed(layer === 'wind' || layer === 'high' ? 1 : 0)}${L.unit}`]);
      }
      const html = `<b>${t}</b>${bar}${chips.length ? `<span class="row">${chips.map(([c, w]) => `<i class="${c}">${w}</i>`).join('')}</span>` : ''}`;
      if (html !== readout.was) e.innerHTML = readout.was = html;
    }
    const carrying = () => `Hopper ${world.load.toFixed(1)} of ${world.hold} m³`;
    // How big a kind gets, and how tall yours are so far
    function sizes(k, n) {
      const { size, layer } = SPECIES[k];
      let sum = 0;
      for (const l of placesFor(k))
        world.sp[l].forEach((v, i) => v === k + 1 && (sum += Plants.grown(layer, world.size[l][i]) * world.stoop(l, i)));
      return `Average size: <b>${metres(size.tall)}</b> tall, <b>${metres(size.wide)}</b> wide.${n ? ` Yours average ${metres((size.tall * sum) / n)} tall now.` : ''}`;
    }
    // How many of a kind have all they need, and are making seeds
    const setting = (k) => {
      let n = 0;
      for (const l of placesFor(k))
        world.sp[l].forEach((v, i) => v === k + 1 && world.mature(l, i) && (world.set[l][i] >= 1 || world.thrives(l, i)) && n++);
      return n;
    };
    function vaultCard() {
      const s = SPECIES[seed],
        i = target();
      if (notes.fresh[s.id]) {
        delete notes.fresh[s.id];
        if (world.awake[seed]) packets[seed].querySelector('em').textContent = 'Awake';
        label();
      }
      const inGround = (k) => {
        const n = world.lying(k).length;
        return n ? ` ${n} ${n > 1 ? 'seeds lie' : 'seed lies'} in the ground.` : '';
      };
      const n = living()[seed],
        planted = notes.planted[noted(s)] || 0,
        cell = (a, b) => `<div><b>${a}</b><span>${b}</span></div>`,
        top = `<h2>${s.name}</h2><p class="fine">${world.bio.stages[s.stage]}${also(s)}</p><div class="facts">${cell(world.seeds[seed], 'seeds left')}${CLIMBS[seed] ? cell(trunks(seed), 'trees for it') : cell(share(seed).replace('under ', '&lt;'), 'of map')}${notes.late && !planted ? '' : cell(planted, 'planted')}${cell(n, 'growing')}</div><p class="how">${sizes(seed, n)}${n ? ` ${setting(seed) || 'None'} of them setting seed.` : ''}${inGround(seed)}</p>`,
        best = `<div class="chips">${effects(s)
          .slice()
          .sort((a, b) => b.level - a.level)
          .slice(0, 3)
          .map((e) => `<span>${e.name}</span>`)
          .join('')}</div><p class="how">${spreading(s, world.breeze < 2)}</p>`;
      if (!world.awake[seed]) {
        $('#seed').innerHTML = top + asleep(seed, best);
        $('#seed').scrollTop = 0;
        $('#pick span').innerHTML = `<b>${s.name}</b>Still asleep`;
        $('#pick').classList.add('no');
        return;
      }
      $('#pick').classList.remove('no');
      const c = checkup(world, seed, i),
        pin = pinned(),
        gives =
          pin &&
          wants(pin).filter(
            (w) => !w.like && world.food[w.k] < w.n && Object.keys(FOODS[w.k].from).some((id) => kindOf(id) === seed),
          );
      $('#seed').innerHTML =
        top +
        `<p class="note">${s.note}</p>${gives?.length ? `<p class="verdict ok">Gives ${listed(gives.map((w) => FOODS[w.k].name.toLowerCase()))} for the dish you pinned</p>` : ''}${best}` +
        (world.seeds[seed] ? '' : `<p class="verdict poor">None left</p><p>A grown plant sets seed once it lacks nothing.</p>`) +
        `<p class="verdict ${c.state}">${world.wall[i] ? 'A wall stands here' : world.waits(seed, i) ? 'Would wait in the soil here' : c.word}</p>` +
        (world.winter > 0.35 ? '<p class="fine">It is winter. This is how it would do here once spring comes.</p>' : '') +
        lackList(c.missing.slice(0, 2), advice) +
        more(
          (c.missing.length ? `<h4>What is wrong here</h4>${lackList(c.missing, measured)}` : '') +
            `${about(s)}<h4>The soil here</h4>${triangle(world, i)}${mixBar(world, i)}<h4>Every condition</h4>` +
            Object.entries({ ...s.needs, ...s.young })
              .map(([id, r]) => {
                const n = FKEYS.indexOf(id),
                  f = FACTORS[n],
                  v = world.value(n, i, seed),
                  [low, high] = spanOf(f, world.bio),
                  p = (x) => clamp((x - low) / (high - low)) * 100,
                  band = (a, b, c) => `<u class="${c}" style="left:${p(a)}%;right:${100 - p(b)}%"></u>`;
                return `<div class="need${v < r[1] || v > r[2] ? ' bad' : ''}"><span>${id === 'temp' ? 'Average temperature' : f.name}</span><div>${band(r[0], r[3], '')}${band(r[1], r[2], 'ok')}<s style="left:${p(v)}%"></s></div><span>${v.toFixed(id === 'wind' ? 1 : 0)}${f.unit}</span></div>`;
              })
              .join(''),
        ) +
        '<button class="big" data-do="take">Take these seeds</button>' +
        (world.has('mixer')
          ? `<button class="turn" data-do="blend">${blend.includes(seed) ? 'Take out of the mix' : mix().length > 2 ? 'The mix is full' : 'Add to the mix'}</button>${mix().length ? `<p class="fine">${mix().length > 1 ? 'Sown together in a patch' : 'In the mix so far'}: ${listed(mix().map((k) => SPECIES[k].name))}</p>` : ''}`
          : '');
      $('#seed').scrollTop = 0;
      $('#pick span').innerHTML = `<b>${s.name}</b>${c.word}`;
    }
    // The seed photographs, grouped and sorted. The mouse wheel steps through seeds in this same order.
    function trays() {
      const i = target(),
        all = world.kinds.slice(),
        meal = (k) => foodOf(SPECIES[k]),
        eats = sort === 'food', // the plants that feed you, with what each gives in place of a bar
        eff = eats ? { name: 'Gives food' } : EFFECTS.find((e) => e.id === sort),
        C1 = SPECIES.map((s, k) => all.includes(k) && checkup(world, k, i)),
        alive = living();
      let groups,
        pool = all;
      if (only.none) pool = pool.filter((k) => !notes.planted[noted(SPECIES[k])] && !alive[k]);
      const does = (k) => (eats ? meal(k) : effects(SPECIES[k]).some((e) => e.id === sort));
      if (eff && !eats) pool.sort((a, b) => SPECIES[b].gives[sort] - SPECIES[a].gives[sort]);
      if (only.ready) {
        // By how they would do here. With a job chosen as well, only plants that do it, strongest first
        if (eff) pool = pool.filter(does);
        else
          pool.sort(
            (a, b) => C1[b].q - C1[a].q || C1[a].missing.length - C1[b].missing.length || SPECIES[b].stage - SPECIES[a].stage,
          );
        groups = [
          ['Ready to plant here', 'ok'],
          ['Would live, but short of something', 'poor'],
          ['Would die here', 'bad'],
        ].map(([t, s]) => [t, pool.filter((k) => world.awake[k] && C1[k].state === s)]);
        groups.push(['Still asleep', pool.filter((k) => !world.awake[k])]);
        if (!groups[0][1].length) groups.unshift(['None of these are ready for this spot', null]);
      } else if (eff)
        groups = [
          [eats ? eff.name : `${eff.name}, strongest first`, pool.filter(does)],
          [eats ? 'No food' : 'Little or no effect', pool.filter((k) => !does(k))],
        ];
      else groups = world.bio.stages.map((t, n) => [t, pool.filter((k) => SPECIES[k].stage === n)]);
      if (!pool.length) groups = [['You have tried every plant like this', null]];
      order = groups.flatMap((g) => g[1] || []).filter((k) => world.awake[k]);
      if (!order.length) order = world.kinds.filter((k) => world.awake[k]); // the wheel always has somewhere to go
      for (const b of $$('#sorts button'))
        b.setAttribute('aria-pressed', b.dataset.only ? only[b.dataset.only] : !eff && !only.ready && !only.none);
      $('#sorts select').value = eff ? sort : '';
      $('#sorts select').classList.toggle('on', !!eff);
      $('#where').textContent = world.kinds.every((k) => world.awake[k])
        ? 'Every seed is awake'
        : `${world.awake.filter(Boolean).length} of ${world.kinds.length} seeds awake`;
      $('#trays').replaceChildren(
        ...groups
          .filter((g) => !g[1] || g[1].length)
          .map(([t, ks]) => {
            return el(
              'div',
              'tray',
              el('h3', '', t),
              el(
                'div',
                '',
                ...(ks || []).map((k) => {
                  const b = packets[k],
                    c = C1[k],
                    u = b.querySelector('u');
                  u.hidden = !eff || eats;
                  u.firstChild.style.width = (eff && !eats ? clamp(SPECIES[k].gives[sort] / eff.max) : 0) * 100 + '%';
                  const id = SPECIES[k].id,
                    awake = world.awake[k],
                    had = notes.planted[noted(SPECIES[k])] || alive[k];
                  b.dataset.state = !awake ? 'asleep' : notes.fresh[id] ? 'new' : c.state;
                  b.querySelector('em').textContent = !awake
                    ? 'Asleep'
                    : eats && meal(k)
                      ? FOODS[meal(k)[0]].name
                      : (notes.fresh[id] ? 'New, ' : '') + (CLIMBS[k] ? `${trunks(k)} trees for it` : `${share(k)} of map`);
                  const n = b.querySelector('b');
                  n.hidden = !had;
                  n.textContent = alive[k];
                  n.classList.toggle('gone', !alive[k]);
                  const q = b.querySelector('q');
                  q.textContent = world.seeds[k];
                  q.classList.toggle('gone', !world.seeds[k]);
                  b.title = `${awake ? c.word : 'Still asleep'}. ${world.seeds[k]} seeds left. ${had ? `${alive[k]} growing now` : 'Not planted yet'}`;
                  return b;
                }),
              ),
            );
          }),
        sort === 'stage' && !only.ready && !only.none
          ? el(
              'p',
              'fine',
              `The sensors found nothing in this ${world.bio.survey[1]} for the other ${SPECIES.length - all.length}. Their drawers stay shut.`,
            )
          : '',
      );
    }
    function sortBy(id, also = {}) {
      sort = id;
      only = { ready: !!also.ready, none: !!also.none };
      trays();
      press('.seed', 'k', seed);
      $('#trays').scrollTop = 0;
      if (narrow()) $('#shelf').scrollIntoView({ block: 'start' });
    }
    // The weather where you stand, and across the whole planet
    const whole = { week: -1, world: null, v: [0, 0, 0] };
    const tideTold = () => {
      const { high, left } = world.turning();
      return `<em class="tide">${high ? 'Tide coming in, high' : 'Tide going out, low'} in ${lasting(Math.max(1, left))}</em>`;
    };
    function climate() {
      const F = [world.temp, world.hum, world.wind],
        mean = (f) => f.reduce((a, b) => a + b, 0) / N;
      const gale = [world.seasonal, 0, life.gale(world)];
      if (whole.week !== world.week || whole.world !== world)
        Object.assign(whole, { week: world.week, world, v: [mean(world.temp), mean(world.hum), world.breeze] });
      const i = spot(),
        air = world.air || SPELLS.find((s) => s.id === life.hold?.id), // named for as long as you can see it
        row = (name, [t, h, w]) =>
          `<span>${name}</span><b>${t.toFixed(0)} °C</b><b>${h.toFixed(0)}% humid</b><b>${w.toFixed(w < 1.95 ? 1 : 0)} m/s wind</b>`,
        text =
          row(
            'Here',
            F.map((f, n) => f[i] + gale[n]),
          ) +
          row(
            world.bio.whole || 'Planet',
            whole.v.map((v, n) => v + gale[n]),
          ) +
          (air ? `<em>${air.name}</em>` : '') +
          (world.bio.sea ? tideTold() : '') +
          (!world.has('watch') || !world.showers || air
            ? ''
            : `<em class="next">${world.coming ? `${SPELLS.find((s) => s.id === world.coming).name} in about ${Math.max(1, Math.round(world.calm / 60))} min` : 'Nothing on its way yet'}</em>`);
      if (text !== climate.text) $('#climate').innerHTML = climate.text = text;
      $('#acts [data-do=cloud]').classList.toggle('wait', !world.salted);
    }
    const taken = () => world.kinds.filter((k) => notes.found[noted(SPECIES[k])] !== undefined).length; // kinds that have grown here
    function status() {
      const s = world.stats,
        { goals } = world.bio,
        G = goals[world.goal],
        e = $('#goal');
      $('#date').textContent = dated(world.week);
      climate();
      {
        const day = hour > 5.4 && hour < 19.5,
          t = day ? (hour - 5.4) / 14.1 : ((hour > 12 ? hour - 24 : hour) + 4.5) / 9.9,
          a = Math.PI * (1 - clamp(t)),
          o = $('#orb');
        o.setAttribute('cx', 24 + Math.cos(a) * 19);
        o.setAttribute('cy', 33 - Math.sin(a) * 19);
        o.style.fill = day ? 'var(--sun)' : '#cfe0ff';
      }
      const [a, b] = G ? world.progress() : [1, 1],
        n = (v) => (G.unit ? (v < 10 ? v.toFixed(1).replace('.0', '') : v.toFixed(0)) : v);
      e.querySelector('h2').textContent = G ? G.text : 'This world is alive';
      e.querySelector('i').style.width = clamp(a / b) * 100 + '%';
      e.querySelector('p').textContent = G
        ? `${G.hint}${G.gift ? ' It brings back a recipe, too.' : ''} So far: ${n(a)}${G.unit}.`
        : 'Every goal is met. Wander, rest, and see how far the green will spread.';
      if (world.goal > goalSeen) {
        toast(
          goals[world.goal - 1].text.replace(/^\w+/, (m) => 'You ' + DONE[m]),
          G ? 'Next: ' + G.text.toLowerCase() : 'Every goal here is met. This land is alive again.',
          6000,
        );
        for (const id of world.gifts.splice(0))
          toast(
            DISHES.find((d) => d.id === id).name,
            'The ship can make it now',
            6000,
            DISHES.find((d) => d.id === id),
          );
        sound.note('goal');
        hint();
      }
      goalSeen = world.goal;
      // First times, written down in the field notes
      world.kinds.forEach((k) => {
        const p = SPECIES[k];
        if (notes.found[noted(p)] === undefined && s.grown[p.id] > 0) {
          notes.found[noted(p)] = world.week;
          if (status.ready) {
            toast(`${p.name} has taken hold`, `${taken()} of ${world.kinds.length} kinds`);
            sound.note('found');
          }
        }
      });
      const g = green();
      for (const [id, on, t, sub] of [
        ['carpet', () => s.rich > 0.02, 'Grass is spreading on its own', 'It follows rich, damp soil'],
        [
          'lichen',
          () => s.walls > 0.002 || world.lichen.some((v) => v > 45),
          'Lichen is spreading on the rocks',
          'The air is humid enough now. It comes by itself',
        ],
        [
          'vine',
          () => world.vine.some((v) => v > 55),
          'Vines are climbing a tree',
          'Moss has sat on it for a long time. The taller the tree, the longer they grow',
        ],
        world.bio.cold
          ? ['moss', () => s.walls > 0.03, 'Red lichen is climbing the cliffs', 'It needs damp air, and it doesn’t mind the cold']
          : ['moss', () => s.walls > 0.03, 'Moss is climbing the cliffs', 'Ferns and hanging plants follow it'],
        ['blue', () => g > 0.4, 'The dust is clearing from the sky', ''],
        [
          'baked',
          () => s.baked > 0.12,
          'The open ground is turning to clay',
          world.muddy
            ? 'Floods leave mud near the river, and bare ground seals. Wild radish and giant sacaton root through it, or dig rubble from a cliff and pour it on'
            : 'Rain seals land that nothing covers. Saltbush, galleta and mesquite can root through it, or dig rubble from a cliff and pour it on',
        ],
      ])
        if (!notes.seen[id] && on() && once(id) && status.ready) {
          toast(t, sub);
          sound.note('found');
        }
      // The turn of the year, where there is one
      const deep = world.winter,
        turn = deep > 0.03 && world.week % YEAR > YEAR / 2 ? 'winter' : deep < 0.12 ? 'summer' : status.turn;
      if (status.turn && status.ready && status.on === world && turn !== status.turn)
        toast(
          ...(turn === 'winter'
            ? [
                'Winter is coming down the valley',
                'Gather what is ripe soon: plants drop it when the snow settles. Then they rest until spring',
              ]
            : ['The snow is going', 'Everything that rested under it is waking up, and the meltwater soaks in']),
          7000,
        );
      status.turn = turn;
      status.on = world;
      status.ready = true;
      if (screen === 'map')
        $('#stages').innerHTML = world.bio.stages.map((t, n) => `<span>${t} ${Math.round(s.cover[n] * 100)}%</span>`).join('');
    }
    const hint = () => {
        $('#goal').classList.add('open');
        clearTimeout(hint.t);
        hint.t = setTimeout(() => $('#goal').classList.remove('open'), 16000);
      },
      green = () => Math.max(world.green, world.stats.any * 0.8);
    const graphs = new Graphs({
        get world() {
          return world;
        },
        photo,
      }),
      reading = () =>
        screen === 'notes' || screen === 'travel' || screen === 'graphs' || screen === 'galley' || screen === 'meal'; // time waits, and the land rests behind the page
    let refit = 0;
    addEventListener('resize', () => {
      clearTimeout(refit);
      if (screen === 'graphs') refit = setTimeout(() => screen === 'graphs' && graphs.draw(), 150);
    });
    // What is in the pantry, and what the ship can make of it. Dishes you could make now come first, then the closest ones
    const tray = []; // what is in the printer, as places in FOODS
    const grows = (k) => placesOf(FOODS[k].id).some(been); // you have been where it grows
    const inside = (d) => PARTS[DISHES.indexOf(d)];
    const dose = (d, k) => `${d.need[FOODS[k].id]}\u00a0×\u00a0${FOODS[k].name.toLowerCase()}`;
    const lower = (d) => d.name.replace(/^\w/, (c) => c.toLowerCase());
    // What you catch yourself thinking about: the dish you are nearest to being able to find
    function longing() {
      if (!Object.keys(world.made).length && !world.tried.size)
        return 'Every meal on the way here came out of this printer, and every one was beige. It has never had anything that grew. Put a few things in, and see what it makes of them.';
      const near = (d) => inside(d).reduce((a, k) => a + (world.food[k] ? 1 : grows(k) ? 0 : -9), 0) / inside(d).length,
        [d] = REAL.filter((d) => !world.known[d.id]).sort((a, b) => near(b) - near(a));
      return d ? `I keep thinking about ${d.wish}.` : 'Everything I missed, all of it. I could stay here.';
    }
    /* The dish you have pinned, by id in the notes, so it comes along when you fly. One you only half remember shows the part you know. */
    const pinned = () => {
        const d = DISHES.find((d) => d.id === notes.pin);
        return d && (world.known[d.id] || world.hunch[d.id]) ? d : null;
      },
      wants = (d) =>
        world.known[d.id]
          ? inside(d).map((k) => ({ k, n: d.need[FOODS[k].id] }))
          : world.hunch[d.id].map((k) => (k < 0 ? { k: ~k, like: FOODS[~k].is } : { k, n: 1 }));
    // Where to get more of a food: the plant of it that does best here, or the place it grows
    function source(k, alive) {
      const own = Object.keys(FOODS[k].from).map(kindOf),
        [here] = own
          .filter((s) => world.kinds.includes(s))
          .sort((a, b) => alive[b] - alive[a] || world.awake[b] - world.awake[a]);
      if (here !== undefined)
        return `${SPECIES[here].name}, ${alive[here] ? `${alive[here]} growing` : world.awake[here] ? 'none growing yet' : 'seed still asleep'}`;
      const other = placesOf(FOODS[k].id).find(been);
      return other ? `Grows in the ${BIOMES[other].name.toLowerCase()}` : "Doesn't grow here";
    }
    function pinCard() {
      const e = $('#pin'),
        d = pinned();
      e.hidden = !d;
      if (!d) return;
      const sure = world.known[d.id],
        list = wants(d),
        ready = sure && world.canMake(d),
        short = list.filter((w) => w.like || world.food[w.k] < w.n),
        alive = living(),
        html =
          `<b>${sure ? d.name : 'Half remembered'}</b><small>${ready ? 'Ready to make' : `${list.length - short.length} of ${inside(d).length}`}</small>` +
          (ready
            ? '<span>You have everything. Go to your ship.</span>'
            : short
                .map((w) =>
                  w.like
                    ? `<span>Something ${w.like}</span>`
                    : `<span>${FOODS[w.k].name} <i>${world.food[w.k]} of ${w.n}</i><em>${source(w.k, alive)}</em></span>`,
                )
                .join(''));
      if (html !== pinCard.was) e.innerHTML = pinCard.was = html;
      if (ready && notes.pinReady !== d.id) {
        notes.pinReady = d.id;
        toast(`You have everything for ${lower(d)}`, 'The ship can make it whenever you like');
        sound.note('found');
      } else if (!ready && notes.pinReady) delete notes.pinReady;
    }
    // Plants in trouble: a marker by the round map, dots on it, and a word the first time a kind gets there
    let ills = [];
    // Put away on the big map, they are gone from the round one too, and stay so the next time you play
    const showIlls = (on) => {
      prefs.ills = on;
      prefsSave();
      tend(performance.now());
    };
    const wrongs = (o) => LACKS[FKEYS[o.f]][o.low ? 'low' : 'high'] || [],
      toldOf = new Map(); // kind: when you were last told, in real time
    function tend(now) {
      if (tend.world !== world) {
        tend.world = world;
        toldOf.clear();
      }
      ills = world.ailing();
      const bad = ills.filter((o) => o.grave),
        n = bad.reduce((a, o) => a + o.at.length, 0),
        e = $('#alarm');
      e.hidden = !n || guide.on || !prefs.ills;
      if (n) {
        e.replaceChildren(`${n}`, el('span', '', ' struggling'));
        e.ariaLabel = `${n} plants are struggling. Open the map to see where`;
      }
      tend.dots = (prefs.ills ? bad : []).flatMap((o) => o.at.slice(0, 60).map(([l, i]) => [world.px(l, i), world.py(l, i)]));
      if (screen === 'map') trouble();
      if (screen !== 'play' || guide.on || now - (tend.told ?? -1e9) < 180000) return;
      const o = bad.find((o) => !(now - toldOf.get(o.k) < 1200000)); // one kind at a time, and not the same one again for a good while
      if (!o) return;
      toldOf.set(o.k, (tend.told = now));
      toast(
        `${SPECIES[o.k].name} is struggling`,
        `${wrongs(o)[1] || 'The ground has changed'} for ${o.at.length} of ${o.all}. ${touch ? 'Tap the round map' : 'Press M'} to see where`,
        6000,
      );
    }
    // The same on the map, with what would help
    let illPick = -1;
    function trouble() {
      const e = $('#trouble'),
        shown = ills.slice(0, innerHeight <= 480 || innerWidth <= 480 ? 2 : 4);
      if (!ills.some((o) => o.k === illPick)) illPick = -1;
      const pick = ills.find((o) => o.k === illPick);
      if (pick && !shown.includes(pick)) shown.push(pick);
      const html = !ills.length
        ? '<p>No plants are struggling.</p>'
        : `<h2>Struggling</h2><button class="turn" data-do="ills">${prefs.ills ? 'Hide' : 'Show'}</button>` +
          (prefs.ills ? shown : []) // put away, it is only its title
            .map(
              (o) =>
                `<button class="ill" data-ill="${o.k}" aria-pressed="${o.k === illPick}"><b>${SPECIES[o.k].name}</b><i>${o.at.length}</i></button>${o.k === illPick ? `<p><b>${wrongs(o)[1] || ''}</b> ${wrongs(o)[2] || ''}</p>` : ''}`,
            )
            .join('');
      if (html !== trouble.was) e.innerHTML = trouble.was = html;
    }
    // A ring round each of them. Those close together share one
    const illCanvas = $('#ills'),
      illG = illCanvas.getContext('2d');
    function drawIlls() {
      const q = Math.min(2, devicePixelRatio || 1),
        w = Math.round(innerWidth * q),
        h = Math.round(innerHeight * q);
      if (illCanvas.width !== w || illCanvas.height !== h) Object.assign(illCanvas, { width: w, height: h });
      illG.setTransform(q, 0, 0, q, 0, 0);
      illG.clearRect(0, 0, innerWidth, innerHeight);
      if (!prefs.ills) return;
      const seen = new Set();
      for (const o of ills) {
        if (illPick >= 0 && o.k !== illPick) continue;
        for (const [l, i] of o.at) {
          const key = ((i / W / 2) | 0) * W + (((i % W) / 2) | 0);
          if (seen.has(key)) continue;
          seen.add(key);
          const x = toX(world.px(l, i)),
            z = toZ(world.py(l, i));
          rp.set(x, ground.at(x, z), z).project(cam);
          const a = ((rp.x + 1) / 2) * innerWidth,
            b = ((1 - rp.y) / 2) * innerHeight;
          if (a < -20 || b < -20 || a > innerWidth + 20 || b > innerHeight + 20) continue;
          illG.beginPath();
          illG.arc(a, b, o.grave || illPick >= 0 ? 9 : 6, 0, 7);
          illG.lineWidth = 5;
          illG.strokeStyle = 'rgba(27,20,32,.75)';
          illG.stroke();
          illG.lineWidth = 2.5;
          illG.strokeStyle = o.grave || illPick >= 0 ? '#ffbd6e' : '#fff3df';
          illG.stroke();
        }
      }
    }
    // Patch notes: on the first visit after an update, over the title page. `all` from the menu, to read them again
    function news(all) {
      const next = all === true ? CHANGES : CHANGES.filter((c) => c.id > (prefs.news ?? CHANGES[0].id - 1)),
        about = (c) => {
          const e = el('article', '', el('h2', '', c.title), el('p', 'fine', c.date));
          for (const [part, lines] of Object.entries(c.parts))
            e.append(el('h3', '', part), el('ul', '', ...lines.map((t) => el('li', '', t))));
          return e;
        };
      if (!next.length) return;
      $('#told').replaceChildren(...next.map(about));
      $('#news').hidden = false;
      $('#told').scrollTop = 0;
      $('#news .big').focus({ preventScroll: true });
    }
    const remembered = () => `${REAL.filter((d) => world.known[d.id]).length} of ${REAL.length}`;
    function galley() {
      const { food, made, known, hunch } = world;
      for (let i = tray.length; i--;) if (!food[tray[i]]) tray.splice(i, 1);
      $('#craving').textContent = longing();
      $('#pantry').replaceChildren(
        ...FOODS.map((f, k) => ({ f, k }))
          .sort((a, b) => !food[a.k] - !food[b.k])
          .map(({ f, k }) => {
            const e = el(
              food[k] ? 'button' : 'div',
              food[k] ? '' : 'no',
              picture(FOOD_ART[f.id]),
              f.name,
              el('small', '', food[k] ? `${food[k]}${food[k] >= world.larder ? ', full' : ''}` : from(f)),
            );
            if (food[k]) e.dataset.food = k;
            return e;
          }),
      );
      // A place you haven't been to is only hinted at
      function from(f) {
        const all = placesOf(f.id),
          at = all.includes(world.bio.id) ? world.bio.id : all.find(been),
          plants = Object.keys(f.from)
            .map((id) => SPECIES[kindOf(id)])
            .filter((s) => s.lives.includes(at));
        return at
          ? `From ${listed(plants.map((p) => p.name))}${at === world.bio.id ? '' : `, in the ${BIOMES[at].name.toLowerCase()}`}`
          : `Doesn't grow here. The ${BIOMES[all[0]].name.toLowerCase()}, perhaps?`;
      }
      const pinButton = (d) => {
        const on = notes.pin === d.id,
          b = el('button', 'turn', on ? 'Unpin' : 'Pin');
        b.dataset.pin = DISHES.indexOf(d);
        b.ariaLabel = `${on ? 'Unpin' : 'Pin'} ${world.known[d.id] ? lower(d) : 'this half remembered dish'}`;
        return b;
      };
      const have = (d) => inside(d).reduce((a, k) => a + Math.min(1, food[k] / d.need[FOODS[k].id]), 0) / inside(d).length;
      const chips = (list) => {
        const p = el('p', 'needs');
        list.forEach(([text, ok], i) => p.append(i ? ', ' : '', el('span', ok ? 'ok' : '', text)));
        return p;
      };
      $('#dishes').previousElementSibling.dataset.count = remembered();
      $('#dishes').replaceChildren(
        // Recipes you know, those you can make first
        ...DISHES.filter((d) => known[d.id])
          .map((d) => ({ d, h: have(d) }))
          .sort(
            (a, b) => !!a.d.secret - !!b.d.secret || (b.h >= 1) - (a.h >= 1) || (a.d.id in made) - (b.d.id in made) || b.h - a.h,
          )
          .map(({ d, h }) => {
            const old = d.id in made,
              e = el('div', old || h >= 1 ? '' : 'no', picture(DISH_ART[d.id]), el('h4', '', d.name));
            e.append(chips(inside(d).map((k) => [dose(d, k), food[k] >= d.need[FOODS[k].id]])));
            if (h >= 1) {
              const b = el('button', 'big', old ? 'Make again' : 'Make');
              b.dataset.make = DISHES.indexOf(d);
              e.append(b);
            }
            e.append(pinButton(d));
            if (old) e.append(el('p', '', d.memory));
            return e;
          }),
        // And those you are on to
        ...DISHES.filter((d) => hunch[d.id]).map((d) => {
          const sure = hunch[d.id].filter((k) => k >= 0),
            hint = hunch[d.id].filter((k) => k < 0),
            more = inside(d).length - sure.length - hint.length,
            e = el('div', 'hunch', picture(DISH_ART[d.id]), el('h4', '', 'Half remembered'));
          e.append(
            chips([
              ...sure.map((k) => [FOODS[k].name.toLowerCase(), food[k]]),
              ...hint.map((k) => [`something ${FOODS[~k].is}`]),
              ...(more ? [[more > 1 ? `${more} more things` : 'one more thing']] : []),
            ]),
          );
          if (sure.some((k) => food[k])) {
            const b = el('button', 'turn', 'Put these in');
            b.dataset.set = DISHES.indexOf(d);
            e.append(b);
          }
          e.append(pinButton(d));
          return e;
        }),
      );
      const lost = REAL.filter((d) => !known[d.id] && !hunch[d.id]);
      $('#lost-n').textContent = lost.length
        ? `${lost.length} more, somewhere. The land brings some of them back when it gets better.`
        : '';
      $('#lost').replaceChildren(...lost.map((d) => picture(DISH_ART[d.id], 112)));
      // One of every kind of failure, the latest of each
      const flops = {};
      for (const m of world.tried) {
        const ks = FOODS.map((f, k) => k).filter((k) => (m >> k) & 1),
          f = flopOf(ks);
        flops[f.id] = { f, ks };
      }
      const worst = Object.values(flops);
      $('#flops').previousElementSibling.hidden = !worst.length;
      $('#flops').previousElementSibling.dataset.count = `${worst.length} of ${FLOPS.length}`;
      $('#flops').replaceChildren(...worst.map(({ f, ks }) => el('div', '', picture(flopArt(f, ks), 168), f.name)));
      setOut();
    }
    // The tray: what is in it, and what it could be. flop: what came out instead, and what it was made of
    function setOut(say, flop) {
      const n = dishOf(tray),
        d = world.known[DISHES[n]?.id] && DISHES[n],
        old = n < 0 && world.tried.has(maskOf(tray)),
        b = $('#mixing .big');
      $('#slots').replaceChildren(
        ...Array.from({ length: TRAY }, (_, i) => {
          const k = tray[i];
          if (k === undefined) return el('span');
          const e = el('button', '', picture(FOOD_ART[FOODS[k].id], 140));
          e.dataset.food = k;
          e.ariaLabel = `Take out ${FOODS[k].name.toLowerCase()}`;
          return e;
        }),
      );
      for (const e of $$('#pantry button')) e.ariaPressed = tray.includes(+e.dataset.food);
      const lacks = d && inside(d).filter((k) => world.food[k] < d.need[FOODS[k].id]);
      b.textContent = d ? 'Make it' : 'Try it';
      b.disabled = !tray.length || !!lacks?.length || old;
      $('#tray').classList.toggle('flopped', !!flop);
      $('#flop').hidden = !flop;
      $('#flop').classList.remove('toss');
      if (flop) $('#flop').replaceChildren(picture(flopArt(flop, flop.ks), 260));
      // A dish you know shows itself beside the tray
      const ready = $('#ready');
      $('#tray').classList.toggle('knows', !!d);
      ready.hidden = !d;
      if (d)
        ready.replaceChildren(
          picture(DISH_ART[d.id], 260),
          el('b', '', d.name),
          lacks.length ? el('small', '', `It takes ${listed(lacks.map((k) => dose(d, k)))}`) : '',
        );
      $('#verdict').replaceChildren(
        flop ? el('b', '', `${flop.name} `) : '',
        say ||
          (d
            ? ''
            : old
              ? `You have tried that one: ${flopOf(tray).name.toLowerCase()}.`
              : tray.length
                ? 'One of each goes in, whatever comes out.'
                : 'Up to five things from the pantry.'),
      );
      $('#mixing [data-do=empty]').hidden = !tray.length;
      $('#mixing [data-do=guess]').hidden = !world.food.some((v) => v);
    }
    // In or out of the tray
    function toTray(k) {
      if ($('#tray').classList.contains('going')) return;
      const at = tray.indexOf(k);
      if (at >= 0) tray.splice(at, 1);
      else if (tray.length < TRAY) tray.push(k);
      else return sound.note('no');
      if (at >= 0) sound.note('pick', -5);
      else sound.pops(1);
      setOut();
      if (at < 0) $('#slots').children[tray.length - 1].classList.add('in');
    }
    function putIn(ks) {
      if ($('#tray').classList.contains('going')) return;
      tray.splice(0, TRAY, ...ks);
      sound.pops(ks.length);
      setOut();
      for (const e of $$('#slots button')) e.classList.add('in');
      $('#tray').scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' });
    }
    // Two or three things that have not been together before. Now and then the hand knows more than the head
    function guess() {
      const own = FOODS.map((f, k) => k).filter((k) => world.food[k]),
        fits = PARTS.filter((p, n) => !DISHES[n].secret && !world.known[DISHES[n].id] && p.every((k) => world.food[k]));
      if (fits.length && Math.random() < 0.25) return putIn(fits[(Math.random() * fits.length) | 0]);
      for (let t = 0; t < 60; t++) {
        const ks = own
          .map((k) => [Math.random(), k])
          .sort((a, b) => a[0] - b[0])
          .slice(0, 2 + ((Math.random() * 2) | 0))
          .map((e) => e[1]);
        if (!world.tried.has(maskOf(ks)) && !world.known[DISHES[dishOf(ks)]?.id]) return putIn(ks);
      }
      setOut('Nothing new comes to mind. Something else may have to grow first.');
    }
    // It hums, everything slides together, and it is either something or it is not
    function tryOut() {
      const e = $('#tray');
      if (e.classList.contains('going') || !tray.length) return;
      const n = dishOf(tray);
      if (n >= 0 && world.known[DISHES[n].id]) return make(n);
      const r = world.mix(tray, grows),
        flop = r.dish ? null : { ...flopOf(tray), ks: [...tray] },
        long = still ? 0.1 : 1.15;
      save();
      e.classList.add('going');
      sound.print(long, flop ? flop.sound : '');
      $('#verdict').textContent = '\u00a0';
      $('#mixing .big').disabled = true;
      setTimeout(() => {
        e.classList.remove('going');
        if (screen !== 'galley') return;
        if (r.dish && world.canMake(r.dish)) return make(n, true);
        if (r.dish) {
          sound.note('found');
          galley();
          return setOut('That is it!');
        }
        galley();
        setOut(r.say, flop);
      }, long * 1000);
    }
    // Off the tray with it. What went in is still picked, so you can swap one thing and try again
    function bin() {
      const e = $('#flop');
      if (e.hidden || e.classList.contains('toss')) return;
      e.classList.add('toss');
      sound.pops(1);
      setTimeout(() => e.classList.contains('toss') && setOut(), still ? 0 : 250);
    }
    // The ship prints it, layer by layer, and then you remember
    function make(k, fresh) {
      const d = DISHES[k],
        first = !(d.id in world.made);
      if (!world.make(d)) return;
      if (notes.pin === d.id) delete notes.pin;
      tray.length = 0;
      const all = first && !d.secret && REAL.every((d) => d.id in world.made);
      $('#plate').replaceChildren(picture(DISH_ART[d.id], 560));
      $('#dish').textContent = d.name;
      $('#memory').replaceChildren(
        ...d.memory.match(/[^.?]+[.?]\s*/g).map((t, i) => {
          const e = el('span', '', t);
          e.style.setProperty('--i', i);
          return e;
        }),
      );
      $('#meal').classList.remove('eaten');
      $('#meal').classList.toggle('odd', !!d.secret);
      $('#meal .big').textContent = d.eat || (d.drink ? 'Drink' : 'Eat');
      $('#count').textContent = all
        ? 'That was the last one. You have made everything you remember.'
        : !first
          ? ''
          : d.secret
            ? 'That was not on any menu.'
            : `${fresh ? 'A new recipe. ' : ''}${remembered()} remembered`;
      const got = first ? worth(d) : 0;
      $('#gained').hidden = !got;
      $('#gained').textContent = `+${got} inspiration`;
      show('meal');
      sound.print(still ? 0.2 : 2.6, d.secret ? 'odd' : 'found');
      stock();
      save();
    }
    // One mouthful, and for a moment you are somewhere else
    function eat() {
      const m = $('#meal');
      if (m.classList.contains('eaten')) return show(Object.keys(world.tech).length ? 'galley' : 'workshop'); // the first meal leads straight to the first idea
      m.classList.add('eaten');
      const odd = m.classList.contains('odd');
      m.querySelector('.big').textContent = odd ? 'Right, then' : 'Open your eyes';
      sound.note(odd ? 'odd' : 'memory');
    }
    // The workshop: what you could make next, and what you have
    let idea = '';
    function workshop(id) {
      const { spare } = world,
        open = (t) => !t.after?.some((a) => !world.has(a)),
        can = (t) => !world.has(t.id) && open(t) && world.price(t) <= spare;
      idea =
        id || (techOf(idea) && !world.has(idea) ? idea : (TECHS.find(can) || TECHS.find((t) => !world.has(t.id)) || TECHS[0]).id);
      $('#spare').replaceChildren(
        el('b', '', `${spare}`),
        ` inspiration${spare ? '' : '. Every dish you eat for the first time gives you some'}`,
      );
      $('#tree').replaceChildren(
        ...BRANCHES.map((b) => {
          const list = TECHS.filter((t) => t.branch === b.id),
            e = el('div', '', el('h3', '', b.name));
          for (const t of list) {
            const own = world.has(t.id),
              n = el('button', own ? 'own' : can(t) ? 'can' : open(t) ? 'open' : 'shut'),
              root = t.after?.find((a) => techOf(a).branch === b.id);
            if (root) n.classList.add('stem'); // it hangs from the idea before it
            n.classList.toggle('lit', !!root && world.has(root));
            n.dataset.tech = t.id;
            n.ariaPressed = t.id === idea;
            n.innerHTML = `<i>${I(t.icon)}</i><span>${t.name}</span><small>${own ? 'Made' : world.price(t) || 'Free'}</small>`;
            e.append(n);
          }
          return e;
        }),
      );
      const t = techOf(idea),
        own = world.has(t.id),
        need = (t.after || []).filter((a) => !world.has(a)),
        price = world.price(t),
        b = el('button', 'big', price ? `Make it for ${price}` : 'Make it');
      b.dataset.do = 'invent';
      b.disabled = !can(t);
      const face = el('i');
      face.innerHTML = I(t.icon);
      $('#idea').replaceChildren(
        face,
        el('h2', '', t.name),
        el('p', '', t.does),
        own
          ? el('p', 'fine', HOW[t.id]?.[+touch] || 'Made, and in use')
          : need.length
            ? el('p', 'fine', `The ${listed(need.map((a) => techOf(a).name.toLowerCase()))} has to come first`)
            : !price
              ? el(
                  'p',
                  'fine',
                  t.id === 'finder'
                    ? 'You have run out of a seed, so this one costs nothing'
                    : 'You have thought of everything else',
                )
              : spare < price
                ? el('p', 'fine', `${price - spare} more inspiration needed. Eat something new`)
                : '',
        own ? '' : b,
      );
    }
    function invent() {
      if (!world.invent(idea)) return sound.note('no');
      sound.note('found');
      equip();
      save();
      workshop(idea);
      $(`#tree [data-tech=${idea}]`).classList.add('new');
    }
    function journal() {
      lapse.open(album.pics);
      const n = taken();
      $('#story').textContent = !n
        ? world.bio.empty
        : `${world.bio.name}, year ${year(world.week)}. ${n} of ${world.kinds.length} kinds of plant have taken hold, and ${Math.round(world.stats.any * 100)}% of the land is green.`;
      $('#goals').replaceChildren(
        ...world.bio.goals.map((g, i) =>
          el(
            'li',
            i < world.goal ? 'done' : i === world.goal ? 'now' : '',
            el('span', '', g.text, g.gift && i >= world.goal ? el('small', '', 'Brings back a recipe') : ''),
          ),
        ),
      );
      // Pictures of what you have found. no and yes: what to write under those you haven't, and those you have
      const tally = (id, n, all) => ($(id).previousElementSibling.dataset.count = `${n} of ${all}`);
      tally('#goals', world.goal, world.bio.goals.length);
      const shelf = (id, list, first, got, no, yes) => {
        tally(id, list.filter((s) => got[noted(s)] !== undefined).length, list.length);
        $(id).replaceChildren(
          ...list.map((s, k) => {
            const w = got[noted(s)],
              none = w === undefined;
            return el(
              'div',
              none ? 'no' : '',
              photo(first ? first + k : world.kinds[k]),
              none && first ? 'Not found yet' : s.name,
              el('small', '', none ? no : yes(s, w)),
            );
          }),
        );
      };
      shelf(
        '#found',
        world.kinds.map((k) => SPECIES[k]),
        0,
        notes.found,
        'Not yet',
        (s, w) => `Since ${monthOf(w)}, year ${year(w)}`,
      );
      shelf(
        '#finds',
        FINDS,
        SPECIES.length,
        notes.finds,
        'Somewhere under the ground',
        (s, n) => s.note + (n > 1 ? ` You have ${n}.` : ''),
      );
    }

    // The tutorial, and what it may see and do
    const guide = new Guide({
      me,
      get touch() {
        return touch;
      },
      get seed() {
        return inHand;
      },
      get screen() {
        return screen;
      },
      get scanning() {
        return layer !== 'land';
      },
      get arriving() {
        return !!glide;
      },
      // Whether a plant is in the crosshair
      get looking() {
        return !!aim && TALLEST.some((l) => world.sp[l][aim.i]);
      },
      get grain() {
        return world.food[0];
      },
      get fed() {
        return Object.keys(world.made).length > 0;
      },
      get tools() {
        return Object.keys(world.tech).length;
      },
      get week() {
        return world.week;
      },
      get planted() {
        // By plant alone, wherever it is
        return Object.fromEntries(world.kinds.map((k) => [SPECIES[k].id, notes.planted[noted(SPECIES[k])] || 0]));
      },
      hold(k) {
        size = 0;
        setSeed(k, true);
      },
      rest: () => setTool(null, true),
      scan: (on) => setLayer(on ? 'fit' : 'land'),
      time: setSpeed,
      praise: () => sound.note('pick', 5),
      remember(lesson) {
        if (lesson) notes.lesson = lesson;
        else {
          delete notes.lesson;
          prefs.guided = true;
          prefsSave();
        }
      },
      finished() {
        label();
        hint();
      },
    });
    const newcomer = () => !prefs.guided && !world.week && !Object.keys(notes.planted).length;
    // Tells you once in a while what might help, never twice the same thing
    const nudge = { goal: -1, week: 0 };
    function nudges() {
      if (guide.on || screen !== 'play') return;
      if (nudge.goal !== world.goal || nudge.week > world.week) Object.assign(nudge, { goal: world.goal, week: world.week });
      else if (world.week - nudge.week > MONTH) {
        nudge.week = world.week;
        hint(); // a month on one goal: show how to reach it again
      }
      // Enough for the first meal
      if (!guide.going && !Object.keys(world.made).length && world.canMake(DISHES[0]))
        if (
          once(
            'bread',
            'You have enough for flatbread',
            `Walk up to your ship and ${touch ? 'tap' : 'click'} it. The first bite of something real might give you an idea`,
            9000,
          )
        )
          return;
      // The first ripe seeds nearby
      if (!guide.going && !notes.seen.ripe && !notes.seen.gather && tool !== 'gather') {
        const e = sower.ripe(world).find((e) => Math.hypot(e.x - me.x, e.z - me.z) < NEAR);
        if (e) {
          once(
            'ripe',
            `Your ${SPECIES[world.sp[e.l][e.i] - 1].name} has something for you`,
            `${touch ? 'Choose Gather' : 'Press 2 to gather'}, then ${touch ? 'tap' : 'click'} the picture over it. Any grown plant can give food, but only one that lacks nothing sets seed`,
            8000,
          );
          return;
        }
      }
      if (canFly())
        if (
          once(
            'fly',
            'The ship is ready to fly',
            'The engine runs again. There are other places on this planet. Go to your ship to see them',
            9000,
          )
        )
          return;
      if (notes.seen.lost) return;
      const alive = living(),
        k = world.kinds.find((k) => notes.planted[noted(SPECIES[k])] > 4 && !alive[k]);
      if (k === undefined) return;
      once(
        'lost',
        `Your ${SPECIES[k].name} didn't make it`,
        'Choose it in the seed vault to see what this spot is missing, or scan for green ground first',
        7500,
      );
    }

    // Screens
    let wantLock = false;
    // Puts other land under your feet
    function enter(w, d, pics) {
      world = w;
      album.open(world, pics);
      Store.write(Store.ALBUM, album.save());
      goalSeen = world.goal;
      rainSeen = world.showers > 0;
      spellSeen = world.spell;
      setSpeed(1);
      status.ready = false;
      hour = d?.hour ?? 16.6;
      inHand = before = world.bio.first;
      order = world.kinds.filter((k) => world.awake[k]);
      sort = 'stage';
      only = { ready: false, none: false };
      sky.life = green();
      sky.brew = world.rained ? 1 : 0;
      owed = 0;
      unaim();
      said.length = Math.min(said.length, 1);
      fx.clear();
      life.clear();
      for (const q of items.splice(0)) out.remove(q.m);
      Object.assign(me, LANDING, d?.me);
      present();
      if (!world.bio.cold && lastScan === 'snow') lastScan = 'fit';
      setLayer('land');
      setSeed(world.kinds.includes(seed) && world.awake[seed] ? seed : world.bio.first, true);
      blend = (notes.blend || []).map(kindOf).filter((k) => k >= 0);
      mixing();
      equip();
      replant();
      me.y = me.eye = ground.at(me.x, me.z);
    }
    // Another planet, with its own notes and its own ship
    function land(w, d, pics) {
      away = Store.read(Store.AWAY) || {};
      begun = false;
      guide.leave();
      notes = openNotes(d?.notes);
      enter(w, d, pics);
      save();
      show('menu');
    }
    /* Flying to another place on this planet. The land you leave is put away first, and nothing moves until that is safely stored.
       Time stands still there until you come back. Seeds, food and notes come with you. */
    const been = (id) => id === world.bio.id || !!away[id],
      canFly = () => world.has('engine'),
      /* New places open one after the other, in the order of BIOMES: each is as far as the ship gets from the one before.
         Planets from before there was an order had them all open at once, and keep that. */
      stopBefore = (id) => Object.keys(BIOMES)[Object.keys(BIOMES).indexOf(id) - 1],
      open = (id) => canFly() && (been(id) || !stopBefore(id) || !!notes.seen.roam || !been(FIRST_PLACE) || been(stopBefore(id)));
    // Why the ship isn't leaving, said on the card: messages on the ground are out of sight from here
    const stay = (why) => {
      const e = el('p', 'why', why);
      e.setAttribute('role', 'alert');
      $('#spot .why')?.remove();
      $('#spot').append(e);
      e.scrollIntoView({ block: 'nearest' });
      sound.note('close');
    };
    function fly(id) {
      if (id === world.bio.id || !BIOMES[id] || !open(id) || flight.on) return;
      if (!been(FIRST_PLACE)) notes.seen.roam = 1;
      save();
      const from = world,
        old = away[id],
        w = old ? Store.open(old) : new World(undefined, false, id);
      if (!w) return stay("That place can't be opened. It is kept as it is.");
      const packed = {
          ...away,
          [from.bio.id]: {
            w: from.save(),
            me: { x: me.x, z: me.z, yaw: me.yaw, pitch: me.pitch },
            hour,
            green: green(),
          },
        },
        put = () => Store.write(Store.AWAY, packed),
        safe =
          put() ||
          (Store.drop(Store.ALBUM_LAST), Store.drop(Store.AWAY_ALBUM_LAST), put()) ||
          (Store.drop(Store.AWAY_ALBUM), put());
      // With no storage at all there is nothing to lose by going
      if (!safe && Store.read(KEY))
        return stay("There isn't room in this browser to store the place you are leaving. Free some storage, then try again.");
      w.board(from);
      const pics = Store.read(Store.AWAY_ALBUM) || {},
        theirs = pics[id];
      pics[from.bio.id] = album.save();
      delete pics[id];
      const there = () => {
        away = packed;
        delete away[id];
        enter(w, old, theirs);
        save();
        Store.write(Store.AWAY, away);
        if (!Store.write(Store.AWAY_ALBUM, pics)) Store.drop(Store.AWAY_ALBUM);
      };
      setTool('plant', true);
      setLayer('land');
      card(false);
      sound.note('goal');
      const [a, b] = [from.bio.at, w.bio.at],
        [x, z] = [b[1] - a[1], a[0] - b[0]], // east is +x, south is +z
        far = Math.hypot(x, z);
      flight.hop(
        there,
        [x / far, z / far],
        [from, w].map((p) => p.bio.look.sky[1]),
      );
      show('flight');
      if (still) settleIn();
    }
    /* The ship. Walk up to it and click or tap it: food is made aboard, and it flies you to other biomes. */
    const HATCH = 8, // how close you have to be, in metres
      board = $('#board'),
      hull = new THREE.Vector3();
    let aboard = false; // you are close to the ship and looking at it
    // How far along a line from your eyes the hull is
    const toHull = (dir) => {
      hull.set(0, home.position.y + 1.8, 0).sub(cam.position);
      const b = hull.dot(dir),
        d2 = hull.lengthSq() - b * b;
      return b > 0 && d2 < 3 ? b - Math.sqrt(3 - d2) : Infinity;
    };
    const near = () => !guide.on && !quiet && Math.hypot(me.x, me.z) < HATCH;
    const tapShip = (e) => {
      if (!near()) return false;
      rp.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2, 0.5).unproject(cam);
      if (toHull(rp.sub(cam.position).normalize()) === Infinity) return false;
      show('ship');
      return true;
    };
    // The marker over the ship shows newcomers the way. Once you have been aboard you know where it is, and it never comes back
    const known = () => notes.seen.ship || Object.keys(world.made).length > 0 || Object.keys(away).length > 0;
    function hail() {
      const far = Math.hypot(me.x, me.z);
      rp.set(0, home.position.y + 5.6, 0).project(cam);
      const on = screen === 'play' && !quiet && !guide.on && !glide && rp.z < 1 && far < 45 && !known();
      if (board.hidden === on) board.hidden = !on;
      hail.mid = false;
      if (!on) return;
      const x = ((rp.x + 1) / 2) * innerWidth,
        y = Math.max(74, ((1 - rp.y) / 2) * innerHeight),
        close = far < HATCH,
        t = close ? '' : `${Math.round(far)} m`;
      board.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
      board.classList.toggle('near', close);
      if (board.lastChild.textContent !== t) board.lastChild.textContent = t;
      hail.mid = close && Math.hypot(x - innerWidth / 2, y - innerHeight / 2) < 30;
    }
    // Aboard: what the printer could make, and what else there is to do
    function onDeck() {
      notes.seen.ship = 1;
      const now = DISHES.filter((d) => world.known[d.id] && world.canMake(d)),
        fresh = now.filter((d) => !(d.id in world.made)),
        [cook, shop, go] = $$('#decks button');
      cook.children[0].replaceChildren(picture(DISH_ART[(fresh[0] || now[0] || DISHES[0]).id], 300));
      const some = world.food.some((n) => n);
      cook.classList.toggle('no', !some);
      cook.lastChild.textContent = fresh.length
        ? `${fresh.length} new ${fresh.length > 1 ? 'dishes' : 'dish'} you can make now`
        : now.length
          ? `${now.length} ${now.length > 1 ? 'dishes' : 'dish'} you can make now`
          : some
            ? 'See what goes with what'
            : 'Bring it fruit, seeds and leaves to work with';
      const { spare } = world,
        free = !world.has('finder') && !world.price(techOf('finder')),
        next = TECHS.some((t) => !world.has(t.id));
      shop.children[0].replaceChildren(picture(DECK_ART.workshop, 300));
      go.children[0].replaceChildren(picture(DECK_ART.travel, 300));
      shop.classList.toggle('no', !spare && !free && !Object.keys(world.tech).length);
      shop.lastChild.textContent = !next
        ? 'Everything is made'
        : spare
          ? `${spare} inspiration to spend`
          : free
            ? 'Out of seeds? There is a way to find them'
            : 'Good food gives you ideas. Eat something new';
      go.lastChild.textContent = canFly() ? 'See the places on this planet' : 'The engine is broken. The workshop could fix it';
    }
    // The share of its goals each place has met. It decides how the planet looks from space
    const progress = () =>
      Object.values(BIOMES).map((b) => {
        const w = away[b.id]?.w;
        return b === world.bio ? goalShare(b, world.goal) : w && !(b.mud && !w.rv) ? goalShare(b, w.goal) : 0;
      });
    /* Opening the travel page shows the planet as you last saw it, and then what has changed since */
    const turnt = { from: [], to: [], t: 1 };
    function greened() {
      turnt.to = progress();
      turnt.from = turnt.to.map((v, n) => Math.min(v, notes.planet?.[n] ?? 0));
      turnt.t = still || turnt.to.every((v, n) => v === turnt.from[n]) ? 1 : -0.35; // a moment to take it in first
      notes.planet = turnt.to;
      const { stage } = planetOf(turnt.to),
        { name, say } = PLANET[stage];
      $('#stage').replaceChildren(el('b', '', name), say);
      regreen(0);
    }
    function regreen(dt) {
      turnt.t = Math.min(1, turnt.t + dt / 4);
      const q = Math.max(0, turnt.t),
        k = q * q * (3 - 2 * q);
      flight.paint(planetOf(turnt.to.map((v, n) => turnt.from[n] + (v - turnt.from[n]) * k)));
    }
    // The planet with its places. Choose one to read about it; the first is somewhere you are not
    function places(id) {
      const all = Object.values(BIOMES),
        pics = Store.read(Store.AWAY_ALBUM) || {};
      if (!id) {
        id = (all.findLast((b) => b.id !== world.bio.id && !been(b.id) && open(b.id)) || all.find((b) => b.id !== world.bio.id))
          .id;
        greened();
        const pins = all.map((b) => {
          const pin = el(
            'button',
            '',
            el('i'),
            el('b', '', b.name),
            b.id === world.bio.id ? el('small', '', 'You are here') : '',
          );
          pin.dataset.place = b.id;
          return { id: b.id, at: b.at, pin };
        });
        $('#pins').replaceChildren(...pins.map((p) => p.pin));
        globe.open(pins);
        globe.face(id, true);
      }
      press('#pins button', 'place', id);
      const b = BIOMES[id],
        here = id === world.bio.id,
        w = away[id]?.w,
        img = el('img', '');
      img.src = (here ? album : pics[id])?.pics?.at(-1)?.[1] || SKETCH[id];
      img.alt = '';
      const card = [
        img,
        el('h2', '', b.name),
        el('p', '', b.line),
        el(
          'p',
          'fine',
          (here ? 'You are here' : w ? `Waiting on ${dated(w.week)}, just as you left it` : 'Nobody has ever set foot there') +
            `. ${b.survey[0]} ${b.kinds.length} seeds in the vault would take.`,
        ),
      ];
      if (!here && open(id)) {
        const go = el('button', 'big', 'Fly there');
        go.dataset.fly = id;
        card.push(go, el('p', 'fine', 'Your seeds and your pantry come along. Time stands still here until you are back.'));
      } else if (!here)
        card.push(
          el(
            'p',
            'fine',
            canFly()
              ? `Too far in one go. Stop in the ${BIOMES[stopBefore(id)].name.toLowerCase()} on the way.`
              : 'The engine has not made a sound since the landing. With a few good ideas, the workshop could put it right.',
          ),
        );
      $('#spot').replaceChildren(...card);
    }
    // A planet nobody has set foot on yet is reached by ship
    const newArrival = () =>
      !begun && !still && !world.week && !notes.landed && !notes.lesson && !Object.keys(notes.planted).length;
    // Down on the ground: a tutorial if you are new, or a word on where to start
    function settleIn() {
      if (flight.on) {
        flight.end();
        dirty = true;
        life.clear();
      }
      if (world.bio.id !== FIRST_PLACE && world.bio.start)
        once('in-' + world.bio.id, 'The ' + world.bio.name.toLowerCase(), world.bio.start, 9000);
      notes.landed = 1;
      glide = { t: 0, p: cam.position.clone(), q: cam.quaternion.clone() };
      show('play');
      if (notes.lesson) guide.begin(notes.lesson.step, notes.lesson.bare);
      else if (newcomer()) guide.begin(0, true);
      else setTimeout(hint, 2600);
    }
    const mapAt = { x: 0, z: 0, k: 1 };
    function show(name) {
      const from = screen;
      if (from !== name && begun) {
        if (name === 'play') sound.note('close');
        else if (from === 'play' && name !== 'rest') sound.note('open');
      }
      screen = name;
      for (const n of [
        'vault',
        'map',
        'menu',
        'notes',
        'graphs',
        'ship',
        'galley',
        'workshop',
        'travel',
        'meal',
        'rest',
        'flight',
      ])
        $('#' + n).hidden = n !== name;
      document.body.classList.toggle('still', name !== 'play');
      document.body.classList.toggle('onmap', name === 'map');
      document.body.classList.toggle('title', !begun);
      using = false;
      keys.clear();
      move.x = move.y = 0;
      cam.clearViewOffset();
      sky.sun.shadow.normalBias = 0.05;
      beam.visible = false;
      stageOn(name === 'vault', name === 'vault' ? seed : -1);
      shadowBox(quality.reach);
      gl.shadowMap.needsUpdate = true;
      ground.grass.visible = name !== 'map' && ground.lush !== false;
      U.uFlat.value = name === 'map' ? 1 : 0;
      cam.fov = baseFov();
      cam.near = name === 'map' ? 20 : 0.06;
      cam.updateProjectionMatrix();
      if (name === 'play' || name === 'rest' || name === 'flight') {
        if (!touch && name !== 'rest') lock();
        canvas.focus({ preventScroll: true });
      } else {
        wantLock = false;
        if (document.pointerLockElement) document.exitPointerLock();
      }
      if (name !== 'vault' && !world.awake[seed]) setSeed(world.awake[inHand] ? inHand : world.bio.first, true); // you can look at a sleeping seed, not carry it
      if (name === 'vault') {
        trays();
        press('.seed', 'k', seed);
        vaultCard();
        if (!narrow()) packets[seed].scrollIntoView({ block: 'center' }); // open where you left off
        $('#vault').scrollTop = 0;
      }
      if (name === 'menu') newArrival() ? flight.on || flight.wait() : flight.end();
      if (name !== 'play' && name !== 'rest') {
        plants.view = null;
        view.yaw = 99;
        if (name !== 'vault' && name !== 'map') replant();
      }
      if (name === 'map') {
        Object.assign(mapAt, { x: 0, z: 0, k: 1 });
        illPick = -1;
        tend(performance.now());
        trouble();
        plants.all(world, ground, mapAt, FROM_ABOVE);
        status();
      } else if (from === 'map') replant();
      if (name === 'notes') {
        journal();
        $('#notes').scrollTop = 0;
      }
      if (name === 'ship') onDeck();
      if (name === 'galley') {
        galley();
        $('#galley').scrollTop = 0;
      }
      if (name === 'workshop') {
        workshop();
        $('#workshop').scrollTop = 0;
      }
      if (name === 'travel') {
        flight.space();
        places();
      }
      if (from === 'notes') lapse.stop();
      if (name === 'graphs') {
        graphs.draw();
        $('#graphs').scrollTop = 0;
      }
      if (name === 'rest') sat = 0;
      if (name === 'menu') {
        $('#blurb').textContent = !begun
          ? world.week
            ? `${world.bio.id === FIRST_PLACE ? 'Year' : world.bio.name + ', year'} ${year(world.week)}. Your planet has been waiting for you.`
            : 'Years in space, and every meal came out of the printer. Below is a dead desert, and aboard is every seed you could need. Bring it to life, and make the food you remember.'
          : `${dated(world.week)}. Time waits while you are here.`;
        const last = Store.read(Store.LAST);
        $('#last').hidden = !last;
        if (last) $('#last').textContent = `Back to last planet, year ${year(last.w.week)}`;
        $('#go').textContent = !begun && !world.week && !notes.lesson ? 'Begin' : 'Carry on';
        $('#new').hidden = !begun && !world.week && !last; // nothing to start over yet
        $('#learn').hidden = world.bio.id !== FIRST_PLACE || (!guide.going && !begun && newcomer()); // Begin starts it by itself
        $('#learn').textContent = guide.going ? 'Skip tutorial' : 'Tutorial';
        panel('');
        settings();
      }
    }
    // Sleep at any hour. Ten steps, most of a day, go by while you do, and in the morning you hear what became of them.
    function sleep() {
      const e = $('#dream');
      if (!e.hidden) return;
      e.hidden = false;
      e.className = '';
      void e.offsetWidth;
      e.classList.add('on');
      const was = living(),
        any = world.stats.any,
        goal = world.goal,
        showers = world.showers;
      let left = 10;
      const night = () => {
        for (let n = 0; n < 2 && left; n++, left--) world.tick();
        if (left) return setTimeout(night, 30);
        world.measure();
        hour = 6.7;
        owed = 0;
        const grew = living().map((n, k) => n - was[k]),
          up = grew.reduce((a, b) => a + Math.max(0, b), 0),
          best = grew.indexOf(Math.max(...grew)),
          lines = [];
        if (up > 0)
          lines.push(
            up === 1
              ? 'One new plant came up.'
              : `${up} new plants came up${grew[best] > 1 ? `, most of them ${SPECIES[best].name}` : ''}.`,
          );
        const wet = world.showers - showers,
          fell = world.frosty ? 'snowed' : 'rained';
        rainSeen = world.showers > 0;
        if (wet && !showers) lines.push('In the night it rained, for the first time ever.');
        else if (wet) lines.push(wet < 3 ? `It ${fell} ${wet > 1 ? 'twice' : 'once'}.` : `It ${fell} ${wet} times.`);
        const da = Math.round((world.stats.any - any) * 1000) / 10;
        if (da >= 0.1) lines.push(`${da}% more of the land is green.`);
        else if (da <= -0.5) lines.push(`Some plants didn't make it. ${-da}% less of the land is green.`);
        const woke = wakened();
        if (woke) lines.push(`In the vault, ${woke} woke up.`);
        if (world.goal > goal) lines.push('And something you were working towards has happened.');
        if (!lines.length) lines.push(world.bio.still);
        e.querySelector('h1').textContent = 'Morning';
        e.querySelector('ul').replaceChildren(...lines.map((t) => el('li', '', t)));
        dirty = relief = true;
        ground.pools();
        plants.settle(world);
        replant();
        sky.life = green();
        setTimeout(() => {
          e.classList.add('dawn');
          sound.note('found');
          e.querySelector('button').focus({ preventScroll: true });
        }, 500);
        save();
      };
      setTimeout(night, still ? 50 : 1200);
    }
    function wake() {
      const e = $('#dream');
      if (!e.classList.contains('dawn')) return;
      show('play');
      e.classList.remove('on');
      setTimeout(
        () => {
          e.hidden = true;
          e.className = '';
        },
        still ? 0 : 1100,
      );
    }
    const panel = (p) => {
      for (const [n, b] of [
        ['settings', '#b-set'],
        ['keys', '#b-keys'],
      ]) {
        $('#' + n).hidden = n !== p;
        $(b).setAttribute('aria-expanded', n === p);
      }
    };
    const levels = () => {
      for (const k of ['music', 'sound'])
        $(`#mix [for=s-${k}] b`).textContent = prefs[k] ? Math.round(prefs[k] * 100) + '%' : 'Off';
    };
    function settings() {
      for (const k of ['controls', 'quality', 'fps', 'nights', 'text', 'colours', 'magnet'])
        press(`#s-${k} button`, 's', prefs[k]);
      $('#s-magnet').parentNode.hidden = !world.has('magnet');
      for (const k of ['music', 'sound', 'look']) $('#s-' + k).value = prefs[k];
      levels();
      $('#keys').innerHTML = HELP[touch ? 'touch' : 'keys'].map(([a, b]) => `<b>${a}</b><span>${b}</span>`).join('');
    }
    function lock() {
      wantLock = true;
      try {
        const p = canvas.requestPointerLock();
        p?.catch?.(() => {});
      } catch (e) {}
    }
    let hinted = false;
    document.addEventListener('pointerlockchange', () => {
      const on = document.pointerLockElement === canvas;
      if (on && ((screen !== 'play' && screen !== 'flight') || touch)) {
        document.exitPointerLock();
        return;
      }
      document.body.classList.toggle('locked', on);
      if (!on && wantLock && screen === 'play' && !touch) show('menu');
      if (on) hinted = true;
    });
    document.addEventListener('pointerlockerror', () => {
      wantLock = false;
      if (!hinted) {
        hinted = true;
        toast('Hold the right mouse button and drag to look around');
      }
    });

    // Keyboard and mouse, or touch. Auto starts from the device and follows whatever is used last.
    const setTouch = (on) => {
        if (touch === on && document.body.dataset.set) return;
        touch = on;
        document.body.dataset.set = 1;
        document.body.classList.toggle('touch', on);
        if (on && document.pointerLockElement) {
          wantLock = false;
          document.exitPointerLock();
        }
        rest0();
        applyQuality();
        label();
        if (screen === 'menu') settings();
      },
      autoTouch = () => prefs.controls === 'touch' || (prefs.controls === 'auto' && matchMedia('(pointer:coarse)').matches);
    addEventListener(
      'pointerdown',
      (e) => {
        if (prefs.controls === 'auto') setTouch(e.pointerType === 'touch');
      },
      true,
    );
    // What Auto settled on last time, so it doesn't have to find out again on every visit
    let scale = prefs.found?.scale || 1,
      level = prefs.found?.level || null;
    const baseFov = () =>
      screen === 'map' || screen === 'travel' ? 30 : screen === 'vault' ? 28 : innerWidth < innerHeight ? 80 : 68;
    function applyQuality(q = prefs.quality === 'auto' ? level || (touch ? 'medium' : 'high') : prefs.quality) {
      level = q;
      quality = QUALITY[q];
      const s = sky.sun.shadow;
      sky.sun.castShadow = true;
      if (s.mapSize.x !== quality.shadow) {
        s.mapSize.set(quality.shadow, quality.shadow);
        s.map?.dispose();
        s.map = null;
      }
      shadowBox(quality.reach);
      gl.shadowMap.needsUpdate = true;
      ground.uni.uFine.value = quality.fine;
      U.uSoft.value = quality.soft;
      ground.turf(quality.grass);
      ground.grassMat.uniforms.uReach.value = quality.greach;
      post.rayOn = quality.rays;
      life.motes.geometry.setDrawRange(0, quality.motes);
      replant();
      resize();
    }
    function resize() {
      const w = innerWidth,
        h = innerHeight,
        k = Math.min(devicePixelRatio || 1, quality.px) * scale;
      gl.setPixelRatio(k);
      gl.setSize(w, h, false);
      post.size(canvas.width, canvas.height, quality.samples);
      cam.aspect = w / h;
      cam.fov = baseFov();
      cam.updateProjectionMatrix();
      Life.px.value = canvas.height / Math.tan((cam.fov * Math.PI) / 360);
      rest0();
      label();
    }
    addEventListener('resize', resize);
    const turn = (dx, dy, k) => {
        me.yaw -= dx * k * prefs.look;
        me.pitch = clamp(me.pitch - dy * k * prefs.look, -1.5, 1.45);
      },
      stick = $('#stick'),
      nub = $('#stick i'),
      fingers = new Map();
    function rest0() {
      stick.style.left = '88px';
      stick.style.top = innerHeight - (innerHeight <= 480 ? 138 : innerWidth <= 860 ? 236 : 170) + 'px';
      nub.style.transform = '';
    }
    $('#touch').addEventListener('pointerdown', (e) => {
      if (screen === 'rest') return show('play');
      if (quiet) return hush(false);
      if (screen !== 'play') return;
      e.currentTarget.setPointerCapture(e.pointerId);
      const walk = e.clientX < innerWidth * 0.42 && ![...fingers.values()].some((f) => f.walk);
      fingers.set(e.pointerId, { walk, x: e.clientX, y: e.clientY, ox: e.clientX, oy: e.clientY, at: performance.now() });
      if (walk) {
        stick.style.left = e.clientX + 'px';
        stick.style.top = e.clientY + 'px';
      }
    });
    $('#touch').addEventListener('pointermove', (e) => {
      const f = fingers.get(e.pointerId);
      if (!f) return;
      if (f.walk) {
        let x = e.clientX - f.ox,
          y = e.clientY - f.oy;
        const l = Math.hypot(x, y),
          m = 50;
        if (l > m) {
          x *= m / l;
          y *= m / l;
        }
        nub.style.transform = `translate(${x}px,${y}px)`;
        move.x = Math.abs(x) < 6 ? 0 : x / m;
        move.y = Math.abs(y) < 6 ? 0 : y / m;
      } else {
        turn(e.clientX - f.x, e.clientY - f.y, 0.0052);
        f.x = e.clientX;
        f.y = e.clientY;
      }
    });
    const lift = (e) => {
      const f = fingers.get(e.pointerId);
      fingers.delete(e.pointerId);
      if (f && e.type === 'pointerup' && performance.now() - f.at < 400 && Math.hypot(e.clientX - f.ox, e.clientY - f.oy) < 12)
        marks.tap(e, 22) || tapShip(e);
      if (f?.walk) {
        move.x = move.y = 0;
        rest0();
      }
    };
    for (const t of ['pointerup', 'pointercancel']) $('#touch').addEventListener(t, lift);
    {
      const b = $('#use');
      let p = null;
      b.addEventListener('pointerdown', (e) => {
        b.setPointerCapture(e.pointerId);
        p = [e.clientX, e.clientY];
        press1();
      });
      b.addEventListener('pointermove', (e) => {
        if (!p) return;
        turn(e.clientX - p[0], e.clientY - p[1], 0.0052);
        p = [e.clientX, e.clientY];
      });
      for (const t of ['pointerup', 'pointercancel'])
        b.addEventListener(t, () => {
          p = null;
          using = false;
        });
    }
    $('#jump').addEventListener('pointerdown', () => jump());
    document.addEventListener('contextmenu', (e) => e.preventDefault());
    let drag = false;
    const hush = (on) => {
      quiet = on;
      document.body.classList.toggle('quiet', on);
    };
    canvas.addEventListener('pointerdown', (e) => {
      if (screen === 'rest') return show('play');
      if (screen !== 'play' || e.pointerType === 'touch') return;
      if (e.button === 2) {
        drag = true;
        return;
      }
      if (e.button) return;
      if (document.pointerLockElement !== canvas) {
        lock();
        if (marks.tap(e, 6) || tapShip(e)) return;
      }
      press1();
    });
    addEventListener('pointerup', (e) => {
      if (e.pointerType !== 'touch') {
        using = false;
        drag = false;
      }
    });
    addEventListener('mousemove', (e) => {
      if (screen === 'play' && (document.pointerLockElement === canvas || drag))
        turn(clamp(e.movementX, -200, 200), clamp(e.movementY, -200, 200), 0.0021);
    });
    addEventListener(
      'wheel',
      (e) => {
        if (screen === 'play' && Math.abs(e.deltaY) > 3 && performance.now() - (setSeed.at || 0) > 110) {
          setSeed.at = performance.now();
          const d = Math.sign(e.deltaY);
          // With seeds in hand the wheel changes seed. With any other tool it changes that tool's size.
          if (tool === 'plant' || tool === 'find') setSeed(order[(order.indexOf(seed) + d + order.length) % order.length]);
          else if (tool && size - d >= 0 && size - d < widths()) resizeTool(size - d);
        }
      },
      { passive: true },
    );
    {
      const c = $('#chart'),
        P = new Map();
      c.addEventListener(
        'wheel',
        (e) => {
          e.preventDefault();
          mapAt.k = clamp(mapAt.k * Math.exp(-e.deltaY * 0.0014), 1, 7);
        },
        { passive: false },
      );
      c.addEventListener('pointerdown', (e) => {
        c.setPointerCapture(e.pointerId);
        P.set(e.pointerId, [e.clientX, e.clientY]);
      });
      c.addEventListener('pointermove', (e) => {
        const p = P.get(e.pointerId);
        if (!p) return;
        const o = [...P.entries()].find(([i]) => i !== e.pointerId)?.[1],
          d0 = o && Math.hypot(p[0] - o[0], p[1] - o[1]);
        mapAt.x -= ((e.clientX - p[0]) * mapAt.m) / P.size;
        mapAt.z -= ((e.clientY - p[1]) * mapAt.m) / P.size;
        P.set(e.pointerId, [e.clientX, e.clientY]);
        if (o) mapAt.k = clamp((mapAt.k * Math.hypot(e.clientX - o[0], e.clientY - o[1])) / (d0 || 1), 1, 7);
      });
      for (const t of ['pointerup', 'pointercancel']) c.addEventListener(t, (e) => P.delete(e.pointerId));
    }
    let ask0 = 0; // how long the question on the New planet button stands
    // How many sizes the tool in hand comes in. Most of them are made in the workshop
    const widths = () =>
      tool === 'find'
        ? 1
        : tool in TERRA
          ? world.has('blade')
            ? 3
            : 2
          : tool === 'clear' || world.has(tool === 'gather' ? 'basket' : 'patch')
            ? 2
            : 1;
    function resizeTool(n) {
      size = wanted = n;
      unaim();
      label();
      sound.note('pick', size * 2);
    }
    const narrow = () => innerWidth <= 860 && innerHeight > 480,
      act = {
        more: () => $('#seed').scrollIntoView({ behavior: still ? 'auto' : 'smooth' }),
        ...Object.fromEntries(
          ['vault', 'map', 'menu', 'notes', 'graphs', 'galley', 'workshop', 'travel', 'rest'].map((n) => [n, () => show(n)]),
        ),
        ship: () => (screen !== 'play' || near()) && show('ship'), // you go aboard from beside it
        mix: tryOut,
        invent,
        portion: () => {
          const all = portions().filter((p) => !p || p === portion || world.sifted(p) > 0.05);
          if (tool === 'raise' && all.length > 1) setPortion(all[(all.indexOf(portion) + 1) % all.length]);
        },
        cloud: callRain,
        // Into the seed mixer, or out of it
        blend: () => {
          const at = blend.indexOf(seed);
          if (at >= 0) blend.splice(at, 1);
          else if (mix().length > 2) return sound.note('no');
          else {
            if (blend.length > 2)
              blend.splice(
                blend.findIndex((k) => !mix().includes(k)),
                1,
              ); // one that doesn't grow here makes room
            blend.push(seed);
          }
          sound.pops(1);
          notes.blend = blend.map((k) => SPECIES[k].id);
          mixing();
          vaultCard();
        },
        guess,
        bin,
        empty: () => putIn([]),
        sleep,
        wake,
        close: () => show('play'),
        skip: () => screen === 'flight' && settleIn(),
        eat,
        pause: () => setSpeed(speed ? 0 : pace),
        take: () => {
          if (!world.awake[seed]) return;
          if (tool === 'find') tool = 'plant';
          setSeed(seed, true);
          show('play');
        },
        size: () => tool && resizeTool((size + 1) % widths()),
        // Take the seed of the plant you point at
        same: () => {
          if (!aim) return;
          const p = sower.nearest(world, aim.x, aim.z);
          if (p.i < 0 || p.d > 2.2) return;
          setSeed(world.sp[p.l][p.i] - 1);
        },
        swap: () => world.awake[before] && setSeed(before),
        ills: () => showIlls(!prefs.ills),
        pinned: () => $('#pin').classList.toggle('open'),
        news: () => news(true),
        read: () => {
          prefs.news = CHANGES[0].id;
          prefsSave();
          $('#news').hidden = true;
        },
        lesson: () => guide.next(),
        unlearn: () => guide.end(),
        scan: () => setLayer(layer === 'land' ? lastScan : 'land'),
        about: () => {
          if (aboard) return show('ship');
          if (!tool) setTool('plant', true); // with empty hands, about the seed you last held
          card($('#card').hidden);
        },
        settings: () => panel($('#settings').hidden ? 'settings' : ''),
        keys: () => panel($('#keys').hidden ? 'keys' : ''),
      };
    addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.code;
      if (!$('#news').hidden) {
        if (/^(Enter|Space|Escape)$/.test(k)) {
          e.preventDefault();
          if (!e.repeat) act.read();
        }
        return;
      }
      if (!$('#dream').hidden) {
        if (!e.repeat && $('#dream').classList.contains('dawn') && /^(Enter|Space|Escape)$/.test(k)) {
          e.preventDefault();
          wake();
        }
        return;
      }
      if (screen === 'flight') {
        if (!e.repeat && /^(Space|Enter|Escape)$/.test(k)) {
          e.preventDefault();
          act.skip();
        }
        return;
      }
      if (screen === 'rest') {
        if (!e.repeat) k === 'KeyZ' ? sleep() : show('play');
        return;
      }
      if (screen !== 'play') {
        const to = k !== 'Tab' && SCREENS[k];
        if (to === screen || (k === 'Escape' && (begun || screen !== 'menu'))) {
          e.preventDefault();
          show('play');
          return;
        }
        if (!begun || e.repeat) return;
        if (to)
          show(to); // straight from one screen to another
        else if (screen === 'vault' && k === 'Enter' && !document.activeElement?.closest('button')) act.take();
        return;
      }
      if (/^(Arrow|Space|Tab)/.test(k)) e.preventDefault();
      keys.add(k);
      if (e.repeat) return;
      if (/^Digit[1-7]$/.test(k))
        owns(TOOLS[k[5] - 1][0])
          ? pickTool(TOOLS[k[5] - 1][0])
          : toast(
              `You don't have a ${techOf(TOOL_TECH[TOOLS[k[5] - 1][0]]).name.toLowerCase()} yet`,
              'The workshop in your ship can make one',
            );
      else if (k === 'Space') jump();
      else if (guide.going && k === 'Enter') guide.next();
      else if (guide.going && k === 'KeyK') guide.end();
      else if (k === 'KeyH') hush(!quiet);
      else if (k === 'KeyT') setSpeed({ 0: 1, 1: 3, 3: 8, 8: 1 }[speed]);
      else if (k === 'KeyP') act.pause();
      else act[SCREENS[k] || KEYS[k]]?.();
    });
    addEventListener('keyup', (e) => keys.delete(e.code));
    addEventListener('blur', () => {
      keys.clear();
      using = false;
    });
    document.addEventListener('dblclick', (e) => {
      if (screen === 'vault' && e.target.closest('.seed')) act.take();
    });
    document.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const d = b.dataset,
        g = b.parentElement.id;
      if (d.only) sortBy(sort, { ...only, [d.only]: !only[d.only] });
      else if (d.sort)
        sortBy(d.sort, { ready: d.sort !== 'stage' }); // plants that help, the ones ready for this spot first
      else if (d.do) act[d.do]();
      else if (d.t) pickTool(d.t);
      else if (d.fly) fly(d.fly);
      else if (d.place) {
        places(d.place);
        globe.face(d.place);
        sound.note('pick', 1);
      } else if (d.pin) {
        const { id } = DISHES[d.pin];
        if (notes.pin === id) delete notes.pin;
        else notes.pin = id;
        delete notes.pinReady;
        sound.note('pick', 1);
        for (const p of $$('[data-pin]')) p.textContent = DISHES[p.dataset.pin].id === notes.pin ? 'Unpin' : 'Pin';
      } else if (d.ill) {
        illPick = illPick === +d.ill ? -1 : +d.ill;
        trouble();
      } else if (d.make) make(+d.make);
      else if (d.food) toTray(+d.food);
      else if (d.part !== undefined) d.part === portion ? act.portion() : setPortion(d.part);
      else if (d.tech) {
        sound.note('pick', 1);
        workshop(d.tech);
      } else if (d.set) putIn(world.hunch[DISHES[d.set].id].filter((k) => k >= 0 && world.food[k]));
      else if (d.v)
        +d.v || speed ? setSpeed(+d.v) : act.pause(); // pause again to go on as before
      else if (d.l) setLayer(d.l);
      else if (d.k) {
        setSeed(+d.k, true);
        vaultCard();
        stageOn(true, seed);
        gl.shadowMap.needsUpdate = true;
        spin = 0;
        if (narrow()) $('#vault').scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });
      } else if (d.s) {
        prefs[g.slice(2)] = d.s;
        prefsSave();
        if (g === 's-text' || g === 's-colours') {
          comfort();
          dirty = true;
          legend();
        }
        if (g === 's-controls') setTouch(autoTouch());
        if (g === 's-quality') {
          scale = 1;
          level = null;
          prefs.found = null; // choosing Auto again makes it look afresh
          prefsSave();
          applyQuality();
        }
        settings();
      } else if (b.id === 'go') {
        const first = !begun;
        begun = true;
        sound.start();
        if (!first) show('play');
        else if (flight.on) {
          flight.paint(planetOf(progress())); // as it is now, not as it was for the planet before
          flight.go();
          show('flight');
        } else settleIn();
      } else if (b.id === 'learn') {
        if (guide.going) guide.end();
        else {
          if (!tool) setTool('plant', true);
          guide.begin();
        }
        if (!begun) {
          begun = true;
          sound.start();
          flight.end();
          notes.landed = 1;
          glide = { t: 0, p: cam.position.clone(), q: cam.quaternion.clone() };
        }
        show('play');
      } else if (b.id === 'last') {
        // Swap this planet for the one before it
        save();
        const d = Store.read(Store.LAST),
          w = Store.open(d);
        if (w) {
          Store.swap();
          land(w, d, Store.read(Store.ALBUM));
        } else toast("That planet can't be opened");
      } else if (b.id === 'new') {
        const sure = b.classList.contains('sure'),
          ask = (on) => {
            b.classList.toggle('sure', on);
            b.textContent = on ? 'Start again? This one is kept' : 'New planet';
          };
        clearTimeout(ask0);
        ask(!sure);
        if (!sure) ask0 = setTimeout(ask, 6000, false);
        else {
          save();
          // What is here becomes the last planet, and the one before that is let go
          for (const k of [Store.LAST, Store.AWAY_LAST, Store.ALBUM_LAST, Store.AWAY_ALBUM_LAST]) Store.drop(k);
          Store.swap();
          land(new World(undefined, false, FIRST_PLACE));
        }
      }
      if (screen === 'play' && b.closest('#hud')) b.blur();
    });
    $('#s-look').addEventListener('input', (e) => {
      prefs.look = +e.target.value;
      prefsSave();
    });
    for (const [k, bus] of [
      ['music', 'music'],
      ['sound', 'world'],
    ])
      $('#s-' + k).addEventListener('input', (e) => {
        sound.vol[bus] = prefs[k] = +e.target.value;
        sound.start();
        sound.volume();
        levels();
        prefsSave();
      });
    $('#s-sound').addEventListener('change', () => setTimeout(() => sound.note('plant'), 250)); // hear how loud that is
    const snapshot = () => ({
        w: world.save(),
        me: { x: me.x, z: me.z, yaw: me.yaw, pitch: me.pitch },
        seed,
        kind: SPECIES[seed].id,
        hour,
        notes,
      }),
      save = () => {
        // The planet comes first: if room runs out, old pictures go
        const kept = () => Store.write(KEY, snapshot());
        if (
          kept() ||
          (Store.drop(Store.ALBUM_LAST), Store.drop(Store.AWAY_ALBUM_LAST), kept()) ||
          (Store.drop(Store.AWAY_ALBUM), kept()) ||
          (Store.drop(Store.ALBUM), kept())
        )
          save.failed = false;
        else if (!save.failed) {
          save.failed = true;
          toast("Your planet can't be saved here", 'Browser storage is full or turned off', 8000);
        }
      };
    // Saving takes a moment, so it waits for a quiet one
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 50));
    setInterval(() => {
      if (screen !== 'menu' && !reading() && !document.hidden) idle(save, { timeout: 4000 });
    }, 30000);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) save();
      sound.hush(document.hidden);
    });
    addEventListener('pagehide', save);
    window.claude?.hot?.snapshot(snapshot);

    // Using tools
    const sower = new Sower();
    let sown = null,
      sownAt = 0;
    // Soft rings on the ground at the exact places
    const rings = new THREE.InstancedMesh(
        new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2),
        airMaterial({
          polygonOffset: true,
          polygonOffsetFactor: -3,
          polygonOffsetUnits: -6,
          head: 'varying vec3 vC;',
          vert: '\n#ifdef USE_INSTANCING\nw=modelMatrix*instanceMatrix*vec4(position,1.);\n#endif\n#ifdef USE_INSTANCING_COLOR\nvC=instanceColor;\n#endif',
          fhead: 'varying vec3 vC;',
          frag: 'float r=length(vUv-.5)*2.;c=vec4(vC*(.6+.6*(1.-uNight)),smoothstep(1.,.86,r)*(.16+.5*smoothstep(.66,.88,r)));',
        }),
        240,
      ),
      rq = new THREE.Quaternion(),
      rn = new THREE.Vector3(),
      rp = new THREE.Vector3(),
      rs = new THREE.Vector3(),
      UP = new THREE.Vector3(0, 1, 0),
      rc = new THREE.Color();
    rings.setColorAt(0, rc);
    rings.count = 0;
    rings.frustumCulled = false;
    rings.renderOrder = 4;
    out.add(rings);
    // Each ripe plant nearby has its own kind of seed floating over it, seen through leaves. Those you would gather are larger.
    const sheet = new THREE.CanvasTexture(seedSheet());
    sheet.flipY = false; // rows count from the top, as they are drawn
    sheet.premultiplyAlpha = true;
    sheet.anisotropy = 4;
    // Close ones show through leaves. Past NEAR the land and the trees in between hide them.
    const badges = (far) =>
      new THREE.ShaderMaterial({
        transparent: true,
        premultipliedAlpha: true,
        depthTest: far,
        depthWrite: false,
        uniforms: { uPx: Life.px, uTime: U.uTime, uSheet: { value: sheet } },
        vertexShader: `attribute vec2 on;varying float v,vTurn;varying vec2 vCell;uniform float uPx,uTime;
void main(){
  v=on.x;vCell=vec2(mod(on.y,${SEED_COLS}.),floor(on.y/${SEED_COLS}.));vTurn=sin(uTime*.9+position.x*2.)*.13;
  vec4 m=modelViewMatrix*vec4(position+vec3(0.,sin(uTime*1.3+position.x)*.05,0.),1.);
  float d=length(m.xyz);
  gl_Position=projectionMatrix*m;
  gl_PointSize=clamp(uPx/-m.z*.52,mix(26.,9.,smoothstep(${NEAR}.,80.,d)),110.)*(1.+v*.16);
  vec4 c=projectionMatrix*vec4(m.xy,min(-.1,m.z+4.),1.);
  gl_Position.z=c.z/c.w*gl_Position.w; // its own plant never hides it
  if(${far ? 'd<' : 'd>='}${NEAR}.)gl_Position=vec4(2.,2.,2.,1.);
}`,
        // A round badge, and nothing at all outside the circle
        fragmentShader: `varying float v,vTurn;varying vec2 vCell;uniform sampler2D uSheet;
void main(){
  vec2 q=gl_PointCoord*2.-1.;float r=length(q),w=max(fwidth(r),.01),c0=cos(vTurn),s0=sin(vTurn);
  vec2 p=mat2(c0,-s0,s0,c0)*q*1.42;
  vec4 t=texture2D(uSheet,(vCell+clamp(p,-.96,.96)*.5+.5)/vec2(${SEED_COLS}.,${SEED_ROWS}.))*step(max(abs(p.x),abs(p.y)),.96);
  float disc=1.-smoothstep(1.-w*1.5,1.,r),rim=smoothstep(.86-w,.86,r);
  if(disc<.01)discard;
  vec3 back=mix(mix(vec3(.018,.05,.058),vec3(.03,.11,.035),v),mix(vec3(.20,.47,.13),vec3(.52,1.,.16),v),rim);
  vec3 c=t.rgb/max(t.a,.001);
  gl_FragColor=vec4(mix(back,c*c*(1.+v*.12),t.a),1.)*mix(.84,1.,max(max(rim,t.a),v))*disc;
}`,
      });
    const marks = new THREE.Points(new THREE.BufferGeometry(), badges(false)),
      farMarks = new THREE.Points(marks.geometry, badges(true));
    farMarks.frustumCulled = marks.frustumCulled = marks.visible = false;
    farMarks.renderOrder = marks.renderOrder = 7;
    marks.add(farMarks);
    marks.list = [];
    const picking = () => tool === 'gather' || tool === 'find'; // the tools that float pictures over things
    // Is there land between you and a far marker?
    const behind = (e) => {
      const c = cam.position,
        d = Math.hypot(e.x - c.x, e.z - c.z);
      if (d < NEAR) return false;
      for (let a = 2; a < d - 3; a += 1.5) {
        const t = a / d;
        if (c.y + (e.y - c.y) * t < ground.at(c.x + (e.x - c.x) * t, c.z + (e.z - c.z) * t)) return true;
      }
      return false;
    };
    // The marker under a point on the screen (-1 to 1 each way), with some room around it for a fingertip
    marks.at = (x, y, room) => {
      let best = null,
        least = 1;
      for (const e of marks.list) {
        rp.set(e.x, e.y, e.z).applyMatrix4(cam.matrixWorldInverse);
        if (rp.z > -0.1) continue;
        const small = mix(26, 9, smooth(NEAR, 80, rp.length()));
        const r = clamp((Life.px.value / -rp.z) * 0.52, small, 110) / canvas.height + room / innerHeight;
        rp.applyMatrix4(cam.projectionMatrix);
        const d = Math.hypot((rp.x - x) * cam.aspect, rp.y - y) / r;
        if (d < least && !behind(e)) {
          least = d;
          best = e;
        }
      }
      return best;
    };
    // A tap or click right on a marker gathers that one
    marks.tap = (e, room) => {
      if (!picking() || !marks.visible) return false;
      const m = marks.at((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2, room);
      if (m) {
        work.asked = false;
        tool === 'find' ? trowel(performance.now(), m) : reap(performance.now(), [m]);
      }
      return !!m;
    };
    // Every ripe seed on the map. The list is made again when a week has passed or some are gathered.
    marks.load = () => {
      if (marks.week === world.week) return;
      marks.week = world.week;
      const find = tool === 'find',
        list = (marks.list = find ? sower.lost(world, seed) : sower.ripe(world)),
        at = (n, a, s) => marks.geometry.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), s));
      for (const e of list) {
        e.y = ground.at(e.x, e.z) + (find ? 0.42 : [0.55, 1.35, 2.3][PLACES[e.l]]);
        if (find || !CLIMBS[world.sp[e.l][e.i] - 1]) continue;
        // On your side of the trunk, at the height of your eyes
        const d = Math.hypot(me.x - e.x, me.z - e.z) || 1;
        e.x += ((me.x - e.x) / d) * 1.1;
        e.z += ((me.z - e.z) / d) * 1.1;
        e.y += 1.2;
      }
      marks.geometry.dispose();
      at(
        'position',
        list.flatMap((e) => [e.x, e.y, e.z]),
        3,
      );
      at(
        'on',
        list.flatMap((e) => [
          0,
          find ? seed : e.food ? SEED_FOOD + foodOf(SPECIES[world.sp[e.l][e.i] - 1])[0] : world.sp[e.l][e.i] - 1,
        ]),
        2,
      );
    };
    // Light up the ones that would be gathered
    marks.light = () => {
      const a = marks.geometry.attributes.on;
      marks.list.forEach((e, n) => (a.array[n * 2] = +e.on));
      a.needsUpdate = true;
    };
    out.add(marks);
    function encircle(list) {
      let n = 0;
      for (const [x, z, r, c] of list) {
        if (n >= 240) break;
        const e = 0.3;
        rn.set(ground.at(x - e, z) - ground.at(x + e, z), e * 2, ground.at(x, z - e) - ground.at(x, z + e)).normalize();
        rings.setMatrixAt(
          n,
          new THREE.Matrix4().compose(rp.set(x, ground.at(x, z) + 0.035, z), rq.setFromUnitVectors(UP, rn), rs.set(r, r, r)),
        );
        rings.setColorAt(n++, rc.setRGB(...light(c)));
      }
      rings.count = n;
      rings.instanceMatrix.needsUpdate = rings.instanceColor.needsUpdate = true;
    }
    const fitTint = (i, k = seed) => {
      if (world.under(k, i)) return CLIFF_TONE;
      const n = ((fitAt(world, k, i) * 255) | 0) * 3;
      return [...LUT.fit.subarray(n, n + 3)];
    };
    const ring = ground.uni.uRing.value,
      ringTone = ground.uni.uRingCol.value.clone(),
      dirV = new THREE.Vector3(),
      tipV = new THREE.Vector3();
    // Stop aiming, and take every mark off the ground. Never clear `aim` by itself, or its circle stays behind.
    function unaim() {
      aim = null;
      marks.week = -1;
      ring.z = 0;
      ground.uni.uDisc.value = 0;
      encircle([]);
      ground.highlight([], null);
    }
    const stone = (x, z) => {
        const i = tileAt(x, z);
        if (i < 0 || !world.wall[i]) return 0;
        let d = 9;
        wallNear(world.wall, i % W, (i / W) | 0, x, z, (p, q) => (d = Math.min(d, Math.hypot(x - p, z - q))));
        return d < 0.32 ? 1.55 : 0;
      },
      solid = (x, z) => ground.at(x, z) + stone(x, z);
    const climberOn = (i) => (world.sp[2][i] ? ([0, 4].find((l) => CLIMBS[world.sp[l][i] - 1]) ?? -1) : -1); // the place of a climber on this tree, if it has one
    // The nearest trunk in front of you, out of those that will do
    function trunkAhead(ok) {
      cam.getWorldDirection(dirV);
      const f = Math.hypot(dirV.x, dirV.z) || 1;
      let best = null,
        least = 9;
      nearby(toTX(me.x), toTY(me.z), 5, (i) => {
        if (!ok(i)) return;
        const x = toX(world.px(2, i)),
          z = toZ(world.py(2, i)),
          on = ((x - me.x) * dirV.x + (z - me.z) * dirV.z) / f,
          off = Math.abs((x - me.x) * dirV.z - (z - me.z) * dirV.x) / f;
        if (on > 0.2 && on < least && off < 0.95) [least, best] = [on, { x, z, i }];
      });
      return best;
    }
    sky.onStar = () =>
      screen === 'play' && once('star', 'A shooting star', 'You have been out there. It looked slower from the inside');
    function look() {
      cam.getWorldDirection(dirV);
      const C1 = cam.position;
      let hit = null,
        p = 0;
      for (let d = 0.6; d < REACH; d += d < 8 ? 0.2 : 0.4) {
        if (C1.y + dirV.y * d < solid(C1.x + dirV.x * d, C1.z + dirV.z * d)) {
          let a = p,
            b = d;
          for (let n = 0; n < 8; n++) {
            const m = (a + b) / 2;
            C1.y + dirV.y * m < solid(C1.x + dirV.x * m, C1.z + dirV.z * m) ? (b = m) : (a = m);
          }
          hit = b;
          break;
        }
        p = d;
      }
      aboard = near() && (hail.mid || toHull(dirV) < (hit ?? Infinity)) && !(picking() && marks.at(0, 0, 0));
      if (aboard) {
        if (aim) unaim();
        marks.visible = tool === 'gather' && !quiet;
        return;
      }
      let x = hit && C1.x + dirV.x * hit,
        z = hit && C1.z + dirV.z * hit;
      if (!hit && picking()) {
        // Markers float, so there may be only sky behind the one you look at
        const f = 7 / (Math.hypot(dirV.x, dirV.z) || 1);
        hit = 7;
        x = clamp(C1.x + dirV.x * f, toX(0.5), toX(W - 0.5));
        z = clamp(C1.z + dirV.z * f, toZ(0.5), toZ(H - 0.5));
      }
      // A climber is planted on a trunk, so it is the trunk you point at
      const trunk = tool === 'plant' && !size && !quiet && CLIMBS[seed] && trunkAhead((i) => world.held(seed, i));
      if (trunk) [hit, x, z] = [1, trunk.x, trunk.z];
      let i0 = hit ? tileAt(x, z) : -1;
      // Empty hands point at nothing but plants, and leave no circle
      const vined = !tool && !quiet && layer === 'land' && trunkAhead((i) => climberOn(i) >= 0);
      if (vined) [x, z, i0] = [vined.x, vined.z, vined.i];
      const to = vined
        ? { i: vined.i, l: climberOn(vined.i), d: 0 }
        : i0 >= 0 && !tool && layer === 'land'
          ? sower.nearest(world, x, z)
          : null;
      if (i0 < 0 || quiet || to?.d > 1.3) {
        if (aim) unaim();
        marks.visible = tool === 'gather' && !quiet;
        return;
      }
      const key =
          `${to ? to.i * 6 + to.l : i0},${tool},${seed},${size}` +
          (picking() ? `,${me.yaw.toFixed(2)},${me.pitch.toFixed(2)}` : ''),
        shaping = tool in TERRA;
      const exact = tool === 'plant' || tool === 'clear' || picking();
      if (!aim || aim.key !== key || aim.week !== world.week || (exact && Math.hypot(aim.x - x, aim.z - z) > 0.03)) {
        aim = { key, i: i0, week: world.week, tiles: [], spots: [], x, z };
        if (!shaping) ring.z = 0;
        if (tool === 'plant') {
          const ks = toSow();
          aim.spots =
            ks.length > 1 ? sower.mixed(world, ks, size, x, z) : sower.spots(world, seed, size, x, z).slice(0, world.seeds[seed]); // no more than you have
          if (!size && !world.wall[i0])
            aim.i =
              aim.spots[0]?.i ??
              (world.room(seed, i0) ? Math.max(0, sower.nearest(world, x, z, SPECIES[seed].layer, seed).i) : i0);
          const at1 = aim.spots.map((s) => [
            toX(s.x),
            toZ(s.y),
            CLIMBS[s.k ?? seed] ? 1.35 : [0.3, 0.46, 0.72][SPECIES[s.k ?? seed].layer],
            fitTint(s.i, s.k),
          ]);
          encircle(size ? [] : at1);
          // Many seeds at once: one soft circle, in the colour of how well they would do here on the whole
          if (size) {
            const c = at1.length ? [0, 1, 2].map((n) => at1.reduce((a, s) => a + s[3][n], 0) / at1.length) : RED;
            ground.uni.uRingCol.value.setRGB(...light(c));
          }
        } else if (picking()) {
          marks.load();
          aim.ripe = marks.list;
          ground.uni.uRingCol.value.setRGB(1, 0.7, 0.25);
          encircle([]);
          // One at a time: the marker you look right at, however far, or else the nearest plant to where you look
          let best = null,
            most = 0.985;
          cam.getWorldDirection(dirV);
          for (const e of aim.ripe) {
            e.on = Math.hypot(e.x - x, e.z - z) < SPAN[size];
            if (size || Math.hypot(e.x - me.x, e.z - me.z) > NEAR) continue;
            const d = rp.set(e.x, e.y, e.z).sub(cam.position).normalize().dot(dirV);
            if (d > most) {
              most = d;
              best = e;
            }
          }
          best = marks.at(0, 0, 0) || best;
          if (best) best.on = true;
          marks.light();
        } else if (tool === 'clear') {
          aim.tiles = sower.pickings(world, size, x, z, i0);
          if (!size && aim.tiles.length) aim.i = aim.tiles[0];
          aim.only = sower.only;
          const list = [];
          for (const j of aim.tiles)
            for (let l = 0; l < PLACES.length; l++)
              if (world.sp[l][j] && (aim.only < 0 || l === aim.only))
                list.push([toX(world.px(l, j)), toZ(world.py(l, j)), [0.3, 0.46, 0.72][PLACES[l]], RED]);
          encircle(list);
        } else if (shaping) {
          aim.doomed = '';
          ground.uni.uRingCol.value.copy(ringTone);
          encircle([]);
        } else {
          if (to) Object.assign(aim, { i: to.i, only: to.l });
          encircle([]);
        }
        ground.highlight(
          aim.tiles.filter((j) => world.wall[j]),
          () => RED,
        );
      }
      marks.visible = picking();
      rings.visible = tool !== 'plant' || performance.now() - sownAt > 1600;
      const patch = (tool === 'plant' || tool === 'gather') && size > 0;
      // It dims for a moment after sowing, so you can see what you planted
      ground.uni.uDisc.value = patch ? 0.35 + 0.65 * smooth(500, 1800, performance.now() - sownAt) : 0;
      if (patch) ring.set(x, z, SPAN[size]);
      aim.x = x;
      aim.z = z;
      if (shaping) {
        ring.set(x, z, DIGS[size][0]);
        if (tool === 'dig') {
          const list = world.within(toTX(x), toTY(z), DIGS[size][0] / T),
            id = list.join(';');
          if (id !== aim.doomed) {
            aim.doomed = id;
            encircle(list.map(([l, i]) => [toX(world.px(l, i)), toZ(world.py(l, i)), [0.26, 0.4, 0.62][PLACES[l]], RED]));
          }
        }
      }
    }
    let flatTo = 0,
      dugAt = 0,
      spin = 0;
    const tell = (t, now) => {
      if (every('tell', 6000, now)) toast(t);
    };
    function press1() {
      if (screen !== 'play' || glide) return;
      if (quiet) return hush(false);
      if (aboard) return show('ship');
      using = true;
      if (aim) flatTo = ground.at(aim.x, aim.z);
      cleared = -1;
      sown = null;
      work.asked = false;
      card.t && !$('#card').hidden && innerWidth <= 860 && card(false);
    }
    function work(now, dt) {
      beam.visible = false;
      if (!using || !aim || !tool) return;
      if (tool in TERRA) {
        hand.muzzle(tipV);
        beam.visible = true;
        beam.position.copy(tipV);
        dirV.set(aim.x, ground.at(aim.x, aim.z), aim.z);
        beam.lookAt(dirV.clone().multiplyScalar(-1).addScaledVector(tipV, 2));
        beam.scale.set(1, 1, tipV.distanceTo(dirV));
        const [m, , rate] = DIGS[size],
          x = toTX(aim.x),
          y = toTY(aim.z),
          r = m / T,
          i = aim.i,
          rock = world.rock[i] / 100,
          org = world.soil[i] / 100,
          had = world.load;
        if (tool === 'raise' && (portion ? world.sifted(portion) : had) < 0.001) {
          beam.visible = false;
          tell(
            had < 0.001
              ? 'Your hopper is empty. Dig some earth first'
              : `There is no ${portion === 'organic' || portion === 'mulch' ? 'organic matter' : portion} in your hopper`,
            now,
          );
          return;
        }
        if (tool === 'dig' && had >= world.hold) {
          beam.visible = false;
          tell('Your hopper is full. Pour some out first', now);
          return;
        }
        const v =
          tool === 'dig'
            ? world.dig(x, y, r, rate * dt, world.has('pick'))
            : tool === 'raise'
              ? world.pour(x, y, r, rate * dt * (portion === 'mulch' ? 0.25 : 1), portion)
              : world.level(x, y, r, flatTo, rate * dt);
        if (tool === 'dig' && v < 1e-5) {
          const c = clamp((toTY(aim.z) * FINE) | 0, 0, FH - 1) * FW + clamp((toTX(aim.x) * FINE) | 0, 0, FW - 1);
          if (every('clink', 420, now)) sound.hit(2300, 5, 0.05, 0.06);
          tell(
            world.bed[c]
              ? world.has('pick')
                ? 'No more rock will come loose here'
                : 'This rock is too hard for a shovel. The workshop could make a pickaxe'
              : 'This is as deep as you can dig',
            now,
          );
        }
        if (tool === 'level' && v < 1e-5) {
          const over = ground.at(aim.x, aim.z) - flatTo;
          if (had < 0.001 && over < -0.05) tell('Your hopper is empty, so there is nothing to fill with', now);
          if (had >= world.hold && over > 0.05) tell('Your hopper is full. Pour some out first', now);
        }
        if (tool === 'raise' && portion === 'mulch' && v < 1e-5)
          tell(
            world.cliff[i] > 0.5 || world.pool[i] > POOL
              ? 'Mulch would only wash away here'
              : 'This ground is well covered already',
            now,
          );
        if (v > 0) {
          dirty = true;
          if (every('scoop', 340, now)) {
            hand.kick = Math.max(hand.kick, tool === 'raise' ? 0.15 : 0.32);
            const f = 0.9 + Math.random() * 0.2;
            tool === 'raise'
              ? sound.hit(360 * f, 0.7, 0.22, 0.1)
              : (sound.hit((520 + rock * 900) * f, 0.8, 0.13, 0.15), sound.hit(150, 0.8, 0.1, 0.16, 'lowpass'));
          }
          dugAt = now;
          measures();
          work.tone = 420 + rock * 900 - (tool === 'raise' ? 160 : 0);
          if (every('clod', 40, now)) {
            const o = tool === 'raise' || (tool === 'level' && world.load < had),
              L = world.load || 1,
              h = world.hopper,
              c0 = !o
                ? EARTH.mix(rock, org)
                : portion && tool === 'raise'
                  ? EARTH.mix(+(portion === 'rock'), +['organic', 'mulch'].includes(portion))
                  : EARTH.mix(h.rock / L, h.organic / L);
            if (world.wet[i] < 24 && Math.random() < 0.55) fx.dust(aim.x, ground.at(aim.x, aim.z), aim.z, 1, c0, m * 0.6, 0.2);
            for (let n = 0; n < 2 && fx.clods.length < 90; n++) {
              const a = Math.random() * 6.28,
                d = Math.sqrt(Math.random()) * m * 0.8,
                X1 = aim.x + Math.cos(a) * d,
                Z1 = aim.z + Math.sin(a) * d,
                p = new THREE.Vector3(X1, ground.at(X1, Z1), Z1);
              fx.clods.push({
                a: o ? tipV.clone() : p,
                b: o ? p : null,
                t: 0,
                s: 0.4 + Math.random() * (0.9 + rock),
                c: c0.clone(),
              });
            }
          }
        }
        return;
      }
      if (tool === 'plant') return sow();
      if (tool === 'gather') return reap(now);
      if (tool === 'find') return trowel(now);
      if (aim.i === cleared) return;
      cleared = aim.i;
      let n = 0;
      const had = world.seeds.slice(),
        food = world.food.slice();
      // Walls are no longer built, but planets that have some keep them until they are taken down
      const walls = aim.tiles.filter((i) => world.wall[i]);
      if (world.build(walls, false)) {
        stones.build(world, ground);
        sound.note('stone');
        for (const i of walls) {
          const x = toX((i % W) + 0.5),
            z = toZ(((i / W) | 0) + 0.5);
          fx.dust(x, ground.at(x, z) + 0.1, z, 4, EARTH.rock, 0.8, 0.3);
        }
      }
      for (const i of aim.tiles) {
        const l = aim.only >= 0 ? aim.only : (TALLEST.find((l) => world.sp[l][i]) ?? 0),
          x = world.px(l, i),
          y = world.py(l, i);
        if (world.clear(i, aim.only) && n++ < 8) fx.dust(toX(x), ground.height(x, y) + 0.2, toZ(y), 1, col('#8f9a58'), 0.3, 0.2);
      }
      if (n) sound.note(tool);
      const by = {};
      world.seeds.forEach((v, k) => v > had[k] && (by[k] = v - had[k]));
      if (Object.keys(by).length || world.food.some((n, k) => n > food[k])) gained(by, food);
      if (n || walls.length) {
        hand.kick = 1;
        stock();
        replant();
        dirty = true;
        aim.week = -1;
      }
    }
    // Seeds you have just been given, by kind. The label says so for a moment
    let got = null;
    function gained(by, had) {
      const ks = Object.keys(by),
        crop = listed(
          FOODS.map((f, k) => [world.food[k] - had[k], f.name.toLowerCase()])
            .filter(([n]) => n > 0)
            .map(([n, name]) => `${n} × ${name}`),
        );
      got = {
        at: performance.now(),
        text: ks
          .slice(0, 3)
          .map((k) => `${by[k]} ${SPECIES[k].name}`)
          .join(', '),
        note: !ks.length
          ? ''
          : ks.length > 1
            ? 'Into the vault'
            : world.seeds[ks[0]] >= world.most(ks[0])
              ? 'That pouch is full now'
              : `${world.seeds[ks[0]]} in the vault`,
        crop,
      };
      if (crop && !guide.on)
        once(
          'food',
          'Real food',
          'After all those years of printed rations. Take it to your ship and see what the printer makes of it',
          8000,
        );
    }
    // The seed finder's trowel: one seed out of the ground, with a crumb of earth
    function trowel(now, e = aim.ripe.find((e) => e.on)) {
      if (e && world.retrieve(e.seed)) {
        dugUp(e.k, e.x, e.z);
        notes.seen.find = 1;
      } else if (e) tell(`There is no more room for ${SPECIES[e.k].name}`, now);
      else if (!work.asked) sound.note('no');
      work.asked = true;
    }
    function dugUp(k, x, z) {
      const y = ground.at(x, z);
      fx.dust(x, y + 0.05, z, 3, EARTH.sand, 0.4, 0.3);
      for (let q = 0; q < 2; q++)
        fx.clods.push({
          a: new THREE.Vector3(x + rnd(0.15), y, z + rnd(0.15)),
          b: null,
          t: -Math.random() * 0.15,
          s: 0.5,
          c: col('#c99a55'),
        });
      gained({ [k]: 1 }, world.food);
      hand.kick = 0.3;
      sound.pops(1);
      stock();
      dirty = true;
      marks.week = -1;
      if (aim) aim.week = -1;
    }
    // The suit's magnet: whatever is ripe close by comes to you, if there is room for it. It is quiet when there is nothing
    function attract(now) {
      const { pull } = world.suit;
      if (!pull || prefs.magnet === 'off' || !every('magnet', 350, now)) return;
      const list = [];
      nearby(toTX(me.x), toTY(me.z), Math.ceil(pull / T) + 1, (i) => {
        for (let l = 0; l < PLACES.length; l++)
          if (world.sp[l][i] && world.offers(l, i) && Math.hypot(toX(world.px(l, i)) - me.x, toZ(world.py(l, i)) - me.z) < pull)
            list.push({ l, i, y: ground.at(toX(world.px(l, i)), toZ(world.py(l, i))) + [0.4, 1.1, 1.7][PLACES[l]] });
      });
      if (list.length) reap(now, list);
    }
    // Ripe seeds hop from the plants into your hand
    function reap(now, list = aim.ripe.filter((e) => e.on)) {
      const by = {},
        food = world.food.slice();
      let hops = 0,
        picked = 0,
        full = '';
      for (const { l, i, y } of list) {
        if (!world.bears(l, i)) continue;
        const k = world.sp[l][i] - 1;
        if (!world.offers(l, i)) {
          full = SPECIES[k].name;
          continue;
        }
        const n = world.gather(l, i);
        if (n) by[k] = (by[k] || 0) + n;
        picked++;
        const x = toX(world.px(l, i)),
          z = toZ(world.py(l, i));
        for (let q = 0; q < 3 && hops < 14; q++, hops++)
          fx.clods.push({
            a: new THREE.Vector3(x + rnd(0.3), y + rnd(0.12), z + rnd(0.3)),
            b: null,
            t: -Math.random() * 0.25,
            s: 0.45,
            c: col('#c99a55'),
          });
      }
      if (picked) {
        gained(by, food);
        windfall.week = -1;
        hand.kick = 0.3;
        sound.pops(picked);
        if (aim) aim.week = -1;
        marks.week = -1;
        stock();
        notes.seen.gather = 1;
      } else if (full) tell(`There is no more room for ${full}`, now);
      else if (!work.asked) sound.note('no');
      work.asked = true;
    }
    // One quiet toss: a few seeds arc out, land without fuss, and the plants come up from the middle outwards
    function sow() {
      const l = SPECIES[seed].layer,
        ks = toSow(),
        first = !sown;
      if (sown && Math.hypot(aim.x - sown.x, aim.z - sown.z) < (size ? SPAN[size] * 0.8 : GAP[l])) return;
      if (!ks.some((k) => world.seeds[k])) {
        if (first) sound.note('no');
        const some = world.lying(seed).length;
        tell(
          !some
            ? `No ${SPECIES[seed].name} seeds left. A grown plant that has all it needs sets more`
            : `No ${SPECIES[seed].name} seeds left in the vault. ${world.has('finder') ? 'Find can show you the ones in the ground' : 'The workshop could make a seed finder for the ones in the ground'}`,
          performance.now(),
        );
        return;
      }
      sown = { x: aim.x, z: aim.z };
      const done = aim.spots.filter((s) => {
          const ok = world.plant(s.k ?? seed, s.i, s.x, s.y);
          s.l = world.put; // where it stands, or -1 for asleep in the soil
          return ok;
        }),
        ahead = cam.getWorldDirection(new THREE.Vector3()),
        seen = (s) => (toX(s.x) - me.x) * ahead.x + (toZ(s.y) - me.z) * ahead.z > 1.8,
        some = Math.max(1, Math.ceil(done.filter(seen).length / 6));
      let m = 0;
      done.forEach((s) => {
        const wait = 0.05 + Math.hypot(toX(s.x) - aim.x, toZ(s.y) - aim.z) * 0.06 + Math.random() * 0.12;
        if (s.l >= 0) plants.sow(s.l, s.i, wait + 0.42);
        if (seen(s) && m++ % some === 0)
          fx.seeds.push({
            a: hand.muzzle(new THREE.Vector3()),
            b: new THREE.Vector3(toX(s.x), ground.height(s.x, s.y), toZ(s.y)),
            t: -wait * 1.9,
            i: s.i,
          });
      });
      if (done.length) {
        for (const s of done) {
          const id = noted(SPECIES[s.k ?? seed]);
          notes.planted[id] = (notes.planted[id] || 0) + 1;
        }
        hand.kick = 0.45;
        stock();
        if (done.some((s) => s.l < 0))
          once(
            'sleeper',
            'These seeds will wait',
            `${SPECIES[done.find((s) => s.l < 0).k ?? seed].name} sleeps in the soil until the ground is kind enough, even for months`,
            6500,
          );
        if (!world.seeds[seed])
          toast(
            `That was your last ${SPECIES[seed].name} seed`,
            'Give one all it needs and it will set more. If it dies, its seed stays in the ground' +
              (world.has('finder') ? '' : ', and the workshop can make a finder'),
          );
        sound.note('plant');
        sower.pattern = null;
        sownAt = performance.now();
        for (const k of new Set(done.map((s) => s.k ?? seed))) plants.refresh(k, world, ground, me, quality);
        dirty = true;
        aim.week = -1;
      } else if (first) sound.note('no');
    }
    // Salts go up from the ship, and a while later it rains on you
    function callRain() {
      if (!world.has('clouds')) return;
      const x = clamp(toTX(me.x), 0, W - 1),
        y = clamp(toTY(me.z), 0, H - 1);
      if (!world.salted)
        return toast(
          world.showers ? 'The ship is still making salts' : 'The air is too dry for clouds',
          world.showers
            ? `Ready in about ${lasting(world.called + SALTS - world.week)}`
            : world.bio.arid
              ? 'There is nothing up there for the salts to work on'
              : 'It has to have rained once',
        );
      world.call(x, y);
      sound.note('found');
      toast('A shower is on its way down', 'It falls where you stand');
      dirty = true;
      label();
      save();
    }
    function jump() {
      if (screen === 'play' && me.y <= ground.at(me.x, me.z) + 0.05) me.vy = world.suit.leap;
    }
    const spot = () => clamp(toTY(me.z) | 0, 0, H - 1) * W + clamp(toTX(me.x) | 0, 0, W - 1),
      // Ice thick enough to walk on
      frozen = (i) => world.pool[i] > 7 && world.snowed(i) > 18,
      surface = (i) =>
        frozen(i)
          ? 'stone'
          : world.snowed(i) > 30
            ? 'snow'
            : world.pool[i] > 7
              ? 'water'
              : ground.cov[i * 4] > 115
                ? 'grass'
                : world.rock[i] > 55
                  ? 'stone'
                  : world.soil[i] > 12
                    ? 'soil'
                    : 'sand';
    let icy = 0; // how much the ice under you is holding you up
    function walk(dt) {
      let x = move.x,
        y = move.y;
      const k = (...a) => a.some((c) => keys.has(c));
      x += k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft');
      y += k('KeyS', 'ArrowDown') - k('KeyW', 'ArrowUp');
      if (glide) x = y = 0;
      const l = Math.hypot(x, y);
      if (l > 1) {
        x /= l;
        y /= l;
      }
      const run = keys.has('ShiftLeft') || keys.has('ShiftRight') || (touch && l > 0.95),
        i = spot(),
        wade = 1 - 0.5 * (1 - icy) * smooth(0.12, 0.9, ground.surface(me.x, me.z) - ground.at(me.x, me.z)),
        { pace } = world.suit,
        rise = ground.at(me.x + me.gx * 0.09, me.z + me.gz * 0.09) - ground.at(me.x, me.z),
        v = ((run ? 8 : 4.1) * pace * wade) / (1 + Math.max(0, rise - 0.22) * 4),
        c = Math.cos(yaw),
        s = Math.sin(yaw),
        ease = Math.min(1, dt * (l > 0.01 ? 7 : 9));
      me.gx += ((x * c + y * s) * v - me.gx) * ease;
      me.gz += ((y * c - x * s) * v - me.gz) * ease;
      let X1 = me.x + me.gx * dt,
        Z1 = me.z + me.gz * dt;
      // Cliffs: you can walk along the foot of one, or drop off the top, but not up it
      if (!world.flat) {
        const e = 0.4,
          H1 = (a, b) => {
            const u = toTX(a),
              w = toTY(b);
            return u > 0 && w > 0 && u < W && w < H ? ground.height(u, w, world.base) : ground.at(a, b);
          },
          sx = (H1(X1 + e, Z1) - H1(X1 - e, Z1)) / (2 * e),
          sz = (H1(X1, Z1 + e) - H1(X1, Z1 - e)) / (2 * e),
          sl = Math.hypot(sx, sz);
        // Unless you are in the air, and already higher than what is ahead
        const over = (d) => me.y > H1(X1 + (sx / sl) * d, Z1 + (sz / sl) * d) + 0.05;
        if (sl > 1.15 && !(me.y > H1(me.x, me.z) + 0.05 && over(0.5) && over(1.6))) {
          const ux = sx / sl,
            uz = sz / sl,
            into = me.gx * ux + me.gz * uz;
          if (into > 0) {
            me.gx -= ux * into;
            me.gz -= uz * into;
          }
          const off = dt * 1.6;
          X1 = me.x + me.gx * dt - ux * off;
          Z1 = me.z + me.gz * dt - uz * off;
        }
      }
      const push = (ox, oz, r) => {
        const a = X1 - ox,
          b = Z1 - oz,
          d = Math.hypot(a, b);
        if (d < r && d > 0.001) {
          X1 = ox + (a / d) * r;
          Z1 = oz + (b / d) * r;
        }
      };
      push(0, 0, 2.35);
      push(2.35, 0.35, 0.55);
      push(2.35, -0.42, 0.5);
      push(-1.9, 1.1, 0.75);
      nearby(toTX(X1), toTY(Z1), 1, (n, u, w) => {
        const z = world.size[2][n];
        if (world.sp[2][n] && z >= 0.3)
          push(toX(world.px(2, n)), toZ(world.py(2, n)), Math.max(0.35, SPECIES[world.sp[2][n] - 1].tall * 0.075 * z) + 0.25);
        if (world.wall[n]) wallNear(world.wall, u, w, X1, Z1, (p, q) => push(p, q, 0.62));
      });
      me.x = clamp(X1, (-W * T) / 2 - 12, (W * T) / 2 + 12);
      me.z = clamp(Z1, (-H * T) / 2 - 12, (H * T) / 2 + 12);
      // Where the river is deeper than your chest you float, and you walk on top of ice
      icy += (frozen(i) - icy) * Math.min(1, dt * 5);
      const g = Math.max(ground.at(me.x, me.z), ground.surface(me.x, me.z) - 1.12 * (1 - icy)),
        air = me.y > g + 0.05;
      me.vy = Math.max(-8.5, me.vy - 12 * dt);
      me.y += me.vy * dt;
      if (me.y < g || (me.vy <= 0 && me.y < g + 0.35)) {
        if (air && me.vy < -2) {
          me.dip = Math.min(0.16, -me.vy * 0.025);
          sound.step(surface(i), true, true);
          if (surface(i) === 'sand') fx.dust(me.x, g, me.z, 6, EARTH.sand, 0.4);
        }
        me.y += (g - me.y) * (me.y < g ? 1 : Math.min(1, dt * 14));
        me.vy = 0;
      }
      const sp = Math.hypot(me.gx, me.gz),
        was = Math.floor(me.step / Math.PI);
      me.step += (sp * dt * (run ? 1.35 : 1.75)) / Math.sqrt(pace); // longer steps, and a few more of them
      tracks.walk(me.x, me.z, yaw, !air && surface(i) === 'snow');
      const foot = Math.floor(me.step / Math.PI);
      if (foot !== was && sp > 0.6 && !air) {
        const left = foot % 2 === 0,
          f = surface(i);
        sound.step(f, run, left);
        if (f !== 'water' && Math.abs(me.x) < (W * T) / 2 && Math.abs(me.z) < (H * T) / 2) {
          ground.foot(me.x, me.z, yaw, left);
          const u = toTX(me.x),
            w = toTY(me.z);
          world.walkOn(u, w);
          world.touch(u | 0, w | 0, u | 0, w | 0);
          if (sower.nearest(world, me.x, me.z).d < 0.85) sound.hit(2900 + Math.random() * 900, 0.6, 0.2, 0.045);
        }
        if (run && f === 'sand') fx.dust(me.x, g, me.z, 2, EARTH.sand, 0.2, 0.22);
      }
      const bob = still ? 0 : Math.min(1, sp / 4.5),
        e = (r) => 1 - Math.exp(-dt * r);
      me.bob = (me.bob || 0) + (bob - (me.bob || 0)) * e(8);
      me.dip = (me.dip || 0) * Math.exp(-dt * 7);
      me.eye = (me.eye ?? me.y) + (me.y - (me.eye ?? me.y)) * e(16);
      const dy = me.yaw - yaw,
        dp = me.pitch - pitch;
      yaw += dy * e(32);
      pitch += dp * e(32);
      sat += ((screen === 'rest' ? 1 : 0) - sat) * e(1.6);
      cam.position.set(
        me.x + Math.cos(yaw) * Math.cos(me.step) * 0.018 * me.bob,
        me.eye + EYE - sat * 0.72 + Math.sin(me.step * 2) * -0.022 * me.bob - me.dip,
        me.z - Math.sin(yaw) * Math.cos(me.step) * 0.018 * me.bob,
      );
      cam.rotation.set(
        pitch + (still ? 0 : Math.sin(clock * 0.5) * 0.0015),
        yaw + (screen === 'rest' && !still ? Math.sin(clock * 0.06) * 0.1 * sat : 0),
        Math.cos(me.step) * 0.0022 * me.bob,
      );
      const fov = baseFov() + (run && sp > 5 && !still ? 4 : 0);
      if (Math.abs(cam.fov - fov) > 0.02) {
        cam.fov += (fov - cam.fov) * e(4);
        cam.updateProjectionMatrix();
      }
      hand.update(
        dt,
        clock,
        cam.aspect,
        dy,
        dp,
        me.step,
        me.bob,
        using && beam.visible,
        screen === 'play' && !quiet && !glide && !!tool,
        still,
      );
    }
    // Plants that came up with the earth: a few leaves let go, and the rest is in the hopper
    function gone() {
      const list = world.lost.splice(0),
        L = 1.2 - U.uNight.value;
      if (!list.length) return;
      sound.note('clear');
      hand.kick = 1;
      dirty = true;
      if (aim) aim.week = -1;
      list.slice(0, 14).forEach((p) => {
        const x = toX(p.x),
          z = toZ(p.y),
          l = PLACES[p.l],
          h = [0.25, 0.8, 2.6][l] * (0.2 + p.size),
          y = ground.height(p.x, p.y),
          n = Math.min(9, (3 + l * 2 + p.size * 3) | 0);
        for (let q = 0; q < n; q++) {
          const g = Math.random();
          fx.puff({
            x: x + rnd(h * 0.4),
            y: y + Math.random() * h,
            z: z + rnd(h * 0.4),
            vx: rnd(0.5) + life.wind * 0.06,
            vy: 0.5 + Math.random() * 0.6,
            vz: rnd(0.5),
            g: 1.3,
            drag: 1.8,
            life: 1.1 + Math.random() * 0.8,
            z0: 0.07,
            z1: 0.05,
            r: mix(0.34, 0.62, g) * L,
            gg: mix(0.46, 0.6, g) * L,
            b: 0.16 * L,
            a: 1.3,
          });
        }
      });
      once('lift', 'Plants come up with the earth', 'They go into your hopper as organic matter. Pour it where the soil is poor');
    }
    // Seeds leaving on the wind: a little fluff from the plants nearby, never a blizzard
    const FLUFF = { cottonwood: 9, kapok: 13, willow: 4, cattail: 1.6 };
    function drift() {
      let n = 0;
      const L = 1.25 - U.uNight.value * 0.95,
        list = world.aloft.splice(0);
      for (const [l, i] of list) {
        const h = FLUFF[SPECIES[world.sp[l][i] - 1]?.id];
        if (n >= 4 || !h || screen !== 'play') continue;
        const x = toX(world.px(l, i)),
          z = toZ(world.py(l, i));
        if (Math.hypot(x - me.x, z - me.z) > 48) continue;
        const y = ground.at(x, z) + h * (0.3 + 0.7 * world.size[l][i]);
        for (let q = 0; q < 2; q++, n++)
          fx.puff({
            x: x + rnd(h * 0.3),
            y: y + rnd(h * 0.2),
            z: z + rnd(h * 0.3),
            vx: 0.5 + life.wind * 0.12 + rnd(0.25),
            vy: 0.12 + rnd(0.2),
            vz: rnd(0.3),
            g: 0.05,
            drag: 0.02,
            life: 7 + Math.random() * 5,
            z0: 0.045,
            z1: 0.055,
            r: L,
            gg: 0.97 * L,
            b: 0.9 * L,
            a: 0.3,
          });
      }
    }
    // Autumn: now and then a tree near you lets a leaf go
    const SHEDS = ['cottonwood', 'willow', 'mesquite', 'kapok', 'fig'];
    function leafFall() {
      let i = -1;
      for (let n = 0; n < 8 && i < 0; n++) {
        const a = Math.random() * 6.283,
          d = 2 + Math.random() * 14;
        i = tileAt(me.x + Math.sin(a) * d, me.z + Math.cos(a) * d);
        if (!SHEDS.includes(SPECIES[world.sp[2][i] - 1]?.id) || world.size[2][i] < 0.4) i = -1;
      }
      if (i < 0) return;
      const wide = 1.2 + world.size[2][i] * 1.6,
        x = toX(world.px(2, i)) + rnd(wide),
        z = toZ(world.py(2, i)) + rnd(wide),
        L = 1.15 - U.uNight.value * 0.9,
        gold = Math.random();
      fx.puff({
        x,
        y: ground.at(x, z) + Math.min(9, SPECIES[world.sp[2][i] - 1].tall * world.size[2][i] * world.stoop(2, i) * 0.7),
        z,
        vx: life.wind * 0.09 + rnd(0.3),
        vy: -0.45,
        vz: rnd(0.3),
        g: 0.06,
        drag: 0.05,
        life: 8,
        z0: 0.06,
        z1: 0.06,
        r: mix(0.72, 0.8, gold) * L,
        gg: mix(0.26, 0.55, gold) * L,
        b: 0.09 * L,
        a: 1.2,
      });
    }
    // Something old in the ground: it lifts out, turns in the light, and comes to hand
    const items = [];
    function unearthed() {
      for (const [c, , k] of world.dug.splice(0)) {
        const m = new THREE.Mesh(studio.relics[k], studio.relicMat),
          x = toX(((c % FW) + 0.5) / FINE),
          z = toZ((((c / FW) | 0) + 0.5) / FINE),
          f = FINDS[k],
          n = (notes.finds[f.id] = (notes.finds[f.id] || 0) + 1);
        m.position.set(x, ground.at(x, z), z);
        m.scale.setScalar(0.001);
        out.add(m);
        items.push({ m, t: 0, y: m.position.y });
        sound.note('found');
        toast(n === 1 ? f.name : `Another ${f.name.toLowerCase()}`, n === 1 ? f.note : '', 5200);
      }
    }
    function showItems(dt) {
      for (let i = items.length - 1; i >= 0; i--) {
        const q = items[i];
        q.t += dt;
        const up = smooth(0, 1.2, q.t),
          go = smooth(3.1, 3.9, q.t);
        q.m.rotation.y = q.t * 1.5;
        q.m.position.y = q.y + up * 0.75 + Math.sin(q.t * 2) * 0.02;
        if (go > 0) {
          hand.muzzle(tipV);
          q.m.position.lerp(tipV, go * go);
        }
        q.m.scale.setScalar(Math.max(0.001, up * 0.8 * (1 - go)));
        if (q.t > 3.9) {
          out.remove(q.m);
          items.splice(i, 1);
        }
      }
    }
    // Grass is only drawn where there is some near you
    function carpet() {
      let any = false;
      nearby(toTX(me.x), toTY(me.z), ((quality.greach * 0.9) / T) | 0, (i) => (any = ground.cov[i * 4] > 36));
      ground.lush = any;
      if (screen !== 'map') ground.grass.visible = any;
    }

    const $dream = $('#dream');
    let rainSeen = world.showers > 0;
    // Seeds that woke since last time. Returns their names in words.
    function wakened() {
      const w = world.woke.splice(0).map((k) => SPECIES[k]);
      if (!w.length) return '';
      for (const s of w) notes.fresh[s.id] = 1;
      label();
      return w.length > 3 ? `${w[0].name}, ${w[1].name} and ${w.length - 2} more` : listed(w.map((s) => s.name));
    }
    // The first time each kind of weather comes, say what it does. After that its name beside the climate is enough.
    let spellSeen = null;
    function newWeather() {
      spellSeen = world.spell;
      const s = world.air;
      if (s && $dream.hidden) once('air-' + s.id, s.name, s.note, 7000);
    }
    // The moment the desert has been working towards. Time slows to let you watch it.
    function firstRain() {
      if (speed > 1) setSpeed(1);
      toast(
        'Rain',
        'The first this planet has seen. The air you made can hold clouds now. Behind you, the ship opens its tanks',
        9000,
      );
      sound.note('goal');
    }
    const spotV = new THREE.Vector3();
    let slipping = 0,
      last = 0,
      clock = 0,
      slow = 0,
      frames = 0;
    const qA = new THREE.Quaternion(),
      bands = [],
      view = { x: 0, z: 0, c: -2, yaw: 99, left: 0 };
    // Time passes: the week's work and the hour of the day
    function simulate(dt) {
      // The week's work is dealt out in parts over the frames it lasts, so growing never makes the picture stumble
      owed = Math.min(owed + dt * speed * TICKS, 4);
      world.guest = [toTX(me.x), toTY(me.z)];
      const t0 = performance.now();
      let week = false;
      while (owed >= world.part / WEEK.length && owed > 0 && performance.now() - t0 < 4) {
        if (!world.step()) continue;
        owed = Math.max(0, owed - 1);
        week = true;
      }
      if (week) {
        dirty = true;
        ground.pools();
        life.catch(world);
        if (world.showers && !rainSeen) firstRain();
        if (world.spell !== spellSeen) newWeather();
        rainSeen = world.showers > 0;
        if (world.stats.river > 0.3)
          once(
            'flood',
            'The riverbed is filling',
            'It will sink away again. Every rain leaves more clay behind, and the water stays longer',
            8000,
          );
        const woke = wakened();
        if (woke) {
          toast(`${woke} woke up`, 'There is ground that suits it now. Look in the seed vault', 5200);
          sound.note('found');
        }
      }
      if (speed) hour = (hour + ((dt * 24) / DAYLEN) * Math.min(speed, 3) * (hour > 20.4 || hour < 4.6 ? 1.7 : 1)) % 24;
    }
    // Water keeps moving between the weeks, even while time stands still, so what you dig fills as you watch
    let brook = 0; // steps owed
    function runWater(now, dt) {
      if (ground.wetNow) {
        brook = Math.min(brook + dt * 30, 3);
        if (brook >= 1) {
          world.swash(brook | 0, false);
          brook %= 1;
        }
        if (every('brook', 160, now)) ground.pools();
      } else if (every('brook', 900, now)) ground.pools(); // the first puddle
      ground.ripple(dt);
    }
    // How loud the water is from where you stand: nearer, deeper and faster is louder
    function babble() {
      if (!ground.wetNow) return 0;
      const x = toTX(me.x),
        y = toTY(me.z);
      let most = 0;
      nearby(x, y, 7, (j, a, b) => {
        const near = 1 - Math.hypot(a + 0.5 - x, b + 0.5 - y) / 8,
          fast = Math.min(1, Math.hypot(ground.vx[j], ground.vz[j]) * 1.6);
        if (near > 0 && world.pool[j] >= POOL)
          most = Math.max(most, near * near * (0.25 + fast) * Math.min(1, world.pool[j] / 60));
      });
      return clamp(most);
    }
    // How close the sea is, and how much of it there is
    function surf() {
      if (!world.bio.sea || world.flat) return 0;
      const x = toTX(me.x),
        y = toTY(me.z);
      let near = 0;
      nearby(x, y, 11, (j, a, b) => {
        if (world.sea[j]) near += Math.max(0, 1 - Math.hypot(a + 0.5 - x, b + 0.5 - y) / 12);
      });
      return 0.12 + 0.88 * clamp(near / 60) * (0.55 + 0.45 * smooth(-40, 80, me.x));
    }
    // What rests on the ground follows it
    function rest() {
      ground.pools();
      vents.settle(ground);
      if (stones.count) stones.build(world, ground);
      home.place();
      windfall.week = -1;
      dirty = true;
    }
    // Earth on the move, and everything on it
    function settle(now, dt) {
      if (world.uprooted) {
        world.uprooted = false;
        gone();
        replant();
      }
      if (world.dug.length) unearthed();
      for (const [k, x, y] of world.turned.splice(0)) {
        dugUp(k, toX(x), toZ(y));
        toast(`The spade turned up a ${SPECIES[k].name} seed`, '', 2600);
      }
      if (world.aloft.length) drift();
      showItems(dt);
      if (relief) {
        bands.length = 0;
        world.touch(0, 0, W - 1, H - 1);
      }
      relief = false;
      if (world.touched) {
        ground.patch(world.touched);
        world.touched = null;
        if (every('rest', 90, now)) rest();
        if (aim) aim.week = -1;
        dirty = true;
      }
      // The whole land shifts a little as it weathers. Only what would show is rebuilt, spread over a few frames.
      if (world.shifted && !bands.length && every('bands', 400, now)) {
        world.shifted = false;
        for (let y = 0; y < H; y += 8) {
          const band = [0, y, W - 1, y + 7];
          if (ground.differs(band)) bands.push(band);
        }
      }
      if (bands.length) {
        ground.patch(bands.shift());
        if (!bands.length) rest();
      }
      if (world.stale && every('reform', 350, now)) {
        world.reform();
        ground.pools();
        dirty = true;
      }
    }
    // Only plants in view are drawn, with room to spare at the sides. When you turn, the rest are fetched over the next few frames.
    function refresh() {
      const half = Math.atan(Math.tan((cam.fov * Math.PI) / 360) * cam.aspect) + 0.5,
        all = half > 3 || Math.abs(pitch) > 0.75 || !!glide,
        c = all ? -2 : Math.cos(Math.min(3.1, half));
      if (Math.abs(c - view.c) > 0.06 || Math.abs(Math.atan2(Math.sin(yaw - view.yaw), Math.cos(yaw - view.yaw))) > 0.16) {
        view.yaw = yaw;
        view.x = -Math.sin(yaw);
        view.z = -Math.cos(yaw);
        view.c = c;
        view.left = world.kinds.length;
      }
      plants.view = view;
      const n = view.left > 0 ? 9 : frames % 2 ? 1 : 2;
      view.left -= n;
      plants.step(world, ground, me, quality, n);
    }
    // What the planter's glass shows: water, or the earth you carry
    function fillHopper() {
      const L = world.load;
      hand.fill.visible = tool in TERRA && L > 0.01;
      if (hand.fill.visible) {
        const k = Math.min(1, 0.25 + (L / (L + 5)) * 0.85);
        hand.fill.scale.set(0.088 * Math.min(1, k * 1.25), 0.075 * k, 0.11 * k);
        hand.fill.position.y = -0.02 * (1 - k);
        EARTH.mix(world.hopper.rock / L, world.hopper.organic / L, hand.earth);
      }
    }
    // The vault: the chosen plant, slowly turning between the two panels
    function drawVault(dt) {
      spin += still ? 0 : dt * 0.14;
      const nar = narrow(),
        big = studio.frame(seed, cam, 0.55 + spin, nar ? 0.95 : 1),
        r = Math.max(1.6, big * 1.3);
      shadowBox(r);
      studio.light(16.9, r);
      const w = innerWidth,
        h = innerHeight,
        A = $('#shelf').getBoundingClientRect(),
        B = $('#seed').getBoundingClientRect(),
        mx = nar ? w / 2 : (A.right + B.left) / 2,
        my = nar ? h * 0.21 : h * 0.52,
        room = nar ? 0.4 : Math.min(1, (B.left - A.right + 70) / h);
      const zoom = 1 / Math.max(0.34, room);
      cam.setViewOffset(w, h, w / 2 - mx, h / 2 - my, w, h);
      cam.fov = (2 * Math.atan(Math.tan((14 * Math.PI) / 180) * zoom) * 180) / Math.PI;
      cam.updateProjectionMatrix();
      cam.updateMatrixWorld();
      gl.shadowMap.needsUpdate = true;
      U.uScan.value = 0;
    }
    // The map: the real land from straight above
    function drawMap(dt, g) {
      const a = innerWidth / innerHeight,
        span = Math.max((W * T * 1.06) / a, H * T * 1.36) / mapAt.k,
        d = span / 2 / Math.tan((15 * Math.PI) / 180);
      mapAt.m = span / innerHeight;
      mapAt.x = clamp(mapAt.x, (-W * T) / 2, (W * T) / 2);
      mapAt.z = clamp(mapAt.z, (-H * T) / 2, (H * T) / 2);
      hand.root.visible = false;
      cam.position.set(mapAt.x, d, mapAt.z);
      cam.rotation.set(-Math.PI / 2, 0, 0);
      cam.updateMatrixWorld();
      const keep = sky.life;
      sky.update(dt, Post.v.set(0, 0, 0), 9.4, g, 0, 200);
      sky.life = keep;
      shadowBox(quality.reach * 2.3);
      sky.sun.shadow.normalBias = 0.3;
      // edge: how far to keep from the edge of the screen, for what must stay in sight when you zoom in
      const pin = (e, x, z, more, edge = -9999) => {
        rp.set(x, ground.at(x, z), z).project(cam); // high ground stands closer to the eye
        const px = clamp(((rp.x + 1) / 2) * innerWidth, edge, innerWidth - edge),
          py = clamp(((1 - rp.y) / 2) * innerHeight, edge, innerHeight - edge);
        e.style.transform = `translate(${px}px,${py}px)` + more;
      };
      pin($('#you'), me.x, me.z, '', 34);
      $('#you').style.setProperty('--turn', -yaw + 'rad');
      pin($('#base'), 0, 5, ' translateX(-50%)');
      drawIlls();
    }
    // If the device struggles, draw a little less. If it then has time to spare for a good while, try a little more, once.
    let easy = 0,
      tried = false;
    function adapt(real) {
      // Starting up and taking portraits is slow for everyone, and says nothing about the device
      if (screen !== 'play' || prefs.quality !== 'auto' || real > 0.5 || glide || !studio.done) return;
      slow = Math.max(0, slow + (real > 0.03 ? 1 : -0.6));
      easy = real < 0.019 ? easy + real : Math.max(0, easy - real * 4);
      const steps = ['low', 'medium', 'high'],
        n = steps.indexOf(level);
      if (slow > 45) {
        if (n > 0) applyQuality(steps[n - 1]);
        else if (scale > 0.6) {
          scale *= 0.85;
          resize();
        } else return;
      } else if (easy > 60 && !tried && (scale < 1 || n < (touch ? 1 : 2))) {
        tried = true;
        if (scale < 1) {
          scale = Math.min(1, scale / 0.85);
          resize();
        } else applyQuality(steps[n + 1]);
      } else return;
      slow = easy = 0;
      prefs.found = { level, scale };
      prefsSave();
    }
    function draw(now) {
      const real = (now - last) / 1000 || 0,
        dt = Math.min(0.05, real),
        upright = innerWidth < innerHeight,
        cover = screen === 'menu' && !begun; // the title page
      last = now;
      clock += dt;
      U.uTime.value = clock;
      if (flight.stage === 'space') {
        flight.cross(dt, cam, upright);
        hand.root.visible = false;
        shadowBox(7);
        gl.shadowMap.needsUpdate = true;
        if (flight.stage === 'space') {
          sound.update(dt, { ...Sound.QUIET, slip: flight.leaving ? flight.power * 0.6 : 0, clock });
          frames++;
          post.last.uniforms.blurK.value = 0;
          post.render(flight.scene, cam, U.uSunDir.value, 1);
          return;
        }
      }
      if (screen === 'travel') {
        if (turnt.t < 1) regreen(dt);
        globe.draw(dt, cam, clock, still);
        frames++;
        post.last.uniforms.blurK.value = 0;
        post.render(flight.scene, cam, U.uSunDir.value, 1);
        return;
      }
      if (flight.stage === 'up') flight.rise(dt, cam, ground, upright);
      const going = screen !== 'menu' && screen !== 'ship' && screen !== 'flight' && !reading() && $dream.hidden,
        g = green();
      if (going) {
        if (speed) world.wait(Math.min(real, 1));
        simulate(dt);
      }
      sky.brew += ((world.rained ? 1 : clamp(world.stats.cloud / RAIN.share) * 0.7) - sky.brew) * Math.min(1, dt * 0.3);
      if (prefs.nights === 'off' && (hour > 18.6 || hour < 6.6)) hour = 6.6;
      const when = (world.week % YEAR) / YEAR;
      U.uBare.value = smooth(0.04, 0.8, world.winter);
      U.uAutumn.value = smooth(0.66, 0.78, when) * (1 - smooth(0.95, 1, when));
      if (screen === 'play' || screen === 'rest') {
        walk(dt);
        if (screen === 'play' && !glide) attract(now);
        if (glide) {
          glide.t += dt / (still ? 0.01 : 4.2);
          const t = smooth(0, 1, glide.t);
          cam.position.lerpVectors(glide.p, cam.position, t);
          cam.position.y += Math.sin(t * 3.14) * 1.2;
          qA.copy(cam.quaternion);
          cam.quaternion.slerpQuaternions(glide.q, qA, t);
          if (glide.t >= 1) glide = null;
        }
        cam.updateMatrixWorld();
        hail();
        if (screen === 'play' && !glide) {
          look();
          work(now, dt);
        } else if (aim) unaim();
      } else if (screen === 'flight') {
        hand.root.visible = false;
        if (flight.stage === 'down' && flight.fall(dt, cam, ground, upright)) return settleIn();
      } else if (cover || screen === 'ship') {
        // Round the ship: on the title page, and when you go aboard, from the side you came
        const a = (cover ? 0.95 : Math.atan2(me.x, me.z)) + (still ? 0 : Math.sin(clock * 0.035) * (cover ? 0.55 : 0.2)),
          up = smooth(0.04, 0.35, g),
          d = (upright && cover ? 13 : 9.4) + up * 5,
          x = Math.sin(a) * d,
          z = Math.cos(a) * d;
        cam.position.set(x, Math.max(ground.at(x, z) + 0.9, home.position.y + 1.5 + up * 5.4 + Math.sin(clock * 0.05) * 0.3), z);
        const aside = upright || !cover ? 0 : 2.4; // room for the words
        cam.lookAt(
          -Math.cos(a) * aside,
          home.position.y + (cover ? (upright ? 0.9 : 2.5) + up * 0.8 : upright ? -1.4 : -0.6),
          Math.sin(a) * aside,
        );
        hand.root.visible = false;
      } else if (screen !== 'map' && screen !== 'vault') {
        hand.root.visible = false;
        cam.position.set(me.x, ground.at(me.x, me.z) + EYE, me.z);
        cam.rotation.set(pitch, yaw, 0);
      }
      // Earth on the move: let it slide, rebuild that part of the ground, and now and then work out the new shelter and shade
      ground.grassMat.uniforms.uFwd.value.set(-Math.sin(yaw), -Math.cos(yaw));
      ground.detailNear(cam.position.x, cam.position.z, screen === 'map' ? -99 : quality.reach * 0.8);
      if (going) {
        const v = world.slide(2);
        slipping += (Math.min(1, v * 3) - slipping) * 0.12;
      }
      settle(now, dt);
      runWater(now, dt);
      if (world.chipped && every('chip', 300, now)) {
        world.chipped = false;
        creepers.settle(ground);
      }
      if (dirty && every('paint', 180, now)) {
        dirty = false;
        ground.paint(layer, seed);
        if (layer === 'fit') legend();
        minimap.paint(world, ground, layer);
        U.uScan.value = layer === 'land' || screen === 'vault' ? 0 : 1;
        const gust = life.gale(world);
        for (let i = 0; i < N; i++) {
          windPx[i * 2] = clamp((world.wind[i] + gust) / 11) * 255;
          windPx[i * 2 + 1] = world.snowed(i) * 2.55;
        }
        windTex.needsUpdate = true;
        if (screen === 'map' && every('mapPlants', 900, now)) plants.all(world, ground, { x: 0, z: 0 }, FROM_ABOVE);
      }
      if (every('carpet', 1700, now)) carpet();
      if (U.uAutumn.value > 0.2 && going && !still && every('leaf', 400, now)) leafFall();
      if (screen === 'play' || screen === 'rest') {
        refresh();
        creepers.step(dt, world, plants, me, quality.moss);
      } else {
        plants.view = null;
        if (screen === 'flight' || screen === 'ship' || cover) creepers.step(dt, world, plants, cam.position, quality.moss);
      }
      frames++;
      hand.muzzle(tipV);
      fx.wind = life.wind;
      fx.step(dt, tipV, world);
      fillHopper();
      const E = cam.position;
      if (screen !== 'vault') ground.sortRocks(dt, E);
      life.update(dt, E, world, still, screen === 'map');
      quilt.step(
        now,
        world,
        ground,
        plants,
        // Digging opens the snow as wide as the hole, anything else just enough to see the spot
        screen === 'play' && aim ? spotV.set(aim.x, aim.z, tool in TERRA ? ring.z : 0.5) : spotV.setScalar(0),
        U.uScan.value > 0.5,
      );
      // Snow fills your tracks in about a minute, a blizzard twice as fast. They never vanish in front of your eyes, however fast time runs
      const fall = world.falling,
        gone = Math.max(0, world.week - snowClock) * (fall > 1 ? 0.025 : fall * 0.01 + 0.0006);
      snowClock = world.week;
      if (world.bio.cold) tracks.step(gl, me.x, me.z, Math.min(gone, dt * 0.05));
      nearSnow.step(me.x, me.z, !!world.bio.cold && (screen === 'play' || screen === 'rest') && U.uScan.value < 0.5);
      const gale = life.gale(world);
      U.uBreeze.value += (world.breeze + gale - U.uBreeze.value) * Math.min(1, dt);
      vents.steam.visible = vents.count > 0 && screen !== 'map'; // from above it would hide the land
      const hiss = vents.step(dt, E, U.uBreeze.value, still, level === 'low');
      if (gale > 0.1 && every('gale', 600, now)) dirty = true;
      if (life.boom) {
        if (screen !== 'menu' && !reading()) sound.thunder(life.boom);
        life.boom = 0;
      }
      home.lamp(U.uLampA.value);
      home.cells.visible = canFly();
      hand.muzzle(tipV);
      U.uLampB.value.set(tipV.x, tipV.y + 0.1, tipV.z, screen === 'play' || screen === 'rest' ? U.uNight.value * 0.55 : 0);
      if (screen === 'vault') {
        drawVault(dt);
      } else if (screen === 'map') {
        drawMap(dt, g);
      } else {
        if (!cover) shadowBox(quality.reach);
        sky.update(dt, E, cover && fresh ? 17.7 : hour, g, life.here, quality.reach * 2, life.mood, life.flash);
        sky.facing = yaw;
        sky.uni.uBow.value = world.bio.cold ? 0 : life.bow * (1 - life.here);
      }
      if (sound.x) {
        const i = spot(),
          v = life.wind;
        sound.update(dt, {
          wind: (screen === 'menu' ? v * 0.5 : v) + (life.mood.dust + life.mood.blizzard) * 4,
          rain: life.wet,
          leaves: clamp(world.shadeTree[i] / 70),
          slip: Math.max(slipping, flight.power * 0.9),
          tool: now - dugAt < 130 ? 1 : 0,
          tone: work.tone || 500,
          pool: world.bio.sea ? 0 : babble(),
          surf: surf(),
          steam: screen === 'menu' ? hiss * 0.5 : hiss,
          life: smooth(0.02, 0.6, g),
          night: U.uNight.value,
          clock,
        });
      }
      if (screen === 'play' || screen === 'vault') guide.update(dt);
      yearbook(now);
      if (every('ui', 180, now)) {
        if (screen === 'play') windfall.lay(world, ground, me);
        status();
        pinCard();
        if ((screen === 'play' || screen === 'map') && every('tend', 3000, now)) tend(now);
        if (every('nudge', 1200, now)) nudges();
        if (screen === 'play') {
          readout();
          minimap.draw(
            me,
            yaw,
            tool === 'find' ? marks.list.map((e) => [e.seed?.x, e.seed?.y]) : tend.world === world ? tend.dots : [],
          );
        }
      } else if (screen === 'play' && (aboard ? 'ship' : aim?.key) !== readout.key) {
        readout.key = aboard ? 'ship' : aim?.key; // a new spot under the crosshair: say so at once
        readout();
      }
      if (frames % quality.shade === 0) gl.shadowMap.needsUpdate = true;
      // Behind a page the picture is blurred, and drawn less often
      const page = reading() || (screen === 'menu' && begun);
      if (!page || frames % 4 === 0) {
        post.last.uniforms.blurK.value = page ? 0.8 : 0;
        post.render(scene, cam, U.uSunDir.value, U.uNight.value);
      }
      // Portraits are taken one at a time, less often while you play
      if (frames > 4 && !studio.done && studio.collect() && !studio.done && frames % (screen === 'play' ? 4 : 2) === 0)
        takePhoto();
      if (!at.shot && !studio.queue.includes(seed)) {
        at.shot = 1;
        $('#tools [data-t=plant] .face').replaceChildren(photo(seed));
      }
      adapt(real);
    }
    // One bad frame must not end the game: the next is asked for first, and a fault is reported once
    let faults = 0,
      drawn = 0;
    function frame(now) {
      requestAnimationFrame(frame);
      // A fast screen draws more than anyone needs, which costs a phone its battery. The margin lets a 90 Hz screen through.
      if ((prefs.fps === '60' || (prefs.fps === 'auto' && touch)) && now - drawn < 1000 / 60 - 6) return;
      drawn = now;
      try {
        draw(now);
      } catch (e) {
        if (!faults++) console.error(e);
        if (faults === 90) {
          save();
          toast('Something is wrong', 'Your planet is saved. Reload the page to carry on', 60000);
        }
      }
    }

    // For tests and the curious
    window.game = {
      fly,
      get ills() {
        return ills;
      },
      tend,
      flight,
      get away() {
        return away;
      },
      marks,
      windfall,
      globe,
      get aboard() {
        return aboard;
      },
      album,
      make,
      guide,
      get world() {
        return world;
      },
      set world(w) {
        world = w;
        present();
        mixing();
        equip();
        replant();
        relief = true;
      },
      me,
      show,
      setTool,
      setSeed,
      setLayer,
      setSpeed,
      ground,
      plants,
      quilt,
      tracks,
      nearSnow,
      creepers,
      vents,
      stones,
      gl,
      sky,
      post,
      life,
      sound,
      hand,
      home,
      items,
      sleep,
      view,
      get notes() {
        return notes;
      },
      get touch() {
        return touch;
      },
      get level() {
        return level;
      },
      get aim() {
        return aim;
      },
      get screen() {
        return screen;
      },
      get photos() {
        return studio.sitters.length - studio.queue.length;
      },
      get hour() {
        return hour;
      },
      set hour(h) {
        hour = h;
      },
      face(y, p) {
        me.yaw = yaw = y;
        me.pitch = pitch = p;
      },
      skip() {
        act.skip();
        glide = null;
      },
      refresh() {
        present();
        replant();
        relief = true;
      },
    };
    setTouch(autoTouch());
    setSpeed(1);
    setSeed(seed, true);
    blend = (notes.blend || []).map(kindOf).filter((k) => k >= 0);
    mixing();
    equip();
    setLayer('land');
    sky.life = green();
    sky.brew = world.rained ? 1 : 0;
    show('menu');
    // Someone here for the first time has nothing to catch up on
    if (fresh && newcomer() && !Store.read(Store.LAST)) act.read();
    else news();
    if (unread) toast("Your saved planet couldn't be opened", 'It is set aside, not deleted. This is a new one', 9000);
    // Every shader is prepared together, on other threads where the browser can, before the first picture
    resize();
    gl.setRenderTarget(post.main);
    // The sun and the lander may be out in space for the opening: bring them down to be counted, then send them back
    const inSpace = flight.on;
    flight.end();
    let ready = gl.compileAsync(scene, cam).catch(() => {});
    if (inSpace) {
      flight.wait();
      ready = Promise.all([ready, gl.compileAsync(flight.scene, cam).catch(() => {})]);
    }
    gl.setRenderTarget(null);
    const go = (t) => {
      if (go.done) return;
      go.done = true;
      last = t;
      frame(t);
      requestAnimationFrame(() => {
        $('#wait').classList.add('off');
        setTimeout(() => $('#wait').remove(), 1700);
      });
    };
    ready.then(() => requestAnimationFrame(go));
    setTimeout(() => go(performance.now()), 6000); // whatever happens, don't wait for ever
  }
  function boot(d) {
    try {
      start(d);
    } catch (e) {
      console.error(e);
      const p = document.querySelector('#wait p'),
        can3D = !!document.createElement('canvas').getContext('webgl2');
      if (p)
        p.textContent = can3D
          ? 'Something went wrong while landing. Your saved planet is untouched. Reload to try again.'
          : "This device can't show 3D graphics. Try another browser, or turn on hardware acceleration.";
    }
  }
  if (window.claude?.hot?.ready) window.claude.hot.ready(boot);
  else boot(window.claude?.hot?.data);
}

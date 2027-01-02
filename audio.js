/* All sound is made here as you play: slow music that opens up as the land heals, weather, footsteps and tools. */
class Sound {
  static QUIET = { wind: 0, rain: 0, leaves: 0, slip: 0, tool: 0, tone: 500, pool: 0, life: 0, night: 0.6 };
  constructor() {
    this.vol = { music: 0.7, world: 0.8 };
    this.next = 0;
    this.bar = 0;
    this.mood = { life: 0, night: 0 };
  }
  start() {
    if (this.x) {
      this.x.resume();
      return;
    }
    try {
      const x = (this.x = new (window.AudioContext || window.webkitAudioContext)()),
        out = x.createDynamicsCompressor();
      out.threshold.value = -16;
      out.ratio.value = 3;
      out.connect(x.destination);
      this.music = x.createGain();
      this.world = x.createGain();
      this.music.gain.value = this.world.gain.value = 0;
      const tone = x.createBiquadFilter();
      tone.type = 'lowpass';
      tone.frequency.value = 5200;
      this.music.connect(tone).connect(out);
      this.world.connect(out);
      // A soft room: noise that dies away over four seconds
      const n = x.sampleRate * 4,
        ir = x.createBuffer(2, n, x.sampleRate);
      for (let c = 0; c < 2; c++) {
        const d = ir.getChannelData(c);
        let l = 0;
        for (let i = 0; i < n; i++) {
          const t = i / n;
          l += (Math.random() * 2 - 1 - l) * (0.55 - t * 0.45);
          d[i] = l * Math.pow(1 - t, 3.2) * Math.min(1, i / 900);
        }
      }
      this.room = x.createConvolver();
      this.room.buffer = ir;
      const wet = x.createGain();
      wet.gain.value = 0.9;
      this.room.connect(wet).connect(tone);
      this.roomW = x.createGain();
      this.roomW.gain.value = 0.35;
      const rw = x.createConvolver();
      rw.buffer = ir;
      this.roomW.connect(rw).connect(this.world);
      const b = (this.noise = x.createBuffer(1, x.sampleRate * 4, x.sampleRate)),
        d = b.getChannelData(0);
      let p = 0;
      for (let i = 0; i < d.length; i++) {
        const w = Math.random() * 2 - 1;
        p = p * 0.86 + w * 0.14;
        d[i] = w * 0.5 + p * 1.6;
      }
      const voice = (type, f, q) => {
        const s = x.createBufferSource(),
          a = x.createBiquadFilter(),
          g = x.createGain();
        s.buffer = b;
        s.loop = true;
        a.type = type;
        a.frequency.value = f;
        a.Q.value = q;
        g.gain.value = 0;
        s.connect(a).connect(g).connect(this.world);
        s.start(0, Math.random() * 3);
        return { a, g };
      };
      this.wind = voice('bandpass', 320, 0.7);
      this.whistle = voice('bandpass', 900, 5);
      this.leaf = voice('bandpass', 3100, 0.5);
      this.rain = voice('highpass', 1900, 0.2);
      this.patter = voice('bandpass', 650, 0.6);
      this.earth = voice('lowpass', 420, 0.6);
      this.tool = voice('bandpass', 700, 1.2);
      this.water = voice('bandpass', 900, 1.6);
      this.surf = voice('lowpass', 520, 0.4); // the sea along the shore
      this.steam = voice('highpass', 2300, 0.4);
      this.next = x.currentTime + 1.2;
      this.volume();
    } catch (e) {
      this.x = null;
    }
  }
  volume() {
    if (!this.x) return;
    const t = this.x.currentTime;
    this.music.gain.setTargetAtTime(this.vol.music * 0.8, t, 0.4);
    this.world.gain.setTargetAtTime(this.vol.world, t, 0.2);
  }
  hush(on) {
    if (this.x) on ? this.x.suspend() : this.x.resume();
  }
  env(g, t, a, peak, d) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  }
  // A plucked key: warm body with a bell on top
  pluck(m, t, vol = 0.1, len = 2.6, bus = this.music, room = this.room) {
    const x = this.x;
    if (!x) return;
    const f = 440 * 2 ** ((m - 69) / 12),
      g = x.createGain(),
      o = x.createOscillator(),
      q = x.createOscillator(),
      qg = x.createGain(),
      pan = x.createStereoPanner();
    o.frequency.value = f;
    q.frequency.value = f * 3.003;
    qg.gain.setValueAtTime(f * 1.1, t);
    qg.gain.exponentialRampToValueAtTime(1, t + 0.28);
    q.connect(qg).connect(o.frequency);
    this.env(g, t, 0.006, vol, len);
    pan.pan.value = Math.random() * 1.1 - 0.55;
    o.connect(g).connect(pan);
    pan.connect(bus);
    pan.connect(room);
    o.start(t);
    q.start(t);
    o.stop(t + len + 0.1);
    q.stop(t + len + 0.1);
  }
  pad(m, t, len, vol) {
    const x = this.x,
      f = 440 * 2 ** ((m - 69) / 12),
      g = x.createGain(),
      lp = x.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(260, t);
    lp.frequency.linearRampToValueAtTime(520 + this.mood.life * 900, t + len * 0.5);
    lp.frequency.linearRampToValueAtTime(260, t + len);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + len * 0.35);
    g.gain.linearRampToValueAtTime(0.0001, t + len);
    for (const d of [-5, 4]) {
      const o = x.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = f;
      o.detune.value = d + Math.random() * 2;
      o.connect(lp);
      o.start(t);
      o.stop(t + len + 0.1);
    }
    lp.connect(g);
    g.connect(this.music);
    g.connect(this.room);
  }
  // Eight-second bars. Chords drift through one warm key; notes are few at first and flow as life returns.
  compose() {
    const x = this.x;
    if (!x || this.vol.music < 0.01 || x.state !== 'running') {
      if (x) this.next = Math.max(this.next, x.currentTime + 0.3);
      return;
    }
    if (x.currentTime < this.next - 1) return;
    const { life, night } = this.mood,
      t0 = this.next,
      L = 8.4,
      CH = [
        [38, 57, 61, 64],
        [43, 59, 62, 66],
        [35, 57, 62, 66],
        [40, 55, 59, 66],
        [38, 54, 57, 64],
        [31, 59, 62, 69],
        [33, 57, 61, 64],
        [35, 54, 59, 62],
      ],
      c = CH[(this.bar * 3 + (this.bar >> 2)) % CH.length],
      scale = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83],
      rest = this.bar % 8 > 5 && Math.random() < 0.6;
    this.pad(c[0], t0, L * 1.35, 0.05);
    c.slice(1).forEach((m, i) => {
      if (i < 1 + life * 3) this.pad(m, t0 + i * 0.3, L * 1.3, 0.016 + life * 0.008);
    });
    if (!rest) {
      const n = Math.round(2 + life * 7 * (1 - night * 0.45) + Math.random() * 2);
      let k = (2 + Math.random() * 5) | 0;
      for (let i = 0; i < n; i++) {
        const beat = (Math.floor(Math.random() * 16) / 16) * L;
        k = clamp(k + Math.round(Math.random() * 4 - 2), 0, 9);
        this.pluck(
          scale[k] - (night > 0.5 ? 12 : 0),
          t0 + beat + Math.random() * 0.03,
          0.035 + Math.random() * 0.04,
          2.2 + Math.random() * 2,
        );
        if (Math.random() < 0.3 * life) this.pluck(scale[Math.min(9, k + 2)], t0 + beat + L / 16, 0.028, 2);
      }
      if (life > 0.3 && Math.random() < 0.6) c.slice(1).forEach((m, i) => this.pluck(m, t0 + i * 0.13, 0.03, 3.4));
    }
    this.next += L;
    this.bar++;
  }
  hit(f, q, len, vol, type = 'bandpass', pan = 0) {
    const x = this.x;
    if (!x || x.state !== 'running') return;
    const t = x.currentTime,
      s = x.createBufferSource(),
      a = x.createBiquadFilter(),
      g = x.createGain(),
      p = x.createStereoPanner();
    s.buffer = this.noise;
    a.type = type;
    a.frequency.value = f;
    a.Q.value = q;
    p.pan.value = pan;
    this.env(g, t, 0.006, vol, len);
    s.connect(a).connect(g).connect(p).connect(this.world);
    s.start(t, Math.random() * 3, len + 0.1);
  }
  // The printer at work: a soft patter of layers, then a small tune when it is done
  print(long, end = 'found') {
    for (let t = 0; t < long; t += 0.13) setTimeout(() => this.hit(700 + ((t * 8) % 5) * 130, 5, 0.05, 0.09), t * 1000);
    if (end) setTimeout(() => this.note(end), long * 1000);
  }
  /* The pop of a seed coming free: a round note that leaps up as it bursts, a tiny click of the husk, and a soft bell after it.
     Click after click they climb six steps of a scale and start again, or sooner if you pause. */
  pops(n) {
    if (!this.x || this.x.state !== 'running') return;
    const now = this.x.currentTime;
    this.rung = !this.popped || now - this.popped > 1.6 ? 0 : (this.rung + 1) % 6;
    for (let i = 0; i < Math.min(n, 6); i++)
      this.pop(now + i * 0.075 + (i ? Math.random() * 0.02 : 0), Math.min(this.rung + i, 7), i ? 0.7 : 1);
    this.popped = now;
  }
  pop(t, rung, vol) {
    const x = this.x,
      m = 62 + 12 * ((rung / 5) | 0) + [0, 2, 4, 7, 9][rung % 5],
      f = 440 * 2 ** ((m - 69) / 12) * (0.99 + Math.random() * 0.02),
      o = x.createOscillator(),
      g = x.createGain(),
      p = x.createStereoPanner();
    o.frequency.setValueAtTime(f * 0.55, t);
    o.frequency.exponentialRampToValueAtTime(f * 1.9, t + 0.055);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.34 * vol, t + 0.006);
    g.gain.setTargetAtTime(0, t + 0.03, 0.022);
    p.pan.value = rnd(0.25);
    o.connect(g).connect(p);
    p.connect(this.world);
    p.connect(this.roomW);
    o.start(t);
    o.stop(t + 0.25);
    const s = x.createBufferSource(),
      a = x.createBiquadFilter(),
      h = x.createGain();
    s.buffer = this.noise;
    a.type = 'bandpass';
    a.frequency.value = 3200;
    a.Q.value = 0.9;
    this.env(h, t, 0.001, 0.13 * vol, 0.025);
    s.connect(a).connect(h).connect(this.world);
    s.start(t, Math.random() * 3, 0.06);
    this.pluck(m + 12, t + 0.045, 0.03 * vol, 0.9, this.world, this.roomW);
  }
  // Thunder rolls in low and long, softer from far away
  thunder(far) {
    const k = clamp(1.3 - far / 220, 0.25, 1);
    this.hit(110, 0.5, 3.4, 0.5 * k, 'lowpass', rnd(0.6));
    setTimeout(() => this.hit(170, 0.6, 2.2, 0.26 * k, 'lowpass', rnd(0.6)), 350 + far * 2);
    setTimeout(() => this.hit(80, 0.5, 3, 0.3 * k, 'lowpass'), 1100 + far * 3);
  }
  step(kind, run, left) {
    const k = {
        sand: [900, 0.5, 0.14, 0.1],
        stone: [2100, 1.6, 0.06, 0.09],
        soil: [420, 0.7, 0.13, 0.15],
        snow: [1500, 2.2, 0.17, 0.11],
        grass: [2700, 0.5, 0.15, 0.07],
        water: [1100, 1.4, 0.24, 0.16],
      }[kind],
      p = left ? -0.2 : 0.2;
    this.hit(k[0] * (0.85 + Math.random() * 0.3), k[1], k[2], k[3] * (run ? 1.3 : 1), 'bandpass', p);
    this.hit(150, 0.8, 0.09, 0.11, 'lowpass', p);
  }
  note(name, x = 0) {
    if (!this.x || this.x.state !== 'running') return;
    const t = this.x.currentTime,
      P = (m, d, v = 0.09, l = 1.6) => this.pluck(m, t + d, v, l, this.world, this.roomW),
      S = [62, 64, 66, 69, 71, 74];
    if (name === 'plant') {
      const m = S[(this.pi = ((this.pi || 0) + 1 + ((Math.random() * 2) | 0)) % 6)];
      P(m, 0, 0.07);
      P(m + 12, 0.07, 0.035);
      this.hit(500, 0.7, 0.1, 0.08);
    } else if (name === 'no') {
      P(50, 0, 0.07, 0.5);
    } else if (name === 'pick') P(74 + x, 0, 0.035, 0.7);
    else if (name === 'open') {
      P(62, 0, 0.05);
      P(69, 0.07, 0.05);
    } else if (name === 'close') {
      P(69, 0, 0.04, 0.9);
      P(62, 0.07, 0.04, 0.9);
    } else if (name === 'stone') {
      this.hit(260, 1.5, 0.16, 0.35);
      this.hit(1500, 2, 0.05, 0.12);
    } else if (name === 'splat') {
      this.hit(230, 1.1, 0.22, 0.2);
      this.hit(760, 0.8, 0.12, 0.1);
    } else if (name === 'hiss') {
      this.hit(4200, 0.5, 0.09, 0.8);
      this.hit(180, 1.2, 0.12, 0.2);
    } else if (name === 'clear') {
      this.hit(1900, 0.6, 0.22, 0.12);
      this.hit(300, 0.7, 0.14, 0.12);
    } else if (name === 'found') [66, 69, 74, 78].forEach((m, i) => P(m, i * 0.13, 0.07, 2.8));
    else if (name === 'memory') [57, 64, 69, 73, 76].forEach((m, i) => P(m, 0.2 + i * 0.55, 0.05, 5));
    else if (name === 'odd') {
      [69, 76, 73, 81, 80].forEach((m, i) => P(m, i * 0.11, 0.06, 0.7));
      this.hit(420, 6, 0.08, 0.12);
    } else if (name === 'goal') [62, 66, 69, 74, 78, 81].forEach((m, i) => P(m, i * 0.16, 0.085, 3.6));
  }
  // s: wind, rain, leaves, slip (earth sliding), tool (0-1), pool, steam, life, night, clock
  update(dt, s) {
    const x = this.x;
    if (!x || x.state !== 'running') return;
    this.mood.life = s.life;
    this.mood.night = s.night;
    this.compose();
    const t = x.currentTime,
      set = (v, g, f) => {
        v.g.gain.setTargetAtTime(g, t, 0.25);
        if (f) v.a.frequency.setTargetAtTime(f, t, 0.4);
      },
      c = s.clock,
      sw = 0.75 + 0.25 * Math.sin(c * 0.5) * Math.sin(c * 0.19 + 1),
      v = clamp(s.wind / 11);
    set(this.wind, v ** 1.5 * 0.3 * sw, 190 + v * 330 + Math.sin(c * 0.37) * 50);
    set(this.whistle, v ** 3 * 0.05 * sw, 620 + v * 500 + Math.sin(c * 0.6) * 120);
    set(this.leaf, s.leaves * (0.02 + v * 0.16) * sw);
    set(this.rain, s.rain * 0.075);
    set(this.patter, s.rain * 0.07);
    set(this.earth, Math.min(0.35, s.slip * 0.35));
    set(this.tool, s.tool * 0.1, s.tone);
    set(this.steam, (s.steam || 0) * 0.085 * (0.85 + 0.15 * Math.sin(c * 3.1)));
    const swash = (0.5 + 0.5 * Math.sin(c * 0.62 + Math.sin(c * 0.17) * 1.4)) ** 2; // a slow wave every ten seconds or so
    set(this.surf, (s.surf || 0) * 0.075 * (0.25 + swash), 360 + swash * 520);
    set(this.water, s.pool * 0.02 * (0.7 + 0.3 * Math.sin(c * 1.7)), 800 + Math.sin(c * 2.3) * 220);
  }
}

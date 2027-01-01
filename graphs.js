/* The graphs: one large chart, and small ones to choose what it shows. Reads world.records and draws SVG. */
const Graphs = (() => {
  // One colour per group of plants, checked for colour-blind readers on this background, in this order.
  // The land's own readings are plain ink, so a colour always means a group of plants.
  const TINT = ['#c98500', '#199e70', '#3987e5', '#d55181'],
    INK = '#c9c3b2',
    SURFACE = '#0c1f22',
    NS = 'http://www.w3.org/2000/svg';
  const svg = (tag, at, to, text) => {
    const e = document.createElementNS(NS, tag);
    for (const k in at) e.setAttribute(k, at[k]);
    if (text !== undefined) e.textContent = text;
    to?.append(e);
    return e;
  };
  const plain = (v) =>
      v >= 1e6 ? (v / 1e6).toFixed(1) + 'M' : v >= 100 || Number.isInteger(v) ? Math.round(v).toLocaleString('en') : v.toFixed(1),
    weight = (v) => (v >= 1000 ? plain(+(v / 1000).toPrecision(3)) + ' t' : plain(v < 100 ? +v.toFixed(1) : v) + ' kg');
  const step = (span, n) => {
    const raw = span / n,
      p = 10 ** Math.floor(Math.log10(raw)),
      q = raw / p;
    return (q <= 1 ? 1 : q <= 2 ? 2 : q <= 5 ? 5 : 10) * p;
  };

  return class {
    // of: { world, photo(k) }
    constructor(of) {
      this.of = of;
      this.span = 'all';
      this.by = 'count';
      this.pick = 'all';
      this.table = false;
      this.charts = [];
      this.root = document.querySelector('#plots');
      this.root.addEventListener('click', (e) => {
        const b = e.target.closest('button');
        if (!b || b.dataset.do) return;
        if (b.dataset.span) this.span = b.dataset.span;
        else if (b.dataset.by) {
          this.by = b.dataset.by;
          if (typeof this.pick === 'string') this.pick = 'all'; // from a reading of the land back to plants
        } else if (b.dataset.view) this.table = !this.table;
        else if (b.dataset.pick) this.pick = isNaN(b.dataset.pick) ? b.dataset.pick : +b.dataset.pick;
        else return;
        const { span, by, view, pick } = b.dataset;
        this.draw();
        if (pick) document.querySelector('#graphs').scrollTo({ top: 0, behavior: 'smooth' });
        // The buttons were made afresh, so give focus back to the same one
        const q = span ? `[data-span="${span}"]` : by ? `[data-by="${by}"]` : view ? '[data-view]' : '#big';
        this.root.querySelector(q)?.focus({ preventScroll: true });
      });
    }

    // The part of the records in view: which readings, and their weeks
    slice() {
      const R = this.of.world.records,
        end = R.weeks[R.weeks.length - 1] ?? 0,
        from = this.span === 'all' ? -1 : end - this.span * MONTH,
        at = [];
      R.weeks.forEach((w, i) => w >= from && at.push(i));
      return { R, at, weeks: at.map((i) => R.weeks[i]) };
    }
    // What a choice shows: { name, unit, parts: [{ name, tint, v }], fmt }
    about(pick) {
      const { R, at } = this.view,
        cut = (a) => at.map((i) => a[i]),
        heavy = this.by === 'mass',
        fmt = heavy ? weight : plain,
        from = R[this.by];
      if (pick === 'all')
        return {
          name: heavy ? 'Biomass of all plants' : 'All plants growing',
          fmt,
          stack: true,
          parts: this.of.world.bio.stages.map((name, t) => ({
            name,
            tint: TINT[t],
            v: at.map((i) => SPECIES.reduce((a, s, k) => a + (s.stage === t ? from[k][i] : 0), 0)),
          })),
        };
      if (typeof pick === 'number') {
        const s = SPECIES[pick];
        return {
          name: s.name + (heavy ? ', biomass' : ''),
          fmt,
          parts: [{ name: s.name, tint: TINT[s.stage], v: cut(from[pick]) }],
        };
      }
      const r = READINGS.find((q) => q.id === pick);
      return {
        name: r.name,
        fmt: (v) => plain(v) + r.unit,
        floor: r.floor,
        parts: [{ name: r.name, tint: INK, v: cut(R.reading(pick)) }],
      };
    }

    draw() {
      if (typeof this.pick === 'number' && !this.of.world.kinds.includes(this.pick)) this.pick = 'all'; // a plant from another place
      const root = this.root,
        view = (this.view = this.slice()),
        group = (label, key, now, list) => {
          const g = el('div', 'group');
          g.setAttribute('role', 'group');
          g.setAttribute('aria-label', label);
          for (const [v, text] of list) {
            const b = el('button', '', text);
            b.dataset[key] = v;
            b.setAttribute('aria-pressed', String(now) === String(v));
            g.append(b);
          }
          return g;
        };
      this.charts = [];
      root.replaceChildren();
      if (view.R.weeks.length < 3) {
        root.append(el('p', 'none', 'Nothing to draw yet. Come back in a day or two.'));
        return;
      }
      const row = el('div', 'filters');
      row.append(
        group('Time', 'span', this.span, [
          [3, '3 months'],
          [12, 'A year'],
          ['all', 'All'],
        ]),
        group('Measure plants by', 'by', typeof this.pick === 'string' && this.pick !== 'all' ? '' : this.by, [
          ['count', 'Plant numbers'],
          ['mass', 'Biomass'],
        ]),
      );
      const t = el('div', 'group'),
        tb = el('button', '', 'Table');
      tb.dataset.view = 1;
      tb.setAttribute('aria-pressed', this.table);
      t.append(tb);
      row.append(t);
      root.append(row);

      // The large one
      const S = this.about(this.pick),
        fig = el('figure'),
        cap = el('figcaption');
      cap.append(el('h2', '', S.name));
      const big = el('p', 'now');
      cap.append(big);
      if (this.pick !== 'all') {
        const back = el('button', 'back', 'Show all plants');
        back.dataset.pick = 'all';
        cap.append(back);
      }
      fig.append(cap);
      root.append(fig);
      if (this.table) {
        big.remove();
        fig.append(this.rows(S));
      } else {
        const key = el('div', 'key');
        if (S.stack)
          for (const p of S.parts) {
            const i = el('span', '', p.name),
              b = el('i');
            b.style.background = p.tint;
            i.prepend(b);
            key.append(i);
          }
        fig.append(key);
        this.chart(fig, S, { tall: innerHeight < 520 ? 170 : 270, big });
      }

      // Every kind that has ever grown
      const { kinds: here } = this.of.world,
        lived = here.filter((k) => view.R.count[k].some(Boolean)),
        never = here.length - lived.length;
      root.append(el('h3', '', this.by === 'mass' ? 'Biomass of each plant' : 'Number of each plant'));
      const kinds = el('div', 'minis');
      for (const k of lived) kinds.append(this.mini(k, SPECIES[k].name));
      root.append(kinds);
      if (never)
        root.append(
          el(
            'p',
            'fine',
            lived.length
              ? `${never} more ${never > 1 ? 'kinds have' : 'kind has'} not grown here yet.`
              : 'Nothing has grown here yet.',
          ),
        );
      root.append(el('h3', '', 'The land'));
      const land = el('div', 'minis');
      for (const r of READINGS) land.append(this.mini(r.id, r.name));
      root.append(land);
      root.append(
        el(
          'p',
          'fine',
          'Each small graph has its own scale. Biomass is an estimate of dry weight, from the size of every plant. Choose a graph to see it large.',
        ),
      );
      this.fit();
    }

    mini(pick, name) {
      const b = el('button', 'mini'),
        S = this.about(pick),
        v = el('b');
      b.dataset.pick = pick;
      b.setAttribute('aria-pressed', this.pick === pick);
      if (typeof pick === 'number') b.append(this.of.photo(pick));
      b.append(el('span', '', name), v);
      this.chart(b, S, { tall: 46, big: v, small: true });
      return b;
    }

    // A chart remembers how to draw itself, as its width is known only once it is on the page
    chart(to, S, o) {
      const box = el('div', 'plot');
      box.style.height = o.tall + 'px';
      to.append(box);
      this.charts.push({ box, S, o });
      if (o.small) return;
      box.id = 'big';
      box.tabIndex = 0;
      box.setAttribute('role', 'img');
      const at = (e) => {
        const c = this.charts[0],
          x = e.clientX - box.getBoundingClientRect().left;
        let best = 0;
        this.view.weeks.forEach((w, i) => Math.abs(c.x(w) - x) < Math.abs(c.x(this.view.weeks[best]) - x) && (best = i));
        this.point(best);
      };
      box.addEventListener('pointermove', at);
      box.addEventListener('pointerdown', at);
      box.addEventListener('pointerleave', () => this.point(-1));
      box.addEventListener('blur', () => this.point(-1));
      box.addEventListener('keydown', (e) => {
        const n = this.view.weeks.length,
          d = { ArrowLeft: -1, ArrowRight: 1, Home: -n, End: n }[e.key];
        if (!d) return;
        e.preventDefault();
        this.point(clamp((this.on < 0 ? n - 1 : this.on) + d, 0, n - 1));
      });
    }
    fit() {
      for (const c of this.charts) this.plot(c);
      this.point(-1);
    }
    plot(c) {
      const { box, S, o } = c,
        w = box.clientWidth,
        h = o.tall,
        weeks = this.view.weeks,
        total = weeks.map((_, i) => S.parts.reduce((a, p) => a + p.v[i], 0)),
        pad = o.small ? [4, 5, 3, 1] : [14, 14, 24, 52]; // top, right, bottom, left
      box.replaceChildren();
      if (w < 10) return;
      let lo = S.floor === false ? Math.min(...total) : 0,
        hi = Math.max(...total);
      if (hi - lo < 1) hi = lo + 1;
      const st = step(hi - lo, o.small ? 2 : 4);
      if (S.floor === false) lo = Math.floor(lo / st) * st;
      hi = o.small ? hi : Math.ceil(hi / st - 1e-6) * st;
      const w0 = weeks[0],
        w1 = Math.max(weeks[weeks.length - 1], w0 + 1),
        x = (c.x = (v) => pad[3] + ((v - w0) / (w1 - w0)) * (w - pad[1] - pad[3])),
        y = (c.y = (v) => h - pad[2] - ((v - lo) / (hi - lo)) * (h - pad[0] - pad[2])),
        s = svg('svg', { width: w, height: h, 'aria-hidden': true }, box);
      c.total = total;
      if (!o.small) {
        for (let v = lo; v <= hi + st / 1e6; v += st) {
          svg('line', { x1: pad[3], x2: w - pad[1], y1: y(v), y2: y(v), class: 'grid' }, s);
          svg('text', { x: pad[3] - 8, y: y(v) + 4, 'text-anchor': 'end' }, s, S.fmt(+v.toPrecision(6)));
        }
        // Years along the bottom, or months when there are too few of them
        const long = w1 - w0 > 1.8 * YEAR,
          unit = long ? YEAR : MONTH,
          gap = Math.max(1, step((w1 - w0) / unit, Math.min(8, w / 80))),
          name = (q) => (long ? `Year ${q + 1}` : q % 12 ? monthOf(q * MONTH).slice(0, 3) : `Year ${q / 12 + 1}`);
        let any = 0;
        for (let q = Math.ceil(w0 / unit / gap) * gap; q * unit <= w1; q += gap) {
          const X = x(q * unit);
          if (X > w - 34) break;
          any++;
          svg('text', { x: X, y: h - 6, 'text-anchor': X < pad[3] + 20 ? 'start' : 'middle' }, s, name(q));
        }
        if (!any) svg('text', { x: pad[3], y: h - 6 }, s, dated(w0));
      }
      const line = (v) => 'M' + weeks.map((k, i) => `${x(k).toFixed(1)} ${y(v[i]).toFixed(1)}`).join('L');
      if (S.stack) {
        let under = weeks.map(() => 0);
        for (const p of S.parts) {
          const over = under.map((a, i) => a + p.v[i]),
            back = weeks.map((k, i) => `${x(k).toFixed(1)} ${y(under[i]).toFixed(1)}`).reverse();
          if (p.v.some(Boolean))
            svg('path', { d: line(over) + 'L' + back.join('L') + 'Z', fill: p.tint, stroke: SURFACE, 'stroke-width': 1.5 }, s);
          under = over;
        }
      } else {
        const p = S.parts[0];
        if (S.floor !== false)
          svg('path', { d: `${line(p.v)}L${x(w1)} ${h - pad[2]}L${x(w0)} ${h - pad[2]}Z`, fill: p.tint, opacity: 0.14 }, s);
        svg(
          'path',
          { d: line(p.v), fill: 'none', stroke: p.tint, 'stroke-width': o.small ? 1.6 : 2, 'stroke-linejoin': 'round' },
          s,
        );
      }
      if (o.small) c.dot = svg('circle', { r: 3.5, fill: S.parts[0].tint, stroke: SURFACE, 'stroke-width': 1.5 }, s);
      else {
        // Milestones sit on the baseline
        c.events = this.view.R.events.filter(([k]) => k >= w0 && k <= w1);
        for (const [k] of c.events) svg('circle', { cx: x(k), cy: h - pad[2], r: 4, class: 'mark' }, s);
        c.hair = svg('line', { y1: pad[0], y2: h - pad[2], class: 'hair' }, s);
        box.append((c.tip = el('div', 'tip')));
        box.setAttribute(
          'aria-label',
          `${S.name}. Now ${S.fmt(total[total.length - 1])}, highest ${S.fmt(Math.max(...total))}. Arrow keys read values.`,
        );
      }
    }
    // Reads every graph at one moment. -1: today
    point(j) {
      this.on = j;
      const n = this.view.weeks.length,
        i = j < 0 ? n - 1 : j,
        week = this.view.weeks[i],
        when = dated(week);
      for (const c of this.charts) {
        const { S, o } = c;
        if (!c.total) continue;
        o.big.textContent = S.fmt(c.total[i]);
        if (o.small) {
          c.dot.setAttribute('cx', c.x(week));
          c.dot.setAttribute('cy', c.y(c.total[i]));
          continue;
        }
        // Against a month earlier
        let p = i;
        while (p > 0 && week - this.view.weeks[p] < MONTH) p--;
        const d = c.total[i] - c.total[p];
        const past = week - this.view.weeks[p] >= MONTH,
          by = S.fmt(Math.abs(d));
        o.big.append(
          el(
            'small',
            '',
            ` ${when}` + (!past ? '' : /[1-9]/.test(by) ? `. ${d < 0 ? 'Down' : 'Up'} ${by} in a month` : '. Steady for a month'),
          ),
        );
        c.hair.style.display = c.tip.style.display = j < 0 ? 'none' : '';
        if (j < 0) continue;
        const X = c.x(week);
        c.hair.setAttribute('x1', X);
        c.hair.setAttribute('x2', X);
        c.tip.replaceChildren(el('span', 'when', when));
        for (const q of [...S.parts].reverse()) {
          const r = el('div'),
            k = el('i');
          k.style.background = q.tint;
          r.append(k, el('b', '', S.fmt(q.v[i])));
          if (S.stack) r.append(el('span', '', q.name));
          c.tip.append(r);
        }
        for (const [k, text] of c.events) if (Math.abs(c.x(k) - X) < 6) c.tip.append(el('em', '', text));
        const W1 = c.tip.offsetWidth;
        c.tip.style.left = clamp(X > c.box.clientWidth / 2 ? X - W1 - 12 : X + 12, 0, c.box.clientWidth - W1) + 'px';
      }
    }
    // The same numbers in rows, one for each month
    rows(S) {
      const box = el('div', 'rows'),
        t = el('table'),
        head = el('tr'),
        { weeks } = this.view,
        list = [];
      const cols = S.stack
        ? [...S.parts, { name: 'All', v: weeks.map((_, i) => S.parts.reduce((a, p) => a + p.v[i], 0)) }]
        : S.parts;
      weeks.forEach((w, i) => (i === weeks.length - 1 || ((weeks[i + 1] / MONTH) | 0) > ((w / MONTH) | 0)) && list.push(i));
      head.append(el('th', '', 'End of'), ...cols.map((p) => el('th', '', p.name)));
      t.append(head);
      for (const i of list.reverse()) {
        const r = el('tr');
        r.append(
          el('th', '', `${monthOf(weeks[i])}, year ${year(weeks[i])}${i === weeks.length - 1 ? ', so far' : ''}`),
          ...cols.map((p) => el('td', '', S.fmt(p.v[i]))),
        );
        t.append(r);
      }
      box.append(t);
      return box;
    }
  };
})();

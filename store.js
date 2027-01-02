/* Saving to this browser. A planet is hours of someone's time, so nothing here may lose one quietly:
   a save that can't be read is set aside instead of written over, starting a new planet keeps the last one,
   and the game is told when saving stops working. */
const Store = {
  LAST: KEY + '-last', // the planet before this one
  BROKEN: KEY + '-unread', // a save this version could not open
  ALBUM: KEY + '-album', // its pictures, one a month
  ALBUM_LAST: KEY + '-last-album',
  AWAY: KEY + '-away', // the other places on this planet, waiting: { crater: { w, me, hour } }
  AWAY_LAST: KEY + '-last-away',
  AWAY_ALBUM: KEY + '-away-album',
  AWAY_ALBUM_LAST: KEY + '-last-away-album',
  PACKED: ['-last', '-away', '-last-away'].map((k) => KEY + k),
  // Packs what an earlier version stored at full size
  tidy() {
    for (const key of Store.PACKED) {
      const s = localStorage.getItem(key);
      if (s && !s.startsWith(Pack.MARK)) Store.write(key, Store.read(key));
    }
  },
  // Everything that belongs to a planet changes places with everything that belongs to the last one
  swap() {
    const pairs = [
      [KEY, Store.LAST],
      [Store.AWAY, Store.AWAY_LAST],
      [Store.ALBUM, Store.ALBUM_LAST],
      [Store.AWAY_ALBUM, Store.AWAY_ALBUM_LAST],
    ].map((ks) => [ks, Store.read(ks[0]), Store.read(ks[1])]);
    for (const [ks] of pairs) ks.forEach(Store.drop);
    for (const [[a, b], x, y] of pairs) {
      if (x) Store.write(b, x);
      if (y) Store.write(a, y);
    }
  },
  read(key) {
    try {
      const s = localStorage.getItem(key);
      return JSON.parse(s?.startsWith(Pack.MARK) ? Pack.unpack(s) : s);
    } catch {
      return null;
    }
  },
  write(key, value) {
    try {
      const s = JSON.stringify(value);
      // Places you are not in are packed small. The one you are in is saved too often for that, and pictures don't get any smaller
      localStorage.setItem(key, Store.PACKED.includes(key) ? Pack.pack(s) : s);
      return true;
    } catch {
      return false;
    }
  },
  drop(key) {
    try {
      localStorage.removeItem(key);
    } catch {
      /* no storage at all */
    }
  },
  // The planet in a save, or null
  open(data) {
    if (!data?.w) return null;
    try {
      const w = World.load(data.w);
      // Riverlands from before the river decided what grows where begin again
      return w?.bio.mud && !data.w.rv ? World.anew(w) : w;
    } catch (e) {
      console.error('This save could not be opened', e);
      return null;
    }
  },
  setAside() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) localStorage.setItem(Store.BROKEN, raw);
    } catch {
      /* no room, or no storage at all */
    }
  },
};

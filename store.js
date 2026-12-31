/* Saving to this browser. A planet is hours of someone's time, so nothing here may lose one quietly:
   a save that can't be read is set aside instead of written over, starting a new planet keeps the last one,
   and the game is told when saving stops working. */
const Store = {
  LAST: KEY + '-last', // the planet before this one
  BROKEN: KEY + '-unread', // a save this version could not open
  ALBUM: KEY + '-album', // its pictures, one a year
  ALBUM_LAST: KEY + '-last-album',
  read(key) {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch {
      return null;
    }
  },
  write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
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
      return World.load(data.w);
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

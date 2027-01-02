/* Makes a planet's save about a fifth of the size, so that four places, their pictures and the last planet all fit in a browser.
   Runs of letters that came before are written as one character each (LZW). Only plain letters go in: `JSON` strings with the rest escaped. */
const Pack = {
  MARK: '~1',
  FROM: 256, // keeps clear of characters that storage might treat differently
  MOST: 55000,
  pack(text) {
    const s = text.replace(/[^\x00-\x7f]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')),
      { FROM, MOST } = Pack,
      out = [];
    let book = new Map(),
      next = 128,
      run = s.charCodeAt(0);
    for (let n = 1; n < s.length; n++) {
      const c = s.charCodeAt(n),
        key = run * 128 + c,
        known = book.get(key);
      if (known !== undefined) {
        run = known;
        continue;
      }
      out.push(run + FROM);
      if (next < MOST) book.set(key, next++);
      else ((book = new Map()), (next = 128));
      run = c;
    }
    out.push(run + FROM);
    let all = Pack.MARK;
    for (let n = 0; n < out.length; n += 8192) all += String.fromCharCode(...out.slice(n, n + 8192));
    return all;
  },
  unpack(all) {
    const { FROM, MOST } = Pack,
      out = [];
    let book = [],
      last = '';
    for (let n = Pack.MARK.length; n < all.length; n++) {
      const code = all.charCodeAt(n) - FROM,
        run = code < 128 ? String.fromCharCode(code) : (book[code - 128] ?? last + last[0]);
      out.push(run);
      if (last) {
        if (book.length + 128 < MOST) book.push(last + run[0]);
        else book = [];
      }
      last = run;
    }
    return out.join('');
  },
};
if (typeof module !== 'undefined') module.exports = { Pack };

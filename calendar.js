/* The calendar. The land changes in steps, and a step is about two hours: a planet tended for an hour is a few years old.
   The code calls a step a week, which is what it once was. Only this file says how steps turn into days, months and years. */
const MONTH = 400,
  ONE_DAY = MONTH / 30,
  YEAR = 12 * MONTH;
const MONTHS = 'January February March April May June July August September October November December'.split(' ');
const monthOf = (step) => MONTHS[((step % YEAR) / MONTH) | 0];
const year = (step) => ((step / YEAR) | 0) + 1; // counting from 1
const dated = (step) => `${(((step % MONTH) / ONE_DAY) | 0) + 1} ${monthOf(step)}, year ${year(step)}`;
// How long some steps last, in words
const lasting = (steps) => {
  const days = steps / ONE_DAY,
    [n, unit] = days < 21 ? [days, 'day'] : days < 60 ? [days / 7, 'week'] : [days / 30, 'month'],
    k = Math.max(1, Math.round(n));
  return `${k} ${unit}${k > 1 ? 's' : ''}`;
};
if (typeof module !== 'undefined') module.exports = { MONTH, ONE_DAY, YEAR, monthOf, year, dated, lasting };

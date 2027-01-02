// India's consumer price index, 2010 = 100. World Bank, indicator FP.CPI.TOTL, updated 16 December 2026.
export const SOURCE = 'https://data.worldbank.org/indicator/FP.CPI.TOTL?locations=IN'; export const FIRST = 1960;
const INDEX = [2.527, 2.57, 2.664, 2.742, 3.108, 3.403, 3.77, 4.263, 4.401, 4.375, 4.598, 4.74, 5.045, 5.9, 7.587, 8.023, 7.411, 8.026, 8.229, 8.745, 9.737, 11.014, 11.883, 13.294, 14.4, 15.2, 16.527, 17.981, 19.668, 21.06, 22.949, 26.132, 29.212, 31.061, 34.244, 37.745, 41.134, 44.081, 49.913, 52.244, 54.338, 56.392, 58.815, 61.054, 63.354, 66.044, 69.872, 74.325, 80.531, 89.294, 100, 108.912, 119.236, 131.18, 139.924, 146.791, 154.054, 159.181, 165.451, 171.622, 182.989, 192.379, 205.266, 216.862, 227.603, 233.063];
export const LAST = FIRST + INDEX.length - 1;
export function price(year) { if (!Number.isInteger(year) || year < FIRST || year > LAST) throw new RangeError(`year must be a whole number from ${FIRST} to ${LAST}.`); return INDEX[year - FIRST]; }
export const buys = (amount, from, to) => amount * price(from) / price(to); // what the same note is worth later
export const needs = (amount, from, to) => amount * price(to) / price(from); // what it takes to buy the same things
export function between(from, to) {
  const years = to - from; const rate = years > 0 ? ((price(to) / price(from)) ** (1 / years) - 1) * 100 : 0; let worst = null; for (let y = from + 1; y <= to; y++) { const rise = (price(y) / price(y - 1) - 1) * 100; if (rise > 0 && (!worst || rise > worst.rise)) worst = { year: y, rise }; }
  return { years, rate, worst };
}
export function halved(from) { for (let y = from + 1; y <= LAST; y++) if (price(y) >= price(from) * 2) return y; return null; }

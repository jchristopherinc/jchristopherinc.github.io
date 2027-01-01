// The "yard sale" model. Two people meet and flip a fair coin for a share of whatever the poorer one has.
export const PEOPLE = 100; export const START = 100;
export const town = () => Array(PEOPLE).fill(START);
// One round is 50 flips, so on average everybody plays once. Then a tax, if any, is shared out equally.
export function round(money, { share = .2, tax = 0, random = Math.random } = {}) {
  if (!(share > 0 && share <= 1) || !(tax >= 0 && tax <= 1)) throw new RangeError('share and tax must be fractions.');
  const now = [...money]; const n = now.length;
  for (let k = 0; k < n / 2; k++) { const a = Math.floor(random() * n); let b = Math.floor(random() * (n - 1)); if (b >= a) b++; const stake = share * Math.min(now[a], now[b]) * (random() < .5 ? 1 : -1); now[a] += stake; now[b] -= stake; }
  if (!tax) return now; const back = now.reduce((sum, m) => sum + m, 0) * tax / n; return now.map((m) => m * (1 - tax) + back);
}
export function summary(money) {
  const sorted = [...money].sort((a, b) => b - a); const total = sorted.reduce((sum, m) => sum + m, 0); const part = (k) => sorted.slice(0, k).reduce((sum, m) => sum + m, 0) / total;
  return { total, richest: sorted[0], topTen: part(Math.ceil(money.length / 10)), bottomHalf: 1 - part(Math.floor(money.length / 2)), nearlyBroke: money.filter((m) => m < START / 10).length };
}

// An outbreak in a town of 1,000 where anyone can meet anyone. Each ill person passes it to R0 others on average,
// if nobody is immune. Vaccines work perfectly here, and everyone who catches it recovers and can't catch it again.
export const PEOPLE = 1000; export const FIRST = 5;
export const DISEASES = { flu: { name: 'Flu', r0: 1.3 }, polio: { name: 'Polio', r0: 6 }, measles: { name: 'Measles', r0: 15 } };
export const needed = (r0) => r0 > 1 ? 1 - 1 / r0 : 0;
export const WELL = 0; export const SAFE = 1; export const ILL = 2; export const OVER = 3;
function poisson(mean, random) { const end = Math.exp(-mean); let n = 0; let p = random(); while (p > end) { n++; p *= random(); } return n; }
export function seed({ vaccinated, random = Math.random }) {
  const order = Array.from({ length: PEOPLE }, (_, i) => i); for (let i = PEOPLE - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const town = new Array(PEOPLE).fill(WELL); const safe = Math.round(Math.min(1, Math.max(0, vaccinated)) * PEOPLE); for (let i = 0; i < safe; i++) town[order[i]] = SAFE;
  for (let i = safe; i < Math.min(PEOPLE, safe + FIRST); i++) town[order[i]] = ILL; return town;
}
export function spread(town, r0, random = Math.random) {
  const next = town.slice(); town.forEach((state, i) => { if (state !== ILL) return; next[i] = OVER; for (let k = poisson(r0, random); k > 0; k--) { const met = Math.floor(random() * PEOPLE); if (next[met] === WELL && town[met] === WELL) next[met] = ILL; } }); return next;
}
export const count = (town, state) => town.reduce((n, s) => n + (s === state), 0);
export function outbreak({ r0, vaccinated, random = Math.random }) { let town = seed({ vaccinated, random }); const ill = [count(town, ILL)]; while (ill.at(-1)) { town = spread(town, r0, random); ill.push(count(town, ILL)); } return { town, ill, rounds: ill.length - 1, caught: count(town, OVER) }; }

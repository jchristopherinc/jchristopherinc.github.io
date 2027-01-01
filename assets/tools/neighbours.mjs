// Schelling's model. 0 is an empty home; 1 and 2 are the two groups. Edges are real edges, they don't wrap.
export const SIDE = 24; export const EMPTY = .12;
export function settle(random = Math.random, side = SIDE) {
  const homes = side * side; const empty = Math.round(homes * EMPTY); const half = Math.floor((homes - empty) / 2);
  const town = Array.from({ length: homes }, (_, i) => (i < half ? 1 : i < homes - empty ? 2 : 0));
  for (let i = homes - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [town[i], town[j]] = [town[j], town[i]]; }
  return town;
}
// How many neighbours someone of group `who` would have at a home, and how many are like them.
export function around(town, at, who = town[at], except = -1) {
  const side = Math.sqrt(town.length); const x = at % side; const y = Math.floor(at / side); let all = 0; let alike = 0;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const u = x + dx; const v = y + dy; if ((!dx && !dy) || u < 0 || v < 0 || u >= side || v >= side) continue; const i = v * side + u; if (i === except || !town[i]) continue; all++; if (town[i] === who) alike++; }
  return { all, alike };
}
// Content with at least `want` alike and, if they like variety, at most `limit`. No neighbours means no complaint.
export function content({ all, alike }, { want, limit = 1 }) { return !all || (alike / all >= want - 1e-9 && alike / all <= limit + 1e-9); }
export const unhappy = (town, rule) => town.flatMap((who, i) => (who && !content(around(town, i), rule) ? [i] : []));
// One unhappy person moves to a random empty home that suits them, or to any empty home if none does.
export function move(town, rule, random = Math.random) {
  const list = unhappy(town, rule); if (!list.length) return null; const from = list[Math.floor(random() * list.length)]; const who = town[from];
  const free = town.flatMap((w, i) => (w ? [] : [i])); const good = free.filter((i) => content(around(town, i, who, from), rule)); const pick = good.length ? good : free; const to = pick[Math.floor(random() * pick.length)];
  const next = [...town]; next[to] = who; next[from] = 0; return { town: next, from, to };
}
export function summary(town, rule) {
  let sum = 0; let people = 0; let alone = 0; let count = 0;
  town.forEach((who, i) => { if (!who) return; count++; const { all, alike } = around(town, i); if (!all) return; people++; sum += alike / all; if (alike === all) alone++; });
  return { alike: people ? sum / people : 0, onlyOwn: alone / count, unhappy: unhappy(town, rule).length };
}
export function run(town, rule, { most = 3000, random = Math.random } = {}) { let moves = 0; for (; moves < most; moves++) { const next = move(town, rule, random); if (!next) break; town = next.town; } return { town, moves }; }

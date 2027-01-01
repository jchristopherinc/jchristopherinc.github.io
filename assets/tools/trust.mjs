// The repeated prisoner's dilemma. true means share, false means take.
export const COINS = { both: 3, tempt: 5, fooled: 0, neither: 1 };
export const coins = (mine, theirs) => (mine ? (theirs ? COINS.both : COINS.fooled) : theirs ? COINS.tempt : COINS.neither);
// Each strategy sees only what the other person did so far.
export const STRATEGIES = {
  kind: { name: 'Always kind', rule: 'Shares, whatever you do.', pick: () => true },
  taker: { name: 'Taker', rule: 'Takes, whatever you do.', pick: () => false },
  copycat: { name: 'Copycat', rule: 'Shares first, then copies your last move.', pick: (theirs) => theirs.at(-1) ?? true },
  grudger: { name: 'Grudger', rule: 'Shares until you take once, then never again.', pick: (theirs) => !theirs.includes(false) },
  forgiver: { name: 'Forgiver', rule: 'Shares, unless you take twice in a row.', pick: (theirs) => theirs.length < 2 || theirs.at(-1) || theirs.at(-2) }
};
export const NAMES = Object.keys(STRATEGIES);
// Coins each side earns. A mistake flips what someone meant to do.
export function meet(a, b, rounds, { mistakes = 0, random = Math.random } = {}) {
  const A = []; const B = []; let forA = 0; let forB = 0; const slip = (move) => (mistakes && random() < mistakes ? !move : move);
  for (let i = 0; i < rounds; i++) { const x = slip(STRATEGIES[a].pick(B)); const y = slip(STRATEGIES[b].pick(A)); A.push(x); B.push(y); forA += coins(x, y); forB += coins(y, x); }
  return [forA, forB];
}
// Average coins per round for each strategy (row) against each other one (column).
export function table(rounds, { mistakes = 0, random = Math.random, games = mistakes ? Math.ceil(30000 / rounds) : 1 } = {}) {
  const out = NAMES.map(() => NAMES.map(() => 0));
  NAMES.forEach((a, i) => NAMES.forEach((b, j) => { if (j < i) return; let x = 0; let y = 0; for (let g = 0; g < games; g++) { const [p, q] = meet(a, b, rounds, { mistakes, random }); x += p; y += q; } if (i === j) x = y = (x + y) / 2; out[i][j] = x / games / rounds; out[j][i] = y / games / rounds; }));
  return out;
}
// Everyone meets everyone. Strategies that earn more than average grow, the rest shrink.
export function generation(shares, scores) {
  const earned = scores.map((row) => row.reduce((sum, s, j) => sum + s * shares[j], 0)); const average = earned.reduce((sum, e, i) => sum + e * shares[i], 0);
  return average ? shares.map((s, i) => s * earned[i] / average) : [...shares];
}
export function compete({ rounds, mistakes = 0, generations = 60, start = NAMES.map(() => 1 / NAMES.length), random = Math.random }) {
  const scores = table(rounds, { mistakes, random }); const history = [start]; for (let i = 0; i < generations; i++) history.push(generation(history.at(-1), scores)); return history;
}
// The most coins anyone could earn against a strategy, found by trying every possible plan.
export function best(name, rounds) {
  let most = 0;
  for (let plan = 0; plan < 2 ** rounds; plan++) { const mine = []; let sum = 0; for (let i = 0; i < rounds; i++) { const move = Boolean(plan >> i & 1); sum += coins(move, STRATEGIES[name].pick(mine)); mine.push(move); } most = Math.max(most, sum); }
  return most;
}

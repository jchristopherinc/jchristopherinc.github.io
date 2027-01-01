import test from 'node:test';
import assert from 'node:assert/strict';
import { PLACES, CROWD, MEAL, breed, evolve, founders, hunt, match } from '../../assets/tools/evolve.mjs';
import { PEOPLE, START, round, summary, town } from '../../assets/tools/fortunes.mjs';
import { tools } from '../../assets/js/webmcp.mjs';
const seeded = (s) => () => (s = s * 16807 % 2147483647) / 2147483647;
const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
const many = (n, run) => mean(Array.from({ length: n }, (_, i) => run(seeded(i * 97 + 11))));

test('the crowd stays the same size and a bird eats each beetle once', () => {
  const random = seeded(5); const crowd = founders(random); assert.equal(crowd.length, CROWD); const eaten = hunt(crowd, .1, random); assert.equal(new Set(eaten).size, MEAL);
  const next = breed(crowd.filter((_, i) => !eaten.includes(i)), { random }); assert.equal(next.length, CROWD); assert.ok(next.every((s) => s >= 0 && s <= 1));
});
test('populations come to match their ground', () => { for (const { shade } of Object.values(PLACES)) { assert.ok(many(40, (random) => evolve({ place: shade, rounds: 6, random }).matches[6]) > 82); } });
test('without differences there is nothing to select after the ground changes', () => {
  const after = (vary) => many(40, (random) => evolve({ place: .9, rounds: 10, vary, random, crowd: evolve({ place: .1, rounds: 6, random }).crowd }).matches[10]);
  assert.ok(after(true) > after(false) + 20);
});
test('breeding alone does not drift towards the ground', () => assert.ok(Math.abs(many(200, (random) => match(breed(Array(12).fill(.5), { random }), .1)) - 60) < 2));
test('fair bets keep the total, yet the money gathers', () => {
  let money = town(); const random = seeded(3); for (let i = 0; i < 300; i++) money = round(money, { random });
  assert.ok(Math.abs(money.reduce((a, b) => a + b, 0) - PEOPLE * START) < 1e-6); assert.ok(money.every((m) => m >= 0));
  const end = (tax) => many(20, (random) => { let m = town(); for (let i = 0; i < 300; i++) m = round(m, { tax, random }); return summary(m).topTen; });
  const free = end(0); const one = end(.01); const five = end(.05); assert.ok(free > .5, `${free}`); assert.ok(one < .4 && five < .25 && five < one, `${one} ${five}`);
});
test('each flip really is fair: nobody has an edge on average', () => assert.ok(Math.abs(many(3000, (random) => { random(); random(); return round(town(), { random })[0]; }) - START) < 1.5));
test('the WebMCP simulations answer and refuse bad input', async () => {
  const run = (name, input) => tools.find((tool) => tool.name === name).execute(input);
  assert.equal((await run('simulate_natural_selection', { ground: 'moss', rounds: 4 })).percentMatchedEachRound.length, 5); await assert.rejects(run('simulate_natural_selection', { ground: 'moon' }), RangeError);
  const r = await run('simulate_fair_bets', { rounds: 50 }); assert.ok(r.topTenHoldPercent > 10 && r.topTenHoldPercent <= 100); await assert.rejects(run('simulate_fair_bets', { betPercent: 0 }), RangeError);
});

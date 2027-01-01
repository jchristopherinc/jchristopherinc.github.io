import test from 'node:test';
import assert from 'node:assert/strict';
import { COINS, NAMES, best, coins, compete, meet } from '../../assets/tools/trust.mjs';
import { tools } from '../../assets/js/webmcp.mjs';
const seeded = (s) => () => (s = s * 16807 % 2147483647) / 2147483647;
const end = (rounds, mistakes = 0) => Object.fromEntries(compete({ rounds, mistakes, generations: 40, random: seeded(9) }).at(-1).map((s, i) => [NAMES[i], s]));

test('the payoffs make a real dilemma', () => { const { both, tempt, fooled, neither } = COINS; assert.ok(tempt > both && both > neither && neither > fooled && 2 * both > tempt + fooled); assert.equal(coins(true, false), 0); assert.equal(coins(false, true), 5); });
test('strategies play by their rules', () => {
  assert.deepEqual(meet('copycat', 'copycat', 6), [18, 18]); assert.deepEqual(meet('copycat', 'taker', 6), [5, 10]); assert.deepEqual(meet('kind', 'taker', 6), [0, 30]); assert.deepEqual(meet('grudger', 'taker', 6), [5, 10]); assert.deepEqual(meet('forgiver', 'taker', 6), [4, 14]);
});
test('the best possible score against each stranger', () => { assert.equal(best('kind', 6), 30); assert.equal(best('taker', 6), 6); assert.equal(best('copycat', 6), 20); assert.equal(best('grudger', 6), 20); });
test('takers win short acquaintances, kindness wins long ones', () => { assert.ok(end(1).taker > .99); const long = end(10); assert.ok(long.taker < .01); assert.ok(long.copycat > .2); });
test('with a few mistakes the forgiving lead', () => { for (const rounds of [10, 20]) { const s = end(rounds, .05); assert.ok(NAMES.every((name) => name === 'forgiver' || s[name] < s.forgiver), JSON.stringify(s)); } });
test('shares always add up', () => { for (const row of compete({ rounds: 5, mistakes: .2, random: seeded(2) })) assert.ok(Math.abs(row.reduce((a, b) => a + b, 0) - 1) < 1e-9); });
test('the WebMCP simulation answers and refuses bad input', async () => {
  const run = (input) => tools.find((tool) => tool.name === 'simulate_prisoners_dilemma').execute(input); assert.equal((await run({ meetings: 1 })).finalSharePercent.Taker, 100); await assert.rejects(run({ meetings: 0 }), RangeError); await assert.rejects(run({ mistakePercent: 80 }), RangeError);
});

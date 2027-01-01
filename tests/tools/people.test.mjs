import test from 'node:test';
import assert from 'node:assert/strict';
import { PEOPLE, apart, befriend, chain, reach, ring } from '../../assets/tools/small-world.mjs';
import { around, content, move, run, settle, summary } from '../../assets/tools/neighbours.mjs';
import { tools } from '../../assets/js/webmcp.mjs';
const seeded = (s) => () => (s = s * 16807 % 2147483647) / 2147483647;
const many = (n, go) => Array.from({ length: n }, (_, i) => go(seeded(i * 97 + 11))).reduce((a, b) => a + b, 0) / n;

test('a ring of neighbours has the known average distance', () => {
  const friends = ring(); assert.ok(friends.every((list) => new Set(list).size === 10));
  // Each way round: 5 people at every distance from 1 to 99, and 9 left at 100 in all.
  const exact = (10 * (99 * 100 / 2) + 9 * 100) / (PEOPLE - 1); assert.ok(Math.abs(apart(friends) - exact) < 1e-9);
});
test('a chain is made of real friendships and is as long as the distance', () => {
  const random = seeded(4); const friends = ring(); for (let i = 0; i < 30; i++) befriend(friends, random); const from = reach(friends, 0);
  for (const to of [1, 250, 500, 999]) { const path = chain(from, to); assert.equal(path[0], 0); assert.equal(path.at(-1), to); assert.equal(path.length - 1, from.steps[to]); for (let i = 1; i < path.length; i++) assert.ok(friends[path[i - 1]].includes(path[i])); }
});
test('20 friendships cut the distance by about three quarters, and the next 20 do less', () => {
  const at = (n) => many(6, (random) => { const f = ring(); for (let i = 0; i < n; i++) befriend(f, random); return apart(f); });
  const [none, twenty, forty] = [0, 20, 40].map(at); assert.ok(twenty / none > .2 && twenty / none < .32, `${twenty}`); assert.ok(none - twenty > 5 * (twenty - forty));
});
test('a full group has no friendships left to add', () => assert.throws(() => befriend([[1], [0]]), RangeError));
test('neighbours are counted at corners without wrapping', () => { const town = [1, 1, 2, 2, 0, 2, 1, 2, 2]; assert.deepEqual(around(town, 0), { all: 2, alike: 1 }); assert.deepEqual(around(town, 8), { all: 3 - 1, alike: 2 }); assert.ok(content({ all: 0, alike: 0 }, { want: 1 })); });
test('moving keeps everyone, and only an unhappy person moves', () => {
  const random = seeded(8); const town = settle(random); const rule = { want: .3 }; const next = move(town, rule, random); assert.ok(!content(around(town, next.from), rule)); assert.equal(town[next.to], 0);
  for (const who of [0, 1, 2]) assert.equal(next.town.filter((w) => w === who).length, town.filter((w) => w === who).length);
});
test('mild wishes divide a town, and a taste for variety mixes it again', () => {
  const rule = { want: .3 }; const mixed = { want: .3, limit: .9 }; let start = 0; let split = 0; let eased = 0;
  for (let i = 0; i < 6; i++) { const random = seeded(i * 97 + 11); const a = settle(random); const b = run(a, rule, { random }).town; assert.equal(summary(b, rule).unhappy, 0); const c = run(b, mixed, { random }).town; start += summary(a, rule).alike / 6; split += summary(b, rule).alike / 6; eased += summary(c, mixed).alike / 6; }
  assert.ok(Math.abs(start - .5) < .04); assert.ok(split > .68, `${split}`); assert.ok(eased < split - .07, `${eased}`);
});
test('the WebMCP simulations answer and refuse bad input', async () => {
  const go = (name, input) => tools.find((tool) => tool.name === name).execute(input);
  const w = await go('simulate_small_world', { friendships: 50 }); assert.equal(w.averageStepsBefore, 50.5); assert.ok(w.averageStepsAfter < 12); await assert.rejects(go('simulate_small_world', { friendships: 1.5 }), RangeError);
  const n = await go('simulate_neighbourhoods', {}); assert.ok(n.alikePercentAfter > n.alikePercentBefore + 10); await assert.rejects(go('simulate_neighbourhoods', { wantAlikePercent: 90 }), RangeError);
});

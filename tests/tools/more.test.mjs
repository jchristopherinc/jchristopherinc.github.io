import test from 'node:test';
import assert from 'node:assert/strict';
import { subscriptionCost, familyLine, ancestorAt, relation } from '../../assets/tools/calc.mjs';
import { questions, verdicts, decide } from '../../assets/tools/decide.mjs';
import { moments, stops } from '../../assets/tools/moments.mjs';
import { tools } from '../../assets/js/webmcp.mjs';
const run = (name, input) => tools.find((tool) => tool.name === name).execute(input);

test('subscriptions add up, and plugged ones count as saved', () => {
  assert.deepEqual(subscriptionCost([{ price: 500, per: 'month' }, { price: 1200, per: 'year' }, { price: 100, per: 'month', plugged: true }]), { monthly: 600, yearly: 7200, tenYears: 72000, savedYearly: 1200 });
  assert.deepEqual(subscriptionCost([]), { monthly: 0, yearly: 0, tenYears: 0, savedYearly: 0 });
  assert.throws(() => subscriptionCost([{ price: -1, per: 'month' }]), RangeError); assert.throws(() => subscriptionCost([{ price: 1, per: 'week' }]), RangeError);
});

test('the family line finds who had been born by then', () => {
  const line = familyLine({ birth: 1995, gap: 23, year: 2027 });
  assert.equal(ancestorAt(line, 10), 0); assert.equal(ancestorAt(line, 32), 0); assert.equal(ancestorAt(line, 33), 1);
  const n = ancestorAt(line, 2027 - 1455); assert.equal(n, 24); assert.ok(1995 - n * 23 <= 1455 && 1995 - (n - 1) * 23 > 1455);
  assert.equal(line.last, ancestorAt(line, 300000));
  assert.deepEqual([0, 1, 2, 3, 4, 1502].map(relation), ['You', 'Your mother', 'Your grandmother', 'Your great-grandmother', 'Your great ×2 grandmother', 'Your great ×1,500 grandmother']);
});

test('moments run from oldest to newest and have sources', () => {
  const list = moments(2027); assert.deepEqual(list.map((e) => e.ago), list.map((e) => e.ago).sort((a, b) => b - a));
  for (const e of list) assert.match(e.url, /^https:/);
});

test('every path through the meeting questions ends in a verdict, and every verdict is reachable', () => {
  const seen = new Set(); let longest = 0;
  const walk = (answers) => { const { question, verdict, asked } = decide(answers); if (verdict) { assert.ok(verdict.title && verdict.why, verdict.id); seen.add(verdict.id); longest = Math.max(longest, asked.length); return; } walk({ ...answers, [question]: true }); walk({ ...answers, [question]: false }); };
  walk({}); assert.deepEqual([...seen].sort(), Object.keys(verdicts).sort()); assert.equal(longest, 5);
});

test('the WebMCP actions answer and refuse bad input', async () => {
  assert.deepEqual(await run('calculate_subscription_cost', { subscriptions: [{ price: 100, per: 'month' }, { price: 50, per: 'month', cancel: true }] }), { monthly: 100, yearly: 1200, tenYears: 12000, savedYearlyByCancelling: 600 });
  await assert.rejects(run('calculate_subscription_cost', {}), RangeError);
  assert.match((await run('find_ancestor_alive_then', { birthYear: 1995, yearsAgo: 572 })).ancestor, /^Your great ×2\d grandmother$/);
  await assert.rejects(run('find_ancestor_alive_then', { birthYear: 1995, yearsAgo: -1 }), RangeError);
  assert.equal((await run('check_if_meeting_needed', {})).nextQuestion, 'personal');
  assert.match((await run('check_if_meeting_needed', { personal: false, together: false, know: false })).verdict, /let it go/);
  const tool = tools.find((item) => item.name === 'check_if_meeting_needed');
  for (const [id, { ask }] of Object.entries(questions)) { assert.ok(tool.inputSchema.properties[id]); if (id !== 'outcome') assert.equal(tool.inputSchema.properties[id].description, ask); }
});
test('family line stops keep every clock moment, in order, each with a source', () => {
  const list = stops(2027); assert.deepEqual(list.map((e) => e.ago), list.map((e) => e.ago).sort((a, b) => b - a)); for (const e of moments(2027)) assert.ok(list.some((x) => x.name === e.name));
  assert.equal(new Set(list.map((e) => e.name)).size, list.length); for (const e of list) { assert.match(e.url, /^https:/); assert.ok(e.ago > 0 && e.say && e.when); }
});

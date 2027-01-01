import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { tools, register, startTrial } from '../../assets/js/webmcp.mjs';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const run = (name, input) => tools.find((tool) => tool.name === name).execute(input);

test('names and schemas follow the WebMCP rules', () => {
  assert.equal(new Set(tools.map((tool) => tool.name)).size, tools.length);
  for (const tool of tools) {
    assert.match(tool.name, /^[A-Za-z0-9_.-]{1,128}$/); assert.ok(tool.description);
    assert.equal(tool.inputSchema.type, 'object');
    for (const key of tool.inputSchema.required) assert.ok(tool.inputSchema.properties[key], `${tool.name}.${key}`);
  }
});

test('registers with Chrome’s trial API, read-only', async () => {
  const seen = [];
  assert.equal(await register({ document: { modelContext: { registerTool: async (tool) => seen.push(tool) } } }), tools.length);
  assert.ok(seen.every((tool) => tool.annotations.readOnlyHint === true && tool.description && tool.inputSchema));
  assert.deepEqual(await seen.find((tool) => tool.name === 'meeting_cost').execute({ people: 10, averageSalary: 2080000, minutes: 60 }), { cost: 10000, perMinute: 166.67 });
});

test('registers with the December 2026 draft API', async () => {
  const seen = [];
  assert.equal(await register({ document: {}, toolManager: { registerTool: async (tool) => seen.push(tool) } }), tools.length);
  assert.ok(seen.every((tool) => tool.naturalLanguageProperties.description && tool.naturalLanguageProperties.outputSchema && tool.naturalLanguageProperties.annotations.effectHint === 'none'));
});

test('does nothing without the API, and one failure does not block the rest', async () => {
  assert.equal(await register({ document: {} }), 0);
  const warn = console.warn; console.warn = () => {};
  try { assert.equal(await register({ document: { modelContext: { registerTool: (tool) => { if (tool.name === 'list_posts') throw new Error('no'); } } } }), tools.length - 1); } finally { console.warn = warn; }
});

test('calculators answer and reject bad input', async () => {
  assert.deepEqual(await run('plan_emergency_fund', { monthlyExpenses: 35000, savings: 80000, monthlyContribution: 10000 }), { target: 210000, stillToSave: 130000, fullMonthsCovered: 2, monthsToTarget: 13 });
  assert.equal((await run('price_in_work_hours', { price: 5200, monthlyPay: 52000, weeklyHours: 40 })).hours, 17.33);
  assert.equal((await run('cost_of_waiting', { monthly: 5000, years: 20, growthRate: 0, delayYears: 5 })).costOfWaiting, 300000);
  assert.equal((await run('loan_prepayment', { principal: 120000, interestRate: 0, years: 1, extraMonthly: 10000 })).monthsSaved, 6);
  assert.equal((await run('books_left_to_read', { age: 30, booksPerYear: 6, untilAge: 80 })).books, 300);
  assert.equal((await run('history_clock', { yearsAgo: 11000 })).time, '23:07:12');
  for (const [name, input] of [['history_clock', { yearsAgo: -1 }], ['meeting_cost', { people: 2, averageSalary: 1, minutes: 'ten' }], ['price_in_work_hours', {}], ['loan_prepayment', { principal: '5' }]]) await assert.rejects(run(name, input), RangeError, name);
});

test('the layout loads WebMCP on every page', () => assert.match(read('_layouts/default.html'), /assets\/js\/webmcp\.mjs/));

test('the trial token is for this site and is added by script, not by the page', () => {
  const token = read('_config.yml').match(/^webmcp_origin_trial: "([^"]+)"$/m)[1];
  const details = JSON.parse(Buffer.from(token, 'base64').subarray(69).toString());
  assert.equal(details.origin, 'https://christopher.in:443'); assert.equal(details.feature, 'WebMCP');
  assert.doesNotMatch(read('_layouts/default.html'), /http-equiv="origin-trial"/);
  const added = []; const doc = { querySelector: () => ({ content: token }), createElement: () => ({}), head: { append: (node) => added.push(node) } };
  assert.equal(startTrial(doc), true); assert.deepEqual(added, [{ httpEquiv: 'origin-trial', content: token }]);
  assert.equal(startTrial({ querySelector: () => null }), false);
});

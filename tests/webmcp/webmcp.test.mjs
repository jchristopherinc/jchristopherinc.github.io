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
  assert.deepEqual(await seen.find((tool) => tool.name === 'calculate_meeting_cost').execute({ people: 10, averageSalary: 2080000, minutes: 60 }), { cost: 10000, perMinute: 166.67 });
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
  assert.equal((await run('convert_price_to_work_hours', { price: 5200, monthlyPay: 52000, weeklyHours: 40 })).hours, 17.33);
  assert.equal((await run('compare_saving_now_or_later', { monthly: 5000, years: 20, growthRate: 0, delayYears: 5 })).costOfWaiting, 300000);
  assert.equal((await run('calculate_loan_prepayment', { principal: 120000, interestRate: 0, years: 1, extraMonthly: 10000 })).monthsSaved, 6);
  assert.equal((await run('estimate_books_left_to_read', { age: 30, booksPerYear: 6, untilAge: 80 })).books, 300);
  assert.equal((await run('convert_years_ago_to_clock', { yearsAgo: 11000 })).time, '23:07:12');
  for (const [name, input] of [['convert_years_ago_to_clock', { yearsAgo: -1 }], ['calculate_meeting_cost', { people: 2, averageSalary: 1, minutes: 'ten' }], ['convert_price_to_work_hours', {}], ['calculate_loan_prepayment', { principal: '5' }]]) await assert.rejects(run(name, input), RangeError, name);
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

test('names start with a verb and wording describes rather than instructs', () => {
  const verbs = /^(get|find|list|read|search|plan|convert|compare|calculate|estimate|check|explain|simulate)_/; const orders = /\b(ask (the user|for)|use \w+ first|call it again|do not guess|you must|leave (them|everything) out)\b/i;
  const words = (value) => (value && typeof value === 'object' ? Object.entries(value).flatMap(([key, v]) => (key === 'description' && typeof v === 'string' ? [v] : words(v))) : []);
  for (const tool of tools) { assert.match(tool.name, verbs); assert.ok(tool.name.length <= 30, tool.name); for (const text of words(tool)) assert.doesNotMatch(text, orders, tool.name); assert.ok(tool.description.length <= 500, tool.name); }
  assert.equal(new Set(tools.map((tool) => tool.name)).size, tools.length);
});

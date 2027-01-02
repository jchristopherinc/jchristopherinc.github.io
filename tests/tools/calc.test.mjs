import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { workHours, futureValue, costOfWaiting, loanPlan, extraToFinish, booksLeft, yearsAgoToSecond, secondToYearsAgo, clockText, meetingRate } from '../../assets/tools/calc.mjs';

const near = (a, b, e = 0.01) => assert.ok(Math.abs(a - b) <= e, `${a} is not ${b}`);
const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

test('price becomes working hours', () => {
  const r = workHours({ price: 5200, pay: 52000, weekly: 40 });
  near(r.hourly, 300); near(r.hours, 17.333); near(r.days, 2.1667, .001); near(r.shareOfPay, .1);
  assert.throws(() => workHours({ price: 1, pay: 0, weekly: 40 }), /Pay/);
  assert.throws(() => workHours({ price: NaN, pay: 1, weekly: 40 }), /Price/);
});

test('future value matches the annuity formula and a month-by-month sum', () => {
  assert.equal(futureValue(1000, 0, 24), 24000);
  let sum = 0; for (let i = 0; i < 120; i++) sum = sum * (1 + 8 / 1200) + 5000;
  near(futureValue(5000, 8, 120), sum, .01);
});

test('waiting costs at least the deposits you skipped', () => {
  const r = costOfWaiting({ monthly: 5000, rate: 8, years: 20, delay: 5 });
  near(r.later, futureValue(5000, 8, 180)); assert.ok(r.gap > r.unpaid);
  assert.equal(costOfWaiting({ monthly: 5000, rate: 8, years: 20, delay: 0 }).gap, 0);
  assert.equal(costOfWaiting({ monthly: 5000, rate: 0, years: 20, delay: 5 }).gap, 300000);
  assert.equal(costOfWaiting({ monthly: 5000, rate: 8, years: 5, delay: 5 }).later, 0);
});

test('loan instalment and prepayment', () => {
  const r = loanPlan({ principal: 1000000, rate: 12, years: 10 });
  near(r.emi, 14347.09); assert.equal(r.base.months, 120); near(r.base.interest, r.emi * 120 - 1000000, .1);
  assert.equal(r.monthsSaved, 0); assert.equal(r.interestSaved, 0);
  const faster = loanPlan({ principal: 1000000, rate: 12, years: 10, extra: 5000 });
  // Closed form: n = -ln(1 - Pr/A) / ln(1 + r)
  assert.equal(faster.faster.months, Math.ceil(-Math.log(1 - 1000000 * .01 / (faster.emi + 5000)) / Math.log(1.01)));
  assert.ok(faster.interestSaved > 0);
  const free = loanPlan({ principal: 120000, rate: 0, years: 1, extra: 10000 });
  assert.equal(free.emi, 10000); assert.equal(free.faster.months, 6); assert.equal(free.interestSaved, 0);
});

test('the solved extra payment finishes in the chosen month', () => {
  for (const months of [1, 37, 120, 239, 240]) {
    const loan = { principal: 3000000, rate: 8.5, years: 20 };
    const done = loanPlan({ ...loan, extra: extraToFinish({ ...loan, months }) }).faster.months;
    assert.ok(done === months || done === months - 1, `${done} for ${months}`);
  }
});

test('books left', () => {
  assert.deepEqual(booksLeft({ age: 30, until: 80, perYear: 6, more: 12 }), { years: 50, books: 300, withMore: 900 });
  assert.equal(booksLeft({ age: 90, until: 80, perYear: 6 }).books, 0);
});

test('history fits in a day and converts both ways', () => {
  assert.equal(yearsAgoToSecond(300000), 0); assert.equal(yearsAgoToSecond(0), 86400);
  near(secondToYearsAgo(yearsAgoToSecond(11000)), 11000, 1e-6);
  assert.equal(clockText(yearsAgoToSecond(11000)), '23:07:12'); assert.equal(clockText(86400), '23:59:59');
});

test('meeting cost per second', () => {
  near(meetingRate({ people: 10, salary: 2080 * 3600 }), 10);
  assert.throws(() => meetingRate({ people: 0, salary: 1 }), /People/);
});

test('every tool is listed once, grouped, and never sends numbers anywhere', () => {
  const page = read('tools.html');
  for (const slug of ['common-ground', 'subscriptions', 'family-line', 'need-a-meeting', 'three-body', 'natural-selection', 'coin-flips', 'six-degrees', 'neighbourhoods', 'prisoners-dilemma', 'keeladi', 'tamil-letters', 'pepper-route', 'outbreak', 'traffic-jam', 'rupee-value', 'work-hours', 'waiting', 'prepayment', 'books-left', 'history', 'meeting']) {
    assert.equal(page.split(`/tools/${slug}/`).length - 1, 1, slug);
    assert.match(read(`tools/${slug}.html`), new RegExp(`permalink: /tools/${slug}/`));
  }
  for (const group of ['Money', 'Books and history', 'Work']) assert.match(page, new RegExp(`<h2[^>]*>${group}</h2>`));
  assert.doesNotMatch(read('assets/tools/main.mjs'), /fetch\(|sendBeacon|XMLHttpRequest/);
});

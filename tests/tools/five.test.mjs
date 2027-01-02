import test from 'node:test'; import assert from 'node:assert/strict';
import { LETTERS, ROOT_UNTIL, shapeIn, toBrahmi, toTamil } from '../../assets/tools/tamil-letters-data.mjs';
import { voyage, date, wind, waitForMonsoon, along, ROUTE } from '../../assets/tools/voyage.mjs';
import { DISEASES, PEOPLE, FIRST, needed, outbreak, seed, count, SAFE, ILL } from '../../assets/tools/epidemic.mjs';
import { road, drive, settle, gaps, LENGTH } from '../../assets/tools/ring-road.mjs';
import { buys, needs, between, halved, price, FIRST as Y0, LAST } from '../../assets/tools/rupee.mjs';
import { tools } from '../../assets/js/webmcp.mjs';
const run = (name, input) => tools.find((tool) => tool.name === name).execute(input); const near = (a, b, e = .01) => assert.ok(Math.abs(a - b) <= e, `${a} is not near ${b}`);
const luck = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

test('every Tamil letter starts as one shape and ends as two', () => {
  assert.equal(LETTERS.map((l) => l.now).join(''), 'கஙசஞடணதநபமயரலவழளறன');
  for (const l of LETTERS) { assert.equal(l.tamil.length, 3); assert.equal(l.round.length, 2); assert.deepEqual(shapeIn(l, 'tamil', ROOT_UNTIL), shapeIn(l, 'round', ROOT_UNTIL)); assert.notDeepEqual(shapeIn(l, 'tamil', 2000), shapeIn(l, 'round', 2000)); for (const y of [-200, 400, 900, 1500, 2000]) for (const b of ['tamil', 'round']) for (const p of shapeIn(l, b, y).flat()) assert.ok(p.every((n) => n >= 0 && n <= 100), `${l.now} ${y}`); }
});
test('names are spelt in Tamil and in Brahmi', () => {
  assert.equal(toTamil('Priya'), 'ப்ரியா'); assert.equal(toTamil('Muthu'), 'முது'); assert.equal(toTamil('Senthil'), 'செந்தில்'); assert.equal(toTamil('123'), '');
  assert.equal(toBrahmi('தமிழ்'), '\u{11022}\u{1102b}\u{1103a}\u{11035}\u{11046}\u200c'); assert.equal(toBrahmi('abc'), '');
});
test('the pepper ship waits for the right wind', () => {
  assert.equal(wind(200), 'india'); assert.equal(wind(350), 'arabia'); assert.equal(waitForMonsoon(0), 0); assert.equal(voyage(5).legs[0].days, 153); assert.equal(date(voyage(5).end), '12 May');
  for (let m = 0; m < 12; m++) { const t = voyage(m); assert.equal(t.legs.reduce((s, l) => s + l.days, 0), t.days); assert.equal(t.days - t.waiting, 157); const sea = t.legs.find((l) => l.place === 'sea'); for (const d of [0, 39]) assert.equal(wind(sea.from + d), 'arabia'); }
  assert.throws(() => voyage(12), RangeError); for (const k of Object.keys(ROUTE)) assert.ok(along(k, .5).every(Number.isFinite));
});
test('enough vaccination stops an outbreak', () => {
  near(needed(1.3), .23, .005); near(needed(15), .933, .001); assert.equal(needed(.9), 0); const town = seed({ vaccinated: .6, random: luck(1) }); assert.equal(count(town, SAFE), 600); assert.equal(count(town, ILL), FIRST); assert.equal(count(seed({ vaccinated: 1 }), ILL), 0);
  const mean = (r0, vaccinated) => { let sum = 0; for (let i = 0; i < 20; i++) sum += outbreak({ r0, vaccinated, random: luck(i) }).caught; return sum / 20; };
  for (const { r0 } of Object.values(DISEASES)) { assert.ok(mean(r0, 0) > mean(r0, needed(r0) + .04) * 4); } assert.ok(mean(15, 0) > PEOPLE * .99); assert.ok(mean(15, .97) < 30);
});
test('jams need enough cars, and a calm driver clears them', () => {
  assert.ok(settle(16).slowest > 28); const jam = settle(22); assert.ok(jam.slowest < 5 && jam.fastest > 25); assert.ok(settle(22, { seconds: 480, calm: true }).slowest > 12);
  let cars = road(26); for (let i = 0; i < 6000; i++) { cars = drive(cars, { brake: i < 30 ? 0 : -1 }); assert.ok(Math.min(...gaps(cars)) > 4.2); } near(gaps(cars).reduce((a, b) => a + b), LENGTH, .001); assert.throws(() => road(1), RangeError);
});
test('a rupee note shrinks with prices', () => {
  assert.equal(price(2010), 100); assert.equal(Y0, 1960); assert.equal(LAST, 2025); near(buys(100, 1990, 2025), 9.85); near(needs(100, 1990, 2025), 1015.57); near(between(1990, 2025).rate, 6.85); assert.equal(between(1960, 2025).worst.year, 1974); assert.equal(halved(1990), 1998); assert.equal(halved(2020), null); assert.throws(() => price(2026), RangeError);
});
test('agents can use the five new lessons', async () => {
  assert.equal((await run('get_tamil_letter_history', { word: 'தமிழ்' })).tamilBrahmi, toBrahmi('தமிழ்')); assert.equal((await run('simulate_pepper_voyage', { month: 6 })).arrives, '12 May'); assert.equal((await run('simulate_outbreak', { disease: 'measles', vaccinatedPercent: 100 })).averageCaught, 0);
  assert.equal((await run('simulate_traffic_jam', { cars: 22 })).jam, true); assert.equal((await run('simulate_traffic_jam', { cars: 22, calmDriver: true })).jam, false); assert.equal((await run('calculate_rupee_value', { amount: 100, fromYear: 1990 })).sameMoneyBuys, 9.85);
  await assert.rejects(run('simulate_pepper_voyage', { month: 13 }), RangeError); await assert.rejects(run('simulate_outbreak', { disease: 'plague', vaccinatedPercent: 5 }), RangeError); await assert.rejects(run('calculate_rupee_value', { amount: 100, fromYear: 2020, toYear: 2000 }), RangeError);
});
test('problems found in review stay fixed', async () => {
  for (const [name, tamil] of [['Sundar', 'சுந்தர்'], ['Kavitha', 'கவிதா'], ['Selvi', 'செல்வி'], ['முthu', 'முது'], ['Øyvind', 'ஒய்விந்த்'], ['ஶ்ரீ', 'ஶ்ரீ'], ['', '']]) assert.equal(toTamil(name), tamil);
  assert.ok(toBrahmi('ஶ்ரீ').startsWith('\u{11030}')); assert.match(voyage(2).legs[0].say, /Too late/); assert.match(voyage(5).legs[0].say, /wind to turn/); assert.equal(between(1975, 1976).worst, null);
  assert.equal((await run('simulate_outbreak', { disease: 'flu', vaccinatedPercent: 100 })).vaccinatedPercentToStopIt, 24); await assert.rejects(run('simulate_outbreak', { disease: 'flu', vaccinatedPercent: null })); await assert.rejects(run('simulate_traffic_jam', { cars: 22, calmDriver: 'true' }), TypeError);
});

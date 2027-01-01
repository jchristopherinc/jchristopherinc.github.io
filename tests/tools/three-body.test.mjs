import test from 'node:test';
import assert from 'node:assert/strict';
import { advance, energy, escaped, gap, partingTime } from '../../assets/tools/gravity.mjs';
import { SCENES, NUDGES, lessons } from '../../assets/tools/three-body-lessons.mjs';
import { tools } from '../../assets/js/webmcp.mjs';

test('two stars return to where they began', () => {
  const [a, b] = SCENES.pair; const r = b[0] - a[0]; const v = b[3] - a[3]; const axis = 1 / (2 / r - v * v / 2); const period = 2 * Math.PI * Math.sqrt(axis ** 3 / 2);
  assert.ok(gap(SCENES.pair, advance(SCENES.pair, period * 5)) < 1e-5);
});
test('the figure eight repeats after its published period', () => assert.ok(gap(SCENES.eight, advance(SCENES.eight, 6.32591398)) < 1e-6));
test('the tangle stays accurate until a star is thrown out', () => {
  let stars = SCENES.tangle; const start = energy(stars); let t = 0;
  while (escaped(stars) < 0 && t < 90) { stars = advance(stars, 1 / 60); t += 1 / 60; }
  // Yellow leaves at the same moment with steps half and twice this size, and coral and green stay together.
  const far = (i, j) => Math.hypot(stars[i][0] - stars[j][0], stars[i][1] - stars[j][1]);
  assert.equal(escaped(stars), 1, `ended at ${t}`); assert.ok(Math.abs(t - 33.1) < .1, `ended at ${t}`); assert.ok(far(0, 2) < 2 && far(0, 1) > 3 && far(1, 2) > 3);
  const away = far(0, 1); stars = advance(stars, 40); assert.equal(escaped(stars), 1); assert.ok(far(0, 1) > away + 10, 'it keeps going');
  assert.ok(Math.abs(energy(stars) - start) < Math.abs(start) * 1e-5);
});
test('a nudge ten times smaller buys a little more time, never ten times more', () => {
  const times = NUDGES.map(([by]) => partingTime(SCENES.tangle, by));
  for (let i = 1; i < times.length; i++) { assert.ok(times[i] > times[i - 1]); assert.ok(times[i] < times[i - 1] * 2.5, String(times)); }
});
test('lessons are complete', () => { for (const item of lessons) { assert.ok(SCENES[item.scene] && item.title && item.say); if (item.ask) assert.ok(item.options[item.right]); if (item.url) assert.match(item.url, /^https:/); } });
test('the WebMCP action explains with sources', async () => { const r = await tools.find((tool) => tool.name === 'explain_three_body_problem').execute({}); assert.equal(r.points.length, 5); assert.equal(r.timeUntilCopiesPart.length, 4); });

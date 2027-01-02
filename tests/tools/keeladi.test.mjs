import test from 'node:test';
import assert from 'node:assert/strict';
import { FEET, FINDS, FOOT, LAYERS, SOURCES, foot, footOf, mainLayer } from '../../assets/tools/keeladi-finds.mjs';
import { tools } from '../../assets/js/webmcp.mjs';

test('every find has a source and lands in exactly one foot, in order', () => {
  const all = Array.from({ length: FEET }, (_, i) => foot(i + 1)).flatMap((f) => { for (const find of f.finds) assert.ok(find.depth >= f.from - 1e-9 && find.depth < f.to); return f.finds; });
  assert.deepEqual(all, FINDS); assert.deepEqual(FINDS.map((f) => f.depth), FINDS.map((f) => f.depth).sort((a, b) => a - b)); for (const find of FINDS) assert.match(SOURCES[find.source].url, /^https:/);
});
test('inscribed sherds in trench YC1 sit in the layers the paper puts them in', () => {
  const layer = (depth) => LAYERS.find((l) => depth < l.to).name; assert.equal(layer(1.6), 'Layer 4'); assert.equal(layer(2.16), 'Layer 4'); assert.equal(layer(2.36), 'Layer 5'); assert.equal(layer(1.02), 'Layer 2'); assert.equal(LAYERS.at(-1).to, 4);
});
test('the soil note names the layer that fills the foot', () => { const at = (n) => mainLayer(foot(n).from, foot(n).to)?.name; assert.equal(at(4), 'Layer 2'); assert.equal(at(5), 'Layer 3'); assert.equal(at(11), 'Layer 7'); assert.equal(at(13), 'Layer 8'); assert.equal(at(14), undefined); });
test('feet convert properly', () => { assert.equal(footOf(.15), 1); assert.equal(footOf(3.53), 12); assert.equal(foot(1).to, FOOT); assert.throws(() => foot(0), RangeError); assert.throws(() => foot(15), RangeError); });
test('the WebMCP action answers for one foot or all', async () => {
  const run = (input) => tools.find((tool) => tool.name === 'get_keeladi_finds_by_depth').execute(input); const one = await run({ foot: 12 }); assert.match(one.feet[0].finds[0].carbonDate, /6th century BCE/); assert.equal((await run({})).feet.length, FEET); await assert.rejects(run({ foot: 20 }), RangeError);
});

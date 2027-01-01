// Natural selection with one trait: a shade from 0 (pale) to 1 (dark). Nothing here aims for a match.
export const PLACES = { sand: { name: 'Pale sand', shade: .1 }, moss: { name: 'Mossy ground', shade: .5 }, bark: { name: 'Dark bark', shade: .9 } };
export const CROWD = 24; export const MEAL = 12;
const clamp = (n) => Math.min(1, Math.max(0, n));
export const founders = (random = Math.random) => Array.from({ length: CROWD }, (_, i) => clamp((i + random()) / CROWD)).sort(() => random() - .5);
// Each survivor lives on and has one young. Young look like their parent, give or take a little.
export function breed(survivors, { vary = true, random = Math.random } = {}) {
  return survivors.flatMap((shade) => [shade, vary ? clamp(shade + (random() + random() + random() - 1.5) * .3) : shade]);
}
// A bird that mostly takes whatever stands out. Returns the indexes it eats.
export function hunt(crowd, place, random = Math.random, meal = MEAL) {
  const left = crowd.map((shade, i) => ({ i, pull: .03 + Math.abs(shade - place) ** 1.5 })); const eaten = [];
  while (eaten.length < meal && left.length) { let pick = random() * left.reduce((sum, one) => sum + one.pull, 0); let n = 0; while (n < left.length - 1 && (pick -= left[n].pull) > 0) n++; eaten.push(left.splice(n, 1)[0].i); }
  return eaten;
}
// 100 is a perfect match with the ground.
export const match = (crowd, place) => Math.round(100 * (1 - crowd.reduce((sum, shade) => sum + Math.abs(shade - place), 0) / crowd.length));
export function evolve({ place, rounds, vary = true, crowd, random = Math.random }) {
  let now = crowd || founders(random); const matches = [match(now, place)];
  for (let i = 0; i < rounds; i++) { const eaten = new Set(hunt(now, place, random)); now = breed(now.filter((_, n) => !eaten.has(n)), { vary, random }); matches.push(match(now, place)); }
  return { crowd: now, matches };
}

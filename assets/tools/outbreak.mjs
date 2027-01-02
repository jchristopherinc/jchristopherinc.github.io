import { PEOPLE, DISEASES, WELL, SAFE, ILL, OVER, needed, seed, spread, count } from './epidemic.mjs';
import { $, text, calm, guess, slide, pick } from './guess.mjs';

const canvas = $('ob-town'); const ctx = canvas.getContext('2d'); const COLUMNS = 40; const COLOURS = { [WELL]: '#fff', [SAFE]: '#23265c', [ILL]: '#ff3d24', [OVER]: '#c77aa0' };
let disease = DISEASES.measles; let town = []; let fresh = new Set(); let round = 0; let timer = 0; let history = [];
function draw(pulse = 0) {
  const d = Math.min(2, devicePixelRatio || 1); const r = canvas.getBoundingClientRect(); if (!r.width) return; const w = Math.round(r.width * d); if (canvas.width !== w) { canvas.width = w; canvas.height = Math.round(w * 25 / 40); }
  const cell = w / COLUMNS; ctx.clearRect(0, 0, w, canvas.height); town.forEach((state, i) => { ctx.fillStyle = COLOURS[state]; ctx.beginPath(); ctx.arc((i % COLUMNS + .5) * cell, (Math.floor(i / COLUMNS) + .5) * cell, cell * (fresh.has(i) ? .38 + pulse * .22 : .36), 0, 7); ctx.fill(); });
  const c = $('ob-curve'); const high = Math.max(20, ...history); c.setAttribute('d', history.length > 1 ? `M${history.map((n, i) => `${(i / Math.max(12, history.length - 1) * 600).toFixed(1)} ${(76 - n / high * 70).toFixed(1)}`).join('L')}` : 'M0 76h1');
}
function pulse() { if (calm) { draw(); return; } const start = performance.now(); const step = (now) => { const t = Math.min(1, (now - start) / 380); draw(1 - t); if (t < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }
function show() {
  const ill = count(town, ILL); const over = count(town, OVER); text('ob-big', ill ? `${ill} ${ill === 1 ? 'person is' : 'people are'} ill` : `${over} ${over === 1 ? 'person' : 'people'} caught it`); text('ob-round', `Round ${round}`);
  text('ob-caught', `${over + ill} of ${PEOPLE - count(town, SAFE)}`); const need = Math.ceil(needed(disease.r0) * 100); text('ob-need', `About ${need}%`); text('ob-each', disease.r0 === 1.3 ? '1.3 others' : `${disease.r0} others`);
}
function finish() {
  timer = 0; text('ob-go', 'Run it again'); const over = count(town, OVER); const open = PEOPLE - count(town, SAFE); const share = vaccinated.value / 100; const need = needed(disease.r0); const big = over > open * .3 && over > 30;
  const close = need - share < .15; const caught = `${over} of the ${open} people without a vaccine caught it.`; text('ob-say', !open ? 'Everyone’s vaccinated, so nobody fell ill in the first place.' : share >= need ? `${over <= 30 ? 'It fizzled out.' : 'It spread a bit, then ran out of people.'} ${share > .5 ? 'Most' : 'Enough'} of the people it reached were vaccinated${share > .5 ? ', so' : ' that'} it kept hitting dead ends. ${open - over} people who weren’t vaccinated stayed well too.` : big ? `${caught} ${close ? 'You’re close. Nudge the slider up a little and run it again.' : 'Move the slider up and run it again.'}` : over > 30 ? `${caught} It spread slowly and burned out. ${close ? 'You’re close. A few more vaccinations would stop it sooner.' : 'Run it again and it could go further.'}` : 'You got lucky. At this level it can die out early by chance, or take off. Run it again and see.');
}
function tick() { const before = town; town = spread(town, disease.r0); round++; fresh = new Set(town.flatMap((s, i) => s === ILL && before[i] !== ILL ? [i] : [])); history.push(count(town, ILL)); show(); pulse(); if (count(town, ILL)) timer = setTimeout(tick, calm ? 250 : 650); else finish(); }
function reset() { clearTimeout(timer); timer = 0; town = seed({ vaccinated: vaccinated.value / 100 }); round = 0; fresh = new Set(); history = [count(town, ILL)]; text('ob-say', ''); text('ob-go', 'Start'); show(); draw(); }
function run() { reset(); text('ob-go', 'Spreading'); timer = setTimeout(tick, 500); }
const vaccinated = slide('ob-vaccinated', (v) => `${v}%`, reset);
pick('ob-disease', (value) => { disease = DISEASES[value]; run(); }); $('ob-go').addEventListener('click', () => { if (!timer) run(); }); $('ob-vaccinated').addEventListener('change', run);
new ResizeObserver(() => draw()).observe(canvas); reset();
guess(['About half', 'About three in four', 'About 95 in 100'], 2, run);

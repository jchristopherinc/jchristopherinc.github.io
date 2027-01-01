import { advance, energy, escaped, gap, nudged, partingTime } from './gravity.mjs';
import { SCENES, NUDGES, lessons } from './three-body-lessons.mjs';

const $ = (id) => document.getElementById(id); const text = (id, value) => { $(id).textContent = value; };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const COLOURS = ['#ff6b57', '#ffe07a', '#7be0b6']; const TRAIL = 420; const STEP = 1 / 60;
const canvas = $('tb-sky'); const ctx = canvas.getContext('2d');
const guesses = {}; const parted = new Map();
let at = 0; let start = SCENES.pair; let stars = start; let twins = null; let trails = []; let clock = 0; let playing = false; let frame = 0; let last = 0; let owed = 0; let zoom = 1.6; let ended = false; let before = 0; let apartAt = 0; let nudge = 1; let grabbed = -1;

const lesson = () => lessons[at]; const open = () => lesson().own || guesses[lesson().id] !== undefined;
function size() { const r = canvas.getBoundingClientRect(); const d = Math.min(2, devicePixelRatio || 1); canvas.width = Math.round(r.width * d); canvas.height = Math.round(r.height * d); draw(); }
function place(x, y) { const k = Math.min(canvas.width, canvas.height) / 2 / zoom; return [canvas.width / 2 + x * k, canvas.height / 2 - y * k]; }
function draw() {
  const d = canvas.width / Math.max(1, canvas.getBoundingClientRect().width); ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.lineCap = 'round';
  trails.forEach((trail, i) => {
    ctx.strokeStyle = COLOURS[i % 3]; ctx.lineWidth = (i < stars.length ? 3 : 1.5) * d; const pieces = 14; // Older pieces are fainter.
    for (let p = 0; p < pieces; p++) { const from = Math.floor(trail.length * p / pieces); const to = Math.min(trail.length - 1, Math.floor(trail.length * (p + 1) / pieces)); if (to <= from) continue; ctx.globalAlpha = .08 + .6 * (p + 1) / pieces; ctx.beginPath(); for (let n = from; n <= to; n++) ctx.lineTo(...place(...trail[n])); ctx.stroke(); }
  });
  ctx.globalAlpha = 1;
  if (twins) twins.forEach((star, i) => { ctx.beginPath(); ctx.arc(...place(star[0], star[1]), 13 * d, 0, 7); ctx.strokeStyle = COLOURS[i]; ctx.lineWidth = 3 * d; ctx.stroke(); });
  stars.forEach((star, i) => { ctx.beginPath(); ctx.arc(...place(star[0], star[1]), 10 * d, 0, 7); ctx.fillStyle = COLOURS[i]; ctx.fill(); });
}
function reset(bodies = start) {
  start = bodies; stars = bodies.map((b) => [...b]); twins = lesson().nudge && open() ? nudged(stars, NUDGES[nudge][0]) : null; trails = [...stars, ...(twins || [])].map(() => []);
  clock = 0; owed = 0; ended = false; apartAt = 0; before = energy(stars); zoom = 1.6; pause(); status(); draw();
}
function status(message) {
  text('tb-clock', `${clock.toFixed(1)} s`);
  text('tb-status', message || (twins ? apartAt ? `The copies parted after ${apartAt.toFixed(1)} seconds.` : clock ? 'Still matching…' : 'The hollow stars are the copy.' : ''));
}
function tick() {
  stars = advance(stars, STEP); if (twins) twins = advance(twins, STEP); clock += STEP;
  [...stars, ...(twins || [])].forEach((b, i) => { trails[i].push([b[0], b[1]]); if (trails[i].length > TRAIL) trails[i].shift(); });
  if (twins && !apartAt && gap(stars, twins) > .5) apartAt = clock;
  if (Math.abs(energy(stars) - before) > Math.max(.01, Math.abs(before) * .01)) return finish('Two stars passed so close that this simulation can’t be trusted any more. Try another start.');
  const gone = escaped(stars); if (gone >= 0) return finish(`The ${['coral', 'yellow', 'green'][gone]} star has been thrown out. The other two keep each other.`);
  return true;
}
function finish(message) { ended = true; pause(); status(message); return false; }
function loop(now) {
  if (!playing) return; owed += Math.min(.05, (now - last) / 1000) * (lesson().speed || 1); last = now;
  while (owed >= STEP && playing) { owed -= STEP; if (!tick()) break; }
  const reach = Math.max(...stars.map((b) => Math.hypot(b[0], b[1]))); zoom += (Math.min(7, Math.max(1.6, reach * 1.15)) - zoom) * .05;
  draw(); if (!ended) status(); if (playing) frame = requestAnimationFrame(loop);
}
function play() { if (ended) reset(); playing = true; last = performance.now(); frame = requestAnimationFrame(loop); text('tb-play', 'Pause'); }
function pause() { playing = false; cancelAnimationFrame(frame); text('tb-play', ended ? 'Play again' : 'Play'); }

function bars() {
  if (!parted.size) for (const [by] of NUDGES) parted.set(by, partingTime(SCENES.tangle, by));
  const most = Math.max(...parted.values());
  $('tb-bars').replaceChildren(...NUDGES.map(([by, words], i) => {
    const button = document.createElement('button'); button.type = 'button'; button.setAttribute('aria-pressed', String(i === nudge)); button.style.setProperty('--long', `${parted.get(by) / most * 100}%`);
    const name = document.createElement('span'); name.textContent = `Nudged by ${words}`; const time = document.createElement('b'); time.textContent = `${parted.get(by).toFixed(1)} s`; button.append(name, time);
    button.addEventListener('click', () => { nudge = i; reset(); for (const other of $('tb-bars').children) other.setAttribute('aria-pressed', String(other === button)); if (!calm) play(); }); return button;
  }));
}
function show() {
  const step = lesson(); const known = open();
  [...$('tb-steps').children].forEach((item, i) => { const button = item.firstChild; if (i === at) button.setAttribute('aria-current', 'step'); else button.removeAttribute('aria-current'); button.classList.toggle('is-done', guesses[lessons[i].id] !== undefined); });
  document.querySelector('.tool__grid--sky').classList.toggle('is-open', known); $('tb-guess').hidden = known; $('tb-answer').hidden = !known; $('tb-bars').hidden = !(step.nudge && known); $('tb-controls').hidden = !known; $('tb-shuffle').hidden = !step.own; canvas.classList.toggle('is-own', Boolean(step.own));
  if (!known) {
    text('tb-ask', step.ask);
    $('tb-options').replaceChildren(...step.options.map((option, i) => { const button = document.createElement('button'); button.type = 'button'; button.textContent = option; button.addEventListener('click', () => { guesses[step.id] = i; show(); $('tb-title').focus({ preventScroll: true }); if (innerWidth <= 900) document.querySelector('.sky').scrollIntoView({ block: 'center' }); if (!calm) play(); }); return button; }));
  } else {
    const right = guesses[step.id] === step.right; $('tb-mark').hidden = Boolean(step.own); text('tb-mark', right ? 'You guessed it.' : `Not quite. ${step.options?.[step.right]}.`);
    text('tb-title', step.title); text('tb-say', step.say); $('tb-source').hidden = !step.url; if (step.url) { $('tb-source').href = step.url; text('tb-source', `Source: ${step.source}`); }
    const asked = lessons.filter((item) => item.ask); const done = asked.every((item) => guesses[item.id] !== undefined);
    $('tb-score').hidden = !(step.own && done); if (done) text('tb-score', `You guessed ${asked.filter((item) => guesses[item.id] === item.right).length} of ${asked.length} right.`);
    if (step.nudge) bars();
  }
  $('tb-next').hidden = !known || at === lessons.length - 1; if (at < lessons.length - 1) text('tb-next', `Next: ${lessons[at + 1].name}`);
  reset(SCENES[step.scene]);
}
function go(n) { at = n; show(); }
lessons.forEach((step, i) => { const item = document.createElement('li'); const button = document.createElement('button'); button.type = 'button'; button.textContent = step.name; button.addEventListener('click', () => go(i)); item.append(button); $('tb-steps').append(item); });
$('tb-next').addEventListener('click', () => { go(at + 1); const heading = open() ? $('tb-title') : $('tb-ask'); heading.focus({ preventScroll: true }); $('tb-steps').scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); });
$('tb-play').addEventListener('click', () => { if (playing) pause(); else play(); });
$('tb-restart').addEventListener('click', () => { reset(); });

/* Your turn: each star starts with a push sideways, and the total push is zero so the group stays in view. */
function settle(places) {
  const middle = [0, 1].map((n) => places.reduce((sum, p) => sum + p[n], 0) / 3);
  const bodies = places.map(([x, y]) => { const dx = x - middle[0]; const dy = y - middle[1]; const r = Math.max(.2, Math.hypot(dx, dy)); const v = .5 / Math.sqrt(r); return [dx, dy, -dy / r * v, dx / r * v, 1]; });
  const drift = [2, 3].map((n) => bodies.reduce((sum, b) => sum + b[n], 0) / 3); return bodies.map((b) => [b[0], b[1], b[2] - drift[0], b[3] - drift[1], 1]);
}
const spot = (event) => { const r = canvas.getBoundingClientRect(); const k = Math.min(r.width, r.height) / 2 / zoom; return [(event.clientX - r.left - r.width / 2) / k, -(event.clientY - r.top - r.height / 2) / k]; };
canvas.addEventListener('pointerdown', (event) => {
  if (!lesson().own) return; const [x, y] = spot(event); const near = stars.map((b) => Math.hypot(b[0] - x, b[1] - y)); const best = near.indexOf(Math.min(...near)); if (near[best] > zoom * .2) return;
  pause(); grabbed = best; canvas.setPointerCapture(event.pointerId); trails = stars.map(() => []); event.preventDefault();
});
canvas.addEventListener('pointermove', (event) => {
  if (grabbed < 0) return; const r = canvas.getBoundingClientRect(); const k = Math.min(r.width, r.height) / 2 / zoom; const [x, y] = spot(event); const wide = r.width / 2 / k * .92; const high = r.height / 2 / k * .92;
  stars[grabbed][0] = Math.min(wide, Math.max(-wide, x)); stars[grabbed][1] = Math.min(high, Math.max(-high, y)); draw();
});
for (const name of ['pointerup', 'pointercancel']) canvas.addEventListener(name, () => {
  if (grabbed < 0) return; grabbed = -1;
  if (Math.min(...[[0, 1], [0, 2], [1, 2]].map(([i, j]) => Math.hypot(stars[i][0] - stars[j][0], stars[i][1] - stars[j][1]))) < .15) { reset(); status('Too close together. Give them some room.'); return; }
  reset(settle(stars)); status('Ready. Press play.');
});
$('tb-shuffle').addEventListener('click', () => { const turn = Math.random() * 7; reset(settle([0, 1, 2].map((i) => { const a = turn + i * 2.1 + (Math.random() - .5); const r = .5 + Math.random() * .9; return [Math.cos(a) * r, Math.sin(a) * r]; }))); if (!calm) play(); });
new ResizeObserver(size).observe(canvas);
document.addEventListener('visibilitychange', () => { last = performance.now(); });
show(); size();

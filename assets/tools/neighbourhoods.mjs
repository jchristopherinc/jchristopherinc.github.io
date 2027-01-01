import { SIDE, settle, around, content, move, summary } from './neighbours.mjs';
import { $, text, calm, guess } from './guess.mjs';

const canvas = $('nb-town'); const ctx = canvas.getContext('2d'); const LIMIT = .9; const MOST = 3000;
let town = settle(); let playing = false; let frame = 0; let last = 0; let owed = 0; let ran = 0; let moves = 0; let since = 0; let before = 0; let picked = -1;
const rule = () => ({ want: Number($('nb-want').value) / 100, limit: $('nb-variety').checked ? LIMIT : 1 }); const percent = (n) => `${Math.round(n * 100)}%`;

function draw() {
  const width = canvas.getBoundingClientRect().width; if (!width) return; const d = Math.min(2, devicePixelRatio || 1); const size = Math.round(width * d); if (canvas.width !== size) canvas.width = canvas.height = size;
  const c = size / SIDE; const r = rule(); ctx.clearRect(0, 0, size, size);
  town.forEach((who, i) => {
    const x = i % SIDE * c; const y = Math.floor(i / SIDE) * c; if (i === picked) { ctx.fillStyle = '#fff'; ctx.fillRect(x, y, c, c); } if (!who) return; const fine = content(around(town, i), r); const gap = c * (fine ? .1 : .2); const w = c - gap * 2;
    ctx.beginPath(); if (who === 1) ctx.arc(x + c / 2, y + c / 2, w / 2, 0, 7); else ctx.roundRect(x + gap, y + gap, w, w, c * .12); ctx.fillStyle = ctx.strokeStyle = who === 1 ? '#d8402c' : '#17183b'; ctx.lineWidth = c * .14; if (fine) ctx.fill(); else ctx.stroke();
  });
}
function look() {
  if (picked < 0 || !town[picked]) { text('nb-who', picked < 0 ? 'Tap anyone to see how they feel.' : 'An empty home.'); return; }
  const near = around(town, picked); const r = rule(); const who = town[picked] === 1 ? 'circle' : 'square'; text('nb-who', near.all ? `This ${who} has ${near.all} neighbour${near.all === 1 ? '' : 's'}, and ${near.alike} ${near.alike === 1 ? 'is a' : 'are'} ${who}${near.alike === 1 ? '' : 's'}. ${content(near, r) ? 'Content.' : near.alike / near.all < r.want ? 'Wants to move: too few alike.' : 'Wants to move: too few who differ.'}` : `This ${who} has no neighbours, so no complaints.`);
}
function show() { const s = summary(town, rule()); text('nb-big', `${percent(s.alike)} of neighbours are alike`); text('nb-unhappy', String(s.unhappy)); text('nb-only', percent(s.onlyOwn)); text('nb-moves', moves.toLocaleString('en-IN')); look(); draw(); return s; }
function label() { text('nb-play', playing ? 'Pause' : moves ? 'Let them move again' : 'Let them move'); }
function pause() { playing = false; cancelAnimationFrame(frame); label(); }
function finish() {
  pause(); const r = rule(); const s = show(); const { want, limit } = r; text('nb-done', s.unhappy ? `Stopped after ${since.toLocaleString('en-IN')} moves. ${s.unhappy} people still want to move.` : 'Everyone is content, so nobody moves.');
  if (limit < 1 && s.alike < before - .03) { text('gs-title', 'A little variety goes a long way'); text('nb-say', `Now they also want at least one neighbour who’s different. That alone took them from ${percent(before)} alike to ${percent(s.alike)}.`); }
  else if (limit === 1 && s.alike > want + .15 && s.alike > before + .03) { text('gs-title', 'Nobody asked for this'); text('nb-say', `Each person was happy with just ${percent(want)} like them. Together they ended up with ${percent(s.alike)}. One person’s move tips the balance for the neighbours they leave and the ones they join, so they move too.${want <= .5 ? ' Now switch on “They like some variety too”.' : ''}`); }
}
function step(n) { for (let i = 0; i < n; i++) { const next = since < MOST && move(town, rule()); if (!next) return false; town = next.town; if (picked === next.from) picked = next.to; moves++; since++; } return true; }
function loop(now) { if (!playing) return; const dt = Math.min(.1, (now - last) / 1000); last = now; ran += dt; owed += dt * (12 + 6 * ran + 4 * ran * ran); const due = Math.floor(owed); owed -= due; const more = step(due); show(); if (more) frame = requestAnimationFrame(loop); else finish(); }
function play() { before = summary(town, rule()).alike; since = 0; ran = 0; owed = 0; text('nb-done', ''); if (calm) { step(Infinity); finish(); return; } playing = true; last = performance.now(); label(); frame = requestAnimationFrame(loop); }
function mix() {
  town = settle(); moves = 0; picked = -1; pause(); text('nb-done', ''); text('gs-title', 'Everyone starts mixed'); text('nb-say', 'Circles and squares live side by side. Hollow ones are unhappy, because too few of their neighbours are like them. Let them move, one at a time, to an empty home that suits them.'); show();
}
const want = $('nb-want'); const paint = () => { want.style.setProperty('--at', `${(want.value - want.min) / (want.max - want.min) * 100}%`); text('nb-want-now', `${want.value}%`); };
const changed = () => { paint(); text('nb-done', ''); if (playing) { since = 0; before = summary(town, rule()).alike; } show(); }; want.addEventListener('input', changed); $('nb-variety').addEventListener('change', changed); paint();
$('nb-play').addEventListener('click', () => { if (playing) pause(); else play(); }); $('nb-mix').addEventListener('click', mix);
canvas.addEventListener('click', (event) => { const r = canvas.getBoundingClientRect(); const at = (n) => Math.min(SIDE - 1, Math.max(0, Math.floor(n * SIDE))); picked = at((event.clientY - r.top) / r.height) * SIDE + at((event.clientX - r.left) / r.width); look(); draw(); });
new ResizeObserver(draw).observe(canvas);
guess(['They stay nicely mixed', 'They split into separate areas', 'They never stop moving'], 1, mix);

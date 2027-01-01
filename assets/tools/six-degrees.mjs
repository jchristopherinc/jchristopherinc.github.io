import { PEOPLE, NEAR, ring, befriend, reach, chain, apart } from './small-world.mjs';
import { $, text, guess } from './guess.mjs';

const MOST = 300; const YOU = 0; const canvas = $('sd-ring'); const ctx = canvas.getContext('2d');
let friends = ring(); let extra = []; let target = PEOPLE / 2; let path = []; let history = []; let ready = false;
const steps = (n) => `${n} step${n === 1 ? '' : 's'}`;

function place(i, size) { const a = i / PEOPLE * Math.PI * 2 - Math.PI / 2; const r = size * .455; return [size / 2 + Math.cos(a) * r, size / 2 + Math.sin(a) * r]; }
function draw() {
  const width = canvas.getBoundingClientRect().width; if (!width) return; const d = Math.min(2, devicePixelRatio || 1); const size = Math.round(width * d); if (canvas.width !== size) canvas.width = canvas.height = size;
  ctx.clearRect(0, 0, size, size); ctx.lineCap = ctx.lineJoin = 'round';
  ctx.strokeStyle = '#17183b'; ctx.globalAlpha = Math.max(.14, .5 - extra.length / 400); ctx.lineWidth = 1.5 * d; ctx.beginPath(); for (const [a, b] of extra) { ctx.moveTo(...place(a, size)); ctx.lineTo(...place(b, size)); } ctx.stroke(); ctx.globalAlpha = 1;
  ctx.fillStyle = '#17183b'; for (let i = 0; i < PEOPLE; i++) { const [x, y] = place(i, size); ctx.beginPath(); ctx.arc(x, y, size * .0024, 0, 7); ctx.fill(); }
  for (const [colour, wide] of [['#fff', 8], ['#ff6b57', 4.5]]) { ctx.strokeStyle = colour; ctx.lineWidth = wide * d; ctx.beginPath(); path.forEach((i, n) => ctx[n ? 'lineTo' : 'moveTo'](...place(i, size))); ctx.stroke(); }
  for (const i of path) { const [x, y] = place(i, size); const end = i === YOU || i === target; ctx.beginPath(); ctx.arc(x, y, (end ? 10 : 4) * d, 0, 7); ctx.fillStyle = end ? (i === YOU ? '#ff6b57' : '#ffe07a') : '#fff'; ctx.fill(); ctx.strokeStyle = '#17183b'; ctx.lineWidth = (end ? 3 : 1.5) * d; ctx.stroke(); }
}
function chart() {
  const top = history[0][1]; const at = ([n, s]) => `${(n / Math.max(50, extra.length) * 300).toFixed(1)},${(90 - s / top * 84).toFixed(1)}`;
  $('sd-line').setAttribute('points', history.map(at).join(' ')); const [x, y] = at(history.at(-1)).split(','); $('sd-dot').setAttribute('d', `M${x} ${y}h0`); text('sd-most', `${Math.max(50, extra.length)} random friendships`);
}
function trace() { path = chain(reach(friends, YOU), target); text('sd-chain', `You to person ${target + 1}: ${steps(path.length - 1)}`); draw(); }
function show() {
  const now = history.at(-1)[1]; text('sd-big', `${now.toFixed(now < 10 ? 1 : 0)} steps apart, on average`); text('sd-count', String(extra.length)); trace(); chart();
  for (const id of ['sd-one', 'sd-ten']) $(id).disabled = extra.length >= MOST;
}
function add(count) {
  for (let i = 0; i < count && extra.length < MOST; i++) { extra.push(befriend(friends)); if (count > 1 && i < count - 1 && extra.length <= 20) history.push([extra.length, apart(friends)]); }
  history.push([extra.length, apart(friends)]); show(); explain();
}
function explain() {
  const n = extra.length; const [, first] = history[0]; const [, now] = history.at(-1); if (n < 10) return;
  text('gs-title', n < 50 ? 'The world just shrank' : 'A small world');
  text('sd-say', n < 50 ? `${n} random friendships among 1,000 people, and the average fell from ${Math.round(first)} steps to ${Math.round(now)}. You don’t need to know anyone far away. You only need to know someone who knows someone who does.` : `From ${Math.round(first)} steps to ${now.toFixed(1)}. Look at the curve: the first few friendships did most of the work. And everyone still has the ten neighbours they started with.`);
}
function restart() {
  friends = ring(); extra = []; target = PEOPLE / 2; history = [[0, apart(friends)]]; text('gs-title', 'Nobody knows anyone far away');
  text('sd-say', `Each of these 1,000 people knows the ${NEAR} nearest on each side. To get a message across the circle, it has to shuffle all the way round. Now add a friendship between two random people.`); show();
}
canvas.addEventListener('click', (event) => { const r = canvas.getBoundingClientRect(); const a = Math.atan2(event.clientY - r.top - r.height / 2, event.clientX - r.left - r.width / 2) + Math.PI / 2; const i = (Math.round(a / (Math.PI * 2) * PEOPLE) + PEOPLE) % PEOPLE; if (i !== YOU) { target = i; trace(); } });
$('sd-who').addEventListener('click', () => { target = 1 + Math.floor(Math.random() * (PEOPLE - 1)); trace(); });
$('sd-one').addEventListener('click', () => add(1)); $('sd-ten').addEventListener('click', () => add(10)); $('sd-restart').addEventListener('click', restart);
new ResizeObserver(() => { if (ready) draw(); }).observe(canvas);
guess(['Barely. 20 is nothing among 1,000', 'By about three quarters', 'To one step each'], 1, () => { ready = true; restart(); });

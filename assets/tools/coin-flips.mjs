import { PEOPLE, START, town, round, summary } from './fortunes.mjs';
import { $, text, calm, guess } from './guess.mjs';

const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }); const YOU = 0; const STOP = 300; const PACE = 12;
const canvas = $('cf-bars'); const ctx = canvas.getContext('2d'); let money = town(); let rounds = 0; let playing = false; let frame = 0; let last = 0; let owed = 0; let top = 300; let tax = 0; let winner = -1; let until = STOP; let taxed = false;
const nth = (n) => `${n}${n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'}`;

function draw() {
  const d = Math.min(2, devicePixelRatio || 1); const r = canvas.getBoundingClientRect(); if (!r.width) return; if (canvas.width !== Math.round(r.width * d)) { canvas.width = Math.round(r.width * d); canvas.height = Math.round(r.height * d); }
  const order = money.map((m, i) => [m, i]).sort((a, b) => a[0] - b[0]); const w = canvas.width / PEOPLE; const h = canvas.height; ctx.clearRect(0, 0, canvas.width, h);
  order.forEach(([m, i], at) => { const tall = Math.max(3 * d, m / top * h); ctx.fillStyle = i === YOU ? '#ff6b57' : '#17183b'; ctx.beginPath(); ctx.roundRect(at * w + w * .12, h - tall, w * .76, tall, [Math.min(w * .38, tall), Math.min(w * .38, tall), 0, 0]); ctx.fill(); if (i === YOU) { ctx.beginPath(); ctx.moveTo(at * w + w / 2, h - tall - 5 * d); ctx.lineTo(at * w + w / 2 - 7 * d, h - tall - 17 * d); ctx.lineTo(at * w + w / 2 + 7 * d, h - tall - 17 * d); ctx.fill(); } });
  const line = h - START / top * h; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2 * d; ctx.setLineDash([7 * d, 7 * d]); ctx.beginPath(); ctx.moveTo(0, line); ctx.lineTo(canvas.width, line); ctx.stroke(); ctx.setLineDash([]);
}
function show() {
  const s = summary(money); const place = money.filter((m) => m > money[YOU]).length + 1;
  text('cf-big', rounds ? `Ten people hold ${Math.round(s.topTen * 100)}% of the money` : 'Everyone has ₹100'); text('cf-round', `Round ${rounds}`);
  text('cf-you', rounds ? `${rupees.format(money[YOU])}, ${nth(place)} of 100` : rupees.format(START)); text('cf-rich', rupees.format(s.richest)); text('cf-poor', String(s.nearlyBroke)); draw();
}
function pause() { playing = false; cancelAnimationFrame(frame); text('cf-play', rounds >= until ? 'Keep going' : rounds ? 'Carry on' : 'Start betting'); }
function finish() {
  pause(); const richest = money.indexOf(Math.max(...money)); const s = summary(money); const who = richest === YOU ? 'You came out on top' : `Person ${richest + 1} came out on top`;
  text('cf-say2', tax ? `With a ${tax * 100}% tax shared out equally after each round, the top ten hold ${Math.round(s.topTen * 100)}%. The luck is the same. It just can’t pile up forever.` : `${who}${winner >= 0 && winner !== richest ? `, and last time it was ${winner === YOU ? 'you' : `person ${winner + 1}`}. Same rules, different luck.` : '. They weren’t smarter. Every flip was fair.'}`); winner = richest;
}
function step(n) { for (let i = 0; i < n && rounds < until; i++) { money = round(money, { share: Number($('cf-share').value) / 100, tax }); rounds++; } }
function loop(now) {
  if (!playing) return; owed += Math.min(.1, (now - last) / 1000) * PACE; last = now; const due = Math.floor(owed); owed -= due; step(due);
  top += (Math.max(300, Math.max(...money) * 1.12) - top) * .12; show(); if (rounds >= until) finish(); else frame = requestAnimationFrame(loop);
}
function play() { if (rounds >= until) until = rounds + STOP; text('cf-say2', ''); if (calm) { step(STOP); top = Math.max(300, Math.max(...money) * 1.12); show(); finish(); return; } playing = true; last = performance.now(); frame = requestAnimationFrame(loop); text('cf-play', 'Pause'); }
function restart() { money = town(); rounds = 0; until = STOP; top = 300; owed = 0; pause(); text('cf-say2', ''); show(); }
$('cf-play').addEventListener('click', () => { if (playing) pause(); else play(); });
$('cf-new').addEventListener('click', () => { restart(); play(); });
const range = $('cf-share'); const paint = () => { range.style.setProperty('--at', `${(range.value - range.min) / (range.max - range.min) * 100}%`); text('cf-share-now', `${range.value}%`); }; range.addEventListener('input', paint); paint();
$('cf-tax').addEventListener('click', (event) => { const button = event.target.closest('button'); if (!button) return; tax = Number(button.dataset.tax); for (const other of $('cf-tax').children) other.setAttribute('aria-pressed', String(other === button)); if (tax && !taxed) taxed = true; if (!playing && rounds) play(); });
new ResizeObserver(() => { canvas.width = 0; draw(); }).observe(canvas);
guess(['Roughly the same as they started', 'A few people have most of it', 'The best players have it'], 1, () => { show(); play(); });

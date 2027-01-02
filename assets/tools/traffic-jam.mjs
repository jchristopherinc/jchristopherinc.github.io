import { LENGTH, STEP, road, drive, pace } from './ring-road.mjs';
import { $, text, calm as still, guess, slide } from './guess.mjs';

const ring = $('tj-ring'); const strip = $('tj-strip'); const ctx = ring.getContext('2d'); const sctx = strip.getContext('2d'); const YOU = 0; const ROWS = 60; const FAST = 4; // four seconds on the road for each one you watch
let cars = []; let time = 0; let braking = 0; let gentle = false; let playing = false; let frame = 0; let last = 0; let owed = 0; let rows = []; let sampled = 0; let said = ''; let jammed = false; let waving = false;
// Nobody spaces themselves perfectly, so every car starts up to 80 cm out of place.
const start = (n) => road(n).map((car) => ({ ...car, at: (car.at + (Math.random() - .5) * 1.6 + LENGTH) % LENGTH }));
const colour = (speed) => { const k = speed * 3.6; return k < 6 ? '#ff6b57' : k < 15 ? '#ffb0d6' : k < 22 ? '#ffe07a' : '#7be0b6'; };
function size(canvas) { const d = Math.min(2, devicePixelRatio || 1); const r = canvas.getBoundingClientRect(); const w = Math.round(r.width * d); const h = Math.round(r.height * d); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } return d; }
function draw() {
  size(ring); const w = ring.width; if (!w) return; const c = w / 2; const r = w * .395; const unit = 2 * Math.PI * r / LENGTH; ctx.clearRect(0, 0, w, w);
  ctx.strokeStyle = '#3d4080'; ctx.lineWidth = w * .115; ctx.beginPath(); ctx.arc(c, c, r, 0, 7); ctx.stroke();
  cars.forEach((car, i) => {
    const a = car.at / LENGTH * 2 * Math.PI - Math.PI / 2; const long = 4.2 * unit; const wide = w * .05; ctx.save(); ctx.translate(c + Math.cos(a) * r, c + Math.sin(a) * r); ctx.rotate(a + Math.PI / 2);
    ctx.fillStyle = colour(car.speed); ctx.beginPath(); ctx.roundRect(-long / 2, -wide / 2, long, wide, wide * .32); ctx.fill(); ctx.fillStyle = '#17183b'; ctx.beginPath(); ctx.roundRect(long * .05, -wide * .34, long * .2, wide * .68, wide * .1); ctx.fill();
    if (i === YOU) { ctx.strokeStyle = '#fff'; ctx.lineWidth = w * .007; ctx.beginPath(); ctx.roundRect(-long / 2 - w * .008, -wide / 2 - w * .008, long + w * .016, wide + w * .016, wide * .4); ctx.stroke(); }
    ctx.restore();
    if (i === YOU) { ctx.fillStyle = '#fff'; ctx.font = `700 ${Math.round(w * .036)}px Figtree, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('you', c + Math.cos(a) * r * .8, c + Math.sin(a) * r * .8); }
  });
  size(strip); const sw = strip.width; const sh = strip.height; const row = sh / ROWS; sctx.clearRect(0, 0, sw, sh);
  rows.forEach((line, y) => { for (const [at, speed] of line) { sctx.fillStyle = colour(speed); sctx.fillRect(at / LENGTH * sw, y * row, Math.max(2, sw / LENGTH * 4), Math.ceil(row)); } });
}
function show() {
  const p = pace(cars); jammed = p.slowest < (jammed ? 11 : 6); waving = p.slowest < p.average - (waving ? 3 : 5); const big = jammed ? p.stopped ? `${p.stopped} ${p.stopped > 1 ? 'cars have' : 'car has'} almost stopped` : 'Cars are crawling' : waving ? 'A wave is building' : 'Traffic’s flowing'; text('tj-big', big);
  text('tj-average', `${Math.round(p.average)} km/h`); text('tj-slowest', `${Math.round(p.slowest)} km/h`); text('tj-time', `${Math.floor(time / 60)}:${String(Math.floor(time % 60)).padStart(2, '0')} on the road`);
  const jam = jammed; const say = gentle ? (jam ? 'You’ve stopped rushing to close the gap. Give it a minute.' : waving ? 'The wave is shrinking. You leave a gap, and the jam runs out of cars to stop.' : 'You’re holding a steady speed, and everyone behind you gets to as well.') : jam ? 'Nobody crashed and nothing’s in the way. Each driver brakes a little harder than the one in front, so the slowdown grows as it’s passed back. Try driving calmly.' : time > 90 && cars.length < 20 ? 'There’s enough room here to soak up a mistake. Tap the brakes and watch it fade.' : ''; if (say !== said) { said = say; text('tj-say', say); }
}
function move(seconds) { for (let t = 0; t < seconds - 1e-9; t += STEP) { cars = drive(cars, { brake: braking > 0 ? YOU : -1, calm: gentle }); braking -= STEP; time += STEP; if (time - sampled >= 1) { sampled = time; rows.push(cars.map((c) => [c.at, c.speed])); if (rows.length > ROWS) rows.shift(); } } }
function loop(now) { if (!playing) return; owed += Math.min(.1, (now - last) / 1000) * FAST; last = now; const n = Math.floor(owed / STEP); owed -= n * STEP; move(n * STEP); draw(); show(); frame = requestAnimationFrame(loop); }
function play() { if (playing) return; if (still) { move(60); draw(); show(); return; } playing = true; last = performance.now(); text('tj-play', 'Pause'); frame = requestAnimationFrame(loop); }
function pause() { playing = false; cancelAnimationFrame(frame); text('tj-play', still ? 'Next minute' : 'Carry on'); }
function calmly(on) { gentle = on; text('tj-calm', on ? 'Drive like the others' : 'Drive calmly'); }
function restart(n) { cars = start(n); time = 0; sampled = 0; rows = []; braking = 0; jammed = false; waving = false; calmly(false); draw(); show(); }
const number = slide('tj-cars', String, (n) => { restart(n); play(); });
$('tj-play').addEventListener('click', () => playing ? pause() : play()); $('tj-brake').addEventListener('click', () => { braking = 1.5; play(); }); $('tj-calm').addEventListener('click', () => { calmly(!gentle); play(); });
document.addEventListener('visibilitychange', () => { last = performance.now(); }); new ResizeObserver(draw).observe(ring); restart(number.value); if (still) text('tj-play', 'Next minute');
guess(['They keep going round smoothly', 'A jam appears by itself', 'They slowly speed up'], 1, () => { draw(); play(); });

import { LETTERS, TAMIL_YEARS, ROUND_YEARS, shapeIn, path, toBrahmi, toTamil } from './tamil-letters-data.mjs';
import { $, text, say, calm, guess, slide } from './guess.mjs';

let letter = LETTERS[0]; let frame = 0; let soon = 0; const when = (year) => year <= -25 ? `${Math.round(-year / 50) * 50} BCE` : year < 50 ? 'year 1' : `${Math.round(year / 10) * 10} CE`;
function story(year) {
  if (year <= 250) return 'One script, Tamil-Brahmi. Both branches start from this shape.';
  if (year < TAMIL_YEARS[0]) return 'The two hands start to drift apart.';
  if (year < 1250) return 'Now there are two scripts for one language. Vatteluttu, often read as “rounded writing”, was strongest in the far south and Kerala.';
  if (year < ROUND_YEARS[1]) return 'In Tamil country, the other branch has taken over. Kerala keeps the rounded one longer.';
  return year < 1900 ? 'The chart’s last Vatteluttu shape is from the 1600s. The other branch carries on.' : `And this is ${letter.now}, as you’d write it today.`;
}
function show() {
  const year = time.value; $('tl-tamil').setAttribute('d', path(shapeIn(letter, 'tamil', year))); $('tl-round').setAttribute('d', path(shapeIn(letter, 'round', year)));
  $('tl-old').classList.toggle('is-gone', year > ROUND_YEARS[1] + 60); text('tl-year', when(year)); say('tl-say', story(year)); text('tl-today', letter.now); text('tl-sound', letter.say);
}
function stop() { clearTimeout(soon); cancelAnimationFrame(frame); frame = 0; text('tl-play', time.value >= 2000 ? 'Watch again' : 'Play'); }
function play() {
  clearTimeout(soon); cancelAnimationFrame(frame);
  if (time.value >= 2000) time.value = -200; if (calm) { time.value = 2000; show(); stop(); return; } text('tl-play', 'Pause'); let last = performance.now(); let year = time.value;
  const step = (now) => { year = Math.min(2000, year + Math.min(60, now - last) * .3); last = now; time.value = year; show(); if (year < 2000) frame = requestAnimationFrame(step); else stop(); }; frame = requestAnimationFrame(step);
}
function choose(next, replay = true) { letter = next; for (const b of document.querySelectorAll('[data-letter]')) b.setAttribute('aria-pressed', String(b.dataset.letter === letter.now)); if (replay) { stop(); time.value = -200; show(); play(); } else show(); }
const key = (l) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.letter = l.now; b.textContent = l.now; b.setAttribute('aria-label', `${l.now}, ${l.say}`); b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', () => choose(l)); return b; };
function name() {
  const typed = $('tl-name').value.trim(); const tamil = /[a-z]/i.test(typed) ? toTamil(typed) : typed; const old = toBrahmi(tamil);
  text('tl-brahmi', old || '𑀢𑀫𑀺𑀵𑁆\u200c'); text('tl-spelt', old ? tamil : 'தமிழ்'); $('tl-rough').hidden = !/[a-z]/i.test(typed);
}
const time = slide('tl-time', when, () => { stop(); show(); });
$('tl-letters').append(...LETTERS.map(key)); $('tl-play').addEventListener('click', () => frame ? stop() : play()); let typing = 0; $('tl-name').addEventListener('input', () => { clearTimeout(typing); typing = setTimeout(name, 400); }); name(); choose(letter, false);
guess(['க, ka', 'த, tha', 'ர, ra'], 0, () => { show(); soon = setTimeout(play, calm ? 0 : 700); });

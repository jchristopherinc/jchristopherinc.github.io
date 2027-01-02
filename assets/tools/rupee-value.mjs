import { FIRST, LAST, price, buys, needs, between, halved } from './rupee.mjs';
import { $, text, calm, guess, slide } from './guess.mjs';

const money = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: n < 100 && n % 1 > .004 ? 2 : 0, maximumFractionDigits: n < 100 ? 2 : 0 }).format(n); let at = LAST; let frame = 0;
const line = () => { const from = began.value; const top = price(LAST) / price(from); const x = (y) => (y - from) / (LAST - from) * 600; return Array.from({ length: LAST - from + 1 }, (_, i) => `${i ? 'L' : 'M'}${x(from + i).toFixed(1)} ${(150 - price(from + i) / price(from) / top * 140).toFixed(1)}`).join(''); };
function show() {
  const from = began.value; const left = buys(100, from, at); const sum = between(from, at); const half = halved(from);
  text('rv-big', at === from ? `₹100 in ${from}` : `${money(left)} worth of stuff`); text('rv-year', String(at)); $('rv-left').setAttribute('width', (left / 100 * 400).toFixed(1)); $('rv-note').setAttribute('aria-label', `A hundred rupee note with ${Math.round(left)}% of it left`);
  $('rv-line').setAttribute('d', line()); const top = price(LAST) / price(from); $('rv-dot').setAttribute('cx', ((at - from) / (LAST - from) * 600).toFixed(1)); $('rv-dot').setAttribute('cy', (150 - price(at) / price(from) / top * 140).toFixed(1)); text('rv-from', String(from));
  text('rv-needs', money(needs(100, from, at))); text('rv-rate', `${sum.rate.toFixed(1)}% a year`); text('rv-half', half ? `by ${half}` : 'not yet'); text('rv-worst', sum.worst ? `${sum.worst.year}, up ${sum.worst.rise.toFixed(1)}%` : 'None yet');
  text('rv-say', at === from || frame ? '' : `What cost ₹100 in ${from} cost about ${money(needs(100, from, at))} in ${at}. The note never changed. Everything around it did.`);
}
function stop() { cancelAnimationFrame(frame); frame = 0; text('rv-play', 'Watch it shrink'); }
function play() { stop(); if (calm) { at = LAST; show(); return; } at = began.value; const from = began.value; const start = performance.now(); const time = Math.min(6000, 900 + (LAST - from) * 90); text('rv-play', 'Shrinking'); const step = (now) => { at = Math.min(LAST, from + Math.floor(Math.max(0, now - start) / time * (LAST - from + 1))); if (at < LAST) { show(); frame = requestAnimationFrame(step); } else { stop(); show(); } }; frame = requestAnimationFrame(step); }
const began = slide('rv-start', String, () => { stop(); at = LAST; show(); });
$('rv-start').addEventListener('change', play); $('rv-play').addEventListener('click', play); show();
guess(['About ₹50', 'About ₹25', 'About ₹10'], 2, play);

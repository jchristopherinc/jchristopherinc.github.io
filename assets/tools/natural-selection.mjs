import { PLACES, MEAL, founders, breed, hunt, match } from './evolve.mjs';
import { $, text, calm, guess } from './guess.mjs';

const STOPS = [[233, 211, 160], [127, 154, 78], [62, 46, 38]];
const colour = (shade) => { const s = Math.min(.9999, Math.max(0, shade)) * 2; const i = Math.floor(s); return `rgb(${STOPS[i].map((c, n) => Math.round(c + (STOPS[i + 1][n] - c) * (s - i))).join(' ')})`; };
const looks = (shade) => shade < .25 ? 'pale' : shade < .42 ? 'pale green' : shade < .6 ? 'green' : shade < .78 ? 'dark green' : 'dark brown';
const field = $('ns-field'); let place = 'sand'; let crowd = []; let eaten = new Set(); let round = 0; let began = 0; let sinceMove = 0; let moved = false; let past = []; let busy = false; let timer = 0;

function paintGround() {
  const canvas = $('ns-ground'); const r = field.getBoundingClientRect(); if (!r.width) return; const d = Math.min(2, devicePixelRatio || 1); canvas.width = r.width * d; canvas.height = r.height * d;
  const ctx = canvas.getContext('2d'); const shade = PLACES[place].shade; ctx.fillStyle = colour(shade); ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < r.width * r.height / 380; i++) { ctx.globalAlpha = .55; ctx.fillStyle = colour(shade + (Math.random() - .5) * .3); ctx.beginPath(); ctx.ellipse(Math.random() * canvas.width, Math.random() * canvas.height, (4 + Math.random() * 17) * d, (3 + Math.random() * 10) * d, Math.random() * 3, 0, 7); ctx.fill(); }
}
function scatter() {
  const r = field.getBoundingClientRect(); const across = r.width > r.height * 1.1 ? 6 : 4; const down = 24 / across; const cells = Array.from({ length: 24 }, (_, i) => i).sort(() => Math.random() - .5);
  for (const old of field.querySelectorAll('.critter')) old.remove();
  crowd.forEach((shade, i) => {
    const button = document.createElement('button'); button.type = 'button'; button.className = 'critter'; button.setAttribute('aria-label', `Eat a ${looks(shade)} beetle`); const jitter = () => .5 + (Math.random() - .5) * .42;
    button.style.cssText = `left:${(cells[i] % across + jitter()) / across * 100}%;top:${(Math.floor(cells[i] / across) + jitter()) / down * 100}%;--turn:${Math.round(Math.random() * 360)}deg;--shade:${colour(shade)};animation-delay:${i * 14}ms`;
    button.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d="M12 16L5 11M10 25H2M12 33l-7 6M36 16l7-5M38 25h8M36 33l7 6M20 8l-4-6M28 8l4-6" fill="none" stroke="var(--shade)" stroke-width="2.500"/><circle cx="24" cy="11" r="6.500" fill="var(--shade)"/><ellipse cx="24" cy="27" rx="13" ry="16" fill="var(--shade)"/><path d="M24 12v31M12.500 20q11.500-6 23 0" fill="none" stroke="#000" stroke-opacity=".2" stroke-width="1.800"/></svg>';
    button.addEventListener('click', () => eat(i, button)); field.append(button);
  });
}
function status() {
  const left = MEAL - eaten.size; text('ns-big', left ? `Eat ${left}${eaten.size ? ' more' : ' beetles'}` : 'Full'); text('ns-line', `Round ${round + 1}. The beetles are ${match(crowd, PLACES[place].shade)}% matched to the ground.`);
}
function eat(i, button) {
  if (eaten.has(i) || eaten.size >= MEAL) return; eaten.add(i); const next = button.nextElementSibling || button.previousElementSibling; const focused = document.activeElement === button; button.classList.add('is-eaten'); button.disabled = true; if (focused && next?.matches('.critter')) next.focus({ preventScroll: true });
  setTimeout(() => button.remove(), calm ? 0 : 260); status(); if (eaten.size === MEAL) timer = setTimeout(nextRound, calm ? 0 : 700);
}
function remember() {
  past.push({ place, crowd: [...crowd].sort((a, b) => a - b), match: match(crowd, PLACES[place].shade) }); const rows = past.slice(-9); const first = past.length - rows.length;
  $('ns-past').replaceChildren(...rows.map((row, i) => {
    const item = document.createElement('li'); item.style.setProperty('--ground', colour(PLACES[row.place].shade)); const name = document.createElement('span'); name.textContent = first + i ? `After ${first + i}` : 'Start';
    const strip = document.createElement('i'); strip.append(...row.crowd.map((shade) => { const dot = document.createElement('b'); dot.style.background = colour(shade); return dot; })); const score = document.createElement('em'); score.textContent = `${row.match}%`; item.append(name, strip, score); return item;
  }));
}
function nextRound() {
  crowd = breed(crowd.filter((_, i) => !eaten.has(i)), { vary: $('ns-vary').checked }); eaten = new Set(); round++; sinceMove++; busy = false; remember(); scatter(); status(); explain();
}
function explain() {
  const now = match(crowd, PLACES[place].shade); $('ns-bird').disabled = false;
  if (sinceMove < 3) return;
  if (moved && !$('ns-vary').checked && now < 75) { text('gs-title', 'Stuck'); text('ns-say', 'Every young beetle is an exact copy, so there’s nothing new to choose from. Selection can only pick from differences that already exist.'); return; }
  if (now <= began) return; // No closer yet, perhaps because the visitor ate the hidden ones. Keep playing.
  text('gs-title', moved ? 'Yesterday’s winners, today’s lunch' : 'Nobody told them to hide');
  text('ns-say', moved ? `Being well hidden only counts for the ground you’re on. They went from ${began}% to ${now}% matched here, one meal at a time.` : `They went from ${began}% to ${now}% matched. No beetle changed colour. You ate the ones you could see, and the rest had young that looked like them. Now change the ground.`);
}
function restart() {
  clearTimeout(timer); busy = false; crowd = founders(); eaten = new Set(); round = 0; sinceMove = 0; moved = false; past = []; began = match(crowd, PLACES[place].shade); $('ns-bird').disabled = false;
  text('gs-title', 'You’re the hungry bird'); text('ns-say', 'Tap 12 beetles to eat, and be quick about it: take whatever you spot first. The 12 you miss each have one young, in nearly the same colour.'); paintGround(); remember(); scatter(); status();
}
function choose(name) { for (const button of $('ns-places').children) button.setAttribute('aria-pressed', String(button.dataset.place === name)); }
for (const [name, { name: label }] of Object.entries(PLACES)) {
  const button = document.createElement('button'); button.type = 'button'; button.textContent = label; button.dataset.place = name; $('ns-places').append(button);
  button.addEventListener('click', () => { if (name === place || busy || eaten.size === MEAL) return; place = name; choose(name); if (round) moved = true; sinceMove = 0; began = match(crowd, PLACES[place].shade); paintGround(); if (!round) { past = []; remember(); } status(); if (round) { text('gs-title', 'The ground has changed'); text('ns-say', `Your well-hidden beetles are now only ${began}% matched. Eat on for three more rounds.`); } });
}
$('ns-bird').addEventListener('click', () => {
  if (busy || eaten.size === MEAL) return; busy = true; $('ns-bird').disabled = true; const buttons = [...field.querySelectorAll('.critter:not(.is-eaten)')]; const left = crowd.map((_, i) => i).filter((i) => !eaten.has(i));
  hunt(left.map((i) => crowd[i]), PLACES[place].shade, Math.random, MEAL - eaten.size).forEach((n, k) => { const button = buttons[n]; if (calm) eat(left[n], button); else setTimeout(() => { if (button.isConnected) eat(left[n], button); }, k * 90); });
});
$('ns-restart').addEventListener('click', () => { if (!busy) restart(); });
new ResizeObserver(paintGround).observe(field); choose(place);
guess(['Still a mix of every colour', 'Close to the colour of the ground', 'Brighter, to scare the bird'], 1, restart);

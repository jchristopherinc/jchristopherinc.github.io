import { STRATEGIES, NAMES, coins, best, compete } from './trust.mjs';
import { $, text, calm, guess } from './guess.mjs';

const TURNS = 6; const YEARS = 40; const PACE = 7; const COLOURS = { kind: '#7be0b6', taker: '#17183b', copycat: '#8fa6ff', grudger: '#ff6b57', forgiver: '#ffe07a' };
let order = []; let at = 0; let mine = []; let theirs = []; let got = 0; let total = 0; let could = 0;
let meetings = 10; let mistakes = 0; let history = []; let year = 0; let frame = 0; let began = 0;
const verdicts = {
  kind: () => (mine.includes(false) ? 'They never hit back, so taking paid. Would you do it to a friend?' : 'You could have taken every time, and they’d have let you.'),
  taker: () => (mine.slice(1).includes(true) ? 'Sharing with a taker earns you nothing, every time.' : 'You saw through them quickly. Nobody gets rich here.'),
  copycat: () => (mine.slice(0, -1).includes(false) ? 'Whenever you took, they took right back. When you shared, so did they.' : 'You shared, so they shared. Simple as that.'),
  grudger: () => (mine.slice(0, -1).includes(false) ? 'You took once, and they never forgave you.' : 'You never crossed them, so they stayed kind.')
};

function moves(id, list) { $(id).replaceChildren(...Array.from({ length: TURNS }, (_, i) => { const mark = document.createElement('li'); mark.className = list[i] === undefined ? '' : list[i] ? 'is-share' : 'is-take'; mark.textContent = list[i] === undefined ? '' : list[i] ? 'Share' : 'Take'; return mark; })); }
function meetNext() {
  mine = []; theirs = []; got = 0; $('pd-choose').hidden = false; $('pd-skip').hidden = false; $('pd-next').hidden = true; text('pd-big', `Stranger ${at + 1} of ${order.length}`); text('pd-turn', `${TURNS} turns. You both choose at the same time.`); text('pd-result', ''); moves('pd-mine', mine); moves('pd-theirs', theirs); text('pd-total', `${total} coin${total === 1 ? '' : 's'} so far`);
}
function choose(share) {
  if (mine.length >= TURNS) return; const reply = STRATEGIES[order[at]].pick(mine); const won = coins(share, reply); mine.push(share); theirs.push(reply); got += won; total += won; moves('pd-mine', mine); moves('pd-theirs', theirs);
  text('pd-turn', `You ${share ? 'shared' : 'took'}, they ${reply ? 'shared' : 'took'}. You get ${won} coin${won === 1 ? '' : 's'}.`); text('pd-total', `${total} coin${total === 1 ? '' : 's'} so far`);
  if (mine.length < TURNS) return;
  const { name, rule } = STRATEGIES[order[at]]; const most = best(order[at], TURNS); could += most; text('pd-big', `That was ${name}`); text('pd-result', `${rule} ${verdicts[order[at]]()} You got ${got} coins. The most possible was ${most}.`);
  $('pd-choose').hidden = true; $('pd-skip').hidden = at === order.length - 1; $('pd-next').hidden = false; text('pd-next', at < order.length - 1 ? 'Meet the next stranger' : 'Now let them all compete'); $('pd-next').focus({ preventScroll: true });
}
function strangers() {
  order = NAMES.filter((name) => name !== 'forgiver').sort(() => Math.random() - .5); at = 0; total = 0; could = 0; cancelAnimationFrame(frame); $('pd-play').hidden = false; $('pd-town').hidden = true; $('pd-controls').hidden = true;
  text('gs-title', 'Share or take?'); text('pd-say', 'Taking always earns you more on the day. But if everyone takes, everyone ends up poorer. Each stranger has a fixed way of playing. Can you work it out?'); meetNext();
}

function paint() {
  const canvas = $('pd-years'); const r = canvas.getBoundingClientRect(); if (!r.width || !history.length) return; const d = Math.min(2, devicePixelRatio || 1); canvas.width = Math.round(r.width * d); canvas.height = Math.round(r.height * d); const ctx = canvas.getContext('2d'); const x = (i) => i / YEARS * canvas.width; const low = Array(year + 1).fill(0);
  for (const [n, name] of NAMES.entries()) { ctx.beginPath(); for (let i = 0; i <= year; i++) ctx.lineTo(x(i), low[i] * canvas.height); for (let i = year; i >= 0; i--) { low[i] += history[i][n]; ctx.lineTo(x(i), low[i] * canvas.height); } ctx.closePath(); ctx.fillStyle = ctx.strokeStyle = COLOURS[name]; ctx.fill(); ctx.lineWidth = d / 2; ctx.stroke(); }
}
function bars() {
  for (const [n, name] of NAMES.entries()) { const share = history[year][n]; const row = $(`pd-${name}`); row.querySelector('i').style.width = `${share * 100}%`; row.querySelector('b').textContent = `${Math.round(share * 100)}%`; }
  text('pd-year', `Generation ${year}`); paint();
}
function verdict() {
  const end = history[YEARS]; const share = Object.fromEntries(NAMES.map((name, i) => [name, end[i]])); const top = NAMES.reduce((a, b) => (share[b] > share[a] ? b : a)); const percent = Math.round(share[top] * 100); const often = `${meetings === 1 ? 'only once' : `${meetings} times`}`;
  if (mistakes >= .2 && share.taker > .2) { text('gs-title', 'Trust falls apart'); text('pd-say', `When one move in five is a mistake, nobody can tell a slip from an attack. Takers hold ${Math.round(share.taker * 100)}%${share.taker < .9 ? `, and Grudgers, who never forgive, hold ${Math.round(share.grudger * 100)}%` : ''}.`); return; }
  if (top === 'taker') { text('gs-title', 'Takers take over'); text('pd-say', `When people meet ${often}, there’s too little time for kindness to pay off, or for taking to cost you. Takers reach ${percent}%. Now let them meet more often.`); return; }
  if (mistakes && top === 'forgiver') { text('gs-title', 'Forgiveness pays'); text('pd-say', `One slip can start Copycats hitting back and forth, and a Grudger never gets over it. Forgiver lets a single slip go, and comes out ahead with ${percent}%.`); return; }
  if (!mistakes && share.taker < .05) { text('gs-title', 'Takers run out of people to fool'); text('pd-say', 'Takers do well at first, by living off the kind. Then they mostly meet people who hit back, or each other. Everyone left is someone who starts by sharing. Now add a few mistakes.'); return; }
  text('gs-title', 'It depends who’s around'); text('pd-say', `${STRATEGIES[top].name} leads with ${percent}%, and takers hold ${Math.round(share.taker * 100)}%. No strategy wins everywhere. What works depends on how often people meet, and how often they slip up.`);
}
function race() {
  cancelAnimationFrame(frame); history = compete({ rounds: meetings, mistakes, generations: YEARS }); year = 0; if (calm) { year = YEARS; bars(); verdict(); return; } began = performance.now(); bars();
  const tick = (now) => { const next = Math.min(YEARS, Math.max(0, Math.floor((now - began) / 1000 * PACE))); if (next !== year) { year = next; bars(); } if (year < YEARS) frame = requestAnimationFrame(tick); else verdict(); }; frame = requestAnimationFrame(tick);
}
function town() {
  const played = at >= order.length; $('pd-play').hidden = true; $('pd-town').hidden = false; $('pd-controls').hidden = false; text('pd-score', played ? `You earned ${total} of a possible ${could} coins.` : '');
  text('gs-title', 'Now everyone plays everyone'); text('pd-say', 'Five kinds of people, equal numbers of each. They all play each other, and those who earn more have more followers in the next generation. Forgiver is new: it only hits back if you take twice in a row.'); race(); $('gs-title').focus({ preventScroll: true }); if (innerWidth <= 900) $('gs-stage').scrollIntoView({ block: 'start' });
}
for (const name of NAMES) { const row = document.createElement('li'); row.id = `pd-${name}`; row.innerHTML = '<span></span><div><i></i></div><b></b>'; row.querySelector('span').textContent = STRATEGIES[name].name; row.querySelector('i').style.background = COLOURS[name]; row.title = STRATEGIES[name].rule; $('pd-bars').append(row); }
for (const [id, set] of [['pd-meetings', (n) => { meetings = n; }], ['pd-mistakes', (n) => { mistakes = n; }]]) $(id).addEventListener('click', (event) => { const button = event.target.closest('button'); if (!button) return; for (const other of $(id).children) other.setAttribute('aria-pressed', String(other === button)); set(Number(button.value)); race(); });
$('pd-share').addEventListener('click', () => choose(true)); $('pd-take').addEventListener('click', () => choose(false)); $('pd-next').addEventListener('click', () => { at++; if (at < order.length) { meetNext(); $('pd-share').focus({ preventScroll: true }); } else town(); });
$('pd-skip').addEventListener('click', town); $('pd-again').addEventListener('click', race); $('pd-back').addEventListener('click', strangers); new ResizeObserver(paint).observe($('pd-years'));
guess(['Someone who’s always kind', 'Someone who always takes', 'Someone kind, who hits back'], 2, strangers);

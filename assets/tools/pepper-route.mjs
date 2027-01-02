import { MONTHS, SEAS, ISLANDS, ROUTE, project, along, date, dayOf, voyage, wind } from './voyage.mjs';
import { $, text, calm, guess, pick } from './guess.mjs';

const NS = 'http://www.w3.org/2000/svg'; const draw = (tag, attrs, parent) => { const node = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v); parent.append(node); return node; };
const shape = (line) => `M${line.map((p) => project(p).map((n) => n.toFixed(1)).join(' ')).join('L')}`; const map = $('pr-land'); const days = (n) => `${n} day${n === 1 ? '' : 's'}`;
for (const sea of SEAS) draw('path', { d: `${shape(sea)}Z`, class: 'map__sea' }, map); for (const island of ISLANDS) draw('path', { d: `${shape(island)}Z`, class: 'map__land' }, map);
draw('path', { d: shape(ROUTE.nile), class: 'map__river' }, map); draw('path', { d: ['sea', 'red', 'desert', 'nile', 'med'].map((k) => shape(ROUTE[k])).join(''), class: 'map__route' }, map);
const arrows = []; for (const [lon, lat] of [[50, 9], [57, 9], [64, 8], [71, 8], [54, 12], [61, 12.5], [68, 13], [58, 16.5], [65, 17], [70.5, 16.5], [63, 21], [68, 20.5]]) { const [x, y] = project([lon, lat]); const g = draw('g', { transform: `translate(${x.toFixed(0)} ${y.toFixed(0)})` }, $('pr-wind')); arrows.push(draw('path', { d: 'M-15 0H13M4-8L14 0L4 8', class: 'map__arrow' }, g)); }
for (const [name, at, dx, dy, end] of [['Muziris', [76, 10.2], -14, 34, 'end'], ['Berenike', [35.6, 23.9], 16, 6, 'start'], ['Alexandria', [30, 31.2], -14, 26, 'end'], ['Rome', [12.3, 41.8], 36, -14, 'start']]) { const [x, y] = project(at); draw('circle', { cx: x, cy: y, r: 8, class: 'map__town' }, $('pr-towns')); draw('text', { x: x + dx, y: y + dy, 'text-anchor': end, class: 'map__name' }, $('pr-towns')).textContent = name; }

let month = 5; let trip = voyage(month); let frame = 0; let log = [];
function blow(day) { const w = wind(day); const turn = { india: -38, arabia: 142, fickle: 60 }[w]; for (const a of arrows) { a.style.transform = `rotate(${turn}deg) scale(${w === 'fickle' ? .55 : 1})`; a.style.opacity = w === 'fickle' ? .35 : .9; } text('pr-breeze', { india: 'Wind blowing towards India', arabia: 'Wind blowing towards Arabia', fickle: 'Wind changing' }[w]); }
function put(leg, t) { const [x, y] = along(leg.place, t); $('pr-ship').setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); $('pr-ship').dataset.by = leg.place === 'desert' ? 'camel' : 'ship'; }
function stand() { cancelAnimationFrame(frame); frame = 0; put(trip.legs[0], 0); blow(trip.start); text('pr-date', date(trip.start)); text('pr-count', 'Day 0'); $('pr-log').replaceChildren(); text('pr-end', ''); text('pr-go', 'Set sail'); log = []; }
function note(leg) { if (log.includes(leg)) return; log.push(leg); const li = document.createElement('li'); li.className = leg.kind === 'wait' ? 'is-wait' : ''; const b = document.createElement('b'); b.textContent = days(leg.days); li.append(b, ` ${leg.say}`); $('pr-log').append(li); }
function verdict() {
  const late = trip.legs[0].kind === 'wait'; const held = trip.legs.find((l) => l.place === 'alexandria'); let say = late ? `Your ship sat at Muziris for ${days(trip.legs[0].days)} before it was safe to go. Anyone who showed up on 1 November got to Rome on the same day as you.` : held && held.days > 20 ? 'You caught the monsoon early, then lost the lead waiting for spring in Alexandria.' : month === 11 || month === 0 ? 'Good timing. Pliny says ships left India in December, or before 13 January at the latest.' : month === 1 ? 'You got out, but later than Pliny advised. He says to leave by 13 January.' : 'You left as soon as the wind turned. Pliny says most ships waited until December.';
  text('pr-end', `Rome on ${date(trip.end)}, ${days(trip.days)} after you were ready to go. ${say}`); text('pr-go', 'Sail again');
}
function at(day) { const leg = trip.legs.find((l) => day < l.from + l.days) ?? trip.legs.at(-1); for (const l of trip.legs) if (l.from <= day) note(l); put(leg, (day - leg.from) / leg.days); blow(day); text('pr-date', date(day)); text('pr-count', `Day ${Math.floor(day - trip.start)}`); return leg; }
function sail() {
  stand(); if (calm) { at(trip.end); verdict(); return; } text('pr-go', 'Sailing'); let day = trip.start; let last = performance.now();
  const step = (now) => { const leg = at(day); day = Math.min(trip.end, day + Math.min(60, now - last) / 1000 * (leg.kind === 'wait' ? Math.max(20, leg.days / 3) : 20)); last = now; if (day < trip.end) frame = requestAnimationFrame(step); else { at(trip.end); frame = 0; verdict(); } }; frame = requestAnimationFrame(step);
}
$('pr-months').append(...MONTHS.map((name, i) => { const b = document.createElement('button'); b.type = 'button'; b.value = i; b.textContent = name.slice(0, 3); b.setAttribute('aria-label', name); b.setAttribute('aria-pressed', String(i === month)); return b; }));
pick('pr-months', (value) => { month = Number(value); trip = voyage(month); sail(); }); $('pr-go').addEventListener('click', () => { if (!frame) sail(); }); stand();
guess(['Right away, if the crew’s ready', 'In a week or two', 'Not for five months or more'], 2, sail);

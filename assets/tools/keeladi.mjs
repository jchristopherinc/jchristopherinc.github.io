import { FOOT, FEET, LAYERS, NATURAL, SOURCES, foot, mainLayer } from './keeladi-finds.mjs';

const $ = (id) => document.getElementById(id); const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pit = $('kd-pit'); const LAST = FEET + 1; let at = 0;
const clay = '#c8603a'; const ink = '#17183b';
const ART = {
  well: `<g fill="${clay}" stroke="${ink}" stroke-width="3"><path d="M14 46v14q26 12 52 0V46M14 30v14q26 12 52 0V30"/><path d="M14 18v10q26 12 52 0V18"/><ellipse cx="40" cy="18" rx="26" ry="9" fill="${ink}"/></g>`,
  brick: `<g fill="${clay}" stroke="${ink}" stroke-width="3"><path d="M6 14h32v15H6zM38 14h36v15H38zM6 29h18v15H6zM24 29h32v15H24zM56 29h18v15H56zM6 44h32v15H6zM38 44h36v15H38z"/></g>`,
  dish: `<path d="M8 26h64q-4 32-32 32T8 26z" fill="#8f2f22" stroke="${ink}" stroke-width="3"/><path d="M8 26h64q-1 10-5 15H13q-4-5-5-15z" fill="${ink}"/><path d="M28 32l4 6M36 31v8M44 31l-3 8M50 32l5 5" stroke="#fff" stroke-width="2.500" stroke-linecap="round"/>`,
  jar: `<path d="M28 10h24v8q20 8 20 28 0 22-32 22T8 46q0-20 20-28z" fill="${clay}" stroke="${ink}" stroke-width="3"/><path d="M14 38q26 8 52 0" stroke="#fff" stroke-width="4" fill="none" stroke-dasharray="6 5"/>`,
  beads: `<g stroke="${ink}" stroke-width="2.500"><circle cx="18" cy="24" r="9" fill="#7be0b6"/><circle cx="40" cy="18" r="9" fill="#ff6b57"/><circle cx="62" cy="26" r="9" fill="#ffe07a"/><circle cx="28" cy="46" r="9" fill="#8fa6ff"/><circle cx="52" cy="48" r="9" fill="#ffb0d6"/><circle cx="40" cy="64" r="7" fill="#7be0b6"/></g>`,
  sherd: `<path d="M10 22l24-12 32 8 6 26-22 20-30-6z" fill="#8f2f22" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/><path d="M24 30l6 14M38 26v16M36 34h10M54 28l-4 14" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
  pipe: `<g fill="${clay}" stroke="${ink}" stroke-width="3"><path d="M4 30h24v20H4zM28 27h24v26H28zM52 30h20v20H52z"/><ellipse cx="72" cy="40" rx="5" ry="10" fill="${ink}"/></g>`,
  charcoal: `<path d="M20 10h40v8H20z" fill="#8fa6ff" stroke="${ink}" stroke-width="3"/><path d="M24 18h32v44q0 8-16 8t-16-8z" fill="#fff" stroke="${ink}" stroke-width="3"/><path d="M28 50l8-8 8 6 8-4v16q-12 8-24 0z" fill="${ink}"/>`,
  whorl: `<circle cx="40" cy="40" r="26" fill="#8f2f22" stroke="${ink}" stroke-width="3"/><circle cx="40" cy="40" r="6" fill="#fff" stroke="${ink}" stroke-width="3"/><path d="M22 34q6-12 18-12" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`
};
const make = (tag, className, text) => { const node = document.createElement(tag); if (className) node.className = className; if (text !== undefined) node.textContent = text; return node; };
const cm = (m) => Math.round(m * 100);

// The wall is one drawing, to scale: every foot is the same height on the page.
function wall() {
  const deep = FEET * FOOT; const y = (m) => m / deep * 1400; const edge = (m, seed) => Array.from({ length: 11 }, (_, i) => `${i * 10},${(y(m) + Math.sin(i * 1.7 + seed) * 2.4).toFixed(1)}`);
  let top = 0; const bands = [...LAYERS, { ...NATURAL, to: deep }].map((layer, i) => { const upper = i ? edge(top, i) : ['0,0', '100,0']; const lower = layer.to >= deep ? ['0,1401', '100,1401'] : edge(layer.to, i + 1); top = layer.to; return `<polygon points="${[...upper, ...lower.reverse()].join(' ')}" fill="${layer.colour}"/>`; });
  const earth = make('div', 'pit__earth'); earth.innerHTML = `<svg viewBox="0 0 100 1400" preserveAspectRatio="none" aria-hidden="true" focusable="false">${bands.join('')}</svg>`;
  const tape = make('div', 'pit__tape'); tape.setAttribute('aria-hidden', 'true'); for (let m = 0; m <= deep; m += .1) { const mark = make('i', Math.round(m * 10) % 5 ? '' : 'is-long', `${Math.round(m * 100)}`); mark.style.top = `${m / deep * 100}%`; tape.append(mark); } earth.append(tape); $('kd-ground').append(earth);
}
function panel(n) {
  const { from, to, note, finds } = foot(n); const section = make('section', 'foot'); section.setAttribute('aria-labelledby', `kd-foot-${n}`);
  const shelf = make('div', 'foot__wall'); const card = make('div', 'foot__card'); const title = make('h2', '', `Foot ${n}`); title.id = `kd-foot-${n}`; card.append(title, make('p', 'foot__where', `${cm(from)} to ${cm(to)} cm`), make('p', '', note));
  const detail = make('div', 'foot__find'); detail.setAttribute('aria-live', 'polite');
  const show = (find, button) => {
    for (const other of shelf.querySelectorAll('button')) other.setAttribute('aria-pressed', String(other === button));
    const source = make('a', '', 'Source'); source.href = SOURCES[find.source].url; source.target = '_blank'; source.rel = 'noopener noreferrer'; source.setAttribute('aria-label', `Source: ${SOURCES[find.source].name}`);
    const where = make('p', 'foot__source', `${find.depth.toFixed(2)} m${find.trench === 'not stated' ? '' : `, ${/^[A-Z]+\d/.test(find.trench) ? `trench ${find.trench}` : find.trench}`} · `); where.append(source); detail.replaceChildren(make('h3', '', find.name), ...(find.date ? [make('p', 'foot__date', find.date)] : []), make('p', '', find.say), where);
  };
  finds.forEach((find, i) => { const button = make('button', 'find'); button.type = 'button'; button.dataset.at = (find.depth - from) / FOOT; button.innerHTML = `<svg viewBox="0 0 80 76" aria-hidden="true" focusable="false">${ART[find.art]}</svg>`; button.append(make('b', '', `${find.depth.toFixed(2)} m`)); button.setAttribute('aria-label', `${find.name}, ${find.depth.toFixed(2)} metres`); button.addEventListener('click', () => show(find, button)); shelf.append(button); if (!i) show(find, button); });
  if (finds.length) card.append(detail);
  const layer = mainLayer(from, to); if (layer?.finds.length) { const also = make('p', 'foot__also'); also.append(make('b', '', `Trench YC1, ${layer.name}: `), `${layer.soil}, with ${layer.finds.slice(0, finds.length ? 3 : 6).join(', ')}.`); card.append(also); }
  section.append(shelf, card); return section;
}
// Keep finds at their true depth, nudged only as far as needed to stop them overlapping.
function arrange() {
  for (const shelf of pit.querySelectorAll('.foot__wall')) {
    const items = [...shelf.children]; if (!items.length) continue; const room = shelf.clientHeight; const tall = items[0].offsetHeight + 6; const tops = items.map((item) => Math.max(6, item.dataset.at * room - tall / 2));
    for (let i = 1; i < tops.length; i++) tops[i] = Math.max(tops[i], tops[i - 1] + tall); let floor = room - tall; for (let i = tops.length - 1; i >= 0; i--) { tops[i] = Math.min(tops[i], floor); floor = tops[i] - tall; } items.forEach((item, i) => { item.style.top = `${Math.max(0, tops[i])}px`; });
  }
}
const sections = () => [...pit.querySelectorAll('.foot')];
function status() {
  $('kd-depth').textContent = !at ? 'Surface' : at > FEET ? 'Natural soil' : `${at} ${at === 1 ? 'foot' : 'feet'} down`; $('kd-up').disabled = !at; $('kd-down').textContent = !at ? 'Start digging' : at === LAST ? 'Climb out' : 'Dig a foot'; $('kd-bar').style.width = `${at / LAST * 100}%`;
}
// The page scrolls as usual. These only follow along, or move the page when a button is pressed.
const header = () => document.querySelector('.site-header').offsetHeight;
function go(n) {
  const section = sections()[Math.min(LAST, Math.max(0, n))]; const box = section.getBoundingClientRect(); const room = innerHeight - header() - $('kd-tools').offsetHeight;
  window.scrollBy({ top: box.top - header() - Math.max(0, (room - box.height) / 2), behavior: calm ? 'auto' : 'smooth' });
}
function follow() { queued = false; const middle = header() + (innerHeight - header()) * .45; const next = Math.max(0, sections().findLastIndex((section) => section.getBoundingClientRect().top <= middle)); if (next !== at) { at = next; status(); } }
let queued = false; addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(follow); } }, { passive: true });
$('kd-down').addEventListener('click', () => go(at === LAST ? 0 : at + 1)); $('kd-up').addEventListener('click', () => go(at - 1));

wall(); $('kd-ground').append(...Array.from({ length: FEET }, (_, i) => panel(i + 1))); new ResizeObserver(() => { arrange(); follow(); }).observe(pit); status();

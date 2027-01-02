import { workHours, costOfWaiting, futureValue, loanPlan, extraToFinish, booksLeft, yearsAgoToSecond, secondToYearsAgo, clockText, meetingRate, subscriptionCost, familyLine, ancestorAt, relation, DAY } from './calc.mjs';
import { moments, stops } from './moments.mjs';
import { questions, decide } from './decide.mjs';
import { topics, commonGround, hello, INTRO } from './me.mjs';

const root = document.querySelector('[data-tool]');
const $ = (id) => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const count = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
const plain = (n) => Number(n) < 10000 ? String(n) : count.format(n); // Years should not get commas.
const money = (n) => rupees.format(Math.round(n));
const plural = (n, word) => `${count.format(n)} ${word}${n === 1 ? '' : 's'}`;
const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
const text = (id, value) => { $(id).textContent = value; };
const span = (months) => [[Math.floor(months / 12), 'year'], [months % 12, 'month']].filter(([n]) => n).map(([n, word]) => plural(n, word)).join(' and ') || '0 months';
function make(tag, className, content) {
  const node = document.createElement(tag); if (className) node.className = className; if (content) node.textContent = content; return node;
}

/* Each field is a slider and a box that stay in step. read() is null while anything is out of range. */
const fields = [...root.querySelectorAll('[data-field]')];
let render = () => {};
function read() {
  const values = {}; let ok = true;
  for (const input of fields) {
    const n = input.value.trim() === '' ? NaN : Number(input.value);
    const good = Number.isFinite(n) && n >= Number(input.min) && n <= Number(input.max);
    const error = $(`${input.id}-error`);
    error.hidden = good; if (!good) { error.textContent = `Enter a number from ${plain(input.min)} to ${plain(input.max)}.`; ok = false; }
    input.setAttribute('aria-invalid', String(!good)); values[input.id.split('-')[1]] = n;
  }
  return ok ? values : null;
}
function paint(range) { range.style.setProperty('--at', `${(range.value - range.min) / (range.max - range.min) * 100}%`); }
function set(id, value) { const input = $(id); input.value = value; $(`${id}-range`).value = value; paint($(`${id}-range`)); }
for (const input of fields) {
  const range = $(`${input.id}-range`); paint(range);
  range.addEventListener('input', () => { input.value = range.value; paint(range); render(); });
  input.addEventListener('input', () => { if (input.value !== '') { range.value = input.value; paint(range); } render(); });
}

function copyBox(prefix, done) {
  $(`${prefix}-copy`).addEventListener('click', async () => {
    const box = $(`${prefix}-message`);
    try { await navigator.clipboard.writeText(box.value); text(`${prefix}-status`, done); }
    catch (_) { box.focus(); box.select(); text(`${prefix}-status`, 'Couldn’t copy. The text is selected, so you can copy it yourself.'); }
  });
}
const NS = 'http://www.w3.org/2000/svg';
const draw = (tag, attrs, ...children) => { const node = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v); node.append(...children); return node; };

const tools = {
  'work-hours'() {
    const KEY = 'christopher-waiting-list'; const WAIT = 48 * 3600e3;
    const load = () => { try { const list = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(list?.items) ? list : { items: [], kept: 0 }; } catch (_) { return { items: [], kept: 0 }; } };
    let saved = load(); let result = null;
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (_) { /* Works until the page closes. */ } list(); };
    const hoursText = (h) => h < 1 ? plural(Math.round(h * 60), 'minute') : `${h < 10 && h % 1 >= .05 ? h.toFixed(1) : count.format(h)} ${Math.abs(h - 1) < .05 ? 'hour' : 'hours'}`;
    function list() {
      $('wh-list').replaceChildren(...saved.items.map((item) => {
        const row = make('li'); const left = item.at + WAIT - Date.now(); const due = left <= 0;
        const words = make('span'); words.append(make('strong', '', item.name), make('span', '', due ? `Still want it? It costs ${hoursText(item.hours)} of work.` : `${hoursText(item.hours)} of work. I'll ask in ${left > 3600e3 ? plural(Math.ceil(left / 3600e3), 'hour') : plural(Math.ceil(left / 60e3), 'minute')}.`));
        const drop = (keep) => { saved.items = saved.items.filter((other) => other !== item); if (keep) saved.kept += item.hours; save(); };
        row.append(words);
        const no = make('button', 'button', due ? 'No, let it go' : 'Let it go now'); no.type = 'button'; no.addEventListener('click', () => drop(true)); row.append(no);
        if (due) { row.className = 'is-due'; const yes = make('button', 'text-link', 'Yes, still'); yes.type = 'button'; yes.addEventListener('click', () => drop(false)); row.append(yes); }
        return row;
      }));
      $('wh-kept').hidden = !saved.kept; text('wh-kept', `You've kept ${hoursText(saved.kept)} of your life by letting things go.`);
    }
    render = () => {
      const v = read(); if (!v) return;
      result = workHours({ price: v.price, pay: v.pay, weekly: v.week });
      text('wh-big', `${hoursText(result.hours)} of your work`);
      text('wh-line', `You earn about ${money(result.hourly)} an hour. This takes ${result.days < 1 ? 'less than a day' : `about ${result.days.toFixed(1)} eight-hour days`}, or ${(result.shareOfPay * 100).toFixed(result.shareOfPay < .1 ? 1 : 0)}% of a month's pay.`);
      const shown = Math.min(60, Math.ceil(result.days));
      const holder = $('wh-days');
      while (holder.children.length > shown) holder.lastChild.remove();
      while (holder.children.length < shown) holder.append(make('i'));
      [...holder.children].forEach((day, i) => day.style.setProperty('--fill', clamp(result.days - i, 0, 1)));
      $('wh-more').hidden = result.days <= 60; text('wh-more', `And ${plural(Math.ceil(result.days - 60), 'more day')}.`);
    };
    root.querySelectorAll('[data-price]').forEach((chip) => chip.addEventListener('click', () => { set('wh-price', chip.dataset.price); render(); }));
    $('wh-form').addEventListener('submit', (event) => {
      event.preventDefault(); const name = $('wh-name').value.trim();
      if (!name) { $('wh-name').focus(); return; }
      if (!read()) return;
      saved.items.push({ name, hours: result.hours, at: Date.now() }); $('wh-name').value = ''; save();
    });
    list(); setInterval(list, 60e3);
  },

  waiting() {
    const chart = $('wt-chart'); let years = 25;
    render = () => {
      const v = read(); if (!v) return;
      years = v.years; const delay = Math.min(v.delay, years);
      if (delay !== v.delay) set('wt-delay', delay);
      const r = costOfWaiting({ monthly: v.monthly, rate: v.rate, years, delay });
      text('wt-big', delay ? `Waiting ${plural(delay, 'year')} costs ${money(r.gap)}` : 'Start today and waiting costs nothing');
      text('wt-line', delay ? `${money(r.unpaid)} of that is money you didn't put in. The other ${money(r.gap - r.unpaid)} is growth you missed.` : 'Drag the line to see what a later start does.');
      text('wt-now', money(r.now)); text('wt-later', money(r.later)); text('wt-later-label', delay ? `Start in ${plural(delay, 'year')}` : 'Start today'); text('wt-end', `In ${plural(years, 'year')}`);
      const points = (from) => Array.from({ length: 61 }, (_, i) => {
        const t = from + (years - from) * i / 60;
        return `${(t / years * 100).toFixed(2)} ${(100 - (r.now ? futureValue(v.monthly, v.rate, (t - from) * 12) / r.now * 94 : 0)).toFixed(2)}`;
      }).join('L');
      for (const [name, from] of [['now', 0], ['later', delay]]) {
        const line = `M${points(from)}`; $(`wt-${name}-line`).setAttribute('d', line); $(`wt-${name}-area`).setAttribute('d', `${line}V100H${from / years * 100}Z`);
      }
      $('wt-start').style.left = `${delay / years * 100}%`;
    };
    const drag = (event) => { const r = chart.getBoundingClientRect(); set('wt-delay', Math.round(clamp((event.clientX - r.left) / r.width, 0, 1) * years)); render(); };
    chart.addEventListener('pointerdown', (event) => { chart.setPointerCapture(event.pointerId); drag(event); });
    chart.addEventListener('pointermove', (event) => { if (chart.hasPointerCapture(event.pointerId)) drag(event); });
  },

  prepayment() {
    const grid = $('lp-months');
    render = () => {
      const v = read(); if (!v) return;
      const r = loanPlan(v);
      text('lp-big', r.monthsSaved ? `Done ${span(r.monthsSaved)} sooner` : v.extra ? 'Almost a month sooner' : `${span(r.term)} to go`);
      text('lp-line', v.extra ? `An extra ${money(v.extra)} a month saves about ${money(r.interestSaved)} in interest.` : 'Add a little extra to see what it does.');
      text('lp-emi', money(r.emi)); text('lp-base', money(r.base.interest)); text('lp-faster', money(r.faster.interest));
      if (grid.children.length !== r.term) grid.replaceChildren(...Array.from({ length: r.term }, () => make('i')));
      grid.style.setProperty('--years', Math.ceil(r.term / 12));
      [...grid.children].forEach((cell, i) => { const gone = i >= r.faster.months; if (cell.classList.contains('gone') !== gone) { cell.style.transitionDelay = `${Math.min(Math.abs(i - r.faster.months) * 3, 300)}ms`; cell.classList.toggle('gone', gone); } });
    };
    const pick = (event) => {
      const cell = document.elementFromPoint(event.clientX, event.clientY); const v = read();
      if (!v || cell?.parentElement !== grid) return;
      set('lp-extra', extraToFinish({ ...v, months: [...grid.children].indexOf(cell) + 1 })); render();
    };
    grid.addEventListener('click', pick);
  },

  'books-left'() {
    const COLOURS = ['#4d6bff', '#ffe07a', '#ff6b57', '#7be0b6', '#fff', '#8fa6ff'];
    $('bl-more').addEventListener('change', () => render());
    render = () => {
      const v = read(); if (!v) return;
      const more = $('bl-more').checked; const r = booksLeft({ age: v.age, until: v.until, perYear: v.rate, more: 12 });
      const total = more ? r.withMore : r.books;
      text('bl-big', r.years ? `About ${plural(total, 'more book')}` : 'The rest are bonus books');
      text('bl-line', !r.years ? 'You’ve already passed the age you picked. Keep going.' : more ? `One more a month adds ${plural(r.withMore - r.books, 'book')}.` : `One more a month would make it ${count.format(r.withMore)}.`);
      const each = Math.max(1, Math.ceil(total / 400)); const spines = Math.ceil(total / each); const base = Math.ceil(r.books / each);
      const shelf = $('bl-shelf');
      while (shelf.children.length > spines) shelf.lastChild.remove();
      while (shelf.children.length < spines) {
        const i = shelf.children.length; const book = make('i');
        book.style.cssText = `--h:${56 + (i * i * 7 + i * 13) % 41}%;--w:${9 + (i * i * 3 + i * 5) % 7}px;--c:${COLOURS[(i * i + i * 5 + (i >> 2)) % 6]};animation-delay:${Math.min(i % 90 * 5, 400)}ms`; shelf.append(book);
      }
      [...shelf.children].forEach((book, i) => book.classList.toggle('is-extra', more && i >= base));
      text('bl-key', total ? `${each === 1 ? 'One spine is one book.' : `One spine is ${each} books.`}${more ? ' The outlined ones are the extras.' : ''}` : '');
    };
  },

  history() {
    const year = new Date().getFullYear();
    const events = moments(year);
    const ZOOMS = [[0, DAY], [DAY - 3600, DAY], [DAY - 60, DAY]];
    const NS = 'http://www.w3.org/2000/svg'; const svg = (tag, attrs) => { const node = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v); return node; };
    let zoom = 0; let second = 0; let playing = 0; let shown = null;
    const fraction = (s) => { const [a, b] = ZOOMS[zoom]; return clamp((s - a) / (b - a), 0, 1); };
    const point = (f, radius) => { const a = f * Math.PI * 2; return [200 + Math.sin(a) * radius, 200 - Math.cos(a) * radius]; };
    const agoText = (n) => n < 1 ? 'now' : `${count.format(n >= 20000 ? Math.round(n / 1000) * 1000 : n >= 1000 ? Math.round(n / 100) * 100 : Math.round(n))} years ago`;
    function dial() {
      const labels = [['0', '6', '12', '18'], ['23:00', '23:15', '23:30', '23:45'], [':00', ':15', ':30', ':45']][zoom];
      const ticks = zoom ? 60 : 24;
      $('hd-ticks').replaceChildren(...Array.from({ length: ticks }, (_, i) => { const [x1, y1] = point(i / ticks, 146); const [x2, y2] = point(i / ticks, i % (ticks / 4) ? 139 : 132); return svg('path', { d: `M${x1} ${y1}L${x2} ${y2}` }); }), ...labels.map((label, i) => { const [x, y] = point(i / 4, 114); const node = svg('text', { x, y: y + 5, 'text-anchor': 'middle' }); node.textContent = label; return node; }));
      $('hd-dots').replaceChildren(...events.filter((e) => yearsAgoToSecond(e.ago) >= ZOOMS[zoom][0]).map((e) => { const [cx, cy] = point(fraction(yearsAgoToSecond(e.ago)), 168); return svg('circle', { cx, cy, r: 7, class: e.you ? 'you' : '' }); }));
      for (const button of $('hd-zoom').children) button.setAttribute('aria-pressed', String(Number(button.dataset.zoom) === zoom));
    }
    function list() {
      events.sort((a, b) => b.ago - a.ago);
      $('hd-events').replaceChildren(...events.map((e) => {
        const item = make('li'); const button = make('button'); button.type = 'button'; button.append(make('b', '', clockText(yearsAgoToSecond(e.ago))), make('span', '', e.name));
        button.addEventListener('click', () => { stop(); const s = yearsAgoToSecond(e.ago); setZoom(s >= DAY - 60 ? 2 : s >= DAY - 3600 ? 1 : 0); go(s); }); item.append(button); e.button = button; return item;
      }));
    }
    function setZoom(next) { zoom = next; second = clamp(second, ...ZOOMS[zoom]); dial(); }
    function go(s) {
      second = clamp(s, ...ZOOMS[zoom]); const f = fraction(second);
      const range = $('hd-time'); range.value = f * 1000; paint(range); range.setAttribute('aria-valuetext', `${clockText(second)}, ${agoText(secondToYearsAgo(second))}`);
      text('hd-clock', clockText(second)); text('hd-ago', agoText(secondToYearsAgo(second)));
      $('hd-hand').setAttribute('transform', `rotate(${f * 360} 200 200)`);
      const end = Math.min(f, .9999); const [x, y] = point(end, 168);
      $('hd-arc').setAttribute('d', `M200 32A168 168 0 ${end > .5 ? 1 : 0} 1 ${x} ${y}`);
      const current = [...events].reverse().find((e) => yearsAgoToSecond(e.ago) <= second + .001) || events[0];
      if (current !== shown) {
        shown = current; for (const e of events) e.button.toggleAttribute('data-on', e === current);
        text('hd-title', current.name); text('hd-text', `${current.when[0].toUpperCase()}${current.when.slice(1)}. ${current.say}`);
        const link = $('hd-source'); link.hidden = !current.url; if (current.url) { link.href = current.url; link.textContent = `Source: ${current.source}`; }
      }
    }
    function stop() { cancelAnimationFrame(playing); playing = 0; text('hd-play', 'Play the day'); }
    function play() {
      if (calm) { const next = events.find((e) => yearsAgoToSecond(e.ago) > second + .01) || events[0]; next.button.click(); return; }
      if (second >= DAY - .1) { setZoom(0); go(0); }
      text('hd-play', 'Pause'); let last = performance.now();
      const step = (now) => {
        const dt = Math.min((now - last) / 1000, .1); last = now; const [a, b] = ZOOMS[zoom];
        let s = second + (b - a) / [9, 14, 9][zoom] * dt;
        if (zoom < 2 && s >= ZOOMS[zoom + 1][0]) { s = ZOOMS[zoom + 1][0]; second = s; setZoom(zoom + 1); }
        go(s); if (second >= DAY) stop(); else playing = requestAnimationFrame(step);
      };
      playing = requestAnimationFrame(step);
    }
    $('hd-play').textContent = calm ? 'Next moment' : 'Play the day';
    $('hd-play').addEventListener('click', () => { if (playing) stop(); else play(); });
    $('hd-zoom').addEventListener('click', (event) => { const button = event.target.closest('button'); if (button) { stop(); setZoom(Number(button.dataset.zoom)); go(second); } });
    $('hd-time').addEventListener('input', (event) => { stop(); const [a, b] = ZOOMS[zoom]; go(a + (b - a) * event.target.value / 1000); });
    const face = $('hd-dial');
    const turn = (event) => {
      const r = face.getBoundingClientRect(); let f = Math.atan2(event.clientX - r.left - r.width / 2, -(event.clientY - r.top - r.height / 2)) / (Math.PI * 2); if (f < 0) f += 1;
      const before = fraction(second); if (event.type === 'pointermove' && Math.abs(f - before) > .5) f = before > .5 ? 1 : 0; // Stop at midnight instead of wrapping.
      const [a, b] = ZOOMS[zoom]; go(a + (b - a) * f);
    };
    face.addEventListener('pointerdown', (event) => { stop(); face.setPointerCapture(event.pointerId); turn(event); });
    face.addEventListener('pointermove', (event) => { if (face.hasPointerCapture(event.pointerId)) turn(event); });
    $('hd-birth').addEventListener('input', (event) => {
      const value = event.target.value; const n = Number(value); const good = value !== '' && Number.isInteger(n) && n >= 1900 && n <= year;
      const error = $('hd-birth-error'); error.hidden = good || value.length < 4; error.textContent = `Enter a year from 1900 to ${year}.`;
      const old = events.findIndex((e) => e.you); if (old >= 0) events.splice(old, 1);
      if (good) events.push({ you: true, name: 'You', ago: year - n, when: `in ${n}`, say: `You showed up about ${((year - n) * DAY / 300000).toFixed(1)} seconds before midnight.` });
      shown = null; list(); dial(); if (good) events.find((e) => e.you).button.click(); else go(second);
    });
    list(); dial(); go(0);
  },

  meeting() {
    const COLOURS = ['#fff', '#ffe07a', '#7be0b6', '#8fa6ff', '#ffb0d6']; const table = $('mc-table'); const exact = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2 });
    let rate = 0; let total = 0; let elapsed = 0; let since = 0; let timer = 0;
    // Bank the running amount before the rate changes, so earlier minutes keep their price.
    function bank() { if (!since) return; const now = Date.now(); const s = (now - since) / 1000; total += s * rate; elapsed += s; since = now; }
    function show() {
      const s = Math.floor(elapsed); text('mc-big', exact.format(total)); text('mc-time', [s >= 3600 && Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].filter((n) => n !== false).map((n) => String(n).padStart(2, '0')).join(':'));
    }
    render = () => {
      const v = read(); if (!v) return; bank(); v.people = Math.round(v.people); rate = meetingRate(v);
      text('mc-line', `${money(rate * 60)} a minute, ${money(rate * 3600)} an hour.`);
      const seats = Math.min(v.people, 24); const chairs = [...table.querySelectorAll('button')];
      while (chairs.length > seats) chairs.pop().remove();
      while (chairs.length < seats) { const chair = make('button'); chair.type = 'button'; chair.style.background = COLOURS[chairs.length % 5]; chair.addEventListener('click', () => { set('mc-people', Math.max(1, Number($('mc-people').value) - 1)); render(); }); table.append(chair); chairs.push(chair); }
      chairs.forEach((chair, i) => { const a = i / seats * Math.PI * 2 - Math.PI / 2; chair.style.left = `${50 + Math.cos(a) * 42}%`; chair.style.top = `${50 + Math.sin(a) * 41}%`; chair.setAttribute('aria-label', `Person ${i + 1} leaves`); });
      table.dataset.more = v.people > 24 ? `and ${v.people - 24} more` : ''; show();
    };
    $('mc-start').addEventListener('click', () => {
      if (since) { bank(); since = 0; clearInterval(timer); } else { since = Date.now(); timer = setInterval(() => { bank(); show(); }, 100); }
      table.classList.toggle('is-on', Boolean(since)); text('mc-start', since ? 'Pause' : 'Carry on'); show();
    });
    $('mc-reset').addEventListener('click', () => { clearInterval(timer); since = 0; total = 0; elapsed = 0; table.classList.remove('is-on'); text('mc-start', 'Start the clock'); show(); });
  }
};
tools['common-ground'] = () => {
  const site = new URL('../../', import.meta.url); const WORDS = ['', 'One thing', 'Two things', 'Three things', 'Four things', 'Five things', 'Six things', 'Seven things', 'Eight things', 'Nine things', 'Ten things', 'Eleven things', 'All twelve things'];
  const picked = new Set(); const cards = new Map(); let drafted = '';
  for (const topic of topics) {
    const chip = make('button', '', topic.name); chip.type = 'button'; chip.dataset.topic = topic.id; chip.setAttribute('aria-pressed', 'false');
    chip.addEventListener('click', () => { if (!picked.delete(topic.id)) picked.add(topic.id); render(); }); $('cg-topics').append(chip);
    const card = make('li'); const link = make('a', '', topic.link); link.href = new URL(topic.path, site).href; card.append(make('strong', '', topic.name), make('p', '', topic.say), link); cards.set(topic.id, card);
  }
  render = () => {
    const shared = commonGround([...picked]); const n = shared.length;
    for (const chip of $('cg-topics').children) chip.setAttribute('aria-pressed', String(picked.has(chip.dataset.topic)));
    $('cg-overlap').style.setProperty('--near', Math.min(1, n / 5)); text('cg-count', n ? String(n) : '');
    text('cg-big', n ? `${WORDS[n]} in common` : 'Pick something you like'); text('cg-line', INTRO);
    // Newest pick first. Cards already on screen stay put, so only the new one animates.
    const order = [...picked].reverse().map((id) => cards.get(id)); for (const card of cards.values()) if (!order.includes(card)) card.remove();
    order.forEach((card, i) => { if ($('cg-shared').children[i] !== card) $('cg-shared').insertBefore(card, $('cg-shared').children[i] || null); });
    $('cg-hello').hidden = !n; $('cg-clear').hidden = !n; text('cg-status', '');
    const box = $('cg-message'); if (box.value === drafted) box.value = hello(shared); drafted = hello(shared); // Never overwrite the visitor's own words.
  };
  $('cg-clear').addEventListener('click', () => { picked.clear(); render(); $('cg-topics').firstChild.focus(); });
  copyBox('cg', 'Copied. Paste it into a message to me.');
};
tools.subscriptions = () => {
  const KEY = 'christopher-subscriptions'; const MOST = 12;
  const EXAMPLES = [['Video streaming', 500, 'month'], ['Music', 120, 'month'], ['Gym', 1500, 'month'], ['Cloud storage', 130, 'month'], ['Shopping membership', 1500, 'year'], ['News', 2000, 'year'], ['AI assistant', 2000, 'month'], ['Games', 500, 'month']];
  const fresh = ([name, price, per]) => ({ name, price, per, plugged: false });
  const valid = (x) => x && typeof x.name === 'string' && Number.isFinite(x.price) && x.price >= 0 && x.price <= 1e7 && ['month', 'year'].includes(x.per);
  let items; try { const saved = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(saved)) items = saved.filter(valid).slice(0, MOST); } catch (_) { /* Start with the examples. */ }
  items ||= EXAMPLES.slice(0, 3).map(fresh);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (_) { /* Works until the page closes. */ } };
  function rows() {
    $('sb-list').replaceChildren(...items.map((item, i) => {
      const row = make('li'); const name = make('strong', '', item.name);
      const price = make('input'); Object.assign(price, { type: 'number', inputMode: 'decimal', min: '0', max: '10000000', step: 'any', value: item.price }); price.setAttribute('aria-label', `${item.name}: price in rupees`);
      price.addEventListener('input', () => { const n = Number(price.value); const good = price.value !== '' && n >= 0 && n <= 1e7; price.setAttribute('aria-invalid', String(!good)); if (good) { item.price = n; save(); show(); } });
      const per = make('select'); per.setAttribute('aria-label', `${item.name}: how often`); for (const word of ['month', 'year']) { const option = make('option', '', `a ${word}`); option.value = word; per.append(option); } per.value = item.per;
      per.addEventListener('change', () => { item.per = per.value; save(); show(); });
      const plug = make('button', 'button', item.plugged ? 'Unplug' : 'Plug it'); plug.type = 'button'; plug.setAttribute('aria-label', `${item.plugged ? 'Unplug' : 'Plug'} ${item.name}`); plug.addEventListener('click', () => toggle(i));
      const gone = make('button', 'text-link', 'Remove'); gone.type = 'button'; gone.setAttribute('aria-label', `Remove ${item.name}`); gone.addEventListener('click', () => { items.splice(i, 1); change(); });
      row.classList.toggle('is-plugged', item.plugged); row.append(name, price, per, plug, gone); return row;
    }));
    $('sb-examples').replaceChildren(...EXAMPLES.filter(([name]) => !items.some((item) => item.name === name)).map((example) => { const chip = make('button', '', `+ ${example[0]}`); chip.type = 'button'; chip.addEventListener('click', () => add(fresh(example))); return chip; }));
  }
  function show() {
    const r = subscriptionCost(items); const all = r.yearly + r.savedYearly; const most = Math.max(1, ...items.map((item) => item.per === 'month' ? item.price * 12 : item.price));
    text('sb-big', r.yearly ? `${money(r.yearly)} leaks out every year` : items.length ? 'No leaks left' : 'Nothing is leaking');
    text('sb-line', r.yearly ? `That’s ${money(r.monthly)} a month, and ${money(r.tenYears)} over ten years at today’s prices.` : items.length ? 'Every hole is plugged.' : 'Add a subscription to see what it drains.');
    text('sb-saved', r.savedYearly ? `Plugging holes keeps ${money(r.savedYearly)} a year in the bucket.` : 'Tap a hole to plug it.');
    const level = all ? .2 + .7 * r.savedYearly / all : .9; $('sb-water').style.transform = `translateY(${(1 - level) * 190}px)`;
    $('sb-holes').replaceChildren(...items.map((item, i) => {
      const x = 200 + (i - (items.length - 1) / 2) * Math.min(64, 240 / Math.max(1, items.length)); const yearly = item.per === 'month' ? item.price * 12 : item.price;
      const hole = draw('g', { class: item.plugged ? 'hole is-plugged' : 'hole' }, draw('title', {}, item.name), draw('path', { class: 'hole__jet', d: `M${x} 214V322`, 'stroke-width': yearly ? 4 + 14 * Math.sqrt(yearly / most) : 0 }), draw('circle', { class: 'hole__ring', cx: x, cy: 210, r: 9 }), draw('circle', { class: 'hole__hit', cx: x, cy: 222, r: 24 }));
      hole.addEventListener('click', () => toggle(i)); return hole;
    }));
  }
  function change() { save(); rows(); show(); }
  function toggle(i) { items[i].plugged = !items[i].plugged; const inList = $('sb-list').contains(document.activeElement); change(); if (inList) $('sb-list').children[i].querySelector('.button').focus(); }
  function add(item) { const full = items.length >= MOST; $('sb-error').hidden = !full; text('sb-error', `The bucket holds ${MOST}. Remove one first.`); if (!full) { items.push(item); change(); } return !full; }
  $('sb-form').addEventListener('submit', (event) => { event.preventDefault(); const name = $('sb-name').value.trim(); if (!name) { $('sb-error').hidden = false; text('sb-error', 'Give it a name first.'); return; } if (add({ name, price: 0, per: 'month', plugged: false })) { $('sb-name').value = ''; const box = $('sb-list').lastChild.querySelector('input'); box.focus(); box.select(); } });
  rows(); show();
};

tools['family-line'] = () => {
  const COLOURS = ['#8fa6ff', '#ffe07a', '#7be0b6', '#ffb0d6', '#fff']; const year = new Date().getFullYear(); const past = stops(year); let picked = null;
  let at = 0; let moving = 0; let line = null; let flags = new Map();
  const near = (n, step) => Math.round(n / step) * step;
  const born = (n) => { const ago = line.age + n * line.gap; const when = year - ago; if (ago >= 12000) return `about ${count.format(near(ago, 1000))} years ago`; if (n < 2) return n ? `around ${Math.round(when)}` : `in ${when}`; const step = ago > 2000 ? 100 : 10; return when > 0 ? `around ${near(when, step)}` : `around ${Math.max(step, near(1 - when, step))} BCE`; };
  const length = (n) => n < 1000 ? plural(n, 'metre') : `${(n / 1000).toFixed(1)} km`;
  function person(i, x) {
    const you = i === 0; const tall = 150 + (i * i * 7 + i * 5) % 26; const top = 250 - tall; const on = i === Math.round(at);
    const group = draw('g', { transform: `translate(${x} 0)`, class: on ? 'person is-on' : 'person' }, draw('path', { d: `M-27 250V${top + 78}a27 27 0 0 1 54 0V250z`, fill: you ? '#ff6b57' : COLOURS[i % 5] }), draw('circle', { cx: 0, cy: top + 24, r: 21, fill: you ? '#ff6b57' : COLOURS[i % 5] }));
    if (flags.has(i)) group.append(draw('path', { d: `M0 ${top - 4}v-34h30l-8 10 8 10H0`, fill: '#ffe07a', stroke: '#ffe07a', 'stroke-width': 3 }));
    return group;
  }
  let ahead = null; const people = (n) => n === 1 ? '1 person' : `${count.format(n)} people`;
  // Keep the current stop in view inside the list, without moving the page.
  function reveal(button) { const list = $('fl-moments'); const top = button.offsetTop - list.offsetTop; if (top < list.scrollTop || top + button.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = top - list.clientHeight / 2; }
  function paintQueue() { const first = Math.max(0, Math.floor(at) - 4); $('fl-people').replaceChildren(...Array.from({ length: 10 }, (_, k) => first + k).filter((i) => i <= line.last).map((i) => person(i, 300 + (i - at) * 84))); }
  function label() {
    const n = Math.round(at); const range = $('fl-walk'); range.value = Math.log(n + 1) / Math.log(line.last + 1) * 1000; paint(range);
    text('fl-big', relation(n)); range.setAttribute('aria-valuetext', `${relation(n)}, born ${born(n)}`);
    text('fl-line', `Born ${born(n)}.${n ? ` ${plural(n, 'person')} back. Standing a metre apart, the queue is ${length(n)} long.`.replace('persons', 'people') : ' The front of the queue.'}`);
    $('fl-back').disabled = n >= line.last; $('fl-forward').disabled = n <= 0;
    const here = past.filter((e) => e.n === n && n); for (const e of past) e.button.toggleAttribute('data-on', here.includes(e));
    $('fl-source').hidden = !here.length; $('fl-next').hidden = !!here.length; if (here.length && !moving) reveal(here[0].button);
    if (!here.length) {
      const next = past.findLast((e) => e.n > n); const last = past.find((e) => e.n && e.n < n); $('fl-moment').hidden = !next || !!moving; if (!next || moving) return;
      const away = next.n - n; text('fl-title', n ? 'Somewhere in between' : 'You’re at the front'); text('fl-text', `${last ? `${last.name}: ${people(n - last.n)} ago. ` : ''}${next.name}: ${people(away)} further back.`);
      text('fl-next', `Walk to ${next.name}`); ahead = next; return;
    }
    $('fl-moment').hidden = false;
    if (here.length) { const e = here.includes(picked) ? picked : here[0]; const also = here.filter((x) => x !== e).map((x) => x.name); text('fl-title', e.name); text('fl-text', `${e.when[0].toUpperCase()}${e.when.slice(1)}. ${e.say}${also.length ? ` Also in her time: ${also.join(', ')}.` : ''}`); $('fl-source').href = e.url; text('fl-source', `Source: ${e.source}`); }
  }
  function halt() { cancelAnimationFrame(moving); moving = 0; }
  function jump(n) { halt(); at = clamp(n, 0, line.last); paintQueue(); label(); }
  function walk(n) {
    if (calm) { jump(n); return; } halt(); const from = Math.log(at + 1); const to = Math.log(n + 1); const start = performance.now(); const time = clamp(500 + Math.abs(to - from) * 260, 500, 2200);
    const step = (now) => { const t = Math.min(1, (now - start) / time); const ease = t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2; at = t === 1 ? n : Math.exp(from + (to - from) * ease) - 1; if (t === 1) moving = 0; paintQueue(); label(); if (t < 1) moving = requestAnimationFrame(step); };
    moving = requestAnimationFrame(step);
  }
  for (const e of past) { e.button = make('button'); e.button.type = 'button'; e.button.addEventListener('click', () => { picked = e; walk(e.n); }); const item = make('li'); item.append(e.button); $('fl-moments').prepend(item); }
  render = () => {
    const v = read(); if (!v) return; v.birth = Math.round(v.birth); halt();
    line = familyLine({ birth: v.birth, gap: v.gap, year }); flags = new Map();
    for (const e of past) { e.n = ancestorAt(line, e.ago); e.button.replaceChildren(make('b', '', e.n ? count.format(e.n) : 'You'), make('span', '', e.name)); if (e.n) flags.set(e.n, e); }
    jump(Math.min(Math.round(at), line.last));
  };
  $('fl-next').addEventListener('click', () => { if (ahead) { picked = ahead; walk(ahead.n); } });
  $('fl-walk').addEventListener('input', (event) => jump(Math.round(Math.exp(event.target.value / 1000 * Math.log(line.last + 1)) - 1)));
  $('fl-back').addEventListener('click', () => jump(Math.round(at) + 1)); $('fl-forward').addEventListener('click', () => jump(Math.round(at) - 1));
  const queue = $('fl-queue'); let grip = null;
  queue.addEventListener('pointerdown', (event) => { halt(); grip = { x: event.clientX, at }; queue.setPointerCapture(event.pointerId); });
  queue.addEventListener('pointermove', (event) => { if (!grip || !queue.hasPointerCapture(event.pointerId)) return; at = clamp(grip.at - (event.clientX - grip.x) / queue.getBoundingClientRect().width * 600 / 84, 0, line.last); paintQueue(); label(); });
  for (const name of ['pointerup', 'pointercancel']) queue.addEventListener(name, () => { if (grip) { grip = null; jump(Math.round(at)); } });
};

tools['need-a-meeting'] = () => {
  let answers = {}; let drafted = '';
  render = () => {
    const { question, verdict, asked } = decide(answers); const at = asked.length;
    $('nm-trail').replaceChildren(...asked.map((id) => { const item = make('li'); const button = make('button', '', questions[id].short); button.type = 'button'; button.append(make('b', '', answers[id] ? 'Yes' : 'No')); button.setAttribute('aria-label', `${questions[id].short}: ${answers[id] ? 'yes' : 'no'}. Change answer`); button.addEventListener('click', () => { for (const later of asked.slice(asked.indexOf(id))) delete answers[later]; render(); $('nm-yes').focus(); }); item.append(button); return item; }));
    $('nm-ask').hidden = !question; $('nm-restart').hidden = !at; $('nm-result').hidden = !verdict;
    if (question) { text('nm-question', questions[question].ask); text('nm-hint', questions[question].hint); text('nm-big', at ? 'Still deciding' : 'An hour, for now'); text('nm-why', 'Answer honestly. The block on the calendar will react.'); }
    const block = $('nm-block'); block.dataset.state = verdict ? verdict.id : 'open'; block.style.height = `${verdict ? verdict.size : 100 - at * 8}%`; text('nm-label', verdict ? verdict.label : 'Your meeting');
    if (verdict) {
      text('nm-big', verdict.title); text('nm-why', verdict.why); $('nm-cost').hidden = verdict.id !== 'meeting'; $('nm-draft').hidden = !verdict.draft; text('nm-status', '');
      const box = $('nm-message'); if (box.value === drafted || !box.value) box.value = verdict.draft; drafted = verdict.draft;
    }
  };
  const answer = (value) => { const { question } = decide(answers); if (!question) return; answers[question] = value; render(); if (decide(answers).verdict) $('nm-big').focus(); };
  $('nm-yes').addEventListener('click', () => answer(true)); $('nm-no').addEventListener('click', () => answer(false));
  $('nm-restart').addEventListener('click', () => { answers = {}; render(); $('nm-yes').focus(); });
  copyBox('nm', 'Copied.');
};
tools[root.dataset.tool]();
render();

// The "guess first" step shared by the lessons. Calls back once, after the answer is shown.
export const $ = (id) => document.getElementById(id);
export const text = (id, value) => { $(id).textContent = value; };
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export function guess(options, right, done) {
  options.forEach((option, i) => {
    const button = document.createElement('button'); button.type = 'button'; button.textContent = option; $('gs-options').append(button);
    button.addEventListener('click', () => {
      text('gs-mark', i === right ? 'Good guess. Now see it happen.' : 'Hold that thought, and see what happens.');
      $('gs-guess').hidden = true; $('gs-open').hidden = false; document.querySelector('.tool__grid').classList.add('is-open'); $('gs-stage').hidden = false; done(i === right);
      $('gs-title').focus({ preventScroll: true }); if (innerWidth <= 900) $('gs-stage').scrollIntoView({ block: 'start' });
    });
  });
}
// Write only when the words change, so screen readers aren't told the same thing twice.
export const say = (id, words) => { if ($(id).textContent !== words) text(id, words); };
// A slider that fills as it moves, with its value written in the label.
export function slide(id, label, moved) {
  const input = $(id); const paint = () => { input.style.setProperty('--at', `${(input.value - input.min) / (input.max - input.min) * 100}%`); const words = label(Number(input.value)); if ($(`${id}-now`)) text(`${id}-now`, words); input.setAttribute('aria-valuetext', words); };
  input.addEventListener('input', () => { paint(); moved(Number(input.value)); }); paint(); return { get value() { return Number(input.value); }, set value(v) { input.value = v; paint(); } };
}
// A row of buttons where one is picked.
export function pick(id, chosen) { $(id).addEventListener('click', (event) => { const button = event.target.closest('button'); if (!button) return; for (const other of $(id).querySelectorAll('button')) other.setAttribute('aria-pressed', String(other === button)); chosen(button.value); }); }

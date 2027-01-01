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

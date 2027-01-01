(() => {
  'use strict';
  const root = document.documentElement;
  const $ = (id) => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isNight = () => root.dataset.scene === 'night';
  const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
  let wakeMind = () => {};

  /* Awake and asleep: the day and night themes. */
  const toggle = $('scene-toggle');
  function paint(scene) {
    const night = scene === 'night';
    root.dataset.scene = scene; root.dataset.theme = night ? 'dark' : 'light';
    toggle.setAttribute('aria-label', night ? 'Wake up: switch to day' : 'Go to sleep: switch to night');
    wakeMind();
  }
  paint(root.dataset.scene);
  toggle.addEventListener('click', () => {
    const scene = isNight() ? 'day' : 'night';
    try { localStorage.setItem('christopher-scene', scene); } catch (_) { /* Still works for this page. */ }
    paint(scene);
  });
  addEventListener('storage', (event) => { if (event.key === 'christopher-scene') paint(event.newValue === 'night' ? 'night' : 'day'); });
  if (!calm) addEventListener('pointermove', (event) => {
    const r = toggle.getBoundingClientRect();
    const angle = Math.atan2(event.clientY - r.top - r.height / 2, event.clientX - r.left - r.width / 2);
    toggle.style.setProperty('--px', `${Math.cos(angle) * 6}px`); toggle.style.setProperty('--py', `${Math.sin(angle) * 4}px`);
  }, { passive: true });

  /* The head: thoughts are circles that collide with each other and the inside of the skull.
     Units are the head drawing's own (600 wide). Awake they fall; asleep they drift. */
  const mind = $('mind');
  if (mind) {
    const tilt = $('mind-tilt');
    const shape = $('mind-shape');
    const length = shape.getTotalLength();
    const wall = Array.from({ length: 72 }, (_, i) => { const p = shape.getPointAtLength(length * i / 72); return [p.x, p.y]; });
    const middle = [332, 235];
    const bodies = [...tilt.querySelectorAll('.thought')].map((node, i) => ({
      node, r: Number(node.dataset.r), x: 210 + (i % 4) * 82, y: 150 + Math.floor(i / 4) * 80, vx: 0, vy: 0, a: (i * 47 % 50) - 25, va: 0
    }));
    let scale = 1; let angle = 0; let lean = 0; let frame = 0; let last = 0; let still = 0; let held = null;
    function layout() {
      scale = tilt.offsetWidth / 600;
      for (const b of bodies) b.node.style.width = b.node.style.height = `${b.r * 2 * scale}px`;
      draw();
    }
    function draw() {
      for (const b of bodies) b.node.style.transform = `translate(${(b.x - b.r) * scale}px,${(b.y - b.r) * scale}px) rotate(${b.a}deg)`;
      tilt.style.transform = `rotate(${angle}deg)`;
    }
    function contain(b) {
      let best = Infinity; let nx = 0; let ny = 0;
      for (let i = 0; i < wall.length; i++) {
        const [ax, ay] = wall[i]; const [bx, by] = wall[(i + 1) % wall.length];
        const ex = bx - ax; const ey = by - ay; const size = Math.hypot(ex, ey) || 1;
        // The outline runs clockwise, so the inward normal is (-ey, ex).
        const distance = ((b.x - ax) * -ey + (b.y - ay) * ex) / size;
        if (distance < best) { best = distance; nx = -ey / size; ny = ex / size; }
      }
      if (best >= b.r) return;
      b.x += nx * (b.r - best); b.y += ny * (b.r - best);
      const into = b.vx * nx + b.vy * ny;
      if (into < 0) { b.vx -= nx * into * 1.35; b.vy -= ny * into * 1.35; b.va = (b.vx * -ny + b.vy * nx) * .9; }
    }
    function step(dt) {
      const rad = angle * Math.PI / 180; const night = isNight();
      const gx = night ? 0 : Math.sin(rad) * 1500; const gy = night ? 0 : Math.cos(rad) * 1500;
      for (const b of bodies) {
        if (night) { const t = performance.now() / 1900 + b.r * 3; b.vx += Math.cos(t) * 46 * dt + (middle[0] - b.x) * .12 * dt; b.vy += Math.sin(t * 1.3) * 46 * dt + (middle[1] - b.y) * .12 * dt; }
        b.vx += gx * dt; b.vy += gy * dt;
        if (held && held.b === b) { b.vx = clamp((held.x - b.x) * 16, -1500, 1500); b.vy = clamp((held.y - b.y) * 16, -1500, 1500); }
        const drag = Math.exp(-(night ? .5 : .9) * dt); b.vx *= drag; b.vy *= drag; b.va *= Math.exp(-2.2 * dt);
        b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt;
      }
      for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) {
        const a = bodies[i]; const b = bodies[j]; const dx = b.x - a.x; const dy = b.y - a.y;
        const gap = Math.hypot(dx, dy) || .01; const overlap = a.r + b.r - gap;
        if (overlap <= 0) continue;
        const nx = dx / gap; const ny = dy / gap; const push = overlap * .5;
        a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push;
        const into = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (into < 0) { const k = into * .62; a.vx += nx * k; a.vy += ny * k; b.vx -= nx * k; b.vy -= ny * k; const spin = ((b.vx - a.vx) * -ny + (b.vy - a.vy) * nx) * .12; a.va += spin; b.va += spin; }
      }
      bodies.forEach(contain);
    }
    function tick(now) {
      const dt = Math.min((now - last) / 1000, .032); last = now;
      angle += (lean - angle) * Math.min(1, dt * 7);
      for (let i = 0; i < 4; i++) step(dt / 4);
      draw();
      const energy = Math.max(...bodies.map((b) => Math.hypot(b.vx, b.vy)));
      still = energy < 14 && Math.abs(lean - angle) < .05 && !held && !isNight() ? still + dt : 0;
      frame = still > .6 || !visible ? 0 : requestAnimationFrame(tick);
    }
    let visible = true;
    wakeMind = () => { still = 0; if (!frame && visible && !calm) { last = performance.now(); frame = requestAnimationFrame(tick); } };
    for (let i = 0; i < (calm ? 900 : 60); i++) step(.008);
    if (calm) bodies.forEach((b) => { b.vx = b.vy = 0; });
    layout(); wakeMind();
    new ResizeObserver(layout).observe(tilt);
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) wakeMind(); }).observe(mind);

    const local = (event) => {
      const r = tilt.getBoundingClientRect(); const rad = -angle * Math.PI / 180;
      const dx = event.clientX - r.left - r.width / 2; const dy = event.clientY - r.top - r.height / 2;
      return { x: (dx * Math.cos(rad) - dy * Math.sin(rad) + tilt.offsetWidth / 2) / scale, y: (dx * Math.sin(rad) + dy * Math.cos(rad) + tilt.offsetHeight / 2) / scale };
    };
    const bubble = $('bubble'); const link = $('bubble-link');
    function say(node) {
      tilt.querySelector('.is-said')?.classList.remove('is-said'); node.classList.add('is-said');
      $('bubble-text').textContent = node.dataset.say;
      link.hidden = !node.dataset.url;
      if (node.dataset.url) { link.href = node.dataset.url; link.textContent = node.dataset.link; }
      if (!calm) bubble.animate([{ transform: 'scale(.94) rotate(-1deg)' }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.3,1.9,.5,1)' });
    }
    for (const b of bodies) {
      b.node.addEventListener('pointerdown', (event) => {
        if (event.button || calm) return;
        held = { b, ...local(event), id: event.pointerId }; b.node.setPointerCapture(event.pointerId); wakeMind();
      });
      b.node.addEventListener('pointermove', (event) => { if (held && held.b === b) Object.assign(held, local(event)); });
      for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) b.node.addEventListener(type, () => { if (held && held.b === b) held = null; });
      b.node.addEventListener('click', () => {
        say(b.node);
        if (!calm) { b.vy -= 380; b.va += 260; wakeMind(); }
      });
    }
    if (!calm && matchMedia('(hover: hover)').matches) mind.closest('.hero').addEventListener('pointermove', (event) => {
      if (held) return;
      const r = mind.getBoundingClientRect(); lean = clamp((event.clientX - r.left - r.width / 2) / innerWidth * 14, -7, 7); wakeMind();
    });
    $('shake').addEventListener('click', () => {
      for (const b of bodies) { b.vx += (Math.random() - .5) * 1900; b.vy -= 500 + Math.random() * 900; b.va += (Math.random() - .5) * 900; }
      if (calm) { const spoken = bodies.indexOf(bodies.find((b) => b.node.classList.contains('is-said'))); say(bodies[(spoken + 1) % bodies.length].node); return; }
      wakeMind();
      mind.animate([0, -16, 14, -10, 7, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 520 });
    });
  }

  /* Hello, said a few ways. */
  const greetings = ['hello.', 'வணக்கம்.', '{:ok, "hello"}', 'console.log("hi")', 'hello.'];
  let greeting = 0;
  $('hello').addEventListener('click', () => { greeting = (greeting + 1) % (greetings.length - 1); $('hello-word').textContent = greetings[greeting]; });

  /* Posts: the head in the header fills up as you read. */
  const sheet = document.querySelector('.post-page .prose');
  if (sheet) {
    const fill = () => { const r = sheet.getBoundingClientRect(); root.style.setProperty('--read', clamp((120 - r.top) / Math.max(1, r.height - innerHeight * .6), 0, 1).toFixed(3)); };
    addEventListener('scroll', fill, { passive: true }); addEventListener('resize', fill); fill();
  }

  /* Tools: show one category at a time. */
  const filter = $('tools-filter');
  if (filter) filter.addEventListener('click', (event) => {
    const button = event.target.closest('button'); if (!button) return;
    for (const other of filter.children) other.setAttribute('aria-pressed', String(other === button));
    for (const group of document.querySelectorAll('.tools-group')) group.hidden = button.dataset.show !== 'all' && group.dataset.group !== button.dataset.show;
  });

  /* The bookshelf. */
  const shelf = $('shelf');
  if (shelf) fetch(shelf.dataset.booksUrl).then((response) => { if (!response.ok) throw new Error('Unavailable'); return response.json(); }).then(({ books }) => {
    const row = $('shelf-row'); let current = null;
    const show = (node, book) => {
      if (current) { current.classList.remove('is-out'); current.tabIndex = -1; }
      current = node; node.classList.add('is-out'); node.tabIndex = 0;
      $('shelf-card').href = `https://www.goodreads.com/book/show/${encodeURIComponent(book.id)}`;
      $('shelf-cover').src = `${shelf.dataset.coverBase}${encodeURIComponent(book.id)}.jpg`;
      $('shelf-book').textContent = book.title; $('shelf-author').textContent = book.author;
      $('shelf-meta').textContent = [book.rating ? `${book.rating} out of 5` : 'Unrated', book.pages && `${book.pages} pages`].filter(Boolean).join(', ');
    };
    const nodes = books.map((book, i) => {
      const node = document.createElement('button'); node.type = 'button'; node.tabIndex = -1;
      node.className = `spine spine--${i * 7 % 6}${book.rating === 5 ? ' spine--five' : ''}`;
      node.style.setProperty('--w', `${Math.round(27 + (book.pages || 250) / 24)}px`);
      node.style.setProperty('--h', `${74 + Number(book.id) % 24}%`);
      node.setAttribute('aria-label', `${book.title} by ${book.author}`);
      const label = document.createElement('span'); label.textContent = book.title.split(/[:(]/)[0].trim(); node.append(label);
      for (const type of ['pointerenter', 'focus', 'click']) node.addEventListener(type, () => show(node, book));
      return node;
    });
    row.append(...nodes);
    row.addEventListener('keydown', (event) => {
      const move = { ArrowRight: 1, ArrowLeft: -1 }[event.key]; if (!move) return;
      event.preventDefault(); nodes[(nodes.indexOf(document.activeElement) + move + nodes.length) % nodes.length].focus();
    });
    show(nodes[0], books[0]); $('shelf-stage').hidden = false;
  }).catch(() => { /* The link to the reading log still works. */ });
})();

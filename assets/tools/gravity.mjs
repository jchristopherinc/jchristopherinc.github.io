// Gravity between equal or unequal point masses in a plane, with G = 1. A body is [x, y, vx, vy, mass].
// Fourth-order Runge-Kutta. The step shrinks when two bodies come close, where the pull changes fastest.
const copy = (bodies) => bodies.map((body) => [...body]);
function pull(bodies) {
  const out = bodies.map(() => [0, 0]);
  for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) {
    const dx = bodies[j][0] - bodies[i][0]; const dy = bodies[j][1] - bodies[i][1]; const r2 = dx * dx + dy * dy; const k = 1 / (r2 * Math.sqrt(r2));
    out[i][0] += dx * k * bodies[j][4]; out[i][1] += dy * k * bodies[j][4]; out[j][0] -= dx * k * bodies[i][4]; out[j][1] -= dy * k * bodies[i][4];
  }
  return out;
}
function slope(bodies) { const a = pull(bodies); return bodies.map((b, i) => [b[2], b[3], a[i][0], a[i][1]]); }
const shift = (bodies, k, h) => bodies.map((b, i) => [b[0] + k[i][0] * h, b[1] + k[i][1] * h, b[2] + k[i][2] * h, b[3] + k[i][3] * h, b[4]]);
function closest(bodies) { let best = Infinity; for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) best = Math.min(best, Math.hypot(bodies[i][0] - bodies[j][0], bodies[i][1] - bodies[j][1])); return best; }
export function advance(bodies, time) {
  let now = copy(bodies); let left = time;
  while (left > 1e-12) {
    const h = Math.min(left, .0025, Math.max(1e-6, .0025 * closest(now) ** 1.5));
    const a = slope(now); const b = slope(shift(now, a, h / 2)); const c = slope(shift(now, b, h / 2)); const d = slope(shift(now, c, h));
    now = now.map((body, i) => [0, 1, 2, 3].map((n) => body[n] + h / 6 * (a[i][n] + 2 * b[i][n] + 2 * c[i][n] + d[i][n])).concat(body[4])); left -= h;
  }
  return now;
}
export function energy(bodies) {
  let sum = 0; for (let i = 0; i < bodies.length; i++) { const b = bodies[i]; sum += b[4] * (b[2] ** 2 + b[3] ** 2) / 2; for (let j = i + 1; j < bodies.length; j++) sum -= b[4] * bodies[j][4] / Math.hypot(b[0] - bodies[j][0], b[1] - bodies[j][1]); } return sum;
}
export const gap = (one, two) => Math.max(...one.map((body, i) => Math.hypot(body[0] - two[i][0], body[1] - two[i][1])));
export const nudged = (bodies, by) => copy(bodies).map((body, i) => i ? body : [body[0] + by, ...body.slice(1)]);
// The body that has left for good: far from a close pair, moving out, and too fast for them to pull back.
export function escaped(bodies, far = 4) {
  if (bodies.length < 3) return -1;
  return bodies.findIndex((b, i) => {
    const rest = bodies.filter((_, j) => j !== i); const m = rest.reduce((s, r) => s + r[4], 0); const mean = (n) => rest.reduce((s, r) => s + r[n] * r[4], 0) / m;
    const x = b[0] - mean(0); const y = b[1] - mean(1); const u = b[2] - mean(2); const v = b[3] - mean(3); const r = Math.hypot(x, y);
    const pair = Math.hypot(rest[0][0] - rest[1][0], rest[0][1] - rest[1][1]); // Otherwise this body may be half of the pair.
    return r > far && pair < r / 2 && x * u + y * v > 0 && (u * u + v * v) / 2 > (m + b[4]) / r;
  });
}
// How long two copies stay together when one body starts slightly out of place.
export function partingTime(bodies, by, { apart = .5, limit = 60, step = .05 } = {}) {
  let one = copy(bodies); let two = nudged(bodies, by);
  for (let t = step; t <= limit; t += step) { one = advance(one, step); two = advance(two, step); if (gap(one, two) > apart) return t; }
  return null;
}

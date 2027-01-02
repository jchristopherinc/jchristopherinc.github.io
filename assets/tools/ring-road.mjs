// Cars on a 230 metre ring, like the 2008 experiment. Each driver aims for a speed that suits the gap ahead, and takes
// a moment to get there (the "optimal velocity" model). The numbers are tuned so that about 20 cars is the tipping point.
export const LENGTH = 230; const REACT = 1.6; const TOP = 8.5; const WIDE = 3.2; const MID = 9.5; const BUMPER = 4.5; export const STEP = .05;
const base = Math.tanh((MID - BUMPER) / WIDE); export const wanted = (gap) => Math.max(0, TOP * (Math.tanh((gap - MID) / WIDE) + base) / (1 + base));
export const gaps = (cars) => cars.map((car, i) => { const n = cars.length; return n < 2 ? LENGTH : ((cars[(i + 1) % n].at - car.at) % LENGTH + LENGTH) % LENGTH; });
export function road(n) { if (!Number.isInteger(n) || n < 2 || n > 30) throw new RangeError('cars must be a whole number from 2 to 30.'); const gap = LENGTH / n; return Array.from({ length: n }, (_, i) => ({ at: i * gap, speed: wanted(gap) })); }
// `calm`: car 0 ignores the rush to catch up and holds just above the average speed, unless it gets too close.
export function drive(cars, { brake = -1, calm = false, steady = null } = {}) {
  const gap = gaps(cars); const mean = cars.reduce((sum, c) => sum + c.speed, 0) / cars.length; const hold = steady ?? mean;
  return cars.map((car, i) => { let want = wanted(gap[i]); if (calm && i === 0) want = gap[i] > 7 ? Math.min(hold + .15, TOP) : want; let speed = Math.max(0, car.speed + REACT * (want - car.speed) * STEP); if (i === brake) speed = Math.max(0, speed - 4 * STEP); return { at: (car.at + speed * STEP) % LENGTH, speed }; });
}
export const pace = (cars) => { const speeds = cars.map((c) => c.speed * 3.6); return { average: speeds.reduce((a, b) => a + b) / speeds.length, slowest: Math.min(...speeds), fastest: Math.max(...speeds), stopped: speeds.filter((s) => s < 3).length }; };
export function settle(n, { seconds = 240, tap = true, calm = false } = {}) { let cars = road(n); const even = pace(cars).average; for (let t = 0; t < seconds; t += STEP) cars = drive(cars, { brake: tap && t >= 5 && t < 6.5 ? 0 : -1, calm: calm && t > seconds / 2 }); return { even, ...pace(cars) }; }

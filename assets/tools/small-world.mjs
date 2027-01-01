// A small world: people in a ring who know only their nearest neighbours, plus a few random friendships.
// Friendships are added, never swapped, so nobody loses a neighbour.
export const PEOPLE = 1000; export const NEAR = 5; // 5 on each side, so 10 friends each
export function ring(n = PEOPLE, near = NEAR) {
  return Array.from({ length: n }, (_, i) => Array.from({ length: near }, (_, k) => [(i + k + 1) % n, (i - k - 1 + n) % n]).flat());
}
// Joins two people who don't know each other yet. Changes `friends` and returns the pair.
export function befriend(friends, random = Math.random) {
  const n = friends.length; if (friends.every((list) => list.length >= n - 1)) throw new RangeError('Everyone already knows everyone.');
  for (;;) { const a = Math.floor(random() * n); const b = Math.floor(random() * n); if (a === b || friends[a].includes(b)) continue; friends[a].push(b); friends[b].push(a); return [a, b]; }
}
// Steps from one person to everyone, and who each was reached through.
export function reach(friends, from) {
  const steps = new Int32Array(friends.length).fill(-1); const via = new Int32Array(friends.length).fill(-1); const queue = [from]; steps[from] = 0;
  for (let at = 0; at < queue.length; at++) { const a = queue[at]; for (const b of friends[a]) if (steps[b] < 0) { steps[b] = steps[a] + 1; via[b] = a; queue.push(b); } }
  return { steps, via };
}
export function chain({ via }, to) { const path = [to]; while (via[path[0]] >= 0) path.unshift(via[path[0]]); return path; }
// Average steps between every pair of people.
export function apart(friends) { let sum = 0; for (let i = 0; i < friends.length; i++) for (const s of reach(friends, i).steps) sum += s; return sum / (friends.length * (friends.length - 1)); }

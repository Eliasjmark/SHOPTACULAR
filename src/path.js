// Samma hinder används för spelare och botarnas sökning i ett halvmeterstort rutnät.
const walls = [
  [-7.45, -1.75, 6.45, -0.55],
  [-1.48, -0.48, 2.67, 1.5],
  [-6.1, -5.22, -2.35, -3.18],
  [3, -5.3, 7, -2.8],
  [-14, -10, -9, -5.8],
  [-3.65, 4.4, -2.35, 5.6],
  [2.12, 4.6, 3.45, 5.8],
  [-6.1, 3.18, -5.1, 4.15],
  [4.92, 3.28, 5.97, 4.32],
  [6.36, 3.56, 8.35, 5.32],
  [-15, -4, -9.25, 3.88],
  [8, -10, 15, 5.5],
  [-8, -10, -6.8, -8.4],
];
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export function free(x, z) {
  return (
    x >= -11 &&
    x <= 8 &&
    z >= -8 &&
    z <= 8.5 &&
    !walls.some(([l, t, r, b]) => x >= l && x <= r && z >= t && z <= b)
  );
}
export function move(a, x, z, speed, dt) {
  const d = Math.hypot(x, z);
  a.walk = false;
  if (d < 0.05) return;
  const k = Math.min(1, (speed * dt) / d);
  if (free(a.x + x * k, a.z)) a.x += x * k;
  if (free(a.x, a.z + z * k)) a.z += z * k;
  a.rot = Math.atan2(x, z);
  a.walk = true;
}
const grid = [];
for (let x = -11; x <= 8; x += 0.5) for (let z = -8; z <= 8.5; z += 0.5) if (free(x, z)) grid.push({ x, z });
for (const n of grid) n.near = grid.filter((b) => dist(b, n) === 0.5);
const closest = (a) => grid.reduce((p, n) => (dist(n, a) < dist(p, a) ? n : p));
function route(a, t) {
  const start = closest(a),
    goal = closest(t),
    q = [start],
    prev = new Map([[start, null]]);
  for (const n of q) {
    if (n === goal) {
      const path = [];
      for (let p = n; p && p !== start; p = prev.get(p)) path.unshift({ x: p.x, z: p.z });
      return path;
    }
    for (const p of n.near)
      if (!prev.has(p)) {
        prev.set(p, n);
        q.push(p);
      }
  }
  return [];
}
export function approach(a, t, dt, speed, range = 0.65) {
  if (dist(a, t) < range) {
    a.walk = false;
    a.path = [];
    return true;
  }
  if (!a.path?.length || a.repath <= 0) {
    a.path = route(a, t);
    a.repath = 0.8;
  }
  a.repath -= dt;
  while (a.path.length && dist(a, a.path[0]) < 0.13) a.path.shift();
  const next = a.path[0] || t;
  move(a, next.x - a.x, next.z - a.z, speed, dt);
  return false;
}

import assert from "node:assert/strict";
import { Show } from "./src/game.js";
import { cops, bodies, separate } from "./src/crowd.js";
import { dist, free, gap } from "./src/path.js";

// Ingen ska kunna gå rakt igenom någon annan, och ingen ska kunna bli instängd.
const dt = 1 / 30;
const mobile = [0, 1, 2, 4, 5, 7];
function show(role = 0, humans = null, seed = 5) {
  const g = new Show(false, seed);
  g.s.ranks = g.s.ranks.map(() => 1);
  g.s.role = role;
  if (humans) g.s.humans = g.s.crew.map((_, i) => (humans.includes(i) ? i : -1));
  return g;
}
const put = (a, x, z) => Object.assign(a, { x, z, dx: 0, dz: 0, path: [], walk: false });
function overlap(g) {
  let worst = 0;
  const all = bodies(g),
    player = (b) => g.s.crew.some((a, i) => a === b && g.human(i));
  for (let i = 0; i < all.length; i++)
    for (let j = i + 1; j < all.length; j++)
      if (player(all[i]) || player(all[j]))
        worst = Math.max(worst, gap(all[i], all[j]) - dist(all[i], all[j]));
  return worst;
}

// Spring mot varje kamrat från sexton håll. Man får glida runt men aldrig passera genom mitten.
let closest = 9;
for (const other of mobile.slice(1))
  for (let n = 0; n < 16; n++) {
    const g = show(0),
      a = g.s.crew[0],
      b = g.s.crew[other];
    const angle = (n / 16) * Math.PI * 2;
    mobile.forEach((i, k) => put(g.s.crew[i], -9 + k * 3, -7));
    put(b, 0, 5);
    b.wait = 99;
    put(a, -Math.sin(angle) * 2.5, 5 - Math.cos(angle) * 2.5);
    for (let i = 0; i < 30; i++) {
      g.tick(dt, { x: Math.sin(angle), z: Math.cos(angle), run: true });
      closest = Math.min(closest, dist(a, b));
    }
  }
assert.ok(closest > 0.85, "Gick igenom en kamrat: " + closest);

// Medspelare i vänrum är lika fasta, även när båda springer mot varandra.
{
  const g = show(-1, [0, 2]),
    [a, , b] = g.s.crew;
  put(a, -3, 5);
  put(b, 1, 5);
  for (let i = 0; i < 60; i++) {
    g.tick(dt, { 0: { x: 1, z: 0, run: true }, 2: { x: -1, z: 0, run: true } });
    assert.ok(dist(a, b) > 0.85 && a.x < b.x, "Medspelarna gick igenom varandra");
  }
}

// Den smala gången vid lastplatsen: en kamrat i vägen får inte stänga den.
for (const way of [1, -1])
  for (const human of [false, true]) {
    const g = show(-1, human ? [0, 5] : [0]),
      a = g.s.crew[0];
    put(a, 7.5, way > 0 ? -7 : -1);
    put(g.s.crew[5], 7.5, -4);
    if (!human) g.s.crew[5].wait = 99;
    let steps = 0;
    while ((way > 0 ? a.z < -2 : a.z > -6) && steps++ < 300) g.tick(dt, { 0: { x: 0, z: way } });
    assert.ok(steps < 300, "Fast i gången, håll " + way);
  }

// Även under razzian ska en väg ut från scenen vara öppen.
{
  const g = show();
  g.s.time = 10;
  g.s.raid = { at: 5, end: 16 };
  const p = cops(g.s),
    open = (x, z) => free(x, z) && p.every((c) => Math.hypot(c.x - x, c.z - z) >= gap(c, c));
  const queue = [[0, 7]],
    seen = new Set(["0,7"]);
  for (const [x, z] of queue)
    for (const [i, j] of [[0.05, 0], [-0.05, 0], [0, 0.05], [0, -0.05]]) {
      const n = [+(x + i).toFixed(2), +(z + j).toFixed(2)];
      if (!seen.has("" + n) && open(...n)) {
        seen.add("" + n);
        queue.push(n);
      }
    }
  assert.ok(seen.has("0,1.6"), "Instängd av polisen");
}

// En helautomatisk sändning har ingen spelare. Då får krockarna inte flytta någon.
{
  const g = new Show(true, 3);
  g.s.visitor = { x: 1, z: 2.5 };
  put(g.s.crew[2], 1.2, 2.5);
  g.s.ranks[2] = 1;
  separate(g);
  assert.equal(g.s.visitor.x, 1);
}

// En bot vars plats är upptagen ställer sig bredvid och fortsätter jobba.
{
  const g = show(2),
    s = g.s;
  s.stock = 1;
  g.go();
  put(s.crew[2], -1.85, 1.62);
  put(s.crew[0], -4, 2);
  let good = 0;
  for (let i = 0; i < 1200; i++) {
    g.tick(dt, {});
    if (s.answered) good++;
  }
  assert.ok(good > 100, "Programledaren slutade prata");
}

// Hela sändningar med bottar och en spelare som springer slumpmässigt.
let worst = 0, samples = 0, bad = 0, stuck = 0;
for (let seed = 1; seed <= 8; seed++) {
  const g = show(seed % 2 ? 2 : 1, null, seed);
  let x = 0, z = 0, want = null, waited = 0, turn = seed;
  const random = () => ((turn = (turn * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 9000 && g.s.phase !== "done"; i++) {
    const a = g.s.crew[g.s.role];
    if (!want || dist(a, want) < 1.45) {
      do want = { x: random() * 19 - 11, z: random() * 16 - 8 };
      while (!free(want.x, want.z));
      waited = 0;
    }
    if (++waited > 450) {
      stuck++;
      want = null;
    }
    g.tick(dt, { to: want, run: true });
    const o = overlap(g);
    worst = Math.max(worst, o);
    samples++;
    if (o > 0.3) bad++;
  }
}
console.log("Krockar • närmast " + closest.toFixed(2) + " m, " + bad + "/" + samples + " steg trångt, värst " + worst.toFixed(2) + " m, fast " + stuck);
assert.equal(stuck, 0);
assert.ok(bad / samples < 0.001);

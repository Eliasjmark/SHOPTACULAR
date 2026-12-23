import assert from "node:assert/strict";
import { Show, products, levels } from "./src/game.js";
import { oddities, blocked, drag } from "./src/oddities.js";
import { chains } from "./src/live.js";
import { scripts } from "./src/pitch-book.js";

const step = (g, seconds, input) => {
  for (let i = 0; i < seconds * 30; i++) g.tick(1 / 30, input);
};
function loose(id, seed = 3, level = 11) {
  const g = new Show(false, seed, {
    level, ids: [id, 0, 1], ranks: Array(8).fill(1), mastery: Array(products.length).fill(0),
    supplier: 0, sponsor: 0, stress: Array(8).fill(0),
  });
  const s = g.s;
  s.stock = 1;
  g.go();
  s.role = 7;
  step(g, 3);
  s.mess = [];
  // Bara varans eget haveri, inga slumpolyckor runt omkring.
  s.crashAt = s.crashTwo = 9999;
  return g;
}
const id = (kind) => products.findIndex((p) => p.hazard === kind);
const wild = (kind, seed) => {
  const g = loose(id(kind), seed);
  g.accident();
  return [g, g.s, g.s.mess.find((m) => m.kind === kind)];
};

// 24 banor med tre egna varor var. Ingen vara återkommer.
assert.equal(levels.length, 24);
assert.deepEqual(levels.flatMap((l) => l.ids).toSorted((a, b) => a - b), products.map((_, i) => i));
assert.equal(new Set(products.map((p) => p.hazard)).size, products.length);
assert.equal(new Set(products.map((p) => p.name)).size, products.length);
assert.equal(scripts.length, products.length);
levels.forEach((l, i) => {
  assert.ok(l.goals[0] < l.goals[1] && l.goals[1] < l.goals[2], l.name);
  if (i > 9) assert.ok(l.goals[0] > levels[i - 1].goals[0], "Målet stiger till " + l.name);
});

// Botlaget klarar varje haveri på egen hand och inga tal spårar ur.
for (let i = 33; i < products.length; i++) {
  const kind = products[i].hazard;
  assert.ok(oddities[kind]?.job && chains[kind], kind);
  for (const seed of [3, 20]) {
    const [g, s] = wild(kind, seed);
    let done = false;
    for (let n = 0; n < 30 * 30 && !done; n++) {
      g.tick(1 / 30);
      s.crashAt = s.crashTwo = 9999;
      for (const m of s.mess) assert.ok(Number.isFinite(m.x + m.y + m.z + m.r + (m.size ?? 1)), kind);
      // Gästernas läsare avvisar paket med de här tecknen eller som är för stora.
      if (n % 10 === 0) {
        const packet = JSON.stringify(s, (key, v) => {
          assert.ok(typeof v !== "string" || !(key === "notice" ? /[<>&"]/ : /[<>&"']/).test(v), `${kind} ${key}: ${v}`);
          return v;
        });
        assert.ok(packet.length < 60000, kind);
      }
      done = !s.mess.some((m) => m.kind === kind);
    }
    assert.ok(done, kind + " blev kvar i 30 sekunder");
    assert.ok(s.mess.length < 24, kind + " fyller scenen");
  }
}

// Varje problem har sin egen lösning.
{
  const [g, , m] = wild("LAMP");
  m.found = 0;
  assert.match(blocked(g, m), /CAMERA/);
  m.found = 1;
  assert.equal(blocked(g, m), "");
}
{
  const [g, s, m] = wild("PICKLES");
  assert.ok(s.muteUntil > s.time);
  assert.match(blocked(g, m), /SOUND/);
}
{
  const [g, s, m] = wild("DINO");
  s.role = 2;
  m.age = 9;
  const feed = () => {
    Object.assign(s.crew[2], { x: m.x, z: m.z, wait: 0 });
    g.command("use");
  };
  feed();
  assert.ok(s.mess.includes(m), "En stor dino vill ha mer");
  feed();
  feed();
  assert.ok(!s.mess.includes(m));
}
{
  const [g, s, m] = wild("MOON");
  s.role = 2;
  g.tick(1 / 30);
  assert.ok(s.floating);
  s.mess = s.mess.filter((v) => v !== m);
  g.tick(1 / 30);
  assert.ok(!s.floating && s.loose.every((b) => b.heldBy != null || b.y === 0));
}
{
  const [g, s] = wild("ESCALATOR");
  s.role = 0;
  const { x } = s.crew[0];
  step(g, 0.7);
  assert.ok(s.crew[0].x > x + 1, "Rulltrappan bär i väg Host");
}
{
  const [g, s, m] = wild("PAUSE");
  let seen = false;
  for (let i = 0; i < 90; i++) {
    m.age = Math.max(m.age, 1);
    g.tick(1 / 30);
    seen ||= !!s.frozen;
  }
  assert.ok(seen);
  s.mess = [];
  step(g, 3);
  assert.equal(s.frozen, null);
}
{
  const [g, s] = wild("EMPTY");
  s.money = s.by[0] = 1000;
  const before = s.money;
  s.pending = [];
  s.calls = 0;
  let low = before;
  for (let i = 0; i < 60; i++) {
    g.tick(1 / 30);
    low = Math.min(low, s.money);
  }
  assert.ok(low < before, "Tomma lådan ger återbetalningar");
}
// Flera lösa varor gör beställningarna långsammare.
assert.ok(drag({ mess: [{ kind: "PICKLES" }, { kind: "SILENCE" }] }) < 0.5);
assert.equal(drag({ mess: [{ kind: "PAPER" }] }), 1);
console.log("Konstiga varor • 72 egna varor, 39 haverier, stigande mål och egna lösningar OK");

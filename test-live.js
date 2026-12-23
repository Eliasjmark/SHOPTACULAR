import { Room } from "./src/room.js";
import { Career } from "./src/career.js";
import assert from "node:assert/strict";
import { Show, products } from "./src/game.js";
import { chains, fixes, tickLive, credit, leaderboard } from "./src/live.js";
import { animateHazard } from "./src/mishaps.js";
import { order, restock } from "./src/dispatch.js";
function start(id) {
  const g = new Show(false, 3),
    s = g.s;
  s.ids[0] = id;
  s.stock = 1;
  g.go();
  return g;
}
function after(g, time) {
  g.s.time = time + 0.01;
  tickLive(g, 1 / 30);
}
assert.equal(products.length, 72);
for (const [id, p] of products.entries()) {
  const h = p.hazard,
    [, effect, final] = chains[h];
  const g = start(id),
    s = g.s;
  g.accident();
  assert.ok(
    s.mess.some((m) => m.kind === h),
    h,
  );
  s.role = 2;
  for (const m of [...s.mess].filter((m) => m.kind === h)) {
    // Sena varor har egna villkor: lampan ska vara funnen, clownen uppe och gurkorna tysta.
    Object.assign(m, { found: 1, up: true, age: 13, y: 0 });
    for (let i = 0; i < 3 && s.mess.includes(m); i++) {
      Object.assign(s.crew[2], { x: m.x, z: m.z, wait: 0 });
      g.command("use");
    }
  }
  tickLive(g, 1 / 30);
  assert.equal(s.chain.phase, "safe", h);
  g.accident();
  after(g, s.chain.end);
  assert.equal(s.chain.phase, "spread", h);
  const r = fixes[effect][0];
  s.role = r;
  s.crew[r].wait = 0;
  if (effect === "fire") {
    const m = s.mess.find((m) => m.chainId === s.chain.batch);
    Object.assign(s.crew[r], { x: m.x, z: m.z });
  }
  if (effect === "bench") Object.assign(s.crew[1], { x: g.prep.x, z: g.prep.z });
  if (effect === "fans") g.command("say" + g.crowdIndex);
  else if (effect === "lines") g.command("say" + s.caller);
  else g.command("use");
  assert.equal(s.repairs, 1, h);
  assert.equal(s.chain.phase, "saved", h);
  g.accident();
  after(g, s.chain.end);
  after(g, s.chain.end);
  assert.equal(s.chain.phase, "spill", h);
  assert.equal(s.mess.at(-1).kind, final, h);
}
// Bana 11. Telefonen busringer tills någon lägger på, kanonen skjuter tills
// den töms och grisen flyr från den som kommer närmast.
{
  const g = start(30), s = g.s;
  g.accident();
  const m = s.mess.find((m) => m.kind === "DIAL");
  s.calls = 1;
  for (let i = 0; i < 90; i++) { m.age += 1 / 30; animateHazard(g, m, 1 / 30); }
  assert.ok(s.pranks > 0 && s.calls === s.pranks + 1);
  const queue = s.calls, orders = s.orders;
  s.role = 3;
  g.command("say" + s.caller);
  assert.equal(s.picked, 1, "Den riktiga kunden får svar först");
  assert.ok(s.orders > orders);
  const sold = s.orders;
  g.command("say" + s.caller);
  assert.equal(s.orders, sold, "Busringningar säljer inget");
  assert.equal(s.picked, 1);
  assert.equal(s.calls, queue - 2);
  s.role = 2;
  Object.assign(s.crew[2], { x: m.x, z: m.z, wait: 0 });
  g.command("use");
  assert.ok(!s.mess.includes(m) && s.pranks === 0 && s.calls === 0);
}
{
  const g = start(31), s = g.s;
  g.accident();
  const m = s.mess.find((m) => m.kind === "COUPON");
  for (let i = 0; i < 900; i++) { m.age += 1 / 30; animateHazard(g, m, 1 / 30); }
  assert.equal(s.mess.filter((m) => m.kind === "PAPER").length, 8);
}
{
  const g = start(32), s = g.s;
  g.accident();
  const m = s.mess.find((m) => m.kind === "PIGGY"), x = m.x;
  s.crew.forEach((c) => (c.x = 9));
  Object.assign(s.crew[2], { x: x + 1, z: m.z });
  for (let i = 0; i < 15; i++) { m.age += 1 / 30; animateHazard(g, m, 1 / 30); }
  assert.ok(m.x < x - 1.5);
  for (let i = 0; i < 600; i++) { m.age += 1 / 30; animateHazard(g, m, 1 / 30); assert.ok(Math.abs(m.x) <= 4.7); }
}
for (const option of ["calm", "ship", "ignore", "cancel"]) {
  const g = start(2),
    s = g.s;
  s.supply = 0;
  order(g, 5);
  tickLive(g, 0.01);
  after(g, s.time + 6);
  assert.ok(s.visitor);
  if (option === "calm") {
    s.role = 7;
    s.crew[7].x = -3;
    g.command("extra");
    assert.equal(s.helped, 0);
    Object.assign(s.crew[7], { x: s.visitor.x, z: s.visitor.z });
    g.command("extra");
    assert.equal(s.helped, 1);
    assert.equal(s.pending.length, 5);
  } else if (option === "ship") {
    restock(s, 5);
    tickLive(g, 0.01);
    assert.equal(s.helped, 1);
    assert.equal(s.sent, 5);
  } else {
    if (option === "cancel") {
      restock(s, 4);
      s.cancelled++;
      s.pending = [];
    }
    after(g, s.visitor.end);
    assert.equal(s.walkouts, 1);
    assert.equal(s.helped, 0);
    assert.equal(s.calls, 3);
  }
}
const g = start(2),
  s = g.s;
s.stage = 15;
tickLive(g, 0);
s.role = 5;
g.command("sendback");
assert.equal(s.crateEvent.phase, "return");
after(g, s.crateEvent.end);
assert.equal(s.crateEvent.phase, "correct");
s.role = 0;
s.feature = 1;
g.accident();
g.command("extra");
for (const m of s.mess) m.visible = false;
tickLive(g, 2.1);
assert.equal(s.clips, 0);
s.humans = [4, -1, -1, 3, -1, -1, -1, -1];
credit(g, 0, 1);
credit(g, 1, 100);
credit(g, 3, 3);
s.humans = [3, -1, -1, 4, -1, -1, -1, -1];
credit(g, 0, 1);
assert.deepEqual(
  leaderboard(s).map((e) => [e.id, e.points]),
  [
    [3, 4],
    [4, 1],
  ],
);
console.log(products.length + " kedjor förebyggda, reparerade och eskalerade • kund, retur, tv-bild och personliga poäng OK");

// En ny gäst får inte föregående spelares poäng när platsen återanvänds.
const storage = { getItem() {}, setItem() {} };
const room = new Room(new Career(storage), "Ella");
const id = room.join("Bea", 5);
room.command(id, "ready");
room.command(0, "begin");
room.command(0, "say7");
assert.equal(room.game.s.theme, 7);
room.game.s.stock = 1;
room.game.s.ready = true;
room.command(0, "skip");
room.command(id, "sendback");
assert.equal(room.game.s.crateEvent.phase, "return");
credit(room.game, 5, 5);
room.leave(id, "first");
assert.equal(room.join("Cam", 5, "second"), id);
assert.equal(room.game.s.merit[id], undefined);
const back = room.join("Bea", 3, "first");
assert.equal(room.game.s.merit[back].points, 5);
assert.equal(room.game.s.merit[back].by[5], 5);
for (const points of [17, 18]) {
  const career = new Career(storage);
  const night = new Show(false, 50, career.start());
  credit(night, 0, points);
  night.s.phase = "done";
  career.finish(night.s);
  assert.equal(career.receipt.award, points === 18 ? 150 : 0);
  const balance = career.data.cash;
  career.finish(night.s);
  assert.equal(career.data.cash, balance);
}
console.log("Retur från gäst, återanslutning och engångsbonus i karriären OK");

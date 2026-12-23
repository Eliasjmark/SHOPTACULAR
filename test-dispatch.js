import assert from "node:assert/strict";
import { Show, products } from "./src/game.js";
import { Career } from "./src/career.js";
import { order, restock, trackOrders } from "./src/dispatch.js";
import bank from "./src/voices.json" with { type: "json" };
import extra from "./src/host/extra.json" with { type: "json" };
const voices = { ...bank, ...Object.fromEntries(Object.entries(extra).map(([key, v]) => [key, v.slice(1, 3)])) };

// Ingen försäljning när lagerhyllorna är tomma, även vid samtal eller rabatt.
const g = new Show(false, 3),
  s = g.s;
s.stock = 1;
g.go();
s.supply = 0;
s.calls = 1;
g.call(true);
assert.equal(s.money, 0);
assert.equal(s.orders, 3);
trackOrders(g);
assert.equal(s.callout.key, "missing");
assert.ok(s.claim);
s.role = 3;
g.command("say" + s.apology);
assert.equal(s.pending[0].due, 34);
assert.equal(s.callout.key, "calm");
s.index = 1;
s.time = 24;
trackOrders(g);
assert.equal(s.cancelled, 0);
assert.equal(restock(s, 2), 2);
assert.equal(s.by[0], products[0].price * 2);
assert.equal(s.by[1], 0);
s.time = 35;
trackOrders(g);
assert.equal(s.cancelled, 1);
assert.equal(s.callout.key, "cancel");
restock(s, 10);
order(g, 10);
assert.equal(s.sent + s.cancelled, s.orders);
assert.equal(s.supply, 0);
assert.equal(s.shippingBonus, Math.round(products[1].price));
order(g, 4);
trackOrders(g, true);
assert.equal(s.orders, s.sent + s.cancelled);
assert.equal(s.pending.length, 0);

// Visa en vanlig leverans först. Andra produkter och bemannade pass
// behåller sina specialleveranser.
const nextNight = new Career({ getItem() {} });
nextNight.data.best[0] = 11000;
nextNight.data.selected = 1;
const loader = new Show(false, 44, nextNight.start());
const night = loader.s;
loader.go();
assert(night.truckAt > night.left);
night.index++;
loader.go();
assert(night.truckAt < night.left);
night.index = 0;
night.ranks[5] = 1;
loader.go();
assert(night.truckAt < night.left);
night.role = 5;
night.supply = 0;
night.money = 0.75;
order(loader, 80);
Object.assign(night.crew[5], loader.freight);
loader.command("use");
loader.command("say" + ((night.manifest + 1) % 3));
assert.equal(night.express, false);
Object.assign(night.crew[5], loader.freight, { wait: 0 });
loader.command("use");
assert.equal(night.lastLoad.saved, 60);
assert.equal(night.lastLoad.sales, Math.round(night.money) - 1);
assert.equal(night.pending.length, 20);
assert.equal(night.supply, 0);

// Den tidigare katalogen behåller även köp och rekord.
const prev = new Career({ getItem() {} }).data;
prev.owned = prev.owned.slice(0, 12);
prev.mastery = prev.mastery.slice(0, 12);
prev.version = 2;
prev.owned[11] = true;
prev.finale[0] = 11;
prev.mastery[11] = 2;
const c = new Career({ getItem: () => JSON.stringify(prev) });
assert.equal(c.data.owned.length, 72);
assert.equal(c.data.finale[0], 11);
assert.equal(c.data.mastery[11], 2);

for (const [id, p] of products.entries()) {
  const show = new Show(false, 44),
    v = show.s;
  v.ids[0] = id;
  v.stock = 1;
  show.go();
  for (let n = 0; n < 6; n++) assert.ok(voices["p" + id + "." + n]?.[1] > 0.3);
  assert.ok(voices["oops" + id]);
  show.accident();
  assert.equal(v.lastLine.key, "oops" + id);
  assert.ok(v.mess.some((m) => m.kind === p.hazard));
  assert.ok(v.shockUntil > v.time && show.prep.repair);
  v.role = 1;
  Object.assign(v.crew[1], { x: 0.86, z: 1.75 });
  show.command("use");
  assert.ok(v.recovery.fixed);
  v.role = 7;
  show.command("say" + show.crowdIndex);
  assert.ok(v.recovery.crowd);
  v.role = 2;
  while (show.target) {
    const b = show.target;
    // Lampan är funnen, clownen uppe och dinon har fått sina första tuggor.
    if (id > 32) Object.assign(b, { found: 1, up: true, y: 0, fed: 3, age: b.kind === "PICKLES" ? 13 : 1 });
    Object.assign(v.crew[2], { x: b.x, z: b.z, wait: 0 });
    const n = v.mess.length;
    show.command("use");
    assert.ok(v.mess.length < n);
  }
  assert.equal(v.comebacks, 1);
  assert.equal(v.sent, 12);
  assert.equal(v.orders, v.sent);
  // Gurkorna är Sounds jobb. Cleanup får bara nödstänga burken sent och då utan snabbhetsbonus.
  assert.equal(v.boosts[2] > 0, p.hazard !== "PICKLES", p.hazard);
}
for (const theme of [0, 1, 2, 3, 4, 5, 6]) {
  const show = new Show(true, 31);
  const v = show.s;
  v.role = 0;
  show.command("say" + theme);
  v.role = -1;
  assert.equal(new Set(v.ids).size, 3);
  for (let n = 0; n < 22000 && v.phase !== "done"; n++) show.tick(1 / 30);
  assert.equal(v.phase, "done");
  assert.equal(v.sent + v.cancelled, v.orders);
  assert.ok(v.money > 0 && Number.isFinite(v.money) && v.loaded > 0 && v.incident >= 6);
  assert.ok(v.by.every((n) => n > 0));
  console.log("Tema", theme, "skickade", v.sent, "avbokade", v.cancelled, "räddningar", v.comebacks);
}

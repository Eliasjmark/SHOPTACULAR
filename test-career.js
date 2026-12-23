import assert from "node:assert/strict";
import { Career, levels, stars, money, changeInCash } from "./src/career.js";
import { Show } from "./src/game.js";

assert.equal(changeInCash(-0), "$0");
assert.equal(changeInCash(0), "$0");
assert.equal(changeInCash(-260), "−$260");
assert.equal(changeInCash(180), "+$180");
assert.equal(money(-0.02), "$0");
assert.equal(money(10500), "$10,500");

const memory = {
  getItem() {
    return this.value;
  },
  setItem(_, value) {
    this.value = value;
  },
};
const c = new Career(memory);
assert.equal(c.open(1), false);
assert.equal(c.product(0), false);
assert.equal(c.train(0), true);
assert.equal(c.train(0), true);
assert.equal(c.train(0), false);
assert.equal(c.product(7), false);
assert.equal(c.train(5), false);
assert.equal(new Career(memory).data.cash, 100);
assert.equal(
  new Career({
    getItem() {
      throw Error();
    },
  }).status,
  "SESSION ONLY",
);
const failed = new Show(false, 1, c.start()).s;
failed.phase = "done";
c.finish(failed);
assert.equal(c.open(1), false);
assert.equal(c.data.cash, 0);
assert.equal(changeInCash(c.receipt.profit), "−$100");
assert.equal(c.receipt.salary - c.receipt.waived, 100);

// Pröva kontorets startbemanning och hoppa in själv på lediga stationer.
const save = { getItem() {}, setItem() {} };
const season = new Career(save);
const g = new Show(false, 1, season.start()),
  s = g.s;
const advance = (n, input = {}) => {
  for (let i = 0; i < n; i++) g.tick(1 / 30, input);
};
const take = (i) => {
  g.command("role" + i);
  advance(32);
  assert.equal(s.role, i);
};
take(5);
for (let i = 0; i < 2; i++) {
  advance(175, { to: g.freight, run: true });
  if (s.manifest >= 0) g.command("say" + s.manifest);
  g.command("use");
}
assert.equal(s.loaded, 1);
assert.equal(s.supply, 180);
take(3);
g.command("skip");
g.trigger("CALL RUSH");
g.command("say" + s.caller);
assert.equal(s.orders, 3);
assert.equal(s.calls, 2);
take(4);
g.command("say2");
assert.equal(s.cut, 2);
g.command("say" + g.desired);
assert.ok(s.cameraPoint);
take(6);
g.trigger("POWER SURGE");
g.command("use");
assert.equal(s.outage, 0);
g.command("say" + g.soundIndex);
assert.equal(s.audioCue, 1);
take(7);
const before = s.audience;
g.command("say" + g.crowdIndex);
assert.ok(s.audience > before);
g.trigger("STAGE FIRE");
g.trigger("PAPER STORM");
assert.equal(s.mess.filter((m) => m.kind === "PAPER").length, 4);
assert.ok(s.mess.some((m) => m.kind === "FIRE"));

assert.ok(season.train(5));
// Klara hela tablån som programledare utan att skriva direkt till poängen.
for (const [i, l] of levels.entries()) {
  assert.equal(season.data.selected, i);
  const show = new Show(false, 13, season.start()),
    state = show.s;
  const events = new Set();
  for (let n = 0; n < 18000 && state.phase !== "done"; n++) {
    // Rulltrappan, ansiktsbytaren och dörren flyttar Host, som får gå tillbaka till sin plats.
    const home = { x: -1.85, z: 1.22 }, me = state.crew[0];
    show.tick(1 / 30, Math.hypot(me.x - home.x, me.z - home.z) > 0.5 ? { to: home, run: true } : {});
    if (state.event) events.add(state.event);
    if (show.live && state.stage % 11 > 4 && !state.answered) {
      show.command("say" + state.answer);
      if (show.wow) show.command("use");
    }
    if (show.saleReady) {
      const amount = state.boxes * 145,
        prior = state.money;
      show.command("sale");
      show.command("sale");
      assert.equal(state.money, prior + amount);
    }
  }
  assert.equal(state.phase, "done");
  assert.deepEqual([...events], l.events);
  assert.ok(state.by.every((v) => v > 0));
  assert.ok(stars(i, state.money) >= 1);
  if (l.boss) assert.ok(state.share >= 50);
  if (i === 0) assert.ok(state.sale > 0);
  season.finish(state);
  assert.equal(season.receipt.waived, 0);
  assert.equal(season.receipt.share, Math.round(state.money * 0.12));
  season.finish(state);
  assert.equal(season.data.nights, i + 1);
  console.log(l.name, Math.round(state.money), stars(i, state.money), "★");
}
assert.ok(season.data.owned.slice(0, 8).every(Boolean));

// En köpt finalprodukt och tidigare resultat följer med från v0.2/v0.3.
const legacy = new Career({ getItem() {} }).data;
legacy.version = 1;
legacy.owned = legacy.owned.slice(0, 8);
legacy.mastery = legacy.mastery.slice(0, 8);
legacy.owned[6] = true;
legacy.mastery[6] = 7;
legacy.finale[0] = 6;
legacy.best[0] = 15300;
const migrated = new Career({ getItem: () => JSON.stringify(legacy) }).data;
assert.equal(migrated.owned.length, 72);
assert.equal(migrated.owned[6], true);
assert.equal(migrated.owned[11], false);
assert.equal(migrated.mastery[6], 7);
assert.equal(migrated.finale[0], 6);
assert.equal(migrated.best[0], 15300);

// Varje ny vara ska gå att demonstrera, sälja och städa upp.
for (const [id, hazard] of [
  [8, "DISCO"],
  [9, "SOUP"],
  [10, "PAINT"],
  [11, "MIC"],
]) {
  const game = new Show(false, 45);
  game.s.ids[0] = id;
  game.s.stock = 1;
  game.go();
  game.command("boost");
  game.command("break");
  assert.equal(game.s.special, "boost");
  for (let j = 0; j < 90; j++) game.tick(1 / 30);
  assert.ok(Number.isFinite(game.s.delay) && game.s.orders > 0);
  game.beat(1);
  game.command("use");
  assert.ok(game.s.used);
  game.accident();
  assert.equal(game.target.kind, hazard);
  for (let j = 0; j < 30; j++) game.tick(1 / 30);
  for (const m of game.s.mess) assert.ok(Number.isFinite(m.x + m.y + m.z));
}

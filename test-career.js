import assert from "node:assert/strict";
import { Career, levels, stars } from "./src/career.js";
import { Show } from "./src/game.js";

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
  g.command("use");
}
assert.equal(s.loaded, 1);
assert.equal(s.supply, 420);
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

// Klara hela tablån som programledare utan att skriva direkt till poängen.
for (const [i, l] of levels.entries()) {
  assert.equal(season.data.selected, i);
  const show = new Show(false, 13, season.start()),
    state = show.s;
  const events = new Set();
  for (let n = 0; n < 18000 && state.phase !== "done"; n++) {
    show.tick(1 / 30);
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
  if (i === 0) assert.ok(state.sale > 0);
  season.finish(state);
  season.finish(state);
  assert.equal(season.data.nights, i + 1);
  console.log(l.name, Math.round(state.money), stars(i, state.money), "★");
}
assert.ok(season.data.owned.every(Boolean));

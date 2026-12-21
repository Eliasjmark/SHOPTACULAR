import assert from "node:assert/strict";
import { ratings } from "./src/pitch.js";
import { Career, payroll } from "./src/career.js";
import { Show } from "./src/game.js";
import { Room } from "./src/room.js";
import { showGoal } from "./src/goals.js";

const memory = { getItem() {}, setItem() {} };
for (const active of [false, true]) {
  const sales = [];
  for (const seed of [1, 4, 9, 12]) {
    const career = new Career(memory);
    const game = new Show(false, seed, career.start());
    const s = game.s;
    assert(game.guestLoader && game.staffed(5));
    assert.equal(s.ranks[5], 0);
    // Börja direkt med startlaget. Som ny spelare missar vi varannan
    // replik och gör inga demonstrationer, specialval eller rollbyten.
    for (let frame = 0; frame < 30000 && s.phase !== "done"; frame++) {
      game.tick(1 / 30);
      if (s.index === 0) assert(!s.rush && !s.tv && !s.chain && !s.vip && !s.crateEvent);
      if (active && game.live && s.beat % 2 === 0 && !s.answered && s.stage % 11 > 4)
        game.command("say" + s.answer);
    }
    assert.equal(s.phase, "done");
    assert.equal(s.good, active ? 15 : 0);
    assert.equal(s.cancelled, 0);
    assert.equal(showGoal(s, game.goals).won, active);
    career.finish(s);
    assert.equal(career.receipt.salary, payroll(career.data.staff));
    assert.equal(career.data.staff[5], 0);
    assert.equal(career.data.xp[5], 0);
    assert.equal(career.open(1), active);
    assert.equal(new Show(false, seed, career.start()).guestLoader, !active);
    sales.push(Math.round(s.money));
  }
  console.log(active ? "Varannan pitch" : "Passiv Host", sales);
}

const c = new Career(memory);
const room = new Room(c, "Ana");
room.board.mode = "CAREER";
room.config();
room.start();
assert(!room.game.openingNight && !room.game.staffed(5));
assert(!new Show().openingNight);
assert(c.train(5));
assert(!new Show(false, 1, c.start()).guestLoader);

const g = new Show(false, 1, c.start());
g.s.stock = 1;
g.go();
g.s.stage = 13.8;
g.beat(1);
g.score(0);
assert(g.s.close && !g.perfectTiming);
g.s.stage = 14;
assert(g.perfectTiming);
g.command("use");
assert(g.s.perfectDemo);
assert.equal(g.s.demoHype, 7);
g.s.stage = 19;
assert(!g.perfectTiming);
g.command("say" + ratings(g.s).findIndex((n) => n === -3));
assert.equal(g.s.pitchHype, -3);
g.s.stage = 28;
g.beat(2);
assert(g.quietStage);
g.command("say" + g.s.answer);
assert(!g.quietStage);
assert.equal(g.s.pitchHype, 8);

// Spelaren ska kunna starta på första möjliga bildrutan utan att Props
// skymmer programledaren. Samma sak gäller A-knappen och Enter.
for (const config of [null, c.start()]) {
  for (const command of ["use", "skip"]) {
    const show = new Show(false, 34, config);
    for (let i = 0; i < 450 && !show.s.ready; i++) show.tick(1 / 30);
    assert(show.clearingStage);
    show.command(command);
    assert(show.s.startQueued && !show.live);
    for (let i = 0; i < 90 && !show.live; i++) show.tick(1 / 30);
    assert(show.live && !show.s.startQueued);
    assert.equal(show.s.camLoss, 0);
    assert(show.s.hostIn);
  }
}
const stuck = new Show();
for (let i = 0; i < 450 && !stuck.s.ready; i++) stuck.tick(1 / 30);
stuck.s.crew[1].wait = 10;
stuck.command("skip");
for (let i = 0; i < 110; i++) stuck.tick(1 / 30);
assert(stuck.live);
console.log("Fri bild vid direktstart, även med tidigt knapptryck, och reservstart vid hinder OK");

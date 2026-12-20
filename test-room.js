import { Room } from "./src/room.js";
import { Career, levels, money, roles } from "./src/career.js";
import { board } from "./src/lobby.js";
import { roleTip } from "./src/crew-card.js";
import assert from "node:assert/strict";

const store = { getItem() {}, setItem() {} };
{
  const c = new Career(store);
  const r = new Room(c, "Kim");
  const net = { board: r.board, host: true, id: 0, me: r.players[0], code: "ABC123" };
  assert.match(board(net), /TEAM GOAL.*\$15,000/);
  r.command(0, "mode");
  for (let i = 0; i < levels.length; i++) {
    c.data.selected = i;
    r.config();
    const tip = board(net);
    assert.ok(tip.includes(money(levels[i].goals[0])));
    assert.equal(tip.includes("50% of viewers"), !!levels[i].boss);
  }
  for (let i = 0; i < roles.length; i++) {
    r.command(0, "role" + i);
    const keyboard = board(net), pad = board(net, "", true);
    assert(keyboard.includes("YOU · " + roles[i]));
    assert(keyboard.includes(roleTip(i)) && pad.includes(roleTip(i, true)));
    assert.notEqual(roleTip(i), roleTip(i, true));
    if (i === 5) {
      assert.match(keyboard, /the truck/);
      c.data.selected = 0;
      r.config();
      assert.match(board(net), /Pickup/);
      c.data.selected = levels.length - 1;
      r.config();
    }
  }
  r.command(0, "mode");
  assert.match(board(net), /TEAM GOAL.*Keep hype above zero/);
}
for (let n = 1; n <= 6; n++) {
  const room = new Room(new Career(store), "Host");
  room.command(0, "lock7");
  for (let i = 1; i < n; i++) assert.equal(room.join("P" + i), i);
  if (n > 1) {
    room.command(1, "begin");
    room.command(0, "begin");
    assert.equal(room.board.phase, "lobby");
    room.command(1, "mode");
    assert.equal(room.board.mode, "QUICK SHOW");
    room.command(1, "role7");
    assert.equal(room.players[1].role, 1);
    room.command(1, "role0");
    assert.equal(room.at(0).id, 0);
    room.command(0, "role1");
    assert.equal(room.at(0).id, 1);
    room.command(0, "role0");
    room.command(1, "role1");
  }
  for (let i = 1; i < n; i++) room.command(i, "ready");
  room.command(0, "begin");
  const g = room.game,
    s = g.s;
  assert.equal(s.count, n);
  assert.equal(new Set(room.players.map((p) => p.role)).size, n);
  assert.equal(s.ids.length, n >= 4 ? 4 : 3);
  assert.equal(new Set(s.ids).size, s.ids.length);
  assert.equal(g.human(7), false);
  if (n === 6) {
    assert.equal(room.join("Extra"), -1);
    const x = s.crew[0].x;
    room.input(1, { role: 0, x: 1, z: 0 });
    room.input(0, { role: 0, x: Infinity, z: 0 });
    room.tick();
    assert.equal(s.crew[0].x, x);
    room.input(1, { role: 1, x: 1, z: 0 });
    room.input(2, { role: 2, x: -1, z: 0 });
    room.tick();
    assert.ok(s.crew[1].x > -8 && s.crew[2].x < 4.6);
    room.leave(1);
    for (let i = 0; i < 450; i++) room.tick();
    assert.ok(s.ready);
    room.command(2, "skip");
    assert.equal(s.phase, "prep");
    room.command(0, "skip");
    assert.equal(s.phase, "live");
    assert.equal(room.join("Late arrival"), 1);
    assert.equal(g.human(1), true);
    room.command(0, "role6");
    room.command(0, "say2");
    assert.equal(s.audioCue, 0);
    room.command(4, "say2");
    assert.equal(s.cut, 2);
    for (let i = 0; i < 32; i++) room.tick();
    room.command(0, "say2");
    assert.equal(s.audioCue, 1);
  }
}
console.log("Rum med 1–6 spelare, lås, samtidiga inmatningar och botövertagande OK");

// Telethon roterar på segment, trots att tablån alltid börjar på plats noll.
for (let n = 1; n <= 6; n++) {
  const c = new Career(store);
  const before = JSON.stringify(c.data);
  const room = new Room(c, "Host");
  for (let i = 1; i < n; i++) room.join("P" + i);
  room.command(0, "mode");
  assert.equal(room.board.mode, "CAREER");
  room.command(0, "mode");
  assert.equal(room.board.mode, "TELETHON");
  room.command(0, "rotate");
  for (let i = 1; i < n; i++) room.command(i, "ready");
  room.command(0, "begin");
  const g = room.game, s = g.s;
  assert.equal(s.ids.length, 3);
  assert(!s.career && s.telethon && !g.canChooseTheme);
  room.command(0, "signOff");
  assert.equal(room.board.phase, "show");
  for (let i = 0; i < 7; i++) {
    s.stock = 2;
    g.go();
    s.left = 1 / 30;
    const product = s.ids[1];
    room.tick();
    assert.equal(s.phase, "break");
    assert.equal(g.segment, i + 2);
    assert.equal(room.at(0).id, (i + 1) % n);
    assert.equal(s.ids[0], product);
  }
  if (n > 1) {
    room.command(1, "signOff");
    assert.equal(room.board.phase, "show");
  }
  if (n % 2) {
    room.command(0, "signOff");
    assert(s.telethon.signedOff);
  } else {
    g.go();
    s.hype = 0;
    room.tick();
    assert(!s.telethon.signedOff);
  }
  assert.equal(room.board.phase, "results");
  assert.equal(JSON.stringify(c.data), before);
  room.command(0, "again");
  room.command(0, "mode");
  assert.equal(room.board.mode, "QUICK SHOW");
}
console.log("Telethon • 1–6 spelare, 7 rollbyten, behörighet, noll hype och gemensamt avslut OK");

// Två spelare griper, bryter sig loss och knuffar varandra i samma simulering.
{
  const r = new Room(new Career(store), "Host");
  r.join("Props");
  r.command(1, "ready");
  r.command(0, "begin");
  const [a, b] = r.game.s.crew;
  Object.assign(b, { x: -2.7, z: 1.22 });
  r.input(0, { role: 0, grab: true });
  r.tick();
  assert.equal(a.grip, 1);
  assert.equal(b.heldBy, 0);
  r.command(1, "shove");
  assert.equal(a.grip, null);
  assert.equal(b.heldBy, null);
  assert.ok(a.stagger > 0);
  r.input(0, { role: 0, grab: false });
  for (let i = 0; i < 32; i++) r.tick();
  Object.assign(b, { x: a.x - 1, z: a.z });
  r.command(0, "shove");
  assert.ok(b.kx < 0);
}

import { Room } from "./src/room.js";
import { Career, levels, money, roles } from "./src/career.js";

import { board } from "./src/lobby.js";
import { roleTip } from "./src/crew-card.js";
import { crewLooks, newLook } from "./src/wardrobe.js";
import { channel, compatible, inviteLink, roomProtocol } from "./src/invite.js";
import assert from "node:assert/strict";

const store = { getItem() {}, setItem() {} };
{
  const first = newLook(), second = newLook();
  first[0] = 2;
  second[1] = 4;
  const r = new Room(new Career(store), "Lee", first);
  const sleeve = second.slice();
  r.join("Sam", null, "sam", sleeve);
  sleeve[0] = 3;
  assert.deepEqual(r.players[1].look, second);
  r.join("Mia", null, "mia", [10, 4]);
  assert.equal(r.players[2].look, null);
  r.command(1, "ready");
  r.command(2, "ready");
  r.command(0, "begin");
  const worn = () => crewLooks(r.game.s, r.players);
  assert.deepEqual(worn(), { 0: first, 1: second });
  r.command(0, "role1");
  r.command(1, "role0");
  assert.deepEqual(worn(), { 0: second, 1: first });
  r.leave(1, "sam");
  assert.deepEqual(worn(), { 1: first });
  r.join("Sam", null, "sam", second);
  assert.deepEqual(worn(), { 0: second, 1: first });
}
{
  const code = "QWERT2";
  assert.equal(inviteLink("file:///C:/Test%20Folder/dist/index.html#room=OLD", code), code);
  assert.equal(inviteLink("https://example.org/studio/?lobby=1#room=OLD", code),
    "https://example.org/studio/?lobby=1#room=" + code);
  assert.notEqual(channel("0.7.0", code), "shoptacular-0-7-0-" + code);
  assert.notEqual(channel("0.7.0", code), channel("0.8.0", code));
  assert.ok(compatible("  " + roomProtocol + "-ABC"));
  assert.ok(!compatible("TV5-ABC"));
}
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
  room.command(0, "rotate");
  assert(room.board.rotating && !room.board.shifts);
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
  assert.equal(room.board.mode, "VERSUS");
  room.command(0, "mode");
  assert.equal(room.board.mode, "QUICK SHOW");
}
console.log("Telethon • 1–6 spelare, 7 rollbyten, behörighet, noll hype och gemensamt avslut OK");

// Versus håller roller, kommandon och återanslutningar inom rätt studio.
for (let n = 1; n <= 6; n++) {
  const c = new Career(store);
  const saved = JSON.stringify(c.data);
  const room = new Room(c, "Lou");
  for (let i = 1; i < n; i++) room.join("Guest " + i);
  for (let i = 0; i < 3; i++) room.command(0, "mode");
  assert.equal(room.board.mode, "VERSUS");
  for (const p of room.players) {
    assert.equal(p.team, p.id % 2);
    assert.equal(p.role, Math.floor(p.id / 2));
  }
  room.command(0, "lock7");
  assert.deepEqual(room.board.locks, []);
  room.command(0, "team");
  assert.equal(room.players[0].team, 0);
  if (n === 2) {
    room.command(1, "ready");
    room.command(1, "team");
    assert.equal(room.players[1].team, 0);
    assert(!room.players[1].ready);
    assert.equal(room.players[1].role, 1);
    room.command(1, "team");
    room.command(1, "role0");
  }
  if (n === 6) {
    room.command(1, "team");
    assert.equal(room.players[1].team, 1);
    room.command(2, "role0");
    room.command(1, "role1");
    assert.equal(room.at(0, 0).id, 0);
    assert.equal(room.at(0, 1).id, 1);
    room.command(0, "role1");
    assert.equal(room.at(0, 0).id, 2);
    assert.equal(room.at(0, 1).ask, 1);
    room.command(1, "role0");
    room.command(0, "role0");
    room.command(2, "role1");
  }
  room.command(0, "rotate");
  room.command(0, "rotate");
  assert(room.board.rotating && !room.board.shifts);
  for (const p of room.players.slice(1)) room.command(p.id, "ready");
  room.command(0, "begin");
  const a = room.game, b = a.rival;
  assert.equal(room.board.phase, "show");
  assert.equal(a.s.count, b.s.count);
  assert(!a.s.career && !b.s.career);
  assert.deepEqual(a.s.ids, b.s.ids);
  assert.equal(room.at(0).id, 0);
  assert.equal(b.human(0), n > 1);
  if (n > 1) {
    room.command(1, "team");
    assert.equal(room.at(0, 1).id, 1);
    room.input(0, { role: 0, x: -1 });
    room.input(1, { role: 0, x: 1 });
    room.tick();
    assert(a.s.crew[0].x < b.s.crew[0].x);
    room.input(0, { role: 0, x: 0 });
    room.input(1, { role: 0, x: 0 });
  }
  for (const g of [a, b]) Object.assign(g.s, { ready: true, stock: 3 });
  room.command(1, "skip");
  room.command(1, "use");
  room.tick();
  assert.equal(b.s.phase, "prep");
  room.command(0, "skip");
  room.tick();
  assert(a.live && b.live);
  if (n > 1) {
    room.command(1, "say" + b.s.answer);
    assert.equal(b.s.good, 1);
    assert.equal(a.s.good, 0);
    room.leave(1, "returning");
    assert(!b.human(0));
    assert(a.human(0));
    assert.equal(room.join("Rejoin", 0, "returning"), 1);
    assert.equal(room.at(0, 1).id, 1);
    assert.equal(b.s.merit[1].points, 2);
    assert.equal(a.s.merit[1], undefined);
  }
  const next = [0, 1].map((t) => room.crew(t)[1]?.id ?? room.crew(t)[0]?.id);
  a.s.left = b.s.left = 1 / 30;
  room.tick();
  assert.equal(a.segment, 2);
  assert.equal(b.segment, 2);
  for (const team of [0, 1]) assert.equal(room.at(0, team)?.id, next[team]);
  for (let i = 0; i < 8500 && room.board.phase === "show"; i++) room.tick();
  assert.equal(room.board.phase, "results");
  assert.equal(a.s.phase, "done");
  assert.equal(b.s.phase, "done");
  assert.equal(b.s.versus.rivalCents, Math.round(a.s.money * 100));
  assert.equal(a.s.versus.rivalCents, Math.round(b.s.money * 100));
  assert.equal(JSON.stringify(c.data), saved);
  room.command(0, "again");
  room.command(0, "mode");
  assert.equal(room.board.mode, "QUICK SHOW");
  assert.equal(new Set(room.players.map((p) => p.role)).size, n);
  assert(room.players.every((p) => p.team === 0));
}
console.log("Versus • två lag, 1–6 spelare, separata roller, återanslutning och omspel OK");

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

// Värden bläddrar bland upplåsta avsnitt. Gästen ser valet men kan inte ändra det.
{
  const c = new Career({ getItem() {}, setItem() {} });
  c.data.best[0] = 20000;
  const r = new Room(c, "Host");
  r.join("Guest", 1, "token");
  r.command(0, "later");
  assert.equal(r.board.level, 0, "Bara i Career");
  r.command(0, "mode");
  assert.equal(r.board.mode, "CAREER");
  r.command(1, "ready");
  r.command(1, "later");
  assert.equal(r.board.level, 0);
  assert.ok(r.board.more);
  r.command(0, "later");
  assert.equal(r.board.level, 1);
  assert.deepEqual(r.board.ids, levels[1].ids);
  assert.ok(!r.board.more && !r.at(1).ready);
  r.command(0, "later");
  assert.equal(r.board.level, 1, "Nästa bana är låst");
  r.command(0, "earlier");
  r.command(0, "earlier");
  assert.equal(r.board.level, 0);
  r.command(0, "later");
  r.command(1, "ready");
  r.command(0, "begin");
  assert.equal(r.game.s.level, 1);
  r.command(0, "earlier");
  assert.equal(r.board.level, 1, "Inte under sändning");
  console.log("Avsnittsval i lobbyn • behörighet, låsta banor och start OK");
}

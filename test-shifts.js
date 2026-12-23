import { Room } from "./src/room.js";
import { Career } from "./src/career.js";
import { board } from "./src/lobby.js";
import { groups, mayTake, position, secondsLeft } from "./src/shifts.js";
import assert from "node:assert/strict";

const store = { getItem() {}, setItem() {} };
const open = (n, modes = 0) => {
  const room = new Room(new Career(store), "Host");
  for (let i = 1; i < n; i++) room.join("P" + i, null, "token" + i);
  for (let i = 0; i < modes; i++) room.command(0, "mode");
  room.command(0, "rotate");
  assert(room.board.shifts && !room.board.rotating);
  for (let i = 1; i < n; i++) room.command(i, "ready");
  return room;
};
// Varje roll har exakt en ansvarig i laget och alla står på en egen roll.
const check = (room) => {
  for (const team of room.game.rival ? [0, 1] : [0]) {
    const crew = room.crew(team);
    if (!crew.length) continue;
    assert.deepEqual(crew.flatMap((p) => p.jobs).sort(), [0, 1, 2, 3, 4, 5, 6, 7]);
    for (const p of crew) assert(p.jobs.includes(p.role));
  }
};
const resume = (room) => {
  for (const p of room.players) room.command(p.id, "ready");
  for (let i = 0; i < 100 && room.board.swap; i++) room.tick();
  assert(!room.board.swap);
};
for (let n = 1; n <= 6; n++)
  assert.deepEqual(groups(n).flat().sort(), [0, 1, 2, 3, 4, 5, 6, 7]);

for (const [mode, name] of ["Quick Show", "Career", "Telethon", "Versus"].entries())
  for (let n = 1; n <= 6; n++) {
    const room = open(n, mode);
    room.command(0, "begin");
    const b = room.board, marks = [];
    let shifts = 0, last = 0;
    for (let i = 0; i < 60000 && b.phase === "show"; i++) {
      if (b.swap) {
        shifts++;
        assert.equal(b.swap.n, shifts);
        check(room);
        const s = room.game.s, frozen = [s.time, s.left, s.stage, s.money];
        room.command(0, "role" + ((room.players[0].role + 1) % 8));
        room.command(0, "say0");
        for (let j = 0; j < 30; j++) room.tick();
        assert.deepEqual([s.time, s.left, s.stage, s.money], frozen, "Sändningen står stilla");
        marks.push(position(room.game));
        last = b.swap.of;
        resume(room);
      }
      room.game.s.hype = Math.max(60, room.game.s.hype);
      if (mode === 2 && shifts > n) break;
      room.tick();
    }
    const size = Math.max(room.crew(0).length, room.crew(1).length);
    if (size < 2) assert.equal(shifts, 0);
    else if (mode !== 2) {
      assert.equal(shifts, size, name + " " + n);
      assert.equal(last, size);
      assert.equal(b.phase, "results");
    }
    for (const p of room.players) assert(p.turns.every(Boolean), name + " " + n + ": alla roller");
    if (mode === 0) console.log(n + " spelare • skift vid replik " + marks.join(", "));
  }
console.log("Alla får alla åtta roller i alla fyra spelformer med 1–6 spelare OK");

{
  // Egna roller går att växla mellan. Kamratens är stängda tills nästa skift.
  const room = open(2);
  room.command(1, "role4");
  room.command(0, "lock7");
  assert.deepEqual(room.board.locks, []);
  room.command(1, "ready");
  room.command(1, "ready");
  room.command(0, "begin");
  const [a, z] = room.players, b = room.board;
  assert.deepEqual(a.jobs, [0, 1, 2, 7]);
  assert.equal(z.role, 4, "Valet i lobbyn gäller första skiftet");
  room.command(1, "ready");
  for (let i = 0; i < 100; i++) room.tick();
  assert(b.swap, "Väntar på den som läser");
  for (let i = 0; i < 300; i++) room.tick();
  assert(!b.swap, "Nedräkningen räcker");
  assert(!mayTake(b, a, 4) && mayTake(b, a, 7));
  room.command(0, "role4");
  assert.equal(a.role, 0);
  assert.equal(a.ask, -1);
  room.command(0, "role1");
  assert.equal(a.role, 1);
  assert(Math.abs(secondsLeft(b, room.game) - (room.game.s.left + 110 + 15 + 55)) < 1e-6);
  const net = { board: b, me: a, id: 0, host: true, code: "ABC234", link: "", game: room.game };
  const html = board(net, "");
  assert.match(html, /JOB SWAP　ALL JOBS/);
  assert.equal((html.match(/class="locked"/g) || []).length, 4);

  // En spelare försvinner: rollerna blir lediga. Vid återkomst får hen tillbaka dem.
  room.leave(1, "back");
  assert(mayTake(b, a, 4));
  assert.equal(room.join("P1", 0, "back"), 1);
  check(room);
  assert.deepEqual(room.players[1].jobs, [3, 4, 5, 6]);
  assert.equal(room.players[1].role, 4);
  room.leave(1, "back");
  for (let i = 0; i < 40; i++) room.tick();
  room.command(0, "role4");
  assert(a.jobs.includes(4), "Den som är kvar kan ta över");
  room.join("P1", 0, "back");
  check(room);
  // En ny kamrat får en del av den största gruppen direkt.
  room.join("Late", null, "late");
  check(room);
  assert(room.players[2].jobs.length > 0);
  assert(b.next > position(room.game));
}
{
  // Inget skift får fastna om någon kopplar ned under pausen.
  const room = open(3);
  room.command(0, "begin");
  room.command(0, "ready");
  room.command(1, "ready");
  room.leave(2, "gone");
  for (let i = 0; i < 100; i++) room.tick();
  assert(!room.board.swap);
  const t = open(3, 2);
  t.command(0, "begin");
  resume(t);
  t.game.s.stock = 2;
  t.game.go();
  t.game.s.left = 1 / 30;
  t.tick();
  assert.equal(t.board.swap.of, 0);
  t.game.s.telethon.air = 10;
  t.command(0, "signOff");
  assert.equal(t.board.phase, "results");
  assert(!t.board.swap);
}
console.log("Egna roller, återanslutning, sena gäster och avhopp under pausen OK");

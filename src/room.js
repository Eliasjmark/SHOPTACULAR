import { Show, roles } from "./game.js";
import { Telethon } from "./telethon.js";
const modes = ["QUICK SHOW", "CAREER", "TELETHON"];
export const cleanName = (v) =>
  String(v || "")
    .replace(/[^a-zA-Z0-9ÅÄÖåäöÉéüÜ _-]/g, "")
    .trim()
    .slice(0, 12);
const validAxis = (n) => (Number.isFinite(n) && Math.abs(n) <= 2 ? n : 0);
const guestAction = /^(?:say[0-7]|extra|sendback|sale|shove|strike|leap|boost|break|drop|use)$/;

// Endast värden äger Room. Gäster identifieras av sin anslutning, aldrig av ett fält i kommandot.
export class Room {
  constructor(career, name) {
    this.career = career;
    this.controls = {};
    this.departed = new Map();
    this.board = {
      phase: "lobby",
      players: [],
      locks: [],
      rotating: false,
      mode: "QUICK SHOW",
      staff: Array(8).fill(1),
      level: career.data.selected,
      round: 0,
    };
    this.join(name);
  }
  get players() {
    return this.board.players;
  }
  at(role) {
    return this.players.find((p) => p.role === role);
  }
  join(name, prefer, token) {
    const b = this.board;
    if (this.players.length >= 6 || b.phase === "results") return -1;
    const id = [0, 1, 2, 3, 4, 5].find((i) => !this.players.some((p) => p.id === i));
    const free = (i) => Number.isInteger(i) && i >= 0 && i < 8 && !this.at(i) && !b.locks.includes(i);
    const role = free(prefer)
      ? prefer
      : ([0, 1, 2, 3, 4, 5, 6, 7].find((i) => free(i) && b.staff[i]) ?? roles.findIndex((_, i) => free(i)));
    if (role < 0) return -1;
    const p = {
      id,
      role,
      name: cleanName(name) || "Player " + (id + 1),
      ready: id === 0 || b.phase === "show",
      clean: 0,
      sold: 0,
      ask: -1,
    };
    this.players.push(p);
    if (this.game && token && this.departed.has(token)) {
      this.game.s.merit[id] = this.departed.get(token);
      this.departed.delete(token);
    }
    this.sync();
    if (this.game) this.game.note(p.name.toUpperCase() + " JOINED · " + roles[role]);
    return id;
  }
  leave(id, token) {
    const p = this.players.find((q) => q.id === id);
    if (!p || id === 0) return;
    this.board.players = this.players.filter((q) => q !== p);
    for (const q of this.players) if (q.ask === p.role) q.ask = -1;
    delete this.controls[p.role];
    this.sync();
    if (this.game) {
      const s = this.game.s;
      if (token && s.merit[id]) this.departed.set(token, s.merit[id]);
      delete s.merit[id];
      s.crew[p.role].until = 0;
      this.game.note(roles[p.role] + (this.board.staff[p.role] ? " · BOT TOOK OVER" : " · OPEN"));
    }
  }
  sync() {
    if (!this.game) return;
    const s = this.game.s;
    s.humans = roles.map((_, i) => this.at(i)?.id ?? -1);
    s.count = this.players.length;
    s.role = this.players[0].role;
  }
  switchTo(p, i, force = false) {
    const b = this.board,
      s = this.game?.s,
      other = this.at(i),
      old = p.role;
    if (i === old) {
      p.ask = -1;
      return;
    }
    if (b.locks.includes(i) || (!force && s && [i, old].some((r) => s.crew[r].until > s.time))) return;
    if (other && !force && other.ask !== old) {
      p.ask = i;
      p.expires = Date.now() + 15000;
      return;
    }
    if (other) other.role = old;
    p.role = i;
    for (const q of this.players) if (q === p || q === other || [i, old].includes(q.ask)) q.ask = -1;
    for (const r of [i, old]) {
      delete this.controls[r];
      if (s) {
        s.crew[r].path = [];
        s.crew[r].until = s.time + 1;
        if (r === 4) s.manualCut = s.cut;
      }
    }
    this.sync();
    if (s) this.game.note(p.name.toUpperCase() + " · " + roles[i]);
  }
  config() {
    const b = this.board;
    b.level = this.career.data.selected;
    b.staff = b.mode === "CAREER" ? this.career.data.staff.slice() : Array(8).fill(1);
    b.locks = b.locks.filter((i) => b.staff[i]);
    this.players.forEach((p) => (p.ready = p.id === 0));
  }
  start() {
    const b = this.board;
    if (b.phase !== "lobby" || this.players.some((p) => !p.ready)) return;
    this.game = b.mode === "TELETHON"
      ? new Telethon()
      : new Show(false, undefined, b.mode === "CAREER" ? this.career.start() : null);
    const s = this.game.s;
    b.phase = "show";
    this.departed.clear();
    b.round++;
    for (const p of this.players) {
      p.clean = 0;
      p.sold = 0;
      p.ask = -1;
    }
    this.sync();
    // En större grupp får ett extra segment och ytterligare en vara att förbereda.
    if (s.count >= 4 && !s.telethon) {
      s.ids.push([4, 3, 7, 5].find((i) => !s.ids.includes(i)));
      s.by.push(0);
    }
    if (b.rotating && !this.at(0)) this.switchTo(this.players[0], 0, true);
  }
  command(id, a) {
    const p = this.players.find((q) => q.id === id),
      b = this.board,
      s = this.game?.s;
    if (!p || typeof a !== "string" || a.length > 20) return;
    if (b.phase === "results") {
      if (id === 0 && a === "again") {
        b.phase = "lobby";
        this.game = null;
        this.controls = {};
        this.config();
      }
      return;
    }
    if (/^role[0-7]$/.test(a)) {
      this.switchTo(p, +a[4]);
      return;
    }
    if (b.phase === "lobby") {
      if (a === "ready" && id !== 0) p.ready = !p.ready;
      if (id !== 0) return;
      if (a === "begin") this.start();
      if (a === "mode") {
        b.mode = modes[(modes.indexOf(b.mode) + 1) % modes.length];
        this.config();
      }
      if (a === "rotate" && !b.locks.includes(0)) b.rotating = !b.rotating;
      if (/^lock[0-7]$/.test(a)) {
        const i = +a[4];
        if (b.locks.includes(i)) b.locks = b.locks.filter((v) => v !== i);
        else if (!this.at(i) && b.staff[i] && b.locks.length < 2 && !(i === 0 && b.rotating)) b.locks.push(i);
      }
      return;
    }
    if (a === "signOff" && id === 0 && s.telethon?.air) {
      this.game.end(true);
      b.phase = "results";
      return;
    }
    if (s.crew[p.role].until > s.time) return;
    if (a === "skip" && id === 0) {
      this.game.command("skip");
      return;
    }
    if (!guestAction.test(a) || (a === "use" && p.role === 0 && s.phase === "prep" && id !== 0)) return;
    const prev = s.role,
      clean = s.cleaned,
      amount = s.money;
    s.role = p.role;
    try {
      this.game.command(a);
    } finally {
      s.role = prev;
    }
    p.clean += s.cleaned - clean;
    if (this.at(0)) this.at(0).sold += s.money - amount;
  }
  input(id, v) {
    const p = this.players.find((q) => q.id === id);
    if (!p || !v || this.board.phase !== "show" || v.role !== p.role) return;
    const t = v.to,
      aim = v.pointer;
    const pointer =
      aim &&
      Number.isSafeInteger(aim.seq) &&
      Number.isFinite(aim.yaw) &&
      Math.abs(aim.yaw) < 1e5 &&
      Number.isFinite(aim.pitch) &&
      Math.abs(aim.pitch) <= 1.16 &&
      Number.isFinite(aim.fov) &&
      aim.fov >= 17 &&
      aim.fov <= 82
        ? { yaw: aim.yaw, pitch: aim.pitch, fov: aim.fov, seq: aim.seq }
        : null;
    this.controls[p.role] = {
      x: validAxis(v.x),
      z: validAxis(v.z),
      run: v.run === true,
      grab: v.grab === true,
      pan: validAxis(v.pan),
      tilt: validAxis(v.tilt),
      zoom: validAxis(v.zoom),
      pointer,
      to:
        t && Number.isFinite(t.x) && Math.abs(t.x) < 20 && Number.isFinite(t.z) && Math.abs(t.z) < 20
          ? { x: t.x, z: t.z }
          : null,
      at: Date.now(),
    };
  }
  tick() {
    const now = Date.now();
    for (const p of this.players) if (p.ask >= 0 && now > p.expires) p.ask = -1;
    if (this.board.phase !== "show") return;
    for (const [role, input] of Object.entries(this.controls))
      if (now - input.at > 700) delete this.controls[role];
    const g = this.game,
      s = g.s,
      segment = g.segment,
      prev = s.money,
      host = this.at(0);
    g.tick(1 / 30, this.controls);
    if (host) host.sold += s.money - prev;
    if (this.board.rotating && segment !== g.segment)
      this.switchTo(this.players[(this.players.indexOf(host) + 1) % this.players.length], 0, true);
    if (s.phase === "done") {
      this.career.finish(s);
      this.board.phase = "results";
    }
  }
}

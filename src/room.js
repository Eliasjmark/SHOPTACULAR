import { Show, roles } from "./game.js";
import { Telethon } from "./telethon.js";
import { Versus } from "./versus.js";
import { validLook } from "./wardrobe.js";
import { deal, mayTake, nextShift, pause, position, remaining } from "./shifts.js";
const modes = ["QUICK SHOW", "CAREER", "TELETHON", "VERSUS"];
export const cleanName = (v) =>
  String(v || "")
    .replace(/[^a-zA-Z0-9ÅÄÖåäöÉéüÜ _-]/g, "")
    .trim()
    .slice(0, 12);
const validAxis = (n) => (Number.isFinite(n) && Math.abs(n) <= 2 ? n : 0);
export const guestAction = /^(?:arc[0-7][01]:[0-9]{1,6}|say[0-7]|extra|sendback|sale|shove|strike|leap|boost|break|drop|use)$/;

// Endast värden äger Room. Gäster identifieras av sin anslutning, aldrig av ett fält i kommandot.
export class Room {
  constructor(career, name, look) {
    this.career = career;
    this.controls = [{}, {}];
    this.departed = new Map();
    this.board = {
      phase: "lobby",
      players: [],
      locks: [],
      rotating: false,
      shifts: false,
      swap: null,
      next: null,
      mode: "QUICK SHOW",
      staff: Array(8).fill(1),
      level: career.data.selected,
      round: 0,
    };
    this.join(name, 0, null, look);
  }
  get players() {
    return this.board.players;
  }
  at(role, team = 0) {
    return this.players.find((p) => p.role === role && p.team === team);
  }
  studio(team) {
    return team === 1 ? this.game?.rival : this.game;
  }
  crew(team) {
    return this.players.filter((p) => p.team === team);
  }
  freeRole(team, prefer) {
    const b = this.board;
    const free = (i) => Number.isInteger(i) && i >= 0 && i < 8 && !this.at(i, team) && !b.locks.includes(i);
    if (free(prefer)) return prefer;
    const staffed = roles.findIndex((_, i) => free(i) && b.staff[i]);
    return staffed >= 0 ? staffed : roles.findIndex((_, i) => free(i));
  }
  join(name, prefer, token, look) {
    const b = this.board;
    if (this.players.length >= 6 || b.phase === "results") return -1;
    const id = [0, 1, 2, 3, 4, 5].find((i) => !this.players.some((p) => p.id === i));
    const previous = this.game && token ? this.departed.get(token) : null;
    let team = 0;
    if (b.mode === "VERSUS") {
      team = previous && this.crew(previous.team).length < 3 ? previous.team :
        Number(this.crew(0).length > this.crew(1).length);
    }
    const role = this.freeRole(team, previous?.role ?? prefer);
    if (role < 0) return -1;
    const p = {
      id,
      team,
      role,
      look: validLook(look),
      name: cleanName(name) || "Player " + (id + 1),
      ready: id === 0 || b.phase === "show",
      clean: 0,
      sold: 0,
      ask: -1,
    };
    this.players.push(p);
    // Den som återansluter till samma plats ska behålla sin tur i rotationen.
    if (b.mode === "VERSUS") this.players.sort((a, b) => a.id - b.id);
    const game = this.studio(team);
    if (b.shifts && game) this.cover(p, previous?.team === team ? previous : null);
    if (previous) {
      if (previous.team === team) {
        if (previous.merit) game.s.merit[id] = previous.merit;
        p.sold = previous.sold;
        p.clean = previous.clean;
      }
      this.departed.delete(token);
    }
    this.sync();
    if (game) game.note(p.name.toUpperCase() + " JOINED · " + roles[role]);
    return id;
  }
  leave(id, token) {
    const p = this.players.find((q) => q.id === id);
    if (!p || id === 0) return;
    this.board.players = this.players.filter((q) => q !== p);
    for (const q of this.crew(p.team)) if (q.ask === p.role) q.ask = -1;
    delete this.controls[p.team][p.role];
    this.sync();
    const game = this.studio(p.team);
    if (game) {
      const s = game.s;
      if (token) this.departed.set(token, {
        role: p.role, team: p.team, merit: s.merit[id], sold: p.sold, clean: p.clean,
        jobs: p.jobs, turns: p.turns,
      });
      delete s.merit[id];
      s.crew[p.role].until = 0;
      game.note(roles[p.role] + (this.board.staff[p.role] ? " · BOT TOOK OVER" : " · OPEN"));
      if (this.board.shifts) this.board.next = nextShift(this.game, [this.crew(0), this.crew(1)]);
    }
  }
  sync() {
    if (!this.game) return;
    // Samma tryck på telefonerna och samma extrahändelser även vid udda lag.
    const size = Math.max(this.crew(0).length, this.crew(1).length);
    for (const team of this.game.rival ? [0, 1] : [0]) {
      const s = this.studio(team).s;
      s.humans = roles.map((_, i) => this.at(i, team)?.id ?? -1);
      s.count = size;
      s.role = this.crew(team)[0]?.role ?? -1;
    }
  }
  switchTo(p, i, force = false) {
    const b = this.board,
      game = this.studio(p.team),
      s = game?.s,
      other = this.at(i, p.team),
      old = p.role;
    if (i === old) {
      p.ask = -1;
      return;
    }
    if (!force && !mayTake(b, p, i)) return;
    if (b.locks.includes(i) || (!force && s && [i, old].some((r) => s.crew[r].until > s.time))) return;
    if (other && !force && other.ask !== old) {
      p.ask = i;
      p.expires = Date.now() + 15000;
      return;
    }
    if (other) other.role = old;
    p.role = i;
    // Ingen ansvarar för rollen sedan någon lämnat rummet.
    if (b.shifts && s && !p.jobs.includes(i)) this.own(p, [...p.jobs, i]);
    for (const q of this.crew(p.team)) if (q === p || q === other || [i, old].includes(q.ask)) q.ask = -1;
    for (const r of [i, old]) {
      delete this.controls[p.team][r];
      if (s) {
        s.crew[r].path = [];
        s.crew[r].until = s.time + 1;
        if (r === 4) s.manualCut = s.cut;
      }
    }
    this.sync();
    if (s) game.note(p.name.toUpperCase() + " · " + roles[i]);
  }
  config() {
    const b = this.board;
    b.level = this.career.data.selected;
    b.more = this.career.open(b.level + 1);
    b.ids = this.career.lineup;
    b.staff = b.mode === "CAREER" ? this.career.data.staff.slice() : Array(8).fill(1);
    b.locks = b.locks.filter((i) => b.staff[i]);
    this.players.forEach((p) => (p.ready = p.id === 0));
  }
  changeMode() {
    const b = this.board;
    const wasMatch = b.mode === "VERSUS";
    b.mode = modes[(modes.indexOf(b.mode) + 1) % modes.length];
    if (wasMatch || b.mode === "VERSUS") {
      // Två egna rolltavlor. När lagen går ihop igen behövs unika roller.
      b.locks = [];
      this.players.sort((a, b) => a.id - b.id);
      this.players.forEach((p, i) => {
        p.ask = -1;
        p.team = wasMatch ? 0 : i % 2;
        p.role = wasMatch ? i : Math.floor(i / 2);
      });
    }
    this.config();
  }
  // Värden bläddrar bland sina upplåsta avsnitt utan att lämna rummet.
  changeEpisode(step) {
    const next = this.career.data.selected + step;
    if (this.board.mode !== "CAREER" || !this.career.open(next)) return;
    this.career.data.selected = next;
    this.career.save();
    this.config();
  }
  changeTeam(p) {
    const next = 1 - p.team;
    if (p.id === 0 || this.board.mode !== "VERSUS" || this.crew(next).length >= 3) return;
    for (const q of this.crew(p.team)) if (q.ask === p.role) q.ask = -1;
    p.ask = -1;
    p.role = this.freeRole(next, p.role);
    p.team = next;
    p.ready = false;
  }
  rotate(team) {
    const players = this.crew(team);
    if (!players.length) return;
    const next = (players.indexOf(this.at(0, team)) + 1) % players.length;
    this.switchTo(players[next], 0, true);
  }
  own(p, jobs) {
    for (const i of jobs) if (!p.jobs.includes(i)) p.turns[i]++;
    p.jobs = jobs;
  }
  // Programledaren först, sedan roller som saknar personal.
  opening(p) {
    if (p.jobs.includes(0)) return 0;
    return p.jobs.find((i) => !this.board.staff[i]) ?? p.jobs[0];
  }
  // Den som kommer in mitt i ett skift får lediga roller eller halva den största gruppen.
  cover(p, previous) {
    const crew = this.crew(p.team).filter((q) => q !== p);
    const free = roles.map((_, i) => i).filter((i) => !crew.some((q) => q.jobs.includes(i)));
    p.turns = previous?.turns || Array(8).fill(0);
    p.jobs = [];
    let jobs = previous?.jobs.filter((i) => free.includes(i)) || [];
    if (!jobs.length) jobs = free;
    if (!jobs.length) {
      const giver = crew.reduce((a, q) => (q.jobs.length > a.jobs.length ? q : a));
      jobs = giver.jobs.filter((i) => i !== giver.role).slice(-Math.floor(giver.jobs.length / 2));
      giver.jobs = giver.jobs.filter((i) => !jobs.includes(i));
    }
    if (previous) p.jobs = previous.jobs.filter((i) => jobs.includes(i));
    this.own(p, jobs);
    p.role = previous && jobs.includes(previous.role) ? previous.role : this.opening(p);
    this.board.next = nextShift(this.game, [this.crew(0), this.crew(1)]);
  }
  // Dela ut nästa skift i båda lagen och håll sändningen stilla medan alla läser.
  shift(first = false) {
    const b = this.board, crews = [this.crew(0), this.crew(1)];
    for (const [team, crew] of crews.entries()) {
      const hands = deal(crew);
      for (const [i, p] of crew.entries()) {
        const wanted = p.role;
        p.before = p.jobs;
        p.jobs = [];
        this.own(p, hands[i]);
        p.role = first && p.jobs.includes(wanted) ? wanted : this.opening(p);
        p.ask = -1;
        p.ready = false;
      }
      this.controls[team] = {};
      const s = this.studio(team)?.s;
      if (!s) continue;
      for (const a of s.crew) {
        a.path = [];
        a.until = 0;
      }
      s.manualCut = s.cut;
    }
    this.sync();
    b.next = nextShift(this.game, crews);
    if (Math.max(...crews.map((crew) => crew.length)) < 2) {
      for (const p of this.players) p.ready = true;
      return;
    }
    b.shift = first ? 1 : b.shift + 1;
    b.swap = {
      n: b.shift,
      of: this.game.s.telethon ? 0 : b.shift + (b.next == null ? 0 : Math.max(...crews.map(remaining))),
      left: pause,
    };
  }
  start() {
    const b = this.board;
    if (b.phase !== "lobby" || this.players.some((p) => !p.ready)) return;
    this.game = b.mode === "VERSUS" ? new Versus() : b.mode === "TELETHON"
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
      p.jobs = [];
      p.turns = Array(8).fill(0);
    }
    b.swap = b.next = null;
    b.shift = 0;
    this.sync();
    // En större grupp får ett extra segment och ytterligare en vara att förbereda.
    if (s.count >= 4 && !s.telethon) {
      s.ids.push([4, 3, 7, 5].find((i) => !s.ids.includes(i)));
      s.by.push(0);
    }
    if (b.shifts) this.shift(true);
    if (b.rotating && !this.at(0)) this.rotate(0);
    if (b.rotating && this.game.rival && !this.at(0, 1)) this.rotate(1);
  }
  command(id, a) {
    const p = this.players.find((q) => q.id === id),
      b = this.board,
      game = p && this.studio(p.team),
      s = game?.s;
    if (!p || typeof a !== "string" || a.length > 20) return;
    if (b.phase === "results") {
      if (id === 0 && a === "again") {
        b.phase = "lobby";
        this.game = null;
        this.controls = [{}, {}];
        this.config();
      }
      return;
    }
    // Under skiftet står studion stilla. När alla är redo räcker en kort nedräkning.
    if (b.swap) {
      if (a === "ready") p.ready = true;
      if (a !== "signOff") return;
    }
    if (/^role[0-7]$/.test(a)) {
      this.switchTo(p, +a[4]);
      return;
    }
    if (b.phase === "lobby") {
      if (a === "ready" && id !== 0) p.ready = !p.ready;
      if (a === "team") this.changeTeam(p);
      if (id !== 0) return;
      if (a === "begin") this.start();
      if (a === "mode") this.changeMode();
      if (a === "earlier") this.changeEpisode(-1);
      if (a === "later") this.changeEpisode(1);
      // Av, alla roller, bara programledaren, av.
      if (a === "rotate") {
        const all = !b.shifts && !b.rotating;
        b.rotating = b.shifts && !b.locks.includes(0);
        b.shifts = all;
        if (all) b.locks = [];
      }
      if (b.mode !== "VERSUS" && !b.shifts && /^lock[0-7]$/.test(a)) {
        const i = +a[4];
        if (b.locks.includes(i)) b.locks = b.locks.filter((v) => v !== i);
        else if (!this.at(i) && b.staff[i] && b.locks.length < 2 && !(i === 0 && b.rotating)) b.locks.push(i);
      }
      return;
    }
    if (a === "signOff" && id === 0 && s.telethon?.air) {
      b.swap = null;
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
      game.command(a);
    } finally {
      s.role = prev;
    }
    p.clean += s.cleaned - clean;
    const host = this.at(0, p.team);
    if (host) host.sold += s.money - amount;
    if (this.game.rival) this.game.syncScores();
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
    this.controls[p.team][p.role] = {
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
    const b = this.board;
    if (b.phase !== "show") return;
    if (b.swap) {
      if (this.players.every((p) => p.ready)) b.swap.left = Math.min(b.swap.left, 3);
      b.swap.left -= 1 / 30;
      if (b.swap.left > 0) return;
      b.swap = null;
      for (const p of this.players) p.ready = true;
    }
    for (const inputs of this.controls)
      for (const [role, input] of Object.entries(inputs))
        if (now - input.at > 700) delete inputs[role];
    const g = this.game, segment = g.segment;
    const before = g.rival ? [g.s.money, g.rival.s.money] : [g.s.money];
    g.tick(1 / 30, this.controls[0], this.controls[1]);
    for (const [team, amount] of before.entries()) {
      const host = this.at(0, team);
      if (host) host.sold += this.studio(team).s.money - amount;
      if (this.board.rotating && segment !== g.segment) this.rotate(team);
    }
    if (g.s.phase === "done") {
      this.career.finish(g.s);
      this.board.phase = "results";
    } else if (b.next != null && position(g) >= b.next) this.shift();
  }
}

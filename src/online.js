import { Peer } from "peerjs";
import { Room } from "./room.js";
import { Show } from "./game.js";
import { channel, inviteLink } from "./invite.js";
import { validLook } from "./wardrobe.js";

// Koden är bara en inbjudan till den här versionen och lever lika länge som rummet.
const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const random = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (x) => alphabet[x % 32]).join("");
export const cleanCode = (v) =>
  String(v || "")
    .toUpperCase()
    .replace(/[^A-Z2-9]/g, "")
    .slice(0, 6);
const peerId = (code) => channel(VERSION, code);
const local =
  location.hostname === "127.0.0.1" &&
  location.protocol === "http:" &&
  new URLSearchParams(location.search).has("local");
const options = local
  ? {
      host: location.hostname,
      port: Number(location.port) + 1,
      path: "/",
      secure: false,
      config: { iceServers: [] },
    }
  : { secure: true };
const packet = (c, m) => {
  if (!c?.open) return;
  try {
    c.send(typeof m === "string" ? m : JSON.stringify(m));
  } catch {
    c.close();
  }
};
function read(raw, max) {
  if (typeof raw !== "string" || raw.length > max) return;
  try {
    return JSON.parse(raw, (key, v) => {
      if (
        key === "__proto__" ||
        key === "constructor" ||
        key === "prototype" ||
        (typeof v === "string" && /[<>&"']/.test(v) && key !== "notice")
      )
        throw Error();
      if (key === "notice" && (typeof v !== "string" || /[<>&"]/.test(v))) throw Error();
      return v;
    });
  } catch {
    return;
  }
}
// En avrundning av t.ex. 49,9999 % före målprövningen skulle ge gästen
// en stjärna som värden inte får. Låt alla skärmar avrunda resultatet en gång.
const exact = new Set(["share", "money", "hype", "sold", "air"]);
function snapshot(room, team) {
  const s = room.studio(team)?.s;
  return JSON.stringify({ board: room.board, s }, function (k, v) {
    if (k === "path" || k === "seed" || k === "botAnswer") return undefined;
    if (typeof v === "number" && !Number.isInteger(v) && this !== s?.by && !exact.has(k))
      return Math.round(v * 1000) / 1000;
    return v;
  });
}

export class Online {
  constructor(career, name, code, onUpdate, onFail, direct = false, look = null) {
    this.host = !code;
    this.code = code || random(6);
    this.name = name;
    this.onUpdate = onUpdate;
    this.onFail = onFail;
    this.id = this.host ? 0 : -1;
    this.peers = new Map();
    this.token = random(24);
    this.look = validLook(look);
    this.room = this.host ? new Room(career, name, this.look) : null;
    this.last = Date.now();
    this.next = 0;
    this.retry = 0;
    this.direct = direct;
    if (direct) {
      this.watch = setInterval(() => this.pulse(), 1000);
      if (this.host) {
        this.open = true;
        this.clock();
      }
    } else this.start();
  }
  get board() {
    return this.room?.board || this.remote;
  }
  get game() {
    return this.room?.game || this.view;
  }
  get me() {
    return this.board?.players.find((p) => p.id === this.id);
  }
  get link() {
    return inviteLink(location.href, this.code);
  }
  start() {
    const peer = (this.peer = new Peer(peerId(this.host ? this.code : random(18)), options));
    this.watch = setInterval(() => this.pulse(), 1000);
    peer.on("open", () => {
      if (this.closed) return;
      this.signalLost = false;
      if (this.host) {
        this.open = true;
        this.onUpdate();
        if (!this.timer) this.clock();
      } else if (!this.conn) this.connect();
    });
    peer.on("connection", (c) => {
      if (!this.host || this.closed || c.serialization !== "raw") {
        c.close();
        return;
      }
      this.accept(c);
    });
    peer.on("disconnected", () => {
      if (this.closed || !this.open) return;
      this.signalLost = true;
      this.onUpdate();
    });
    peer.on("error", (err) => {
      if (this.closed) return;
      if (!this.open) {
        this.fail(
          err.type === "peer-unavailable"
            ? "Room not found. Check the code and game version."
            : err.type === "unavailable-id"
              ? "Code in use. Create a new room."
              : "Room service unavailable. Try again or use DIRECT PAIRING.",
        );
      } else if (!this.host && err.type === "peer-unavailable") this.fail("Room closed or host offline.");
    });
  }
  clock() {
    let time = performance.now(),
      lag = 0,
      frames = 0;
    // En separat klocka så att uppspelningen inte beror på värdens grafikinställning.
    this.timer = setInterval(() => {
      const now = performance.now();
      lag += Math.min(250, now - time);
      time = now;
      const phase = this.board.phase;
      while (lag >= 1000 / 30) {
        this.room.tick();
        lag -= 1000 / 30;
      }
      if (phase !== this.board.phase || (++frames % 2 === 0 && phase === "show")) this.publish();
    }, 1000 / 30);
  }
  publish() {
    if (!this.host || this.closed) return;
    if (this.peers.size) {
      // Skicka bara den egna studion. Motståndarens försäljning finns redan på resultattavlan.
      const state = [];
      for (const [id, c] of this.peers) {
        const player = this.board.players.find((p) => p.id === id);
        if (player && ((c.dataChannel?.bufferedAmount || 0) < 48000 || this.board.phase !== "show"))
          packet(c, state[player.team] ??= snapshot(this.room, player.team));
      }
    }
    this.onUpdate();
  }
  accept(c) {
    let id = -1,
      n = 0,
      start = Date.now();
    const pending = setTimeout(() => {
      if (id < 0) c.close();
    }, 12000);
    const remove = () => {
      clearTimeout(pending);
      if (this.closed || this.peers.get(id) !== c) return;
      this.peers.delete(id);
      this.room.leave(id, c.token);
      this.publish();
    };
    c.on("close", remove);
    c.on("error", () => {
      remove();
      c.close();
    });
    c.on("data", (raw) => {
      if (this.closed) return;
      const now = Date.now();
      if (now - start >= 1000) {
        n = 0;
        start = now;
      }
      if (++n > 100) return;
      const m = read(raw, 512);
      if (!m || typeof m !== "object") return;
      c.last = now;
      if (id < 0) {
        if (typeof m.hello !== "string" || !/^[A-Z2-9]{24}$/.test(m.token)) return;
        const previous = [...this.peers].find(([, v]) => v.token === m.token);
        if (previous) {
          id = previous[0];
          this.peers.delete(id);
          previous[1].close();
        } else id = this.room.join(m.hello, m.prefer, m.token, m.look);
        clearTimeout(pending);
        if (id < 0) {
          packet(c, { denied: this.board.phase === "results" ? "results" : "full" });
          setTimeout(() => c.close(), 350);
          return;
        }
        c.token = m.token;
        this.peers.set(id, c);
        packet(c, { welcome: id });
        this.publish();
        return;
      }
      if (this.peers.get(id) !== c) return;
      if (m.input) this.room.input(id, m.input);
      if (m.leave) {
        remove();
        c.close();
        return;
      }
      if (
        typeof m.action === "string" &&
        m.round === this.board.round &&
        /^(ready|team|role[0-7]|use|drop|sale|boost|break|shove|strike|leap|extra|sendback|say[0-7])$/.test(
          m.action,
        )
      ) {
        this.room.command(id, m.action);
        this.publish();
      }
    });
  }
  connect(wire) {
    const c = (this.conn =
      wire || this.peer.connect(peerId(this.code), { serialization: "raw", reliable: true }));
    if (!c) {
      this.fail("Room unavailable. Try joining again.");
      return;
    }
    const hello = () => packet(c, {
      hello: this.name, token: this.token, prefer: this.me?.role, look: this.look,
    });
    if (c.open) hello();
    else c.on("open", hello);
    const lost = () => {
      if (this.closed || this.conn !== c) return;
      this.conn = null;
      if (this.direct) {
        this.fail("Direct connection closed. Ask the host for a new invite.");
        return;
      }
      if (!this.open || this.retry >= 2) {
        this.fail("Connection lost. Join again with your room code.");
        return;
      }
      this.retry++;
      this.onUpdate();
      setTimeout(() => {
        if (!this.closed && !this.conn) this.connect();
      }, 1200);
    };
    c.on("close", lost);
    c.on("error", () => {
      lost();
      c.close();
    });
    c.on("data", (raw) => {
      if (this.closed || this.conn !== c) return;
      const m = read(raw, 65536);
      if (!m) return;
      this.last = Date.now();
      if (m.denied) {
        this.fail(
          m.denied === "full"
            ? "Room full. Six players are already in."
            : "Show finished. Join when the host reopens the lobby.",
        );
        return;
      }
      if (m.closed) {
        this.fail("The host closed the room.");
        return;
      }
      if (Number.isInteger(m.welcome)) {
        this.id = m.welcome;
        return;
      }
      if (!m.board || !Array.isArray(m.board.players) || !m.board.players.some((p) => p.id === this.id))
        return;
      try {
        for (const p of m.board.players) p.look = validLook(p.look);
        this.remote = m.board;
        if (m.s) {
          this.view ??= new Show();
          this.view.s = m.s;
          m.s.role = this.me.role;
          this.view.shot.set(m.s.cut, m.s.rig);
        } else this.view = null;
        this.open = true;
        this.retry = 0;
        this.onUpdate();
      } catch {
        this.fail("Invalid room data. Check your game version.");
      }
    });
  }
  pulse() {
    const now = Date.now();
    if (!this.open && now - this.last > (this.direct ? 180000 : 18000)) {
      this.fail("Connection timed out. Verify the code, try DIRECT PAIRING or change networks.");
      return;
    }
    if (!this.open) return;
    if (this.peer?.disconnected && !this.peer.destroyed) {
      try {
        this.peer.reconnect();
      } catch {}
    }
    if (this.host) {
      for (const [id, c] of this.peers)
        if (now - c.last > 8500) {
          this.peers.delete(id);
          this.room.leave(id, c.token);
          c.close();
        }
      this.publish();
    } else {
      if (now - this.last > 15500) {
        this.fail("Host stopped responding. Try joining again.");
        return;
      }
      packet(this.conn, { ping: true });
    }
  }
  command(a) {
    if (!this.open) return;
    if (this.host) {
      this.room.command(0, a);
      this.publish();
    } else packet(this.conn, { action: a, round: this.board.round });
  }
  input(v) {
    if (!this.me) return;
    const input = { ...v, role: this.me.role };
    if (this.host) {
      this.room.input(0, input);
      return;
    }
    const data = JSON.stringify({ input }),
      now = performance.now();
    if (now >= this.next || (this.prev !== data && now >= this.change)) {
      this.prev = data;
      this.next = now + 200;
      this.change = now + 33;
      packet(this.conn, data);
    }
  }
  fail(msg) {
    if (this.closed) return;
    this.close();
    this.onFail(msg);
  }
  close() {
    if (this.closed) return;
    this.closed = true;
    clearInterval(this.watch);
    clearInterval(this.timer);
    for (const c of this.peers.values()) packet(c, { closed: true });
    if (!this.host) packet(this.conn, { leave: true });
    setTimeout(() => {
      this.peer?.destroy();
      this.pending?.close();
      this.conn?.close();
      for (const c of this.peers.values()) c.close();
    }, 150);
  }
}

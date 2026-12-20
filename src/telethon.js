import { Show, products } from "./game.js";
import { trackOrders } from "./dispatch.js";

const events = ["POWER SURGE", "PAPER STORM", "STAGE FIRE", "CALL RUSH"];
export const batch = 50;
export const reward = 5;
const key = "channel34.telethon.v1";

export const airSeconds = (seconds) => Math.floor(seconds + 1e-6);
export function airTime(seconds) {
  const total = airSeconds(seconds);
  return [Math.floor(total / 60), total % 60].map((n) => String(n).padStart(2, "0")).join(":");
}

// Sändningen använder en rullande tablå. Första platsen är alltid i bild,
// de andra två är nästa vara för Props och alternativ till replikerna.
export class Telethon extends Show {
  constructor(seed) {
    super(false, seed);
    this.deck = [];
    this.s.ids = [];
    while (this.s.ids.length < 3) this.s.ids.push(this.drawProduct());
    this.s.hype = 65;
    this.s.telethon = { segment: 1, air: 0, pressure: 0.1, event: events[0], batches: 0, gain: 0, until: 0 };
  }
  drawProduct() {
    // Alla 30 får ett pass innan en ny omgång. Undvik även dubbletter
    // kring gränsen mellan två omgångar.
    if (!this.deck.length) this.deck = products.map((_, i) => i);
    const pool = this.deck.filter((id) => !this.s.ids.includes(id));
    const id = pool[Math.floor(this.random() * pool.length)];
    this.deck.splice(this.deck.indexOf(id), 1);
    return id;
  }
  get canChooseTheme() {
    return false;
  }
  get events() {
    return [this.s.telethon.event];
  }
  go() {
    super.go();
    const s = this.s;
    if (s.telethon.segment % 3 !== 1) s.vipAt = 999;
  }
  nextSegment() {
    const s = this.s;
    const run = s.telethon;
    run.segment++;
    run.pressure = Math.min(1.6, (1 + 2 * (run.segment - 1)) / 10);
    run.event = events[(run.segment - 1) % events.length];
    s.extra = -1;
    const next = this.drawProduct();
    s.ids.shift();
    s.ids.push(next);
    if (!s.stock) s.step = 0;
    s.stock = Math.max(0, s.stock - 1);
    return true;
  }
  end(signedOff = false) {
    const s = this.s;
    if (s.phase === "done") return;
    trackOrders(this, true);
    s.telethon.signedOff = signedOff;
    s.phase = "done";
    s.black = 0;
  }
  command(action) {
    super.command(action);
    if (this.live && this.s.hype <= 0) this.end();
  }
  tick(dt, input) {
    const s = this.s;
    if (s.phase === "done") return;
    const run = s.telethon;
    if (this.live) {
      if (s.hype <= 0) return this.end();
      run.air += Math.min(dt, s.left);
      s.hype = Math.max(0, s.hype - dt * run.pressure);
      if (s.hype <= 0) return this.end();
    }
    super.tick(dt, input);
    if (s.black || (this.live && s.hype <= 0)) return this.end();
    const earned = Math.floor(s.sent / batch) - run.batches;
    if (earned > 0) {
      run.batches += earned;
      const before = Math.ceil(s.hype);
      s.hype = Math.min(100, s.hype + reward * earned);
      run.gain = Math.ceil(s.hype) - before;
      run.until = s.time + 3;
    }
  }
}

export class TelethonBest {
  constructor(storage) {
    this.seconds = 0;
    this.status = "THIS DEVICE";
    try {
      this.storage = storage ?? window.localStorage;
      this.refresh();
    } catch {
      this.status = "SESSION ONLY";
    }
  }
  refresh() {
    if (this.status === "SESSION ONLY") return;
    try {
      const n = Number(this.storage.getItem(key));
      if (Number.isSafeInteger(n) && n > this.seconds) this.seconds = n;
    } catch {
      this.status = "SESSION ONLY";
    }
  }
  finish(game) {
    if (!(game instanceof Telethon) || game.s.phase !== "done" || game.result) return;
    this.refresh();
    const time = airSeconds(game.s.telethon.air);
    game.result = { record: time > this.seconds };
    if (!game.result.record) return;
    this.seconds = time;
    if (this.status === "SESSION ONLY") return;
    try {
      this.storage.setItem(key, String(time));
    } catch {
      this.status = "SESSION ONLY";
    }
  }
}

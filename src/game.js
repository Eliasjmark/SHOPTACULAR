import data from "./show.json" with { type: "json" };
import { createShot } from "./shot.js";
import { dist, approach, move } from "./path.js";
export const { products, roles, goals } = data;
const pos = (x, z) => ({ x, z }),
  home = pos(-1.85, 1.22),
  wing = pos(4.5, 2.4);
const stations = [pos(-9, -5), pos(-4.3, -3), pos(0.85, 1.7)];
const crew = (x, z, rot) => ({ x, z, rot, walk: false, wait: 0 });
const clamp = (n) => Math.min(100, Math.max(0, n));
export const names = { FOAM: "Sweep foam", TOAST: "Pick up toast", ROBOT: "Catch the vacuum" };
export class Show {
  constructor(auto = false, seed = Math.floor(Math.random() * 1e6)) {
    this.shot = createShot();
    this.s = {
      seed,
      auto,
      role: auto ? -1 : 0,
      time: 0,
      phase: "prep",
      left: 60,
      index: 0,
      hype: 50,
      money: 0,
      orders: 0,
      by: [0, 0, 0],
      calls: 0,
      picked: 0,
      cleaned: 0,
      good: 0,
      wows: 0,
      failures: 0,
      viewers: 1,
      seen: 0,
      crew: [crew(home.x, home.z, 0.26), crew(-8, -4.7, 0), crew(4.6, 2.5, -1.4)],
      mess: [],
      seq: 0,
      swap: 0,
      notice: "",
      until: 0,
      close: false,
      step: 0,
      ready: false,
      stage: 0,
      beat: -1,
      answered: false,
      used: false,
      camLoss: 0,
      black: 0,
      stock: 0,
      delay: 0,
      flash: 0,
      tip: 0,
    };
  }
  random() {
    const s = this.s;
    s.seed = (Math.imul(s.seed, 1664525) + 1013904223) >>> 0;
    return s.seed / 4294967296;
  }
  get product() {
    return products[this.s.index];
  }
  get live() {
    return this.s.phase === "live" && this.s.black <= 0;
  }
  note(t, n = 0) {
    const s = this.s;
    s.notice = (n > 0 ? "+" + n + "  " : n < 0 ? n + "  " : "") + t;
    s.until = s.time + 2.35;
    s.hype = clamp(s.hype + n);
    s.tip = n;
  }
  get prep() {
    const s = this.s,
      i = s.ready ? s.index + 1 : s.index;
    if (i >= 3 || s.stock > i) return null;
    return {
      ...stations[s.step],
      title: ["Collect " + products[i].name, products[i].task, "Deliver to the counter"][s.step],
    };
  }
  get target() {
    const s = this.s,
      a = s.crew[2];
    return s.mess.slice().sort((x, y) => Number(y.visible) - Number(x.visible) || dist(x, a) - dist(y, a))[0];
  }
  get cue() {
    const s = this.s,
      p = this.product,
      b = s.beat;
    const lines = products.map((q) => q.lines[[0, 1, 1, 2, 3, 1, 2, 3, 0, 0][b] ?? 0]);
    if (b === 8)
      return { title: "REVEAL THE PRICE", lines: products.map((q) => "Tonight only, $" + q.price + "!") };
    if (b === 9)
      return {
        title: "CLOSE THE SALE",
        lines: ["Call now for ice-cold deals!", "Dial now for hot toast!", "Call now for spotless floors!"],
      };
    return {
      title:
        b === 0
          ? "INTRODUCE IT"
          : b === 3 || b === 6
            ? "SAVE THE SHOW"
            : b === 4 || b === 7
              ? "SELL THE BENEFIT"
              : "SHOW IT OFF",
      lines,
    };
  }
  options() {
    const s = this.s;
    return [0, 1, 2].map((n) => this.cue.lines[(n + s.index + 3 - s.answer) % 3]);
  }
  get wow() {
    return this.live && [1, 4, 7].includes(this.s.beat) && !this.s.used && this.s.ready;
  }
  command(a) {
    const s = this.s;
    if (s.phase === "done") return;
    if (a === "skip" && s.phase === "prep" && s.ready) this.go();
    if (a === "use") this.action();
    if (/^say[0-2]$/.test(a)) this.pitch(+a.slice(-1));
    if (/^role[0-2]$/.test(a)) this.switch(+a.slice(-1));
    if (a === "drop" && s.role === 1 && s.step) {
      s.step = 0;
      this.note("BOX RETURNED TO STORAGE");
    }
  }
  switch(i) {
    const s = this.s;
    if (s.swap > 0 || i === s.role || ![0, 1, 2].includes(i)) return;
    s.auto = false;
    s.swap = 1;
    s.role = i;
    s.crew.forEach((a) => (a.path = []));
    this.note("SWITCHING TO " + roles[i]);
  }
  pitch(i, bot = false) {
    const s = this.s;
    if (!this.live || s.answered || s.swap > 0 || (!bot && s.role !== 0)) return;
    if (!s.hostIn) {
      this.note("RETURN TO THE STAGE");
      return;
    }
    s.answered = true;
    s.choice = i;
    s.flash = 1;
    const good = i === s.answer;
    if (good) s.good++;
    if (s.beat === 8) s.deal = good;
    this.note(
      good ? ["GREAT PITCH!", "SOLD!", "THEY LOVE IT!"][s.index] : "WRONG PITCH!",
      good ? (bot ? 5 : 8) : -8,
    );
  }
  action(role = this.s.role, bot = false) {
    const s = this.s,
      a = s.crew[role];
    if (!a || (s.swap > 0 && !bot) || a.wait > 0) return;
    if (role === 0) {
      if (s.phase === "prep" && s.ready) {
        this.go();
        return;
      }
      if (!this.wow || !s.hostIn) {
        if (!bot) this.note(s.hostIn ? "WAIT FOR THE DEMO" : "GET IN SHOT");
        return;
      }
      s.used = true;
      s.flash = 1.5;
      s.wows++;
      const hit = s.stage % 11 >= 3 && s.stage % 11 < 8;
      this.note(hit ? "PERFECT CLOSE-UP!" : "NICE DEMO", hit ? 7 : 2);
      if (s.index === 2) s.mess = s.mess.filter((m) => m.kind !== "FOAM");
    }
    if (role === 1) {
      const t = this.prep;
      if (!t || dist(a, t) > 1.65) {
        if (!bot) this.note(t ? "MOVE TO THE MARKER" : "ALL SET!");
        return;
      }
      a.wait = 0.6;
      if (++s.step === 3) {
        s.step = 0;
        s.stock++;
        s.ready = s.stock > s.index;
        this.note("PRODUCT READY!", this.live ? 3 : 0);
      } else this.note(s.step === 1 ? "BOX COLLECTED" : "READY TO DELIVER");
    }
    if (role === 2) {
      const t = s.mess.slice().sort((x, y) => dist(x, a) - dist(y, a))[0];
      if (!t || dist(t, a) > 1.65) {
        if (!bot) this.note(t ? "MOVE CLOSER" : "SPOTLESS!");
        return;
      }
      s.mess.splice(s.mess.indexOf(t), 1);
      s.cleaned++;
      a.wait = bot ? 1.6 : 0.32;
      this.note(t.kind === "ROBOT" ? "VACUUM CAUGHT!" : "ALL CLEAN!", this.live ? (bot ? 1 : 4) : 0);
    }
  }
  go() {
    const s = this.s;
    s.phase = "live";
    s.left = 110;
    s.stage = 0;
    s.beat = -1;
    s.deal = false;
    s.ready = s.stock > s.index;
    s.calls = 0;
    s.nextCall = 4;
    s.nextPick = 7;
    this.beat(0);
    this.score(0);
    this.note(this.product.name + "  •  ON AIR");
  }
  beat(b) {
    const s = this.s;
    if (s.beat >= 0 && !s.answered && this.live) this.note("DEAD AIR!", -6);
    s.beat = b;
    s.answered = false;
    s.choice = -1;
    s.used = false;
    s.answer = Math.floor(this.random() * 3);
    s.botAnswer = this.random() > 0.15 ? s.answer : (s.answer + 1) % 3;
    if ([3, 6].includes(b)) this.accident();
  }
  accident() {
    const s = this.s,
      p = this.product;
    this.note(p.alert);
    s.burst = s.time;
    const add = (kind, x, z, vx = 0, vz = 0) =>
      s.mess.push({
        kind,
        x,
        z,
        vx,
        vz,
        r: 0.38,
        height: kind === "FOAM" ? 0.5 : 0.28,
        y: 0,
        age: 0,
        id: ++s.seq,
      });
    if (s.index === 0) {
      add("FOAM", 0.35, 1.84);
      add("FOAM", 1.45, 1.84);
      add("FOAM", 4.95, 2.35);
    }
    if (s.index === 1)
      for (let i = 0; i < 4; i++)
        add("TOAST", 0.9, 0.55, [-3.8, 1.2, 4.1, -0.6][i], 1.35 + this.random() * 1.7);
    if (s.index === 2) {
      add("ROBOT", 1.2, 2.3);
      add("FOAM", -0.3, 2.1);
    }
  }
  runCrew(dt, input) {
    const s = this.s;
    s.crew.forEach((a, i) => {
      a.wait = Math.max(0, a.wait - dt);
      a.walk = false;
      if (s.swap > 0 || a.wait > 0) return;
      if (i === s.role) {
        const slip = s.mess.some((m) => m.kind === "FOAM" && dist(m, a) < m.r + 0.26);
        const v = (input.run ? 7 : 4.7) * (slip ? 0.55 : 1);
        if (input.x || input.z) {
          move(a, input.x, input.z, v, dt);
          a.path = [];
        } else if (input.to) approach(a, input.to, dt, v, 0.23);
        else if (i === 0) a.rot = 0.26;
      } else if (i === 0) {
        if (approach(a, home, dt, 3.8, 0.33)) {
          a.rot = 0.26;
          if (this.live && s.stage % 11 > 3.1) this.pitch(s.botAnswer, true);
          if (this.wow && s.stage % 11 > 6 && s.beat !== 4) this.action(0, true);
        }
      } else if (i === 1) {
        const t = this.prep;
        if (t && (!s.ready || s.stage > 67 || s.phase === "break")) {
          if (approach(a, t, dt, 2.5, 1.1)) this.action(1, true);
        } else if (approach(a, pos(-5.5, -2.5), dt, 3)) a.rot = 0.5;
      } else {
        const t = this.target;
        if (t && t.age > 2.7) {
          if (approach(a, t, dt, 2.6, 1.15)) this.action(2, true);
        } else if (approach(a, wing, dt, 3)) a.rot = -1.25;
      }
    });
  }
  score(dt) {
    const s = this.s,
      p = this.product;
    const close =
      this.live &&
      (((this.wow || (s.used && [1, 4, 7].includes(s.beat))) && s.stage % 11 >= 3 && s.stage % 11 < 8) ||
        s.beat === 8 ||
        (s.mess.some((m) => m.age > 4 && Math.abs(m.x) < 3.1) && s.stage % 9 > 5));
    if (close !== s.close) {
      s.close = close;
      this.shot.set(close);
    }
    const body = (a) => this.shot.visible({ ...a, height: 2.7 });
    s.hostIn = body(s.crew[0]);
    const staff = s.crew.slice(1).filter(body).length;
    let mess = 0;
    for (const m of s.mess) {
      const yes = this.shot.visible(m);
      if (yes && !m.visible && this.live) {
        s.seen++;
        if (s.until < s.time) this.note("MESS IN SHOT!");
      }
      m.visible = yes;
      if (yes) mess += m.kind === "ROBOT" ? 3 : m.kind === "FOAM" ? 1.7 : 0.9;
    }
    s.camLoss = this.live ? mess + staff * 1.1 : 0;
    s.dirt = mess;
    if (!this.live) return;
    if (s.stage >= s.nextCall) {
      s.calls++;
      s.nextCall += s.beat === 9 ? 1.55 : 4.2;
    }
    if (s.calls && s.stage >= s.nextPick) {
      s.calls--;
      s.picked++;
      s.nextPick = s.stage + 2.6;
      s.orders++;
      s.money += p.price;
      s.by[s.index] += p.price;
    }
    s.hype = clamp(
      s.hype - dt * (s.camLoss + (s.hostIn ? 0.14 : 2) + (s.ready ? 0 : 1.6) + Math.max(0, s.calls - 2)),
    );
    if (!s.hype) {
      s.black = 10;
      s.failures++;
      s.viewers *= 0.85;
      this.note("TECHNICAL DIFFICULTIES");
      return;
    }
    s.delay += dt * p.rate * (0.2 + 0.018 * s.hype) * (s.deal ? 1.45 : 1) * s.viewers * (s.ready ? 1 : 0.1);
    if (s.delay >= 1) {
      s.delay--;
      s.orders++;
      s.money += p.price;
      s.by[s.index] += p.price;
    }
  }
  tick(dt, input = {}) {
    const s = this.s;
    if (s.phase === "done") return;
    s.time += dt;
    s.swap = Math.max(0, s.swap - dt);
    s.flash = Math.max(0, s.flash - dt);
    if (s.black > 0) {
      s.black = Math.max(0, s.black - dt);
      if (!s.black) s.hype = 32;
    } else {
      s.left -= dt;
      if (s.phase === "live") {
        s.stage += dt;
        const b = Math.min(9, Math.floor(s.stage / 11));
        if (b !== s.beat) this.beat(b);
      }
      if (s.left <= 0.00001) {
        if (s.phase !== "live") this.go();
        else if (s.index === 2) {
          s.phase = "done";
          return;
        } else {
          s.phase = "break";
          s.left = 15;
          s.index++;
          s.ready = s.stock > s.index;
          s.calls = 0;
          s.stage = 0;
          s.beat = -1;
          s.burst = null;
          this.note("COMMERCIAL BREAK");
        }
      }
    }
    for (const m of s.mess) {
      m.age += dt;
      if (m.kind === "ROBOT") {
        m.x = 3.65 * Math.sin(m.age * 1.18);
        m.z = 2.21 + 0.53 * Math.cos(m.age * 2);
      }
      if (m.kind === "FOAM") {
        m.r = Math.min(0.83, m.r + 0.055 * dt);
        m.height = m.r;
      }
      if (m.kind === "TOAST" && m.age < 1.05) {
        m.x += m.vx * dt;
        m.z += m.vz * dt;
        m.y = Math.max(0, 1.1 + 4 * m.age - 5 * m.age ** 2);
      }
    }
    this.runCrew(dt, input);
    this.score(dt);
  }
}

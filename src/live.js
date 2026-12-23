// Värdens simulering äger val, tidsgränser, bonusar och personliga poäng.
import { order, perk, talk } from "./dispatch.js";
import { dist } from "./path.js";
import { oddities } from "./oddities.js";
import data from "./show.json" with { type: "json" };

// Först stoppas den utlösande produkten. Därefter krävs en ny åtgärd vid följdfelet.
export const chains = {
  ...Object.fromEntries(Object.entries(oddities).map(([k, v]) => [k, v.chain])),
  POP: ["Kernels hit the hot lights", "fire", "FIRE"],
  CITRUS: ["Juice floods a socket", "power", "STATIC"],
  PHOTO: ["Flash blinds the front row", "fans", "PAPER"],
  BELL: ["Alarm drowns out the host", "mic", "STATIC"],
  ICE: ["Ice cracks the countertop", "bench", "CUP"],
  CASH: ["Bills jam the switchboard", "lines", "PAPER"],
  WIG: ["Hair winds around the mic", "mic", "BALL"],
  ORBIT: ["Rocket lights a curtain", "fire", "FIRE"],
  WAX: ["Wax melts the display", "bench", "PAINT"],
  BEE: ["Bees chase the audience", "fans", "SUDS"],
  DIAL: ["Phone dials every line at once", "lines", "PAPER"],
  COUPON: ["Coupons bury the display", "bench", "PAPER"],
  PIGGY: ["Squeals rattle the front row", "fans", "BALL"],
  FOAM: ["Foam floods the power strip", "power", "FIRE"],
  TOAST: ["Toast ignites the curtains", "fire", "FIRE"],
  ROBOT: ["Vacuum eats the mic cable", "mic", "STATIC"],
  STATIC: ["Static blows a fuse", "power", "FIRE"],
  BALL: ["Springs hit the display", "bench", "PAPER"],
  PAPER: ["Scripts jam the phones", "lines", "PAPER"],
  CHOCO: ["Chocolate burns on the hotplate", "fire", "FIRE"],
  SUDS: ["Bubbles blind the audience", "fans", "SUDS"],
  DISCO: ["Vinyl shorts the speakers", "mic", "STATIC"],
  SOUP: ["Soup boils over the burner", "fire", "FIRE"],
  PAINT: ["Paint covers the price tag", "bench", "PAINT"],
  MIC: ["Feedback scares the front row", "fans", "PAPER"],
  MOWER: ["Mower cuts the lighting cable", "power", "STATIC"],
  ROCK: ["Fan mail buries the switchboard", "lines", "PAPER"],
  TENT: ["Tent poles hit the counter", "bench", "BALL"],
  CAT: ["Cat pulls the audio plug", "mic", "STATIC"],
  CHAIR: ["Motor starts smoking", "fire", "FIRE"],
  TRAY: ["Cups smash the display", "bench", "CUP"],
  FRIDGE: ["Fridge gives out the wrong number", "lines", "PAPER"],
  GNOME: ["Gnome scares away the audience", "fans", "BALL"],
};
export const fixes = {
  power: [6, "E · Reset the breaker"],
  fire: [2, "E · Put out the marked fire"],
  mic: [6, "E · Reconnect the mic"],
  bench: [1, "E · Repair at the counter"],
  lines: [3, "1–3 · Answer a call correctly"],
  fans: [7, "1–3 · Hit the crowd cue"],
};
export const liveState = () => ({
  merit: {},
  pranks: 0,
  visits: 0,
  helped: 0,
  walkouts: 0,
  clips: 0,
  stops: 0,
  repairs: 0,
  mysterySales: 0,
  returns: 0,
  vipSales: 0,
  visitor: null,
  chain: null,
  tv: null,
  vip: null,
  crateEvent: null,
});
export function credit(g, r, n = 1) {
  const s = g.s;
  if (!g.human(r)) return;
  const id = s.humans ? s.humans[r] : 0;
  const record = (s.merit[id] ??= { points: 0, by: Array(8).fill(0), jobs: 0 });
  record.points += n;
  record.by[r] += n;
  record.jobs++;
}
export function leaderboard(s) {
  return Object.entries(s.merit)
    .map(([id, m]) => ({ id: Number(id), ...m, role: m.by.indexOf(Math.max(...m.by)) }))
    .sort((a, b) => b.points - a.points || b.jobs - a.jobs || a.id - b.id);
}
export function startSegment(g) {
  const s = g.s;
  s.pranks = 0;
  s.chain = null;
  s.tv = null;
  s.vip = null;
  s.crateEvent = null;
  s.truckAt = s.boss || s.supplier === 2 ? 999 : s.theme === 7 ? 0 : 6 + Math.floor(g.random() * 7);
  s.feature = s.theme === 7 ? 1 : 1 + Math.floor(g.random() * 2);
  s.crashes = 0;
  s.nextVisit = 0;
  s.visitor = null;
  s.vipAt = s.index === 0 ? 43 : 999;
  s.waitingSince = null;
  if (s.theme === 7 && s.index === 0) {
    s.supply = 0;
    order(g, 8);
  }
}
export function beginChain(g) {
  const s = g.s,
    h = g.product.hazard;
  const end = s.time + (s.theme === 7 ? 3.5 : 5.5);
  s.chain = { h, phase: "risk", end, batch: s.incident };
  if (++s.crashes === s.feature) {
    s.tv = { id: s.incident, end: s.time + 8, progress: 0, rolling: false, won: false };
  }
}
function spread(g, c) {
  const s = g.s,
    kind = chains[c.h][1];
  c.phase = "spread";
  c.end = s.time + 8;
  if (kind === "power") s.outage = 9;
  if (kind === "mic") s.muteUntil = c.end + 1;
  if (kind === "fire") {
    g.add("FIRE", -2.85, 2.22);
    Object.assign(s.mess.at(-1), { urgent: true, spread: true, chainId: c.batch });
  }
  if (kind === "bench") s.fixUntil = c.end + 1;
  if (kind === "lines") {
    s.calls += 4;
    s.storm = 8;
  }
  if (kind === "fans") {
    s.cueCrowd = false;
    s.audience = Math.max(0, s.audience - 22);
  }
  g.note("CHAIN REACTION!", -4);
}
export function solve(g, r, item) {
  const s = g.s,
    c = s.chain;
  if (c?.phase !== "spread") return;
  const effect = chains[c.h][1];
  if (r !== fixes[effect][0] || (effect === "fire" && item?.chainId !== c.batch)) return;
  if (effect === "lines") s.storm = 0;
  if (effect === "fans") s.audience = Math.min(100, s.audience + 18);
  c.phase = "saved";
  c.end = s.time + 3;
  s.repairs++;
  credit(g, r, 4);
  perk(s, r, 9);
}
function chainTick(g) {
  const s = g.s,
    c = s.chain;
  if (!c) return;
  if (c.phase === "risk" && !s.mess.some((m) => m.batch === c.batch && m.kind === c.h)) {
    c.phase = "safe";
    c.end = s.time + 2.6;
    s.stops++;
    credit(g, 2, 2);
  }
  if (c.end > s.time) return;
  if (c.phase === "risk") spread(g, c);
  else if (c.phase === "spread") {
    const next = chains[c.h][2];
    g.add(next, -0.7, 2.43);
    Object.assign(s.mess.at(-1), { urgent: true, spread: true });
    c.phase = "spill";
    c.end = s.time + 5;
    g.note("CASCADE • MORE MESS!", -6);
  } else s.chain = null;
}
function visitorTick(g, dt) {
  const s = g.s;
  if (!s.pending.length) s.waitingSince = null;
  else s.waitingSince ??= s.time;
  if (
    !s.raid &&
    !s.visitor &&
    s.waitingSince != null &&
    s.time - s.waitingSince >= 6 &&
    s.time >= s.nextVisit
  ) {
    s.visits++;
    s.visitor = {
      x: 7.85,
      z: 2.52,
      end: s.time + 18,
      savedAt: s.rescued,
      cancelled: s.cancelled,
      leaving: false,
      seen: false,
    };
    talk(s, "late", true);
  }
  const v = s.visitor;
  if (!v) return;
  if (v.leaving) {
    v.y = 0;
    v.x += (v.x < -5.8 ? -1 : 1) * dt * 3.1;
    if (Math.abs(v.x) > 8.5) s.visitor = null;
    return;
  }
  if (v.stun > s.time) {
    v.x += v.dx * dt;
    v.z = Math.min(3.12, Math.max(1.7, v.z + v.dz * dt));
    v.dx *= Math.exp(-dt * 3);
    v.dz *= Math.exp(-dt * 3);
    const f = (v.stun - s.time) / 1.1;
    v.y = 2.7 * f * (1 - f);
    if (Math.abs(v.x) > 5.8) {
      v.leaving = true;
      v.seen = false;
      s.nextVisit = s.time + 8;
      return;
    }
  } else {
    v.y = 0;
    v.x += Math.sign(-0.5 - v.x) * Math.min(Math.abs(-0.5 - v.x), 2.05 * dt);
    v.z += (2.52 - v.z) * Math.min(1, dt * 4);
  }
  v.seen = g.shot.visible({ ...v, height: 2.58 });
  if (s.cancelled > v.cancelled) leave(g, false);
  else if (!s.pending.length && s.rescued > v.savedAt) leave(g, true);
  else if (s.time >= v.end) leave(g, false);
  else if (v.seen) s.hype = Math.max(0, s.hype - 1.6 * dt);
}
function leave(g, ok) {
  const s = g.s,
    v = s.visitor;
  if (!v || v.leaving) return;
  v.leaving = true;
  v.happy = ok;
  v.seen = false;
  s.nextVisit = s.time + 35;
  if (ok) {
    s.helped++;
    s.cheers = 2;
    g.note("CUSTOMER WON BACK", 5);
  } else {
    s.walkouts++;
    s.calls += 3;
    talk(s, "cancel", true);
    g.note("CUSTOMER STORMED OUT", -8);
  }
}
export function delivered(g, saved) {
  if (
    saved &&
    !g.s.pending.length &&
    g.s.visitor &&
    !g.s.visitor.leaving &&
    g.s.visitor.cancelled === g.s.cancelled
  ) {
    credit(g, 5, 4);
    leave(g, true);
  }
}
export function guestPrice(s) {
  return data.products[s.crateEvent.id].price;
}
export function mysteryChoice(g, accept) {
  const s = g.s,
    m = s.crateEvent;
  if (m?.phase !== "choice") return;
  if (m.fake) {
    s.crateEvent = null;
    if (accept) {
      s.share = Math.max(5, s.share - 12);
      s.supply = Math.max(0, s.supply - 30);
      g.note("FAKE STOCK • LOST 30 UNITS", -6);
    } else {
      s.share = Math.min(95, s.share + 7);
      credit(g, 5, 4);
      g.note("SABOTAGE STOPPED!", 4);
    }
    return;
  }
  m.phase = accept ? "reroute" : "return";
  m.end = s.time + (accept ? 21 : 5);
  if (!accept) s.returns++;
  g.note(accept ? "WRONG STOCK • TAKE TO WORKBENCH" : "CORRECT TRUCK IN 5s");
}
export function mysteryAction(g, r, bot) {
  const s = g.s,
    m = s.crateEvent;
  if (!m || r !== 5 || s.carrying) return false;
  if (m.phase === "choice" || m.phase === "return") {
    if (!bot) g.note(m.phase === "choice" ? "T • REPACK   Y • RETURN" : "WAIT FOR THE TRUCK");
    return true;
  }
  if (m.phase === "reroute") {
    if (dist(s.crew[5], g.freight) > 1.65) {
      g.note("FOLLOW THE GOLD RING");
      return true;
    }
    if (!m.picked) {
      m.picked = true;
      s.crew[5].wait = 0.35;
      g.note("BRING THE CRATE TO THE BENCH");
    } else {
      m.phase = "pitch";
      m.end = s.time + 12;
      credit(g, 5, 4);
      g.note("HOST • SELL THE SPECIAL!", 2);
    }
    return true;
  }
  return false;
}
function pitchSpecial(g) {
  const s = g.s,
    m = s.crateEvent;
  if (!s.hostIn) {
    g.note("GET IN SHOT");
    return;
  }
  m.phase = "sold";
  m.end = s.time + 3;
  // Tio exemplar levererades separat i den felmärkta lådan.
  const amount = Math.round(guestPrice(s) * 10 * 100) / 100;
  s.orders += 10;
  s.sent += 10;
  s.money += amount;
  s.by[s.index] += amount;
  s.mysterySales++;
  s.cheers = 3;
  talk(s, "p" + m.id + ".0");
  credit(g, 0, 3);
  g.note("MYSTERY SALE +$" + Math.round(amount), 5);
}
function truckTick(g) {
  const s = g.s;
  if (s.stage >= s.truckAt && !s.carrying && s.stage < 35) {
    s.truckAt = 999;
    const alternatives = data.products.map((_, i) => i).filter((i) => !s.ids.includes(i));
    s.crateEvent = {
      phase: "choice",
      id: alternatives[Math.floor(g.random() * alternatives.length)],
      end: s.time + 12,
    };
  }
  const m = s.crateEvent;
  if (!m) return;
  if (m.phase === "choice" && (s.time >= m.end || (!g.human(5) && g.staffed(5) && s.time > m.end - 6))) {
    mysteryChoice(g, m.fake ? g.human(5) || !g.staffed(5) : s.supply >= 45);
  } else if (m.phase === "pitch" && !g.human(0) && s.hostIn && s.time >= m.end - 8) pitchSpecial(g);
  else if (s.time >= m.end) {
    if (m.phase === "return") {
      m.phase = "correct";
      m.end = s.time + 20;
      g.note("CORRECT STOCK AT THE TRUCK");
    } else {
      s.crateEvent = null;
      if (m.phase === "pitch" || m.phase === "reroute") g.note("MYSTERY DEAL EXPIRED", -2);
    }
  }
}
export function extraCommand(g, key) {
  const s = g.s,
    r = s.role,
    m = s.crateEvent;
  if (!g.live || s.swap > 0 || r < 0) return;
  if (r === 5 && m?.phase === "choice") {
    mysteryChoice(g, key === "extra");
    return;
  }
  if (key !== "extra") return;
  if (r === 0 && m?.phase === "pitch") {
    pitchSpecial(g);
    return;
  }
  const v = s.visitor;
  if (r === 7 && v && !v.leaving) {
    if (dist(s.crew[7], v) > 2) {
      g.note("GET CLOSER TO THE CUSTOMER");
      return;
    }
    for (const e of s.pending) e.due += 8;
    credit(g, 7, 5);
    talk(s, "calm", true);
    leave(g, true);
    return;
  }
  const tv = s.tv;
  if (tv && !tv.won && tv.end > s.time && (r === 4 || (r === 0 && !g.human(4)))) {
    tv.rolling = !tv.rolling;
    tv.role = r;
    tv.filmer = s.humans?.[r] ?? 0;
    if (tv.rolling && r === 4 && s.rig) s.rig.mode = 3;
    else if (s.rig?.mode === 3) s.rig.mode = 0;
  }
}
export function subject(s) {
  return (
    s.mess.find((m) => m.batch === s.tv?.id && m.kind === s.chain?.h) ||
    s.mess.find((m) => m.batch === s.tv?.id)
  );
}
function scandalTick(g, dt) {
  const s = g.s,
    tv = s.tv;
  if (!tv) return;
  if (tv.end <= s.time) {
    if (tv.rolling && !tv.won) g.note("MISSED THE SCOOP", -3);
    s.tv = null;
    if (s.rig?.mode === 3) s.rig.mode = 0;
    return;
  }
  if (!tv.rolling || tv.won) return;
  const filming = s.mess.some((m) => m.batch === tv.id && m.visible);
  tv.progress = Math.max(0, tv.progress + (filming ? dt : -2 * dt));
  if (tv.progress >= 2) {
    tv.won = true;
    tv.end = s.time + 10;
    s.clips++;
    s.cheers = 3;
    s.viewers = Math.min(2, s.viewers + 0.12);
    order(g, 16);
    if ((s.humans?.[tv.role] ?? 0) === tv.filmer) credit(g, tv.role, 5);
    g.note("SCANDAL TV • 16 ORDERS!", 8);
  }
}
function vipTick(g, dt) {
  const s = g.s;
  if (s.stage >= s.vipAt) {
    s.vipAt = 999;
    s.vip = { end: s.time + 18, frame: 0, won: false };
    s.calls += 2;
  }
  const v = s.vip;
  if (!v) return;
  if (s.time >= v.end) {
    if (!v.won) g.note("VIP MOVED ON");
    s.vip = null;
    return;
  }
  if (v.won) return;
  if (s.close && s.hostIn && s.productIn && s.ready) v.frame = Math.min(1, v.frame + dt);
  if (v.frame >= 1 && v.pitch && v.call) {
    v.won = true;
    v.end = s.time + 4;
    s.vipSales++;
    talk(s, "signed", true);
    order(g, 100);
    s.cheers = 4;
    g.note("VIP CONTRACT • 100 ORDERS!", 6);
  }
}
export function tickLive(g, dt) {
  chainTick(g);
  truckTick(g);
  visitorTick(g, dt);
  scandalTick(g, dt);
  vipTick(g, dt);
}

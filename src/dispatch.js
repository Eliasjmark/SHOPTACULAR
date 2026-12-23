// Endast skickade paket bokförs. Restorder behåller sitt pris och segment även under reklam.
export const warehouse = () => ({
  supply: 90,
  pending: [],
  sent: 0,
  cancelled: 0,
  rescued: 0,
  shippingBonus: 0,
  streak: 0,
  callout: null,
  hotline: 0,
  complaints: 0,
  postponed: false,
  manifest: -1,
  boosts: Array(8).fill(0),
  comebacks: 0,
  incident: 0,
  fixUntil: 0,
  shockUntil: 0,
  muteUntil: 0,
  rush: null,
  deliveryAt: -50,
  lastLine: null,
});
export function talk(s, key, customer = false) {
  const v = { at: s.time, key };
  if (customer) s.callout = v;
  else s.lastLine = v;
}
export function perk(s, role, seconds) {
  s.boosts[role] = Math.max(s.boosts[role], s.time + seconds);
}
function ship(s, entry, rescue) {
  const bonus = rescue ? 0 : ++s.streak % 10 === 0 ? Math.round(entry.price) : 0;
  s.supply--;
  s.sent++;
  if (rescue) s.rescued++;
  s.shippingBonus += bonus;
  s.money += entry.price + bonus;
  s.by[entry.index] += entry.price + bonus;
}
export function order(g, count) {
  const s = g.s;
  for (let n = 0; n < count; n++) {
    s.orders++;
    const entry = { price: g.unitPrice, index: s.index, due: s.time + 22 };
    // Kundvagnen ställer tillbaka var tredje vara tills någon parkerar den.
    const refused = s.orders % 3 === 0 && s.mess.some((m) => m.kind === "CART");
    if (s.supply > 0 && !refused) ship(s, entry, false);
    else {
      s.streak = 0;
      s.pending.push(entry);
      if (s.pending.length === 1) {
        s.hotline = s.time;
        s.postponed = false;
      }
    }
  }
}
export function restock(s, n) {
  const before = s.pending.length;
  s.supply = Math.min(180, s.supply + n);
  while (s.supply && s.pending.length) ship(s, s.pending.shift(), true);
  if (before && !s.pending.length) {
    s.claim = false;
    talk(s, "saved", true);
  } else if (!before && s.time - s.deliveryAt > 21) talk(s, "packed", true);
  s.deliveryAt = s.time;
  return before - s.pending.length;
}
export function handleComplaint(g, ok, bot = false) {
  const s = g.s;
  s.claim = false;
  s.hotline = s.time + 10;
  if (ok && !s.postponed) {
    for (const entry of s.pending) entry.due += 12;
    s.postponed = true;
    s.picked++;
    talk(s, "calm", true);
    perk(s, 3, 7);
    if (!bot) g.note("CUSTOMERS WILL WAIT 12s LONGER", 3);
  } else if (!ok) {
    for (const entry of s.pending) entry.due -= 4;
    g.note("ANGRY CALLER • 4s LOST", -3);
  }
}
export function trackOrders(g, final = false) {
  const s = g.s;
  if (!s.pending.length) return;
  const before = s.pending.length;
  while (s.pending.length && (final || s.pending[0].due <= s.time)) {
    s.pending.shift();
    s.cancelled++;
  }
  if (final) {
    s.claim = false;
    return;
  }
  if (s.pending.length < before) {
    s.hype = Math.max(0, s.hype - 0.34 * (before - s.pending.length));
    if (s.time >= (s.lastCancel || 0)) {
      talk(s, "cancel", true);
      s.lastCancel = s.time + 12;
      s.hotline = s.time + 5;
    }
  }
  if (!s.pending.length) {
    s.claim = false;
    return;
  }
  if (s.time >= s.hotline) {
    s.complaints++;
    talk(s, s.complaints % 2 ? "missing" : "late", true);
    s.hotline = s.time + 14;
    if (!s.postponed && !s.claim) {
      s.claim = true;
      s.claimAt = s.time;
      s.apology = Math.floor(g.random() * 3);
    }
  }
  if (s.claim && !g.human(3) && g.staffed(3) && s.time - s.claimAt > 4) handleComplaint(g, true, true);
}

// Olika yrken får en kort chans att rädda ett oväntat problem eller få en större order.
export const jobs = [
  { role: 5, title: "EXPRESS TRUCK", tip: "Deliver a crate", good: "PRIORITY SHIPPING" },
  { role: 3, title: "WHOLESALE BUYER", tip: "Handle a call", good: "BULK ORDER" },
  { role: 6, title: "DEAD MICROPHONE", tip: "Reset audio with E", good: "AUDIO RESTORED" },
  { role: 7, title: "RESTLESS CROWD", tip: "Hit a crowd cue", good: "STANDING OVATION" },
  { role: 1, title: "LOOSE POWER CORD", tip: "Fix the counter", good: "DEMO SAVED" },
  { role: 2, title: "SPILL IN AISLE ONE", tip: "Clear the spill", good: "FLOOR SAVED" },
];
export function complete(g, r) {
  const s = g.s,
    job = s.rush;
  if (!job || jobs[job.id].role !== r) return;
  s.rush = null;
  perk(s, r, 13);
  s.cheers = 3;
  order(g, 8);
  g.note(jobs[job.id].good + " • 8 ORDERS", 4);
}
export function challenges(g) {
  const s = g.s;
  if (s.stage >= s.jobAt && !s.rush) {
    const pool = jobs
      .map((j, i) => i)
      .filter((i) => g.staffed(jobs[i].role) && i !== s.lastJob && (i !== 0 || s.supply < 165));
    const priority = pool.filter((i) => g.human(jobs[i].role));
    const deck = priority.length && g.random() < 0.72 ? priority : pool;
    const id = deck[Math.floor(g.random() * deck.length)];
    s.jobAt = s.jobAt < 60 ? 88 + g.random() * 5 : 1000;
    if (id == null) return;
    s.lastJob = id;
    s.rush = { id, end: s.time + 15 };
    if (id === 1) s.calls += 2;
    if (id === 2) s.muteUntil = s.time + 15;
    if (id === 3) {
      s.cueCrowd = false;
      s.audience = Math.max(0, s.audience - 12);
    }
    if (id === 4) s.fixUntil = s.time + 15;
    if (id === 5) {
      g.add("SUDS", -3.3, 1.8);
      s.mess.at(-1).urgent = true;
    }
  }
  if (s.rush?.end <= s.time) {
    s.rush = null;
    g.note("MISSED THE BONUS ORDER", -3);
  }
}

// Tre olika roller måste bidra vid samma haveri. Om alla lyckas går publikens grupporder till lagret.
export function recover(g, role) {
  const s = g.s,
    r = s.recovery;
  if (!r || s.time >= r.end || r.done || !g.live) return;
  if (role === 1) r.fixed = true;
  if (role === 2 && !s.mess.some((m) => m.batch === s.incident)) r.clean = true;
  if (role === 6 || role === 7) r.crowd = true;
  if (r.fixed && r.clean && r.crowd) {
    r.done = true;
    s.comebacks++;
    s.cheers = 4;
    talk(s, "save" + s.ids[s.index]);
    order(g, 12);
    g.note("COMEBACK • 12 NEW ORDERS!", 6);
  }
}

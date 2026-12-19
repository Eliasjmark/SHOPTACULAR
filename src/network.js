// Kanalens ekonomi och tittarkampen. Endast värden uppdaterar matchen.
import data from "./show.json" with { type: "json" };
import { talk } from "./dispatch.js";
import { viewerPercent } from "./goals.js";
export const studios = ["Mom's Garage", "Channel 34", "The Mall"];
export const gates = [0, 15, 40];
export const suppliers = [
  { name: "Dockside", fee: 0, units: 60, stars: 0, desc: "60 units · mystery truck" },
  { name: "Bargain Bob", fee: -180, units: 45, stars: 0, desc: "45 units · faulty stock" },
  { name: "Goldline", fee: 260, units: 90, stars: 8, desc: "90 units · verified truck" },
];
export const sponsors = [
  { name: "Independent", fee: 0, desc: "No contract" },
  { name: "Flash Film", fee: 390, field: "wows", goal: 5, desc: "5 demos" },
  { name: "Ring Ring", fee: 490, field: "picked", goal: 36, desc: "36 calls" },
  { name: "Blue Ribbon", fee: 750, field: "sent", goal: 650, desc: "Ship 650 · no TV strikes" },
];
export function sponsorMet(s) {
  const b = sponsors[s.sponsor];
  return !!b?.field && s[b.field] >= b.goal && (s.sponsor !== 3 || !s.strikes);
}
export const traits = [
  "Showman",
  "Nimble",
  "Tidy",
  "Fast talker",
  "Steady",
  "Strong",
  "Pitch perfect",
  "Charmer",
];
export function channel(config) {
  const level = data.levels[config?.level ?? 0];
  return {
    studio: config ? level.studio : 1,
    boss: !!config && level.boss,
    share: 50,
    sabotage: false,
    sponsor: config?.sponsor ?? 0,
    supplier: config?.supplier ?? 0,
    stress: config?.stress ?? Array(8).fill(0),
    shifts: Array(8).fill(0),
    walkby: null,
    raid: null,
    strikes: 0,
    raids: 0,
    damage: 0,
  };
}
export function channelTick(g, dt) {
  const s = g.s;
  if (s.career) {
    for (let i = 0; i < 8; i++) if (!g.human(i) && g.staffed(i)) s.shifts[i] += dt;
  }
  if (s.studio === 2) {
    const f = (s.stage + 4) % 25;
    s.walkby = f < 10 ? { x: -8 + 1.6 * f, z: 2.86, height: 2.55 } : null;
    if (s.walkby && g.shot.visible(s.walkby)) s.hype = Math.max(0, s.hype - dt * 1.35);
  }
  if (!s.boss) return;
  if (!s.sabotage && s.stage >= 17 && !s.carrying) {
    s.sabotage = true;
    s.crateEvent = {
      phase: "choice",
      fake: true,
      id: (s.ids[0] + 1) % data.products.length,
      end: s.time + 12,
    };
    talk(s, "rival");
    g.note("MEGAMART • CHECK THE LABEL!");
  }
  const pressure = (s.level >= 16 ? 0.24 : s.level >= 8 ? 0.17 : 0.09) + (s.stage % 33 > 25 ? 0.6 : 0);
  const pull =
    (s.hype - 45) * 0.014 +
    (s.hostIn && s.productIn && s.ready ? 0.19 : -0.25) -
    (s.pending.length ? 0.24 : 0) -
    (s.outage > 0 ? 0.4 : 0);
  s.share = Math.max(5, Math.min(95, s.share + dt * (pull - pressure + (50 - s.share) * 0.018)));
}
export function meters(s) {
  const sp = sponsors[s.sponsor];
  const rival = s.boss
    ? '<div class="duel"><b>CH 34　' +
      viewerPercent(s) +
      "% · NEED 50%</b><b>MEGAMART　" +
      (100 - viewerPercent(s)).toFixed(1) +
      '%</b><div><i style="width:' +
      s.share +
      '%"></i></div></div>'
    : "";
  const job = s.sponsor
    ? '<div class="sjob">' +
      sp.name +
      "　" +
      (s.sponsor === 3 && s.strikes
        ? "CONTRACT LOST"
        : sponsorMet(s)
          ? "✓ +$" + sp.fee
          : sp.desc + "　" + s[sp.field] + "/" + sp.goal) +
      "</div>"
    : "";
  return rival + job;
}

import { dist } from "./path.js";
import { talk } from "./dispatch.js";
import { oddities, animateBit } from "./oddities.js";
export const freshHazards = {
  POP: "Catch the popper",
  CITRUS: "Stop the juicer",
  PHOTO: "Cover the flash",
  BELL: "Stop the alarm",
  ICE: "Unplug the freezer",
  CASH: "Stop the counter",
  WIG: "Catch the wig",
  ORBIT: "Ground the rocket",
  WAX: "Seal the lamp",
  BEE: "Collect the hive",
  MOWER: "Stop the mower",
  ROCK: "Collect fan mail",
  TENT: "Fold the tent",
  CAT: "Catch the cat",
  CHAIR: "Unplug the chair",
  TRAY: "Catch the tray",
  FRIDGE: "Silence the fridge",
  GNOME: "Catch the gnome",
  DIAL: "Hang up the phone",
  COUPON: "Unload the cannon",
  PIGGY: "Corner the pig",
  CUP: "Collect cups",
  BIT: "Pick up the leftovers",
  SPILL: "Mop the spill",
  ...Object.fromEntries(Object.entries(oddities).map(([k, v]) => [k, v.job])),
};
export const themes = [
  "Classics",
  "Disco Night",
  "Kitchen Chaos",
  "Backyard Panic",
  "Pet Parade",
  "Future Living",
  "Lucky Dip",
  "Studio Mayhem",
];
export const listings = [
  [0, 1, 2, 4],
  [8, 11, 10, 7],
  [9, 6, 5, 3],
  [12, 14, 19, 4],
  [15, 13, 2, 8],
  [18, 16, 17, 11],
  null,
  [2, 0, 12, 15],
];
export function incident(g) {
  const s = g.s,
    h = g.product.hazard;
  s.incident++;
  s.recovery = { fixed: false, clean: false, crowd: false, end: s.time + 16, done: false };
  s.shockUntil = s.time + 4.4;
  s.shockAt = s.time;
  s.cueCrowd = false;
  s.cueSound = false;
  s.soundRescue = Math.floor(g.random() * 3);
  s.crowdRescue = Math.floor(g.random() * 3);
  s.fixUntil = s.time + 13;
  s.audience = Math.max(0, s.audience - 13);
  s.hype = Math.max(0, s.hype - 4);
  s.cheers = 0;
  talk(s, "oops" + s.ids[s.index]);
  if (["STATIC", "MIC", "FRIDGE"].includes(h)) s.muteUntil = s.time + 10;
  if (h === "ROCK") {
    s.calls += 5;
    s.storm = 8;
    s.audience = 100;
  }
  if (h === "CHAIR") s.rattle = s.time + 9;
  if (h === "TRAY") for (let i = 0; i < 3; i++) g.add("CUP", i * 1.6 - 2, 2.4);
  if (h === "CASH") for (let j = 0; j < 4; j++) g.add("PAPER", -2 + j * 1.35, 2.38);
  if (h === "POP" || h === "CITRUS") for (let j = 0; j < 3; j++) g.add("BALL", j - 1, 2.24);
  if (h === "BELL") s.muteUntil = s.time + 6;
  if (h === "PIGGY") s.muteUntil = s.time + 5;
  if (h === "BEE") s.audience = Math.max(0, s.audience - 15);
  if (freshHazards[h]) {
    g.add(h, h === "GNOME" ? 4.65 : 1.55, 2.22);
    const b = s.mess.at(-1);
    if (oddities[h]) b.height = 1.1;
    oddities[h]?.start?.(g, b);
    if (h === "TENT") {
      b.r = 1.2;
      b.height = 2.1;
    }
    if (h === "CAT") {
      b.y = 0.9;
      s.supply = Math.max(0, s.supply - 4);
    }
  }
}
export function animateHazard(g, m, dt) {
  const s = g.s,
    t = m.age;
  if (m.kind === "BIT") return animateBit(g, m, dt);
  if (oddities[m.kind]) return oddities[m.kind].tick(g, m, dt, t);
  if (m.kind === "MOWER") {
    const nearest = [0, 1, 2, 4, 5, 7]
      .filter((i) => g.staffed(i))
      .map((i) => s.crew[i])
      .sort((a, b) => dist(a, m) - dist(b, m))[0];
    const angle = Math.atan2(nearest.x - m.x, nearest.z - m.z);
    m.angle = angle;
    m.x = Math.min(5, Math.max(-5, m.x + Math.sin(angle) * dt * 2.7));
    m.z = Math.min(3, Math.max(1.7, m.z + Math.cos(angle) * dt * 2.7));
    if (dist(m, nearest) < 0.85 && t >= (m.hit || 0)) {
      nearest.stagger = 0.46;
      m.hit = t + 1.6;
      s.hype = Math.max(0, s.hype - 2);
    }
  }
  if (m.kind === "CAT") {
    m.x = 3.65 * Math.sin(t * 1.49);
    m.z = 2.1 + 0.36 * Math.cos(t * 2.3);
    m.y = 1.62 * Math.max(0, Math.cos(t * 3));
  }
  if (m.kind === "GNOME" && !m.visible) {
    m.x = Math.max(-4.6, m.x - dt * 1.65);
    if (m.x < -1.65 && !m.stolen) {
      m.stolen = true;
      s.supply = Math.max(0, s.supply - 7);
      g.note("GNOME STOLE 7 BOXES!", -3);
    }
  }
  if (m.kind === "TRAY") {
    m.x = 3.8 * Math.sin(t * 1.83);
    m.y = 1 + 0.8 * Math.cos(t * 3);
  }
  if (m.kind === "CUP") m.y = Math.max(0, 1.85 - t * 2) * Math.abs(Math.cos(t * 6));
  if (m.kind === "TENT") m.r = Math.min(1.4, 0.34 + t * 2.8);
  if (m.kind === "DIAL") {
    // Luren ringer in till den egna växeln tills någon lägger på.
    m.y = 0.16 * Math.abs(Math.sin(t * 16)) * (t % 2 < 1.2 ? 1 : 0);
    if (g.live && t >= (m.next ?? 1.5)) {
      m.next = t + 1.8;
      if (s.calls < 6) {
        s.calls++;
        s.pranks++;
      }
    }
  }
  if (m.kind === "COUPON") {
    m.angle = Math.sin(t * 1.7) * 1.1;
    if (g.live && t >= (m.next ?? 1.2) && (m.shots ?? 0) < 8) {
      m.next = t + 1.5;
      m.shots = (m.shots ?? 0) + 1;
      m.fired = s.time;
      g.add("PAPER", Math.min(4.4, Math.max(-4.4, m.x + Math.sin(m.angle) * 2.6)), 2.35);
    }
  }
  if (m.kind === "PIGGY") {
    // Springer från närmaste kamrat. Gå in från två håll eller vänta tills grisen tröttnar.
    const nearest = s.crew
      .filter((_, i) => g.staffed(i))
      .sort((a, b) => dist(a, m) - dist(b, m))[0];
    if (nearest && dist(nearest, m) < 3.4) {
      if (Math.abs(m.x) > 4.5 && t >= (m.turn || 0)) {
        m.run = -Math.sign(m.x);
        m.turn = t + 1.6;
      } else if (t >= (m.turn || 0)) m.run = Math.sign(m.x - nearest.x) || 1;
      m.x = Math.min(4.7, Math.max(-4.7, m.x + (m.run || 1) * dt * (t < 7 ? 4 : 1.3)));
      m.angle = (m.run || 1) * 1.35;
      m.y = 0.2 * Math.abs(Math.sin(t * 13));
    } else m.y = 0;
    s.audience = Math.max(0, s.audience - dt * 0.8);
  }
  if (m.kind === "ROCK") m.y = 0.65 * Math.max(0, Math.sin(t * 4));
}

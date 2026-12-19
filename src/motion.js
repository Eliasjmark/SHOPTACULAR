import { talk } from "./dispatch.js";
import { subject } from "./live.js";
import { dist, free } from "./path.js";
import { ground } from "./shot.js";

// Knuffar och grepp körs på samma 30 Hz-klocka som resten av sändningen.
export const mobile = [0, 1, 2, 4, 5, 7];
const clamp = (v, n) => Math.max(-n, Math.min(n, v));
export const boxes = () =>
  [
    [-2.8, 2.38],
    [4.6, 6.1],
    [-7.74, -3.3],
    [6.5, -1.92],
  ].map(([x, z], i) => ({ x, z, id: -i - 1, kind: "BOX", height: 0.77, r: 0.47, y: 0 }));
const movable = (m) => ["BOX", "BALL", "PAPER", "TOAST", "ROBOT", "MIC"].includes(m.kind);
const key = (m) => 100 + m.id;
function objects(s) {
  return [...s.loose, ...s.mess.filter(movable)];
}
function find(s, id) {
  return id < 8 ? s.crew[id] : objects(s).find((m) => key(m) === id);
}
function clearLine(a, b) {
  for (let f = 0.15; f < 1; f += 0.15) if (!free(a.x + (b.x - a.x) * f, a.z + (b.z - a.z) * f)) return false;
  return true;
}
function nearest(g, i) {
  const s = g.s,
    a = s.crew[i];
  let best = 1.97,
    id = null;
  function check(b, k) {
    if (b === a || b.heldBy != null || b.grip != null || b.y > 1.75 || !clearLine(a, b)) return;
    const range = dist(a, b);
    if (range < best) {
      best = range;
      id = k;
    }
  }
  for (const j of mobile) if (g.staffed(j)) check(s.crew[j], j);
  for (const m of objects(s)) check(m, key(m));
  return id;
}
export function release(s, a) {
  if (a.grip == null) return;
  const b = find(s, a.grip);
  if (b) {
    b.heldBy = null;
    b.looseUntil = s.time + 1.6;
  }
  a.grip = null;
}
function kick(b, angle, speed) {
  b.kx = Math.sin(angle) * speed;
  b.kz = Math.cos(angle) * speed;
  b.vy = b.kind ? 4.8 : 2.7;
  b.y = b.y || 0;
  b.stagger = 0.36;
  b.walk = false;
  b.path = [];
}
export function leap(g, i) {
  const s = g.s,
    a = s.crew[i];
  if (!mobile.includes(i) || s.swap || a.heldBy != null || a.stagger > 0 || a.vy != null || a.land > s.time)
    return;
  a.vy = 5.75;
  a.y = 0;
  a.kx = (a.dx || 0) * 0.32;
  a.kz = (a.dz || 0) * 0.32;
  a.land = s.time + 0.87;
  a.leap = s.time;
}
function protest(g, a, v, punch) {
  const s = g.s;
  if (v.stun > s.time) return;
  const dir = Math.atan2(v.x - a.x, v.z - a.z);
  if (a !== s.crew[4]) a.rot = dir;
  a.reach = 0.32;
  if (punch) a.swing = s.time;
  const strength = punch ? 9 : 13;
  const inFrame =
    g.live &&
    g.shot.visible({ ...v, height: 2.55 }) &&
    (g.shot.visible({ ...a, height: 2.6 }) || g.shot.sees((a.x + v.x) / 2, 1.58, (a.z + v.z) / 2));
  Object.assign(v, {
    stun: s.time + 1.1,
    dx: Math.sin(dir) * strength,
    dz: Math.cos(dir) * strength,
    seen: inFrame,
  });
  s.impact = { x: v.x, z: v.z, at: s.time, on: inFrame, punch };
  if (!inFrame) {
    talk(s, "protest", true);
    g.note("OUT OF SHOT");
    return;
  }
  s.strikes++;
  s.viewers = Math.max(0.35, s.viewers * (punch ? 0.83 : 0.91));
  s.audience = Math.max(0, s.audience - 18);
  if (s.strikes % 3 === 0) {
    s.raid = { at: s.time, end: s.time + 11 };
    s.raids++;
    s.damage += 600;
    v.leaving = true;
    v.seen = false;
    s.nextVisit = s.time + 32;
    s.walkouts++;
    g.note("POLICE RAID • SALES −82%", -15);
    talk(s, "police", true);
  } else {
    g.note("CAUGHT LIVE • " + (s.strikes % 3) + "/3", punch ? -15 : -9);
    talk(s, "warning", true);
  }
}
export function shove(g, i, punch = false) {
  const s = g.s,
    a = s.crew[i];
  if (!mobile.includes(i) || a.stagger > 0 || a.nextPush > s.time || s.swap > 0) return;
  a.nextPush = s.time + 0.65;
  if (a.heldBy != null) {
    const other = s.crew[a.heldBy];
    release(s, other);
    kick(other, Math.atan2(other.x - a.x, other.z - a.z), 5);
    g.note("BROKE FREE!");
    return;
  }
  const held = a.grip != null;
  const v = s.visitor;
  if (!held && v && !v.leaving && dist(a, v) < (punch ? 1.8 : 2.05) && clearLine(a, v)) {
    protest(g, a, v, punch);
    return;
  }
  if (punch) {
    g.note("NO PROTESTER IN REACH");
    return;
  }
  const id = held ? a.grip : nearest(g, i);
  a.reach = 0.3;
  if (id == null) {
    g.note("GET CLOSER TO PUSH");
    return;
  }
  const b = find(s, id);
  if (!b) return;
  const dir = held ? a.rot : Math.atan2(b.x - a.x, b.z - a.z);
  if (i !== 4) a.rot = dir;
  release(s, a);
  a.blockGrab = s.time + 0.7;
  kick(b, dir, held ? 12 : 8.4);
  b.touched = true;
  b.looseUntil = s.time + 2.6;
  g.note(held ? "TOSSED!" : "SHOVE!");
}
export function drive(a, c, dt, v) {
  const mag = Math.hypot(c.x || 0, c.z || 0),
    f = v / Math.max(1, mag);
  const k = 1 - Math.exp(-dt * (a.skid ? 2.45 : a.vy != null ? 5 : mag ? 10 : 13));
  a.dx = (a.dx || 0) * (1 - k) + (c.x || 0) * f * k;
  a.dz = (a.dz || 0) * (1 - k) + (c.z || 0) * f * k;
  if (free(a.x + a.dx * dt, a.z)) a.x += a.dx * dt;
  else a.dx = 0;
  if (free(a.x, a.z + a.dz * dt)) a.z += a.dz * dt;
  else a.dz = 0;
  a.walk = Math.hypot(a.dx, a.dz) > 0.24;
  if (mag > 0.04) {
    const diff = Math.atan2(c.x, c.z) - a.rot;
    a.rot += Math.atan2(Math.sin(diff), Math.cos(diff)) * (1 - Math.exp(-dt * 20));
  }
  a.stride = (a.stride || 0) + Math.hypot(a.dx, a.dz) * dt * 2.52;
}
export function tussle(g, input, dt) {
  const s = g.s;
  for (const i of mobile) {
    const a = s.crew[i],
      c = s.humans ? input[i] : input;
    const active =
      g.human(i) && c?.grab && !s.swap && !(a.until > s.time) && !(a.blockGrab > s.time) && a.heldBy == null;
    if (!active) {
      release(s, a);
      continue;
    }
    if (a.grip == null) {
      const id = nearest(g, i);
      if (id == null) continue;
      a.grip = id;
      const b = find(s, id);
      b.touched = true;
      b.heldBy = i;
      b.dx = b.dz = b.kx = b.kz = b.vy = 0;
      if (i !== 4) a.rot = Math.atan2(b.x - a.x, b.z - a.z);
    }
    const b = find(s, a.grip);
    if (!b || dist(a, b) > 2.7 || (a.grip < 8 && !g.staffed(a.grip))) {
      release(s, a);
      continue;
    }
    const x = a.x + Math.sin(a.rot) * 1.02,
      z = a.z + Math.cos(a.rot) * 1.02;
    const dx = clamp((x - b.x) * dt * 14, dt * 10),
      dz = clamp((z - b.z) * dt * 14, dt * 10);
    if (free(b.x + dx, b.z)) b.x += dx;
    if (free(b.x, b.z + dz)) b.z += dz;
    b.y = (b.y || 0) * 0.62 + (b.kind ? 0.9 : 0.1) * 0.38;
    if (!b.kind) b.rot = a.rot + Math.PI;
    b.walk = false;
  }
  for (const b of [...s.crew, ...objects(s)]) {
    if (b.heldBy != null) continue;
    if (b.reach > 0) b.reach -= dt;
    if (b.stagger > 0) b.stagger -= dt;
    if (b.vy == null) continue;
    b.vy -= 15 * dt;
    b.y = Math.max(0, b.y + b.vy * dt);
    const damp = Math.exp(-dt * (b.y > 0 ? 1.55 : 7));
    b.kx *= damp;
    b.kz *= damp;
    if (free(b.x + b.kx * dt, b.z)) b.x += b.kx * dt;
    else b.kx *= -0.4;
    if (free(b.x, b.z + b.kz * dt)) b.z += b.kz * dt;
    else b.kz *= -0.4;
    if (!b.y && b.vy < 0) {
      if (b.vy < -2) b.vy *= -0.26;
      else b.vy = 0;
      if (Math.hypot(b.kx, b.kz) < 0.075) {
        b.vy = null;
        b.kx = b.kz = 0;
      }
    }
  }
}

// Operatörens objektiv styr såväl tv-bilden som sikttestet och publikreaktionen.
export function film(g, input, dt) {
  const s = g.s,
    a = s.crew[4];
  if (!g.human(4)) {
    s.rig = null;
    return;
  }
  const c = s.humans ? input[4] || {} : input;
  const r = (s.rig ??= { yaw: 0, pitch: 0, fov: 44, mode: 0 });
  const pan = clamp(c.pan || 0, 1),
    tilt = clamp(c.tilt || 0, 1);
  if (c.pointer && c.pointer.seq !== r.seq) {
    r.seq = c.pointer.seq;
    r.yaw = c.pointer.yaw;
    r.pitch = c.pointer.pitch;
    r.fov = c.pointer.fov;
    r.mode = -1;
  }
  if (pan || tilt || c.zoom) r.mode = -1;
  const bob = a.walk ? Math.sin(s.time * 11) * 0.043 : 0;
  r.x = a.x;
  r.z = a.z;
  r.y = ground(a.x, a.z) + 2.05 + bob + (a.y || 0);
  if (r.mode >= 0) {
    const story = r.mode === 3 && subject(s);
    if (r.mode === 3 && !story) r.mode = 0;
    const target = s.crew[0],
      tight = r.mode === 1,
      crowd = r.mode === 2;
    const tx = story ? story.x : crowd ? 10.3 : target.x * 0.5 + 0.45,
      tz = story ? story.z : crowd ? 1.5 : target.z * 0.5 + 0.275;
    const h = story
      ? ground(tx, tz) + (story.y || 0) + (story.height || 0.5) * 0.6
      : crowd
        ? 1.9
        : tight
          ? 2.16
          : 1.75;
    const d = Math.hypot(tx - r.x, tz - r.z);
    r.yaw = Math.atan2(tx - r.x, tz - r.z);
    r.pitch = Math.atan2(h - r.y, Math.max(d, 0.2));
    r.fov = story ? 39 : crowd ? 34 : tight ? 26 : 47;
  } else {
    r.yaw -= pan * dt * 2.15;
    r.pitch = clamp(r.pitch + tilt * dt * 1.35, 1.15);
    r.fov = Math.min(82, Math.max(17, r.fov + clamp(c.zoom || 0, 1) * dt * 47));
  }
  a.rot = r.yaw;
}

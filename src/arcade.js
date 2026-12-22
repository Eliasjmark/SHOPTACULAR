import { order, restock } from "./dispatch.js";
import { credit } from "./live.js";

// Värden räknar alla träffar. En egen talföljd per roll lämnar sändningens
// händelser och de andra spelarnas minispel orörda.
function draw(g, m, n) {
  let x = g.reelSeed + 7919 * m.role + 311 * m.round + 37 * m.draw++;
  x = Math.imul(x ^ (x >>> 16), 0x7feb352d);
  x = Math.imul(x ^ (x >>> 15), 0x846ca68b);
  return ((x ^ (x >>> 16)) >>> 0) % n;
}

const loads = [
  [4, 3, 5, 2, 6], [3, 5, 4, 2, 2], [6, 2, 4, 1, 5],
  [5, 2, 6, 3, 4], [4, 6, 3, 5, 2], [6, 3, 5, 2, 2],
];
function deal(g, role, round) {
  const m = { role, round, ticket: (g.s.arcade?.[role].ticket ?? -1) + 1, draw: 0, t: 0, step: 0, lock: 0, wait: 0 };
  switch (role) {
    case 1:
      m.shape = draw(g, m, 3);
      m.turn = 0;
      m.flip = false;
      m.target = 1 + draw(g, m, 3);
      m.mirror = m.target === 1 || !!draw(g, m, 2);
      break;
    case 2:
      m.tanks = draw(g, m, 2) ? [2, 3] : [3, 2];
      m.stream = Array.from({ length: 4 }, () => draw(g, m, 2));
      break;
    case 3:
      m.pattern = Array.from({ length: Math.min(5, 3 + round) }, () => draw(g, m, 2));
      break;
    case 4:
      m.focus = 5;
      m.goal = 1 + draw(g, m, 3) + 6 * draw(g, m, 2);
      break;
    case 5:
      m.pack = loads[draw(g, m, loads.length)];
      m.bins = [0, 0];
      break;
    case 6:
      m.notes = Array.from({ length: 5 }, () => draw(g, m, 2));
      m.played = 0;
      break;
    case 7:
      m.pose = draw(g, m, 2);
      m.reverse = false;
      break;
  }
  return m;
}

export function startArcade(g) {
  g.reelSeed = g.s.seed;
  g.s.arcade = g.s.crew.map((_, r) => deal(g, r, 0));
}
export function readyGame(g, r) {
  if (!g.live || !g.human(r) || (r === 0 && g.openingNight && !g.s.index && !g.s.beat && !g.s.answered))
    return null;
  return g.s.arcade?.[r];
}
export const risk = m => [0, 15, 30, 50, 70][m.step];
export const sharpness = m => Math.max(0, 100 - 12 * Math.abs(m.goal - m.focus));
export const ringIndex = m => !m.running ? -1 : Math.floor(m.t / 0.72);
export const beatAt = n => 1.4 + n * 1.1;
export const beatWindow = 0.36;
export const foamTime = i => 0.85 * (i + 1);
export const poseTime = m => 2.8 - Math.min(1.1, m.round * 0.16);

function miss(m, reason, seconds = 2) {
  m.wait = seconds;
  m.loss = reason;
}
function win(g, m) {
  const s = g.s, r = m.role;
  m.wait = 10;
  credit(g, r, 2);
  if (r === 3) {
    order(g, 2);
    m.prize = "2 new orders";
  } else if (r === 5) {
    const before = s.supply;
    const shipped = before === 180 ? 0 : restock(s, 8);
    m.prize = shipped ? shipped + " back orders shipped" : "+" + (s.supply - before) + " stock";
    if (s.supply === before && !shipped) {
      s.hype = Math.min(100, s.hype + 2);
      m.prize = "Depot full · +2 hype";
    }
  } else if (r === 7) {
    const gain = Math.min(10, 100 - s.audience);
    s.audience += gain;
    s.cheers = 3;
    m.prize = gain < 1 ? "Crowd at maximum!" : "+" + Math.round(gain) + " crowd";
  } else if (r === 1 || r === 6) {
    s.boosts[r] = Math.max(s.time + 8, s.boosts[r] + 3);
    m.prize = "+13% order rate";
  } else {
    const points = Math.min(100 - s.hype, r === 0 ? m.step : 3);
    s.hype = Math.min(100, s.hype + points);
    m.prize = points < 0.5 ? "Full hype!" : "+" + Math.round(points) + " hype";
  }
}
function strike(m, reason) {
  m.error = reason;
  m.lock = 0.45;
}

export function playArcade(g, action) {
  const s = g.s, m = readyGame(g, s.role);
  if (!m || m.wait || m.lock || s.swap > 0) return;
  const key = Number(action[4]);
  if ((key !== 0 && key !== 1) || action !== "arc" + m.role + key + ":" + m.ticket) return;
  m.lock = 0.11;
  m.error = "";
  switch (m.role) {
    case 0:
      if (key) {
        if (m.step) win(g, m);
        else strike(m, "Get a cheer first!");
      } else if (draw(g, m, 100) < risk(m)) miss(m, "Boo! Lost the pot", 4);
      else if (++m.step === 5) win(g, m);
      break;
    case 1:
      if (key) {
        m.flip = !m.flip;
        m.turn = (4 - m.turn) % 4;
      } else m.turn = (m.turn + 1) % 4;
      if (m.turn === m.target && m.flip === m.mirror) win(g, m);
      break;
    case 2:
      if (!m.tanks[key]) return strike(m, "That tub is empty");
      if (!m.running) m.running = true;
      m.tanks[key]--;
      if (++m.step === 9) win(g, m);
      break;
    case 3:
      if (!m.running) m.running = true;
      else if (ringIndex(m) < m.pattern.length) strike(m, "Listen first");
      else if (key !== m.pattern[m.step]) {
        m.t = -0.5;
        m.step = 0;
        strike(m, "Hear it again");
      } else if (++m.step === m.pattern.length) win(g, m);
      break;
    case 4:
      m.focus = Math.max(0, Math.min(10, m.focus + (key ? 1 : -1)));
      if (m.focus === m.goal) {
        if (++m.step === 2) win(g, m);
        else {
          m.lock = 0.45;
          m.goal = (m.goal < 5 ? 7 : 1) + draw(g, m, 3);
        }
      }
      break;
    case 5:
      m.bins[key] += m.pack[m.step++];
      if (m.step === m.pack.length) {
        if (m.bins[0] === m.bins[1]) win(g, m);
        else miss(m, "Uneven load · retry");
      }
      break;
    case 6:
      if (!m.running) m.running = true;
      else if (Math.abs(m.t - beatAt(m.played)) > beatWindow) strike(m, "Wait for the stripe");
      else {
        if (m.notes[m.played++] === key) m.step++;
        else strike(m, "Wrong drum");
        if (m.step === 3) win(g, m);
        else if (m.played === m.notes.length) miss(m, "Missed the groove");
      }
      break;
    case 7:
      if (key !== (m.pose ^ Number(m.reverse))) {
        m.step = 0;
        m.running = false;
        return strike(m, m.reverse ? "Do the opposite!" : "Copy the pose!");
      }
      if (++m.step === 5) win(g, m);
      else {
        m.running = true;
        m.t = 0;
        m.reverse = m.step === 1 || !!draw(g, m, 2);
        m.pose = draw(g, m, 2);
      }
      break;
  }
}

export function tickArcade(g, dt) {
  const s = g.s;
  if (!g.live || !s.arcade) return;
  for (const m of s.arcade) {
    const r = m.role;
    if (m.wait) {
      m.wait = Math.max(0, m.wait - dt);
      if (!m.wait) {
        const next = deal(g, r, m.round + 1);
        if (m.loss && r === 5) next.pack = m.pack;
        s.arcade[r] = next;
      }
      continue;
    }
    if (!g.human(r) || s.swap > 0 || s.crew[r].until > s.time) continue;
    m.lock = Math.max(0, m.lock - dt);
    if (!m.lock) m.error = "";
    if (!m.running || (r === 3 && ringIndex(m) >= m.pattern.length)) continue;
    const before = m.t;
    m.t += dt;
    if (r === 2) {
      m.stream.forEach((side, i) => {
        if (before < foamTime(i) && m.t >= foamTime(i)) m.tanks[side]++;
      });
      if (Math.max(...m.tanks) > 5 || m.t >= 7) miss(m, "Foam everywhere!");
    }
    if (r === 7 && m.t >= poseTime(m)) miss(m, "Lost the crowd!");
    if (r === 6 && m.t > beatAt(m.played) + beatWindow) {
      if (++m.played === m.notes.length) miss(m, "Missed the groove");
    }
  }
}

import { readyGame, risk, ringIndex, sharpness, beatAt, beatWindow, foamTime, poseTime } from "./arcade.js";

// Två riktiga knappar sitter kvar när bilden i minitv:n byts.
const games = [
  ["Hype or Bust", "Risk the pot for more hype. Bank it before they boo!", "Push", "Bank"],
  ["Prop Shop", "Fit the part on the left into the yellow outline.", "Turn ↻", "Flip ↔"],
  ["Suds Alert", "Drain both tubs before time runs out. Watch for refills!", "Left", "Right"],
  ["Party Line", "Start a call, then repeat the flashing lines in order.", "Line A", "Line B"],
  ["Focus Pull", "Find 100% sharpness twice. Change direction if it drops.", "Near", "Far"],
  ["Load & Roll", "Split the crates evenly. Load the lit crate first.", "Left", "Right"],
  ["Groove Box", "Hit 3 beats as they cross the gold stripe.", "Kick", "Clap"],
  ["Copy Cat", "Copy or do the opposite. Hit 5 before the bar runs out.", "Arms up", "Arms out"],
];
const gold = "#ffc758", mint = "#83edcd", red = "#ff8860", cream = "#fff3c9", ink = "#163336";
const label = (x, y, text, size = 20, fill = cream) =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="${fill}" font-size="${size}">${text}</text>`;
const box = (x, y, w, h, fill, r = 4) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const disc = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const each = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const group = (transform, body) => `<g transform="${transform}">${body}</g>`;
const progress = (n, total, y = 110) => each(total, i =>
  box(150 - total * 14 + i * 28, y, 23, 8, i < n ? mint : "#496263"));

function applause(m) {
  return label(150, 25, "BOO RISK  " + risk(m) + "%", 21, m.step > 2 ? red : gold) +
    each(5, i => {
      const on = i < m.step;
      const x = 50 + 50 * i;
      return disc(x, 61, 22, on ? gold : "#53706c") +
        disc(x - 7, 57, 3, ink) + disc(x + 7, 57, 3, ink) +
        `<path d="M${x - 11} 66 q11 ${on ? 16 : 0} 22 0" fill="none" stroke="${ink}" stroke-width="4"/>`;
    }) + label(150, 110, m.step ? "POT  +" + m.step + " HYPE" : "FIRST PUSH IS FREE", 21, mint);
}
function stencil(m) {
  const part = [[0, 3, 6, 7], [0, 1, 4, 7, 8, 6], [0, 1, 2, 3, 4, 6, 7]][m.shape];
  const tiles = outline => each(part.length, i => {
    const n = part[i], x = n % 3 * 28 - 41, y = Math.floor(n / 3) * 28 - 41;
    return box(x, y, 26, 26, outline ? gold : mint) +
      (outline ? box(x + 3, y + 3, 20, 20, ink) : disc(x + 13, y + 13, 4, "#34988b"));
  });
  const piece = (x, turn, flip, outline) =>
    group(`translate(${x} 63) rotate(${turn * 90}) scale(${flip ? -1 : 1} 1)`, tiles(outline));
  return piece(73, m.turn, m.flip, false) + label(150, 73, "➜", 32) + piece(227, m.target, m.mirror, true);
}
function tubs(m) {
  const next = m.stream.findIndex((_, i) => foamTime(i) > m.t);
  return each(2, n => {
    const x = 26 + 184 * n;
    return box(x, 12, 64, 100, "#527d79", 12) + box(x + 4, 16, 56, 90, ink, 10) +
      each(m.tanks[n], i => each(3, j => {
        const cy = 98 - i * 17 - (j % 2) * 4, cx = x + 15 + j * 17;
        return disc(cx, cy, 10, j === 1 ? mint : "#66bfc6") + disc(cx - 3, cy - 3, 3, cream);
      })) + (next >= 0 && m.stream[next] === n ? label(x + 32, 29, "▼", 20, gold) : "");
  }) + label(150, 47, m.running ? Math.max(0, 7 - m.t).toFixed(1) + "s" : "7 SEC", 23, gold) +
    label(150, 85, m.step + " / 9", 26);
}
function phone(m) {
  const i = ringIndex(m);
  const flash = i >= 0 && i < m.pattern.length && m.t % 0.72 < 0.48 ? m.pattern[i] : -1;
  return label(150, 24, !m.running ? "PRESS EITHER LINE" : i < m.pattern.length ? "LISTEN…" : "YOUR TURN", 20, gold) +
    each(2, n => {
      const x = 92 + n * 116, on = n === flash;
      return disc(x, 65, 33, "#971") + disc(x, 65, 30, on ? gold : "#365451") +
        label(x, 75, n ? "B" : "A", 30, on ? ink : cream);
    }) + progress(m.step, m.pattern.length);
}
function lens(m) {
  if (m.step && m.lock > 0.11) return label(150, 73, "✓ SHARP · NEXT SHOT", 24, mint);
  const blur = Math.abs(m.goal - m.focus) * 0.85;
  return `<g style="filter:blur(${blur}px)">` +
    each(6, i => disc(65, 61, 45 - i * 7, i % 2 ? ink : cream)) +
    label(65, 72, "34", 31, gold) + "</g>" +
    label(196, 50, sharpness(m) + "%", 37, mint) +
    each(11, i => box(126 + 13 * i, 66, 9, 18, i === m.focus ? gold : "#476768", 1)) +
    label(196, 109, "SHOT " + (m.step + 1) + " / 2", 19);
}
function freight(m) {
  const tilt = Math.max(-11, Math.min(11, (m.bins[1] - m.bins[0]) * 2));
  return each(m.pack.length, i => {
    const x = 28 + i * 50;
    return box(x, 10, 43, 36, i < m.step ? "#354f50" : i === m.step ? gold : "#916346") +
      label(x + 21, 36, m.pack[i], 23, i === m.step ? ink : cream);
  }) + '<path d="M126 117 L150 86 L174 117Z" fill="#dc7042"/>' +
    group("rotate(" + tilt + " 150 87)", box(54, 83, 192, 8, mint)) +
    disc(150, 87, 7, gold) + label(31, 94, m.bins[0], 26) + label(269, 94, m.bins[1], 26);
}
function rhythm(m) {
  const stripe = 85, speed = 87, w = speed * beatWindow;
  return label(150, 24, m.running ? "HIT THE GOLD STRIPE" : "PRESS EITHER TO START", 19, cream) +
    box(0, 59, 300, 6, "#57766e") + box(stripe - w, 31, w * 2, 64, gold, 6) +
    each(5, i => {
      if (i < m.played) return "";
      const x = (stripe + speed * (beatAt(i) - m.t)).toFixed(1);
      return disc(x, 62, 28, ink) + disc(x, 62, 25, m.notes[i] ? red : mint) +
        label(x, 68, m.notes[i] ? "CLAP" : "KICK", 17, ink);
    }) + progress(m.step, 3);
}
function poses(m) {
  return disc(73, 34, 18, gold) + disc(67, 33, 2.5, ink) + disc(79, 33, 2.5, ink) +
    box(54, 55, 38, 48, red, 10) +
    `<path d="M24 ${m.pose ? 64 : 24} L54 64 H92 L122 ${m.pose ? 64 : 24}" stroke="${cream}" stroke-width="11" stroke-linecap="round" fill="none"/>` +
    label(205, 56, m.reverse ? "OPPOSITE" : "COPY", 28, m.reverse ? red : mint) +
    label(205, 86, m.pose ? "Arms out" : "Arms up", 23) + progress(m.step, 5) +
    box(133, 16, Math.round(145 * (1 - m.t / poseTime(m))), 6, gold);
}
const draw = [applause, stencil, tubs, phone, lens, freight, rhythm, poses];

let lastCue = "";
export function arcadeHUD(g, pad, html, button, sound) {
  const r = g.s.role, m = readyGame(g, r);
  if (!m) {
    lastCue = "";
    html("arcade", "");
    return;
  }
  const [name, hint, left, right] = games[r];
  const keys = pad ? ["RT+←", "RT+→"] : ["G", "H"];
  const controls = [left, right].map((v, i) => button("arc" + r + i + ":" + m.ticket, v, keys[i])).join("");
  html("arcade", '<div class="gameCopy"><small>★ BONUS GAME</small><b>' + name +
    '</b><p>' + hint + '</p></div><div id="tube"></div><div class="gameKeys">' +
    (m.wait ? '<strong id="nextReel"></strong>' : controls) + '</div>');
  const ring = r === 3 ? ringIndex(m) : -1;
  const beat = r === 6 && m.running ? Math.floor((m.t - beatAt(0)) / 1.1) : -1;
  const cue = [r, m.round, m.step, m.error, m.wait > 0, ring, beat].join("/");
  if (cue !== lastCue) {
    if (m.prize) [440, 554, 660].forEach((n, i) => sound(n, 0.2, "triangle", 0.06, i * 0.09));
    else if (m.loss || m.error) sound(130, 0.16, "triangle");
    else if (ring >= 0 && ring < m.pattern.length) sound(m.pattern[ring] ? 740 : 440, 0.38, "triangle");
    else if (beat >= 0) sound(m.notes[beat] ? 620 : 130, 0.16, "triangle");
    else if (m.step) sound(390 + 55 * m.step, 0.11);
    lastCue = cue;
  }
  const outcome = m.wait ? label(150, 50, m.prize ? "★ NICE WORK ★" : "CUT!", 26, m.prize ? mint : red) +
    label(150, 87, m.prize || m.loss, 22) : "";
  if (m.wait) html("nextReel", (m.prize ? "NEXT ROUND" : "TRY AGAIN") + "<br>" + Math.ceil(m.wait) + "s");
  const error = m.error ? box(0, 91, 300, 33, "#842e22") + label(150, 115, m.error) : "";
  html("tube", '<svg viewBox="0 0 300 124" aria-label="' + name + '">' +
    (outcome || draw[r](m) + error) + "</svg>");
}

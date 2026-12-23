import { roles } from "./career.js";
import { cleanName } from "./room.js";
import { roleTip } from "./crew-card.js";
import { teams } from "./versus.js";
import { colors } from "./lobby.js";
import { pause } from "./shifts.js";

const icon = [
  // Mikrofon, låda, mopp, telefon, kamera, kärra, reglage och megafon.
  '<rect x="23" y="6" width="18" height="30" rx="9"/><path d="M14 28a18 18 0 0 0 36 0M32 46v12M20 58h24"/>',
  '<path d="M8 20 32 8l24 12v26L32 58 8 46zM8 20l24 12 24-12M32 32v26"/>',
  '<path d="M44 5 30 36M20 34l22 9-5 16H11z"/><path d="M20 46l-3 12M30 49l-2 10"/>',
  '<path d="M10 23c0-19 44-19 44 0v7H42v-9H22v9H10zM17 34h30l7 22H10z"/><circle cx="32" cy="45" r="6"/>',
  '<rect x="6" y="24" width="36" height="26" rx="4"/><path d="m42 33 16-9v26l-16-9"/><circle cx="16" cy="14" r="8"/><circle cx="34" cy="14" r="8"/>',
  '<path d="M6 8h10l6 36h34"/><rect x="25" y="12" width="26" height="24"/><circle cx="26" cy="54" r="5"/><circle cx="48" cy="54" r="5"/>',
  '<path d="M14 6v52M32 6v52M50 6v52"/><rect x="7" y="34" width="14" height="10"/><rect x="25" y="14" width="14" height="10"/><rect x="43" y="40" width="14" height="10"/>',
  '<path d="M8 26v14h10l30 14V12L18 26zM20 41l4 16h9l-4-12M55 24c4 5 4 13 0 18"/>',
];
export const roleIcon = (i) =>
  '<svg viewBox="0 0 64 64" aria-hidden="true">' + icon[i] + "</svg>";

const count = (n, word) => n + " " + word + (n === 1 ? "" : "S");
// Kort och lagtavla ritas en gång per skift. Klocka och bockar har egna fält,
// så att animationerna inte börjar om varje sekund.
export function shiftScreen(net, pad, garage) {
  const b = net.board, me = net.me, swap = b.swap, first = swap.n === 1;
  const crew = b.players.filter((p) => p.team === me.team);
  const giver = (i) => crew.find((p) => p.before.includes(i));
  const kept = me.jobs.length === 8;
  const cards = me.jobs.map((i, n) => {
    const from = giver(i);
    const source = first ? (i === me.role ? "YOU START HERE" : "ALSO YOURS")
      : !from ? "FROM THE BOTS" : from === me ? "STILL YOURS" : "FROM " + cleanName(from.name);
    return `<article style="--n:${n};--ink:${from && from !== me ? colors[from.id] : "#a63617"}">
      <i>${roleIcon(i)}</i><div><h2>${roles[i]}</h2><p>${roleTip(i, pad, garage)}</p></div>${
        !first && i === me.role && me.jobs.length > 1 ? "<em>START HERE</em>" : ""}<b>${source}</b></article>`;
  }).join("");
  return `<div class="shiftRays"></div><div class="shiftStripes"><i></i><i></i><i></i></div>
    <header><span>${swap.of ? "SHIFT " + swap.n + " OF " + swap.of : "SHIFT " + swap.n}${
      b.mode === "VERSUS" ? "　·　TEAM " + teams[me.team] : ""}</span>
      <h1>${first ? "YOUR JOBS!" : "SWITCH!"}</h1>
      <p>${kept ? "You run every job. Switch between them any time."
        : (first ? "You run " : "You now run ") + count(me.jobs.length, "JOB").toLowerCase() +
          (me.jobs.length > 1 ? ". Switch between them any time, bots help with the rest." : ". It’s all yours this shift.")}</p></header>
    <div class="shiftCards n${me.jobs.length}">${cards}</div>
    <div class="shiftCrew">${crew.map((p) => `<div class="${p === me ? "me" : ""}" style="--ink:${colors[p.id]}">
      <strong>${cleanName(p.name)}${p === me ? " · YOU" : ""}</strong>
      <span>${p.jobs.map((i) => roles[i]).join(" · ")}</span>
      <em aria-label="${p.turns.filter(Boolean).length} of 8 jobs played">${
        p.turns.map((t, i) => `<i class="${p.jobs.includes(i) ? "now" : t ? "done" : ""}"></i>`).join("")}</em>
    </div>`).join("")}</div>`;
}
export function shiftClock(net, button, pad) {
  const { swap, players } = net.board, left = Math.max(1, Math.ceil(swap.left));
  const set = players.filter((p) => p.ready).length;
  return `<div class="shiftTime${left <= 3 ? " soon" : ""}" style="--part:${(left / pause * 100).toFixed(1)}%"><b>${left}</b></div>
    <p>${set === players.length ? "HERE WE GO!" : "SHOW PAUSED<small>" + set + " / " + players.length + " ready</small>"}</p>
    ${net.me.ready ? '<button disabled>READY ✓</button>' : button("mp-ready", "I’M READY", pad ? "A" : "ENTER")}`;
}

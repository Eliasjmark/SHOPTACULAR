import { roles, levels, staff, money } from "./career.js";
import { cleanName } from "./room.js";
import { roleTip } from "./crew-card.js";
import { quickGoals } from "./goals.js";
const colors = ["#ac371e", "#226f70", "#774275", "#345783", "#8b5512", "#44682a"];
const btn = (a, t, cls = "", disabled = false) =>
  '<button class="' +
  cls +
  '" ' +
  (disabled ? "disabled" : 'data-act="mp-' + a + '"') +
  ">" +
  t +
  "</button>";
export const displayCode = (c) => c.slice(0, 3) + "·" + c.slice(3);
export function door(name, code, status, busy) {
  return `<div class="topline"><div><h1>PLAY WITH FRIENDS</h1><h3>CHANNEL 34　 /　 ONLINE　 /　 1–6 PLAYERS</h3></div><div>${btn("direct", "DIRECT PAIRING", "", busy)}　${btn("back", "BACK")}</div></div>
 <div class="casting"><div class="castingArt"><div class="ticket">★　CHANNEL 34　★</div><div class="av3"></div><div class="av0"></div><div class="av1"></div><strong>YOUR CREW. YOUR SHOW.</strong></div>
 <div class="entry"><h2>YOUR ON-AIR NAME</h2><input id="alias" maxlength="12" value="${cleanName(name)}" autocomplete="off" placeholder="Enter nickname" aria-label="On-air name">
 ${btn("host", "CREATE ROOM ▶", "gold", busy)}
 <p>Choose Quick Show, Career or Telethon. Keep this tab open while your friends play.</p>
 <hr><h2>GOT AN INVITE?</h2>
 <div class="join"><input id="pin" maxlength="8" value="${code}" placeholder="ABC·123" aria-label="Room code" autocomplete="off">${btn("join", "JOIN ROOM", "gold", busy)}</div>
 <p>Share your code only with friends. WebRTC connects players through PeerJS. No microphone or camera needed.</p>
 </div></div><div class="message" role="status">${status || "Choose a nickname, then create a room or enter a six-character code."}</div>`;
}
export function board(net, confirm, pad = false) {
  const b = net.board,
    me = net.me,
    live = b.phase === "show",
    marathon = b.mode === "TELETHON",
    all = b.players.every((p) => p.ready);
  const slots = Array.from({ length: 6 }, (_, id) => {
    const p = b.players.find((q) => q.id === id);
    return p
      ? `<article style="--ink:${colors[id]}"><div class="portrait av${id}"><b>P${id + 1}${id === net.id ? "　YOU" : ""}</b></div><strong>${cleanName(p.name)}</strong><small>${roles[p.role]}　·　${live ? "ON AIR" : p.ready ? "READY" : "CHOOSING"}</small></article>`
      : btn(
          "copy",
          "<b>+</b>" + (net.direct && !net.host ? "OPEN SLOT" : "INVITE A FRIEND"),
          "empty",
          net.direct && !net.host,
        );
  }).join("");
  const jobs = roles
    .map((r, i) => {
      const p = b.players.find((q) => q.role === i),
        locked = b.locks.includes(i);
      const tag = p
        ? p.id === net.id
          ? "YOU"
          : cleanName(p.name)
        : b.staff[i]
          ? staff[i][0] + " · BOT"
          : "OPEN";
      const swap = p && p.ask === me.role ? "ACCEPT SWAP" : me.ask === i ? "REQUESTED" : tag;
      return (
        '<div class="job" style="--ink:' +
        (p ? colors[p.id] : "#654125") +
        '">' +
        btn(
          "role" + i,
          r + "<small>" + swap + "</small>",
          p === me ? "mine" : locked ? "locked" : "",
          locked,
        ) +
        (!live && net.host && !p && b.staff[i]
          ? btn(
              "lock" + i,
              locked ? "UNLOCK" : "LOCK",
              "lock",
              !locked && (b.locks.length >= 2 || (i === 0 && b.rotating)),
            )
          : "") +
        "</div>"
      );
    })
    .join("");
  const episode = b.mode === "CAREER" ? levels[b.level] : null;
  const goal = marathon
    ? "Keep hype above zero"
    : "Sell " + money(episode?.goals[0] ?? quickGoals[0]) +
      (episode?.boss ? " + finish with 50% of viewers" : " by the end of the show");
  const show =
    b.mode === "CAREER"
      ? cleanName(b.players[0].name) + "’s save　/　" + levels[b.level].name
      : marathon ? "Telethon　/　Keep hype above zero" : "Quick show　/　No save";
  const endShow = confirm === "confirmEnd" && net.host && live && marathon;
  const mode = live && marathon && net.host
    ? btn("confirmEnd", "SIGN OFF", "", !net.game.s.telethon.air)
    : btn("mode", b.mode + (!live && net.host ? "　›" : ""), "", live || !net.host);
  const primary = live
    ? btn("resume", "BACK TO SHOW ▶", "gold")
    : net.host
      ? btn("begin", all ? "START SHOW ▶" : "WAITING…", "gold", !all)
      : btn("ready", me.ready ? "READY ✓" : "I’M READY ▶", "gold");
  const pending = b.players.find((q) => q.ask === me.role);
  const note = net.retry
    ? "Reconnecting…"
    : net.signalLost
      ? "Room service offline. Existing connections stay open."
      : pending
        ? cleanName(pending.name) + " wants to swap. Select " + roles[pending.role] + " to accept."
        : me.ask >= 0
          ? "Swap requested. Select your current job to cancel."
          : live
            ? "Show in progress. Choose a free role or ask a friend to swap."
            : "Pick a role. To trade with a friend, select each other’s jobs." +
              (net.host ? " Lock up to two jobs for bots." : "");
  return `<div class="topline"><div><h1>${live ? "CREW BOARD" : "PLAY WITH FRIENDS"}</h1><h3>${b.players.length} / 6 ONLINE　 ·　 ROOM HOST　 ${cleanName(b.players[0].name)}　 /　 ${live ? "LIVE　·　CLOCK RUNNING" : show}</h3></div>
 <div class="invite">${net.direct ? (net.host ? btn("copy", "PAIR FRIEND") : "") : btn("copy", "COPY INVITE")}<div><h2>${net.direct ? "CONNECTION" : "ROOM CODE"}</h2><strong>${net.direct ? "DIRECT" : displayCode(net.code)}</strong></div></div></div>
 <div class="slots">${slots}</div>
 <div class="roleline"><h2>CHOOSE YOUR ROLE</h2><p id="roomNote">${note}</p></div>
 <div class="jobs">${jobs}</div>
 <div class="crewBrief" role="status"><b>YOU · ${roles[me.role]}</b>
   <span>${roleTip(me.role, pad, episode?.studio === 0)}</span>
   <strong>TEAM GOAL　${goal}</strong>
 </div>
 <div class="roomBar">${
   confirm
     ? "<b>" +
       (endShow ? "End the broadcast for the whole team?" : net.host ? "End the room for everyone?" : "Leave this room?") +
       "</b>" +
       btn("stay", "CANCEL") +
       (endShow ? btn("signOff", "SIGN OFF", "danger") : btn("leave", net.host ? "CLOSE ROOM" : "LEAVE ROOM", "danger"))
     : btn("confirm", net.host ? "CLOSE ROOM" : "LEAVE") +
       mode +
       btn(
         "rotate",
         "ROTATING HOST　" + (b.rotating ? "ON" : "OFF"),
         "",
         live || !net.host || b.locks.includes(0),
       ) +
       '<div class="scale">AUTO DIFFICULTY<small>' +
       b.players.length +
       (b.players.length === 1 ? " player" : " players") +
       "　·　" +
       (marathon ? "Endless" : (live ? net.game.s.ids.length : b.players.length >= 4 ? 4 : 3) + " products") +
       "</small></div>" +
       primary
 }</div>`;
}
export function awards(b) {
  const best = (key) => b.players.reduce((a, p) => (a[key] >= p[key] ? a : p));
  const host = best("sold"),
    clean = best("clean");
  return (
    '<div class="awards">★ BEST HOST　' +
    (host.sold ? cleanName(host.name) + " · " + money(host.sold) : "—") +
    "<br>★ CLEANEST CREW　" +
    (clean.clean ? cleanName(clean.name) + " · " + clean.clean : "—") +
    "</div>"
  );
}

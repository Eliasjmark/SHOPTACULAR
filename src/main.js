import { studios, gates, meters } from "./network.js";
import { showGoal, viewerPercent } from "./goals.js";
import { Rehearsal } from "./rehearsal.js";
import { cueCard } from "./cue-card.js";
import { roleTip } from "./crew-card.js";
import { readyGame } from "./arcade.js";
import { arcadeHUD } from "./arcade-view.js";
import { cardView, followUp } from "./crew-jobs.js";
import { dailyPlan, dailyBoard, DailyShow, DailyScores } from "./daily.js";
import { Telethon, TelethonBest } from "./telethon.js";
import { telethonIntro, telethonMeter, telethonPause, telethonResult } from "./telethon-board.js";
import { Versus, teams } from "./versus.js";
import { versusMeter, versusPause, versusResult } from "./versus-board.js";
import { updates, honours } from "./bulletin.js";
import { mixer, subtitle } from "./voices.js";
import { hostLine, pitchPanel } from "./pitch-view.js";
import { themes } from "./mishaps.js";
import { jobs } from "./dispatch.js";
import { soundtrack } from "./music.js";
import { mobile } from "./motion.js";
const music = soundtrack();
const voice = mixer(music.duck);
let pointer = null,
  pointerId = 0,
  rightStick = [0, 0],
  trigger = false,
  zoomStick = 0;
import { makePair, finishPair } from "./pair.js";
import { roomProtocol, compatible } from "./invite.js";
import { Online, cleanCode } from "./online.js";
import { cleanName } from "./room.js";
import { door, board, displayCode, awards } from "./lobby.js";
import { studio } from "./studio.js";
import { Show, products, roles, names, cuts, sounds, crowd, callers, replies } from "./game.js";
import { Career, levels, money, changeInCash, progress, bonusMet } from "./career.js";
import { office } from "./office.js";
import { shiftScreen, shiftClock } from "./shift-view.js";
import { mayTake, pause, secondsLeft } from "./shifts.js";
import { Wardrobe, crewLooks } from "./wardrobe.js";
import { fittingView, browse, navigate } from "./wardrobe-view.js";
const career = new Career();
const wardrobe = new Wardrobe(career.total);
let wardrobeIndex = 0;
const dailyScores = new DailyScores();
const telethonBest = new TelethonBest();
let plan;
let newPlayer = !career.data.nights;
try {
  if (localStorage.getItem("channel34.rehearsed") === "yes") newPlayer = false;
} catch {}
let feedback = "",
  audioMark = 0,
  teaser = null;
import { dist } from "./path.js";
const $ = (id) => document.getElementById(id);
const html = (id, str) => {
  if ($(id)._last !== str) {
    $(id)._last = str;
    $(id).innerHTML = str;
  }
};
const dollars = (n) => "$" + Math.round(n).toLocaleString("en-US");
const time = (n) =>
  [Math.floor(Math.ceil(n) / 60), Math.ceil(n) % 60].map((i) => ("0" + i).slice(-2)).join(":");
const opts = { quality: 1, retro: true, field: true, sound: true, voices: true, full: false, cinema: true };
const speeds = [100, 75, 50];
const speedKey = "channel34.soloSpeed.v1";
let speed = 100;
try {
  opts.cinema = localStorage.getItem("channel34.look") !== "classic";
  opts.voices = localStorage.getItem("channel34.voices") !== "off";
  const saved = Number(localStorage.getItem(speedKey));
  if (speeds.includes(saved)) speed = saved;
} catch {}
// Hela solostudion delar en klocka. Nätspel och rekordlägen går alltid i originaltempo.
function canAdjustSpeed() {
  return !net && !game.s.auto && !game.s.telethon && !game.s.versus &&
    !(game instanceof Rehearsal || game instanceof DailyShow);
}
const speedOption = () => ["SHOW SPEED　·　" + speed + "%", "speed"];
let game,
  stage,
  screen = "title",
  back = "title",
  items = [],
  selection = 0,
  audio,
  pad = false,
  previous = [],
  keys = {},
  to = null,
  axis = [0, 0],
  dash = false,
  lastNote = "",
  lastMoney = 0,
  stamp = 0,
  dirty = true;
let net = null,
  alias = "",
  pin = cleanCode(new URLSearchParams(location.hash.slice(1)).get("room")),
  status = "",
  roomConfirmation = "",
  phase = "",
  lastRole = -1,
  lastShift = 0,
  lastTick = 0,
  identity = "";
try {
  alias = cleanName(localStorage.getItem("channel34.nickname"));
} catch {}
const screens = ["door", "lobby"];
const portraits = new Map();
function renderRoom() {
  const lobby = screen === "lobby";
  html("panel", lobby ? board(net, roomConfirmation, pad) : door(alias, pin, status, !!net));
  if (!lobby) return;
  // Rita varje provrumsfigur en gång, även om någon klickar READY eller byter roll.
  for (const canvas of $("panel").querySelectorAll(".portrait canvas")) {
    const id = Number(canvas.dataset.player);
    const look = net.board.players.find((p) => p.id === id)?.look;
    if (!look) continue;
    const cached = portraits.get(id);
    if (cached?.key === look.join(",")) {
      if (canvas !== cached.canvas) canvas.getContext("2d").drawImage(cached.canvas, 0, 0);
    } else {
      stage.fitting(canvas, look, -0.07, 0, true, opts);
      portraits.set(id, { key: look.join(","), canvas });
    }
  }
}
function change() {
  if (!net?.open || !net.me) return;
  if (net.direct && !net.host && dialog.open) dialog.close();
  const b = net.board;
  if (net.game) game = net.game;
  if (net.me.role !== lastRole) {
    to = null;
    keys = {};
    lastRole = net.me.role;
  }
  if (phase !== b.phase) {
    phase = b.phase;
    roomConfirmation = "";
    if (phase === "lobby") menu("lobby");
    if (phase === "show") {
      lastMoney = 0;
      lastNote = "";
      audioMark = 0;
      elapsed = 0;
      menu("play");
      jingle();
    }
    if (phase === "results") {
      jingle();
      menu("results");
    }
  }
  if (b.swap && b.swap.n !== lastShift) {
    lastShift = b.swap.n;
    lastTick = 0;
    roomConfirmation = "";
    if (screen !== "play") menu("play");
    opts.full = false;
    jingle();
  }
  if (!b.swap && lastTick) {
    lastTick = 0;
    sound(588, 0.4, "triangle", 0.12);
  }
  if (b.phase !== "show") lastShift = 0;
  shiftHUD();
  if (screen === "lobby") {
    const stamp = JSON.stringify([
      b.players.map((p) => [p.id, p.team, p.role, p.name, p.ready, p.ask, p.look]),
      b.locks,
      b.mode,
      b.level,
      b.rotating,
      b.shifts,
      b.players.map((p) => p.jobs),
      !!b.swap,
      net.retry,
      net.signalLost,
      roomConfirmation,
      pad,
      !!net.game?.s.telethon?.air,
    ]);
    if (stamp !== identity) {
      identity = stamp;
      renderRoom();
    }
  }
}
// Skiftet täcker studion hos alla tills värdens nedräkning är slut.
function shiftHUD() {
  const swap = net?.board?.swap, open = !!swap && screen === "play";
  $("shift").hidden = !open;
  if (!open) {
    html("shiftBody", "");
    return;
  }
  html("shiftBody", shiftScreen(net, pad, game.s.studio === 0));
  html("shiftClock", shiftClock(net, button, pad));
  const left = Math.ceil(swap.left);
  if (left <= 3 && left > 0 && left !== lastTick) {
    lastTick = left;
    sound(392, 0.13, "triangle", 0.1);
  }
}
function disconnect(msg = "") {
  portraits.clear();
  if (dialog.open) dialog.close();
  if (net && !net.host && !net.direct) pin = net.code;
  net?.close();
  net = null;
  phase = "";
  identity = "";
  lastRole = -1;
  lastShift = lastTick = 0;
  roomConfirmation = "";
  status = msg;
  menu(msg ? "door" : "title");
}
// Om den vanliga rumstjänsten ligger nere kan vännerna utbyta två engångstexter.
const dialog = $("pair");
function cancelPair() {
  if (net?.direct && !net.host && !net.open) disconnect("Direct pairing cancelled.");
  else {
    net?.pending?.close();
    if (net) net.pending = null;
  }
  dialog.close();
}
dialog.oncancel = (e) => {
  e.preventDefault();
  cancelPair();
};
async function pairing(a) {
  const note = (t) => ($("pairInfo").textContent = t);
  if (a === "cancel") {
    cancelPair();
    return;
  }
  if (a === "direct") {
    alias = cleanName($("alias").value);
    if (!alias) {
      status = "Enter an on-air name first.";
      renderRoom();
      $("alias").focus();
      return;
    }
    dialog.innerHTML =
      `<h2>DIRECT PAIRING</h2><p>Use this if room codes are unavailable. Exchange private connection details with one friend at a time. Only share these with someone you trust.</p><button class="ok" data-act="mp-make">HOST A ROOM</button><p>Joining instead? Paste the host’s invite below.</p><textarea id="offerText" aria-label="Private invite" placeholder="${roomProtocol}-…" maxlength="26000"></textarea><button data-act="mp-answer">MAKE REPLY</button><button data-act="mp-cancel">CANCEL</button><p id="pairInfo"></p>`;
    dialog.showModal();
    return;
  }
  if (a === "make") {
    net = new Online(career, alias, "", change, disconnect, true, wardrobe.look);
    change();
    dialog.close();
    return;
  }
  if (a === "export") {
    const el = $("pairOut");
    el.select();
    try {
      await navigator.clipboard.writeText(el.value);
      note("Copied. Share privately with your friend.");
    } catch {
      note("Press Ctrl+C or Cmd+C to copy.");
    }
    return;
  }
  if (a === "answer" || a === "apply") {
    const value = $(a === "answer" ? "offerText" : "replyText").value;
    if (!compatible(value)) {
      note("Use the same game build. Paste the full text starting with " + roomProtocol + "-");
      return;
    }
  }
  if (a === "apply") {
    try {
      await finishPair(net, $("replyText").value);
      dialog.close();
      if ($("roomNote"))
        $("roomNote").textContent = "Connecting… If your friend does not appear, use a fresh invite.";
    } catch {
      note("Check the reply. Each invite needs its own reply.");
    }
    return;
  }
  const guest = a === "answer";
  const offer = guest ? $("offerText").value : "";
  if (guest) net = new Online(career, alias, "DIRECT", change, disconnect, true, wardrobe.look);
  const current = net;
  dialog.innerHTML =
    '<h2>DIRECT PAIRING</h2><p id="pairInfo">Preparing your connection…</p><button data-act="mp-cancel">CANCEL</button>';
  if (!dialog.open) dialog.showModal();
  try {
    const out = await makePair(current, offer);
    if (net !== current || !dialog.open) return;
    dialog.innerHTML =
      "<h2>DIRECT PAIRING</h2><p>" +
      (guest
        ? "Send your reply to the host. Keep this window open until the host connects."
        : "Send this one-time invite privately. Your friend enters their name, opens DIRECT PAIRING and pastes it there.") +
      '</p><textarea id="pairOut" readonly aria-label="Connection text"></textarea><button class="ok" data-act="mp-export">COPY ' +
      (guest ? "REPLY" : "INVITE") +
      "</button>" +
      (guest
        ? ""
        : '<textarea id="replyText" aria-label="Private reply" maxlength="26000" placeholder="Paste their reply here"></textarea><button class="ok" data-act="mp-apply">CONNECT</button>') +
      '<button data-act="mp-cancel">CANCEL</button><p id="pairInfo"></p>';
    $("pairOut").value = out;
  } catch (error) {
    console.warn(error.message);
    if (dialog.open) note("Cannot pair. Check the invitation and network, then cancel and try again.");
  }
}

async function multiplayer(a) {
  if (["direct", "make", "answer", "export", "apply", "cancel"].includes(a)) {
    await pairing(a);
    return;
  }

  if (a === "door") {
    status = "";
    menu("door");
    return;
  }
  if (a === "back") {
    disconnect();
    pin = "";
    history.replaceState(null, "", location.href.split("#")[0]);
    return;
  }
  if (a === "host" || a === "join") {
    if (net) return;
    alias = cleanName($("alias").value);
    pin = cleanCode($("pin").value);
    if (!alias) {
      status = "Enter an on-air name first.";
      renderRoom();
      $("alias").focus();
      return;
    }
    if (a === "join" && pin.length !== 6) {
      status = "Enter all six letters and numbers of your room code.";
      renderRoom();
      $("pin").focus();
      return;
    }
    try {
      localStorage.setItem("channel34.nickname", alias);
    } catch {}
    status = a === "host" ? "Opening a room…" : "Connecting to " + displayCode(pin) + "…";
    try {
      net = new Online(career, alias, a === "join" ? pin : "", change, disconnect, false, wardrobe.look);
      renderRoom();
    } catch {
      disconnect("WebRTC unavailable. Open the game in a current desktop browser.");
    }
    return;
  }
  if (!net?.open) return;
  if (a === "copy") {
    if (net.direct) {
      if (net.host) await pairing("offer");
      return;
    }

    const link = net.link;
    const codeOnly = link === net.code;
    const hint = "Open the same build and enter the code in Play with Friends.";
    try {
      await navigator.clipboard.writeText(link);
      if ($("roomNote")) $("roomNote").textContent = codeOnly
        ? "Code copied! " + hint
        : "Invite copied! Send the link to your friends.";
    } catch {
      window.prompt(codeOnly ? "Copy the room code. " + hint : "Copy this invite link", link);
    }
    return;
  }
  if (a === "resume") {
    menu("play");
    return;
  }
  if (a === "confirm" || a === "confirmEnd" || a === "stay") {
    roomConfirmation = a === "stay" ? "" : a;
    renderRoom();
    return;
  }
  if (a === "signOff" && (!net.host || roomConfirmation !== "confirmEnd")) return;
  if (a === "leave") {
    disconnect();
    return;
  }
  if (a === "board") {
    roomConfirmation = "";
    menu("lobby");
    return;
  }
  net.command(a);
}
window.addEventListener("pagehide", () => net?.close());
const test = new URLSearchParams(location.search).has("test");
function fit() {
  const k = Math.min(innerWidth / 1920, innerHeight / 1080);
  $("wrap").style.transform =
    "translate(" +
    (innerWidth - 1920 * k) / 2 +
    "px," +
    (innerHeight - 1080 * k) / 2 +
    "px) scale(" +
    k +
    ")";
}
fit();
window.onresize = fit;
function sound(f = 310, d = 0.12, type = "sine", v = 0.08, delay = 0) {
  if (!audio || !opts.sound || test) return;
  const o = audio.createOscillator(),
    gain = audio.createGain(),
    t = audio.currentTime + delay;
  o.type = type;
  o.frequency.value = f;
  o.frequency.exponentialRampToValueAtTime(f * 0.86, t + d);
  gain.gain.setValueAtTime(0.001, t);
  gain.gain.exponentialRampToValueAtTime(v, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(gain);
  gain.connect(audio.destination);
  o.start(t);
  o.stop(t + d);
}
function jingle() {
  [196, 247, 294, 392, 494].forEach((n, i) => sound(n, 0.26, "triangle", 0.11, i * 0.085));
}
function button(a, t, k = "", cls = "") {
  return (
    '<button class="' + cls + '" data-act="' + a + '">' + (k ? "<kbd>" + k + "</kbd>" : "") + t + "</button>"
  );
}
function menu(next, sel = 0) {
  $("wrap").dataset.net = net ? "yes" : "no";
  $("panel").classList.toggle("online", screens.includes(next));
  if (next !== "play") voice.reset();
  screen = next;
  pointer = null;
  music.scene(next === "lobby" && phase === "show" ? "play" : next);

  $("wrap").dataset.page = next;
  const isOffice = next === "guide" || next === "staff";
  $("panel").classList.toggle("office", isOffice);
  if (!isOffice) feedback = "";
  selection = next === "help" ? 3 : sel;
  dirty = true;
  keys = {};
  to = null;
  opts.full = false;
  $("ui").hidden = next !== "play";
  $("title").hidden = next !== "title";
  shiftHUD();
  let panel = "",
    title = "",
    info = "",
    description = "";
  const s = game.s,
    goals = game.goals;
  if (next === "wardrobe") {
    html("nav", "");
    html("hints", "");
    fitLook();
    return;
  }
  items = [];
  if (screens.includes(next)) {
    html("nav", "");
    html("hints", "");
    if (next === "lobby") net.input({ x: 0, z: 0 });
    renderRoom();
    return;
  }
  if (isOffice) {
    const view = office(next, career, feedback);
    html("nav", "");
    html("panel", view.body);
    items = view.actions;
    selection = sel < 0 ? items.findIndex((i) => i[1] === "careerStart") : Math.min(items.length - 1, sel);
    highlight();
    html(
      "hints",
      pad ? "D-PAD   Move　 A   Select　 B   Back" : "↑ ↓ ← →   Move　 ENTER   Select　 ESC   Back",
    );
    if (next === "guide") {
      teaser = new Show(true, 1, career.start());
      teaser.s.stock = 1;
      teaser.go();
    }
    return;
  }
  if (next === "title") {
    const lesson = ["FIRST SHOW", "rehearse", "Tutorial · Be the Host and sell on live TV"];
    items = [
      ...(newPlayer ? [lesson] : []),
      ["CAREER", "guide", "Channel 34　•　" + career.total + " / 72 stars　•　" + money(career.data.cash)],
      ["PLAY WITH FRIENDS", "mp-door", "Online　•　1–6 players"],
      ["QUICK SHOW", "start"],
      ["VERSUS", "versus"],
      ["DAILY SHOW", "daily"],
      ["TELETHON", "telethon"],
      ["THE OFFICE", "staff"],
      ...(!newPlayer ? [lesson] : []),
      ["HOW TO PLAY", "help"],
      ["SETTINGS", "settings"],
      ["WATCH THE CREW", "auto"],
    ];
  } else if (next === "versus") {
    title = "VERSUS";
    description = "TEAM GOLD　 /　 SOLO VS BOTS";
    panel = `<div class="dailyBrief">You’re the Host on <b>Team Gold</b>. Outsell Team Teal over three segments to win.</div>`;
    info = "<h2>TWO STUDIOS　 /　 ONE AUDIENCE</h2>" +
      "<p>Both teams sell the same three products at the same time. You have a full crew.</p>" +
      "<p>Read the crowd, vary your tone and demo at <b>NOW!</b> Keep the Host and product on TV. A better show draws viewers from the other channel.</p>" +
      "<h2>MORE VIEWERS, MORE ORDERS</h2>" +
      "<p>Ship the orders. The team with the highest sales wins, down to the last cent. An outage costs airtime while the other studio keeps selling.</p>";
    items = [["GO LIVE", "versusStart", "Three products · No career progress"], ["BACK", "title"]];
  } else if (next === "telethon") {
    telethonBest.refresh();
    title = "TELETHON";
    description = "ENDLESS SHOW　 /　 SOLO　 /　 CHANNEL 34";
    ({ panel, info } = telethonIntro(telethonBest));
    items = [["GO LIVE", "telethonStart", "Full crew · No career progress"], ["BACK", "title"]];
  } else if (next === "daily") {
    plan = dailyPlan();
    dailyScores.refresh();
    title = "DAILY SHOW";
    description = plan.day + " UTC　 /　 SOLO　 /　 CHANNEL 34";
    panel = `<div class="dailyBrief">You’re the Host. Sell <b>${money(plan.goals[0])}</b> across three segments to win.
      Everyone gets the same line-up and scheduled events. A fresh show airs at midnight UTC.</div>`;
    info = dailyBoard(plan, dailyScores);
    items = [["GO LIVE", "dailyStart", "Full crew · No career progress"], ["BACK", "title"]];
  } else if (next === "pause" && game instanceof Rehearsal) {
    title = "REHEARSAL PAUSED";
    description = "NO TIMER　 /　 NO CAREER COST";
    items = [
      ["RESUME", "play"],
      ["START OVER", "rehearse"],
      ["SETTINGS", "settings"],
      ["MAIN MENU", "title"],
    ];
  } else if (next === "pause" && s.versus) {
    title = "PAUSED";
    description = "VERSUS　 /　 " + game.product.name;
    info = versusPause(s);
    items = [["RESUME", "play"], ["HOW TO PLAY", "help"], ["SETTINGS", "settings"], ["END MATCH", "end"]];
  } else if (next === "pause" && s.telethon) {
    title = "PAUSED";
    description = "TELETHON　 /　 " + game.product.name;
    info = telethonPause(s, telethonBest);
    items = [
      ["RESUME", "play"],
      ["HOW TO PLAY", "help"],
      ["SETTINGS", "settings"],
      [s.telethon.air ? "SIGN OFF" : "END SHOW", "end"],
    ];
  } else if (next === "pause") {
    title = "PAUSED";
    description = game instanceof DailyShow ? "DAILY SHOW　 /　 " + game.plan.day + " UTC" : "CHANNEL 34  /  " + game.product.name;
    info =
      "<h2>WIN WITH ONE STAR" + (s.boss ? " + 50% OF VIEWERS" : "") + "</h2>" +
      goals.map((v, i) => "<p><b>" + "★".repeat(i + 1) + "</b> " + dollars(v) + "</p>").join("") +
      "Current sales • " +
      dollars(s.money) + (s.boss ? "　•　Viewers " + viewerPercent(s) + "%" : "");
    if (s.career)
      info +=
        "<hr><h2>BONUS　+$500</h2>" +
        game.level.bonus +
        "　•　" +
        (s.level === 2 ? (bonusMet(s) ? "On track" : "Missed") : progress(s) + " / " + game.level.goal);
    items = [
      ["RESUME", "play"],
      ...(canAdjustSpeed() ? [[...speedOption(), "Choose 75% or 50% for more reading time"]] : []),
      ["HOW TO PLAY", "help"],
      ["SETTINGS", "settings"],
      ["END SHOW", "end"],
    ];
  } else if (next === "end" && s.telethon?.air) {
    title = "SIGN OFF?";
    description = "YOUR LIVE TIME WILL COUNT";
    items = [["KEEP PLAYING", "play"], ["SIGN OFF", "signOff"]];
  } else if (next === "end") {
    title = "END THIS SHOW?";
    description = "CURRENT SALES WILL BE LOST";
    items = [
      ["KEEP PLAYING", "play"],
      ["END SHOW", "title"],
    ];
  } else if (next === "help") {
    title = "HOW TO PLAY";
    description = back === "pause" && s.versus ? "VERSUS　 /　 SELL MORE TO WIN"
      : back === "pause" && s.telethon ? "TELETHON　 /　 KEEP HYPE ABOVE ZERO" : "EARN A STAR TO UNLOCK THE NEXT SHOW";
    info =
      "<h2>THE CAMERA DECIDES</h2><p><b>HOST</b> • Read the crowd. ★ fits the product. Repeating ↻ loses hype. If it breaks, try Bluff or Get silly. Hit " +
      (pad ? "A" : "E") +
      " during a close-up for a big demo. Stay in shot.</p><p><b>PROPS</b> • Follow the gold marker. Collect a box, prep it and bring it to the counter.</p><p><b>CLEANUP</b> • Sweep foam, grab toast and catch the vacuum. Mess and crew on TV cost hype every second.</p><p><b>CREW</b> • Match truck labels as Loader. Carry stock to storage or orders get cancelled. Phones buys time. Sound fixes mics. Co-host cheers up fans.</p><p><b>CAMERA</b> • Walk with WASD, aim with arrows or right drag. Z/X zoom. V fills the screen. E follows the stage.</p>";
    items = [
      [pad ? "LEFT STICK" : "WASD / CLICK", "back", "Move  •  " + (pad ? "RT" : "Shift") + " to run"],
      [pad ? "X Y B ↑  /  RT +" : "1 – 8", "back", "Pitch tone  •  1–5 for prices"],
      [pad ? "A   /   LB  RB" : "E   /   TAB", "back", "Use or demo  /  Switch role"],
      [pad ? "RT + ← / →" : "G / H", "back", "Play your role’s bonus game"],
      ["BACK", "back"],
    ];
  } else if (next === "settings") {
    title = "SETTINGS";
    description = "CHANNEL 34  /  STUDIO CONTROLS";
    const showSpeed = back !== "pause" || canAdjustSpeed();
    items = [
      ["PICTURE　·　" + (opts.cinema ? "CINEMA" : "CLASSIC"), "cinema"],
      ["QUALITY   ·   " + ["LOW", "MEDIUM", "HIGH"][opts.quality], "quality"],
      ["MUSIC　·　" + music.label(), "music"],
      ...["retro", "field", "sound", "voices"].map((k, i) => [
        ["RETRO TV", "CAMERA FIELD", "SOUND", "VOICES"][i] + "   ·   " + (opts[k] ? "ON" : "OFF"),
        k,
      ]),
      ...(showSpeed ? [speedOption()] : []),
      ["BACK", "back"],
    ];
    info =
      (showSpeed ? "<h2>SHOW SPEED</h2><p>More time to read? Slow down solo Career and Quick Show. Change speed from Pause at any time. Goals stay the same.</p>" : "") +
      "<h2>STUDIO MONITOR</h2><p>Cinema adds studio lights, depth and a moving camera. Classic is the fixed view from above, for slower computers.</p><p>Low is fastest. High renders the studio at full resolution.</p><p>Camera field marks the floor visible to the audience.</p><p>Retro TV adds a vignette and scan lines. Sound controls effects. Voices controls dialogue. M mutes music.</p><h2>SOUNDTRACK</h2><p>Title · Shoptacular!<br>Menus · Shop-tacular!<br>Shows · Sändningen från 1974</p>";
  } else if (next === "results" && s.versus) {
    ({ title, description, panel, info } = versusResult(s));
    items = [["REMATCH", "rematch", "Same three products"], ["NEW MATCH", "versusStart"], ["MAIN MENU", "title"]];
  } else if (next === "results" && s.telethon) {
    title = s.telethon.signedOff ? "SIGNED OFF" : "OFF THE AIR";
    description = "TELETHON　 /　 " + (net ? "TEAM BROADCAST" : "SOLO") + "　 /　 CHANNEL 34";
    ({ panel, info } = telethonResult(s, net ? null : telethonBest, game.result?.record));
    items = [["PLAY AGAIN", "telethonStart"], ["TELETHON", "telethon"], ["MAIN MENU", "title"]];
  } else if (next === "results" && game instanceof Rehearsal) {
    title = "YOU DID IT!";
    description = "REHEARSAL COMPLETE　 /　 PRACTICE ONLY";
    panel = `<div id="verdict"><strong>${money(s.money)} in sales</strong>
      <b>${money(game.goals[0])} goal met · You won the rehearsal!</b>
      <div class="practiceReceipt">
        <span>${game.unitPrice === game.product.price
          ? s.sent + " blenders shipped × $" + game.unitPrice.toFixed(2)
          : "7 × $" + game.product.price.toFixed(2) + " + " + (s.sent - 7) + " × $" + game.unitPrice.toFixed(2)}</span>
        <span>$${(s.money - s.shippingBonus).toFixed(2)}</span>
        <span>10 in a row · Dispatch bonus</span><span>+$${s.shippingBonus.toFixed(2)}</span>
        <span>Sales before rounding</span><span>$${s.money.toFixed(2)}</span>
      </div></div>`;
    info = "<h2>FROM THE DIRECTOR</h2><p>Perfect demo. Clean picture. And ten orders shipped in a row earned you an extra " +
      money(s.shippingBonus) + "!</p>" +
      "<h2>YOUR NEXT SHOW</h2><p>You start as Host. Choose a tone to suit the crowd. Avoid repeating it. " +
      (pad ? "LB and RB cycle through the full crew." : "Tab cycles through the full crew. Click a role to switch directly.") +
      "</p><p>Choose <b>Career</b> to start earning stars. Only shipped orders earn sales. Reach the ★ goal by the end of the last segment to win. Bonuses are optional.</p>";
    items = [["CAREER", "guide"], ["REHEARSE AGAIN", "rehearse"], ["MAIN MENU", "title"]];
  } else if (next === "results") {
    const { won, stars, remaining, target, viewers } = showGoal(s, goals);
    title = won ? "SHOW WON!" : "SHOW LOST";
    description = "CHANNEL 34  /  LATE NIGHT DEALS";
    if (s.career) description = game.level.name.toUpperCase() + "　/　" + studios[s.studio].toUpperCase();
    let advice = stars === 3 ? "★ Prime-time material!" : "Next star at " + dollars(goals[stars]);
    if (won && game.guestLoader) advice = "Next show · Hire Doris in The Office ($600) or restock as Loader.";
    else if (!viewers) advice = "Keep the Host and product in shot to win back viewers.";
    else if (!won)
      advice = s.cancelled
        ? "Restock as Loader. Cancelled orders earn nothing."
        : "Vary your tone to fit the crowd. More hype brings more orders.";
    info =
      "<h2>SALES BY SEGMENT</h2>" +
      game.lineup
        .map(
          (p, i) =>
            "<span>" +
            dollars(s.by[i]) +
            "</span>" +
            p.name +
            '<div class="bar"><div style="width:' +
            (100 * s.by[i]) / Math.max(...s.by, 1) +
            '%"></div></div>',
        )
        .join("") +
      "<b>" +
      s.good +
      "</b> great pitches  ·  <b>" +
      s.wows +
      "</b> demos  ·  <b>" +
      s.cleaned +
      "</b> cleanups<br><b>" +
      s.picked +
      "</b> calls taken  ·  <b>" +
      s.failures +
      "</b> outages<p></p>" +
      advice;
    info +=
      "<p><b>" +
      s.sent +
      "</b> shipped　·　" +
      s.rescued +
      " saved　·　" +
      s.cancelled +
      " cancelled<br>Dispatch bonus　" +
      dollars(s.shippingBonus) +
      "　·　" +
      s.comebacks +
      " comebacks</p>";
    if (s.sale) info += "<p>OOPS SALE included　" + money(s.sale) + "</p>";
    let outcome = s.career ? "Host’s career" : "Practice show · No career progress";
    if (game instanceof DailyShow) {
      description = "DAILY SHOW　 /　 " + game.plan.day + " UTC";
      outcome = (game.result.record ? "New daily best!" : "Daily best · " + money(game.result.best)) +
        "　 /　 " + dailyScores.status;
    }
    if (s.career && (!net || net.host) && career.receipt) {
      const bill = career.receipt;
      info +=
        "<hr><h2>CHANNEL ACCOUNT</h2>12% of sales " +
        changeInCash(bill.share) +
        "　•　Bonus " +
        changeInCash(bill.bonus) +
        (bill.award ? "　•　Crew +$150" : "") +
        "　•　Payroll " +
        changeInCash(-bill.salary) +
        "<br>Supplier " +
        changeInCash(-bill.supply) +
        "　•　Sponsor " +
        changeInCash(bill.sponsor) +
        (s.damage ? "　•　Fine −" + money(s.damage) : "") +
        (bill.waived ? "　•　Fees waived " + changeInCash(bill.waived) : "") +
        (bill.resigned.length ? "<br>Resigned · " + bill.resigned.join(", ") : "") +
        (bill.promoted.length ? "<br>Promoted · " + bill.promoted.join(", ") : "") +
        "<br><b>Net " +
        changeInCash(bill.profit) +
        "　 /　 Balance " +
        money(career.data.cash) +
        "</b>";
      const next = levels[s.level + 1];
      outcome = (!won
        ? "Retry for a star"
        : bill.unlocked
          ? "Unlocked · " + next.name
          : !next
            ? "MegaMart defeated!"
            : !career.open(s.level + 1)
              ? "Next studio · " + career.total + " / " + gates[next.studio] + " ★"
              : bill.record ? "New personal best" : "Show complete") + "　·　" + career.status;
    }
    const saleResult = remaining ? dollars(remaining) + " short of " + dollars(target) : dollars(target) + " goal met";
    const duel = s.boss ? "　·　" + viewerPercent(s) + "% viewers " + (viewers ? "✓" : "(need 50%)") : "";
    panel = `<div id="verdict">
      <strong>${"★".repeat(stars)}${"☆".repeat(3 - stars)}　${dollars(s.money)}</strong>
      <b class="${won ? "won" : "lost"}">${saleResult}${duel}</b>
      <div>${outcome}</div></div>`;
    const replay = ["REPLAY", game instanceof DailyShow ? "dailyStart" : s.career ? "replay" : s.auto ? "auto" : "start"];
    items = s.career ? [["TV GUIDE", "guide"], ["THE OFFICE", "staff"]] : [];
    if (won) items.push(replay);
    else items.unshift(replay);
    if (game instanceof DailyShow) items.push(["TODAY’S SCORES", "daily"]);
    items.push(["MAIN MENU", "title"]);
  }
  const resultsBoard = next === "results" && net && s.versus
    ? { ...net.board, players: net.board.players.filter((p) => p.team === net.me.team) }
    : net?.board;
  if (next === "results" && !(game instanceof Rehearsal)) panel += honours(s, resultsBoard);
  if (next === "pause" && !(game instanceof Rehearsal) && s.role >= 0)
    info += '<div class="roleReminder"><b>YOU · ' + roles[s.role] + "</b>　" +
      roleTip(s.role, pad, s.studio === 0) + "</div>";
  if (net && next === "results") {
    info += awards(resultsBoard);
    items = net.host
      ? [
          ["BACK TO LOBBY", "mp-again"],
          ["CLOSE ROOM", "mp-leave"],
        ]
      : [["LEAVE ROOM", "mp-leave", "Wait here for the host to restart"]];
  }
  if (title)
    panel +=
      "<h1>" +
      title +
      "</h1><h3>" +
      description +
      "</h3>" +
      (info ? '<div class="sheet">' + info + "</div>" : "");
  html("panel", panel);
  html(
    "nav",
    items
      .map(([t, a, d], i) => {
        const el = button(a, t + (d ? "<small>" + d + "</small>" : ""), "", selection === i ? "sel" : "");
        return next === "help" && i < 3 ? el.replace("<button ", "<button disabled ") : el;
      })
      .join(""),
  );
  html(
    "hints",
    next === "play"
      ? ""
      : "<kbd>" +
          (pad ? "D-PAD" : "↑ ↓") +
          "</kbd> MOVE   <kbd>" +
          (pad ? "A" : "ENTER") +
          "</kbd> SELECT" +
          (next === "title" ? "" : "   <kbd>" + (pad ? "B" : "ESC") + "</kbd> BACK"),
  );
}
function highlight() {
  const buttons = Array.from(document.querySelectorAll("#panel.office button:not([disabled]),#nav button"));
  buttons.forEach((b, i) => b.classList.toggle("sel", selection === i));
}
function fitLook() {
  html("panel", fittingView(wardrobe, pad));
  stage.fitting($("model"), wardrobe.draft, wardrobe.turn, stamp / 1000, false, opts);
  prior = stamp;
}
function act(a) {
  if (!stage) return;
  if (!audio && (!test || location.search.includes("audio=1")) && window.AudioContext) {
    audio = new AudioContext();
    voice.init(audio);
  }
  if (audio?.state === "suspended") audio.resume();
  sound(295, 0.1, "sine", 0.065);
  if (a === "listen") {
    music.listen();
    return;
  }
  if (a.startsWith("mp-")) {
    multiplayer(a.slice(3));
    return;
  }
  if (a === "wardrobe" && screen === "staff") {
    wardrobeIndex = items.findIndex((i) => i[1] === "wardrobe");
    wardrobe.open(career.total);
    menu("wardrobe");
    return;
  }
  if (screen === "wardrobe") {
    if (a === "escape" || a === "dress-back" || a === "dress-save") {
      if (a === "dress-save") {
        const saved = wardrobe.save();
        feedback = saved
          ? wardrobe.look ? "Look saved! Wear it in your next solo show." : "Original cast restored."
          : "Look applied for this session. Browser storage is unavailable.";
      }
      menu("staff", wardrobeIndex);
    } else if (a.startsWith("dress-")) {
      browse(wardrobe, a.slice(6));
      fitLook();
    }
    return;
  }
  if (a === "escape" && screen === "door") {
    multiplayer("back");
    return;
  }
  if (net && a === "escape") {
    if (screen === "play" && opts.full) {
      opts.full = false;
      return;
    }
    if (screen === "results") {
      if (net.host) net.command("again");
      return;
    }
    if (screen === "lobby" && roomConfirmation) {
      multiplayer("stay");
      return;
    }
    if (screen === "lobby" && phase === "lobby") {
      multiplayer("confirm");
      return;
    }
    menu(screen === "play" ? "lobby" : "play");
    return;
  }
  if (a === "guide" || a === "staff") {
    feedback = "";
    career.more = false;
    menu(a, a === "guide" ? -1 : 0);
    return;
  }
  if (a === "contracts" || a === "catalog" || a === "newest" || /^shelf[34]$/.test(a)) {
    career.more = a === "newest" ? 2 : a.startsWith("shelf") ? +a.at(-1) : a === "contracts";
    menu("staff", 0);
    return;
  }
  if (/^(coffee|sponsor[0-3]|supplier[0-2])$/.test(a)) {
    const ok = career.deal(a.replace(/\d/g, ""), Number(a.slice(-1)));
    feedback = ok
      ? a === "coffee"
        ? "Coffee break · Stress down 35"
        : "Contract updated"
      : "Check cash, crew stress and stars";
    menu(
      "staff",
      items.findIndex((v) => v[1] === a),
    );
    return;
  }
  if (a.startsWith("list")) {
    const i = +a.slice(4);
    if (career.open(i)) {
      career.data.selected = i;
      career.save();
      menu("guide", -1);
    }
    return;
  }
  if (a.startsWith("employee") || a.startsWith("product")) {
    const i = Number(a.match(/\d+$/)[0]),
      person = a.startsWith("employee");
    const position = items.findIndex((v) => v[1] === a);
    const success = person ? career.train(i) : career.product(i);
    feedback = success
      ? person
        ? roles[i] +
          "　•　LEVEL " +
          career.data.staff[i] +
          "　 /　 " +
          (career.data.staff[i] === 1 ? "HIRED" : "TRAINED")
        : products[i].name + "　•　BOOKED FOR THE FINALE"
      : "Not enough cash. Complete a show to earn more.";
    sound(success ? 540 : 115, 0.22);
    menu("staff", position);
    return;
  }
  if (a === "signOff" && screen === "end" && game instanceof Telethon && !net) {
    game.end(true);
    telethonBest.finish(game);
    menu("results");
    return;
  }
  if (["start", "auto", "careerStart", "replay", "rehearse", "dailyStart", "telethonStart", "versusStart", "rematch"].includes(a)) {
    if (a === "replay") {
      career.data.selected = game.s.level;
      career.save();
    }
    if (a === "rehearse") game = new Rehearsal();
    else if (a === "versusStart" || a === "rematch") game = new Versus(a === "rematch" ? game.matchSeed : undefined);
    else if (a === "telethonStart") game = new Telethon();
    else if (a === "dailyStart") game = new DailyShow(plan);
    else game = new Show(a === "auto", test ? 1 : undefined,
      a === "careerStart" || a === "replay" ? career.start() : null);
    elapsed = 0;
    audioMark = 0;
    lastMoney = 0;
    lastNote = "";
    menu("play");

    jingle();
    return;
  }
  if (a === "escape") {
    if (screen === "play" && opts.full) {
      opts.full = false;
      return;
    }
    a =
      {
        play: "pause",
        pause: "play",
        end: "pause",
        help: back,
        settings: back,
        results: game instanceof DailyShow ? "daily" : game.s.versus ? "versus" : game.s.telethon ? "telethon" : game.s.career ? "guide" : "title",
        guide: "title",
        staff: "guide",
      }[screen] || "title";
  }
  if (a === "guide") {
    feedback = "";
    menu(a, -1);
    return;
  }
  if (a === "back") a = back;
  if (a === "help" || a === "settings") back = screen;
  if (a === "speed" && items.some((item) => item[1] === a)) {
    speed = speeds[(speeds.indexOf(speed) + 1) % speeds.length];
    try {
      localStorage.setItem(speedKey, String(speed));
    } catch {}
    menu(screen, items.findIndex((item) => item[1] === a));
    return;
  }
  if (a === "music") {
    music.cycle();
    menu("settings", 1);
    return;
  }
  if (["cinema", "quality", "retro", "sound", "field", "voices"].includes(a)) {
    opts[a] = a === "quality" ? (opts[a] + 1) % 3 : !opts[a];
    if (a === "cinema" || a === "quality") chosen = true;
    if (a === "cinema") {
      portraits.clear();
      try {
        localStorage.setItem("channel34.look", opts.cinema ? "cinema" : "classic");
      } catch {}
    }
    if (a === "voices")
      try {
        localStorage.setItem("channel34.voices", opts.voices ? "on" : "off");
      } catch {}
    $("wrap").classList.toggle("retro", opts.retro);
    menu(
      "settings",
      items.findIndex((i) => i[1] === a),
    );
    return;
  }
  if (["play", "pause", "help", "settings", "end", "title", "results", "daily", "telethon", "versus"].includes(a)) {
    menu(a);
    return;
  }
  if (screen !== "play") return;
  if (net?.board.swap) return;
  const s = game.s;
  if (game instanceof Rehearsal && a === "tv") return;
  if (a === "walkFreight" && s.role === 5) {
    const { x, z } = game.freight;
    to = { x, z };
    return;
  }
  if (a === "use" && pad && s.phase === "prep" && s.ready && s.role === 0) a = "skip";
  if (a === "tv") {
    opts.full = !opts.full;
    return;
  }
  if (s.role === 4 && /^(say[0-2]|use|extra)$/.test(a)) pointer = null;
  if (a.startsWith("role")) {
    pointer = null;
    if (net && !mayTake(net.board, net.me, +a.slice(-1))) return;
    to = null;
  }
  if (a === "skip") jingle();
  if (net) net.command(a);
  else game.command(a);
}
function key(k) {
  if (k === "Escape") return act("escape");
  if (screen === "wardrobe") {
    if (k === "Enter" || k === " ") return act("dress-" + wardrobe.focus);
    navigate(wardrobe, k);
    fitLook();
    return;
  }
  if (screens.includes(screen)) {
    const controls = Array.from($("panel").querySelectorAll("input,button:not([disabled])"));
    const focused = document.activeElement,
      index = controls.indexOf(focused);
    if (k === "Enter" || k === " ") {
      if (index >= 0 && focused.tagName === "BUTTON") focused.click();
      else if (screen === "door") act($("pin").value ? "mp-join" : "mp-host");
      else if (!roomConfirmation) act(phase === "show" ? "mp-resume" : net.host ? "mp-begin" : "mp-ready");
      return;
    }
    if (screen === "lobby" && k === "i") act("mp-copy");
    const step = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1, Tab: 1 }[k];
    if (step) controls[(index + step + controls.length) % controls.length]?.focus();
    return;
  }
  if (screen !== "play") {
    if (k === "Enter" || k === " ") return act(items[selection]?.[1] || "title");
    if (screen === "staff" || screen === "guide") {
      const delta = { ArrowDown: 1, ArrowUp: -1, ArrowLeft: -1, ArrowRight: 1, w: -1, s: 1, a: -1, d: 1 }[k];
      if (!delta) return;
      if (screen === "guide" && (k === "ArrowUp" || k === "ArrowDown" || k === "w" || k === "s")) {
        const available = levels.filter((l, i) => career.open(i)).length;
        act("list" + ((career.data.selected + delta + available) % available));
        return;
      }
      selection = (selection + delta + items.length) % items.length;
      highlight();
      sound(226, 0.07);
      return;
    }
    let delta = { ArrowDown: 1, ArrowUp: -1, w: -1, s: 1 }[k];
    if (screen === "title") {
      // Två rader har dubbla knappar. Behåll kolumnen när spelaren går upp eller ned.
      const current = items[selection][1];
      if (delta === 1 && ["start", "versus", "daily"].includes(current)) delta = 2;
      if (delta === -1 && ["versus", "daily", "telethon", "staff"].includes(current)) delta = -2;
      if (k === "ArrowRight" && ["start", "daily"].includes(current)) delta = 1;
      if (k === "ArrowLeft" && ["versus", "telethon"].includes(current)) delta = -1;
    }
    if (screen !== "help" && delta) {
      selection = (selection + delta + items.length) % items.length;
      Array.from($("nav").children).forEach((b, i) => b.classList.toggle("sel", selection === i));
      sound(225, 0.07);
    }
    return;
  }
  // Den som råkar trycka just när skiftet kommer ska hinna läsa sina nya roller.
  if (net?.board.swap) {
    if ((k === "Enter" || (pad && k === "e")) && net.board.swap.left < pause - 1) act("mp-ready");
    return;
  }
  const s = game.s;
  if (k === "l" && !net && !(game instanceof Rehearsal) && (s.role === 0 || s.role === 5))
    return act(s.role === 0 ? "role5" : "role0");
  if (game instanceof Rehearsal && (k === "Tab" || k === "[")) {
    if (game.nextRole !== undefined) act("role" + game.nextRole);
    return;
  }
  if (net && (k === "Tab" || k === "[")) {
    for (let n = 1; n < 8; n++) {
      const i = (s.role + (k === "[" ? 7 : 1) * n) % 8;
      if (mayTake(net.board, net.me, i) && !game.human(i)) return act("role" + i);
    }
    return;
  }
  if (k === "Tab" || k === "[") return act("role" + ((s.role + (k === "[" ? 7 : 1)) % 8));
  if ((k === "g" || k === "h") && game.live && !opts.full) {
    const m = readyGame(game, s.role);
    if (m && !m.wait) act("arc" + s.role + Number(k === "h") + ":" + m.ticket);
    return;
  }
  if (k === "t") return act("extra");
  if (k === "y") return act("sendback");
  if ("12345678".includes(k)) return act("say" + (Number(k) - 1));
  if (["e", " ", "Enter"].includes(k))
    return act(s.phase === "prep" && s.ready && k === "Enter" ? "skip" : "use");
  if (k === "q") act("drop");
  if (k === "r") act("shove");
  if (k === "j") act("strike");
  if (k === "c") act("leap");
  if (k === "b") act("boost");
  if (k === "n") act("break");
  if (k === "o") act("sale");
  if (k === "g" && s.phase === "prep" && s.ready) act("skip");
  if (k === "v") act("tv");
  if ("wasd".includes(k) || k.startsWith("Arrow")) to = null;
}
window.onkeydown = (e) => {
  if (dialog.open || !stage || e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (e.target.tagName === "INPUT" && !["Enter", "Escape"].includes(k)) return;
  if (["Tab", " ", "Enter", "ArrowDown", "ArrowUp"].includes(k)) e.preventDefault();
  keys[k] = true;
  if (e.repeat) return;
  if (k === "m" && e.target.tagName !== "INPUT") {
    music.toggle();
    return;
  }
  if (pad) {
    pad = false;
    if (screen !== "play" && !screens.includes(screen)) menu(screen, selection);
  }
  key(k);
};
window.onkeyup = (e) => (keys[e.key.length === 1 ? e.key.toLowerCase() : e.key] = false);
window.onblur = () => {
  keys = {};
  if (net) {
    to = null;
    net.input({ x: 0, z: 0 });
  } else if (screen === "play" && !test) menu("pause");
};
document.onclick = (e) => {
  const b = e.target.closest("[data-act]");
  if (b) {
    act(b.dataset.act);
    return;
  }
  if (screen === "play" && !opts.full && e.target === stage.canvas) {
    const r = stage.canvas.getBoundingClientRect(),
      p = stage.floorPoint(((e.clientX - r.left) * 1920) / r.width, ((e.clientY - r.top) * 1080) / r.height);
    if (p) to = { x: p.x, z: p.z };
  }
};
// En rumsgäst skickar sitt önskade utsnitt, aldrig en egen bildström.
function aim(dx, dy, zoom) {
  const rig = game.s.rig;
  if (!rig) return;
  const prev = pointer && rig.seq !== pointer.seq ? pointer : rig;
  pointer = {
    seq: ++pointerId,
    yaw: prev.yaw - dx * 0.006,
    pitch: Math.max(-1.14, Math.min(1.14, prev.pitch - dy * 0.005)),
    fov: Math.max(17, Math.min(82, prev.fov + zoom)),
  };
}
const hasLens = () => screen === "play" && game.s.role === 4;
window.addEventListener("contextmenu", (e) => {
  if (hasLens()) e.preventDefault();
});
window.addEventListener("pointermove", (e) => {
  if (hasLens() && e.buttons & 2) aim(e.movementX, e.movementY, 0);
});
window.addEventListener(
  "wheel",
  (e) => {
    if (hasLens()) {
      e.preventDefault();
      aim(0, 0, Math.sign(e.deltaY) * 3);
    }
  },
  { passive: false },
);
function gamepad() {
  rightStick = [0, 0];
  trigger = false;
  zoomStick = 0;
  const g = Array.from(navigator.getGamepads?.() || []).find(Boolean);
  if (!g) {
    axis = [0, 0];
    dash = false;
    previous = [];
    pad = false;
    return;
  }
  const b = g.buttons.map((v) => v.pressed);
  axis = [0, 1].map((i) => (Math.abs(g.axes[i]) > 0.23 ? g.axes[i] : 0));
  rightStick = [2, 3].map((i) => (Math.abs(g.axes[i]) > 0.19 ? g.axes[i] : 0));
  trigger = !!b[6];
  const bonus = screen === "play" && b[7] && !opts.full && readyGame(game, game.s.role);
  zoomStick = bonus ? 0 : Number(!!b[15]) - Number(!!b[14]);
  dash = b[7];
  if (!pad && (b.some(Boolean) || axis.some(Boolean))) {
    pad = true;
    if (screen !== "play" && !screens.includes(screen)) menu(screen, selection);
  }
  if (axis.some(Boolean)) to = null;
  const hostTones = screen === "play" && game.live && game.s.role === 0 && !(game instanceof Rehearsal);
  const alt = hostTones && b[7];
  const bindings =
    screen === "play"
      ? [
          "e",
          alt ? "7" : "3",
          alt ? "5" : "1",
          alt ? "6" : "2",
          "[",
          "Tab",
          null,
          null,
          "v",
          "Escape",
          game.s.role === 1 && game.s.step ? "q" : "c",
          "r",
          hostTones ? (alt ? "8" : "4") : game.s.visitor ? "j" : game.s.phase === "prep" ? "g" : null,
          "o",
          bonus ? "g" : "b",
          bonus ? "h" : "n",
        ]
      : [
          "Enter",
          "Escape",
          null,
          null,
          screen === "wardrobe" ? "q" : null,
          screen === "wardrobe" ? "e" : null,
          null,
          null,
          null,
          "Escape",
          null,
          null,
          "ArrowUp",
          "ArrowDown",
          "ArrowLeft",
          "ArrowRight",
        ];
  bindings.forEach((v, i) => {
    if (v && b[i] && !previous[i]) key(v);
  });
  previous = b;
}
function hud() {
  const s = game.s,
    p = game.product,
    r = s.role,
    on = game.live,
    pre = s.phase === "prep",
    // I Versus kan signalen fortfarande återhämta sig när båda lagen går till reklam.
    offAir = s.phase === "live" && s.black > 0,
    k = pad ? "A" : "E";
  const lesson = game instanceof Rehearsal;
  const run = s.telethon;
  const match = s.versus;
  $("ui").classList.toggle("rehearsal", lesson);
  $("ui").classList.toggle("debut", game.openingNight && s.index === 0 && r === 0);
  html("lesson", lesson ? cueCard(game, pad, button) : "");
  if (opts.full) html("arcade", "");
  else arcadeHUD(game, pad, html, button, sound);
  html(
    "clock",
    lesson
      ? "<b>REHEARSAL</b><i>YOU · " + roles[r] + "</i>" + button("escape", pad ? "MENU" : "Ⅱ ESC")
      : "<b>" +
        (on ? "● LIVE" : offAir ? "OFF AIR" : pre ? "PREP" : "AD BREAK") +
        '</b><i id="timeLeft"></i><span>SEGMENT ' +
        game.segment + (run ? "" : " / " + s.ids.length) +
        "</span>" +
        button("escape", net ? "☰" : "Ⅱ"),
  );
  // Om en knapp ersätts mellan nedtryck och släpp tappar webbläsaren klicket.
  // Uppdatera de tickande texterna för sig och behåll samma pausknapp.
  if (!lesson) html("timeLeft", time(offAir && !match ? s.black : s.left) + (canAdjustSpeed() && speed < 100 ? " · " + speed + "%" : ""));
  const roster = net?.board.players || [];
  const asked = roster.find((p) => p.team === net.me.team && p.ask === r);
  html(
    "team",
    net
      ? button("mp-board", (match ? teams[match.team] + " TEAM" : net.direct ? "DIRECT" : displayCode(net.code)) +
          "　•　" + roster.length + "/6　 CREW　 ESC")
      : "",
  );
  html("score", Math.ceil(s.hype) + (run && on ? " · −" + run.pressure.toFixed(1) + "/s" : ""));
  $("hype").classList.toggle("warning", !!run && s.hype <= 20);
  $("sales").classList.toggle("warning", !!run && s.hype <= 20);
  $("meter").firstElementChild.style.width = s.hype + "%";
  html("loss", s.camLoss ? "−" + s.camLoss.toFixed(1) + "/s " + (s.dirt ? "MESS" : "CREW") + " IN SHOT" : "");
  html(
    "msg",
    net?.retry
      ? "RECONNECTING…"
      : asked
        ? cleanName(asked.name) + " WANTS TO SWAP · CLICK " + roles[asked.role]
        : net && net.me.ask >= 0
          ? "SWAP REQUEST SENT"
          : net && s.crew[r].until > s.time
            ? "CHANGING ROLES"
            : net?.signalLost
              ? "INVITES OFFLINE · RECONNECTING"
              : s.time < s.until
                ? s.notice
                : !s.ready && on
                  ? "PRODUCT MISSING!"
                  : !s.hostIn && on
                    ? "HOST OUT OF SHOT"
                    : s.auto
                      ? "BOT SHOW  •  SELECT A ROLE TO JOIN"
                      : "",
  );
  const goal = showGoal(s, game.goals);
  const lines = s.pending.length;
  const salesDetail = lines
    ? lines + " waiting for stock · Ship to earn sales"
    : s.orders + (s.orders === 1 ? " order" : " orders") + " · " +
      s.calls + (s.calls === 1 ? " call" : " calls") + " waiting";
  const targetLabel = goal.remaining ? "SALES GOAL" : "SALES GOAL MET";
  const status = goal.remaining
    ? dollars(goal.remaining) + " to go"
    : !goal.viewers ? "Need 50% of viewers" : "Finish the show";
  const team = match ? teams[match.team] : "";
  if ($("sales").dataset.team !== team) $("sales").dataset.team = team;
  html("sales", match ? versusMeter(s) : run ? telethonMeter(s) : `<header>★ ${targetLabel}<span>${status}</span></header>
    <strong>${dollars(goal.sales)} <i>/ ${dollars(goal.target)}</i></strong>
    <div role="progressbar" aria-label="Sales goal" aria-valuenow="${Math.min(goal.sales, goal.target)}"
      aria-valuemax="${goal.target}"><i style="width:${goal.percent}%"></i></div>
    ${salesDetail}`);
  html(
    "roles",
    lesson ? "" : roles
      .map((role, i) =>
        button(
          "role" + i,
          role,
          "",
          r === i ? "active" : net && !mayTake(net.board, net.me, i) ? "reserved" : net?.board.shifts ? "yours" : game.staffed(i) ? "" : "vacant",
        ),
      )
      .join(""),
  );
  // Förvarna sista halvminuten så att ingen blir överraskad mitt i en replik.
  const until = net && !net.board.swap ? secondsLeft(net.board, game) : Infinity;
  html("nextShift", until <= 30 ? "JOB SWITCH IN " + time(Math.max(0, until)) : "");
  $("nextShift").classList.toggle("soon", until <= 10);
  // Larmet ligger kvar även när någon annan utför en handling på samma bildruta.
  voice.tick(s, opts);
  const crash = !lesson && on && s.burst != null && s.time - s.burst < 4.6;
  const oldest = lines ? Math.max(0, Math.ceil(s.pending[0].due - s.time)) : 0;
  const activeJob = s.rush && jobs[s.rush.id];
  const fast = s.boosts.map((end, i) => (end > s.time ? roles[i] : "")).filter(Boolean);
  const caller = s.callout && s.time - s.callout.at < 4 && !(s.raid && s.callout.key !== "police");
  const speech = s.lastLine && s.time - s.lastLine.at < 3.1;
  const reaction = crash && s.time - s.burst < 2.8;
  const onAir = s.ids[s.index];
  const quote =
    caller && s.callout.key === "police"
      ? subtitle(s.callout, onAir)
      : reaction
        ? s.lastLine?.key.startsWith("oops")
          ? subtitle(s.lastLine, onAir)
          : p.reaction
        : caller
          ? subtitle(s.callout, onAir)
          : speech
            ? hostLine(s.lastLine, onAir)
            : "";
  const who =
    !caller && !reaction && s.lastLine?.key === "rival"
      ? "MEGAMART"
      : (caller &&
          { police: "POLICE", warning: "DIRECTOR", rival: "MEGAMART", signed: "ROYAL HOTEL" }[
            s.callout.key
          ]) ||
        (reaction
          ? p.hazard === "FRIDGE"
            ? "FRIDGE"
            : "FRONT ROW"
          : caller
            ? s.callout.key === "packed"
              ? "LOADER"
              : "CUSTOMER"
            : "HOST");
  const spoken = voice.speaking;
  if (spoken && spoken.id === onAir && on)
    html("caption", "<b>" + (spoken.offAir ? "OFF MIC" : "HOST") + "</b> “" + hostLine(spoken, onAir) + "”");
  else html("caption", quote ? "<b>" + who + "</b> “" + quote + "”" : "");
  html(
    "alarm",
    crash
      ? "<strong>!　" +
          p.alert +
          "</strong><span>PROPS · Repair　 /　 CLEANUP · " +
          names[p.hazard] +
          "</span>"
      : "",
  );
  $("ui").classList.toggle("crash", crash);
  const low = s.supply < 32;
  const canLoad = !net && r === 0 && low && !game.staffed(5);
  $("delivery").hidden = !on && !lines && !(canLoad && s.phase === "break");
  $("delivery").classList.toggle("empty", low);
  // Behåll knappen under muspekaren när orderantalet eller timern uppdateras.
  html("stockHelp", canLoad ? button("role5", pad ? "Cycle to Loader" : "Restock as Loader", pad ? "LB / RB" : "L") : "");
  html(
    "shippingInfo",
    canLoad
      ? "<label>" + (s.supply ? "LOW STOCK · " + s.supply + " LEFT" : "OUT OF STOCK") + "</label>" +
        (lines ? "<strong>" + lines + " waiting · " + oldest + "s to cancel</strong>"
          : "<small>Only shipped orders earn sales.</small>")
      : "<label>DISPATCH　/　" +
          s.sent +
          ' SENT</label><div class="stockbar"><i style="width:' +
          Math.min(100, s.supply / 1.8) +
          '%"></i></div>' +
          (lines
            ? "<strong>" + lines + " waiting · " + oldest + "s to cancel</strong>"
            : "Stock " + s.supply + "　·　Bonus " + dollars(s.shippingBonus)) +
          (low
            ? "<small>LOADER　•　" + (s.studio === 0 ? "Garage" : "Truck") + " → Storage</small>"
            : "") +
          (s.claim ? "<small>PHONES　•　Save the orders</small>" : ""),
  );
  const rescue = s.recovery;
  const comeback =
    rescue && s.time < rescue.end && on
      ? rescue.done
        ? "<b>COMEBACK　+12 ORDERS</b><div>All three jobs complete!</div>"
        : "<b>COMEBACK　·　" +
          Math.ceil(rescue.end - s.time) +
          "s</b><div>" +
          (rescue.fixed ? "✓" : "□") +
          " Props　" +
          (rescue.clean ? "✓" : "□") +
          " Cleanup</div><div>" +
          (rescue.crowd ? "✓" : "□") +
          " Sound or Co-host　·　+12</div>"
      : "";
  html(
    "opportunity",
    comeback ||
      (activeJob
        ? "<b>" +
          activeJob.title +
          "　·　" +
          Math.ceil(s.rush.end - s.time) +
          "s</b><div>" +
          roles[activeJob.role] +
          " · " +
          activeJob.tip +
          "</div><small>Reward　+8 orders</small>"
        : fast.length
          ? "<b>SALES　+" + 13 * fast.length + "%</b><div>" + fast.join(" · ") + "</div>"
          : ""),
  );
  html(
    "event",
    crash
      ? ""
      : s.muteUntil > s.time
        ? "SOUND　•　E TO FIX THE MIC"
        : s.outage > 0
          ? "POWER SURGE　•　SOUND: RESET THE BREAKER"
          : s.time < s.eventUntil
            ? s.event + "　•　" + Math.ceil(s.eventUntil - s.time) + "s"
            : "",
  );
  html("sale", game.saleReady ? button("sale", "OOPS SALE　+$" + s.boxes * 145, pad ? "↓" : "O") : "");
  if (s.audioCue !== audioMark) {
    audioMark = s.audioCue;
    if (s.effect === 2) jingle();
    else
      for (let j = 0; j < 7; j++)
        sound((s.effect === 1 ? 116 : 330) + j * 13, 0.16, "triangle", 0.065, 0.063 * j);
  }
  html(
    "tasks",
    (on && s.cards?.[r] ? cardView(game, r, roles[r], cuts, names) :
    "<b>CREW TASKS</b>" +
      (s.mess.length
        ? s.mess
            .map((m) => m.kind)
            .filter((t, i, l) => l.indexOf(t) === i)
            .slice(0, 3)
            .map(
              (t) =>
                "<div>" +
                names[t] +
                (s.mess.some((m) => m.kind === t && m.visible) ? " <em>· IN SHOT</em>" : "") +
                "</div>",
            )
            .join("")
        : "✓ Floor clear<br>") +
      (game.prep ? "□ " + game.prep.title : "✓ Line-up ready") +
      "<br>" +
      (game.staffed(5) ? "" : "<em>Loader needed!</em> · ") +
      "OOPS " +
      s.boxes +
      " · Crowd " +
      Math.round(s.audience)) +
      (!run && !match && goal.won ? "<br>★ " + (game.goals[goal.stars] ? "Next star at " + dollars(game.goals[goal.stars]) : "All stars earned!") : ""),
  );
  let label = r < 0 ? "ALL BOTS" : "YOU · " + roles[r],
    body = "",
    pitchNote = "",
    timing = "";
  if (!lesson && r === 0 && on) {
    const seconds = Math.ceil(11 - (s.stage % 11));
    label = "HOST · " + game.cue.title + " · " + seconds + "s";
    const gain = (n) => n ? " · " + (n > 0 ? "+" : "") + n + " hype" : "";
    const pitch = pitchPanel(game, pad, button, gain);
    pitchNote = pitch.note;
    body = pitch.body;
    if (game.wow && s.hostIn) {
      timing = game.perfectTiming ? "NOW!" : s.stage % 11 < 8 ? "wait for NOW" : "late";
      body += button("use", p.wow + ' · <span id="demoTiming"></span>', k);
    } else if (s.used) {
      body += s.perfectDemo
        ? '<div class="response hit">✓ Perfect close-up' + gain(s.demoHype) + '</div>'
        : '<div class="response">Demo' + gain(s.demoHype) + ' · Aim for NOW next time</div>';
    }
  } else if (r === 1 || r === 2 || r === 5) {
    const t = game.destination(r);
    body = t
      ? "<p>Follow the gold ring · " +
        dist(t, s.crew[r]).toFixed(1) +
        " m</p>" +
        button("use", t.title || names[t.kind], k, dist(t, s.crew[r]) < 1.65 ? "yes" : "")
      : r === 2 ? "<p>Floor clear. Watch for a spill on TV.</p>"
      : "<p>All set. Stay clear of the camera.</p>";
    if (r === 5 && !["choice", "return", "reroute"].includes(s.crateEvent?.phase)) {
      const near = dist(t, s.crew[5]) <= 1.65;
      const step = !s.carrying ? 1 : s.manifest >= 0 ? 2 : 3;
      label += " · " + step + "/3";
      const depot = s.carrying ? "storage" : s.studio === 0 ? "the garage" : "the truck";
      body = near
        ? button("use", on && s.supply >= 180 && !s.carrying ? "Inspect the depot" : t.title, k, "yes")
        : "<p>" + (pad ? "Stick" : "WASD") + " · Follow the gold ring</p>" +
          button("walkFreight", "Walk to " + depot + " · " + dist(t, s.crew[5]).toFixed(1) + " m");
      if (step === 3 && s.express != null)
        body = (s.express ? '<div class="response hit">✓ Matched · 30 extra units</div>'
          : '<div class="response miss">× Wrong bay · Standard load</div>') + body;
      if (step === 1 && s.lastLoad && s.time - s.lastLoad.at < 7) {
        const delivered = s.lastLoad.saved
          ? s.lastLoad.saved + " shipped · +" + dollars(s.lastLoad.sales) + " in sales"
          : "Shelves stocked";
        if (!net && !low) {
          label = "YOU · LOADER · DELIVERED";
          body = button("role0", pad ? "Cycle to Host" : "Back to Host", pad ? "LB / RB" : "L", "yes") + body;
        }
        body = '<div class="response hit">✓ ' + delivered + "</div>" + body;
      }
    }
    if (r === 5 && s.crateEvent?.phase === "choice")
      body = s.crateEvent.fake
        ? "<p>Fake shipment! Y to reject before the timer ends.</p>"
        : "<p>Repack for a bonus pitch, or return it for normal stock in five seconds.</p>";
    if (r === 5 && s.crateEvent?.phase === "return") body = "<p>Wait for the replacement truck.</p>";
    if (r === 5 && s.manifest >= 0) {
      const bays = ["RED", "GOLD", "TEAL"];
      body =
        "<p>Label　·　" +
        bays[s.manifest] +
        "　/　Match for +30 units</p>" +
        bays.map((bay, i) => button("say" + i, bay + " bay", pad ? ["X", "Y", "B"][i] : i + 1)).join("");
    }
  } else if ([3, 4, 6, 7].includes(r)) {
    const controls = (list) =>
      list.map((line, i) => button("say" + i, line, pad ? ["X", "Y", "B"][i] : i + 1)).join("");
    if (r === 4) {
      const rig = s.rig;
      label =
        "CAMERA　·　" + (rig?.mode === -1 ? "FREE" : "TRACKING") + "　·　" + Math.round(rig?.fov || 47) + "°";
      body =
        "<p>" +
        (pad ? "Right stick to aim · D-pad to zoom" : "Arrows or right drag · Z/X zoom") +
        "</p>" +
        controls(cuts.map((t, i) => t + (rig?.mode === i ? "　• LIVE" : "")));
    } else if (!on) body = "<p>Stand by. Your station goes live with the show.</p>";
    else if (r === 3)
      body = s.claim
        ? "<p>“Where is my order?”　·　Buy time</p>" +
          controls(
            [0, 1, 2].map(
              (i) => ["Blame the truck", "Hang up", "Promise +12 seconds"][(i + 2 - s.apology + 3) % 3],
            ),
          )
        : s.calls
          ? "<p>“" + callers[s.caller] + "”　•　" + s.calls + " waiting" +
            (s.pranks ? "　•　" + s.pranks + " PRANK" : "") + "</p>" + controls(replies)
          : "<p>Lines clear　•　" +
            s.picked +
            " calls handled</p><small>Next caller in " +
            Math.ceil(s.nextCall - s.stage) +
            "s</small>";
    else {
      const isSound = r === 6,
        choices = isSound ? sounds : crowd,
        beat = s.stage % 11;
      const used = isSound ? s.cueSound : s.cueCrowd;
      body = used
        ? "<p>Cue sent. Next in " + Math.ceil(11 - beat) + "s.</p>"
        : "<p>" +
          choices[isSound ? game.soundIndex : game.crowdIndex] +
          "　•　" +
          (s.shockUntil > s.time ? "RESCUE NOW!" : beat < 2 ? "Get ready" : beat < 8 ? "NOW!" : "Late") +
          "</p>" +
          controls(choices);
      if (isSound && s.muteUntil > s.time) body = button("use", "Fix the microphone", k, "yes") + body;
      if (isSound && s.outage > 0) body = button("use", "Reset the breaker", k, "yes") + body;
    }
  } else
    body =
      "<p>" +
      (s.auto
        ? "Take a role at any time."
        : offAir
          ? match ? "Hype hit zero. The match clock is still running!" : "Hype hit zero. We lost viewers, but the show will resume."
          : pre && match
            ? "Sell " + p.name + ". Match your tone to the crowd. Beat the other studio’s sales to win."
          : pre && run
            ? "Keep hype above zero. Match your tone to the crowd for " + p.name + "."
          : pre
            ? "Sell " + p.name + " on TV. Choose a tone with " + (pad ? "X/Y/B/↑ or RT + those." : "1–8.") +
              " Reach " + dollars(goal.target) + " across all " + s.ids.length + " segments."
            : "Next up · " + p.name) +
      "</p>";
  const request = followUp(game, r);
  if (request) {
    const retry = s.cards[r].retry > s.time;
    const buttons = request.choices.map((v, i) =>
      button("say" + i, v, pad ? ["X", "Y", "B"][i] : i + 1)).join("");
    const extra = "<p>" + (retry ? "Try again · " : "") + request.prompt + "</p>" + buttons;
    if (r === 5 || (r === 6 && (s.muteUntil > s.time || s.outage))) {
      // Behåll E-handlingen även under en extrafråga.
      body = extra + (r === 5 ? (dist(game.freight, s.crew[5]) > 1.65 ? button("walkFreight", "Walk to pickup") : button("use", s.supply >= 180 ? "Inspect the depot" : game.freight.title, k))
        : button("use", "Restore sound", k, "yes"));
    } else body = extra;
  }
  if (pre)
    body += !s.ready
      ? "<p>Preparing " + p.name + "…</p>"
      : net && !net.host
        ? "<p>Ready · Waiting for room host</p>"
        : match && !match.rivalReady
          ? "<p>Waiting for the other studio…</p>"
        : s.startQueued
          ? "<p>Going live as soon as the crew leaves the shot…</p>"
          : button("skip", game.clearingStage ? "START WHEN CLEAR" : "GO LIVE", pad ? "↑" : "ENTER", "yes");
  html("choices", lesson ? "" : '<label id="actionLabel"></label>' + body);
  if (!lesson) {
    html("actionLabel", label);
    if (pitchNote) html("pitchNote", pitchNote);
    if (timing) {
      html("demoTiming", timing);
      $("demoTiming").parentElement.classList.toggle("yes", game.perfectTiming);
    }
  }
  const actor = s.crew[r],
    hands = mobile.includes(r);
  html(
    "foot",
    (pad
      ? "STICK Move　 RT Run　 A Use　 LB/RB Role　 VIEW TV"
      : "WASD Move　 SHIFT Run　 E Use　 TAB Role　 V TV") +
      "　" +
      (pad ? "MENU" : "ESC") + (net ? " Crew" : canAdjustSpeed() ? " Pause & speed" : " Pause") +
      (hands && !(game.openingNight && s.index === 0)
        ? "<br>" +
          (actor?.heldBy != null
            ? "HELD · " + (pad ? "R3" : "R") + " Break free"
            : actor?.grip != null
              ? "Release " + (pad ? "LT" : "F") + " to drop　 " + (pad ? "R3" : "R") + " to throw"
              : pad
                ? "Hold LT to grab　 R3 Push"
                : "F Grab　 R Push　 C Jump　 J Punch")
        : ""),
  );
  const showLeft = Math.ceil(s.specialEnd - s.time);
  let director = "";
  if (pre && s.career && r === 0) {
    director = "<label>DIRECTOR</label>" +
      (game.guestLoader ? "Doris is on a free shift tonight. She’ll keep the shelves full. You sell!"
        : !game.staffed(5) ? "No Loader! Switch to Loader to restock. Only shipped orders earn sales."
        : "Stay on camera. A good pitch builds hype and brings in orders.");
  }
  if (game instanceof DailyShow && (pre || s.phase === "break"))
    director = "<label>DAILY SHOW</label>" + game.plan.day + " UTC<small>Up next · " + game.events[s.index] + "</small>";
  if (run && (pre || s.phase === "break"))
    director = "<label>TELETHON</label>Only live time counts. Hype drains at " + run.pressure.toFixed(1) +
      " extra per second.<small>Up next · " + run.event + "</small>";
  if (match && (pre || s.phase === "break"))
    director = "<label>TEAM " + teams[match.team] + "</label>Win viewers with a great pitch and a clean shot. More viewers bring more orders.";
  if (pre && r === 0 && game.canChooseTheme)
    director =
      "<label>TONIGHT’S LINE-UP</label>" +
      themes
        .map((n, i) =>
          button("say" + i, n, pad && i < 3 ? ["X", "Y", "B"][i] : i + 1, s.theme === i ? "yes" : ""),
        )
        .join("");
  if (pre && r === 0 && s.theme === 7) director += "<small>Empty shelves · Big trouble</small>";
  if (on && s.special && showLeft > 0)
    director =
      "<label>" +
      (s.special === "boost" ? "FLASH SALE ×2" : "CROWD BREAK") +
      "　·　" +
      showLeft +
      "s</label>" +
      (s.special === "boost" ? "Watch the phones!" : "Film the audience for hype");
  else if (on && !s.special && r === 0 && game.openingNight && !s.index)
    director = "<label>DIRECTOR</label>" +
      (s.beat === 5 || s.beat === 8 ? "You set the price. Compare the order rates. A good pitch earns trust."
        : game.wow && s.stage % 11 < 8 ? "Press " + k + " at NOW to demo the blender in close-up."
        : s.mood === 4 ? "The lid blew off! Laugh about it or bluff your way through."
        : s.answered ? "Vary your tone. A repeat loses its punch. Hype brings more orders."
        : "Read the crowd’s request. ★ suits this product. Silence slows orders.");
  else if (on && !s.special && r === 0)
    director =
      "<label>ONE PER SEGMENT</label>" +
      button("boost", "Double orders", pad ? "←" : "B") +
      button("break", "Crowd break", pad ? "→" : "N") +
      (run ? "<small>More calls or +10 hype?</small>" : "<small>More calls or a breather?</small>");
  if (r === 4 && s.rig)
    director =
      "<label>VIEWFINDER</label>" +
      (s.hostIn ? "✓ Host in frame" : "× Host out of shot") +
      "<br>" +
      (s.productIn ? "✓ Counter in frame" : "× Counter out of shot") +
      (s.special === "break" && showLeft > 0
        ? "<small>Audience shot • " + showLeft + "s</small>"
        : "<small>V　Full screen · E　Reframe</small>");
  if (on && s.muteUntil > s.time && r === 6) director = "<label>MIC CUT OUT</label>E　Restore the sound";
  if (pre && r > 0) director = "<label>DIRECTOR</label>" + roleTip(r, pad, s.studio === 0);
  const reports = updates(game, opts.full);
  html("station", on || s.boss ? meters(s) : "");
  html("reports", reports);
  html("director", lesson || (reports && !opts.full && s.role !== 0) ? "" : director);
  $("ui").classList.toggle("news", !!reports);
  $("ui").classList.toggle("editor", s.role === 0 && !!director);

  html(
    "finder",
    r === 4 && s.rig
      ? "<i></i><b>" +
          (s.rig.mode < 0 ? "FREE" : s.rig.mode === 3 ? "SCANDAL" : cuts[s.rig.mode].toUpperCase()) +
          "　" +
          Math.round(s.rig.fov) +
          "°</b>"
      : "",
  );
  $("ui").classList.toggle("tvonly", opts.full);
  $("tv").classList.toggle("big", opts.full);
  $("tv").classList.toggle("lens", r === 4 && !!s.rig);
  html(
    "channel",
    (opts.full ? "SHOPTACULAR!  •  " : "") +
      (on ? "● ON AIR · " : "PREVIEW · ") +
      (s.rig ? "HANDHELD" : s.close ? "CLOSE-UP" : s.cut === 2 ? "CAM 2" : "CAM 1"),
  );
  html("lower", p.name + "  •  $" + game.unitPrice.toFixed(2) + "  •  CALL 555-SHOP");
  $("price").hidden = !s.deal || !on;
  html("price", "$" + game.unitPrice.toFixed(2));
  html(
    "off",
    offAir ? "TECHNICAL DIFFICULTIES" : on || r === 4 ? "" : pre ? "PLEASE STAND BY" : "COMMERCIAL BREAK",
  );
  const tag = (a, h, name, cls = "") => {
    const [x, y] = stage.project(a, h);
    return '<div class="' + cls + '" style="left:' + x + "px;top:" + y + 'px">' + name + "</div>";
  };
  let tags = s.crew
    .map((a, i) =>
      !game.staffed(i) || (i >= 5 && !game.human(i))
        ? ""
        : net && game.human(i)
          ? tag(
              a,
              3.35,
              (r === i ? "YOU" : cleanName(roster.find((p) => p.id === s.humans[i])?.name)) + " · " + roles[i],
              "player" + s.humans[i] + (r === i ? " me" : ""),
            )
          : lesson && r !== i
            ? ""
            : tag(a, 3.35, (r === i ? "YOU" : "BOT") + " · " + roles[i], r === i ? "me" : ""),
    )
    .join("");

  const dest = game.destination(r);
  if (dest && dist(dest, s.crew[r]) > 1.65) tags += tag(dest, 1.3, "▼ " + (dest.kind || "HERE"), "target");
  if (s.visitor && !s.visitor.leaving) tags += tag(s.visitor, 3.8, "!　CUSTOMER", "complaint");
  if (s.crateEvent?.phase === "choice" || (s.crateEvent?.phase === "reroute" && !s.crateEvent.picked))
    tags += tag({ x: 7, z: -6.62 }, 3.34, "?　MYSTERY", "target");
  html("tags", tags);
  if (s.calls > phoneCount) {
    sound(533, 0.16, "triangle", 0.04);
    sound(633, 0.16, "triangle", 0.039, 0.12);
  }
  phoneCount = s.calls;
  if (s.camLoss > 0 && !hadLoss) sound(630, 0.15, "triangle");
  hadLoss = s.camLoss > 0;
  if (s.notice !== lastNote) {
    lastNote = s.notice;
    if (s.tip < 0 || s.notice === p.alert) sound(98, 0.45, "sawtooth", 0.045);
    else if (s.tip > 0) sound(550, 0.2);
  }
  if (s.money - lastMoney >= 500) {
    lastMoney = s.money;
    sound(880, 0.12, "triangle", 0.035);
  }
}
let elapsed = 0,
  prior = 0;
function update(dt) {
  if (!dialog.open) gamepad();
  if (screen === "play") {
    const down = (a, b) => Number(!!(keys[a] || keys[b]));
    const cam = game.s.role === 4;
    const input = {
      x: axis[0] + down("d", "ArrowRight") - down("a", "ArrowLeft"),
      z: axis[1] + down("s", "ArrowDown") - down("w", "ArrowUp"),
      grab: !!(trigger || keys.f),
      run: !!(dash || keys.Shift),
      pan: cam ? rightStick[0] + down("ArrowRight") - down("ArrowLeft") : 0,
      tilt: cam ? -rightStick[1] + down("ArrowUp") - down("ArrowDown") : 0,
      zoom: cam ? zoomStick + down("x") - down("z") : 0,
      pointer: cam ? pointer : null,
      to,
    };
    if (cam) {
      input.x = axis[0] + down("d") - down("a");
      input.z = axis[1] + down("s") - down("w");
      if (opts.full) {
        const yaw = game.s.rig?.yaw ?? Math.PI;
        const x = input.x,
          z = input.z;
        input.x = -Math.cos(yaw) * x - Math.sin(yaw) * z;
        input.z = Math.sin(yaw) * x - Math.cos(yaw) * z;
      }
    }
    if (to && game.s.role >= 0 && dist(game.s.crew[game.s.role], to) < 0.3) to = null;
    if (net) net.input(input);
    else elapsed += dt * (canAdjustSpeed() ? speed / 100 : 1);
    while (!net && elapsed >= 1 / 30) {
      game.tick(1 / 30, input);
      elapsed -= 1 / 30;
    }
    if (game.s.phase === "done") {
      jingle();
      if (game instanceof Rehearsal) {
        newPlayer = false;
        try {
          localStorage.setItem("channel34.rehearsed", "yes");
        } catch {}
      }
      if (game instanceof Telethon && !net) telethonBest.finish(game);
      else if (game instanceof DailyShow) dailyScores.finish(game);
      else if (!net) career.finish(game.s);
      menu("results");
      return;
    }
    const looks = net ? crewLooks(game.s, net.board.players)
      : wardrobe.look && !game.s.auto && !(game instanceof Rehearsal)
        ? { [game.s.role]: wardrobe.look } : null;
    stage.draw(game, opts, looks, voice.level);
    hud();
  } else if (screen === "title" && !document.hidden) {
    previewShow(dt);
  } else if (screen === "wardrobe" && stamp - prior >= 1000 / 30) {
    prior = stamp;
    stage.fitting($("model"), wardrobe.draft, wardrobe.turn, stamp / 1000, false, opts);
  } else if (screen === "daily" && Date.now() >= plan.expires) {
    menu("daily", selection);
  } else if (screen === "guide" && dirty) {
    dirty = false;
    stage.draw(teaser, { ...opts, quality: 0, detail: opts.quality, full: true });
    $("teaser").getContext("2d").drawImage(stage.canvas, 0, 0, 640, 360);
  }
}
// Sänk bilden i två steg om datorn inte hinner med. Eget val i menyn gäller före.
let pace = 0.016, slow = 0, chosen = false;
function protect(dt) {
  if (screen !== "play" || !opts.cinema || chosen || document.hidden) return;
  pace += (dt - pace) * 0.05;
  slow = pace > 0.05 ? slow + dt : 0;
  if (slow < 3) return;
  slow = 0;
  pace = 0.016;
  if (opts.quality > 0) opts.quality = 0;
  else opts.cinema = false;
}
function frame(now) {
  const dt = Math.min(0.35, (now - stamp) / 1000);
  stamp = now;
  update(test ? 0 : dt);
  protect(dt);
  requestAnimationFrame(frame);
}
let hadLoss = false,
  phoneCount = 0;
const still = matchMedia("(prefers-reduced-motion: reduce)");
let promo, airtime = 0, lastPicture = -1;
function previewShow(dt) {
  if (!still.matches) airtime += dt;
  if (lastPicture >= 0 && airtime - lastPicture < 1 / 15) return;
  lastPicture = airtime;
  // En egen stum sändning. Varken ljud, sparning eller spelur påverkas.
  const s = promo.s, cue = Math.floor(airtime / 4.5);
  const age = airtime % 4.5 + 0.25;
  s.time = 3.8 + airtime;
  s.ids[0] = Math.floor(cue / 2) % 3;
  s.choice = [7, 0, 3, 5, 6, 2][cue % 6];
  s.pitchKey = "tone" + s.choice;
  s.lastLine = { key: s.pitchKey, at: s.time - age };
  s.flash = cue % 2 ? Math.max(0, 1.1 - age) : 0;
  stage.draw(promo, { ...opts, quality: 0, detail: opts.quality, full: true });
  const preview = $("preview");
  preview.getContext("2d").drawImage(stage.canvas, 0, 0, preview.width, preview.height);
}
async function start() {
  await Promise.all([document.fonts.load("700 48px Barlow"), document.fonts.load("500 24px Barlow")]);
  stage = studio();
  game = new Show();
  promo = new Show(true, 1);
  promo.s.studio = 0;
  promo.s.stock = 1;
  promo.go();
  promo.s.answered = true;
  html("edition", "CHANNEL 34　 /　 V" + VERSION);
  const track = music.tracks[2];
  const songText = () =>
    ($("nowPlaying").textContent = track.paused
      ? "♫　SHOPTACULAR!　·　CLICK FOR MUSIC"
      : "♫　SHOPTACULAR!　·　TREBLO");
  track.onplaying = track.onpause = songText;
  menu(pin.length === 6 ? "door" : "title");
  update(0);
  $("load").textContent = "";
  if (test)
    window.pilot = {
      career,
      voice,
      music,
      get online() {
        return net;
      },
      get game() {
        return game;
      },
      act,
      advance: (n) => update(n),
      get screen() {
        return screen;
      },
      stage,
    };
  if (!test) requestAnimationFrame(frame);
}
start().catch((e) => {
  console.error(e);
  $("load").textContent = "CHANNEL OFFLINE • ENABLE WEBGL 2 AND RELOAD";
});

import { studio } from "./studio.js";
import { Show, products, roles, names, cuts, sounds, crowd, callers, replies } from "./game.js";
import { Career, levels, money, progress, bonusMet } from "./career.js";
import { office } from "./office.js";
const career = new Career();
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
const opts = { quality: 1, retro: true, field: true, sound: true, full: false };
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
// I den fristående filen körs samma simulering direkt i webbläsaren.
const network =
  location.protocol === "http:" && location.hostname === "127.0.0.1" && location.hash === "#studio";
let socket,
  control = true;
function send(packet) {
  if (socket?.readyState === 1) socket.send(JSON.stringify(packet));
}
function connect(mode) {
  const ws = (socket = new WebSocket("ws://" + location.host + "/studio"));
  ws.onopen = () => send({ join: mode });
  ws.onmessage = (e) => {
    if (ws !== socket) return;
    const msg = JSON.parse(e.data);
    control = msg.control;
    game.s = msg.s;
    game.shot.set(msg.s.cut);
  };
  ws.onclose = () => {
    if (ws === socket) {
      socket = null;
      menu("title");
      html("edition", "SIGNAL LOST • RECONNECT WITH QUICK SHOW");
    }
  };
}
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
  if (network && socket) {
    if (next === "pause" || next === "play") send({ pause: next === "pause" });
    if (next === "title" || next === "results") {
      if (next === "title") send({ quit: true });
      socket.close();
      socket = null;
    }
  }
  screen = next;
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
  let panel = "",
    title = "",
    info = "",
    description = "";
  const s = game.s,
    goals = game.goals;
  items = [];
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
    items = [
      ...(network
        ? []
        : [
            [
              "CAREER",
              "guide",
              "Channel 34　•　" + career.total + " / 15 stars　•　" + money(career.data.cash),
            ],
          ]),
      ["QUICK SHOW", "start", "Pilot episode  •  No career progress"],
      ...(network ? [] : [["THE OFFICE", "staff"]]),
      ["HOW TO PLAY", "help"],
      ["SETTINGS", "settings"],
      ["WATCH THE CREW", "auto", "Hands-off broadcast  •  All bots"],
    ];
  } else if (next === "pause") {
    title = "PAUSED";
    description = "CHANNEL 34  /  " + game.product.name;
    info =
      "<h2>TONIGHT’S TARGETS</h2>" +
      goals.map((v, i) => "<p><b>" + "★".repeat(i + 1) + "</b> " + dollars(v) + "</p>").join("") +
      "Current sales • " +
      dollars(s.money);
    if (s.career)
      info +=
        "<hr><h2>BONUS　+$500</h2>" +
        game.level.bonus +
        "　•　" +
        (s.level === 2 ? (bonusMet(s) ? "On track" : "Missed") : progress(s) + " / " + game.level.goal);
    items = [
      ["RESUME", "play"],
      ["HOW TO PLAY", "help"],
      ["SETTINGS", "settings"],
      ["END SHOW", "end"],
    ];
  } else if (next === "end") {
    title = "END THIS SHOW?";
    description = "CURRENT SALES WILL BE LOST";
    items = [
      ["KEEP PLAYING", "play"],
      ["END SHOW", "title"],
    ];
  } else if (next === "help") {
    title = "HOW TO PLAY";
    description = "EARN A STAR TO UNLOCK THE NEXT SHOW";
    info =
      "<h2>THE CAMERA DECIDES</h2><p><b>HOST</b> • Pick the line that fits the product. Hit " +
      (pad ? "A" : "E") +
      " during a close-up for a big demo. Stay in shot.</p><p><b>PROPS</b> • Follow the gold marker. Collect a box, prep it and bring it to the counter.</p><p><b>CLEANUP</b> • Sweep foam, grab toast and catch the vacuum. Mess and crew on TV cost hype every second.</p><p><b>CREW</b> • Hired bots cover jobs. Use 1–3 at Phones, Camera, Sound and Co-host. Load stock as Loader. Use ad breaks to clean up.</p>";
    items = [
      [pad ? "LEFT STICK" : "WASD / CLICK", "back", "Move  •  " + (pad ? "RT" : "Shift") + " to run"],
      [pad ? "X   Y   B" : "1   2   3", "back", "Choose a line"],
      [pad ? "A   /   LB  RB" : "E   /   TAB", "back", "Use or demo  /  Switch role"],
      ["BACK", "back"],
    ];
  } else if (next === "settings") {
    title = "SETTINGS";
    description = "CHANNEL 34  /  STUDIO CONTROLS";
    items = [
      ["QUALITY   ·   " + ["LOW", "MEDIUM", "HIGH"][opts.quality], "quality"],
      ...["retro", "field", "sound"].map((k, i) => [
        ["RETRO TV", "CAMERA FIELD", "SOUND"][i] + "   ·   " + (opts[k] ? "ON" : "OFF"),
        k,
      ]),
      ["BACK", "back"],
    ];
    info =
      "<h2>STUDIO MONITOR</h2><p>Low turns off shadows. High renders the studio at full resolution.</p><p>Camera field marks the floor visible to the audience.</p><p>Retro TV adds a vignette and scan lines. Sound includes studio cues and jingles.</p>";
  } else if (next === "results") {
    title = "THAT’S A WRAP!";
    description = "CHANNEL 34  /  LATE NIGHT DEALS";
    const stars = goals.filter((v) => Math.round(s.money) >= v).length;
    if (s.career) description = game.level.name.toUpperCase() + "　/　CHANNEL 34";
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
      (stars === 3 ? "★ Prime-time material!" : "Next star at " + dollars(goals[stars]));
    if (s.sale) info += "<p>OOPS SALE included　" + money(s.sale) + "</p>";
    if (s.career && career.receipt) {
      const bill = career.receipt;
      info +=
        "<hr><h2>CHANNEL ACCOUNT</h2>12% share " +
        money(bill.share) +
        "　•　Bonus " +
        money(bill.bonus) +
        "　•　Payroll −" +
        money(bill.salary) +
        "<br><b>Net " +
        money(bill.profit) +
        "　 /　 Balance " +
        money(career.data.cash) +
        "</b>";
      panel =
        '<div style="position:absolute;left:110px;top:370px;font-size:29px">' +
        (bill.unlocked
          ? "★ UNLOCKED　" + levels[s.level + 1].name
          : stars && s.level === 4
            ? "★ CHANNEL 34 COMPLETE!"
            : bill.record
              ? "NEW PERSONAL BEST"
              : "SHOW COMPLETE") +
        "<small>" +
        career.status +
        "</small></div>";
    }
    panel +=
      '<div style="position:absolute;left:110px;top:230px;font-size:80px;color:var(--y)">' +
      ("★".repeat(stars) + "☆".repeat(3 - stars)) +
      "  " +
      dollars(s.money) +
      "</div>";
    items = [
      ...(s.career
        ? [
            ["TV GUIDE", "guide"],
            ["THE OFFICE", "staff"],
            ["REPLAY", "replay"],
          ]
        : [["REPLAY", s.auto ? "auto" : "start"]]),
      ["MAIN MENU", "title"],
    ];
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
function act(a) {
  if (!stage) return;
  if (!audio && !test && window.AudioContext) audio = new AudioContext();
  if (audio?.state === "suspended") audio.resume();
  sound(295, 0.1, "sine", 0.065);
  if (a === "guide" || a === "staff") {
    feedback = "";
    menu(a, a === "guide" ? -1 : 0);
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
    const i = +a.slice(-1),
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
  if (["start", "auto", "careerStart", "replay"].includes(a)) {
    if (a === "replay") {
      career.data.selected = game.s.level;
      career.save();
    }
    game = new Show(
      a === "auto",
      test ? 1 : undefined,
      a === "careerStart" || a === "replay" ? career.start() : null,
    );
    elapsed = 0;
    audioMark = 0;
    lastMoney = 0;
    lastNote = "";
    menu("play");
    if (network) connect(a);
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
        results: game.s.career ? "guide" : "title",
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
  if (["quality", "retro", "sound", "field"].includes(a)) {
    opts[a] = a === "quality" ? (opts[a] + 1) % 3 : !opts[a];
    $("wrap").classList.toggle("retro", opts.retro);
    menu(
      "settings",
      items.findIndex((i) => i[1] === a),
    );
    return;
  }
  if (["play", "pause", "help", "settings", "end", "title", "results"].includes(a)) {
    menu(a);
    return;
  }
  if (screen !== "play") return;
  const s = game.s;
  if (a === "use" && pad && s.phase === "prep" && s.ready && s.role === 0) a = "skip";
  if (a === "tv") opts.full = !opts.full;
  if (a.startsWith("role")) to = null;
  if (a === "skip") jingle();
  if (network) send({ action: a });
  else game.command(a);
}
function key(k) {
  if (k === "Escape") return act("escape");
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
    if (screen !== "help" && ["ArrowDown", "ArrowUp", "w", "s"].includes(k)) {
      selection = (selection + (["ArrowDown", "s"].includes(k) ? 1 : -1) + items.length) % items.length;
      Array.from($("nav").children).forEach((b, i) => b.classList.toggle("sel", selection === i));
      sound(225, 0.07);
    }
    return;
  }
  const s = game.s;
  if (k === "Tab" || k === "[") return act("role" + ((s.role + (k === "[" ? 7 : 1)) % 8));
  if ("123".includes(k)) return act("say" + (Number(k) - 1));
  if (["e", " ", "Enter"].includes(k))
    return act(s.phase === "prep" && s.ready && k === "Enter" ? "skip" : "use");
  if (k === "q") act("drop");
  if (k === "o") act("sale");
  if (k === "g" && s.phase === "prep" && s.ready) act("skip");
  if (k === "v") act("tv");
  if ("wasd".includes(k) || k.startsWith("Arrow")) to = null;
}
window.onkeydown = (e) => {
  if (!stage || e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (["Tab", " ", "Enter", "ArrowDown", "ArrowUp"].includes(k)) e.preventDefault();
  keys[k] = true;
  if (e.repeat) return;
  if (pad) {
    pad = false;
    if (screen !== "play") menu(screen, selection);
  }
  key(k);
};
window.onkeyup = (e) => (keys[e.key.length === 1 ? e.key.toLowerCase() : e.key] = false);
window.onblur = () => {
  keys = {};
  if (screen === "play" && !test) menu("pause");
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
function gamepad() {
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
  dash = b[7];
  if (!pad && (b.some(Boolean) || axis.some(Boolean))) {
    pad = true;
    if (screen !== "play") menu(screen, selection);
  }
  if (axis.some(Boolean)) to = null;
  const bindings =
    screen === "play"
      ? ["e", "3", "1", "2", "[", "Tab", "q", null, "v", "Escape", null, null, "g", "o", null, null]
      : [
          "Enter",
          "Escape",
          null,
          null,
          null,
          null,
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
    k = pad ? "A" : "E";
  html(
    "clock",
    "<b>" +
      (on ? "● LIVE" : s.black ? "OFF AIR" : pre ? "PREP" : "AD BREAK") +
      "</b><i>" +
      time(s.black || s.left) +
      "</i><span>SEGMENT " +
      (s.index + 1) +
      " / 3</span>" +
      button("escape", "Ⅱ"),
  );
  html("score", Math.ceil(s.hype));
  $("meter").firstElementChild.style.width = s.hype + "%";
  html("loss", s.camLoss ? "−" + s.camLoss.toFixed(1) + "/s " + (s.dirt ? "MESS" : "CREW") + " IN SHOT" : "");
  html(
    "msg",
    network && !control
      ? "STUDIO MONITOR • SPECTATING"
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
  html(
    "sales",
    "SALES<strong>" + dollars(s.money) + "</strong>" + s.orders + " orders · " + s.calls + " calls waiting",
  );
  html(
    "roles",
    roles
      .map((role, i) => button("role" + i, role, "", r === i ? "active" : game.staffed(i) ? "" : "vacant"))
      .join(""),
  );
  const goal = game.goals.find((v) => v > Math.round(s.money));
  html(
    "event",
    s.outage > 0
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
    "<b>CREW TASKS</b>" +
      (s.mess.length
        ? s.mess
            .map((m) => m.kind)
            .filter((t, i, l) => l.indexOf(t) === i)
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
      (s.supply ? "Stock " + s.supply : "<em>Restock!</em>") +
      " · OOPS " +
      s.boxes +
      " · Crowd " +
      Math.round(s.audience) +
      "<br>★ " +
      (goal ? "Reach " + dollars(goal) : "All goals met!"),
  );
  let label = roles[r] || "ALL BOTS",
    body = "";
  if (r === 0 && on) {
    label += " · " + game.cue.title + " · " + Math.ceil(11 - (s.stage % 11)) + "s";
    body = game
      .options()
      .map((line, i) =>
        button(
          "say" + i,
          line,
          pad ? ["X", "Y", "B"][i] : i + 1,
          s.answered && i === s.answer ? "yes" : s.choice === i ? "no" : "",
        ),
      )
      .join("");
    if (s.answered) body = body.replaceAll("<button ", "<button disabled ");
    if (game.wow)
      body += button("use", p.wow + (s.close ? " · NOW!" : " · wait for close-up"), k, s.close ? "yes" : "");
  } else if (r === 1 || r === 2 || r === 5) {
    const t = r === 1 ? game.prep : r === 5 ? game.freight : game.target;
    body = t
      ? "<p>Follow the gold ring · " +
        dist(t, s.crew[r]).toFixed(1) +
        " m</p>" +
        button("use", t.title || names[t.kind], k, dist(t, s.crew[r]) < 1.65 ? "yes" : "")
      : "<p>All clear. Switch to Host or stay ready.</p>";
  } else if ([3, 4, 6, 7].includes(r)) {
    const controls = (list) =>
      list.map((line, i) => button("say" + i, line, pad ? ["X", "Y", "B"][i] : i + 1)).join("");
    if (!on) body = "<p>Stand by. Your station goes live with the show.</p>";
    else if (r === 3)
      body = s.calls
        ? "<p>“" + callers[s.caller] + "”　•　" + s.calls + " waiting</p>" + controls(replies)
        : "<p>Lines clear　•　" +
          s.picked +
          " calls handled</p><small>Next caller in " +
          Math.ceil(s.nextCall - s.stage) +
          "s</small>";
    else if (r === 4)
      body =
        "<p>Director wants: " +
        cuts[game.desired] +
        "</p>" +
        controls(cuts.map((t, i) => t + (s.cut === i ? "　• LIVE" : "")));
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
          (beat < 2 ? "Get ready" : beat < 8 ? "NOW!" : "Late") +
          "</p>" +
          controls(choices);
      if (isSound && s.outage > 0) body = button("use", "Reset the breaker", k, "yes") + body;
    }
  } else
    body =
      "<p>" +
      (s.auto
        ? "Take a role at any time."
        : s.black
          ? "Stand by for the signal."
          : pre
            ? "Stay on stage. Pick the best pitch with " + (pad ? "X, Y or B." : "1, 2 or 3.")
            : "Next up · " + p.name) +
      "</p>";
  if (pre)
    body += s.ready
      ? button("skip", "GO LIVE", pad ? "↑" : "ENTER", "yes")
      : "<p>Preparing " + p.name + "…</p>";
  html("choices", "<label>" + label + "</label>" + body);
  html(
    "foot",
    pad
      ? "STICK  Move　 A  Use　 LB / RB  Role　 VIEW  TV　 MENU  Pause"
      : "WASD  Move　 SHIFT  Run　 E  Use　 TAB  Role　 V  TV　 ESC  Pause",
  );
  $("ui").classList.toggle("tvonly", opts.full);
  $("tv").classList.toggle("big", opts.full);
  html(
    "channel",
    (opts.full ? "SHOPTACULAR!  •  " : "") +
      "● ON AIR · " +
      (s.close ? "CLOSE-UP" : s.cut === 2 ? "CAM 2" : "CAM 1"),
  );
  html("lower", p.name + "  •  $" + p.price + "  •  CALL 555-SHOP");
  $("price").hidden = s.beat < 8;
  html("price", "$" + p.price);
  html("off", on ? "" : s.black ? "TECHNICAL DIFFICULTIES" : pre ? "PLEASE STAND BY" : "COMMERCIAL BREAK");
  const tag = (a, h, name, cls = "") => {
    const [x, y] = stage.project(a, h);
    return '<div class="' + cls + '" style="left:' + x + "px;top:" + y + 'px">' + name + "</div>";
  };
  let tags = s.crew
    .map((a, i) =>
      !game.staffed(i) || (i >= 5 && i !== r)
        ? ""
        : tag(a, 3.35, (r === i ? "P1" : "BOT") + " · " + roles[i], r === i ? "me" : ""),
    )
    .join("");

  const dest = r === 1 ? game.prep : r === 2 ? game.target : r === 5 ? game.freight : null;
  if (dest && dist(dest, s.crew[r]) > 1.65) tags += tag(dest, 1.3, "▼ " + (dest.kind || "HERE"), "target");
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
  gamepad();
  if (screen === "play") {
    const down = (a, b) => Number(!!(keys[a] || keys[b]));
    const input = {
      x: axis[0] + down("d", "ArrowRight") - down("a", "ArrowLeft"),
      z: axis[1] + down("s", "ArrowDown") - down("w", "ArrowUp"),
      run: dash || keys.Shift,
      to,
    };
    if (to && game.s.role >= 0 && dist(game.s.crew[game.s.role], to) < 0.3) to = null;
    if (network) send(input);
    else elapsed += dt;
    while (elapsed >= 1 / 30) {
      game.tick(1 / 30, input);
      elapsed -= 1 / 30;
    }
    if (game.s.phase === "done") {
      jingle();
      if (!network) career.finish(game.s);
      menu("results");
      return;
    }
    stage.draw(game, opts);
    hud();
  } else if (screen === "guide" && dirty) {
    dirty = false;
    stage.draw(teaser, { ...opts, quality: 0, full: true });
    $("teaser").getContext("2d").drawImage(stage.canvas, 0, 0, 640, 360);
  } else if (screen === "title" && (dirty || stamp - prior > 100)) {
    prior = stamp;
    dirty = false;
    demo.s.time = stamp * 0.001;
    demo.s.flash = 0.2;
    stage.draw(demo, { ...opts, quality: 0, full: true });
    const c = $("preview").getContext("2d");
    c.drawImage(stage.canvas, 0, 0, 496, 279);
  }
}
function frame(now) {
  const dt = Math.min(0.35, (now - stamp) / 1000);
  stamp = now;
  update(test ? 0 : dt);
  requestAnimationFrame(frame);
}
let demo,
  hadLoss = false,
  phoneCount = 0;
async function start() {
  await Promise.all([document.fonts.load("700 48px Barlow"), document.fonts.load("500 24px Barlow")]);
  stage = studio();
  game = new Show();
  demo = new Show(true, 1);
  demo.s.stock = 1;
  demo.go();
  html(
    "edition",
    "CHANNEL 34   /   LATE NIGHT DEALS   •   V" + VERSION + (network ? "  /  LOCAL SERVER" : ""),
  );
  menu("title");
  update(0);
  $("load").textContent = "";
  if (test)
    window.pilot = {
      career,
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

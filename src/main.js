import { studio } from "./studio.js";
import { Show, products, roles, names, goals } from "./game.js";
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
    game.shot.set(msg.s.close);
  };
  ws.onclose = () => {
    if (ws === socket) {
      socket = null;
      menu("title");
      html("edition", "SIGNAL LOST • RECONNECT WITH GO LIVE");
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
  const s = game.s;
  items = [];
  if (next === "title") {
    items = [
      ["GO LIVE", "start", "Channel 34  •  Solo with crew bots"],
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
    description = "SELL $15,000 TO EARN YOUR FIRST STAR";
    info =
      "<h2>THE CAMERA DECIDES</h2><p><b>HOST</b> • Pick the line that fits the product. Hit " +
      (pad ? "A" : "E") +
      " during a close-up for a big demo. Stay in shot.</p><p><b>PROPS</b> • Follow the gold marker. Collect a box, prep it and bring it to the counter.</p><p><b>CLEANUP</b> • Sweep foam, grab toast and catch the vacuum. Mess and crew on TV cost hype every second.</p><p><b>CREW</b> • Bots cover the other jobs. Swap any time. Use ad breaks to clean up.</p>";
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
    const stars = goals.filter((v) => s.money >= v).length;
    info =
      "<h2>SALES BY SEGMENT</h2>" +
      products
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
    panel =
      '<div style="position:absolute;left:110px;top:230px;font-size:80px;color:var(--y)">' +
      ("★".repeat(stars) + "☆".repeat(3 - stars)) +
      "  " +
      dollars(s.money) +
      "</div>";
    items = [
      ["REPLAY", s.auto ? "auto" : "start"],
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
function act(a) {
  if (!stage) return;
  if (!audio && !test && window.AudioContext) audio = new AudioContext();
  if (audio?.state === "suspended") audio.resume();
  sound(295, 0.1, "sine", 0.065);
  if (a === "start" || a === "auto") {
    game = new Show(a === "auto", test ? 1 : undefined);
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
      { play: "pause", pause: "play", end: "pause", help: back, settings: back, results: "title" }[screen] ||
      "title";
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
  if (a === "use" && pad && s.phase === "prep" && s.ready) a = "skip";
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
    if (screen !== "help" && ["ArrowDown", "ArrowUp", "w", "s"].includes(k)) {
      selection = (selection + (["ArrowDown", "s"].includes(k) ? 1 : -1) + items.length) % items.length;
      Array.from($("nav").children).forEach((b, i) => b.classList.toggle("sel", selection === i));
      sound(225, 0.07);
    }
    return;
  }
  const s = game.s;
  if (k === "Tab" || k === "[") return act("role" + ((s.role + (k === "[" ? 2 : 1)) % 3));
  if ("123".includes(k)) return act("say" + (Number(k) - 1));
  if (["e", " ", "Enter"].includes(k))
    return act(s.phase === "prep" && s.ready && k === "Enter" ? "skip" : "use");
  if (k === "q") act("drop");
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
      ? ["e", "3", "1", "2", "[", "Tab", "q", null, "v", "Escape", null, null, null, null, null, null]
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
      .slice(0, 3)
      .map((role, i) => button("role" + i, role, "", r === i ? "active" : ""))
      .join(""),
  );
  const goal = goals.find((v) => v > s.money);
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
  } else if (r === 1 || r === 2) {
    const t = r === 1 ? game.prep : game.target;
    body = t
      ? "<p>Follow the gold ring · " +
        dist(t, s.crew[r]).toFixed(1) +
        " m</p>" +
        button("use", t.title || names[t.kind], k, dist(t, s.crew[r]) < 1.65 ? "yes" : "")
      : "<p>All clear. Switch to Host or stay ready.</p>";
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
      ? button("skip", "GO LIVE", pad ? "A" : "ENTER", "yes")
      : "<p>Props is preparing the blender…</p>";
  html("choices", "<label>" + label + "</label>" + body);
  html(
    "foot",
    pad
      ? "STICK  Move　 A  Use　 LB / RB  Role　 VIEW  TV　 MENU  Pause"
      : "WASD  Move　 SHIFT  Run　 E  Use　 TAB  Role　 V  TV　 ESC  Pause",
  );
  $("ui").classList.toggle("tvonly", opts.full);
  $("tv").classList.toggle("big", opts.full);
  html("channel", (opts.full ? "SHOPTACULAR!  •  " : "") + "● ON AIR · " + (s.close ? "CLOSE-UP" : "CAM 1"));
  html("lower", p.name + "  •  $" + p.price + "  •  CALL 555-SHOP");
  $("price").hidden = s.beat < 8;
  html("price", "$" + p.price);
  html("off", on ? "" : s.black ? "TECHNICAL DIFFICULTIES" : pre ? "PLEASE STAND BY" : "COMMERCIAL BREAK");
  const tag = (a, h, name, cls = "") => {
    const [x, y] = stage.project(a, h);
    return '<div class="' + cls + '" style="left:' + x + "px;top:" + y + 'px">' + name + "</div>";
  };
  let tags = s.crew
    .map((a, i) => tag(a, 3.35, (r === i ? "P1" : "BOT") + " · " + roles[i], r === i ? "me" : ""))
    .join("");
  tags += tag({ x: 5, z: -3.35 }, 3, "SARA · PHONES") + tag({ x: -3.4, z: 6 }, 3, "BOT · CAM");
  const dest = r === 1 ? game.prep : r === 2 ? game.target : null;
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
      menu("results");
      return;
    }
    stage.draw(game, opts);
    hud();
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
  html("edition", "CHANNEL 34   /   PILOT SHOW   •   V" + VERSION + (network ? "  /  LOCAL SERVER" : ""));
  menu("title");
  update(0);
  $("load").textContent = "";
  if (test)
    window.pilot = {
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
  requestAnimationFrame(frame);
}
start().catch((e) => {
  console.error(e);
  $("load").textContent = "CHANNEL OFFLINE • ENABLE WEBGL 2 AND RELOAD";
});

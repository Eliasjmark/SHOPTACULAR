// Startmenyns liv: takt från menylåten, konfetti, ljuskedjor, nyhetsrad och personal som springer förbi.
import beat from "./beat.json";

const pulses = Uint8Array.from(atob(beat.pulse), (c) => c.charCodeAt(0));
const colors = ["#f2c14e", "#d9341c", "#2a7f7a", "#ffe9c7", "#e86a33", "#7fc8c0"];
const tags = ["$", "★", "%", "!"];
const still = matchMedia("(prefers-reduced-motion: reduce)");

export function titleFx(root, track, products) {
  const $ = (q) => root.querySelector(q);
  // Loggan delas upp i bokstäver så att vågen kan gå genom ordet.
  const logo = $(".logo");
  logo.innerHTML = [...logo.textContent]
    .map((ch, i) => '<span style="--i:' + i + '">' + ch + "</span>")
    .join("");
  const deals = products
    .map((p) => p.name + "  <b>$" + p.price.toFixed(2) + "</b>")
    .concat(["CALL NOW  ·  1-800-SHOP-34", "OPERATORS ARE STANDING BY", "TONIGHT ONLY ON CHANNEL 34"]);
  for (let i = deals.length - 1; i > 0; i--) {
    const j = (i * 7 + 3) % (i + 1);
    [deals[i], deals[j]] = [deals[j], deals[i]];
  }
  const line = deals.map((d) => "<span>" + d + "</span>").join("<i>★</i>");
  $(".ticker div").innerHTML = line + "<i>★</i>" + line + "<i>★</i>";

  const canvas = $("#confetti"),
    c = canvas.getContext("2d"),
    bits = [],
    star = $(".star"),
    poses = [...root.querySelectorAll(".pose")],
    crew = [...root.querySelectorAll(".cameo")];
  let level = 0,
    last = 0,
    clock = 0,
    nextPose = 5,
    nextCameo = 3,
    cameo = null,
    pose = 0,
    mx = 0,
    my = 0,
    tx = 0,
    ty = 0;

  function spawn(x, y, n, speed = 1, spread = Math.PI * 2, up = 0) {
    for (let i = 0; i < n && bits.length < 320; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * spread,
        v = (180 + Math.random() * 520) * speed;
      bits.push({
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - up,
        r: Math.random() * 6,
        spin: (Math.random() - 0.5) * 14,
        w: 9 + Math.random() * 10,
        h: 5 + Math.random() * 7,
        color: colors[(Math.random() * colors.length) | 0],
        tag: Math.random() < 0.09 ? tags[(Math.random() * tags.length) | 0] : "",
        life: 3 + Math.random() * 2.5,
        flutter: Math.random() * 6,
      });
    }
  }
  function drift() {
    // Ett lugnt regn ovanifrån mellan smällarna.
    bits.push({
      x: Math.random() * 1920,
      y: -20,
      vx: (Math.random() - 0.5) * 40,
      vy: 60 + Math.random() * 70,
      r: Math.random() * 6,
      spin: (Math.random() - 0.5) * 5,
      w: 8 + Math.random() * 9,
      h: 5 + Math.random() * 5,
      color: colors[(Math.random() * colors.length) | 0],
      tag: Math.random() < 0.12 ? tags[(Math.random() * tags.length) | 0] : "",
      life: 14,
      flutter: Math.random() * 6,
    });
  }
  function draw(dt) {
    c.clearRect(0, 0, 1920, 1080);
    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i];
      b.life -= dt;
      b.vy += 340 * dt;
      b.vx *= 1 - 1.6 * dt;
      b.vy = Math.min(b.vy, 150);
      b.flutter += dt * 5;
      b.x += (b.vx + Math.sin(b.flutter) * 35) * dt;
      b.y += b.vy * dt;
      b.r += b.spin * dt;
      if (b.life <= 0 || b.y > 1100) {
        bits.splice(i, 1);
        continue;
      }
      c.save();
      c.globalAlpha = Math.min(1, b.life * 1.5);
      c.translate(b.x, b.y);
      c.rotate(b.r);
      c.fillStyle = b.color;
      if (b.tag) {
        c.font = "700 34px Barlow";
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillStyle = "#3a2618";
        c.fillText(b.tag, 2, 2);
        c.fillStyle = b.color;
        c.fillText(b.tag, 0, 0);
      } else {
        c.scale(1, Math.cos(b.flutter * 1.7));
        c.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
      }
      c.restore();
    }
  }
  function runCameo() {
    const who = crew[(Math.random() * crew.length) | 0];
    const kind = Math.random() < 0.5 ? "run" : "peek";
    const dir = Math.random() < 0.5 ? 1 : -1;
    who.className = "cameo " + kind + (dir < 0 ? " back" : "");
    cameo = { who, kind, t: 0, dir, length: kind === "run" ? 3.4 : 3.2, x: 700 + Math.random() * 80 };
  }
  function moveCameo(dt) {
    if (!cameo) return;
    const k = cameo,
      p = (k.t += dt) / k.length;
    if (p >= 1) {
      k.who.className = "cameo";
      cameo = null;
      return;
    }
    let x, y, rot;
    if (k.kind === "run") {
      // Springer över golvet bakom stjärnorna med små skutt.
      x = k.dir > 0 ? -260 + p * 2440 : 2180 - p * 2440;
      y = -Math.abs(Math.sin(k.t * 11)) * 34;
      rot = Math.sin(k.t * 11) * 6 * k.dir;
    } else {
      // Tittar upp nere vid kanten, vinkar och försvinner igen.
      const rise = Math.min(1, p * 5, (1 - p) * 5);
      x = k.x;
      y = 300 - (1 - (1 - rise) ** 3) * 300;
      rot = Math.sin(k.t * 4) * 5;
    }
    k.who.style.transform =
      "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px) rotate(" + rot.toFixed(2) + "deg)" +
      (k.dir < 0 ? " scaleX(-1)" : "");
  }
  window.addEventListener("pointermove", (e) => {
    mx = e.clientX / innerWidth - 0.5;
    my = e.clientY / innerHeight - 0.5;
  });
  return {
    // Kallas när menyn visas. Allt börjar om med en smäll från loggan.
    enter() {
      root.classList.remove("live");
      void root.offsetWidth;
      root.classList.add("live");
      bits.length = 0;
      for (let i = 0; i < 40; i++) {
        drift();
        bits[bits.length - 1].y = Math.random() * 1080;
      }
      setTimeout(() => spawn(560, 180, 120, 1.25, Math.PI * 1.4, 150), 450);
    },
    burst(x, y) {
      spawn(x, y, 26, 0.7, Math.PI * 1.2);
    },
    frame(now, dt) {
      if (still.matches) {
        root.style.setProperty("--beat", "0");
        c.clearRect(0, 0, 1920, 1080);
        return;
      }
      clock += dt;
      // Med musik följer pulsen låten. Utan musik slår studion en lugnare takt på 81 bpm.
      let hit;
      if (!track.paused && track.volume > 0) {
        const i = Math.floor(track.currentTime * beat.fps);
        hit = (pulses[i % pulses.length] || 0) / 255;
      } else hit = Math.max(0, 1 - ((now / 1000) * (80.75 / 60)) % 1 * 4.5) * 0.55;
      level = Math.max(hit, level - dt * 3.2);
      root.style.setProperty("--beat", level.toFixed(3));
      if (hit > 0.82 && now - last > 380 && !track.paused) {
        last = now;
        spawn(200 + Math.random() * 1500, 140 + Math.random() * 80, 10, 0.55);
      }
      tx += (mx - tx) * Math.min(1, dt * 4);
      ty += (my - ty) * Math.min(1, dt * 4);
      root.style.setProperty("--mx", tx.toFixed(4));
      root.style.setProperty("--my", ty.toFixed(4));
      if (Math.random() < dt * 5) drift();
      if ((nextPose -= dt) < 0 && poses.length) {
        // Stjärnan byter pose med ett litet hopp.
        nextPose = 4 + Math.random() * 3;
        pose = (pose + 1) % poses.length;
        star.classList.remove("hop");
        void star.offsetWidth;
        star.classList.add("hop");
        setTimeout(() => poses.forEach((p, i) => (p.hidden = i !== pose)), 160);
      }
      if (!cameo && (nextCameo -= dt) < 0) {
        nextCameo = 5 + Math.random() * 6;
        runCameo();
      }
      moveCameo(dt);
      draw(dt);
    },
  };
}

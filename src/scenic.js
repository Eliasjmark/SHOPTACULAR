import * as T from "../lib/three.module.js";

// Måla dekor och djup i ett fåtal återanvändbara ytor. Alla koordinater
// hör till kulisserna. Inga nya hinder för kameran eller personalen.
function print(width, height, paint) {
  const page = document.createElement("canvas");
  page.width = width;
  page.height = height;
  const pen = page.getContext("2d");
  paint(pen, width, height);
  const texture = new T.CanvasTexture(page);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
function disc(g, x, y, radius, color) {
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, radius, 0, Math.PI * 2);
  g.fill();
}

function planks(g, w, h) {
  // Samma ådring vid varje start och på alla datorer.
  let seed = 1974;
  const random = () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
  g.fillStyle = "#48241b";
  g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 48) {
    for (let x = -random() * 280; x < w; x += 310) {
      g.fillStyle = ["#995834", "#915334", "#9d603d", "#975936"][Math.floor(random() * 4)];
      g.fillRect(x, y, 309, 47);
      g.fillStyle = "#ffca7030";
      g.fillRect(x, y, 309, 2);
      for (let j = 0; j < 9; j++) {
        const a = x + random() * 190, b = y + 6 + random() * 36;
        g.fillStyle = j % 3 ? "#32171019" : "#ffbc681f";
        g.beginPath();
        g.ellipse(a + 56, b, 13 + random() * 42, 0.9, 0, 0, Math.PI * 2);
        g.fill();
      }
      for (const t of [9, 38]) disc(g, x + 7, y + t, 1.8, "#51211788");
    }
  }
  const shade = g.createRadialGradient(w / 2, h / 2, 200, w / 2, h / 2, 850);
  shade.addColorStop(0, "#260e0800");
  shade.addColorStop(1, "#260e0899");
  g.fillStyle = shade;
  g.fillRect(0, 0, w, h);
}

const inks = ["#7a2a19", "#dd4b21", "#ff9d29", "#ffdc76", "#fff1bd"];
function deck(g, w, h) {
  g.fillStyle = "#fbc057";
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 44; i++) {
    g.beginPath();
    g.moveTo(768, 184);
    g.arc(768, 184, 900, i * Math.PI / 22, (i + 0.5) * Math.PI / 22);
    g.fillStyle = "#ffdb714b";
    g.fill();
  }
  for (const [i, color] of inks.entries()) {
    g.strokeStyle = color;
    g.lineWidth = 9;
    g.beginPath();
    g.roundRect(5 + 9 * i, 5 + 9 * i, w - 10 - 18 * i, h - 10 - 18 * i, 95 - 9 * i);
    g.stroke();
  }
  for (const x of [115, w - 115]) {
    for (const y of [142, 256, 370]) {
      disc(g, x, y, 34, "#e69232");
      disc(g, x, y, 22, "#fcd16d");
    }
  }
}

function counter(g, w, h) {
  g.fillStyle = "#572b20";
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < w; i += 22) {
    g.fillStyle = i % 44 ? "#893b1c" : "#9b4524";
    g.fillRect(i, 0, 19, h);
  }
  for (const [i, color] of ["#cc341a", "#f86928", "#f9ad33", "#ffe587", "#fff4c9"].entries()) {
    const y = 69 + i * 31;
    g.lineWidth = 32;
    g.strokeStyle = color;
    g.beginPath();
    g.moveTo(0, y);
    g.bezierCurveTo(295, y, 220, y + 74, 512, y + 74);
    g.bezierCurveTo(804, y + 74, 729, y, 1024, y);
    g.stroke();
  }
  for (const [i, color] of ["#512215", "#ffb932", "#ffe8a6", "#134746", "#237974"].entries())
    disc(g, 512, 157, 150 - i * 10, color);
  g.textAlign = "center";
  g.fillStyle = "#ffefc3";
  g.font = "bold 30px Barlow, sans-serif";
  g.fillText("CHANNEL", 512, 115);
  g.font = "italic 700 150px Barlow, sans-serif";
  g.fillStyle = "#553021";
  g.fillText("34", 508, 231);
  g.fillStyle = "#ffcc58";
  g.fillText("34", 504, 225);
  for (const x of [38, 986])
    for (const y of [39, 259]) {
      disc(g, x, y, 13, "#48291f");
      disc(g, x, y - 2, 9, "#ffdb7e");
    }
}

export function paintSet(scene, M, mat, floor, stage) {
  floor.material.color.setHex(0xffffff);
  floor.material.map = print(1536, 1056, planks);
  stage.material.color.setHex(0xffffff);
  stage.material.map = print(1536, 512, deck);
  const front = new T.MeshBasicMaterial({ map: print(1024, 320, counter) });
  const face = M(new T.PlaneGeometry(3.2, 0.99), front, 0.6, 0.902, 1.083, scene, { cast: false });
  for (const [y, color, h] of [[1.4, 0x692d19, 0.07], [1.435, 0xffedb5, 0.026], [0.435, 0x522318, 0.065]]) {
    M(new T.BoxGeometry(3.41, h, 1.26), mat(color), 0.6, y, 0.5);
  }
  // Vridskiva med mörk gummikant, mässingslist och blank ovansida.
  for (const [y, color, r] of [[1.491, 0x49261e, 0.64], [1.518, 0xffb33e, 0.625], [1.545, 0xffedc4, 0.603]])
    M(new T.CylinderGeometry(r, r, 0.028, 48), mat(color), 0.9, y, 0.5);
  return face;
}

// Tre produkter som syns i premiären får mekaniska detaljer i närbild.
export function appliances(M, mat, blender, lid, toaster, robot) {
  const cream = mat(0xffedc1), gold = mat(0xf6ad30), dark = mat(0x34201d);
  const chrome = mat(0xb9c9b0), red = mat(0xdf331c), glow = mat(0xafffee, { basic: true });
  const lamp = mat(0xffed85, { basic: true }), pink = mat(0xffb8b2, { basic: true });
  const post = (group, m, x, y, z, r, h) => M(new T.CylinderGeometry(r, r, h, 24), m, x, y, z, group);
  const control = (group, m, x, y, z, r, h) => {
    const dial = post(group, m, x, y, z, r, h);
    dial.rotation.x = Math.PI / 2;
    return dial;
  };
  const block = (group, m, x, y, z, w, h, d) => M(new T.BoxGeometry(w, h, d), m, x, y, z, group);
  const ball = new T.SphereGeometry(1, 10, 8);
  const oval = (group, m, x, y, z, w, h, d) => {
    const o = M(ball, m, x, y, z, group, { cast: false });
    o.scale.set(w, h, d);
    return o;
  };
  // Mixer med bakelithandtag, mätskala, vred och en bubbla för varje hastighet.
  block(blender, dark, 0, 0.036, 0, 0.536, 0.057, 0.54);
  block(blender, chrome, 0, 0.325, 0, 0.53, 0.05, 0.53);
  post(blender, dark, 0, 0.363, 0, 0.251, 0.04);
  const handle = new T.CatmullRomCurve3([
    [0.225, 0.959, 0], [0.39, 0.935, 0], [0.41, 0.802, 0], [0.349, 0.543, 0], [0.2, 0.504, 0],
  ].map(p => new T.Vector3(...p)));
  M(new T.TubeGeometry(handle, 23, 0.04, 8), cream, 0, 0, 0, blender);
  for (const y of [0.502, 0.958]) block(blender, chrome, 0.244, y, 0, 0.097, 0.106, 0.12);
  for (let j = 0; j < 6; j++)
    block(blender, cream, -0.084, 0.486 + j * 0.088, 0.236 + j * 0.005, j % 2 ? 0.046 : 0.086, 0.012, 0.015);
  oval(blender, cream, 0.139, 0.752, 0.211, 0.015, 0.179, 0.015).rotation.z = -0.065;
  oval(blender, cream, 0.152, 0.973, 0.211, 0.015, 0.025, 0.015);
  post(lid, gold, 0, 0.045, 0, 0.247, 0.025);
  post(lid, dark, 0, 0.083, 0, 0.106, 0.06);
  control(blender, dark, -0.092, 0.186, 0.258, 0.104, 0.03);
  control(blender, cream, -0.092, 0.186, 0.287, 0.082, 0.05);
  const pointer = block(blender, red, -0.092, 0.186, 0.316, 0.022, 0.129, 0.015);
  for (let j = 0; j < 3; j++) control(blender, [red, lamp, glow][j], 0.115, 0.117 + j * 0.065, 0.258, 0.025, 0.023);
  const froth = Array.from({length: 8}, (_, i) => {
    const a = i * Math.PI / 4;
    return oval(blender, pink, 0.157 * Math.cos(a), 0.865, 0.157 * Math.sin(a), 0.09, 0.044, 0.09);
  });

  // Dubbla skivor med skorpa och rostränder, kromkant och spak.
  block(toaster, chrome, 0, 0.621, 0, 1.075, 0.083, 0.684);
  block(toaster, dark, 0, 0.063, 0, 1.085, 0.075, 0.678);
  block(toaster, cream, 0, 0.157, 0.334, 1.05, 0.035, 0.015);
  const crust = mat(0xb35624);
  for (const k of [-1, 1]) {
    const x = k * 0.24;
    oval(toaster, crust, x, 0.926, 0, 0.191, 0.107, 0.102);
    oval(toaster, cream, x, 0.912, 0.042, 0.159, 0.092, 0.091);
    for (const dx of [-0.08, 0, 0.08]) block(toaster, crust, x + dx, 0.803, 0.086, 0.02, 0.16, 0.01);
  }
  for (let i = 0; i < 6; i++) block(toaster, dark, i * 0.083 - 0.407, 0.372, 0.337, 0.03, 0.163, 0.014);
  control(toaster, dark, 0.29, 0.34, 0.349, 0.146, 0.026);
  block(toaster, gold, 0.29, 0.38, 0.44, 0.023, 0.073, 0.018);
  block(toaster, dark, 0.54, 0.359, 0, 0.039, 0.41, 0.037);
  block(toaster, chrome, 0.624, 0.438, 0, 0.19, 0.044, 0.039);
  block(toaster, dark, 0.723, 0.44, 0, 0.068, 0.116, 0.18);

  // Robotens stötfångare och lysande ögon syns också när den är i rörelse.
  post(robot, dark, 0, 0.089, 0, 0.412, 0.043);
  post(robot, gold, 0, 0.217, 0, 0.308, 0.022);
  post(robot, dark, 0, 0.249, -0.08, 0.111, 0.074);
  post(robot, glow, 0, 0.288, -0.08, 0.091, 0.022);
  oval(robot, dark, 0, 0.153, 0.309, 0.222, 0.085, 0.088);
  for (const k of [-1, 1]) oval(robot, glow, k * 0.072, 0.163, 0.393, 0.023, 0.039, 0.013);

  return (time, running) => {
    if (!blender.visible) return;
    pointer.rotation.z = running ? -1.08 : 0.83;
    froth.forEach((v, j) => {
      v.position.y = 0.864 + (running ? 0.057 : 0.01) * Math.sin(time * (running ? 15 : 3) + j);
    });
  };
}

// Låt blicken, händerna och ögonbrynen spela med i repliken.
// Huvud, armar och överkropp använder figurens befintliga leder.
export function stagePresence(host, M, mat) {
  const u = host.userData;
  const { head, body, outfit } = u;
  const cream = mat(0xffedc1), gold = mat(0xfbbe36), brown = mat(0x653021);
  const ball = new T.SphereGeometry(1, 16, 10);
  const original = (object) => {
    outfit.originals.push(object);
    return object;
  };
  for (const k of [-1, 1]) {
    const cheek = M(ball, mat(0xdb6047, { opacity: 0.41, basic: true }), k * 0.27, -0.05, 0.345, head, { cast: false });
    cheek.scale.set(0.083, 0.043, 0.013);
    cheek.rotation.y = k * 0.67;
    const tuft = original(M(ball, outfit.brows, k * 0.38, 0.19, 0.087, head));
    tuft.scale.set(0.066, 0.172, 0.101);
    const arm = k > 0 ? u.armR : u.armL;
    original(M(new T.CylinderGeometry(0.109, 0.118, 0.079, 16), cream, 0, -0.411, 0, arm));
    original(M(new T.CylinderGeometry(0.111, 0.111, 0.025, 16), brown, 0, -0.356, 0, arm));
    const leg = k > 0 ? u.legR : u.legL;
    original(M(new T.BoxGeometry(0.303, 0.037, 0.45), brown, 0, -0.528, 0.098, leg));
    original(M(new T.BoxGeometry(0.13, 0.039, 0.018), gold, 0, -0.411, 0.317, leg));
  }
  for (const [y, r] of [[0.56, 0.061], [0.26, 0.027], [0.169, 0.025]]) {
    original(M(ball, y === 0.56 ? gold : brown, 0, y, 0.361, body)).scale.set(r, r, 0.019);
  }
  const flower = original(new T.Group());
  body.add(flower);
  flower.position.set(0.209, 0.469, 0.329);
  flower.rotation.y = 0.39;
  for (let j = 0; j < 6; j++) {
    const a = j * Math.PI / 3;
    M(ball, cream, 0.044 * Math.cos(a), 0.044 * Math.sin(a), 0, flower).scale.set(0.03, 0.03, 0.025);
  }
  M(ball, gold, 0, 0, 0.02, flower).scale.setScalar(0.032);
  const lift = [2.77, 0.5, 1.94, 2.56, 1.28, 2.82, 1.19, 0.88];
  const lean = [0.14, 0, -0.23, -0.15, 0.22, -0.06, 0.16, -0.11];
  const arch = [0.24, 0.04, -0.34, 0.2, -0.26, 0.54, -0.14, -0.08];
  return (s, t, speechLevel) => {
    const recent = s.lastLine?.key === s.pitchKey && s.phase === "live" && s.answered && s.pitchKey;
    const age = recent ? t - s.lastLine.at : 10;
    const n = s.beat === 5 || s.beat === 8 ? 0 : s.choice;
    const strength = n >= 0 && n < 8 ? Math.max(0, Math.min(1, age * 8, (2.65 - age) * 3)) : 0;
    const wave = Math.sin(t * 11);
    const blink = Math.max(0, 1 - Math.abs(t % 3.65 - 2.73) * 11);
    u.eyes.scale.y = 1 - blink * 0.94;
    u.smile.scale.y = speechLevel == null
      ? 1 - strength * (0.32 + 0.3 * Math.sin(t * 26))
      : 0.31 + speechLevel * 0.82;
    for (const [index, brow] of u.brows.entries()) {
      const k = index === 0 ? -1 : 1;
      brow.rotation.z = k * (strength ? arch[n] * strength : 0.08);
      brow.position.y = 0.236 + k * 0.025 + strength * (n === 5 ? -0.034 : 0.012 * wave);
    }
    head.rotation.y = 0;
    if (!strength) return;
    head.rotation.z += lean[n] * strength;
    head.rotation.y = (n === 4 ? -0.31 : n === 7 ? 0.26 : 0.11 * wave) * strength;
    head.rotation.x += 0.054 * Math.sin(t * (n === 5 ? 16 : 8)) * strength;
    u.armR.rotation.z += (lift[n] + 0.2 * wave - u.armR.rotation.z) * strength;
    u.armL.rotation.z += ((n === 3 || n === 2 ? -2.35 : -0.53) - u.armL.rotation.z) * strength;
  };
}

// Korta fyruddiga reflexer som på förpackningarna i en tv-annons.
// En gemensam geometri för alla varor. Haveriets egna gnistor har företräde.
export function highlights(scene, M, mat) {
  const shape = new T.Shape();
  shape.moveTo(0, 1);
  shape.quadraticCurveTo(0.08, 0.1, 0.67, 0);
  shape.quadraticCurveTo(0.08, -0.1, 0, -1);
  shape.quadraticCurveTo(-0.08, -0.1, -0.67, 0);
  shape.quadraticCurveTo(-0.08, 0.1, 0, 1);
  const gleam = new T.ShapeGeometry(shape, 5);
  const amber = mat(0xffc83c, { basic: true }), white = mat(0xfff8d4, { basic: true });
  const stars = new T.Group();
  scene.add(stars);
  const sparks = [[0.213, 2.45], [1.46, 2.7], [1.61, 2.14], [0.42, 2.08], [0.64, 2.78]];
  const points = sparks.map(([x, y], i) => M(gleam, i % 2 ? amber : white, x, y, 0.89, stars, { cast: false }));
  return (s, active, age) => {
    stars.visible = active && s.ready && age > 2 && s.flash > 0 &&
      (s.perfectDemo || (s.answered && s.pitchPoints >= 5));
    if (!stars.visible) return;
    points.forEach((v, i) => {
      const t = Math.max(0, Math.min(1, (s.flash - 0.084 * i) / 0.62));
      v.scale.setScalar(Math.sin(Math.PI * t) * (i % 2 ? 0.105 : 0.156));
      v.rotation.z = t * 0.85 - 0.38;
    });
  };
}

// Emaljskylt i mellanrummet mellan programledaren och varan.
export function garageSign() {
  return print(672, 368, (g, w, h) => {
    for (const [i, color] of ["#3b221d", "#edb24d", "#fff2bc", "#782e20", "#ac3a21"].entries()) {
      g.beginPath();
      g.roundRect(i * 9, i * 9, w - i * 18, h - i * 18, 61 - 8 * i);
      g.fillStyle = color;
      g.fill();
    }
    for (const x of [49, w - 49]) {
      for (const y of [49, h - 49]) {
        disc(g, x, y, 13, "#5a2918");
        disc(g, x - 1, y - 3, 10, "#ffd89e");
      }
    }
    for (const x of [84, 486]) {
      for (let j = 0; j < 3; j++) {
        g.fillStyle = ["#ff9142", "#ffcb5b", "#fff0ad"][j];
        g.fillRect(x, 100 + 17 * j, 102, 11);
      }
    }
    g.textAlign = "center";
    for (const [text, font, y, color] of [["MOM’S", "italic bold 102px Barlow", 147, "#ffda79"],
      ["GARAGE", "bold 160px Barlow", 289, "#fff2bc"]]) {
      g.font = font;
      g.fillStyle = "#69271a";
      g.fillText(text, 341, y + 9);
      g.fillStyle = color;
      g.fillText(text, 336, y);
    }
  });
}

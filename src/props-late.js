import * as T from "../lib/three.module.js";
// Varorna på bana 12–24, i samma ordning som i show.json (33–71).
// Delar som sätts med shelf() står kvar i butiken och följer inte med när varan rymmer.
export function makeLateProducts(scene, M, mat, C) {
  const { red, teal, cream, mustard, brown, orange } = C;
  const dark = 0x291e34, white = 0xfff8ec, black = 0x0b0812, chrome = 0xd8dde0, gold = 0xffbd30;
  const pink = 0xff7fa8, sky = 0x7fd4f2, water = 0x2fa9dc, green = 0x5fb548, leaf = 0x2f7d3d;
  const skin = 0xf2b98c, purple = 0x7a4bc2, grey = 0x8b93a1, night = 0x1d2550, card = 0xc99255;
  const TAU = Math.PI * 2;
  const models = [], acts = [];
  const make = (build) => {
    const g = new T.Group();
    scene.add(g);
    g.position.set(0.9, 1.48, 0.55);
    const act = build(g);
    if (act) acts.push([g, act]);
    models.push(g);
  };
  const group = (g, x = 0, y = 0, z = 0) => {
    const a = new T.Group();
    a.position.set(x, y, z);
    g.add(a);
    return a;
  };
  const shelf = (g) => {
    const a = group(g);
    a.userData.shelf = true;
    return a;
  };
  const box = (g, c, x, y, z, w, h, d, o) => M(new T.BoxGeometry(w, h, d), mat(c, o), x, y, z, g);
  const ball = (g, c, x, y, z, r, sx = 1, sy = 1, sz = 1, o) => {
    const a = M(new T.SphereGeometry(r, 20, 14), mat(c, o), x, y, z, g);
    a.scale.set(sx, sy, sz);
    return a;
  };
  const can = (g, c, x, y, z, a, b, h, o) => M(new T.CylinderGeometry(a, b, h, 26), mat(c, o), x, y, z, g);
  const disc = (g, c, x, y, z, r, h = 0.05, o) => {
    const a = can(g, c, x, y, z, r, r, h, o);
    a.rotation.x = Math.PI / 2;
    return a;
  };
  const cone = (g, c, x, y, z, r, h, n = 20) => M(new T.ConeGeometry(r, h, n), mat(c), x, y, z, g);
  const hoop = (g, c, x, y, z, r, w, arc = TAU, o) =>
    M(new T.TorusGeometry(r, w, 9, 32, arc), mat(c, o), x, y, z, g);
  const flat = (a) => ((a.rotation.x = Math.PI / 2), a);
  const glass = (g, x, y, z, a, b, h, c = 0xc9f1ff) => {
    const m = can(g, c, x, y, z, a, b, h, { basic: true, opacity: 0.24 });
    m.castShadow = false;
    return m;
  };
  const glow = { basic: true };
  const eye = (g, x, y, z, r = 0.11, c = dark) => {
    const e = group(g, x, y, z);
    ball(e, white, 0, 0, 0, r);
    ball(e, c, 0, 0, r * 0.7, r * 0.52);
    return e;
  };
  const eyes = (g, y, z, gap = 0.15, r = 0.11, c) => [eye(g, -gap, y, z, r, c), eye(g, gap, y, z, r, c)];
  const brows = (g, c, y, z, gap = 0.16, tilt = 0.35, w = 0.22) =>
    [-1, 1].forEach((i) => (box(g, c, i * gap, y, z, w, 0.055, 0.05).rotation.z = i * tilt));
  const smile = (g, c, y, z, r = 0.13, sad = false) => {
    const a = hoop(g, c, 0, y, z, r, 0.026, Math.PI);
    a.rotation.z = sad ? 0 : Math.PI;
    return a;
  };
  const star = (g, c, x, y, z, r) => {
    const a = group(g, x, y, z);
    for (let i = 0; i < 2; i++) box(a, c, 0, 0, 0, r, r, 0.03, glow).rotation.z = (i * Math.PI) / 4;
    return a;
  };
  const puff = (g, c, y, s = 1, z = 0) => {
    const a = group(g, 0, y, z);
    for (const [x, h, r] of [[-0.36, 0, 0.2], [-0.12, 0.12, 0.27], [0.18, 0.1, 0.25], [0.4, -0.01, 0.18], [0.02, -0.05, 0.27]])
      ball(a, c, x, h, 0, r);
    a.scale.setScalar(s);
    return a;
  };
  const rain = (g, y, n = 6, w = 0.32) =>
    Array.from({ length: n }, (_, i) => ball(g, water, (i / (n - 1) - 0.5) * 2 * w, y, 0.1 * Math.sin(i * 3), 0.035, 1, 1.8, 1));
  const fall = (drops, t, top, drop) =>
    drops.forEach((v, i) => (v.position.y = top - ((t * 1.3 + i * 0.37) % 1) * drop));

  // ---------- Bana 12 ----------
  make((g) => {
    // Skallig testskalle med en mustasch som aldrig slutar växa.
    can(g, purple, 0, 0.09, 0, 0.36, 0.4, 0.18);
    can(g, gold, 0, 0.2, 0, 0.31, 0.31, 0.05);
    ball(g, skin, 0, 0.72, 0, 0.45, 0.92, 1.14, 0.95);
    for (const i of [-1, 1]) ball(g, skin, i * 0.42, 0.7, 0, 0.1);
    eyes(g, 0.85, 0.36, 0.15, 0.1);
    ball(g, 0xe59a70, 0, 0.7, 0.46, 0.09);
    const lip = group(g, 0, 0.56, 0.44);
    for (const i of [-1, 1])
      for (let j = 0; j < 5; j++)
        ball(lip, 0x4a2414, i * (0.08 + j * 0.115), -0.04 - 0.05 * Math.sin(j * 0.9) + (j > 2 ? (j - 2) * 0.075 : 0), 0.02 - j * 0.03, 0.115 - j * 0.013);
    return (t) => lip.scale.set(1 + 0.22 * Math.sin(t * 2), 1 + 0.12 * Math.sin(t * 2), 1);
  });
  make((g) => {
    // Upprätt solarium med en redan färdigbränd kund.
    can(g, dark, 0, 0.06, 0, 0.52, 0.55, 0.12);
    can(g, dark, 0, 1.5, 0, 0.52, 0.47, 0.12);
    const shell = M(new T.CylinderGeometry(0.48, 0.48, 1.32, 26, 1, true, 0.95, TAU - 1.9), mat(0xffe08a), 0, 0.78, 0, g);
    shell.material.side = T.DoubleSide;
    const lamps = [-0.32, -0.16, 0, 0.16, 0.32].map((x) => box(g, 0xff9a2e, x, 0.8, -0.32 + Math.abs(x) * 0.5, 0.07, 1.14, 0.05, glow));
    const man = group(g, 0, 0.14, 0.06);
    can(man, 0xd9601a, 0, 0.34, 0, 0.17, 0.12, 0.56);
    ball(man, 0xd9601a, 0, 0.8, 0, 0.19);
    box(man, black, 0, 0.84, 0.17, 0.32, 0.09, 0.06);
    box(man, white, 0, 0.7, 0.175, 0.16, 0.045, 0.03);
    box(man, teal, 0, 0.18, 0, 0.32, 0.15, 0.3);
    return (t) => {
      man.rotation.y = t * 2.2;
      lamps.forEach((v, i) => (v.scale.x = 1 + 0.35 * Math.sin(t * 9 + i * 2)));
    };
  });
  make((g) => {
    // Guldspegel med höjt ögonbryn.
    can(g, brown, 0, 0.05, 0, 0.32, 0.38, 0.1);
    box(g, gold, 0, 0.18, 0, 0.12, 0.25, 0.12);
    const head = group(g, 0, 0.86, 0);
    disc(head, gold, 0, 0, 0, 0.55, 0.12).scale.set(0.88, 1, 1.12);
    disc(head, 0xbfe6f0, 0, 0, 0.04, 0.46, 0.1).scale.set(0.88, 1, 1.12);
    for (let i = 0; i < 10; i++) ball(head, mustard, 0.5 * Math.cos((i * TAU) / 10), 0.63 * Math.sin((i * TAU) / 10), 0.03, 0.075);
    box(head, white, 0.22, 0.28, 0.1, 0.05, 0.3, 0.01, glow).rotation.z = -0.6;
    eyes(head, 0.08, 0.1, 0.15, 0.09, purple);
    box(head, brown, -0.16, 0.22, 0.13, 0.2, 0.045, 0.04).rotation.z = -0.25;
    const brow = box(head, brown, 0.16, 0.29, 0.13, 0.2, 0.045, 0.04);
    box(head, red, 0.03, -0.24, 0.11, 0.27, 0.05, 0.04).rotation.z = 0.17;
    return (t) => {
      brow.position.y = 0.27 + 0.05 * Math.sin(t * 5);
      head.rotation.z = 0.07 * Math.sin(t * 2);
    };
  });
  // ---------- Bana 13 ----------
  make((g) => {
    flat(hoop(g, 0xff5c7a, 0, 0.15, 0, 0.48, 0.13));
    flat(hoop(g, white, 0, 0.31, 0, 0.48, 0.1));
    can(g, water, 0, 0.22, 0, 0.45, 0.45, 0.08);
    can(g, 0x9be8ff, 0.08, 0.265, 0.1, 0.17, 0.17, 0.01);
    const duck = group(g, -0.16, 0.34, 0.14);
    ball(duck, gold, 0, 0, 0, 0.13, 1.25, 0.85, 1);
    ball(duck, gold, 0.1, 0.14, 0, 0.09);
    cone(duck, orange, 0.21, 0.13, 0, 0.04, 0.1).rotation.z = -1.57;
    ball(duck, dark, 0.13, 0.17, 0.07, 0.02);
    const shade = group(g, 0.28, 0.25, -0.16);
    can(shade, white, 0, 0.42, 0, 0.025, 0.025, 0.86);
    for (let i = 0; i < 8; i++)
      M(new T.ConeGeometry(0.42, 0.24, 4, 1, false, (i * TAU) / 8, TAU / 8), mat(i % 2 ? white : teal), 0, 0.88, 0, shade);
    for (const i of [-1, 1]) hoop(g, chrome, 0.46, 0.32, 0.2 + i * 0.1, 0.15, 0.022, Math.PI).rotation.y = 0.2;
    return (t) => {
      duck.position.set(0.24 * Math.cos(t), 0.33 + 0.02 * Math.sin(t * 5), 0.24 * Math.sin(t));
      duck.rotation.y = -t - 1.57;
    };
  });
  make((g) => {
    ball(g, white, 0, 0.36, 0, 0.4);
    ball(g, white, 0, 0.93, 0, 0.29);
    can(g, dark, 0, 1.17, 0, 0.32, 0.32, 0.04);
    can(g, dark, 0, 1.34, 0, 0.2, 0.21, 0.32);
    can(g, red, 0, 1.23, 0, 0.215, 0.215, 0.07);
    for (const i of [-1, 1]) {
      ball(g, dark, i * 0.1, 0.99, 0.25, 0.042);
      cone(g, red, i * 0.1, 0.68, 0.32, 0.09, 0.19).rotation.z = i * 1.57;
      ball(g, dark, 0, 0.36 + i * 0.12, 0.39, 0.04);
    }
    ball(g, red, 0, 0.68, 0.34, 0.05);
    cone(g, orange, 0, 0.91, 0.42, 0.055, 0.32).rotation.x = 1.57;
    const arm = group(g, 0.33, 0.48, 0.1);
    box(arm, brown, 0.1, 0.05, 0.08, 0.3, 0.045, 0.045).rotation.z = 0.5;
    can(arm, chrome, 0.27, 0.17, 0.14, 0.23, 0.2, 0.035);
    can(arm, sky, 0.27, 0.27, 0.14, 0.06, 0.045, 0.16);
    box(g, brown, -0.44, 0.52, 0, 0.32, 0.045, 0.045).rotation.z = -0.6;
    return (t) => (arm.rotation.z = 0.1 * Math.sin(t * 3));
  });
  make((g) => {
    const pot = shelf(g);
    can(pot, teal, 0, 0.3, 0, 0.28, 0.28, 0.6);
    can(pot, chrome, 0, 0.61, 0, 0.29, 0.29, 0.04);
    can(pot, cream, 0, 0.3, 0, 0.285, 0.285, 0.26);
    const lid = can(pot, chrome, -0.32, 0.72, 0, 0.27, 0.27, 0.03);
    lid.rotation.z = 1.2;
    const mini = puff(pot, white, 0.29, 0.38, 0.29);
    mini.scale.z = 0.12;
    const c = puff(g, 0xe8eefc, 1.18, 1.05);
    eyes(c, 0.05, 0.22, 0.13, 0.08);
    brows(c, dark, 0.18, 0.28, 0.14, -0.35, 0.17);
    smile(c, dark, -0.13, 0.25, 0.07, true);
    const drops = rain(g, 0.9);
    return (t) => {
      c.position.y = 1.18 + 0.05 * Math.sin(t * 3);
      fall(drops, t, 1.05, 0.4);
    };
  });
  // ---------- Bana 14 ----------
  make((g) => {
    const flames = [];
    for (const i of [-1, 1]) {
      const s = group(g, i * 0.34, 0.42 + i * 0.12, i * -0.1);
      s.rotation.set(-0.15, -0.95, 0);
      s.scale.setScalar(1.15);
      ball(s, 0xc33d7a, 0, 0, 0.12, 0.24, 0.95, 0.62, 1.5);
      ball(s, dark, 0, 0.09, -0.08, 0.18, 0.9, 0.4, 1.2);
      ball(s, white, 0, 0.15, 0.32, 0.1);
      can(s, chrome, 0, 0.12, -0.38, 0.12, 0.13, 0.42).rotation.x = 1.2;
      box(s, red, i * 0.18, 0.12, -0.36, 0.06, 0.16, 0.3);
      flames.push(cone(s, 0xffa51f, 0, -0.04, -0.72, 0.11, 0.36), cone(s, 0xfff0a0, 0, -0.03, -0.66, 0.06, 0.24));
    }
    flames.forEach((f) => (f.rotation.x = -1.95));
    return (t) => flames.forEach((f, i) => (f.scale.y = 1 + 0.3 * Math.sin(t * 23 + i * 2)));
  });
  make((g) => {
    can(g, brown, 0, 0.05, 0, 0.46, 0.5, 0.1);
    can(g, night, 0, 0.12, 0, 0.42, 0.42, 0.05);
    const moon = group(g, 0, 0.62, 0);
    ball(moon, 0xffefaa, 0, 0, 0, 0.29, 1, 1, 1, glow);
    for (const [x, y, r] of [[0.1, 0.12, 0.07], [-0.12, 0.02, 0.09], [0.08, -0.13, 0.05]])
      disc(moon, 0xd9bb62, x, y, Math.sqrt(0.083 - x * x - y * y), r, 0.02);
    const stars = [[-0.3, 0.95], [0.3, 0.88], [0.32, 0.36], [-0.31, 0.38]].map(([x, y]) => star(g, white, x, y, 0.12, 0.07));
    glass(g, 0, 0.66, 0, 0.45, 0.45, 1.05);
    can(g, gold, 0, 1.23, 0, 0.4, 0.4, 0.13);
    flat(hoop(g, brown, 0, 1.15, 0, 0.41, 0.03));
    return (t) => {
      moon.position.y = 0.66 + 0.1 * Math.sin(t * 1.7);
      moon.rotation.z = 0.2 * Math.sin(t);
      stars.forEach((v, i) => v.scale.setScalar(1 + 0.4 * Math.sin(t * 4 + i * 2)));
    };
  });
  make((g) => {
    can(g, dark, 0, 0.06, 0, 0.34, 0.4, 0.12);
    const u = hoop(g, red, 0, 0.5, 0, 0.32, 0.125, Math.PI);
    u.rotation.z = Math.PI;
    for (const i of [-1, 1]) {
      can(g, red, i * 0.32, 0.6, 0, 0.125, 0.125, 0.2);
      can(g, chrome, i * 0.32, 0.77, 0, 0.13, 0.13, 0.15);
    }
    const rock = group(g, 0, 1.17, 0);
    M(new T.DodecahedronGeometry(0.23), mat(0x5b4a55), 0, 0, 0, rock);
    for (const [x, y] of [[0.08, 0.06], [-0.09, -0.03]]) ball(rock, 0xff7a1f, x, y, 0.18, 0.045, 1, 1, 1, glow);
    const tail = [0, 1, 2].map((i) => {
      const f = cone(rock, [red, orange, gold][i], 0.12 + i * 0.03, 0.22 + i * 0.03, -0.05 + i * 0.05, 0.19 - i * 0.05, 0.46);
      f.rotation.z = -0.5;
      return f;
    });
    return (t) => {
      rock.position.y = 1.13 + 0.09 * Math.sin(t * 5);
      tail.forEach((f, i) => (f.scale.y = 1 + 0.2 * Math.sin(t * 19 + i)));
    };
  });
  // ---------- Bana 15 ----------
  make((g) => {
    // Lampan syns bara som en kontur, men prislappen är inte osynlig.
    const thin = { basic: true, opacity: 0.2 };
    can(g, 0xbfefff, 0, 0.05, 0, 0.3, 0.33, 0.09, thin);
    can(g, 0xbfefff, 0, 0.45, 0, 0.04, 0.04, 0.75, thin);
    can(g, 0xbfefff, 0, 1.03, 0, 0.25, 0.46, 0.5, thin);
    flat(hoop(g, white, 0, 0.1, 0, 0.31, 0.01));
    flat(hoop(g, white, 0, 0.78, 0, 0.46, 0.012));
    flat(hoop(g, white, 0, 1.28, 0, 0.25, 0.012));
    const bulb = ball(g, 0xfff2a8, 0, 0.92, 0, 0.12, 1, 1.15, 1, glow);
    box(g, white, 0.2, 0.62, 0.1, 0.012, 0.36, 0.012);
    const tag = group(g, 0.2, 0.44, 0.12);
    box(tag, gold, 0, -0.09, 0, 0.28, 0.2, 0.02);
    box(tag, red, 0, -0.06, 0.014, 0.18, 0.035, 0.01);
    box(tag, red, -0.03, -0.13, 0.014, 0.12, 0.03, 0.01);
    return (t) => {
      tag.rotation.z = 0.3 * Math.sin(t * 3);
      bulb.scale.setScalar(1 + 0.1 * Math.sin(t * 8));
    };
  });
  make((g) => {
    const jar = shelf(g);
    can(jar, 0x7fd36b, 0.3, 0.33, 0.12, 0.17, 0.21, 0.62);
    can(jar, white, 0.3, 0.7, 0.12, 0.06, 0.09, 0.14);
    box(jar, red, 0.23, 0.81, 0.14, 0.3, 0.11, 0.12);
    box(jar, red, 0.15, 0.7, 0.16, 0.05, 0.15, 0.06).rotation.z = 0.4;
    disc(jar, white, 0.3, 0.32, 0.3, 0.11, 0.05);
    const s = group(g, -0.16, 0, -0.05);
    ball(s, black, 0, 0.42, 0, 0.27, 0.9, 1.6, 0.6);
    ball(s, black, 0, 1.0, 0, 0.23, 1, 1.05, 0.7);
    ball(s, 0x1c1530, 0, 0.03, 0, 0.46, 1, 0.06, 0.7);
    const arms = [-1, 1].map((i) => {
      const a = group(s, i * 0.2, 0.68, 0);
      ball(a, black, i * 0.12, 0.13, 0, 0.09, 1, 2.3, 0.8).rotation.z = -i * 0.75;
      return a;
    });
    for (const i of [-1, 1]) ball(s, 0xf7f2ff, i * 0.085, 1.03, 0.15, 0.055, 1, 1.3, 0.5, glow);
    smile(s, 0xf7f2ff, 0.94, 0.17, 0.08);
    return (t) => {
      arms.forEach((a, i) => (a.rotation.z = (i ? 1 : -1) * 0.35 * Math.sin(t * 5)));
      s.rotation.z = 0.08 * Math.sin(t * 3);
    };
  });
  make((g) => {
    // Bandspelare på kudde, i nattmössa.
    ball(g, 0xd9d2ff, 0, 0.13, 0, 0.55, 1.05, 0.28, 0.72);
    box(g, night, 0, 0.58, 0, 0.98, 0.66, 0.34);
    box(g, 0x35429a, 0, 0.6, 0.18, 0.88, 0.52, 0.03);
    const reels = [-1, 1].map((i) => {
      const r = group(g, i * 0.23, 0.67, 0.21);
      disc(r, chrome, 0, 0, 0, 0.18);
      for (let j = 0; j < 3; j++) disc(r, night, 0.1 * Math.cos((j * TAU) / 3), 0.1 * Math.sin((j * TAU) / 3), 0.02, 0.045);
      return r;
    });
    // Stängda ögonlock under spolarna gör ansiktet sovande.
    for (const i of [-1, 1]) hoop(g, white, i * 0.17, 0.46, 0.21, 0.07, 0.017, Math.PI).rotation.z = Math.PI;
    ball(g, red, 0, 0.38, 0.21, 0.035);
    const cap = cone(g, 0x9b6be0, -0.12, 1.12, 0, 0.27, 0.46);
    cap.rotation.z = 0.42;
    flat(hoop(g, white, -0.03, 0.94, 0, 0.25, 0.06));
    ball(g, white, -0.24, 1.36, 0, 0.09);
    const zeds = [0, 1, 2].map((i) => {
      const z = group(g, 0.32, 1.1, 0.1);
      const w = 0.12 + i * 0.03;
      for (const y of [-1, 1]) box(z, gold, 0, y * w * 0.5, 0, w, 0.03, 0.02);
      box(z, gold, 0, 0, 0, w * 1.35, 0.03, 0.02).rotation.z = 0.78;
      return z;
    });
    return (t) => {
      reels.forEach((r) => (r.rotation.z = -t * 1.6));
      zeds.forEach((z, i) => {
        const a = (t * 0.35 + i / 3) % 1;
        z.position.set(0.28 + a * 0.24, 1.02 + a * 0.55, 0.1);
        z.scale.setScalar(0.5 + a * 0.7);
      });
    };
  });
  // ---------- Bana 16 ----------
  make((g) => {
    // Kopiator med kattansikte. Tungan är nästa kopia.
    box(g, 0xf0a04b, 0, 0.42, 0, 0.98, 0.72, 0.66);
    box(g, dark, 0, 0.05, 0, 0.9, 0.1, 0.6);
    const lid = group(g, 0, 0.8, -0.3);
    box(lid, 0xd9772a, 0, 0.05, 0.3, 1.02, 0.1, 0.68);
    for (const i of [-1, 1]) {
      cone(lid, 0xf0a04b, i * 0.33, 0.24, 0.34, 0.15, 0.32, 4);
      cone(lid, pink, i * 0.33, 0.21, 0.4, 0.09, 0.2, 4);
      for (const j of [-1, 0, 1]) box(g, white, i * 0.42, 0.45 + j * 0.06, 0.36, 0.26, 0.015, 0.015).rotation.z = i * j * 0.25;
    }
    const e = eyes(g, 0.62, 0.32, 0.2, 0.11, green);
    ball(g, pink, 0, 0.5, 0.35, 0.05);
    box(g, dark, 0, 0.36, 0.335, 0.5, 0.06, 0.02);
    const sheet = box(g, white, 0, 0.33, 0.48, 0.42, 0.02, 0.34);
    const beam = box(g, 0x9bffef, 0, 0.8, 0.02, 0.07, 0.03, 0.6, glow);
    const tail = hoop(g, 0xd9772a, 0.52, 0.42, -0.2, 0.22, 0.055, 4);
    return (t) => {
      lid.rotation.x = -0.14 - 0.12 * Math.max(0, Math.sin(t * 3));
      sheet.position.z = 0.33 + 0.24 * ((t * 0.8) % 1);
      beam.position.x = 0.4 * Math.sin(t * 3);
      tail.rotation.z = 0.35 * Math.sin(t * 4);
      e.forEach((v) => (v.rotation.y = 0.35 * Math.sin(t * 2)));
    };
  });
  make((g) => {
    ball(g, red, -0.12, 0.42, 0, 0.4, 1.12, 0.88, 0.9);
    box(g, dark, -0.12, 0.42, 0, 0.93, 0.07, 0.75);
    for (const i of [-1, 1]) for (const x of [-0.38, 0.14]) disc(g, dark, x, 0.13, i * 0.3, 0.13, 0.1);
    eyes(g, 0.63, 0.3, 0.12, 0.09).forEach((v) => (v.position.x -= 0.14));
    const hose = group(g, 0.2, 0.55, 0);
    for (let i = 0; i < 8; i++) {
      const a = (i / 7) * 2.5;
      const p = hoop(hose, i % 2 ? dark : grey, 0.25 - 0.25 * Math.cos(a), 0.5 * Math.sin(a), 0.03 * i, 0.075, 0.045);
      p.rotation.set(1.57, a * 0.8, 0);
    }
    const mouth = can(hose, chrome, 0.47, 0.2, 0.25, 0.12, 0.2, 0.2);
    mouth.rotation.x = -0.9;
    const dust = [0, 1, 2, 3, 4, 5].map((i) => ball(g, i % 2 ? 0xa3937f : 0xc8b8a0, 0.6, 0.7, 0.4, 0.09));
    return (t) =>
      dust.forEach((v, i) => {
        const a = (t * 0.8 + i / 6) % 1;
        v.position.set(0.66 + 0.12 * Math.sin(i * 5) * a, 0.66 - 0.25 * a + 0.3 * a * a, 0.34 + a * 0.45);
        v.scale.setScalar(0.5 + a * 1.3);
      });
  });
  make((g) => {
    box(g, 0x5b2a86, 0, 0.36, 0, 0.62, 0.72, 0.34);
    box(g, black, 0, 0.38, 0.17, 0.44, 0.54, 0.02);
    box(g, gold, 0, 0.03, 0, 0.74, 0.07, 0.42);
    const dial = group(g, 0, 1.0, 0.06);
    disc(dial, gold, 0, 0, 0, 0.44, 0.2);
    disc(dial, white, 0, 0, 0.08, 0.38, 0.08);
    const spiral = group(dial, 0, 0, 0.13);
    for (let i = 0; i < 46; i++) {
      const a = i * 0.36, r = 0.02 + i * 0.0074;
      ball(spiral, i % 2 ? purple : 0x5b2a86, r * Math.cos(a), r * Math.sin(a), 0, 0.018 + i * 0.0005, 1, 1, 0.4);
    }
    const arm = group(g, 0, 0.62, 0.22);
    box(arm, gold, 0, -0.17, 0, 0.03, 0.34, 0.02);
    disc(arm, gold, 0, -0.38, 0, 0.11, 0.05);
    disc(arm, red, 0, -0.38, 0.03, 0.05, 0.03);
    return (t) => {
      spiral.rotation.z = -t * 3;
      arm.rotation.z = 0.5 * Math.sin(t * 3.2);
    };
  });
  // ---------- Bana 17 ----------
  make((g) => {
    box(g, dark, 0, 0.07, 0, 1.1, 0.14, 0.62);
    box(g, grey, 0.34, 0.44, 0, 0.2, 0.62, 0.42);
    box(g, grey, -0.02, 0.28, 0, 0.2, 0.32, 0.42);
    const steps = Array.from({ length: 6 }, () => {
      const s = group(g);
      box(s, chrome, 0, -0.08, 0, 0.2, 0.18, 0.44);
      box(s, gold, 0.09, 0.015, 0, 0.03, 0.015, 0.44);
      return s;
    });
    for (const i of [-1, 1]) {
      const side = group(g, 0, 0.52, i * 0.27);
      box(side, 0x9fd9e8, 0, 0.1, 0, 1.12, 0.3, 0.04, { basic: true, opacity: 0.4 });
      box(side, red, 0, 0.27, 0, 1.2, 0.07, 0.09);
      box(side, grey, 0, -0.1, 0, 1.12, 0.1, 0.08);
      side.rotation.z = 0.62;
    }
    const rider = group(g);
    can(rider, teal, 0, 0.15, 0, 0.07, 0.1, 0.26);
    ball(rider, skin, 0, 0.36, 0, 0.09);
    box(rider, brown, 0.12, 0.1, 0.05, 0.09, 0.12, 0.05);
    return (t) => {
      steps.forEach((s, i) => {
        const a = (t * 0.3 + i / 6) % 1;
        s.position.set(-0.46 + a * 0.92, 0.25 + a * 0.62, 0);
      });
      const a = (t * 0.3) % 1;
      rider.position.set(-0.46 + a * 0.92, 0.26 + a * 0.62, 0);
      rider.rotation.y = 1.57;
    };
  });
  make((g) => {
    box(g, brown, 0, 0.47, 0, 0.72, 0.9, 0.5);
    box(g, 0x3a2136, 0, 0.47, 0.255, 0.62, 0.78, 0.02);
    eyes(g, 0.72, 0.27, 0.14, 0.09);
    disc(g, 0x7d1531, 0, 0.36, 0.27, 0.19, 0.03);
    ball(g, pink, 0, 0.28, 0.27, 0.1, 1.1, 0.5, 0.5);
    const waves = [0, 1, 2].flatMap((i) => [-1, 1].map((k) => {
      const w = hoop(g, [gold, orange, red][i], k * 0.36, 0.42, 0.05, 0.16 + i * 0.1, 0.028, 1.9);
      w.rotation.z = k > 0 ? -0.95 : Math.PI - 0.95;
      return w;
    }));
    box(g, chrome, 0.22, 1.12, 0, 0.025, 0.44, 0.025).rotation.z = -0.3;
    ball(g, red, 0.29, 1.34, 0, 0.055);
    return (t) => waves.forEach((w, i) => w.scale.setScalar(0.9 + 0.2 * Math.sin(t * 7 - Math.floor(i / 2) * 1.2)));
  });
  make((g) => {
    const top = group(g, 0, 1.28, 0);
    for (let i = 0; i < 8; i++)
      M(new T.SphereGeometry(0.62, 5, 8, (i * TAU) / 8, TAU / 8, 0, 1.35), mat(i % 2 ? 0x31459e : gold), 0, -0.3, 0, top).material.side = T.DoubleSide;
    cone(top, chrome, 0, 0.37, 0, 0.03, 0.15);
    can(g, brown, 0, 0.72, 0, 0.026, 0.026, 1.2);
    hoop(g, brown, 0.1, 0.14, 0, 0.1, 0.028, Math.PI).rotation.z = Math.PI;
    const c = puff(g, 0x8fa0c0, 0.8, 0.62, 0.12);
    eyes(c, 0.06, 0.24, 0.13, 0.09);
    const drops = rain(g, 0.6, 7, 0.36);
    return (t) => {
      top.rotation.y = t * 0.7;
      fall(drops, t, 0.66, 0.5);
    };
  });
  // ---------- Bana 18 ----------
  make((g) => {
    can(g, dark, 0, 0.06, 0, 0.36, 0.42, 0.12);
    can(g, chrome, 0, 0.3, 0, 0.05, 0.05, 0.4);
    const wheel = group(g, 0, 0.86, 0);
    box(wheel, chrome, 0, 0, -0.05, 0.6, 0.06, 0.06);
    const masks = [-1, 1].map((i) => {
      const m = group(wheel, i * 0.31, 0, 0);
      ball(m, i < 0 ? 0xffc79a : 0x8c4f35, 0, 0, 0, 0.29, 0.9, 1.12, 0.45);
      eyes(m, 0.08, 0.12, 0.1, 0.065);
      if (i < 0) smile(m, red, -0.08, 0.13, 0.1);
      else disc(m, red, 0, -0.13, 0.12, 0.06, 0.03);
      if (i < 0) for (const x of [-0.13, 0, 0.13]) ball(m, 0xe04a2a, x, 0.3, 0.02, 0.11);
      else box(m, black, 0, -0.03, 0.15, 0.24, 0.05, 0.05);
      return m;
    });
    for (const i of [-1, 1]) {
      const a = hoop(g, gold, 0, 0.86, -0.1, 0.64, 0.03, 1.1);
      a.rotation.z = i > 0 ? 1.02 : 1.02 + Math.PI;
      const tip = cone(g, gold, i * 0.4, 0.86 + i * 0.52, -0.1, 0.08, 0.16);
      tip.rotation.z = i > 0 ? -2.3 : 0.84;
    }
    return (t) => {
      // Ett halvt varv i taget, med ansiktena rättvända.
      const n = Math.floor(t / 1.6), f = Math.min(1, ((t / 1.6) % 1) * 2.5);
      wheel.rotation.z = -(n + f * f * (3 - 2 * f)) * Math.PI;
      masks.forEach((m) => (m.rotation.z = -wheel.rotation.z));
    };
  });
  make((g) => {
    const top = group(g, 0, 0.48, 0);
    for (let i = 0; i < 13; i++) {
      const a = (i / 12) * Math.PI;
      ball(top, i % 2 ? 0xc6402f : 0xe0553a, 0.44 * Math.cos(a), 0.12 + 0.42 * Math.sin(a), 0, 0.21, 1, 1, 1.35);
    }
    ball(top, 0xc6402f, 0, 0.2, 0, 0.4);
    eyes(top, 0.4, 0.38, 0.17, 0.12);
    brows(top, dark, 0.56, 0.44, 0.17, 0.42);
    const jaw = group(g, 0, 0.26, 0);
    ball(jaw, 0xa83224, 0, -0.04, 0, 0.44, 1, 0.45, 0.9);
    box(top, 0x5a0f22, 0, -0.03, 0.2, 0.6, 0.08, 0.4);
    for (let i = -3; i <= 3; i++) {
      const z = 0.41 - Math.abs(i) * 0.03;
      cone(top, white, i * 0.095, -0.1, z, 0.05, 0.17, 4).rotation.x = Math.PI;
      cone(jaw, white, i * 0.095, 0.13, z - 0.03, 0.045, 0.14, 4);
    }
    return (t) => {
      top.position.y = 0.5 + 0.1 * Math.abs(Math.sin(t * 8));
      top.rotation.x = -0.18 * Math.abs(Math.sin(t * 8));
    };
  });
  make((g) => {
    box(g, 0x69748c, 0, 0.36, 0, 0.72, 0.66, 0.4);
    box(g, 0x9aa5ba, 0, 0.37, 0.205, 0.6, 0.52, 0.02);
    can(g, chrome, 0, 0.76, 0, 0.11, 0.13, 0.14);
    can(g, dark, 0, 0.88, 0, 0.09, 0.09, 0.12);
    const bulb = ball(g, 0x4c566b, 0.42, 0.88, 0, 0.15, 1.15, 0.9, 0.9);
    box(g, dark, 0.2, 0.88, 0, 0.24, 0.05, 0.05);
    for (const i of [-1, 1]) {
      ball(g, dark, i * 0.13, 0.46, 0.22, 0.045);
      box(g, 0x4c566b, i * 0.13, 0.54, 0.22, 0.17, 0.035, 0.03).rotation.z = -i * 0.35;
    }
    smile(g, dark, 0.24, 0.22, 0.1, true);
    const page = group(g, -0.2, 0.74, 0.2);
    box(page, white, 0, 0, 0, 0.3, 0.28, 0.02);
    box(page, red, 0, 0.1, 0.012, 0.3, 0.08, 0.012);
    for (let i = 0; i < 2; i++) box(page, dark, 0, -0.04, 0.012, 0.18, 0.025, 0.012).rotation.z = i ? 0.8 : -0.8;
    const mist = [0, 1, 2, 3].map(() => ball(g, 0xaab2c4, 0, 1, 0, 0.13));
    return (t) => {
      bulb.scale.setScalar(1 - 0.18 * Math.max(0, Math.sin(t * 4)));
      page.rotation.z = 0.13 * Math.sin(t * 2);
      mist.forEach((v, i) => {
        const a = (t * 0.5 + i / 4) % 1;
        v.position.set(-0.1 - a * 0.42, 0.95 + a * 0.35, 0.05 * Math.sin(i * 4));
        v.scale.setScalar(0.3 + a);
      });
    };
  });
  // ---------- Bana 19 ----------
  make((g) => {
    box(g, 0x6d5a86, 0, 0.42, 0, 0.94, 0.8, 0.52);
    for (const i of [-1, 1]) box(g, dark, i * 0.29, 1.0, 0, 0.72, 0.07, 0.66).rotation.z = -i * 0.72;
    const gable = M(new T.CylinderGeometry(0.47, 0.47, 0.5, 3), mat(0x6d5a86), 0, 0.98, 0, g);
    gable.rotation.set(Math.PI / 2, Math.PI, 0);
    gable.scale.set(1, 1, 0.68);
    box(g, brown, 0.3, 1.22, -0.1, 0.14, 0.34, 0.14);
    box(g, dark, 0, 0.2, 0.265, 0.2, 0.38, 0.02);
    ball(g, gold, 0.06, 0.2, 0.285, 0.02);
    const lights = [[-0.3, 0.25], [0.3, 0.25], [-0.27, 0.6], [0.27, 0.6], [0, 0.63]].map(([x, y]) => {
      box(g, cream, x, y, 0.262, 0.24, 0.24, 0.01);
      const w = box(g, 0xffd34d, x, y, 0.27, 0.18, 0.18, 0.02, glow);
      box(g, cream, x, y, 0.285, 0.02, 0.18, 0.01);
      return w;
    });
    for (const i of [-1, 1]) ball(g, red, i * 0.045, 0.98, 0.27, 0.03, 1, 1, 1, glow);
    const seat = group(g, 0.62, 0.9, 0.2);
    box(seat, red, 0, 0, 0, 0.2, 0.04, 0.2);
    box(seat, red, 0, 0.13, -0.09, 0.2, 0.24, 0.03);
    for (const i of [-1, 1]) for (const j of [-1, 1]) box(seat, red, i * 0.08, -0.1, j * 0.08, 0.03, 0.18, 0.03);
    return (t) => {
      lights.forEach((v, i) => (v.visible = Math.sin(t * 5 + i * 2.7) > -0.5));
      seat.position.y = 0.95 + 0.12 * Math.sin(t * 2);
      seat.rotation.set(0.3 * Math.sin(t), t, 0.3);
    };
  });
  make((g) => {
    const egg = shelf(g);
    const half = M(new T.SphereGeometry(0.46, 22, 10, 0, TAU, Math.PI / 2, Math.PI / 2), mat(0xfff1c9), 0, 0.46, 0, egg);
    half.material.side = T.DoubleSide;
    for (let i = 0; i < 10; i++) cone(egg, 0xfff1c9, 0.44 * Math.cos((i * TAU) / 10), 0.51, 0.44 * Math.sin((i * TAU) / 10), 0.12, 0.17, 4);
    for (const [x, y] of [[-0.2, 0.25], [0.12, 0.17], [0.27, 0.33]]) ball(egg, 0x8ac25a, x, y, Math.sqrt(Math.max(0, 0.2 - x * x - (y - 0.46) ** 2)), 0.07, 1, 1, 0.4);
    const d = group(g, 0, 0.36, 0);
    ball(d, green, 0, 0.05, 0, 0.32, 1, 1.1, 1);
    ball(d, 0xd5ec9a, 0, 0.03, 0.12, 0.24, 1, 1.1, 1);
    ball(d, green, 0, 0.52, 0.06, 0.28, 1, 0.9, 1);
    ball(d, green, 0, 0.44, 0.3, 0.2, 1.05, 0.68, 1);
    for (const i of [-1, 1]) {
      ball(d, leaf, i * 0.07, 0.51, 0.48, 0.02);
      ball(d, green, i * 0.3, 0.16, 0.16, 0.08, 1.5, 0.7, 0.8);
      can(d, green, i * 0.17, -0.27, 0.06, 0.1, 0.12, 0.2);
    }
    eyes(d, 0.68, 0.22, 0.13, 0.1);
    for (let i = 0; i < 4; i++) cone(d, orange, 0, 0.8 - i * 0.21, -0.12 - i * 0.07, 0.09, 0.2, 4).rotation.x = -0.5 - i * 0.2;
    cone(d, green, 0, -0.08, -0.42, 0.16, 0.5).rotation.x = -1.8;
    return (t) => {
      d.rotation.z = 0.12 * Math.sin(t * 5);
      d.scale.setScalar(1 + 0.07 * Math.sin(t * 2.5));
    };
  });
  make((g) => {
    // Bara fjädern och clownen. Lådan ingår inte.
    can(g, purple, 0, 0.04, 0, 0.36, 0.4, 0.08);
    const coil = group(g, 0, 0.08, 0);
    for (let i = 0; i < 7; i++) flat(hoop(coil, i % 2 ? chrome : 0xaab2bb, 0.02 * Math.sin(i), i * 0.095, 0, 0.17, 0.03)).rotation.y = 0.2;
    const head = group(g, 0, 1.02, 0);
    flat(hoop(head, gold, 0, -0.27, 0, 0.24, 0.09));
    ball(head, white, 0, 0, 0, 0.31);
    ball(head, red, 0, -0.01, 0.32, 0.085);
    eyes(head, 0.11, 0.25, 0.12, 0.075);
    smile(head, red, -0.08, 0.28, 0.15);
    for (const i of [-1, 1]) {
      ball(head, orange, i * 0.31, 0.06, 0, 0.16);
      cone(head, i < 0 ? purple : teal, i * 0.17, 0.36, 0, 0.14, 0.4).rotation.z = -i * 0.55;
      ball(head, gold, i * 0.3, 0.53, 0, 0.06);
    }
    return (t) => {
      const k = 1 + 0.17 * Math.sin(t * 6);
      coil.scale.y = k;
      head.position.y = 0.4 + 0.62 * k;
      head.rotation.z = 0.2 * Math.sin(t * 3);
    };
  });
  // ---------- Bana 20 ----------
  make((g) => {
    M(new T.CylinderGeometry(0.53, 0.3, 0.4, 28), mat(teal), 0, 0.27, 0, g);
    can(g, cream, 0, 0.04, 0, 0.3, 0.34, 0.08);
    flat(hoop(g, cream, 0, 0.47, 0, 0.52, 0.045));
    can(g, 0xe8602c, 0, 0.45, 0, 0.5, 0.48, 0.05);
    const pupils = [[-0.25, 0.1, 0.15], [0.17, 0.2, 0.19], [0.02, -0.18, 0.13], [0.33, -0.08, 0.1], [-0.12, 0.33, 0.09], [-0.33, -0.16, 0.1]].map(([x, z, r], i) =>
      eye(g, x, 0.5 + r * 0.3, z, r, [teal, brown, green, purple, red, dark][i]));
    can(g, chrome, 0.42, 0.78, -0.24, 0.025, 0.025, 0.7).rotation.z = -0.45;
    const steam = [0, 1, 2].map(() => ball(g, white, 0, 1, 0, 0.07, 1, 1, 1, { basic: true, opacity: 0.4 }));
    return (t) => {
      pupils.forEach((e, i) => {
        e.rotation.set(-0.35 + 0.18 * Math.sin(t * 1.3), 0.55 * Math.sin(t * 1.3), 0);
        e.position.y = 0.52 + 0.025 * Math.sin(t * 3 + i);
        e.scale.y = Math.sin(t * 1.1 + i * 1.7) > 0.97 ? 0.15 : 1;
      });
      steam.forEach((v, i) => {
        const a = (t * 0.45 + i / 3) % 1;
        v.position.set(0.1 * Math.sin(t * 2 + i * 2), 0.72 + a * 0.65, -0.12);
        v.scale.setScalar(0.6 + a);
      });
    };
  });
  make((g) => {
    can(g, chrome, 0, 0.03, 0, 0.46, 0.42, 0.05);
    const parts = [];
    const bread = 0xd99a4e;
    parts.push(box(g, bread, 0, 0.13, 0, 0.72, 0.13, 0.6));
    const kinds = [green, red, gold, 0xf2a6a0, green, white, 0x7a3b1f, gold, red, green, 0xf2a6a0];
    kinds.forEach((c, i) => {
      const y = 0.23 + i * 0.09, s = c === green ? 0.8 : 0.68;
      const p = c === red ? can(g, c, 0, y, 0, 0.36, 0.36, 0.06) : box(g, c, 0, y, 0, s, 0.055, s * 0.82);
      p.rotation.y = i * 0.23;
      parts.push(p);
    });
    parts.push(box(g, bread, 0, 1.25, 0, 0.72, 0.14, 0.6));
    parts.push(ball(g, 0xe8ad5f, 0, 1.31, 0, 0.4, 0.9, 0.36, 0.76));
    const pick = group(g, 0, 1.45, 0);
    can(pick, brown, 0, 0.05, 0, 0.014, 0.014, 0.34);
    ball(pick, leaf, 0, 0.12, 0, 0.075);
    return (t) => {
      parts.forEach((p, i) => (p.position.x = 0.04 * i * 0.12 * Math.sin(t * 2.4 + i * 0.35) * 2));
      pick.rotation.z = 0.1 * Math.sin(t * 3);
    };
  });
  make((g) => {
    const heads = [[-0.2, 0.08], [0.17, 0.14], [0.02, -0.16]].map(([x, z], i) => {
      const p = group(g, x, 0.48, z);
      M(new T.CapsuleGeometry(0.145, 0.42, 6, 14), mat(i % 2 ? 0x6da83a : 0x4f8f2f), 0, 0, 0, p);
      for (let j = 0; j < 6; j++) ball(p, 0x86c34a, 0.13 * Math.sin(j * 2.1), -0.25 + j * 0.09, 0.13 * Math.cos(j * 2.1), 0.03);
      eyes(p, 0.16, 0.12, 0.062, 0.05);
      const mouth = ball(p, 0x5a0f22, 0, -0.02, 0.125, 0.07, 0.9, 1.4, 0.5);
      return [p, mouth];
    });
    can(g, 0x8fbf4a, 0, 0.05, 0, 0.44, 0.42, 0.1);
    glass(g, 0, 0.5, 0, 0.45, 0.45, 0.94, 0xd9ff9a);
    const lid = can(g, red, 0, 1.05, 0, 0.42, 0.42, 0.13);
    box(g, cream, 0, 0.22, 0.44, 0.44, 0.2, 0.03);
    for (const i of [-1, 0, 1]) box(g, red, i * 0.12, 0.23, 0.46, 0.04, 0.12, 0.02);
    return (t) => {
      heads.forEach(([p, m], i) => {
        p.position.y = 0.48 + 0.05 * Math.abs(Math.sin(t * 13 + i * 2));
        m.scale.y = 1.1 + 0.6 * Math.sin(t * 13 + i * 2);
      });
      lid.position.y = 1.05 + 0.07 * Math.abs(Math.sin(t * 13));
      lid.rotation.z = 0.08 * Math.sin(t * 13);
    };
  });
  // ---------- Bana 21 ----------
  make((g) => {
    const wire = (x, y, z, w, h, d) => box(g, chrome, x, y, z, w, h, d);
    for (const z of [-0.27, 0.27])
      for (let i = 0; i < 4; i++) wire(0, 0.5 + i * 0.14, z, 0.9 + i * 0.05, 0.025, 0.025);
    for (const z of [-0.27, 0.27]) for (let i = 0; i < 6; i++) wire(-0.45 + i * 0.18, 0.71, z, 0.025, 0.44, 0.025);
    for (const x of [-0.48, 0.48]) for (let i = 0; i < 4; i++) wire(x, 0.5 + i * 0.14, 0, 0.025, 0.025, 0.54);
    wire(0, 0.47, 0, 0.92, 0.03, 0.54);
    wire(0, 0.23, 0, 0.8, 0.045, 0.46);
    box(g, red, -0.6, 0.99, 0, 0.09, 0.09, 0.66);
    for (const x of [-0.36, 0.36]) wire(x, 0.35, 0, 0.04, 0.26, 0.4);
    const wheels = [-1, 1].flatMap((x) => [-1, 1].map((z) => disc(g, dark, x * 0.36, 0.1, z * 0.22, 0.1, 0.07)));
    box(g, gold, 0.02, 0.72, 0.03, 0.34, 0.4, 0.26);
    can(g, teal, -0.27, 0.7, 0, 0.1, 0.1, 0.34);
    ball(g, green, 0.33, 0.67, 0, 0.14);
    eyes(g, 0.74, 0.33, 0.17, 0.13);
    brows(g, red, 0.92, 0.38, 0.18, -0.4, 0.27);
    smile(g, red, 0.44, 0.33, 0.13, true);
    return (t) => wheels.forEach((w, i) => (w.rotation.z = i === 3 ? 0.5 * Math.sin(t * 20) : 0));
  });
  make((g) => {
    box(g, brown, 0, 0.04, 0, 0.98, 0.08, 0.36);
    for (const i of [-1, 1]) box(g, cream, i * 0.42, 0.78, 0, 0.12, 1.4, 0.2);
    box(g, cream, 0, 1.47, 0, 0.96, 0.12, 0.2);
    box(g, 0x120a30, 0, 0.75, -0.06, 0.74, 1.36, 0.03);
    // Hyllgången på andra sidan är längre än butiken.
    for (let i = 0; i < 4; i++) {
      const s = 1 - i * 0.22;
      hoop(g, [purple, 0x4d6ae0, 0x35c0d8, white][i], 0, 0.76, -0.035 + i * 0.006, 0.33 * s, 0.02, TAU, glow).scale.y = 1.75;
    }
    const door = group(g, -0.36, 0.76, 0.08);
    box(door, teal, 0.35, 0, 0, 0.7, 1.32, 0.06);
    for (const y of [-0.36, 0.3]) box(door, 0x1f635f, 0.35, y, 0.032, 0.48, 0.42, 0.02);
    ball(door, gold, 0.6, -0.03, 0.06, 0.05);
    box(door, gold, 0.27, 0.3, 0.05, 0.05, 0.26, 0.02);
    hoop(door, gold, 0.43, 0.3, 0.05, 0.085, 0.024).scale.y = 1.4;
    const sparks = [0, 1, 2, 3].map(() => star(g, white, 0, 0.7, 0.1, 0.05));
    return (t) => {
      door.rotation.y = -0.95 - 0.35 * Math.sin(t * 2);
      sparks.forEach((v, i) => {
        const a = (t * 0.5 + i / 4) % 1;
        v.position.set(0.12 + 0.3 * a, 0.45 + 0.25 * i, a * 0.45);
        v.scale.setScalar(1.3 - a);
      });
    };
  });
  make((g) => {
    const crate = (p, c, x, y, z, s) => {
      const a = group(p, x, y, z);
      box(a, c, 0, s / 2, 0, s, s, s);
      box(a, 0xf0d49a, 0, s / 2, s / 2 + 0.004, s * 0.2, s, 0.01);
      return a;
    };
    crate(g, card, 0, 0, 0, 0.78);
    for (const i of [-1, 1]) box(g, 0xb57c42, i * 0.52, 0.83, 0, 0.34, 0.03, 0.76).rotation.z = i * 0.35;
    box(g, dark, 0, 0.785, 0, 0.7, 0.01, 0.7);
    const nest = [crate(g, 0xd9a566, 0, 0.7, 0, 0.5)];
    nest.push(crate(nest[0], 0xc07f45, 0.02, 0.5, 0, 0.3));
    nest.push(crate(nest[1], 0xe3b87c, 0, 0.3, 0, 0.17));
    nest.push(crate(nest[2], red, 0, 0.17, 0, 0.08));
    return (t) => nest.forEach((v, i) => {
      v.rotation.y = 0.3 * Math.sin(t * 2.4 + i * 1.4);
      if (!i) v.position.y = 0.66 + 0.07 * Math.abs(Math.sin(t * 5));
    });
  });
  // ---------- Bana 22 ----------
  make((g) => {
    M(new T.CapsuleGeometry(0.33, 0.42, 8, 20), mat(0xb7c9ff, { metal: 0.4 }), 0, 0.42, 0, g).rotation.z = Math.PI / 2;
    box(g, dark, 0, 0.08, 0, 0.86, 0.1, 0.48);
    box(g, 0x3fe7ff, 0, 0.2, 0, 1.0, 0.03, 0.64, glow);
    disc(g, night, -0.13, 0.47, 0.32, 0.17, 0.06);
    hoop(g, 0x3fe7ff, -0.13, 0.47, 0.36, 0.17, 0.02, TAU, glow);
    const hands = [0.13, 0.09].map((h) => {
      const a = group(g, -0.13, 0.47, 0.37);
      box(a, white, 0, h / 2, 0, 0.025, h, 0.02, glow);
      return a;
    });
    for (const [i, c] of [red, gold, green].entries()) ball(g, c, 0.17 + i * 0.1, 0.46, 0.31, 0.037);
    const slices = [-1, 1].map((i) => {
      const s = group(g, i * 0.17, 0.9, 0);
      box(s, 0xc77a31, 0, 0, 0, 0.3, 0.32, 0.09);
      box(s, 0xffd08a, 0, 0, 0.047, 0.22, 0.24, 0.01);
      return s;
    });
    for (const i of [-1, 1]) {
      box(g, chrome, i * 0.4, 0.95, 0, 0.025, 0.5, 0.025).rotation.z = -i * 0.4;
      ball(g, 0x3fe7ff, i * 0.5, 1.2, 0, 0.06, 1, 1, 1, glow);
    }
    const ring = flat(hoop(g, 0x3fe7ff, 0, 1.1, 0, 0.4, 0.02, TAU, glow));
    return (t) => {
      hands[0].rotation.z = t * 5;
      hands[1].rotation.z = t * 1.3;
      slices.forEach((s, i) => (s.position.y = 0.84 + 0.22 * Math.max(0, Math.sin(t * 2.5 + i * 0.7))));
      ring.position.y = 0.8 + ((t * 0.5) % 1) * 0.55;
      ring.scale.setScalar(1.1 - ((t * 0.5) % 1) * 0.6);
    };
  });
  make((g) => {
    box(g, dark, 0, 0.13, 0, 0.96, 0.26, 0.72);
    for (let i = 0; i < 8; i++) box(g, gold, -0.42 + i * 0.12, 0.13, 0.365, 0.05, 0.26, 0.01).rotation.z = 0.5;
    can(g, chrome, 0, 0.3, 0, 0.42, 0.44, 0.1);
    const cap = group(g, 0, 0.42, 0);
    can(cap, red, 0, 0, 0, 0.34, 0.37, 0.24);
    // Paustecknet är vänt mot publiken.
    const sign = group(cap, 0, 0.5, 0);
    disc(sign, red, 0, 0, 0, 0.42, 0.13);
    hoop(sign, white, 0, 0, 0.05, 0.37, 0.03);
    for (const i of [-1, 1]) box(sign, white, i * 0.12, 0, 0.075, 0.12, 0.38, 0.04);
    return (t) => {
      cap.position.y = 0.42 - 0.09 * Math.max(0, Math.sin(t * 4)) ** 6;
      sign.rotation.y = 0.3 * Math.sin(t * 1.5);
    };
  });
  make((g) => {
    const s = group(g, 0, 0.1, 0);
    const cloth = 0xf4f1ff;
    ball(s, cloth, 0, 0.88, 0, 0.4);
    can(s, cloth, 0, 0.54, 0, 0.4, 0.49, 0.7);
    const hem = Array.from({ length: 9 }, (_, i) => cone(s, cloth, 0.4 * Math.cos((i * TAU) / 9), 0.13, 0.4 * Math.sin((i * TAU) / 9), 0.15, 0.24));
    hem.forEach((v) => (v.rotation.x = Math.PI));
    for (const i of [-1, 1]) {
      ball(s, dark, i * 0.14, 0.95, 0.35, 0.075, 1, 1.4, 0.5);
      ball(s, cloth, i * 0.45, 0.68, 0.12, 0.11, 1.4, 0.8, 0.9);
    }
    ball(s, dark, 0, 0.74, 0.39, 0.06, 1, 1.3, 0.5);
    // Lappar från förra ägaren
    box(s, teal, -0.2, 0.45, 0.42, 0.2, 0.18, 0.03).rotation.set(-0.1, -0.4, 0.2);
    box(s, pink, 0.16, 0.32, 0.45, 0.16, 0.16, 0.03).rotation.set(-0.1, 0.3, -0.25);
    const tag = group(s, 0.4, 0.98, 0.16);
    box(tag, gold, 0.09, -0.08, 0, 0.24, 0.17, 0.02);
    box(tag, red, 0.09, -0.08, 0.015, 0.15, 0.03, 0.01).rotation.z = 0.35;
    return (t) => {
      s.position.y = 0.14 + 0.08 * Math.sin(t * 2.5);
      tag.rotation.z = -0.3 + 0.2 * Math.sin(t * 3);
      hem.forEach((v, i) => (v.scale.y = 1 + 0.3 * Math.sin(t * 5 + i * 2)));
    };
  });
  // ---------- Bana 23 ----------
  make((g) => {
    box(g, brown, 0, 0.05, 0, 0.98, 0.1, 0.5);
    const page = group(g, 0, 0.12, 0);
    page.rotation.x = -0.12;
    box(page, white, 0, 0.58, 0, 0.94, 1.12, 0.1);
    box(page, red, 0, 1.03, 0.02, 0.94, 0.24, 0.1);
    for (let i = -2; i <= 2; i++) hoop(page, chrome, i * 0.18, 1.16, 0.02, 0.06, 0.018).rotation.y = 1.57;
    // TUE i block
    const T1 = [[-0.27, 0.09, 0.16, 0.04], [-0.27, 0, 0.04, 0.2], [-0.07, 0, 0.04, 0.2], [0.07, 0, 0.04, 0.2], [0, -0.08, 0.16, 0.04], [0.2, 0, 0.04, 0.2], [0.27, 0.08, 0.14, 0.04], [0.26, 0, 0.12, 0.035], [0.27, -0.08, 0.14, 0.04]];
    for (const [x, y, w, h] of T1) box(page, white, x, 1.03 + y * 0.8, 0.08, w, h * 0.8, 0.02);
    for (let i = 0; i < 12; i++) {
      const x = -0.31 + (i % 4) * 0.205, y = 0.76 - Math.floor(i / 4) * 0.22;
      box(page, i === 5 ? gold : 0xd9d4e2, x, y, 0.055, 0.16, 0.16, 0.02);
      if (i < 5) for (const k of [-1, 1]) box(page, dark, x, y, 0.07, 0.17, 0.022, 0.012).rotation.z = k * 0.78;
    }
    const arrow = group(page, -0.105, 0.54, 0.12);
    hoop(arrow, red, 0, 0, 0, 0.17, 0.026, 4.8);
    cone(arrow, red, 0.17, 0.03, 0, 0.065, 0.13);
    const loose = box(g, white, 0, 1.3, 0.1, 0.2, 0.22, 0.012);
    return (t) => {
      arrow.rotation.z = t * 2.6;
      const a = (t * 0.6) % 1;
      loose.position.set(0.5 - a * 0.4, 0.3 + a * 0.95, 0.35 - a * 0.25);
      loose.rotation.set(a * 5, a * 3, a * 2);
      loose.scale.setScalar(Math.sin(a * Math.PI));
    };
  });
  make((g) => {
    glass(g, 0, 0.45, 0, 0.36, 0.38, 0.84, 0xbfc7ff);
    glass(g, 0, 0.98, 0, 0.13, 0.36, 0.24, 0xbfc7ff);
    glass(g, 0, 1.15, 0, 0.12, 0.12, 0.16, 0xbfc7ff);
    can(g, night, 0, 0.04, 0, 0.39, 0.4, 0.07);
    const cork = can(g, card, 0, 1.28, 0, 0.13, 0.1, 0.2);
    // Överstruken högtalare svävar i flaskan
    const mute = group(g, 0, 0.5, 0);
    box(mute, white, -0.1, 0, 0, 0.12, 0.16, 0.08, glow);
    const horn = M(new T.CylinderGeometry(0.17, 0.07, 0.14, 20), mat(white, glow), 0.02, 0, 0, mute);
    horn.rotation.z = -1.57;
    box(mute, red, 0.03, 0, 0.12, 0.54, 0.055, 0.03, glow).rotation.z = 0.8;
    box(g, cream, 0, 0.17, 0.375, 0.4, 0.14, 0.03);
    for (const i of [-1, 0, 1]) ball(g, dark, i * 0.1, 0.17, 0.4, 0.024);
    return (t) => {
      mute.rotation.y = 0.5 * Math.sin(t);
      mute.position.y = 0.52 + 0.04 * Math.sin(t * 1.5);
      cork.position.y = 1.28 + 0.03 * Math.max(0, Math.sin(t * 2));
    };
  });
  make((g) => {
    // Lyxask i guld och sammet. Innehållet ingår i namnet.
    box(g, gold, 0, 0.04, 0, 1.0, 0.08, 0.72);
    for (const z of [-0.3, 0.3]) box(g, 0x8c1f4a, 0, 0.32, z, 0.88, 0.5, 0.06);
    for (const x of [-0.42, 0.42]) box(g, 0x8c1f4a, x, 0.32, 0, 0.06, 0.5, 0.6);
    box(g, 0x3a0b22, 0, 0.12, 0, 0.8, 0.04, 0.56);
    flat(hoop(g, white, 0, 0.36, 0, 0.17, 0.05));
    ball(g, white, 0, 0.3, 0, 0.3, 1.15, 0.3, 0.8);
    const lid = group(g, 0, 0.57, -0.33);
    box(lid, gold, 0, 0, 0.33, 0.96, 0.07, 0.7);
    box(lid, 0xb52c63, 0, -0.04, 0.33, 0.8, 0.03, 0.56);
    lid.rotation.x = -1.35;
    box(g, gold, 0, 0.32, 0.335, 0.14, 0.5, 0.02);
    for (const i of [-1, 1]) {
      const bow = hoop(g, gold, i * 0.14, 0.4, 0.38, 0.11, 0.035);
      bow.scale.y = 0.65;
      bow.rotation.z = i * 0.35;
    }
    ball(g, gold, 0, 0.38, 0.4, 0.06);
    const shine = [0, 1, 2, 3, 4].map((i) => star(g, i % 2 ? white : gold, 0, 0.8, 0, 0.09));
    return (t) => {
      lid.rotation.x = -1.35 + 0.08 * Math.sin(t * 2);
      shine.forEach((v, i) => {
        v.position.set(0.36 * Math.cos(t + i * 1.26), 0.75 + 0.2 * Math.sin(t * 2 + i * 2), 0.18 * Math.sin(t + i * 1.26));
        v.scale.setScalar(0.6 + 0.6 * Math.abs(Math.sin(t * 3 + i)));
      });
    };
  });
  // ---------- Bana 24 ----------
  make((g) => {
    const stand = shelf(g);
    can(stand, chrome, 0, 0.05, 0, 0.36, 0.42, 0.1);
    for (const i of [-1, 1]) box(stand, chrome, i * 0.36, 0.33, 0, 0.05, 0.55, 0.05).rotation.z = i * -0.25;
    const h = group(g, 0, 0.84, 0);
    ball(h, 0x000000, 0, 0, 0, 0.31, 1, 1, 1, glow);
    const rings = [[0.38, orange, 0.035], [0.47, 0xffe39a, 0.03], [0.56, purple, 0.028], [0.64, 0x4d6ae0, 0.018]].map(([r, c, w]) => {
      const a = hoop(h, c, 0, 0, 0, r, w, TAU, glow);
      a.rotation.x = 1.25;
      return a;
    });
    const halo = hoop(h, 0xffd07a, 0, 0, 0, 0.33, 0.02, TAU, glow);
    const junk = [red, teal, gold, white, pink].map((c) => box(h, c, 0, 0, 0, 0.08, 0.08, 0.08));
    return (t) => {
      rings.forEach((r, i) => r.rotation.set(1.25 + 0.06 * Math.sin(t * 2 + i), 0.18 * Math.sin(t + i * 0.4), 0));
      halo.scale.setScalar(1 + 0.03 * Math.sin(t * 9));
      junk.forEach((v, i) => {
        const a = (t * 0.35 + i / 5) % 1, r = 0.75 * (1 - a) + 0.1, q = t * 3 + i * 1.3 + a * 5;
        v.position.set(r * Math.cos(q), 0.3 * r * Math.sin(q), r * Math.sin(q));
        v.rotation.set(q, q * 2, 0);
        v.scale.setScalar(1.1 - a);
      });
    };
  });
  make((g) => {
    can(g, dark, 0, 0.07, 0, 0.34, 0.4, 0.14);
    box(g, 0xb52c63, 0, 0.42, 0, 0.62, 0.56, 0.4);
    box(g, white, 0, 0.5, 0.205, 0.24, 0.36, 0.02);
    for (const i of [-1, 1]) cone(g, gold, i * 0.08, 0.64, 0.24, 0.07, 0.15, 4).rotation.z = i * 1.57;
    const head = group(g, 0, 0.98, 0);
    box(head, chrome, 0, 0, 0, 0.6, 0.46, 0.42);
    box(head, dark, 0, 0.06, 0.212, 0.48, 0.16, 0.02);
    for (const i of [-1, 1]) {
      disc(head, 0x3fe7ff, i * 0.12, 0.06, 0.23, 0.055, 0.03, glow);
      disc(head, grey, i * 0.33, 0, 0, 0.09, 0.08).rotation.set(0, 0, 1.57);
    }
    const jaw = group(head, 0, -0.14, 0.215);
    box(jaw, white, 0, 0, 0, 0.36, 0.1, 0.02);
    for (let i = -2; i <= 2; i++) box(jaw, dark, i * 0.07, 0, 0.012, 0.012, 0.1, 0.01);
    // Programledarens lugg, i plast
    for (const [x, y, r] of [[-0.2, 0.27, 0.16], [0, 0.32, 0.2], [0.2, 0.29, 0.17], [0.3, 0.2, 0.1]]) ball(head, 0x4a2414, x, y, 0.05, r, 1.1, 0.8, 1.2);
    const arm = group(g, 0.34, 0.6, 0.08);
    box(arm, chrome, 0.08, 0.02, 0.1, 0.1, 0.1, 0.34);
    can(arm, dark, 0.05, 0.14, 0.27, 0.035, 0.03, 0.26);
    ball(arm, gold, 0.05, 0.3, 0.27, 0.075);
    const wave = group(g, -0.34, 0.62, 0);
    box(wave, chrome, -0.1, 0.12, 0, 0.1, 0.34, 0.1).rotation.z = 0.6;
    ball(wave, white, -0.22, 0.3, 0, 0.09);
    return (t) => {
      jaw.scale.y = 1 + 0.6 * Math.abs(Math.sin(t * 9));
      head.rotation.set(0, 0.35 * Math.sin(t * 1.6), 0.06 * Math.sin(t * 3));
      wave.rotation.z = 0.35 * Math.sin(t * 6);
    };
  });
  make((g) => {
    // Något under en presenning. Det räknar er med.
    const cloth = 0x6b4a9e;
    const lumps = [[0, 0.45, 0, 0.42], [-0.26, 0.32, 0.12, 0.28], [0.27, 0.36, 0.05, 0.3], [0.06, 0.86, 0, 0.28], [-0.1, 0.6, -0.2, 0.3]].map(([x, y, z, r]) => ball(g, cloth, x, y, z, r));
    can(g, 0x533781, 0, 0.09, 0, 0.44, 0.58, 0.18);
    const stare = [[0.04, 0.92, 0.25, 0.1], [-0.2, 0.55, 0.32, 0.12], [0.24, 0.6, 0.27, 0.08], [0.1, 0.4, 0.4, 0.06], [-0.35, 0.32, 0.35, 0.05], [0.42, 0.34, 0.26, 0.05]].map(([x, y, z, r], i) => eye(g, x, y, z, r, [red, green, gold, purple, teal, red][i]));
    const arms = [0, 1, 2, 3].map((i) => {
      const a = group(g, [-0.42, 0.42, -0.22, 0.26][i], 0.12, [0.1, 0.1, 0.42, 0.42][i]);
      const side = i % 2 ? 1 : -1;
      for (let j = 0; j < 5; j++) ball(a, j % 2 ? green : 0x3f8f58, side * j * 0.075, 0.02 + 0.011 * j * j, 0.02 * j, 0.1 - j * 0.012);
      return a;
    });
    const tag = group(g, 0.12, 1.12, 0.08);
    box(tag, white, 0.1, 0.04, 0, 0.22, 0.16, 0.02);
    hoop(tag, red, 0.1, 0.07, 0.015, 0.035, 0.012, 4).rotation.z = -1;
    ball(tag, red, 0.1, -0.005, 0.015, 0.012);
    return (t) => {
      lumps.forEach((v, i) => v.scale.setScalar(1 + 0.09 * Math.sin(t * 2.6 + i * 1.7)));
      arms.forEach((a, i) => (a.rotation.z = 0.3 * Math.sin(t * 3 + i * 2)));
      stare.forEach((e, i) => {
        e.rotation.y = 0.5 * Math.sin(t * 1.4 + i);
        e.scale.y = Math.sin(t * 0.9 + i * 2.3) > 0.95 ? 0.1 : 1;
      });
    };
  });
  // ---------- Det som blir kvar på golvet ----------
  const bits = {
    tuft(g) {
      for (let i = 0; i < 6; i++) ball(g, i % 2 ? 0x4a2414 : 0x6b3a20, 0.2 * Math.cos(i * 2.2), 0.1 + 0.05 * (i % 3), 0.15 * Math.sin(i * 2.2), 0.14);
    },
    rock(g) {
      M(new T.DodecahedronGeometry(0.24), mat(0x5b4a55), 0, 0.2, 0, g);
      ball(g, 0xff7a1f, 0.06, 0.26, 0.19, 0.06, 1, 1, 1, glow);
    },
    sheep(g) {
      for (let i = 0; i < 6; i++) ball(g, white, 0.17 * Math.cos(i), 0.34 + 0.05 * (i % 2), 0.22 * Math.sin(i), 0.15);
      ball(g, dark, 0, 0.42, 0.33, 0.12);
      for (const i of [-1, 1]) for (const j of [-1, 1]) box(g, dark, i * 0.11, 0.1, j * 0.14, 0.06, 0.2, 0.06);
    },
    copy(g) {
      box(g, white, 0, 0.4, 0, 0.5, 0.66, 0.02);
      for (const i of [-1, 1]) {
        cone(g, white, i * 0.17, 0.8, 0, 0.09, 0.18, 4);
        ball(g, dark, i * 0.11, 0.52, 0.02, 0.045);
        box(g, dark, i * 0.1, 0.05, 0, 0.05, 0.12, 0.05);
      }
      box(g, dark, 0, 0.35, 0.02, 0.24, 0.035, 0.02);
    },
    chair(g) {
      box(g, red, 0, 0.27, 0, 0.36, 0.06, 0.36);
      box(g, red, 0, 0.5, -0.16, 0.36, 0.42, 0.05);
      for (const i of [-1, 1]) for (const j of [-1, 1]) box(g, brown, i * 0.14, 0.12, j * 0.14, 0.05, 0.26, 0.05);
    },
    slice(g) {
      box(g, green, 0, 0.05, 0, 0.6, 0.05, 0.5).rotation.y = 0.3;
      can(g, red, 0.03, 0.1, 0, 0.21, 0.21, 0.06);
      box(g, gold, 0, 0.15, 0, 0.38, 0.03, 0.38).rotation.y = -0.4;
    },
    box(g) {
      box(g, card, 0, 0.24, 0, 0.48, 0.48, 0.48);
      box(g, 0xf0d49a, 0, 0.24, 0.242, 0.1, 0.48, 0.01);
      for (const i of [-1, 1]) box(g, 0xb57c42, i * 0.31, 0.51, 0, 0.2, 0.025, 0.46).rotation.z = i * 0.4;
    },
  };
  const made = {};
  const bit = (look) => {
    made[look] ??= (() => {
      const g = new T.Group();
      (bits[look] || bits.box)(g);
      return g;
    })();
    return made[look].clone();
  };
  // Mustasch som växer på hela laget tills någon rakar dem.
  const whiskers = () => {
    const g = new T.Group();
    for (const i of [-1, 1])
      for (let j = 0; j < 4; j++) ball(g, 0x4a2414, i * (0.06 + j * 0.09), -0.03 * j + (j > 2 ? 0.07 : 0), -0.02 * j, 0.085 - j * 0.011);
    return g;
  };
  // En kopia på golvet är bara själva varan, utan det som hör till hyllan.
  const loose = (i) => {
    const g = models[i].clone();
    for (const part of [...g.children]) if (part.userData.shelf) g.remove(part);
    return g;
  };
  return { models, bit, whiskers, loose, animate: (t) => acts.forEach(([g, act]) => g.visible && act(t)) };
}

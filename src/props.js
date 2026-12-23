import * as T from "../lib/three.module.js";
// Rekvisita i samma skala och färgskala som disken.
export function makeProducts(scene, M, mat, C) {
  const base = () => {
    const g = new T.Group();
    scene.add(g);
    g.position.set(0.9, 1.48, 0.55);
    return g;
  };
  const box = (g, color, x, y, z, w, h, d) => M(new T.BoxGeometry(w, h, d), mat(color), x, y, z, g);
  const drum = (g, color, y, r, h) => M(new T.CylinderGeometry(r, r * 1.04, h, 28), mat(color), 0, y, 0, g);
  const face = (g, color, x, y, z, r, h) => {
    const a = M(new T.CylinderGeometry(r, r, h, 28), mat(color), x, y, z, g);
    a.rotation.x = Math.PI / 2;
    return a;
  };
  const dryer = base(),
    boots = base(),
    fan = base(),
    pot = base(),
    soap = base();
  const { red, teal, cream, mustard, brown, orange } = C;
  drum(dryer, teal, 0.08, 0.42, 0.16);
  box(dryer, cream, 0, 0.4, 0, 0.19, 0.68, 0.21).rotation.z = 0.22;
  face(dryer, red, 0, 0.89, 0, 0.38, 0.43);
  face(dryer, mustard, 0, 0.89, 0.23, 0.34, 0.06);
  for (let i = -2; i <= 2; i++)
    box(dryer, brown, i * 0.095, 0.89, 0.27, 0.035, 0.47 - Math.abs(i) * 0.07, 0.04);
  box(dryer, red, -0.46, 0.89, 0, 0.38, 0.35, 0.3);
  for (let i of [-1, 1]) {
    const x = i * 0.34;
    box(boots, teal, x, 0.16, 0.08, 0.57, 0.13, 0.68);
    for (let j = 0; j < 4; j++)
      M(new T.TorusGeometry(0.164, 0.04, 7, 18), mat(cream), x, 0.25 + j * 0.078, 0.06, boots).rotation.x =
        1.48;
    box(boots, orange, x, 0.72, 0.01, 0.46, 0.53, 0.42);
    box(boots, orange, x, 0.62, 0.23, 0.46, 0.29, 0.45);
    box(boots, mustard, x, 0.99, 0.01, 0.49, 0.11, 0.47);
    box(boots, brown, x, 0.52, 0.11, 0.5, 0.09, 0.75);
  }
  drum(fan, red, 0.08, 0.45, 0.16);
  box(fan, teal, 0, 0.44, 0, 0.18, 0.72, 0.17);
  const spin = new T.Group();
  spin.position.y = 0.87;
  fan.add(spin);
  M(new T.TorusGeometry(0.547, 0.06, 9, 36), mat(teal), 0, 0.87, 0, fan);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const blade = M(
      new T.SphereGeometry(0.21, 14, 9),
      mat(mustard),
      0.29 * Math.sin(a),
      0.29 * Math.cos(a),
      0,
      spin,
    );
    blade.scale.set(0.55, 1, 0.26);
    blade.rotation.z = -a + 0.35;
  }
  face(fan, red, 0, 0.87, 0.07, 0.115, 0.14);
  drum(pot, teal, 0.15, 0.46, 0.29);
  drum(pot, cream, 0.32, 0.5, 0.08);
  drum(pot, brown, 0.75, 0.09, 0.88);
  for (let i = 0; i < 3; i++) {
    const y = 0.42 + i * 0.32,
      r = 0.43 - i * 0.115;
    drum(pot, brown, y, r, 0.11);
    for (let j = 0; j < 6; j++)
      M(
        new T.SphereGeometry(0.085, 10, 8),
        mat(0x75351e),
        Math.cos(j * 1.05) * r,
        y - 0.055,
        Math.sin(j * 1.05) * r,
        pot,
      ).scale.y = 1.65;
  }
  box(soap, teal, 0, 0.37, 0, 1.17, 0.72, 0.75);
  box(soap, orange, 0, 0.67, 0, 1.2, 0.19, 0.79);
  face(soap, cream, 0, 0.4, 0.39, 0.255, 0.13);
  face(soap, brown, 0, 0.4, 0.47, 0.19, 0.06);
  const bubbles = [];
  for (let i = 0; i < 9; i++)
    bubbles.push(
      M(
        new T.SphereGeometry(0.09 + (i % 3) * 0.04, 10, 7),
        mat(i % 2 ? 0xa9f4ed : 0xffffff),
        0.38 * Math.cos(i * 2.7),
        0.97,
        0.2 * Math.sin(i),
        soap,
      ),
    );
  // Discoborstar, spegelkula och polerat skaft
  const mop = base(),
    stew = base(),
    paint = base(),
    mic = base();
  const plum = 0x5b2852,
    mint = 0x64ffca,
    silver = 0xe6e1d7,
    pink = 0xf84681;
  const discs = [-1, 1].map((side) => {
    const wheel = new T.Group();
    wheel.position.x = side * 0.31;
    mop.add(wheel);
    drum(wheel, plum, 0.12, 0.34, 0.17);
    drum(wheel, teal, 0.23, 0.3, 0.08);
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5;
      box(wheel, i % 2 ? pink : mustard, 0.29 * Math.cos(a), 0.08, 0.29 * Math.sin(a), 0.1, 0.14, 0.1);
    }
    return wheel;
  });
  box(mop, mustard, 0, 0.3, 0, 0.93, 0.12, 0.19);
  drum(mop, silver, 0.84, 0.054, 1.1);
  drum(mop, pink, 1.34, 0.09, 0.38);
  const globe = M(
    new T.DodecahedronGeometry(0.245, 1),
    new T.MeshNormalMaterial({ flatShading: true }),
    0,
    0.62,
    0,
    mop,
  );
  // Emaljgryta med roterande slev
  drum(stew, brown, 0.08, 0.42, 0.15);
  drum(stew, red, 0.41, 0.53, 0.59);
  drum(stew, cream, 0.67, 0.56, 0.11);
  drum(stew, orange, 0.73, 0.47, 0.03);
  for (const s of [-1, 1]) {
    box(stew, brown, 0.59 * s, 0.51, 0, 0.3, 0.14, 0.2);
    face(stew, cream, s * 0.22, 0.43, 0.48, 0.08, 0.05);
  }
  face(stew, mustard, 0, 0.43, 0.53, 0.14, 0.06);
  const stir = new T.Group();
  stew.add(stir);
  box(stir, cream, 0.25, 1, 0, 0.075, 0.72, 0.08).rotation.z = -0.42;
  M(new T.SphereGeometry(0.12, 12, 10), mat(teal), 0.39, 1.31, 0, stir);
  for (let i = 0; i < 8; i++)
    box(stir, i % 2 ? teal : mustard, 0.37 * Math.cos(i), 0.76, 0.36 * Math.sin(i), 0.09, 0.065, 0.09);
  // Självlysande färg med pensel
  drum(paint, plum, 0.46, 0.47, 0.88);
  for (let h of [0.07, 0.86]) drum(paint, silver, h, 0.495, 0.095);
  const glow = new T.MeshBasicMaterial({ color: mint });
  M(new T.CylinderGeometry(0.445, 0.445, 0.04, 28), glow, 0, 0.92, 0, paint);
  for (let i = 0; i < 13; i++) {
    const a = (2 * Math.PI * i) / 13,
      d = 0.18 + 0.24 * (1 + Math.cos(5 * i));
    M(
      new T.CapsuleGeometry(0.071, d, 4, 8),
      glow,
      0.47 * Math.sin(a),
      0.91 - d / 2,
      0.47 * Math.cos(a),
      paint,
    );
  }
  const brush = new T.Group();
  paint.add(brush);
  brush.position.set(-0.25, 0.78, 0);
  box(brush, mustard, 0, 0.38, 0, 0.11, 0.69, 0.1);
  box(brush, silver, 0, 0.54, 0, 0.27, 0.12, 0.12);
  box(brush, pink, 0, 0.71, 0, 0.24, 0.25, 0.1);
  // Bandmikrofon i guldbygel
  drum(mic, plum, 0.08, 0.42, 0.14);
  drum(mic, mustard, 0.18, 0.28, 0.1);
  drum(mic, silver, 0.4, 0.06, 0.42);
  box(mic, mustard, 0, 0.59, 0, 0.73, 0.1, 0.13);
  for (let s of [-1, 1]) {
    box(mic, mustard, s * 0.35, 0.87, 0, 0.08, 0.59, 0.14);
    box(mic, pink, s * 0.32, 1.06, 0, 0.2, 0.13, 0.14);
  }
  const capsule = new T.Group();
  mic.add(capsule);
  capsule.position.y = 1.09;
  M(new T.CapsuleGeometry(0.245, 0.39, 6, 16), mat(silver), 0, 0, 0, capsule);
  for (let j = -3; j <= 3; j++) box(capsule, plum, 0, j * 0.079, 0.217, 0.34 - 0.012 * j * j, 0.042, 0.063);
  box(capsule, red, 0, 0, 0.256, 0.052, 0.57, 0.047);
  // De åtta sista varorna återanvänds även som vild rekvisita på golvet.
  const mower = base(),
    rock = base(),
    tent = base(),
    cat = base(),
    chair = base(),
    tray = base(),
    fridge = base(),
    gnome = base();
  function sphere(g, color, x, y, z, r) {
    return M(new T.SphereGeometry(r, 14, 10), mat(color), x, y, z, g);
  }
  function eyes(g, y, z) {
    for (const i of [-1, 1]) {
      sphere(g, cream, i * 0.14, y, z, 0.11);
      sphere(g, plum, i * 0.14, y, z + 0.082, 0.055);
    }
  }
  box(mower, teal, 0, 0.24, 0, 0.89, 0.26, 0.88);
  box(mower, red, 0, 0.46, 0, 0.58, 0.34, 0.52);
  drum(mower, plum, 0.68, 0.21, 0.08);
  for (const i of [-1, 1]) {
    for (const j of [-1, 1]) {
      const w = M(new T.CylinderGeometry(0.21, 0.21, 0.14, 18), mat(plum), i * 0.47, 0.2, j * 0.32, mower);
      w.rotation.z = Math.PI / 2;
      sphere(mower, mustard, i * 0.53, 0.2, j * 0.32, 0.094);
    }
    box(mower, silver, i * 0.35, 0.87, -0.57, 0.055, 1.22, 0.06).rotation.x = -0.48;
  }
  box(mower, red, 0, 1.4, -0.83, 0.8, 0.11, 0.13);
  drum(rock, mustard, 0.09, 0.46, 0.17);
  M(new T.DodecahedronGeometry(0.56, 0), mat(0x837785), 0, 0.57, 0, rock).scale.set(1, 0.83, 0.8);
  eyes(rock, 0.65, 0.39);
  for (let j = 0; j < 4; j++)
    box(rock, teal, -0.24 + j * 0.16, 1.07, 0, 0.14, j % 3 === 0 ? 0.34 : 0.24, 0.16);
  const roof = M(new T.ConeGeometry(0.92, 1.21, 4), mat(teal), 0, 0.63, 0, tent);
  roof.rotation.y = Math.PI / 4;
  M(new T.ConeGeometry(0.48, 0.91, 4), mat(plum), 0, 0.48, 0.43, tent).rotation.y = Math.PI / 4;
  for (const j of [-1, 1])
    box(tent, mustard, j * 0.34, 0.64, 0.34, 0.055, 1.56, 0.055).rotation.set(-0.49, 0, j * 0.48);
  box(tent, orange, 0, 0.06, 0, 1.46, 0.11, 1.44);
  box(tent, red, 0.17, 1.36, 0, 0.36, 0.19, 0.055);
  sphere(cat, orange, 0, 0.34, 0, 0.35).scale.y = 1.13;
  sphere(cat, orange, 0, 0.84, 0, 0.405);
  for (const i of [-1, 1]) {
    M(new T.ConeGeometry(0.16, 0.33, 4), mat(orange), i * 0.237, 1.18, 0, cat).rotation.z = i * -0.17;
    sphere(cat, cream, i * 0.194, 0.12, 0.19, 0.14);
    for (const d of [-1, 1])
      box(cat, brown, i * 0.3, 0.749 + d * 0.04, 0.35, 0.37, 0.017, 0.022).rotation.z = d * 0.18;
  }
  eyes(cat, 0.88, 0.355);
  sphere(cat, pink, 0, 0.75, 0.41, 0.062);
  const tail = M(new T.TorusGeometry(0.23, 0.059, 8, 16, 3.8), mat(orange), 0.4, 0.4, -0.09, cat);
  box(cat, red, 0, 0.55, 0.09, 0.6, 0.095, 0.47);
  drum(chair, brown, 0.08, 0.42, 0.12);
  drum(chair, silver, 0.24, 0.13, 0.26);
  box(chair, teal, 0, 0.46, 0, 0.91, 0.26, 0.7);
  box(chair, teal, 0, 0.88, -0.27, 0.91, 0.93, 0.29).rotation.x = -0.16;
  box(chair, mustard, 0, 1.18, -0.086, 0.66, 0.23, 0.12);
  for (let i of [-1, 1]) box(chair, orange, i * 0.48, 0.66, 0, 0.19, 0.35, 0.84);
  drum(tray, plum, 0.46, 0.52, 0.11);
  drum(tray, mustard, 0.53, 0.58, 0.08);
  for (let i of [-1, 1]) {
    M(new T.CylinderGeometry(0.142, 0.095, 0.32, 16), mat(cream), i * 0.235, 0.73, 0, tray);
    M(new T.TorusGeometry(0.081, 0.022, 6, 12), mat(orange), i * 0.36, 0.76, 0, tray);
    M(new T.CylinderGeometry(0.125, 0.125, 0.02, 16), mat(brown), i * 0.235, 0.899, 0, tray);
  }
  drum(tray, mint, 0.36, 0.39, 0.06);
  box(fridge, mint, 0, 0.73, 0, 0.91, 1.4, 0.67);
  box(fridge, teal, 0, 0.91, 0.34, 0.9, 0.047, 0.044);
  box(fridge, plum, -0.33, 0.65, 0.38, 0.064, 0.34, 0.089);
  for (let i = 0; i < 4; i++) box(fridge, plum, 0.07, 0.45 + 0.074 * i, 0.344, 0.43, 0.032, 0.03);
  eyes(fridge, 1.17, 0.339);
  sphere(gnome, teal, 0, 0.36, 0, 0.35);
  sphere(gnome, 0xe19162, 0, 0.82, 0, 0.33);
  M(new T.ConeGeometry(0.34, 0.75, 16), mat(red), 0, 1.36, 0, gnome);
  M(new T.ConeGeometry(0.29, 0.54, 16), mat(cream), 0, 0.48, 0.23, gnome).rotation.x = Math.PI;
  eyes(gnome, 0.86, 0.27);
  sphere(gnome, orange, 0, 0.76, 0.38, 0.117);
  for (const j of [-1, 1]) sphere(gnome, brown, j * 0.19, 0.095, 0.1, 0.143);
  // Kollektionen i de tre första studiorna
  const newcomers = Array.from({ length: 10 }, base);
  const [pop, juicer, photo, clock, ice, till, wig, rocket, lava, hive] = newcomers;
  const cone = (g, c, y, r, h) => M(new T.ConeGeometry(r, h, 24), mat(c), 0, y, 0, g);
  const dark = 0x291e34,
    cyan = 0x66e6d9,
    gold = 0xffbd30;
  for (const g of newcomers) {
    drum(g, dark, 0.048, 0.42, 0.09);
    drum(g, g === rocket ? cyan : gold, 0.112, 0.44, 0.05);
  }
  M(new T.CylinderGeometry(0.49, 0.345, 0.8, 20), mat(red), 0, 0.53, 0, pop);
  for (let i = 0; i < 10; i++) {
    const a = (2 * Math.PI * i) / 10;
    const stripe = box(pop, cream, Math.sin(a) * 0.413, 0.54, Math.cos(a) * 0.413, 0.13, 0.8, 0.025);
    stripe.rotation.order = "YXZ";
    stripe.rotation.set(0.17, a, 0);
    sphere(
      pop,
      i % 3 ? cream : gold,
      0.355 * Math.sin(a),
      0.97 + 0.1 * Math.sin(i * 3),
      0.355 * Math.cos(a),
      0.145,
    );
  }
  for (let i = 0; i < 6; i++)
    sphere(pop, cream, 0.19 * Math.sin(i), 1.11 + 0.045 * i, 0.19 * Math.cos(i), 0.18);
  drum(juicer, orange, 0.35, 0.41, 0.42);
  face(juicer, teal, 0, 0.37, 0.407, 0.115, 0.07);
  drum(juicer, cream, 0.61, 0.51, 0.14);
  cone(juicer, orange, 0.8, 0.32, 0.35);
  sphere(juicer, gold, 0, 1.08, 0, 0.32);
  box(juicer, 0x33785e, 0.09, 1.38, 0, 0.34, 0.077, 0.14).rotation.z = 0.53;
  box(photo, dark, 0, 0.58, 0, 1.21, 0.78, 0.62);
  box(photo, cream, 0, 0.83, 0, 1.23, 0.32, 0.64);
  box(photo, dark, 0, 1.07, 0, 0.49, 0.28, 0.44);
  box(photo, cyan, 0, 1.09, 0.23, 0.39, 0.2, 0.04);
  face(photo, teal, 0.03, 0.55, 0.39, 0.34, 0.29);
  face(photo, dark, 0.03, 0.55, 0.55, 0.264, 0.05);
  sphere(photo, cyan, 0.116, 0.64, 0.59, 0.071);
  sphere(photo, red, -0.425, 0.84, 0.334, 0.084);
  face(clock, red, 0, 0.68, 0, 0.56, 0.27);
  face(clock, cream, 0, 0.68, 0.16, 0.47, 0.06);
  for (let i of [-1, 1]) {
    sphere(clock, teal, i * 0.38, 1.17, 0, 0.179);
    box(clock, brown, i * 0.12, 0.81, 0.21, 0.048, 0.34, 0.04).rotation.z = -i * 0.74;
  }
  sphere(clock, red, 0, 0.68, 0.237, 0.068);
  for (let i = 0; i < 12; i++)
    sphere(clock, brown, 0.407 * Math.cos(i * 0.524), 0.68 + 0.407 * Math.sin(i * 0.524), 0.2, 0.027);
  cone(ice, gold, 0.57, 0.372, 0.88).rotation.x = Math.PI;
  for (let i of [-1, 0, 1]) sphere(ice, [pink, cream, cyan][i + 1], i * 0.221, 0.94, 0, 0.226);
  sphere(ice, cyan, 0, 1.14, 0, 0.244);
  sphere(ice, red, 0, 1.4, 0, 0.092);
  box(till, teal, 0, 0.456, 0, 1.1, 0.604, 0.79);
  box(till, 0x244235, 0, 0.84, 0, 0.86, 0.27, 0.54);
  for (let i of [-1, 0, 1])
    box(till, 0x94d972, i * 0.236, 0.89, 0.02, 0.205, 0.48, 0.034).rotation.z = -i * 0.28;
  for (let i = -2; i < 3; i++) sphere(till, i === 2 ? red : cream, i * 0.195, 0.61, 0.395, 0.073);
  box(till, dark, 0, 0.303, 0.405, 0.93, 0.1, 0.047);
  drum(wig, teal, 0.36, 0.25, 0.48);
  sphere(wig, cream, 0, 0.79, 0, 0.388);
  eyes(wig, 0.805, 0.318);
  for (let j = 0; j < 12; j++)
    sphere(
      wig,
      j % 3 ? pink : 0xb8326e,
      0.36 * Math.sin(j),
      1.055 + 0.1 * Math.cos(j * 2),
      0.34 * Math.cos(j),
      0.193,
    );
  sphere(wig, pink, 0, 1.3, 0, 0.31);
  drum(rocket, cream, 0.785, 0.265, 1.018);
  cone(rocket, red, 1.49, 0.288, 0.52);
  face(rocket, teal, 0, 0.92, 0.257, 0.16, 0.075);
  for (let i of [-1, 1]) box(rocket, red, i * 0.33, 0.365, 0, 0.22, 0.46, 0.21).rotation.z = i * 0.42;
  drum(lava, plum, 0.22, 0.38, 0.21);
  M(new T.CylinderGeometry(0.22, 0.38, 1, 24), mat(0x5e46c4, { opacity: 0.43 }), 0, 0.81, 0, lava);
  drum(lava, gold, 1.36, 0.231, 0.14);
  const blobs = [0, 1, 2, 3].map((i) =>
    sphere(lava, i % 2 ? pink : orange, 0.085 * Math.sin(i), 0.5, 0, 0.165),
  );
  for (let j = 0; j < 5; j++)
    drum(hive, j % 2 ? orange : gold, 0.27 + j * 0.211, 0.52 - 0.026 * (j - 1) ** 2, 0.208);
  face(hive, dark, 0, 0.49, 0.518, 0.134, 0.05);
  const bee = new T.Group();
  hive.add(bee);
  sphere(bee, gold, 0, 0, 0, 0.133);
  drum(bee, dark, 0, 0.14, 0.059);
  for (const i of [-1, 1]) sphere(bee, cream, i * 0.12, 0.12, 0, 0.092);
  // Bana 11: varorna som börjar leva sitt eget liv
  const [phone, cannon, piggy] = Array.from({ length: 3 }, base);
  const chrome = 0xd8dde0;
  // Telefon med egen arm som slår numren
  box(phone, dark, 0, 0.06, 0, 1.12, 0.12, 0.92);
  box(phone, red, 0, 0.3, 0.02, 1.04, 0.4, 0.84);
  box(phone, red, 0, 0.6, -0.14, 0.84, 0.3, 0.52);
  const dial = new T.Group();
  phone.add(dial);
  dial.position.set(0, 0.5, 0.4);
  dial.rotation.x = -0.42;
  const plate = new T.Group();
  dial.add(plate);
  face(plate, cream, 0, 0, 0, 0.36, 0.1);
  for (let i = 0; i < 9; i++) {
    const a = 0.9 + i * 0.56;
    face(plate, dark, Math.cos(a) * 0.255, Math.sin(a) * 0.255, 0.04, 0.062, 0.05);
  }
  face(dial, mustard, 0, 0, 0.06, 0.135, 0.05);
  for (const i of [-1, 1]) box(phone, chrome, i * 0.27, 0.82, -0.14, 0.09, 0.18, 0.34);
  const receiver = new T.Group();
  phone.add(receiver);
  receiver.position.set(0, 1.02, -0.14);
  box(receiver, red, 0, 0.06, 0, 0.96, 0.15, 0.2);
  for (const i of [-1, 1]) {
    M(new T.CylinderGeometry(0.2, 0.235, 0.2, 18), mat(red), i * 0.47, -0.04, 0, receiver);
    M(new T.CylinderGeometry(0.17, 0.17, 0.03, 18), mat(dark), i * 0.47, -0.15, 0, receiver);
  }
  const finger = new T.Group();
  phone.add(finger);
  finger.position.set(0.6, 0.62, 0.1);
  sphere(finger, chrome, 0, 0, 0, 0.1);
  box(finger, chrome, 0.05, 0.2, 0.12, 0.08, 0.42, 0.08).rotation.x = 0.55;
  sphere(finger, mustard, 0.05, 0.4, 0.24, 0.085);
  box(finger, chrome, -0.13, 0.31, 0.42, 0.075, 0.075, 0.44).rotation.set(0.42, -0.72, 0);
  sphere(finger, cream, -0.3, 0.2, 0.6, 0.1);
  // Kanon på vagnshjul med kuponger i mynningen
  box(cannon, brown, 0, 0.3, -0.08, 0.5, 0.2, 0.98);
  for (const i of [-1, 1]) {
    const wheel = new T.Group();
    cannon.add(wheel);
    wheel.position.set(i * 0.4, 0.35, 0.04);
    wheel.rotation.y = Math.PI / 2;
    M(new T.TorusGeometry(0.29, 0.06, 8, 24), mat(mustard), 0, 0, 0, wheel);
    for (let j = 0; j < 4; j++) box(wheel, mustard, 0, 0, 0, 0.05, 0.56, 0.05).rotation.z = (j * Math.PI) / 4;
    face(wheel, red, 0, 0, 0, 0.09, 0.14);
  }
  const barrel = new T.Group();
  cannon.add(barrel);
  barrel.position.set(0, 0.62, -0.1);
  barrel.rotation.x = 0.82;
  const tube = (c, y, a, b, h) => M(new T.CylinderGeometry(a, b, h, 24), mat(c), 0, y, 0, barrel);
  sphere(barrel, teal, 0, -0.22, 0, 0.31);
  tube(teal, 0.15, 0.27, 0.31, 0.74);
  tube(cream, 0.02, 0.306, 0.316, 0.1);
  tube(cream, 0.3, 0.286, 0.296, 0.1);
  tube(teal, 0.6, 0.31, 0.27, 0.2);
  tube(mustard, 0.72, 0.35, 0.33, 0.1);
  tube(dark, 0.775, 0.25, 0.25, 0.02);
  const coupons = [0, 1, 2, 3, 4].map((i) => {
    const slip = new T.Group();
    barrel.add(slip);
    slip.position.set(0.13 * Math.cos(i * 1.26), 0.86, 0.13 * Math.sin(i * 1.26));
    slip.rotation.set(0.22 * Math.sin(i * 2), i * 1.26, 0.32 * Math.cos(i * 1.7));
    box(slip, i % 2 ? cream : 0xffe06a, 0, 0, 0, 0.25, 0.36, 0.018);
    box(slip, red, 0, 0.05, 0, 0.15, 0.09, 0.026);
    return slip;
  });
  // Spargris med blåljus i rött, myntspringa och skruv på svansen
  sphere(piggy, pink, 0, 0.62, 0, 0.5).scale.set(1.02, 0.86, 1.08);
  for (const i of [-1, 1]) {
    for (const j of [-1, 1])
      M(new T.CylinderGeometry(0.115, 0.13, 0.3, 14), mat(0xd92f69), i * 0.27, 0.15, j * 0.29, piggy);
    const ear = M(new T.ConeGeometry(0.15, 0.3, 4), mat(0xd92f69), i * 0.27, 1.03, 0.27, piggy);
    ear.rotation.set(0.35, 0, -i * 0.38);
  }
  face(piggy, 0xff9dbd, 0, 0.6, 0.58, 0.19, 0.16);
  for (const i of [-1, 1]) sphere(piggy, dark, i * 0.075, 0.6, 0.655, 0.042);
  eyes(piggy, 0.83, 0.42);
  const curl = M(new T.TorusGeometry(0.1, 0.035, 8, 16, 5), mat(0xd92f69), 0, 0.72, -0.57, piggy);
  curl.rotation.y = Math.PI / 2;
  box(piggy, dark, 0, 1.045, -0.12, 0.3, 0.03, 0.07);
  M(new T.CylinderGeometry(0.17, 0.19, 0.07, 18), mat(chrome), 0, 1.08, 0.09, piggy);
  const siren = M(new T.CapsuleGeometry(0.12, 0.09, 5, 14), mat(0xff3b22, { basic: true }), 0, 1.2, 0.09, piggy);
  const beam = box(piggy, 0xfff0a0, 0, 1.2, 0.09, 0.4, 0.045, 0.045);
  return {
    models: [
      dryer,
      boots,
      fan,
      pot,
      soap,
      mop,
      stew,
      paint,
      mic,
      mower,
      rock,
      tent,
      cat,
      chair,
      tray,
      fridge,
      gnome,
      ...newcomers,
      phone,
      cannon,
      piggy,
    ],
    animate(t) {
      // Skivan vrids fram i ryck och rullar tillbaka som på en riktig telefon.
      const turn = (t * 0.9) % 1;
      plate.rotation.z = -2.4 * (turn < 0.45 ? turn / 0.45 : (1 - turn) / 0.55);
      finger.rotation.y = 0.22 * Math.sin(t * 5.6);
      receiver.rotation.z = t % 3 < 1 ? 0.09 * Math.sin(t * 42) : 0;
      coupons.forEach((v, i) => (v.position.y = 0.86 + 0.07 * Math.sin(t * 4 + i * 1.3)));
      barrel.rotation.x = 0.82 + 0.05 * Math.sin(t * 2.2);
      beam.rotation.y = t * 7;
      siren.scale.setScalar(1 + 0.09 * Math.sin(t * 12));
      curl.rotation.z = t * 3;
      piggy.rotation.z = 0.035 * Math.sin(t * 19);
      bee.position.set(0.56 * Math.cos(t * 3), 1.25 + 0.14 * Math.sin(t * 7), 0.58 * Math.sin(t * 3));
      blobs.forEach((v, i) => (v.position.y = 0.81 + 0.334 * Math.sin(t * 1.52 + i * 1.55)));
      wig.rotation.y = t * 1.8;
      tail.rotation.z = t * 2.7;
      mower.rotation.z = Math.sin(t * 21) * 0.032;
      chair.rotation.z = Math.sin(t * 37) * 0.047;
      fridge.rotation.z = Math.sin(t * 5) * 0.045;
      globe.rotation.y = t * 4;
      discs.forEach((v, i) => (v.rotation.y = (i ? 1 : -1) * t * 5));
      stir.rotation.y = t * 3;
      brush.rotation.z = 0.37 + 0.18 * Math.sin(t * 4);
      capsule.rotation.x = Math.sin(t * 3) * 0.33;
      spin.rotation.z = t * 9;
      bubbles.forEach((b, i) => (b.position.y = 0.76 + ((t * 0.4 + i / 9) % 1) * 0.76));
    },
  };
}

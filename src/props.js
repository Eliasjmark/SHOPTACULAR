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
    ],
    animate(t) {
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

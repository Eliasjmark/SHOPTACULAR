import * as T from "../lib/three.module.js";
import { ground } from "./shot.js";
import { garageSign } from "./scenic.js";
// Kulisserna använder samma mått som kamerans siktprov och arbetsstationerna.
export function sets(scene, M, mat, person, PAL, signTex) {
  const group = (parent = scene) => {
    const a = new T.Group();
    parent.add(a);
    return a;
  };
  const cube = (g, col, x, y, z, w, h, d) => M(new T.BoxGeometry(w, h, d), mat(col), x, y, z, g);
  const sphere = (g, c, x, y, z, r) => M(new T.SphereGeometry(r, 12, 10), mat(c), x, y, z, g);
  const disc = (g, c, x, y, z, r, h) => {
    const b = M(new T.CylinderGeometry(r, r, h, 28), mat(c), x, y, z, g);
    b.rotation.x = Math.PI / 2;
    return b;
  };
  const text = (g, label, bg, fg, x, y, z, w, h) =>
    M(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: signTex(label, bg, fg) }), x, y, z, g);
  const garage = group(),
    mall = group(),
    rival = group(),
    raid = group();
  const cream = 0xffebbd,
    red = 0xc83928,
    teal = 0x23706c,
    ink = 0x172339,
    amber = 0xffb837;
  // En garageport av plåt, verktygstavlor och en centrifugerande tvättmaskin.
  cube(garage, 0x354d51, -0.5, 1.9, -0.83, 13, 3.8, 0.17);
  for (let j = 0; j < 10; j++)
    cube(garage, j % 2 ? 0x60817b : 0x769a8d, -1.2, 0.3 + j * 0.36, -0.704, 7.85, 0.324, 0.09);
  for (let x of [-5.25, 2.88]) cube(garage, 0x93492b, x, 1.83, -0.59, 0.23, 3.66, 0.25);
  for (let i = 0; i < 5; i++) {
    const x = -4.25 + i * 1.52;
    cube(garage, ink, x, 3.165, -0.595, 1.4, 0.51, 0.06);
    cube(garage, 0xffd493, x, 3.165, -0.55, 1.31, 0.418, 0.04);
    for (const j of [0, 1])
      cube(garage, 0xffe6bc, x + 0.26 + j * 0.162, 3.165, -0.526, j ? 0.036 : 0.117, 0.42, 0.005).rotation.z = -0.45;
  }
  for (let i = 0; i < 6; i++) {
    cube(garage, amber, 3.2 + i * 0.42, 2.13 + (i % 2) * 0.24, -0.58, 0.086, 0.78, 0.122);
    cube(garage, cream, 3.2 + i * 0.42, 2.53 + (i % 2) * 0.24, -0.56, 0.248, 0.199, 0.12);
  }
  const badge = new T.MeshBasicMaterial({ map: garageSign(), alphaTest: 0.5 });
  M(new T.PlaneGeometry(2.07, 1.13), badge, -0.51, 2.2, -0.483, garage, { cast: false }).rotation.z = 0.055;
  cube(garage, 0x793f2c, -8.7, 0.433, 1.9, 1.34, 0.86, 1.49);
  cube(garage, amber, -8.7, 0.9, 1.9, 1.39, 0.14, 1.51);
  for (let i = 0; i < 2; i++) cube(garage, 0xd18d4d, -8.8, 1.23, 1.5 + i * 0.71, 0.76, 0.58, 0.64);
  const pickup = text(garage, "PICKUP", "#934129", "#ffecbe", -8.56, 1.62, 2.52, 1.45, 0.52);
  pickup.rotation.x = -0.72;
  const washer = group(garage);
  washer.position.set(3.43, 0.41, 0.13);
  cube(washer, cream, 0, 0.75, 0, 1.46, 1.5, 1.16);
  cube(washer, teal, 0, 1.291, 0.59, 1.414, 0.288, 0.061);
  for (let i of [-1, 0, 1]) disc(washer, i ? amber : red, 0.421 * i, 1.28, 0.65, 0.088, 0.09);
  disc(washer, ink, 0, 0.611, 0.59, 0.531, 0.13);
  disc(washer, teal, 0, 0.611, 0.66, 0.429, 0.1);
  const sock = group(washer);
  sock.position.set(0, 0.61, 0.725);
  for (let j = 0; j < 4; j++)
    sphere(
      sock,
      [red, cream, amber, 0x97e4e6][j],
      0.245 * Math.sin(j * 1.57),
      0.245 * Math.cos(j * 1.57),
      0,
      0.141,
    );
  for (const x of [-5.4, 5.3]) {
    for (let j = 0; j < 3; j++)
      disc(garage, 0x372330, x, 0.64 + 0.323 * j, 0.03, 0.541, 0.415).rotation.x = 0;
    cube(garage, red, x, 1.727, 0, 0.89, 0.598, 0.64);
    cube(garage, cream, x, 1.77, 0.33, 0.32, 0.11, 0.08);
  }
  // Tre butiksfasader, kakel, markiser, neonrör och krukväxter runt gallerian.
  cube(mall, 0x30264b, -0.5, 1.965, -0.81, 13, 3.93, 0.146);
  for (let i = 0; i < 3; i++) {
    const x = -4.7 + 4.22 * i;
    cube(mall, 0x4c99a3, x, 1.54, -0.701, 4, 2.6, 0.072);
    for (let k = -1; k <= 1; k++) cube(mall, 0x275468, x + k * 1.34, 1.63, -0.618, 0.086, 2.58, 0.097);
    text(
      mall,
      ["VINYL", "STAR MALL", "SODA"][i],
      ["#a12359", "#135060", "#6f3783"][i],
      "#fff4ac",
      x,
      3.37,
      -0.61,
      4.07,
      0.858,
    );
    for (let j = -4; j <= 4; j++)
      cube(
        mall,
        j % 2 ? cream : [0xefa22e, 0xd73162, teal][i],
        x + j * 0.451,
        2.78,
        -0.31,
        0.451,
        0.22,
        0.85,
      ).rotation.x = 0.31;
    for (let j = -2; j <= 2; j++)
      cube(
        mall,
        [0xf59a8b, 0x96dacd, cream][(j + 2) % 3],
        x + j * 0.59,
        0.87,
        -0.492,
        0.47,
        0.76 + 0.37 * Math.cos(j * 2.7),
        0.26,
      );
  }
  for (let i = 0; i < 12; i++)
    for (let j = 0; j < 4; j++)
      cube(mall, (i + j) % 2 ? 0x7abaa9 : 0xe9dbbf, i - 5.5, 0.406, j - 0.5, 0.994, 0.009, 0.994);
  for (const x of [-5.5, 5.5]) {
    cube(mall, 0xf57d6a, x, 0.745, 0.1, 0.79, 0.69, 0.76);
    for (let i = -2; i <= 2; i++)
      sphere(
        mall,
        i % 2 ? 0x498e60 : 0x2d6954,
        x + i * 0.148,
        1.53,
        0.1 + 0.17 * Math.sin(i),
        0.34,
      ).scale.set(0.72, 2.2, 0.77);
  }
  text(rival, "VS  MEGAMART", "#9e1d35", "#ffeca8", 2.84, 3.28, 0.217, 3.19, 0.686).rotation.z = -0.048;
  const walker = person({
    shirt: 0xc96099,
    pants: ink,
    skin: PAL.skin[1],
    hair: 0x421f23,
    hairStyle: "bun",
    mouth: "grin",
  });
  mall.add(walker);
  for (const k of [-1, 1]) {
    cube(walker, amber, k * 0.5, 0.405, 0.165, 0.431, 0.58, 0.506);
    cube(walker, red, k * 0.5, 0.604, 0.165, 0.45, 0.078, 0.52);
  }
  const cops = Array.from({ length: 4 }, (_, i) => {
    const p = person({
      skin: PAL.skin[i % 2],
      shirt: 0x204585,
      hair: ink,
      pants: ink,
      mouth: "O",
      tie: ink,
      brow: 1,
    });
    raid.add(p);
    const { head, body } = p.userData;
    const hat = M(new T.CylinderGeometry(0.475, 0.434, 0.23, 16), mat(0x1c3455), 0, 0.41, 0, head);
    hat.rotation.z = i % 2 ? 0.073 : -0.073;
    cube(head, ink, 0, 0.312, 0.364, 0.702, 0.072, 0.414);
    disc(head, amber, 0, 0.45, 0.465, 0.101, 0.047);
    disc(body, amber, -0.177, 0.6, 0.314, 0.078, 0.066);
    text(body, "POLICE", "#162d46", "#ffffff", 0, 0.384, 0.36, 0.549, 0.161);
    return p;
  });
  const siren = group();
  const glow = [0x287eff, 0xff3049].map((c, i) => {
    const light = new T.PointLight(c, 0, 9, 2);
    light.position.set(i ? 2 : -2, 3, 3.1);
    siren.add(light);
    return light;
  });
  const burst = group();
  for (let j = 0; j < 10; j++) {
    const a = (2 * Math.PI * j) / 10;
    cube(burst, j % 2 ? cream : amber, Math.cos(a), Math.sin(a), 0, 0.41, 0.09, 0.078).rotation.z = a;
  }
  const impact = text(burst, "!", "#a12418", "#ffdf6c", 0, 0, 0.1, 0.76, 0.55);
  return function draw(s, cinema) {
    const t = s.time;
    garage.visible = s.studio === 0;
    mall.visible = s.studio === 2;
    rival.visible = s.boss;
    sock.rotation.z = t * 6;
    washer.rotation.z = 0.021 * Math.sin(t * 22);
    walker.visible = !!s.walkby;
    if (s.walkby) {
      const { x, z } = s.walkby;
      walker.position.set(x, ground(x, z) + 0.07 * Math.abs(Math.sin(t * 8)), z);
      walker.rotation.y = 1.05;
      walker.userData.legR.rotation.x = 0.53 * Math.sin(t * 8);
      walker.userData.legL.rotation.x = -walker.userData.legR.rotation.x;
    }
    raid.visible = !!s.raid;
    // Nya bilden håller antalet lampor konstant, så att razzian inte hackar.
    siren.visible = cinema || raid.visible;
    if (!s.raid) for (const l of glow) l.intensity = 0;
    if (s.raid) {
      const elapsed = t - s.raid.at;
      cops.forEach((p, i) => {
        const f = Math.max(0, Math.min(1, (elapsed - 0.195 * i) / 2.31, (s.raid.end - t) / 1.77));
        const x = (i % 2 ? 1 : -1) * (7.95 - (i < 2 ? 7.04 : 5.52) * f),
          z = i < 2 ? 2.85 : 2.08;
        p.position.set(x, ground(x, z) + Math.abs(Math.sin(t * 14 + i)) * (f < 1 ? 0.135 : 0.039), z);
        p.rotation.y = (i % 2 ? -1 : 1) * (f < 1 ? 1.46 : 0.17);
        const u = p.userData,
          a = Math.sin(t * 16 + i) * (f < 1 ? 0.72 : 0.15);
        u.legL.rotation.x = a;
        u.legR.rotation.x = -a;
        u.armL.rotation.x = f < 1 ? -a : -1.39;
        u.armR.rotation.x = a - 0.65;
      });
      glow.forEach((l, i) => (l.intensity = 16 + 14 * Math.cos(t * 6 + i * Math.PI)));
    }
    const age = t - (s.impact?.at ?? -10);
    burst.visible = age < 0.55;
    if (burst.visible) {
      burst.position.set(s.impact.x, 2.16 + age * 1.42, s.impact.z + 0.32);
      burst.scale.setScalar((0.73 + age) * Math.sin((Math.PI * age) / 0.55));
      impact.rotation.z = age * 0.69;
    }
  };
}

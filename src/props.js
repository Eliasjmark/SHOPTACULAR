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
  return {
    models: [dryer, boots, fan, pot, soap],
    animate(t) {
      spin.rotation.z = t * 9;
      bubbles.forEach((b, i) => (b.position.y = 0.76 + ((t * 0.4 + i / 9) % 1) * 0.76));
    },
  };
}

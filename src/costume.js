import * as THREE from "../lib/three.module.js";
import { rack } from "./wardrobe.js";

// Behåll figurens leder och verktyg. Byt bara material och de delar som
// hör till garderoben. Varje modell skapas högst en gång per figur.
export function dresser(figure, M, mat, haircut) {
  const { head, body, outfit, armL, armR, legL, legR } = figure.userData;
  const { skin, nose, brows, shirt, pants, shoe, originals } = outfit;
  const colors = [skin, nose, brows, shirt, pants, shoe];
  const saved = colors.map((m) => m.color.clone());
  const hair = mat(0xe0a040), frame = mat(0xe86a33), cream = mat(0xffedcd);
  const gold = mat(0xf6be43), dark = mat(0x282133), plum = mat(0x7d214a);
  const variants = rack.map(() => []);
  const selected = [];
  let previous = null;
  function build(i, style) {
    const parts = [];
    const put = (parent, geometry, paint, x, y, z) => {
      const m = M(geometry, paint, x, y, z, parent);
      parts.push(m);
      return m;
    };
    const box = (g, m, x, y, z, w, h, d) => put(g, new THREE.BoxGeometry(w, h, d), m, x, y, z);
    const drum = (g, m, y, top, base, height) =>
      put(g, new THREE.CylinderGeometry(top, base, height, 24), m, 0, y, 0);
    if (i === 0) {
      const group = new THREE.Group();
      head.add(group);
      haircut(group, ["quiff", "cap", "bun", "afro"][style], hair);
      if (style === 3) {
        const curl = new THREE.SphereGeometry(0.113, 10, 8);
        for (let j = 0; j <= 10; j++) {
          const a = j * Math.PI / 10;
          put(group, curl, hair, 0.504 * Math.cos(a), 0.18 + 0.418 * Math.sin(a), -0.008);
        }
      }
      parts.push(group);
    }
    if (i === 2) {
      if (style === 0) box(body, gold, 0, 0.48, 0.343, 0.105, 0.45, 0.046);
      if (style === 1) drum(body, shirt, 0.78, 0.31, 0.326, 0.18);
      if (style === 2) {
        box(body, cream, 0, 0.5, 0.337, 0.18, 0.4, 0.045);
        for (const y of [0.39, 0.49]) box(body, dark, 0, y, 0.365, 0.034, 0.034, 0.012);
        box(body, plum, 0, 0.63, 0.413, 0.085, 0.083, 0.072);
      }
      if (style === 3) {
        drum(body, cream, 0.42, 0.345, 0.345, 0.072);
        drum(body, gold, 0.34, 0.346, 0.346, 0.052);
        box(body, cream, 0, 0.46, 0.345, 0.036, 0.58, 0.036);
      }
    }
    for (const k of [-1, 1]) {
      const leg = k === -1 ? legL : legR;
      if (i === 1) {
        if (style === 0 || style === 3) {
          const stache = put(head, new THREE.SphereGeometry(0.095, 12, 8), hair, 0.087 * k, -0.098, 0.431);
          stache.scale.set(1.25, 0.44, 0.55);
          stache.rotation.z = -k * 0.25;
        }
        if (style >= 2)
          box(head, hair, k * 0.39, 0.02, 0.124, 0.095, 0.33, 0.18).rotation.x = -0.18;
      }
      if (i === 2) {
        if (style === 0)
          put(body, new THREE.ConeGeometry(0.15, 0.43, 3), cream, 0.16 * k, 0.57, 0.32).rotation.z = Math.PI + k * 0.32;
        if (style === 2)
          put(body, new THREE.ConeGeometry(0.102, 0.16, 8), plum, k * 0.092, 0.63, 0.376).rotation.z = k * Math.PI / 2;
        if (style === 3)
          drum(k === -1 ? armL : armR, cream, -0.24, 0.105, 0.105, 0.09);
      }
      if (i === 3) {
        if (style === 1 || style === 3) drum(leg, pants, -0.242, 0.112, 0.176, 0.37);
        if (style === 2) box(leg, cream, k * 0.115, -0.212, 0, 0.023, 0.36, 0.053);
        if (style === 3) {
          drum(leg, gold, -0.397, 0.177, 0.181, 0.036);
          drum(leg, cream, -0.345, 0.163, 0.17, 0.023);
        }
      }
      if (i === 4) {
        if (style === 1) box(leg, cream, 0, -0.457, 0.2, 0.291, 0.172, 0.086);
        if (style >= 2) box(leg, gold, 0, -0.567, 0.096, 0.304, 0.079, 0.45);
        if (style === 3) {
          drum(leg, shoe, -0.324, 0.154, 0.151, 0.215);
          drum(leg, cream, -0.228, 0.16, 0.16, 0.049);
        }
      }
      if (i === 5 && style) {
        const x = k * 0.16, y = 0.08;
        if (style === 3) {
          const points = Array.from({ length: 10 }, (_, j) => {
            const a = j * Math.PI / 5, r = j % 2 ? 0.107 : 0.174;
            return new THREE.Vector3(Math.sin(a) * r, Math.cos(a) * r, 0);
          });
          const line = new THREE.CatmullRomCurve3(points, true, "catmullrom", 0.18);
          put(head, new THREE.TubeGeometry(line, 64, 0.022, 6, true), frame, x, y, 0.554);
        } else {
          const rim = put(head, new THREE.TorusGeometry(0.138, 0.016, 8, 24), frame, x, y, 0.551);
          if (style === 2) rim.scale.y = 0.81;
        }
        if (style > 1) {
          const lens = put(head, new THREE.CircleGeometry(style === 2 ? 0.139 : 0.105, 24), dark, x, y, 0.543);
          lens.scale.y = style === 2 ? 0.81 : 1;
          box(head, cream, x - 0.038, y + 0.045, 0.55, 0.062, 0.014, 0.01).rotation.z = 0.67;
        }
        box(head, frame, k * 0.358, 0.088, 0.31, 0.024, 0.027, 0.503).rotation.y = -k * 0.26;
        if (k === 1) box(head, frame, 0, y, 0.552, 0.13, 0.026, 0.03);
      }
    }
    return parts;
  }

  return (look) => {
    if (previous === look || (previous && look && previous.every((v, i) => v === look[i]))) return;
    previous = look;
    for (const m of originals) m.visible = !look;
    if (outfit.cap) {
      outfit.cap.position.y = look ? [0.147, 0, 0.037, 0.198][look[0]] : 0;
      outfit.cap.scale.setScalar(look?.[0] === 3 ? 1.16 : 1);
    }
    selected.forEach((parts) => parts.forEach((m) => (m.visible = false)));
    if (!look) {
      colors.forEach((m, i) => m.color.copy(saved[i]));
      return;
    }
    const paints = [hair, skin, shirt, pants, shoe, frame];
    paints.forEach((paint, i) => {
      const style = look[2 * i];
      paint.color.setHex(rack[i].colors[look[2 * i + 1]][1]);
      selected[i] = variants[i][style] ??= build(i, style);
      for (const m of selected[i]) m.visible = true;
    });
    nose.color.copy(skin.color).multiplyScalar(0.92);
    brows.color.copy(hair.color);
  };
}

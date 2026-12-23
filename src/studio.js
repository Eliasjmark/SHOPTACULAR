import { sets } from "./sets.js";
import { paintSet, appliances, stagePresence, highlights } from "./scenic.js";
import { makeProducts } from "./props.js";
import { makeLateProducts } from "./props-late.js";
import { dresser } from "./costume.js";
import { fittingStage } from "./fitting-stage.js";
import { cinema, SetMaterial } from "./cinema.js";
import * as THREE from "../lib/three.module.js";
export function studio() {
  const STYLE = "C";
  const W = 1920,
    H = 1080;
  // ---------- Paletter per stil ----------
  const PAL = {
    C: {
      // Retro 70-tal: varma orange, senap, petrol, brun
      bg: 0x2b1a12,
      floor: 0x6b3f2a,
      floorLine: 0x7d4c33,
      stage: 0xf2c14e,
      stageEdge: 0xe86a33,
      wall: 0x8a5a3c,
      wallAccent: 0xe86a33,
      logoBg: "#2a7f7a",
      logoText: "#f2c14e",
      logoText2: "#ffe9c7",
      counter: 0xe86a33,
      counterStripe: 0xf2c14e,
      metal: 0xc7b89a,
      dark: 0x3a2618,
      wood: 0x9b5f36,
      skin: [0xf0c09a, 0xb87a52, 0xe5a982, 0x7e4f33],
      hair: [0x5a3418, 0xc4451c, 0x26170e, 0xe0a040],
      shirts: [0xe86a33, 0x2a7f7a, 0xf2c14e, 0xb5523b],
      pants: 0x4a3122,
      smoke: 0xe8dcc6,
      fire: 0xff7a1a,
      spark: 0xffd36b,
      beam: 0xffe0a0,
      onair: 0xd9341c,
    },
  }[STYLE];

  // ---------- Renderare ----------
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setSize(W, H, false);
  renderer.setPixelRatio(1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = STYLE === "B" ? THREE.PCFShadowMap : THREE.PCFShadowMap;
  document.getElementById("wrap").appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(PAL.bg);

  // Stegvis toon-ljus
  function gradMap(steps) {
    const d = new Uint8Array(steps.length * 4);
    steps.forEach((v, i) => {
      d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v;
      d[i * 4 + 3] = 255;
    });
    const t = new THREE.DataTexture(d, steps.length, 1, THREE.RGBAFormat);
    t.minFilter = t.magFilter = THREE.NearestFilter;
    t.needsUpdate = true;
    return t;
  }
  const G = STYLE === "A" ? gradMap([110, 190, 255]) : gradMap([98, 148, 212, 255]);
  let film = null;
  function mat(color, o = {}) {
    if (o.basic)
      return new THREE.MeshBasicMaterial({
        color,
        transparent: !!o.opacity,
        opacity: o.opacity ?? 1,
        depthWrite: !o.opacity,
        blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending,
      });
    if (STYLE === "B")
      return new THREE.MeshStandardMaterial({
        color,
        roughness: o.rough ?? 0.45,
        metalness: o.metal ?? 0,
        transparent: !!o.opacity,
        opacity: o.opacity ?? 1,
        emissive: o.emis ?? 0x000000,
      });
    return new SetMaterial({
      color,
      gradientMap: film?.ramp ?? G,
      transparent: !!o.opacity,
      opacity: o.opacity ?? 1,
      emissive: o.emis ?? 0x000000,
    });
  }

  function M(geo, material, x = 0, y = 0, z = 0, parent = scene, o = {}) {
    const m = new THREE.Mesh(geo, material);
    m.position.set(x, y, z);
    m.castShadow = o.cast ?? true;
    m.receiveShadow = o.recv ?? true;

    parent.add(m);
    return m;
  }

  // ---------- Ljus ----------
  const ambient = new THREE.AmbientLight(STYLE === "C" ? 0xffd9b0 : 0xb9c0ff, STYLE === "C" ? 1.0 : 1.1);
  const sun = new THREE.DirectionalLight(STYLE === "C" ? 0xffe2b8 : 0xffffff, 2.0);
  sun.position.set(-6, 16, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 12, bottom: -12, near: 1, far: 50 });
  sun.shadow.bias = -0.0008;
  scene.add(ambient, sun);

  // ---------- Studion ----------
  const floor = M(new THREE.BoxGeometry(31, 0.2, 21), mat(PAL.floor), 0, -0.1, -0.5, scene, {
    noLine: true,
    cast: false,
  });
  const stageFloor = M(new THREE.BoxGeometry(12, 0.4, 4), mat(PAL.stage), 0, 0.2, 1);
  M(new THREE.BoxGeometry(12.1, 0.12, 0.12), mat(PAL.stageEdge), 0, 0.36, 3.02, scene, { noLine: true });
  for (let i = -5; i <= 5; i++)
    M(new THREE.SphereGeometry(0.07, 12, 8), mat(0xffffff, { basic: true }), i * 1.05, 0.22, 3.04, scene, {
      noLine: true,
      cast: false,
    });
  // Bakvägg med logga
  const wall = M(new THREE.BoxGeometry(13, 2.8, 0.3), mat(PAL.wall), -0.5, 1.4, -1.15);
  M(new THREE.BoxGeometry(13.1, 0.3, 0.4), mat(PAL.wallAccent), -0.5, 2.85, -1.15);
  function logoTex() {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 300;
    const g = c.getContext("2d");
    g.fillStyle = PAL.logoBg;
    g.beginPath();
    g.roundRect(8, 8, 1008, 284, 60);
    g.fill();
    g.lineWidth = 14;
    g.strokeStyle = PAL.logoText2;
    g.stroke();
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = "700 128px Barlow";
    g.fillStyle = "#00000055";
    g.fillText("SHOPTACULAR!", 520, 132);
    g.fillStyle = PAL.logoText;
    g.fillText("SHOPTACULAR!", 512, 124);
    g.font = "700 52px Barlow";
    g.fillStyle = PAL.logoText2;
    g.fillText("★  LIVE EVERY NIGHT  ★", 512, 240);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }
  const logo = M(
    new THREE.PlaneGeometry(5.6, 1.64),
    new THREE.MeshBasicMaterial({ map: logoTex(), transparent: true }),
    -1.6,
    1.65,
    -0.99,
    scene,
    { noLine: true, cast: false },
  );
  // ON AIR-skylt
  function signTex(text, bg, fg) {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 96;
    const g = c.getContext("2d");
    g.fillStyle = bg;
    g.fillRect(0, 0, 256, 96);
    g.fillStyle = fg;
    g.font = "700 58px Barlow";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(text, 128, 50, 242);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  const onair = new THREE.Group();
  onair.position.set(4.4, 3.4, -1.15);
  scene.add(onair);
  M(new THREE.BoxGeometry(1.5, 0.6, 0.2), mat(PAL.dark), 0, 0, 0, onair);
  const onairFace = M(
    new THREE.PlaneGeometry(1.36, 0.48),
    new THREE.MeshBasicMaterial({
      map: signTex("ON AIR", "#" + new THREE.Color(PAL.onair).getHexString(), "#ffffff"),
    }),
    0,
    0,
    0.11,
    onair,
    { noLine: true },
  );
  // Disk på scenen
  M(new THREE.BoxGeometry(3.2, 1.0, 1.1), mat(PAL.counter), 0.6, 0.9, 0.5);
  M(new THREE.BoxGeometry(3.25, 0.16, 1.15), mat(PAL.counterStripe), 0.6, 0.75, 0.5, scene, { noLine: true });
  M(new THREE.BoxGeometry(3.4, 0.08, 1.25), mat(PAL.counterStripe), 0.6, 1.44, 0.5);
  const counterFront = paintSet(scene, M, mat, floor, stageFloor);

  // ---------- Figurer ----------
  function haircut(head, hs, hairM) {
    if (hs === "cap") {
      const h = M(
        new THREE.SphereGeometry(0.46, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.45),
        hairM,
        0,
        0.03,
        -0.02,
        head,
      );
      h.rotation.x = -0.25;
    }
    if (hs === "quiff") {
      M(
        new THREE.SphereGeometry(0.46, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.42),
        hairM,
        0,
        0.04,
        -0.03,
        head,
      ).rotation.x = -0.3;
      const q = M(new THREE.SphereGeometry(0.22, 16, 12), hairM, 0.05, 0.42, 0.18, head);
      q.scale.set(1.3, 0.8, 1.1);
    }
    if (hs === "bun") {
      M(
        new THREE.SphereGeometry(0.46, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5),
        hairM,
        0,
        0.02,
        -0.04,
        head,
      ).rotation.x = -0.2;
      M(new THREE.SphereGeometry(0.17, 16, 12), hairM, 0, 0.42, -0.25, head);
    }
    if (hs === "afro") {
      const a = M(new THREE.SphereGeometry(0.58, 20, 16), hairM, 0, 0.18, -0.12, head);
      a.scale.set(1, 0.85, 0.95);
    }
  }
  function person(o) {
    const g = new THREE.Group();
    const skin = mat(o.skin),
      shirt = mat(o.shirt),
      pants = mat(o.pants ?? PAL.pants),
      hairM = mat(o.hair),
      brows = mat(o.hair, { basic: true }),
      nose = mat(new THREE.Color(o.skin).multiplyScalar(0.92)),
      shoe = mat(PAL.dark);
    const originals = [];
    g.userData.outfit = { skin, shirt, pants, shoe, brows, nose, originals };
    const body = new THREE.Group();
    body.position.y = 0.62;
    g.add(body);
    g.userData.body = body;
    M(new THREE.CapsuleGeometry(0.34, 0.42, 6, 16), shirt, 0, 0.42, 0, body);
    if (o.tie) originals.push(M(new THREE.BoxGeometry(0.1, 0.36, 0.05), mat(o.tie), 0, 0.5, 0.33, body));
    // Huvud
    const head = new THREE.Group();
    head.position.y = 1.2;
    body.add(head);
    g.userData.head = head;
    M(new THREE.SphereGeometry(0.44, 28, 20), skin, 0, 0, 0, head);
    const eyeW = mat(0xffffff, { basic: STYLE !== "B" }),
      pupil = mat(0x1a1a22, { basic: true });
    const eyes = new THREE.Group();
    eyes.position.y = 0.08;
    head.add(eyes);
    g.userData.eyes = eyes;
    g.userData.brows = [];
    for (const s of [-1, 1]) {
      if (!o.headset) {
        const ear = M(new THREE.SphereGeometry(0.094, 10, 8), skin, s * 0.428, -0.024, 0.013, head);
        ear.scale.set(0.84, 1.18, 0.79);
      }
      M(
        new THREE.SphereGeometry(0.021, 7, 5),
        mat(0xfffcdd, { basic: true }),
        s * 0.16 - 0.017,
        0.025,
        0.524,
        eyes,
      );
      M(
        new THREE.SphereGeometry(o.bigEyes ? 0.13 : 0.1, 16, 12),
        eyeW,
        s * 0.16,
        0,
        0.36,
        eyes,
        { noLine: true },
      );
      M(
        new THREE.SphereGeometry(o.bigEyes ? 0.065 : 0.055, 12, 10),
        pupil,
        s * 0.16 + (o.look ?? 0) * 0.03,
        0,
        0.47,
        eyes,
        { noLine: true },
      );
      const brow = M(
        new THREE.BoxGeometry(0.17, 0.035, 0.04),
        brows,
        s * 0.16,
        0.27 + (o.brow ?? 0) * s * 0.03,
        0.4,
        head,
        { noLine: true },
      );
      g.userData.brows.push(brow);
    }
    M(
      new THREE.SphereGeometry(0.06, 10, 8),
      nose,
      0,
      -0.04,
      0.44,
      head,
      { noLine: true },
    );
    // Mun
    if (o.mouth === "O")
      M(new THREE.SphereGeometry(0.08, 12, 10), mat(0x5a1a22, { basic: true }), 0, -0.2, 0.39, head, {
        noLine: true,
      });
    else {
      const smile = new THREE.Group();
      smile.position.y = -0.15;
      head.add(smile);
      g.userData.smile = smile;
      const m = M(
        new THREE.TorusGeometry(0.11, 0.028, 8, 16, Math.PI),
        mat(0x5a1a22, { basic: true }),
        0,
        0,
        0.4,
        smile,
        { noLine: true },
      );
      m.rotation.z = Math.PI;
      if (o.mouth === "grin")
        M(
          new THREE.CircleGeometry(0.105, 16, 0, Math.PI),
          mat(0xffffff, { basic: true }),
          0,
          -0.005,
          0.405,
          smile,
          { noLine: true },
        ).rotation.z = Math.PI;
    }
    const hair = new THREE.Group();
    head.add(hair);
    haircut(hair, o.hairStyle ?? "cap", hairM);
    originals.push(hair);
    if (o.headset) {
      M(new THREE.TorusGeometry(0.47, 0.03, 8, 24, Math.PI), mat(PAL.dark), 0, 0.03, 0, head, {
        noLine: true,
      });
      M(new THREE.SphereGeometry(0.09, 10, 8), mat(PAL.dark), 0.46, 0, 0, head);
      M(new THREE.CylinderGeometry(0.015, 0.015, 0.35), mat(PAL.dark), 0.4, -0.2, 0.15, head, {
        noLine: true,
      }).rotation.x = 1.0;
    }
    if (o.cap) {
      const cap = new THREE.Group();
      head.add(cap);
      g.userData.outfit.cap = cap;
      M(
        new THREE.SphereGeometry(0.47, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.4),
        mat(o.cap),
        0,
        0.05,
        0,
        cap,
      );
      M(
        new THREE.CylinderGeometry(0.3, 0.3, 0.04, 20, 1, false, -Math.PI / 2, Math.PI),
        mat(o.cap),
        0,
        0.12,
        0.3,
        cap,
      );
    }
    // Armar och ben (leder som grupper)
    function limb(parent, x, y, len, rad, m2, end) {
      const p = new THREE.Group();
      p.position.set(x, y, 0);
      parent.add(p);
      M(new THREE.CapsuleGeometry(rad, len, 4, 10), m2, 0, -len / 2 - rad * 0.4, 0, p);
      if (end === "hand") M(new THREE.SphereGeometry(rad * 1.35, 12, 10), skin, 0, -len - rad, 0, p);
      if (end === "foot")
        M(new THREE.BoxGeometry(rad * 2.4, rad * 1.4, rad * 3.6), shoe, 0, -len - rad * 0.8, rad * 0.8, p);
      return p;
    }
    g.userData.armL = limb(body, -0.42, 0.72, 0.42, 0.1, shirt, "hand");
    g.userData.armR = limb(body, 0.42, 0.72, 0.42, 0.1, shirt, "hand");
    g.userData.legL = limb(g, -0.16, 0.66, 0.36, 0.12, pants, "foot");
    g.userData.legR = limb(g, 0.16, 0.66, 0.36, 0.12, pants, "foot");
    g.scale.setScalar(1.25);
    return g;
  }

  // Programledaren (P1)
  const host = person({
    skin: PAL.skin[0],
    shirt: PAL.shirts[0],
    hair: PAL.hair[3],
    hairStyle: "quiff",
    mouth: "grin",
    bigEyes: STYLE === "A",
    tie: PAL.stage,
    brow: 1,
  });
  host.position.set(-1.6, 0.4, 1.4);
  host.rotation.y = 0.35;
  scene.add(host);
  host.userData.armR.rotation.set(0, 0, 2.6); // vinkar upp
  host.userData.armL.rotation.set(-1.3, 0, 0.9); // pekar mot mixern
  host.userData.armL.rotation.order = "YXZ";
  host.userData.armL.rotation.y = -0.9;
  host.userData.body.rotation.z = -0.08;
  host.userData.head.rotation.x = -0.35;

  // Mixern som exploderar
  const blender = new THREE.Group();
  blender.position.set(0.9, 1.48, 0.55);
  scene.add(blender);
  M(new THREE.BoxGeometry(0.5, 0.35, 0.5), mat(PAL.shirts[1]), 0, 0.17, 0, blender);
  M(new THREE.CylinderGeometry(0.26, 0.2, 0.7, 20), mat(0xbfe8ff, { opacity: 0.55 }), 0, 0.7, 0, blender, {
    noLine: true,
  });
  M(new THREE.CylinderGeometry(0.232, 0.186, 0.5, 20), mat(0xff5aa0), 0, 0.62, 0, blender, { noLine: true });
  const lid = M(new THREE.CylinderGeometry(0.27, 0.27, 0.08, 20), mat(PAL.dark), 0, 1.08, 0, blender);
  lid.rotation.set(0.6, 0, 0.9);
  const rng = (() => {
    let s = 7;
    return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  })();
  // Strålkastare med ljuskägla mot programledaren
  function lightStand(x, z, ry) {
    const s = new THREE.Group();
    s.position.set(x, 0, z);
    s.rotation.y = ry;
    scene.add(s);
    M(new THREE.CylinderGeometry(0.05, 0.05, 3.2), mat(PAL.metal), 0, 1.6, 0, s);
    for (let i = 0; i < 3; i++) {
      const l = M(
        new THREE.CylinderGeometry(0.035, 0.035, 1.1),
        mat(PAL.metal),
        Math.cos(i * 2.1) * 0.35,
        0.4,
        Math.sin(i * 2.1) * 0.35,
        s,
        { noLine: true },
      );
      l.rotation.set(Math.sin(i * 2.1) * 0.6, 0, -Math.cos(i * 2.1) * 0.6);
    }
    const head = new THREE.Group();
    head.position.y = 3.25;
    head.rotation.x = -0.5;
    s.add(head);
    M(new THREE.BoxGeometry(0.75, 0.6, 0.6), mat(PAL.dark), 0, 0, 0, head);
    M(new THREE.CircleGeometry(0.25, 20), mat(PAL.beam, { basic: true }), 0, 0, 0.31, head, { noLine: true });
    return s;
  }
  lightStand(-5.6, 3.6, 0.6);
  lightStand(5.4, 3.8, -0.7);
  const beam = M(
    new THREE.ConeGeometry(1.3, 4.2, 24, 1, true),
    mat(PAL.beam, { basic: true, opacity: STYLE === "B" ? 0.18 : 0.12, add: STYLE !== "B" }),
    -3.4,
    2.4,
    2.9,
    scene,
    { noLine: true, cast: false },
  );
  beam.rotation.set(-0.45, 0, -0.75);

  // TV-kameror på stativ
  function tvCam(x, z, ry, label) {
    const s = new THREE.Group();
    s.position.set(x, 0, z);
    s.rotation.y = ry;
    scene.add(s);
    for (let i = 0; i < 3; i++) {
      const l = M(
        new THREE.CylinderGeometry(0.04, 0.04, 1.5),
        mat(PAL.metal),
        Math.cos(i * 2.1) * 0.3,
        0.7,
        Math.sin(i * 2.1) * 0.3,
        s,
        { noLine: true },
      );
      l.rotation.set(Math.sin(i * 2.1) * 0.35, 0, -Math.cos(i * 2.1) * 0.35);
    }
    const body = M(new THREE.BoxGeometry(0.55, 0.55, 0.95), mat(PAL.dark), 0, 1.55, 0, s);
    M(new THREE.CylinderGeometry(0.2, 0.24, 0.4, 18), mat(PAL.metal), 0, 1.55, -0.65, s).rotation.x =
      Math.PI / 2;
    M(new THREE.SphereGeometry(0.06, 8, 6), mat(PAL.onair, { basic: true }), 0.2, 1.88, 0.2, s, {
      noLine: true,
    });
    return s;
  }
  const cam1 = tvCam(-6.2, 6.65, -0.74);
  tvCam(2.8, 5.2, -0.3);
  // Kameraoperatör (P2)
  const op = person({
    skin: PAL.skin[1],
    shirt: PAL.shirts[1],
    hair: PAL.hair[2],
    hairStyle: "cap",
    cap: PAL.shirts[1],
    mouth: "smile",
    look: -1,
  });
  op.position.set(-3.4, 0, 6.0);
  op.rotation.y = Math.PI + 0.35;
  scene.add(op);
  op.userData.armL.rotation.x = -1.3;
  op.userData.armR.rotation.x = -1.3;
  op.userData.head.rotation.x = 0.15;

  // Bakom kulisserna: rekvisitabord
  M(new THREE.BoxGeometry(3.0, 0.12, 1.3), mat(PAL.wood), -4.2, 0.95, -4.2);
  for (const [x, z] of [
    [-5.55, -4.75],
    [-2.85, -4.75],
    [-5.55, -3.65],
    [-2.85, -3.65],
  ])
    M(new THREE.BoxGeometry(0.12, 0.95, 0.12), mat(PAL.wood), x, 0.47, z, scene, { noLine: true });
  const boxColors = [PAL.shirts[2], PAL.shirts[3], PAL.stage, PAL.shirts[1]];
  for (let i = 0; i < 4; i++) {
    const b = M(
      new THREE.BoxGeometry(0.55, 0.45 + (i % 2) * 0.2, 0.5),
      mat(boxColors[i]),
      -5.2 + i * 0.68,
      1.25 + (i % 2) * 0.1,
      -4.3,
    );
    b.rotation.y = (rng() - 0.5) * 0.5;
  }
  // Städaren (P3) sopar skum på scenkanten
  const prop = person({
    skin: PAL.skin[2],
    shirt: PAL.shirts[2],
    hair: PAL.hair[1],
    hairStyle: "cap",
    mouth: "O",
    bigEyes: true,
  });
  prop.position.set(3.1, 0.4, 2.2);
  prop.rotation.y = -Math.PI / 2 + 0.3;
  scene.add(prop);
  prop.userData.body.rotation.x = 0.35;
  prop.userData.head.rotation.x = -0.5;
  prop.userData.legL.rotation.x = 0.5;
  prop.userData.legR.rotation.x = -0.4;
  prop.userData.armL.rotation.x = -0.9;
  prop.userData.armR.rotation.x = -0.7;
  const broom = new THREE.Group();
  broom.position.set(0, 0.1, 0.75);
  broom.rotation.x = 0.75;
  prop.userData.body.add(broom);
  M(new THREE.CylinderGeometry(0.035, 0.035, 1.6, 8), mat(PAL.wood), 0, 0, 0, broom);
  M(new THREE.BoxGeometry(0.55, 0.22, 0.14), mat(PAL.stage), 0, -0.85, 0, broom);
  // Telefonbordet med anställd bot
  M(new THREE.BoxGeometry(3.2, 0.1, 1.1), mat(PAL.wood), 5.0, 0.85, -4.3);
  M(new THREE.BoxGeometry(3.1, 0.8, 0.08), mat(PAL.wood), 5.0, 0.42, -4.8, scene, { noLine: true });
  for (let i = 0; i < 3; i++) {
    const ph = new THREE.Group();
    ph.position.set(4.0 + i * 1.0, 0.95, -4.25);
    ph.rotation.z = i === 2 ? 0.25 : 0;
    scene.add(ph);
    M(new THREE.BoxGeometry(0.42, 0.14, 0.32), mat([PAL.onair, PAL.shirts[1], PAL.stage][i]), 0, 0, 0, ph);
    if (i !== 1)
      M(new THREE.CapsuleGeometry(0.05, 0.32, 4, 8), mat(PAL.dark), 0, 0.13, 0, ph).rotation.z = Math.PI / 2;
  }
  const chair = new THREE.Group();
  chair.position.set(5.0, 0, -3.35);
  scene.add(chair);
  M(new THREE.BoxGeometry(0.7, 0.1, 0.7), mat(PAL.dark), 0, 0.5, 0, chair);
  M(new THREE.CylinderGeometry(0.05, 0.05, 0.5), mat(PAL.metal), 0, 0.25, 0, chair, { noLine: true });
  const bot = person({
    skin: PAL.skin[3],
    shirt: PAL.shirts[3],
    hair: PAL.hair[0],
    hairStyle: "bun",
    mouth: "smile",
    headset: true,
    look: 1,
  });
  bot.position.set(5.0, 0, -3.35);
  bot.rotation.y = Math.PI;
  scene.add(bot);
  bot.userData.legL.rotation.x = -1.4;
  bot.userData.legR.rotation.x = -1.4;
  bot.position.y = -0.08;
  bot.userData.armL.rotation.set(-1.6, 0, -0.3);
  bot.userData.armR.rotation.set(-0.6, 0, 2.2);

  // Rymmande robotdammsugare
  const robo = new THREE.Group();
  robo.position.set(4.2, 0, 3.9);
  scene.add(robo);
  M(new THREE.CylinderGeometry(0.38, 0.4, 0.14, 24), mat(PAL.metal), 0, 0.08, 0, robo);
  M(new THREE.SphereGeometry(0.06, 8, 6), mat(PAL.spark, { basic: true }), 0.15, 0.17, 0.2, robo, {
    noLine: true,
  });
  // Kablar på golvet
  function cable(pts, color) {
    const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], 0.04, p[1])));
    M(new THREE.TubeGeometry(c, 60, 0.04, 6), mat(color), 0, 0, 0, scene, { noLine: true, cast: false });
  }
  cable(
    [
      [-3.0, 5.0],
      [-4.5, 5],
      [-6, 4.5],
      [-7.5, 2],
      [-7.5, -3],
    ],
    PAL.dark,
  );
  cable(
    [
      [2.8, 5.2],
      [4.5, 5.5],
      [6.5, 3],
      [7.2, -1],
      [6.5, -3.5],
    ],
    PAL.dark,
  );

  // ================= HELA STUDION =================
  const C2 = {
    panel: 0x7a4a2e,
    panelDark: 0x5b3420,
    carpet: 0xa8452b,
    concrete: 0x77685a,
    cream: 0xffe9c7,
    teal: 0x2a7f7a,
    mustard: 0xf2c14e,
    orange: 0xe86a33,
    brown: 0x3a2618,
    glass: 0x9fd6d0,
    red: 0xd9341c,
    green: 0x6a8f3a,
    olive: 0x8a8a3a,
  };
  // Golvytor: heltäckningsmatta framför scenen, betong i lager och lastkaj
  M(new THREE.BoxGeometry(15.5, 0.02, 5.6), mat(C2.carpet), -0.3, 0.01, 6.0, scene, {
    noLine: true,
    cast: false,
  });
  M(new THREE.BoxGeometry(6.6, 0.02, 5.0), mat(C2.concrete), -11.8, 0.01, -7.4, scene, {
    noLine: true,
    cast: false,
  });
  M(new THREE.BoxGeometry(7.0, 0.02, 5.0), mat(C2.concrete), 11.5, 0.01, -7.4, scene, {
    noLine: true,
    cast: false,
  });
  for (let i = 0; i < 6; i++)
    M(new THREE.BoxGeometry(0.25, 0.022, 1.2), mat(C2.mustard), 8.6 + i * 1.1, 0.012, -5.2, scene, {
      noLine: true,
      cast: false,
    }).rotation.y = 0.6;
  // Ytterväggar med träpanel (bakvägg med öppning för lastbilen)
  function panelWall(x, z, len, rotY, h = 3.2) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    scene.add(g);
    M(new THREE.BoxGeometry(len, h, 0.3), mat(C2.panel), 0, h / 2, 0, g);
    for (let i = -len / 2 + 0.6; i < len / 2; i += 1.2)
      M(new THREE.BoxGeometry(0.06, h - 0.2, 0.05), mat(C2.panelDark), i, h / 2, 0.17, g, {
        noLine: true,
        cast: false,
      });
    M(new THREE.BoxGeometry(len, 0.18, 0.36), mat(C2.orange), 0, h, 0, g, { noLine: true });
    M(new THREE.BoxGeometry(len, 0.35, 0.34), mat(C2.brown), 0, 0.17, 0, g, { noLine: true, cast: false });
    return g;
  }
  panelWall(-2.75, -10.0, 24.5, 0);
  panelWall(14.25, -10.0, 1.5, 0);
  panelWall(-15.3, -0.5, 19.3, Math.PI / 2);
  panelWall(15.3, -0.5, 19.3, Math.PI / 2);
  // Affischer på bakväggen
  function poster(x, y, z, title, sub, bg, fg, rotY = 0) {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 340;
    const g = c.getContext("2d");
    g.fillStyle = bg;
    g.fillRect(0, 0, 256, 340);
    g.fillStyle = fg;
    g.beginPath();
    g.arc(128, 150, 78, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = bg;
    g.beginPath();
    g.arc(128, 150, 50, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = fg;
    g.font = "700 40px Barlow";
    g.textAlign = "center";
    g.fillText(title, 128, 290);
    g.font = "700 22px Barlow";
    g.fillText(sub, 128, 320);
    g.font = "700 30px Barlow";
    g.fillText("NEW!", 128, 50);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    const m = M(new THREE.PlaneGeometry(1.2, 1.6), new THREE.MeshBasicMaterial({ map: t }), x, y, z, scene, {
      noLine: true,
      cast: false,
    });
    m.rotation.y = rotY;
  }
  poster(-6.2, 1.9, -9.82, "DISCO MOP", "cleans while you dance", "#2a7f7a", "#f2c14e");
  poster(-1.5, 1.9, -9.82, "HAIR-O-MATIC", "coming up next", "#e86a33", "#ffe9c7");
  poster(2.2, 1.9, -9.82, "TURBO TOAST", "4 slices / sec", "#f2c14e", "#3a2618");
  poster(15.12, 1.9, -6.0, "SAFETY 1st", "mostly", "#d9341c", "#ffe9c7", -Math.PI / 2);
  // Krukväxter
  function plant(x, z, s = 1) {
    M(new THREE.CylinderGeometry(0.32 * s, 0.24 * s, 0.55 * s, 14), mat(C2.orange), x, 0.27 * s, z);
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9,
        r = 0.25 * s;
      const l = M(
        new THREE.SphereGeometry(0.28 * s, 10, 8),
        mat(i % 2 ? C2.green : C2.olive),
        x + Math.cos(a) * r,
        (0.75 + (i % 3) * 0.28) * s,
        z + Math.sin(a) * r,
      );
      l.scale.set(1, 1.5, 1);
    }
  }
  plant(7.6, -1.9);
  plant(-8.7, 3.2);
  plant(-14.4, 8.4, 1.2);
  plant(14.3, 8.2);

  // ---- LAGRET (bak till vänster) ----
  function shelf(x, z, len, rotY) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    scene.add(g);
    for (const sx of [-len / 2, len / 2])
      for (const sz of [-0.45, 0.45])
        M(new THREE.BoxGeometry(0.08, 2.6, 0.08), mat(C2.teal), sx, 1.3, sz, g, { noLine: true });
    for (let lv = 0; lv < 3; lv++) {
      M(new THREE.BoxGeometry(len, 0.07, 1.0), mat(C2.teal), 0, 0.35 + lv * 0.85, 0, g, { noLine: true });
      for (let bx = -len / 2 + 0.4; bx < len / 2 - 0.2; bx += 0.62 + rng() * 0.2) {
        if (rng() < 0.2) continue;
        const h = 0.35 + rng() * 0.3;
        const box = M(
          new THREE.BoxGeometry(0.52, h, 0.7),
          mat([0xc28e5c, 0xb07a48, C2.mustard, C2.cream][Math.floor(rng() * 4)]),
          bx,
          0.39 + lv * 0.85 + h / 2,
          0,
          g,
        );
        box.rotation.y = (rng() - 0.5) * 0.3;
      }
    }
    return g;
  }
  shelf(-11.8, -9.2, 5.2, 0);
  shelf(-14.3, -6.6, 3.4, Math.PI / 2);
  for (let i = 0; i < 6; i++)
    M(
      new THREE.BoxGeometry(0.6, 0.5, 0.6),
      mat(0xc28e5c),
      -12.6 + (i % 3) * 0.65,
      0.25 + Math.floor(i / 3) * 0.5,
      -6.2,
      scene,
    ).rotation.y = (rng() - 0.5) * 0.4;
  // Sopnedkast
  M(new THREE.BoxGeometry(1.3, 1.5, 0.9), mat(PAL.metal), -7.4, 0.75, -9.4);
  M(new THREE.BoxGeometry(1.0, 0.6, 0.06), mat(C2.brown), -7.4, 1.05, -8.93, scene, { noLine: true });
  M(
    new THREE.PlaneGeometry(1.0, 0.3),
    new THREE.MeshBasicMaterial({ map: signTex("TRASH", "#2a7f7a", "#f2c14e") }),
    -7.4,
    1.75,
    -8.94,
    scene,
    { noLine: true, cast: false },
  );
  // Gamla tv-apparater staplade
  for (let i = 0; i < 5; i++) {
    const x = -8.9 + (i % 3) * 0.95 - (i > 2 ? -0.45 : 0),
      y = i > 2 ? 0.95 : 0.4;
    const tv = new THREE.Group();
    tv.position.set(x - 0.8, y, -5.2 + 0.0);
    tv.rotation.y = 0.3;
    scene.add(tv);
  }

  // ---- LASTKAJEN (bak till höger) ----
  const truck = new THREE.Group();
  truck.position.set(11.5, 0, -12.4);
  scene.add(truck);
  M(new THREE.BoxGeometry(3.0, 3.0, 5.2), mat(C2.cream), 0, 1.9, 0, truck);
  M(new THREE.BoxGeometry(3.05, 0.5, 5.25), mat(C2.orange), 0, 2.2, 0, truck, { noLine: true });
  M(new THREE.BoxGeometry(2.6, 2.4, 0.05), mat(0x2a1a10), 0, 1.75, 2.62, truck, { noLine: true });
  for (const x of [-1.2, 1.2])
    M(new THREE.CylinderGeometry(0.4, 0.4, 0.3, 16), mat(PAL.dark), x, 0.4, 1.4, truck).rotation.z =
      Math.PI / 2;
  for (let i = 0; i < 4; i++)
    M(
      new THREE.BoxGeometry(0.6, 0.5, 0.6),
      mat(0xc28e5c),
      11.0 + (i % 2) * 0.7,
      0.9 + Math.floor(i / 2) * 0.5,
      -10.5,
      scene,
    );
  function pallet(x, z, n) {
    M(new THREE.BoxGeometry(1.3, 0.15, 1.1), mat(PAL.wood), x, 0.08, z);
    for (let i = 0; i < n; i++)
      M(
        new THREE.BoxGeometry(0.55, 0.45, 0.5),
        mat([0xc28e5c, C2.mustard, 0xb07a48][i % 3]),
        x - 0.3 + (i % 2) * 0.6,
        0.38 + Math.floor(i / 4) * 0.45,
        z - 0.25 + (Math.floor(i / 2) % 2) * 0.5,
        scene,
      ).rotation.y = (rng() - 0.5) * 0.3;
  }
  pallet(9.0, -8.2, 6);
  pallet(13.6, -7.6, 8);
  pallet(13.4, -5.6, 3);
  // Lastaren (P4) bär en låda
  const loader = person({
    skin: PAL.skin[0],
    shirt: C2.teal,
    hair: PAL.hair[0],
    hairStyle: "afro",
    mouth: "smile",
  });
  loader.position.set(9.6, 0, -5.6);
  loader.rotation.y = -Math.PI / 2 - 0.4;
  scene.add(loader);
  loader.userData.armL.rotation.x = -1.5;
  loader.userData.armR.rotation.x = -1.5;
  loader.userData.legL.rotation.x = 0.5;
  loader.userData.legR.rotation.x = -0.5;
  loader.userData.head.rotation.x = -0.4;
  const parcel = M(new THREE.BoxGeometry(0.7, 0.55, 0.6), mat(0xc28e5c), 0, 0.85, 0.65, loader.userData.body);

  // ---- KONTROLLRUMMET (vänster) ----
  M(new THREE.BoxGeometry(5.6, 2.4, 0.25), mat(C2.panel), -12.4, 1.2, -3.6);
  M(new THREE.BoxGeometry(5.6, 2.4, 0.25), mat(C2.panel), -12.4, 1.2, 2.6);
  M(new THREE.BoxGeometry(0.25, 0.9, 6.2), mat(C2.panel), -9.6, 0.45, -0.5);
  M(new THREE.BoxGeometry(0.12, 1.4, 6.0), mat(C2.glass, { opacity: 0.35 }), -9.6, 1.6, -0.5, scene, {
    noLine: true,
    cast: false,
  });
  M(new THREE.BoxGeometry(0.3, 0.12, 6.2), mat(C2.orange), -9.6, 2.35, -0.5, scene, { noLine: true });
  M(new THREE.BoxGeometry(1.1, 0.9, 4.6), mat(C2.brown), -10.5, 0.45, -0.6);
  M(new THREE.BoxGeometry(1.15, 0.06, 4.7), mat(C2.mustard), -10.5, 0.93, -0.6, scene, { noLine: true });
  for (let i = 0; i < 5; i++) {
    const mon = new THREE.Group();
    mon.position.set(-10.2, 1.25, -2.4 + i * 0.9);
    mon.rotation.y = -Math.PI / 2;
    scene.add(mon);
    M(new THREE.BoxGeometry(0.75, 0.6, 0.5), mat(0xd9c7a6), 0, 0, 0, mon);
    M(
      new THREE.PlaneGeometry(0.58, 0.44),
      mat([C2.teal, C2.orange, C2.mustard, C2.teal, C2.red][i], { basic: true }),
      0,
      0,
      -0.26,
      mon,
      { noLine: true },
    ).rotation.y = Math.PI;
  }
  for (let i = 0; i < 12; i++)
    M(
      new THREE.SphereGeometry(0.04, 6, 4),
      mat([C2.red, C2.mustard, 0x7cd94b][i % 3], { basic: true }),
      -10.45 + (i % 2) * 0.2,
      0.97,
      -2.6 + i * 0.38,
      scene,
      { noLine: true, cast: false },
    );
  const director = person({
    skin: PAL.skin[2],
    shirt: C2.red,
    hair: PAL.hair[3],
    hairStyle: "bun",
    mouth: "O",
    headset: true,
    bigEyes: true,
  });
  director.position.set(-11.7, 0, -0.6);
  director.rotation.y = Math.PI / 2;
  scene.add(director);
  director.userData.armL.rotation.set(0, 0, -2.6);
  director.userData.armR.rotation.set(0, 0, 2.6);
  M(new THREE.BoxGeometry(0.7, 0.1, 0.7), mat(PAL.dark), -12.3, 0.5, 1.4);
  M(new THREE.CylinderGeometry(0.05, 0.05, 0.5), mat(PAL.metal), -12.3, 0.25, 1.4, scene, { noLine: true });

  // ---- PERSONALRUMMET (fram till vänster) ----
  const sofa = new THREE.Group();
  sofa.position.set(-12.6, 0, 7.6);
  scene.add(sofa);
  M(new THREE.BoxGeometry(2.8, 0.5, 1.0), mat(C2.orange), 0, 0.35, 0, sofa);
  M(new THREE.BoxGeometry(2.8, 0.8, 0.3), mat(C2.orange), 0, 0.8, 0.45, sofa);
  for (const x of [-1.45, 1.45]) M(new THREE.BoxGeometry(0.3, 0.7, 1.0), mat(0xc4541f), x, 0.5, 0, sofa);
  for (const x of [-0.6, 0.6])
    M(new THREE.BoxGeometry(1.1, 0.18, 0.9), mat(C2.mustard), x, 0.68, -0.05, sofa, { noLine: true });
  M(new THREE.BoxGeometry(1.4, 0.45, 0.8), mat(PAL.wood), -12.6, 0.23, 5.9);
  M(new THREE.CylinderGeometry(0.12, 0.1, 0.2, 12), mat(C2.cream), -12.3, 0.55, 5.9);
  M(new THREE.CylinderGeometry(0.12, 0.1, 0.2, 12), mat(C2.teal), -12.9, 0.55, 5.8);
  M(new THREE.BoxGeometry(0.7, 0.9, 0.6), mat(PAL.metal), -14.6, 0.45, 4.4);
  M(new THREE.BoxGeometry(0.5, 0.55, 0.4), mat(PAL.dark), -14.6, 1.17, 4.45);
  const vend = M(new THREE.BoxGeometry(1.0, 2.2, 0.9), mat(C2.red), -10.3, 1.1, 8.4);
  M(new THREE.PlaneGeometry(0.6, 1.4), mat(0xffd36b, { basic: true }), -10.3, 1.25, 7.94, scene, {
    noLine: true,
    cast: false,
  }).rotation.y = Math.PI;
  M(new THREE.BoxGeometry(5.6, 1.0, 0.2), mat(C2.panel), -12.4, 0.5, 3.4);

  // ---- PUBLIKLÄKTAREN (höger) ----
  for (let i = 0; i < 3; i++) {
    M(
      new THREE.BoxGeometry(1.6, 0.5 * (i + 1), 7.2),
      mat(i % 2 ? C2.brown : C2.panel),
      9.4 + i * 1.6,
      0.25 * (i + 1),
      1.4,
    );
    M(
      new THREE.BoxGeometry(1.62, 0.08, 7.22),
      mat(C2.orange),
      9.4 + i * 1.6,
      0.5 * (i + 1) + 0.02,
      1.4,
      scene,
      { noLine: true },
    );
    for (let j = 0; j < 5; j++) {
      if ((i + j) % 4 === 3) continue;
      const a = person({
        skin: PAL.skin[(i + j) % 4],
        shirt: [C2.teal, C2.mustard, C2.red, C2.cream, C2.orange][(i * 2 + j) % 5],
        hair: PAL.hair[(i + j * 2) % 4],
        hairStyle: ["cap", "afro", "bun", "quiff"][(i + j) % 4],
        mouth: (i + j) % 2 ? "grin" : "O",
        bigEyes: true,
      });
      a.scale.setScalar(1.05);
      a.position.set(9.3 + i * 1.6, 0.5 * (i + 1) - 0.5, -1.3 + j * 1.35);
      a.rotation.y = -Math.PI / 2;
      scene.add(a);
      a.userData.legL.rotation.x = -1.4;
      a.userData.legR.rotation.x = -1.4;
      a.userData.head.rotation.x = -0.3;
      if ((i + j) % 2) {
        a.userData.armL.rotation.z = -2.7;
        a.userData.armR.rotation.z = 2.7;
      }
    }
  }
  const applause = new THREE.Group();
  applause.position.set(15.1, 3.0, 1.4);
  applause.rotation.y = -Math.PI / 2;
  scene.add(applause);
  M(new THREE.BoxGeometry(3.0, 0.8, 0.2), mat(PAL.dark), 0, 0, 0, applause);
  const applauseFace = M(
    new THREE.PlaneGeometry(2.8, 0.65),
    new THREE.MeshBasicMaterial({ map: signTex("APPLAUSE", "#d9341c", "#ffe9c7") }),
    0,
    0,
    0.11,
    applause,
    { noLine: true },
  );

  // OOPS SALE-lådan
  const oops = new THREE.Group();
  oops.position.set(7.4, 0, 4.4);
  oops.rotation.y = -0.4;
  scene.add(oops);
  M(new THREE.BoxGeometry(1.3, 0.8, 1.0), mat(PAL.wood), 0, 0.4, 0, oops);
  const os = new THREE.Group();
  os.position.set(0, 1.65, 0.3);
  oops.add(os);
  M(new THREE.CylinderGeometry(0.03, 0.03, 1.0), mat(PAL.wood), 0, -0.4, -0.05, os, { noLine: true });
  M(
    new THREE.PlaneGeometry(1.1, 0.42),
    new THREE.MeshBasicMaterial({ map: signTex("OOPS SALE", "#f2c14e", "#3a2618"), side: THREE.DoubleSide }),
    0,
    0.1,
    0,
    os,
    { noLine: true },
  ).rotation.x = -0.5;
  // ---------- Kameror och rendering ----------
  const camera = new THREE.PerspectiveCamera(36, W / H, 0.1, 100);
  function classicView() {
    camera.fov = 36;
    camera.position.set(-1.5, 30.5, 19.5);
    camera.lookAt(0.0, 0, -1.6);
    camera.updateProjectionMatrix();
  }
  classicView();
  // Produkter, kläder och rörliga föremål
  const toaster = new THREE.Group();
  scene.add(toaster);
  toaster.position.copy(blender.position);
  M(new THREE.BoxGeometry(1.05, 0.65, 0.66), mat(C2.red), 0, 0.35, 0, toaster);
  for (const dx of [-0.24, 0.24]) {
    M(new THREE.BoxGeometry(0.37, 0.05, 0.55), mat(PAL.dark), dx, 0.68, 0, toaster);
    M(new THREE.BoxGeometry(0.31, 0.38, 0.16), mat(C2.mustard), dx, 0.74, 0, toaster);
  }
  M(new THREE.SphereGeometry(0.11), mat(C2.cream), 0.29, 0.34, 0.33, toaster);
  robo.scale.setScalar(1.6);
  robo.position.copy(blender.position);
  M(new THREE.CylinderGeometry(0.3, 0.34, 0.1, 24), mat(C2.teal), 0, 0.175, 0, robo);
  for (const k of [-1, 1]) {
    const lapel = M(
      new THREE.ConeGeometry(0.15, 0.43, 3),
      mat(C2.cream),
      0.16 * k,
      0.57,
      0.32,
      host.userData.body,
    );
    lapel.rotation.z = Math.PI + k * 0.32;
    const stache = M(
      new THREE.SphereGeometry(0.095, 12, 8),
      mat(C2.brown),
      0.087 * k,
      -0.098,
      0.431,
      host.userData.head,
    );
    stache.scale.set(1.25, 0.44, 0.55);
    stache.rotation.z = -k * 0.25;
    host.userData.outfit.originals.push(lapel, stache);
  }
  const perform = stagePresence(host, M, mat);
  const spin = appliances(M, mat, blender, lid, toaster, robo);
  const ring = M(new THREE.RingGeometry(0.72, 0.81, 32), mat(0xffed81, { basic: true }), 0, 0, 0, scene, {
    cast: false,
  });
  ring.rotation.x = -Math.PI / 2;
  const targetRing = ring.clone();
  scene.add(targetRing);
  const dots = new THREE.InstancedMesh(
    new THREE.CircleGeometry(0.051, 7),
    mat(0xffeaaa, { basic: true, opacity: 0.83 }),
    1200,
  );
  scene.add(dots);
  let lastShot = null,
    casting = null;
  const runner = person({
    skin: PAL.skin[1],
    shirt: C2.orange,
    hair: PAL.hair[2],
    cap: C2.teal,
    mouth: "grin",
  });
  const cohost = person({
    skin: PAL.skin[2],
    shirt: C2.teal,
    hair: PAL.hair[1],
    hairStyle: "bun",
    mouth: "grin",
    tie: C2.cream,
  });
  scene.add(runner, cohost);
  const shipment = parcel.clone();
  runner.userData.body.add(shipment);
  const extras = makeProducts(scene, M, mat, C2);
  const late = makeLateProducts(scene, M, mat, C2);
  const models = [blender, toaster, robo, ...extras.models, ...late.models];
  const model = [host, loader, prop, bot, op, runner, director, cohost];
  const wear = model.map((p) => dresser(p, M, mat, haircut));
  let preview;
  function fitting(canvas, look, turn, time, portrait = false, opts = {}) {
    film.set(opts.cinema ?? film.on);
    if (!preview) {
      const actor = person({ skin: PAL.skin[0], shirt: PAL.shirts[0], hair: PAL.hair[3], mouth: "grin", brow: 1 });
      preview = fittingStage(renderer, actor, dresser(actor, M, mat, haircut), mat, film);
    }
    preview(canvas, look, turn, time, portrait);
  }
  const crate = parcel.clone();
  oops.add(crate);
  crate.position.set(0, 0.92, 0);
  crate.rotation.z = 0.35;
  const halo = new THREE.Group();
  host.userData.head.add(halo);
  for (let j = 0; j < 9; j++) {
    const a = j * 0.34 - 1.36;
    M(
      new THREE.ConeGeometry(0.108, 0.48, 7),
      mat(PAL.hair[3]),
      Math.sin(a) * 0.56,
      Math.cos(a) * 0.56,
      0,
      halo,
    ).rotation.z = -a;
  }
  const people = scene.children.filter((g) => g.userData?.head && g.position.x >= 9);

  const obj = new THREE.Object3D();
  function pool(geo, color, n) {
    const p = new THREE.InstancedMesh(geo, mat(color), n);
    p.frustumCulled = false;
    p.castShadow = true;
    scene.add(p);
    p.count = 0;
    return p;
  }
  const foam = pool(new THREE.SphereGeometry(1, 9, 7), 0xfff6df, 600),
    bread = pool(new THREE.BoxGeometry(0.56, 0.14, 0.56), 0xf5ae45, 80),
    vac = pool(new THREE.CylinderGeometry(0.47, 0.47, 0.29, 16), C2.teal, 18),
    sparks = pool(new THREE.BoxGeometry(0.11, 0.11, 0.11), 0xffdf7a, 220),
    paper = pool(new THREE.BoxGeometry(0.61, 0.04, 0.48), C2.cream, 80),
    balls = pool(new THREE.SphereGeometry(0.32, 14, 10), C2.red, 40),
    syrup = pool(new THREE.CylinderGeometry(1, 1, 0.085, 18), 0x6a2f1e, 60),
    suds = pool(new THREE.SphereGeometry(0.33, 12, 8), 0xacecea, 250),
    fire = pool(new THREE.ConeGeometry(0.25, 1.12, 9), 0xff521d, 55),
    ember = pool(new THREE.ConeGeometry(0.18, 0.67, 9), 0xffd24c, 55);
  const vinyl = pool(new THREE.CylinderGeometry(0.36, 0.36, 0.065, 24), 0x24172e, 40),
    sticker = pool(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 16), 0xf85c96, 40),
    neon = pool(new THREE.CylinderGeometry(1, 1, 0.08, 17), 0x51ffae, 64),
    soup = pool(new THREE.CylinderGeometry(1, 1, 0.1, 17), 0xf95321, 64),
    head = pool(new THREE.SphereGeometry(0.19, 12, 10), 0xd9e4ed, 20),
    handle = pool(new THREE.CylinderGeometry(0.11, 0.08, 0.46, 12), 0x622048, 20);
  neon.material.emissive.setHex(0x35cc98);
  const spill = pool(new THREE.CylinderGeometry(1, 1, 0.07, 20), 0xffffff, 90);
  const tint = new THREE.Color();
  const batches = [
    vinyl,
    sticker,
    neon,
    soup,
    head,
    handle,
    foam,
    bread,
    vac,
    sparks,
    paper,
    balls,
    syrup,
    suds,
    fire,
    ember,
    spill,
  ];
  function instance(p, x, y, z, r = 1, rx = 0, ry = 0) {
    obj.position.set(x, y, z);
    obj.rotation.set(rx, ry, 0);
    obj.scale.setScalar(r);
    obj.updateMatrix();
    p.setMatrixAt(p.count++, obj.matrix);
  }
  // Samla stillastående kopior i gemensamma anrop till grafikkortet.
  const groups = new Map(),
    moving = new Set([...model, ...people, ...models, oops, applause, ring, targetRing, onair, dots]);
  scene.updateMatrixWorld(true);
  for (const root of [...scene.children]) {
    if (moving.has(root) || root.isInstancedMesh) continue;
    root.traverse((o) => {
      if (!o.isMesh || o.material.map || o.material.transparent || o.geometry.type === "TubeGeometry") return;
      const k = [
        o.geometry.type,
        JSON.stringify(o.geometry.parameters),
        o.material.type,
        o.castShadow,
        o.receiveShadow,
      ].join("|");
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(o);
    });
  }
  for (const items of groups.values()) {
    if (items.length < 2) continue;
    const a = items[0],
      m = a.material.clone();
    m.color.set(0xffffff);
    const batch = new THREE.InstancedMesh(a.geometry, m, items.length);
    batch.castShadow = a.castShadow;
    batch.receiveShadow = a.receiveShadow;
    items.forEach((v, i) => {
      batch.setMatrixAt(i, v.matrixWorld);
      batch.setColorAt(i, v.material.color);
      v.removeFromParent();
    });
    scene.add(batch);
  }
  groups.clear();
  // Skapa rörliga reflexer efter hopslagningen av statiska kulisser.
  const gleam = highlights(scene, M, mat);
  // Kuliss för handkameran. Ensidiga väggar lämnar spelplanen öppen ovanifrån.
  const scenery = new THREE.Group();
  scene.add(scenery);
  const panel = document.createElement("canvas");
  panel.width = 1024;
  panel.height = 512;
  const ink = panel.getContext("2d");
  ink.fillStyle = "#482734";
  ink.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 32; i++) {
    ink.fillStyle = i % 2 ? "#623431" : "#733c33";
    ink.fillRect(32 * i, 100, 29, 400);
    if (i % 4 === 0) {
      ink.fillStyle = "#ffdf98";
      ink.beginPath();
      ink.arc(16 + 32 * i, 75, 9, 0, Math.PI * 2);
      ink.fill();
    }
  }
  for (const [j, color] of ["#e8522d", "#ff9c36", "#ffda83", "#34b4a1"].entries()) {
    ink.lineWidth = 28;
    ink.strokeStyle = color;
    ink.beginPath();
    ink.moveTo(0, 260 + 28 * j);
    ink.bezierCurveTo(290, 260 + 28 * j, 310, 148 + 28 * j, 512, 148 + 28 * j);
    ink.bezierCurveTo(714, 148 + 28 * j, 734, 260 + 28 * j, 1024, 260 + 28 * j);
    ink.stroke();
  }
  for (const [i, color] of ["#4c2722", "#ffdc8a", "#205654"].entries()) {
    ink.fillStyle = color;
    ink.beginPath();
    ink.arc(512, 233, 128 - i * 11, 0, Math.PI * 2);
    ink.fill();
  }
  ink.fillStyle = "#ffdf99";
  ink.textAlign = "center";
  ink.font = "bold 28px sans-serif";
  ink.fillText("CHANNEL", 512, 200);
  ink.font = "italic 900 126px sans-serif";
  ink.fillText("34", 508, 294);
  const wallpaper = new THREE.CanvasTexture(panel);
  wallpaper.colorSpace = THREE.SRGBColorSpace;
  wallpaper.wrapS = THREE.RepeatWrapping;
  wallpaper.repeat.x = 3;
  const panelMat = new THREE.MeshBasicMaterial({ map: wallpaper });
  for (const [x, z, turn, width] of [
    [0, -11, 0, 32],
    [0, 10, Math.PI, 32],
    [-15.5, -0.5, Math.PI / 2, 21],
    [15.5, -0.5, -Math.PI / 2, 21],
  ]) {
    M(new THREE.PlaneGeometry(width, 6), panelMat, x, 3, z, scenery, { cast: false }).rotation.y = turn;
  }
  const ceiling = M(new THREE.PlaneGeometry(32, 22), mat(0x30202a, { basic: true }), 0, 6, 0, scenery, {
    cast: false,
  });
  ceiling.rotation.x = Math.PI / 2;
  for (let z = -9; z <= 9; z += 3) {
    M(new THREE.BoxGeometry(31, 0.08, 0.08), mat(PAL.dark), 0, 5.8, z, scenery, { cast: false });
    for (let x = -12; x <= 12; x += 6)
      M(new THREE.BoxGeometry(2, 0.08, 0.36), mat(0xffdfae, { basic: true }), x, 5.75, z, scenery, {
        cast: false,
      });
  }
  const shoulder = new THREE.Group();
  op.add(shoulder);
  shoulder.position.set(0.49, 1.98, 0.31);
  M(new THREE.BoxGeometry(0.52, 0.46, 0.82), mat(0x24323b), 0, 0, 0, shoulder);
  M(new THREE.BoxGeometry(0.54, 0.075, 0.68), mat(C2.mustard), 0, 0.085, 0, shoulder);
  M(new THREE.BoxGeometry(0.29, 0.17, 0.42), mat(PAL.dark), 0, 0.26, -0.04, shoulder);
  M(new THREE.SphereGeometry(0.082, 10, 8), mat(0xff352e, { basic: true }), 0, 0.37, 0, shoulder);
  for (const [z, r, color] of [
    [0.5, 0.19, PAL.metal],
    [0.65, 0.23, 0x231529],
    [0.69, 0.16, 0x319fae],
  ]) {
    M(new THREE.CylinderGeometry(r, r, 0.18, 16), mat(color), 0, 0, z, shoulder).rotation.x = Math.PI / 2;
  }
  const aimArrow = M(new THREE.ConeGeometry(0.22, 0.48, 4), mat(0xffed91, { basic: true }), 0, 0, 0, scene, {
    cast: false,
  });
  aimArrow.rotation.order = "YXZ";
  const packages = Array.from({ length: 4 }, (_, i) => {
    const g = new THREE.Group();
    scene.add(g);
    M(new THREE.BoxGeometry(0.83, 0.74, 0.77), mat(i % 2 ? 0xb8723c : 0xdb9351), 0, 0.37, 0, g);
    M(new THREE.BoxGeometry(0.18, 0.75, 0.78), mat(0xffdb9c), 0, 0.37, 0, g);
    M(new THREE.BoxGeometry(0.84, 0.76, 0.13), mat(C2.teal), 0, 0.37, 0.11, g);
    M(new THREE.BoxGeometry(0.24, 0.17, 0.02), mat(C2.cream), -0.23, 0.46, 0.39, g);
    return g;
  });
  const contact = document.createElement("canvas");
  contact.width = contact.height = 64;
  const pen = contact.getContext("2d"),
    inkShadow = pen.createRadialGradient(32, 32, 1, 32, 32, 32);
  inkShadow.addColorStop(0, "#33140a94");
  inkShadow.addColorStop(1, "#33140a00");
  pen.fillStyle = inkShadow;
  pen.fillRect(0, 0, 64, 64);
  const soft = new THREE.MeshBasicMaterial({
    map: new THREE.CanvasTexture(contact),
    transparent: true,
    depthWrite: false,
  });
  const shadows = model.map(() => {
    const q = M(new THREE.PlaneGeometry(1.7, 1.14), soft, 0, 0, 0, scene, { cast: false });
    q.rotation.x = -Math.PI / 2;
    return q;
  });
  const rest = model.map((p) => [p.userData.armL.rotation.clone(), p.userData.armR.rotation.clone()]);
  const footlights = Array.from({ length: 14 }, (_, j) => {
    const bulb = M(
      new THREE.CircleGeometry(0.27, 18),
      mat(0xffdca0, { basic: true, opacity: 0.73 }),
      0,
      0.412,
      0,
      scene,
      { cast: false },
    );
    bulb.rotation.x = -Math.PI / 2;
    return bulb;
  });
  // Rörliga kopior hålls utanför grupperingen av statisk geometri.
  const wild = new Map();
  for (const p of late.models) p.removeFromParent();
  const beards = model.map((p) => {
    const b = late.whiskers();
    b.position.set(0, -0.09, 0.46);
    b.visible = false;
    p.userData.head.add(b);
    return b;
  });
  const wildIndex = {
    POP: 20,
    CITRUS: 21,
    PHOTO: 22,
    BELL: 23,
    ICE: 24,
    CASH: 25,
    WIG: 26,
    ORBIT: 27,
    WAX: 28,
    BEE: 29,
    DIAL: 30,
    COUPON: 31,
    PIGGY: 32,
    STACHE: 33,
    TAN: 34,
    MIRROR: 35,
    POOL: 36,
    SNOWMAN: 37,
    CLOUD: 38,
    SLIPPERS: 39,
    MOON: 40,
    METEOR: 41,
    LAMP: 42,
    SHADOW: 43,
    DREAM: 44,
    COPIER: 45,
    DUST: 46,
    HYPNO: 47,
    ESCALATOR: 48,
    ECHO: 49,
    UMBRELLA: 50,
    FACES: 51,
    BITER: 52,
    MONDAY: 53,
    DOLLHOUSE: 54,
    DINO: 55,
    JACK: 56,
    STARE: 57,
    SANDWICH: 58,
    PICKLES: 59,
    CART: 60,
    DOOR: 61,
    BOXES: 62,
    TOMORROW: 63,
    PAUSE: 64,
    GHOST: 65,
    TUESDAY: 66,
    SILENCE: 67,
    EMPTY: 68,
    HOLE: 69,
    HOSTBOT: 70,
    THING: 71,
    MOWER: 12,
    ROCK: 13,
    TENT: 14,
    CAT: 15,
    CHAIR: 16,
    TRAY: 17,
    FRIDGE: 18,
    GNOME: 19,
  };
  const gasps = people.map((p, i) => {
    const g = new THREE.Group();
    p.add(g);
    M(new THREE.BoxGeometry(0.115, 0.39, 0.11), mat(0xffdf53, { basic: true }), 0, 0.28, 0, g);
    M(new THREE.SphereGeometry(0.086, 8, 6), mat(0xffdf53, { basic: true }), 0, -0.045, 0, g);
    g.rotation.z = i % 2 ? 0.2 : -0.2;
    return g;
  });
  const shockWave = M(
    new THREE.RingGeometry(0.87, 1, 36),
    mat(0xffd249, { basic: true, opacity: 0.8 }),
    0.9,
    0.46,
    0.55,
    scene,
    { cast: false },
  );
  shockWave.rotation.x = -Math.PI / 2;
  const parcels = Array.from({ length: 6 }, (_, i) => {
    const box = packages[i % 4].clone();
    scene.add(box);
    return box;
  });
  // Kunder går in från publikgången med en skylt som även syns i själva sändningen.
  const shopper = person({
    skin: PAL.skin[1],
    shirt: 0xc03726,
    hair: 0x341e24,
    hairStyle: "bun",
    mouth: "O",
    bigEyes: true,
    pants: 0x17434e,
  });
  scene.add(shopper);
  const face = shopper.userData.head;
  for (const i of [-1, 1]) {
    M(new THREE.BoxGeometry(0.215, 0.054, 0.04), mat(0x371824), i * 0.155, 0.24, 0.423, face).rotation.z =
      i * 0.37;
    M(new THREE.TorusGeometry(0.144, 0.021, 7, 17), mat(C2.mustard), i * 0.161, 0.08, 0.473, face);
  }
  const sign = new THREE.Group();
  shopper.add(sign);
  const board = M(new THREE.BoxGeometry(1.59, 0.66, 0.085), mat(C2.cream), 0, 1.08, 0.72, sign);
  const slogan = M(
    new THREE.PlaneGeometry(1.53, 0.61),
    new THREE.MeshBasicMaterial({ map: signTex("MY ORDER?!", "#af251c", "#fff2cc") }),
    0,
    1.08,
    0.768,
    sign,
  );
  const angry = slogan.material.map,
    thanks = signTex("THANK YOU!", "#156356", "#ffe597");
  for (const i of [-1, 1])
    M(new THREE.SphereGeometry(0.115, 10, 8), mat(PAL.skin[1]), i * 0.69, 1.015, 0.76, sign);
  const mystery = packages[0].clone();
  scene.add(mystery);
  mystery.children[0].material = mat(0xb22d44);
  const tagMaterial = new THREE.MeshBasicMaterial({ map: signTex("? ? ?", "#602343", "#ffe294") });
  M(new THREE.PlaneGeometry(0.72, 0.37), tagMaterial, 0, 0.4, 0.41, mystery);
  M(new THREE.PlaneGeometry(0.73, 0.58), tagMaterial, 0, 0.393 + 0.001 + 0.39, 0, mystery).rotation.x =
    -Math.PI / 2;
  const specialStand = new THREE.Group();
  scene.add(specialStand);
  specialStand.position.set(2.94, 0.4, 0.54);
  M(new THREE.CylinderGeometry(0.56, 0.64, 1.09, 16), mat(0xa32d45), 0, 0.54, 0, specialStand);
  M(new THREE.CylinderGeometry(0.72, 0.72, 0.1, 20), mat(C2.mustard), 0, 1.11, 0, specialStand);
  M(
    new THREE.PlaneGeometry(1.05, 0.46),
    new THREE.MeshBasicMaterial({ map: signTex("SPECIAL", "#722140", "#fff0bc") }),
    0,
    0.63,
    0.63,
    specialStand,
  );
  let specialProduct = null,
    specialId = -1;
  const pointer = new THREE.Raycaster(),
    plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  function floorPoint(x, y) {
    pointer.setFromCamera({ x: x / 960 - 1, y: 1 - y / 540 }, camera);
    return pointer.ray.intersectPlane(plane, new THREE.Vector3());
  }
  function project(a, height = 0) {
    const v = new THREE.Vector3(a.x, ground(a.x, a.z) + height, a.z).project(camera);
    return [(v.x + 1) * 960, (1 - v.y) * 540];
  }
  const drawSet = sets(scene, M, mat, person, PAL, signTex);
  film = cinema(renderer, scene, M, mat, {
    ambient, sun, beam, floor, stage: stageFloor, counter: counterFront, classicRamp: G,
    backdrops: [logo, ...scenery.children.filter((o) => o.material === panelMat)],
    signs: [onairFace, applauseFace],
    hot: [[fire, 0.12], [ember, 0.2], [sparks, 1.6], [neon, 1.1]],
    flames: [[fire, 0xff4a04, 1.9], [ember, 0xffa012, 2.6]],
  });
  film.register();
  function draw(game, opts, looks, speechLevel) {
    const { s, shot } = game,
      t = s.time;
    film.set(!!opts.cinema);
    if (film.on) film.atmosphere(s);
    const scale = opts.quality === 0 ? 0.55 : opts.quality === 1 ? 0.8 : 1;
    if (renderer.domElement.width !== W * scale) renderer.setSize(W * scale, H * scale, false);
    // Materialen byggs om när skuggorna slås av eller på. Annars behåller de
    // valet från första bilden, och golv och programledare förblir utan skugga.
    const cast = film.on || opts.quality > 0;
    if (cast !== casting) {
      casting = cast;
      scene.traverse((o) => o.material && (o.material.needsUpdate = true));
    }
    renderer.shadowMap.enabled = cast;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = cast;
    if (s.rig || lastShot !== s.cut) {
      lastShot = s.rig ? -1 : s.cut;
      dots.count = 0;
      for (let x = -5.8; x < 5.9; x += 0.31)
        for (let z = -0.85; z <= 3; z += 0.31) {
          if (shot.sees(x, 0.46, z)) instance(dots, x, 0.426, z, 1, -Math.PI / 2);
        }
      dots.instanceMatrix.needsUpdate = true;
      dots.frustumCulled = false;
    }
    dots.visible = opts.field && game.live;
    onair.visible = game.live;
    drawSet(s, film.on);
    extras.animate(t);
    late.animate(t);
    footlights.forEach((bulb, j) => {
      bulb.visible = s.demoLight > t || (s.ids[s.index] === 8 && game.live && s.ready);
      if (!bulb.visible) return;
      const angle = t * 1.2 + j * 2.39;
      bulb.position.x = Math.cos(angle) * 5;
      bulb.position.z = 1 + Math.sin(angle) * 1.58;
      bulb.scale.setScalar(0.6 + 0.4 * Math.sin(j + t * 5));
      bulb.material.color.setHSL((j / 14 + t * 0.22) % 1, 0.96, 0.62).multiplyScalar(film.on ? 1.8 : 1);
    });
    shoulder.rotation.x = -(s.rig?.pitch || 0);
    aimArrow.visible = !!s.rig;
    if (s.rig) {
      const { x, z, yaw } = s.rig;
      aimArrow.position.set(x + Math.sin(yaw) * 1.14, 0.58, z + Math.cos(yaw) * 1.14);
      aimArrow.rotation.set(Math.PI / 2, yaw, 0);
    }
    s.loose.forEach((b, j) => {
      const p = packages[j];
      p.position.set(b.x, ground(b.x, b.z) + b.y, b.z);
      p.rotation.set(
        b.heldBy == null ? b.y * 1.6 : 0,
        b.heldBy == null ? 0.23 * j + b.y : s.crew[b.heldBy].rot,
        0,
      );
    });
    const v = s.visitor;
    shopper.visible = !!v;
    if (v) {
      const walking = v.leaving || v.x > -0.5;
      shopper.rotation.z = v.stun > t ? Math.sin((v.stun - t) * 2.85) * (v.dx > 0 ? -1 : 1) * 0.86 : 0;
      shopper.position.set(v.x, ground(v.x, v.z) + (v.y || 0) + 0.065 * Math.abs(Math.sin(t * 9)), v.z);
      const u = shopper.userData;
      shopper.rotation.y = v.leaving ? 1.38 : walking ? -0.87 : -0.17 + 0.28 * Math.sin(t * 4);
      u.legL.rotation.x = walking ? 0.72 * Math.sin(t * 12) : 0;
      u.legR.rotation.x = -u.legL.rotation.x;
      u.body.rotation.z = 0.105 * Math.sin(t * 9);
      u.armL.rotation.x = u.armR.rotation.x = -1.24;
      sign.position.y = 0.12 * Math.sin(t * 9);
      sign.rotation.z = 0.08 * Math.sin(t * 7);
      slogan.material.map = v.happy ? thanks : angry;
    }
    const delivery = s.crateEvent;
    const inTransit = delivery?.phase === "reroute" && delivery.picked;
    mystery.visible = delivery?.phase === "choice" || delivery?.phase === "reroute";
    if (mystery.visible) {
      const man = s.crew[5];
      mystery.scale.setScalar(inTransit ? 1 : 1.55);
      mystery.position.set(
        inTransit ? man.x + Math.sin(man.rot) * 0.74 : s.studio === 0 ? -8.28 : 7,
        inTransit ? 1.05 : 1.72 + 0.12 * Math.sin(t * 5),
        inTransit ? man.z + Math.cos(man.rot) * 0.74 : s.studio === 0 ? 1.86 : -6.62,
      );
      mystery.rotation.y = inTransit ? man.rot : 0.25 * Math.sin(t * 2);
    }
    specialStand.visible = ["pitch", "sold"].includes(delivery?.phase);
    if (specialStand.visible) {
      if (specialId !== delivery.id) {
        if (specialProduct) specialProduct.removeFromParent();
        specialId = delivery.id;
        specialProduct = models[specialId].clone();
        specialStand.add(specialProduct);
        specialProduct.visible = true;
        specialProduct.position.set(0, 1.18, 0);
        specialProduct.scale.setScalar(0.91);
      }
      specialProduct.rotation.set(0, 0.66 * Math.sin(t * 3), 0);
    }
    halo.visible = t - s.hair < 3;
    crate.visible = s.boxes > 0;
    const shock = s.shockAt == null ? 99 : t - s.shockAt;
    shockWave.visible = shock < 1.6;
    shockWave.scale.setScalar(0.3 + shock * 2.7);
    shockWave.material.opacity = Math.max(0, 1 - shock * 0.65);
    parcels.forEach((p, i) => {
      p.visible = i < Math.ceil(s.supply / 30);
      p.position.set(-10.2 - (i % 3) * 0.96, 0.05 + Math.floor(i / 3) * 0.755, -5.4);
    });
    people.forEach((a, i) => {
      a.visible = s.studio !== 0 || i % 4 === 0;
      const u = a.userData;
      const delay = (i % 5) * 0.084,
        surprised = shock > delay && shock < 3.6 + delay;
      const bounce = surprised
        ? Math.abs(Math.sin((shock - delay) * 5)) * (1 - Math.max(0, shock - 0.8) / 4)
        : 0;
      gasps[i].visible = surprised;
      gasps[i].position.y = 2.83 + bounce * 0.88;
      u.head.scale.setScalar(1 + 0.22 * bounce);
      u.head.rotation.x = surprised ? -0.58 + bounce * 0.35 : -0.3;
      u.body.rotation.z = surprised ? -0.27 * bounce : 0;
      const lift = s.cheers > 0 ? 2.45 + 0.4 * Math.sin(t * 13 + i) : 0.24 + 0.15 * Math.sin(t * 3 + i);
      u.armL.rotation.z = surprised ? -2.65 - 0.38 * bounce : -lift;
      u.armR.rotation.z = surprised ? 2.65 + 0.38 * bounce : lift;
      u.body.position.y = 0.62 + 0.61 * bounce + (s.cheers > 0 ? 0.15 * Math.abs(Math.sin(t * 7 + i)) : 0);
    });
    applause.scale.setScalar(s.cheers > 0 ? 1.18 : 1);
    s.crew.forEach((a, i) => {
      const p = model[i],
        u = p.userData,
        c = Math.sin(t * 13 + i),
        walk = a.walk ? (a.stride && game.human(i) ? Math.sin(a.stride) : c) : 0;
      p.visible = game.staffed(i);
      wear[i](looks?.[i] ?? null);
      shadows[i].visible = p.visible;
      shadows[i].position.set(a.x, ground(a.x, a.z) + 0.012, a.z);
      const pace = a.walk ? Math.min(1, Math.hypot(a.dx || 0, a.dz || 0) / 8) : 0;
      p.rotation.x = a.stagger > 0 ? -0.3 : walk * 0.05 + pace * 0.18;
      p.scale.y = 1.25 * (1 + pace * 0.038 * Math.sin(t * 20));

      p.rotation.z = a.heldBy != null ? 0.23 * Math.sin(t * 13) : a.stagger > 0 ? 0.36 * c : 0.052 * walk;
      u.armL.rotation.copy(rest[i][0]);
      u.armR.rotation.copy(rest[i][1]);
      p.position.set(
        a.x,
        ground(a.x, a.z) +
          (a.y || 0) +
          (i === 0 ? Math.max(0, 1.16 - 4 * (t - (s.jump ?? -5) - 0.52) ** 2) : 0),
        a.z,
      );
      if (i === 3) return;
      if (i === 5) {
        shipment.visible = s.carrying;
        u.armL.rotation.x = s.carrying || inTransit ? -1.42 : 0.45 * walk;
        u.armR.rotation.x = s.carrying || inTransit ? -1.42 : -0.45 * walk;
      }
      if (i === 6 || i === 7) {
        const up = i === 7 ? s.cheers > 0 : s.cueSound && s.stage % 11 < 6;
        u.armL.rotation.z = up ? -2.8 : -0.5;
        u.armR.rotation.z = up ? 2.8 : 0.6;
      }

      p.rotation.y = a.rot;
      u.legL.rotation.x = 0.65 * walk;
      u.legR.rotation.x = -0.65 * walk;
      u.body.position.y = 0.62 + Math.abs(walk) * 0.08 + 0.02 * Math.sin(t * 4 + i);
      u.head.rotation.z = Math.sin(t * 3 + i) * 0.075;
      if (i === 0) {
        u.body.rotation.z = s.rattle > t ? 0.26 * Math.sin(t * 36) : Math.sin(t * 3) * 0.07;
        u.armR.rotation.z = s.flash > 0 ? 2.45 + 0.32 * Math.sin(t * 18) : 0.65 + 0.42 * Math.cos(t * 3);
        u.armL.rotation.x = -1 + 0.24 * Math.cos(t * 5);
        u.head.rotation.x = -0.09 + 0.1 * Math.sin(t * 5);
        perform(s, t, speechLevel);
      }
      if (i === 1) {
        parcel.visible = s.step > 0;
        u.armL.rotation.x = parcel.visible ? -1.35 : walk * 0.45;
        u.armR.rotation.x = parcel.visible ? -1.35 : -walk * 0.45;
      }
      if (i === 2) {
        broom.rotation.z = (a.wait > 0 ? 0.95 : 0.2) * Math.sin(t * 14);
        u.body.rotation.x = a.wait > 0 ? 0.48 : 0.12;
      }
      if (i === 0 && shock < 1.55) {
        u.armL.rotation.z = -2.72;
        u.armR.rotation.z = 2.72;
        u.head.rotation.z = 0.24 * Math.sin(shock * 14);
      } else if (i === 0) u.armL.rotation.z = 0.9;
      if (a.leap > t - 0.72 && a.y > 0.05) {
        u.legR.rotation.x = -1.24;
        u.legL.rotation.x = 0.82;
        u.armR.rotation.z = 2.48;
        u.armL.rotation.z = -2.51;
        p.rotation.x += 0.22;
      }
      if (a.swing > t - 0.36) {
        u.armR.rotation.set(-1.6, 0, -0.17);
        u.armL.rotation.set(-0.7, 0.3, -0.24);
        p.rotation.x += 0.35 * Math.sin((t - a.swing) * 8.72);
      } else if (a.grip != null || a.reach > 0) {
        u.armL.rotation.set(-1.42, 0, -0.18);
        u.armR.rotation.set(-1.42, 0, 0.18);
      } else if (a.heldBy != null || a.stagger > 0) {
        u.armL.rotation.z = -2.3 - 0.52 * c;
        u.armR.rotation.z = 2.3 - 0.52 * c;
      }
    });
    bot.userData.armR.rotation.z = s.calls ? 2.36 : 0.45;
    op.userData.head.rotation.y = s.close ? 0.48 : -0.15;
    ring.visible = s.role >= 0;
    if (ring.visible) {
      const a = s.crew[s.role];
      ring.position.set(a.x, ground(a.x, a.z) + 0.037, a.z);
    }
    const dest = s.role === 7 && v && !v.leaving ? v : game.destination(s.role);
    targetRing.visible = !!dest;
    if (dest) {
      targetRing.position.set(dest.x, ground(dest.x, dest.z) + 0.045, dest.z);
      targetRing.scale.setScalar(1.25 + 0.13 * Math.cos(t * 8));
    }
    const age = s.burst == null ? 20 : t - s.burst;
    models.forEach((p, i) => {
      p.visible = s.ids[s.index] === i && s.ready && !(i === 2 && s.mess.some((m) => m.kind === "ROBOT"));
      if ((i >= 20 || [12, 14, 15, 17, 19].includes(i)) && s.mess.some((m) => wildIndex[m.kind] === i))
        p.visible = false;
      // Sena varor ligger bara i scenen när de syns. Annars räknas alla om varje bildruta.
      if (i >= 33 && p.visible !== !!p.parent) p.visible ? scene.add(p) : p.removeFromParent();
      p.rotation.y = 0.23 * Math.sin(t * 3) + (age < 1.3 ? Math.sin(age * 20) * 0.77 : 0);
      p.rotation.x = age < 1.5 ? 0.24 * Math.sin(age * 23) : 0;
      p.position.y =
        1.56 +
        (i === 17 ? 0.17 * Math.sin(t * 3) : 0) +
        (age < 1.1 ? 0.45 * Math.abs(Math.sin(age * 8)) : 0) +
        (s.flash > 0 && s.perfectDemo ? 0.075 * Math.abs(Math.sin(t * 10)) : 0);
    });
    gleam(s, game.live, age);
    spin(t, game.live && s.flash > 0);
    lid.position.y = 1.08 + Math.max(0, 1.8 - 1.8 * (age - 1) ** 2);
    lid.rotation.set(0, 0, age < 2 ? age * Math.PI : 0);
    for (const p of batches) p.count = 0;
    if (age < 1.6)
      for (let j = 0; j < 32; j++)
        instance(
          sparks,
          0.9 + age * 1.6 * Math.cos(j * 2.7),
          2 + age * (2 + (j % 5)) - age * age * 3,
          0.55 + Math.sin(j) * age,
          1 - age / 1.6,
          age,
          j,
        );
    const hairy = s.mess.find((m) => m.kind === "STACHE");
    beards.forEach((b) => {
      b.visible = !!hairy;
      if (hairy) b.scale.setScalar(0.5 + Math.min(1, hairy.age * 0.13));
    });
    for (const [id, p] of wild)
      if (!s.mess.some((m) => m.id === id && p.userData.kind === (m.shape || m.look || m.kind))) {
        p.removeFromParent();
        wild.delete(id);
      }
    for (const m of s.mess) {
      const y = ground(m.x, m.z) + m.y;
      const kind = m.shape || m.look || m.kind;
      if (wildIndex[kind] != null || m.kind === "CUP" || m.kind === "BIT") {
        let p = wild.get(m.id);
        if (!p) {
          p =
            m.kind === "CUP"
              ? new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.14, 0.33, 12), mat(C2.cream))
              : m.kind === "BIT"
                ? late.bit(m.look)
                : wildIndex[kind] >= 33
                  ? late.loose(wildIndex[kind] - 33)
                  : models[wildIndex[kind]].clone();
          p.userData.kind = kind;
          p.visible = true;
          scene.add(p);
          wild.set(m.id, p);
        }
        p.position.set(m.x, y + (m.kind === "CUP" ? 0.17 : 0), m.z);
        p.rotation.set(
          0,
          m.angle ?? 0.42 * Math.sin(t * 4),
          m.kind === "CHAIR" ? 0.27 * Math.sin(t * 32) : m.kind === "CAT" ? m.y * 3.86 : 0,
        );
        p.scale.setScalar(
          m.kind === "TENT" ? m.r * 1.41 : m.kind === "GNOME" ? 1.24 : m.kind === "ROCK" ? 0.62 : m.size || 1,
        );
        if (m.tall) p.scale.y *= m.tall;
        if (m.angry) p.rotation.z = 0.12 * Math.sin(t * 30);
        // Den osynliga lampan syns först när kameran har hittat den.
        p.visible = m.kind !== "LAMP" || m.found >= 1;
      }
      if (m.kind === "DISCO") {
        instance(vinyl, m.x, y + 0.21, m.z, 1, 0.35 * Math.sin(t * 7), t * 6);
        instance(sticker, m.x, y + 0.21, m.z, 1, 0.35 * Math.sin(t * 7), t * 6);
      }
      if (m.kind === "MIC") {
        instance(handle, m.x, y + 0.28, m.z);
        instance(head, m.x, y + 0.57, m.z);
      }
      if (m.kind === "SOUP" || m.kind === "PAINT") {
        const p = m.kind === "SOUP" ? soup : neon;
        instance(p, m.x, y + 0.048, m.z, m.r);
        for (let j = 0; j < 4; j++)
          instance(
            p,
            m.x + Math.cos(j * 2 + m.id) * m.r,
            y + 0.035,
            m.z + Math.sin(j * 2 + m.id) * m.r,
            0.32 * m.r,
          );
      }
      if (m.kind === "SPILL") {
        tint.setHex(m.tint);
        for (let j = 0; j < 4; j++) {
          spill.setColorAt(spill.count, tint);
          const a = j * 2.1 + m.id;
          instance(spill, m.x + (j ? Math.cos(a) * m.r * 0.8 : 0), y + 0.05 - j * 0.004, m.z + (j ? Math.sin(a) * m.r * 0.6 : 0), m.r * (j ? 0.4 : 1));
        }
        spill.instanceColor.needsUpdate = true;
      }
      if (m.kind === "FIRE") {
        for (let j = 0; j < 4; j++) {
          const x = m.x + 0.26 * Math.cos(j * 1.58),
            z = m.z + 0.22 * Math.sin(j * 1.58);
          instance(fire, x, y + 0.52, z, 0.96 + 0.22 * Math.sin(t * 11 + j), 0.19 * Math.sin(t * 5 + j));
          instance(ember, x, y + 0.31, z + 0.1, 1 + 0.28 * Math.sin(t * 9 + j));
        }
      }
      if (m.kind === "STATIC")
        for (let j = 0; j < 9; j++)
          instance(
            sparks,
            m.x + 0.35 * Math.cos(t * 7 + j),
            y + 0.45 + 0.36 * Math.sin(t * 9 + j),
            m.z + Math.sin(j) * 0.25,
            1.2,
            t * 6,
            j,
          );
      if (m.kind === "BALL") instance(balls, m.x, y + 0.32, m.z);
      if (m.kind === "PAPER") instance(paper, m.x, y + 0.06, m.z, m.y + 0.96, m.y * 3, m.id + m.y);
      if (m.kind === "CHOCO") instance(syrup, m.x, y + 0.053, m.z, m.r);
      if (m.kind === "SUDS")
        for (let j = 0; j < 8; j++)
          instance(
            suds,
            m.x + m.r * 0.51 * Math.cos(j),
            y + 0.18 + m.r * 0.28 * (j % 3),
            m.z + 0.34 * Math.sin(j),
            m.r,
          );
      if (m.kind === "FOAM")
        for (let j = 0; j < 12; j++)
          instance(
            foam,
            m.x + m.r * 0.64 * Math.sin(j * 2.42),
            y + 0.08 + (j % 3) * 0.075,
            m.z + m.r * 0.46 * Math.cos(j * 2.42),
            m.r * (0.28 + 0.055 * (j % 5)),
          );
      if (m.kind === "TOAST") instance(bread, m.x, y + 0.1, m.z, 1, m.y > 0 ? m.age * 13 : 0, m.id);
      if (m.kind === "ROBOT") {
        instance(vac, m.x, y + 0.16, m.z);
        instance(sparks, m.x, y + 0.35, m.z, 1.45);
      }
    }
    for (const p of batches) p.instanceMatrix.needsUpdate = true;
    let distance = 36;
    if (film.on) distance = film.follow(camera, game);
    else if (camera.fov !== 36) classicView();
    camera.updateMatrixWorld();
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, W * scale, H * scale);
    scenery.visible = false;
    aimArrow.visible = !!s.rig;
    const quality = opts.detail ?? opts.quality;
    if (!opts.full && film.on)
      film.render("room", camera, [0, 0, Math.round(W * scale), Math.round(H * scale)],
        { focus: distance, blur: 0.85, radius: 2, haze: 0.75, time: t, quality });
    else if (!opts.full) renderer.render(scene, camera);
    dots.visible = ring.visible = targetRing.visible = false;
    const box = opts.full ? [0, 0, W, H] : [1390, 34, 496, 279];
    const rect = box.map((v) => Math.round(v * scale));
    renderer.setScissorTest(true);
    renderer.setScissor(...rect);
    renderer.setViewport(...rect);
    const power = ambient.intensity;
    if (s.outage > 0) ambient.intensity = 0.03;
    scenery.visible = true;
    aimArrow.visible = false;
    const showOp = op.visible;
    if (s.rig) op.visible = false;
    if (film.on) {
      const cam = film.broadcast(shot.cam, t, !!s.rig);
      const focus = s.crew[0] ? Math.hypot(s.crew[0].x - cam.position.x, s.crew[0].z - cam.position.z) : 7;
      film.render("tv", cam, rect,
        { focus: s.rig ? Math.max(3, focus) : focus, blur: 0.8, radius: 1.5, haze: 0, time: t, quality, dark: s.outage > 0 });
    } else renderer.render(scene, shot.cam);
    op.visible = showOp;
    ambient.intensity = power;
    renderer.setScissorTest(false);
  }
  return { draw, fitting, project, floorPoint, canvas: renderer.domElement };
}
import { ground } from "./shot.js";

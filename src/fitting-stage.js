import * as THREE from "../lib/three.module.js";

// Samma karaktär och renderare som i studion, men med egen kamera och ljussättning.
export function fittingStage(renderer, actor, wear, mat, film) {
  const room = new THREE.Scene();
  const scenery = new THREE.Group();
  room.add(scenery);
  const camera = new THREE.PerspectiveCamera(29, 1, 0.1, 35);
  camera.position.set(0, 2.45, 8.45);
  camera.lookAt(0, 1.48, 0);
  room.background = new THREE.Color(0x371b18);
  const key = new THREE.DirectionalLight(0xffeed9, 1.98);
  key.position.set(-4, 6, 6);
  const rim = new THREE.DirectionalLight(0xffc880, 1.5);
  rim.position.set(3, 5, -4);
  const base = new THREE.AmbientLight(0xffede4, 1.02);
  room.add(actor, key, rim, base);
  // Studioljuset i provrummet: mjuk skugga, turkos motfärg och varm kant bakifrån.
  const rig = new THREE.Group();
  room.add(rig);
  const lamp3 = (color, power, x, y, z) => {
    const l = new THREE.SpotLight(color, power, 0, 0.42, 0.8, 0);
    l.position.set(x, y, z);
    l.target.position.set(0, 1.2, 0);
    rig.add(l, l.target);
    return l;
  };
  const main = lamp3(0xffe6c4, 2.5, -4.5, 6.4, 7);
  main.castShadow = true;
  main.shadow.mapSize.set(1024, 1024);
  main.shadow.bias = -0.0005;
  main.shadow.normalBias = 0.02;
  main.shadow.radius = 4;
  main.shadow.camera.near = 2;
  main.shadow.camera.far = 18;
  lamp3(0x59d4cf, 0.9, 6, 3.4, 5);
  lamp3(0xff8a4c, 2, 2.4, 6, -5);
  rig.add(new THREE.HemisphereLight(0xffc48c, 0x4a2140, 0.7));
  const surfaces = [];
  const paint = (color) => new THREE.MeshBasicMaterial({ color });
  const put = (shape, material, x, y, z, group = scenery) => {
    const m = new THREE.Mesh(shape, material);
    m.position.set(x, y, z);
    group.add(m);
    return m;
  };
  const curtain = new THREE.PlaneGeometry(10, 7, 152, 1);
  const pos = curtain.attributes.position;
  for (let i = 0; i < pos.count; ++i) pos.setZ(i, 0.12 * Math.cos(pos.getX(i) * 13.2));
  curtain.computeVertexNormals();
  put(curtain, new THREE.MeshLambertMaterial({ color: 0x7d231c }), 0, 1.9, -2.6);
  const gold = paint(0xf2bc51), cream = paint(0xffedb5), teal = paint(0x155655);
  // Ljusramp runt scenen.
  put(new THREE.CircleGeometry(2.42, 72), teal, 0, 1.07, -2.22);
  for (const [radius, color] of [[2.56, gold], [2.41, cream], [2.34, gold], [2.05, paint(0x327977)]])
    put(new THREE.TorusGeometry(radius, 0.033, 8, 84), color, 0, 1.07, -2.19);
  const lamp = new THREE.SphereGeometry(0.048, 10, 8);
  for (let i = 0; i < 23; ++i) {
    const a = i * Math.PI / 22;
    put(lamp, cream, 2.485 * Math.cos(a), 1.07 + 2.485 * Math.sin(a), -2.14);
  }
  const stand = new THREE.Group();
  scenery.add(stand);
  const drum = (r, h, y, m) => put(new THREE.CylinderGeometry(r, r, h, 72), m, 0, y, 0, stand);
  drum(1.63, 0.44, -0.36, paint(0x572617));
  drum(1.66, 0.08, -0.382, gold);
  drum(1.66, 0.1, -0.191, paint(0xd94e27));
  drum(1.63, 0.08, -0.102, gold);
  drum(1.45, 0.014, -0.058, cream);
  for (let i = 0; i < 32; ++i) {
    const a = i * Math.PI / 16;
    put(lamp, cream, Math.cos(a) * 1.63, -0.286, Math.sin(a) * 1.63, stand);
  }
  const shadow = put(new THREE.CircleGeometry(0.6, 32), paint(0xdb9245), 0, -0.047, 0.04);
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.y = 0.61;
  const beam = new THREE.MeshBasicMaterial({ color: 0xffe6a1, transparent: true, opacity: 0.095,
    depthWrite: false, blending: THREE.AdditiveBlending });
  put(new THREE.CylinderGeometry(0.23, 1.42, 5, 48, 1, true), beam, 0, 2.45, 0);
  // Målade ytor tar emot ljus och skugga i nya bilden. Glödlamporna lyser själva.
  scenery.traverse((o) => {
    if (!o.isMesh || o.material === beam || o === shadow) return;
    o.receiveShadow = true;
    if (!o.material.isMeshBasicMaterial) return;
    const old = o.material;
    if (o.geometry === lamp) {
      surfaces.push([o, old, new THREE.MeshBasicMaterial({ color: old.color.clone().multiplyScalar(2) })]);
      return;
    }
    const fresh = mat(old.color.getHex());
    fresh.userData = { gloss: 0.6, rim: 0 };
    surfaces.push([o, old, fresh]);
  });
  let cinema = null;
  function setLook() {
    film.shade(room);
    if (cinema === film.on) return;
    cinema = film.on;
    rig.visible = cinema;
    key.visible = rim.visible = !cinema;
    base.intensity = cinema ? 0.4 : 1.02;
    beam.opacity = cinema ? 0.02 : 0.095;
    for (const [mesh, old, fresh] of surfaces) mesh.material = cinema ? fresh : old;
    film.shade(room);
  }
  const u = actor.userData;
  return (canvas, look, turn, t, portrait = false) => {
    wear(look);
    setLook();
    scenery.visible = !portrait;
    room.background.setHex(portrait ? 0xf4a640 : 0x371b18);
    actor.position.y = look[8] >= 2 ? -0.118 : -0.2;
    const sway = Math.sin(t * 2.3);
    actor.rotation.y = turn + 0.07 * sway;
    stand.rotation.y = turn + t * 0.14;
    u.body.position.y = 0.62 + 0.019 * sway;
    u.head.rotation.z = 0.054 * Math.cos(t * 2.3);
    u.armL.rotation.z = -0.32 - 0.08 * sway;
    u.armR.rotation.z = portrait ? 2.26 : 0.35 + 0.08 * sway;
    u.body.rotation.z = portrait ? 0.075 : 0;
    const { width, height } = canvas;
    if (renderer.domElement.width !== width || renderer.domElement.height !== height)
      renderer.setSize(width, height, false);
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, width, height);
    renderer.shadowMap.enabled = renderer.shadowMap.needsUpdate = cinema;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    if (cinema)
      film.render("fitting", camera, [0, 0, width, height],
        { focus: 8.45, blur: 0.7, radius: 1.5, haze: 0, time: 0, quality: 1 }, room);
    else renderer.render(room, camera);
    canvas.getContext("2d").drawImage(renderer.domElement, 0, 0);
  };
}

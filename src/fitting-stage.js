import * as THREE from "../lib/three.module.js";

// Samma karaktär och renderare som i studion, men med egen kamera och ljussättning.
export function fittingStage(renderer, actor, wear) {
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
  room.add(actor, key, rim, new THREE.AmbientLight(0xffede4, 1.02));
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
  const u = actor.userData;
  return (canvas, look, turn, t, portrait = false) => {
    wear(look);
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
    renderer.shadowMap.enabled = false;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.render(room, camera);
    canvas.getContext("2d").drawImage(renderer.domElement, 0, 0);
  };
}

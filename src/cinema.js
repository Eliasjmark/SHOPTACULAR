import * as T from "../lib/three.module.js";

// Spelets bild: studioljus, skuggning mellan föremål, skärpedjup, glöd och
// kameraåkning. Samma modeller och samma regler som i det klassiska utseendet,
// som finns kvar i inställningarna för datorer med svag grafik.
const look = { value: 0 };
const direct = `
uniform float uLook;
uniform float uGloss;
uniform float uRim;
void RE_Direct_Toon(`;

export class SetMaterial extends T.MeshToonMaterial {
  onBeforeCompile(shader) {
    shader.uniforms.uLook = look;
    shader.uniforms.uGloss = { value: this.userData.gloss ?? 0.22 };
    shader.uniforms.uRim = { value: this.userData.rim ?? 1 };
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <lights_toon_pars_fragment>", T.ShaderChunk.lights_toon_pars_fragment
        .replace("void RE_Direct_Toon(", direct)
        .replace("irradiance * BRDF_Lambert( material.diffuseColor );\n}", `irradiance * BRDF_Lambert( material.diffuseColor );
  if (uLook > 0.0) {
    vec3 halfway = normalize(directLight.direction + geometryViewDir);
    float edge = smoothstep(0.0, 0.25, dot(geometryNormal, directLight.direction));
    float shine = pow(saturate(dot(geometryNormal, halfway)), mix(18.0, 110.0, uGloss));
    reflectedLight.directSpecular += uLook * shine * edge * uGloss * 0.42 * directLight.color;
  }
}`))
      .replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
  float facing = 1.0 - saturate(dot(normal, normalize(vViewPosition)));
  totalEmissiveRadiance += uLook * (reflectedLight.directSpecular
    + uRim * pow(facing, 3.2) * (0.35 + 0.65 * saturate(normal.y + 0.35))
      * (diffuseColor.rgb * 0.75 + vec3(0.09, 0.055, 0.03)));`);
  }
}

// Mjuk övergång med en antydan till tecknad skuggkant.
function softRamp() {
  const n = 256, data = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1, c = Math.max(0, x);
    const k = Math.max(0, Math.min(1, (x + 0.04) / 0.42));
    const v = 255 * (0.5 * c + 0.5 * k * k * (3 - 2 * k));
    data.set([v, v, v, 255], i * 4);
  }
  const map = new T.DataTexture(data, n, 1, T.RGBAFormat);
  map.minFilter = map.magFilter = T.LinearFilter;
  map.needsUpdate = true;
  return map;
}

const vertex = "varying vec2 uv0; void main() { uv0 = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
const depthLib = `
varying vec2 uv0;
uniform sampler2D depth;
uniform mat4 unproject;
vec3 viewAt(vec2 p) {
  vec4 v = unproject * vec4(vec3(p, texture2D(depth, p).r) * 2.0 - 1.0, 1.0);
  return v.xyz / v.w;
}`;
const pass = (uniforms, fragmentShader) =>
  new T.ShaderMaterial({ uniforms, vertexShader: vertex, fragmentShader, depthTest: false, depthWrite: false });

export function cinema(renderer, scene, M, mat, parts) {
  const { ambient, sun, classicRamp, beam, floor, stage, counter } = parts;
  const ramp = softRamp();
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let on = false;

  // ---------- Ljussättning ----------
  const rig = new T.Group();
  rig.visible = false;
  scene.add(rig);
  function spot(color, power, from, to, angle, penumbra) {
    const l = new T.SpotLight(color, power, 0, angle, penumbra, 0);
    l.position.set(...from);
    l.target.position.set(...to);
    rig.add(l, l.target);
    return l;
  }
  const key = spot(0xffe6c4, 2.35, [-6.5, 10.5, 11], [-0.1, 0.8, 0.9], 0.47, 0.75);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.near = 4;
  key.shadow.camera.far = 32;
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.025;
  key.shadow.radius = 4;
  const fill = spot(0x59d4cf, 0.95, [10, 7.5, 9], [0.5, 1, 0.6], 0.5, 0.9);
  const back = spot(0xff8a4c, 1.35, [2.5, 9.5, -8], [0, 1.2, 1.5], 0.55, 0.7);
  rig.add(new T.HemisphereLight(0xffc48c, 0x4a2140, 0.62));
  for (const [color, power, x, y, z, reach] of [
    [0x35d6c4, 5, -10.9, 2.3, -0.6, 8], // kontrollrummets skärmar
    [0xffa64a, 9, 5, 2.7, -3.5, 8], // telefonbordet
    [0xffb35c, 9, -4.2, 2.9, -4.2, 8], // rekvisitabordet
    [0x86b8ff, 15, 11.5, 3.8, -8.2, 11], // kallt ljus från lastkajen
    [0xffa14a, 10, -11.8, 3.6, -7.2, 9], // lagret
    [0xffa070, 7, 11.8, 5.2, 3.6, 10], // läktaren
  ]) {
    const l = new T.PointLight(color, power, reach, 1.35);
    l.position.set(x, y, z);
    rig.add(l);
  }

  // Eld och explosioner lyser upp golvet. Lamporna finns alltid i scenen, så
  // att ett haveri inte tvingar fram en ny kompilering mitt i sändningen.
  const flame = new T.PointLight(0xff7a26, 0, 7, 1.2), blast = new T.PointLight(0xffc46a, 0, 13, 1);
  blast.position.set(0.9, 2.6, 1.3);
  rig.add(flame, blast);
  // Varje studio har sin egen färgton: garaget, Channel 34, gallerian och MegaMart.
  const moods = [[0x59d4cf, 0xff8a4c], [0x59d4cf, 0xff8a4c], [0x6fb4ff, 0xff5fa8], [0x5b8dff, 0xff3b30]]
    .map((m) => m.map((c) => new T.Color(c)));
  function atmosphere(s) {
    const t = s.time, mood = moods[s.boss ? 3 : s.studio] ?? moods[1];
    fill.color.copy(mood[0]);
    back.color.copy(mood[1]);
    dust.position.set(Math.sin(t * 0.13) * 0.5, Math.sin(t * 0.21) * 0.25, 0);
    const fire = s.mess.find((m) => m.kind === "FIRE");
    flame.intensity = fire ? 1.7 + 0.5 * Math.sin(t * 17) + 0.3 * Math.sin(t * 29) : 0;
    if (fire) flame.position.set(fire.x, 1.5, fire.z + 0.3);
    const age = s.burst == null ? 9 : t - s.burst;
    blast.intensity = age >= 0 && age < 0.9 ? 8 * (1 - age / 0.9) ** 2 : 0;
  }

  // Takrigg med lampor ovanför scenen. Den ger parallax när kameran åker.
  const truss = new T.Group();
  rig.add(truss);
  const steel = mat(0x4a3a35), black = mat(0x201619);
  const still = { cast: false, recv: false };
  for (const [y, z] of [[6.5, -1.4], [6.95, -1.4], [6.72, -1.02]])
    M(new T.CylinderGeometry(0.045, 0.045, 14, 8), steel, 0, y, z, truss, still).rotation.z = Math.PI / 2;
  for (let i = 0; i < 20; i++)
    M(new T.CylinderGeometry(0.026, 0.026, 0.63, 6), steel, i * 0.7 - 6.65, 6.72, -1.4, truss, still)
      .rotation.z = i % 2 ? 0.76 : -0.76;
  const shafts = [];
  for (const [x, aim, color] of [[-4.6, -2.4, 0xffb765], [-1.5, -0.9, 0xffe2b0], [1.7, 1.2, 0xffe2b0], [4.8, 3.2, 0x59d4cf]]) {
    const lamp = new T.Group();
    lamp.position.set(x, 6.2, -1.2);
    truss.add(lamp);
    const to = new T.Vector3(aim, 0.42, 1.15).sub(lamp.position), length = to.length();
    lamp.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), to.normalize());
    M(new T.CylinderGeometry(0.19, 0.29, 0.6, 18), black, 0, 0, 0, lamp, still);
    M(new T.CylinderGeometry(0.31, 0.31, 0.06, 18), steel, 0, -0.3, 0, lamp, still);
    M(new T.CircleGeometry(0.25, 20), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(3) }),
      0, -0.34, 0, lamp, still).rotation.x = Math.PI / 2;
    const cone = new T.Mesh(
      new T.CylinderGeometry(0.25, 1.45, length - 0.3, 40, 1, true),
      new T.ShaderMaterial({
        uniforms: { tint: { value: new T.Color(color) }, power: { value: 0.12 } },
        transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
        vertexShader: `varying float down; varying vec3 n; varying vec3 v;
          void main() { down = 1.0 - uv.y; n = normalMatrix * normal; vec4 p = modelViewMatrix * vec4(position, 1.0);
          v = -p.xyz; gl_Position = projectionMatrix * p; }`,
        fragmentShader: `varying float down; varying vec3 n; varying vec3 v; uniform vec3 tint; uniform float power;
          void main() { float core = pow(abs(dot(normalize(n), normalize(v))), 2.2);
          gl_FragColor = vec4(tint * power * core * pow(1.0 - down, 1.4), 1.0); }`,
      }),
    );
    cone.position.y = -(length - 0.3) / 2 - 0.34;
    lamp.add(cone);
    shafts.push(cone.material.uniforms.power);
  }
  // Damm i ljuset.
  const specks = new Float32Array(120 * 3);
  for (let i = 0; i < 120; i++) {
    specks[i * 3] = ((i * 0.618) % 1) * 12 - 6;
    specks[i * 3 + 1] = 0.7 + ((i * 0.377) % 1) * 4.6;
    specks[i * 3 + 2] = ((i * 0.739) % 1) * 5 - 1;
  }
  const dust = new T.Points(
    new T.BufferGeometry().setAttribute("position", new T.BufferAttribute(specks, 3)),
    new T.PointsMaterial({ color: 0xffd9a0, size: 0.035, transparent: true, opacity: 0.5, depthWrite: false }),
  );
  rig.add(dust);

  // ---------- Ytor som byter material ----------
  const swaps = [];
  function lit(mesh, gloss, rim = 0) {
    const old = mesh.material;
    const fresh = new SetMaterial({ map: old.map, gradientMap: ramp, side: old.side,
      transparent: old.transparent, alphaTest: old.alphaTest });
    fresh.color.copy(old.color);
    fresh.userData = { gloss, rim };
    swaps.push([mesh, old, fresh]);
  }
  lit(floor, 0.38);
  lit(stage, 0.75);
  lit(counter, 0.7);
  for (const wall of parts.backdrops) lit(wall, 0.05);
  const glows = parts.signs.map((m) => [m.material, m.material.color.clone(), 1.5]);
  for (const [mesh, power] of parts.hot) glows.push([mesh.material, mesh.material.color.clone(), power]);
  function register() {
    // Lampor, skärmar och fönster ska glöda. Övriga ytor får den mjuka rampen.
    scene.traverse((o) => {
      const m = o.material;
      if (!m || glows.some((g) => g[0] === m)) return;
      if (o.isInstancedMesh && m.isMeshBasicMaterial && !m.transparent) glows.push([m, m.color.clone(), 2.1]);
    });
  }
  const panes = [];
  scene.traverse((o) => {
    if (o.material?.isMeshToonMaterial && !o.isInstancedMesh && o.material.color.getHex() === 0xffd493) panes.push(o.material);
  });

  // ---------- Efterbehandling ----------
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2));
  quad.frustumCulled = false;
  const flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), screen = new T.Scene();
  screen.add(quad);
  const u = {
    picture: { value: null }, depth: { value: null }, shade: { value: null }, soft: { value: null }, glow: { value: null },
    unproject: { value: new T.Matrix4() }, project: { value: new T.Matrix4() }, texel: { value: new T.Vector2() },
    focus: { value: 10 }, blur: { value: 0.5 }, depthShade: { value: 1 }, time: { value: 0 }, exposure: { value: 1 },
    step0: { value: new T.Vector2() }, cut: { value: 0 }, haze: { value: 0 },
  };
  // Närliggande ytor skuggar varandra, så figurer och möbler får tyngd.
  const occlusion = pass(u, depthLib + `
uniform mat4 project;
void main() {
  vec3 p = viewAt(uv0);
  vec3 n = normalize(cross(dFdx(p), dFdy(p)));
  float spin = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2831853;
  float dark = 0.0;
  for (int i = 0; i < 16; i++) {
    float f = (float(i) + 0.5) / 16.0, a = spin + float(i) * 2.399963;
    vec3 d = vec3(cos(a) * sqrt(1.0 - f * f * 0.8), sin(a) * sqrt(1.0 - f * f * 0.8), 0.25);
    d = normalize(d + n * 1.05);
    vec3 q = p + n * 0.03 + d * (0.12 + 0.85 * f);
    vec4 c = project * vec4(q, 1.0);
    float z = viewAt(c.xy / c.w * 0.5 + 0.5).z;
    dark += step(q.z + 0.025, z) * smoothstep(0.0, 1.0, 1.1 / max(0.001, abs(p.z - z)) - 0.35);
  }
  gl_FragColor = vec4(vec3(1.0 - dark / 16.0), 1.0);
}`);
  const smoothShade = pass(u, depthLib + `
uniform sampler2D shade; uniform vec2 texel;
void main() {
  float z = viewAt(uv0).z, sum = 0.0, weight = 0.0;
  for (int x = -2; x <= 2; x++) for (int y = -2; y <= 2; y++) {
    vec2 p = uv0 + vec2(x, y) * texel;
    float w = max(0.001, 1.0 - abs(viewAt(p).z - z) * 2.5);
    sum += texture2D(shade, p).r * w; weight += w;
  }
  gl_FragColor = vec4(vec3(sum / weight), 1.0);
}`);
  const spread = pass(u, `varying vec2 uv0; uniform sampler2D picture; uniform vec2 step0; uniform float cut;
vec3 take(vec2 p) { vec3 c = min(texture2D(picture, p).rgb, vec3(6.0)); return c * mix(1.0, smoothstep(0.95, 1.75, max(c.r, max(c.g, c.b))), cut); }
void main() {
  vec3 c = take(uv0) * 0.227;
  c += (take(uv0 + step0 * 1.385) + take(uv0 - step0 * 1.385)) * 0.316;
  c += (take(uv0 + step0 * 3.231) + take(uv0 - step0 * 3.231)) * 0.0703;
  gl_FragColor = vec4(c, 1.0);
}`);
  const finish = pass(u, depthLib + `
uniform sampler2D picture; uniform sampler2D shade; uniform sampler2D soft; uniform sampler2D glow;
uniform float focus; uniform float blur; uniform float depthShade; uniform float time; uniform float exposure; uniform float haze;
void main() {
  float z = -viewAt(uv0).z;
  vec3 c = texture2D(picture, uv0).rgb;
  float dark = mix(1.0, texture2D(shade, uv0).r, depthShade);
  float far = smoothstep(0.08, 0.75, abs(z - focus) / focus);
  c = mix(c, texture2D(soft, uv0).rgb, far * blur);
  c *= mix(vec3(0.24, 0.13, 0.17), vec3(1.0), smoothstep(0.05, 0.95, dark));
  c = mix(c, vec3(0.075, 0.034, 0.038), haze * smoothstep(1.05, 1.7, z / focus));
  c += texture2D(glow, uv0).rgb * vec3(0.62, 0.52, 0.44);
  c *= exposure;
  c = mix(c, c * c * (3.0 - 2.0 * min(c, vec3(1.0))), 0.16 * step(max(c.r, max(c.g, c.b)), 1.0));
  // Tryck ihop högdagrarna utan att orange tippar över i gult.
  float peak = max(c.r, max(c.g, c.b));
  if (peak > 0.6) {
    float held = 1.0 - exp(-(peak - 0.6) / 0.4) * 0.4;
    c = mix(c * held / peak, vec3(held), 0.32 * smoothstep(1.3, 4.0, peak));
  }
  vec2 q = uv0 - 0.5;
  c *= 1.0 - smoothstep(0.3, 0.95, length(q * vec2(1.0, 0.86))) * 0.55;
  c += (fract(sin(dot(gl_FragCoord.xy + time, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.012;
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`);
  const target = (o = {}) => new T.WebGLRenderTarget(2, 2, { type: T.HalfFloatType, depthBuffer: false, ...o });
  const films = new Map();
  function film(name) {
    if (!films.has(name)) {
      const main = target({ depthBuffer: true, samples: 4 });
      main.depthTexture = new T.DepthTexture(2, 2, T.UnsignedIntType);
      films.set(name, { main, shade: target(), shade2: target(), soft: target(), soft2: target(), glow: target(), glow2: target() });
    }
    return films.get(name);
  }
  function run(material, to) {
    quad.material = material;
    renderer.setRenderTarget(to);
    renderer.render(screen, flat);
  }
  function blurInto(source, a, b, w, h, cut) {
    u.picture.value = source;
    u.step0.value.set(1 / w, 0);
    u.cut.value = cut;
    run(spread, b);
    u.picture.value = b.texture;
    u.step0.value.set(0, 1 / h);
    u.cut.value = 0;
    run(spread, a);
  }
  function render(name, camera, rect, o, stageScene = scene) {
    const f = film(name), [x, y, w, h] = rect;
    const half = [Math.ceil(w / 2), Math.ceil(h / 2)], small = [Math.ceil(w / 5), Math.ceil(h / 5)];
    f.main.setSize(w, h);
    f.shade.setSize(...half);
    f.shade2.setSize(...half);
    f.soft.setSize(...half);
    f.soft2.setSize(...half);
    f.glow.setSize(...small);
    f.glow2.setSize(...small);
    renderer.setScissorTest(false);
    renderer.setRenderTarget(f.main);
    renderer.render(stageScene, camera);
    u.depth.value = f.main.depthTexture;
    u.project.value.copy(camera.projectionMatrix);
    u.unproject.value.copy(camera.projectionMatrixInverse);
    if (o.quality > 0) {
      u.texel.value.set(1 / half[0], 1 / half[1]);
      run(occlusion, f.shade);
      u.shade.value = f.shade.texture;
      run(smoothShade, f.shade2);
      blurInto(f.main.texture, f.soft, f.soft2, half[0] / o.radius, half[1] / o.radius, 0);
    }
    blurInto(f.main.texture, f.glow, f.glow2, ...small, 1);
    blurInto(f.glow.texture, f.glow, f.glow2, small[0] / 2.4, small[1] / 2.4, 0);
    u.picture.value = f.main.texture;
    u.shade.value = f.shade2.texture;
    u.soft.value = f.soft.texture;
    u.glow.value = f.glow.texture;
    u.focus.value = o.focus;
    u.blur.value = o.quality > 0 ? o.blur : 0;
    u.depthShade.value = o.quality > 0 ? 1 : 0;
    u.haze.value = o.haze;
    u.time.value = calm.matches ? 0 : o.time % 7;
    u.exposure.value = o.dark ? 0.16 : 1.06;
    renderer.setRenderTarget(null);
    renderer.setViewport(x, y, w, h);
    renderer.setScissor(x, y, w, h);
    renderer.setScissorTest(true);
    quad.material = finish;
    renderer.render(screen, flat);
    renderer.setScissorTest(false);
  }

  // ---------- Kameran ----------
  const eye = { x: 0, z: 1, pitch: 0.65, far: 29, fresh: true };
  let clock = 0, wall = 0, opened = -10, owner = null;
  const point = new T.Vector3();
  function follow(camera, game) {
    const { s } = game, t = s.time;
    const a = s.crew[s.role], to = game.destination(s.role);
    // En rumsgäst får tiden i paket. Klockan på väggen håller kameran mjuk däremellan.
    const now = performance.now(), passed = Math.min(0.1, (now - wall) / 1000);
    const step = t - clock, dt = Math.max(step, passed);
    wall = now;
    if (owner !== game || step < -2) {
      owner = game;
      eye.fresh = true;
      opened = t;
    } else if (step > 1) eye.fresh = true;
    clock = t;
    let x = a ? a.x : 0, z = a ? a.z : 1;
    if (a && to) {
      x = x * 0.6 + to.x * 0.4;
      z = z * 0.6 + to.z * 0.4;
    }
    // Bakom kulissen lyfts kranen, annars skymmer bakväggen spelaren.
    const behind = Math.max(0, Math.min(1, (-Math.min(z, a ? a.z : z) - 0.4) / 2.6));
    const aside = Math.max(0, Math.min(1, (Math.abs(x) - 5) / 4));
    const lift = behind * behind * (3 - 2 * behind);
    const demo = s.flash > 0 ? (s.perfectDemo ? 1 : 0.55) : 0;
    const goal = {
      x: x * (0.2 + 0.35 * Math.max(lift, aside)),
      z: 0.55 + (z - 1) * (0.16 + 0.42 * lift),
      pitch: 0.63 + 0.36 * lift + 0.08 * aside,
      far: 29.5 + 3.5 * lift + 2 * aside - 2.6 * demo * (1 - lift),
    };
    const ease = eye.fresh || calm.matches ? 1 : 1 - Math.exp(-dt * 2.3);
    for (const k in goal) eye[k] += (goal[k] - eye[k]) * ease;
    eye.fresh = false;
    // Öppningen börjar nära golvet och åker upp till spelvyn.
    const f = calm.matches ? 1 : Math.max(0, Math.min(1, (t - opened) / 3.2));
    const start = (1 - f) ** 3;
    const sway = calm.matches ? 0 : 1;
    const shock = s.shockAt == null ? 9 : t - s.shockAt;
    const shake = sway * Math.max(0, 0.5 - shock) * 0.34;
    const pitch = eye.pitch - 0.4 * start, far = eye.far - 13 * start;
    const turn = 0.012 * sway * Math.sin(t * 0.31) - 0.05 + 0.5 * start;
    point.set(eye.x + shake * Math.sin(t * 71), 0.6 + 0.9 * start, eye.z + shake * Math.cos(t * 83));
    camera.fov = 30;
    camera.position.set(
      point.x + Math.sin(turn) * Math.cos(pitch) * far,
      point.y + Math.sin(pitch) * far,
      point.z + Math.cos(turn) * Math.cos(pitch) * far,
    );
    camera.lookAt(point);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);
    truss.visible = pitch < 0.8;
    return far;
  }
  // Tv-bilden glider några centimeter runt samma utsnitt som reglerna räknar med.
  const tv = new T.PerspectiveCamera();
  function broadcast(source, t, held) {
    truss.visible = true;
    tv.copy(source);
    if (!held && !calm.matches) {
      tv.translateX(0.13 * Math.sin(t * 0.43));
      tv.translateY(0.05 * Math.sin(t * 0.31));
      tv.rotateY(0.13 * Math.sin(t * 0.43) / 7);
    }
    tv.updateMatrixWorld(true);
    return tv;
  }

  // Äldre och nya ytor delar material. Bara skuggtrappan byts.
  function shade(root) {
    const next = on ? ramp : classicRamp;
    root.traverse((o) => {
      const m = o.material;
      if (m?.isMeshToonMaterial && (m.gradientMap === classicRamp || m.gradientMap === ramp)) m.gradientMap = next;
    });
  }
  function set(next) {
    if (next === on) return;
    on = next;
    look.value = on ? 1 : 0;
    rig.visible = on;
    beam.visible = !on;
    ambient.intensity = on ? 0.42 : 1;
    ambient.color.setHex(on ? 0xffc9b0 : 0xffd9b0);
    sun.intensity = on ? 0.8 : 2;
    sun.color.setHex(on ? 0xffc9a0 : 0xffe2b8);
    for (const [mesh, old, fresh] of swaps) mesh.material = on ? fresh : old;
    for (const [m, color, power] of glows) m.color.copy(color).multiplyScalar(on ? power : 1);
    // Lågor lyser själva. Annars bleknar de till rosa i scenljuset.
    for (const [mesh, color, power] of parts.flames) {
      mesh.material.emissive.setHex(on ? color : 0);
      mesh.material.emissiveIntensity = on ? power : 1;
    }
    for (const m of panes) {
      m.emissive.setHex(on ? 0xffa84a : 0);
      m.emissiveIntensity = on ? 0.3 : 1;
    }
    shade(scene);
    eye.fresh = true;
  }
  return {
    set, follow, broadcast, render, register, shade, atmosphere,
    get ramp() { return on ? ramp : classicRamp; },
    get on() { return on; },
  };
}

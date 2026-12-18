import { Vector3, PerspectiveCamera, Box3, Ray } from "../lib/three.module.js";
export const ground = (x, z) => (Math.abs(x) <= 6 && z >= -1 && z <= 3 ? 0.4 : 0.03);
// Tv-kameran används för både siktprov och rendering. Testa flera punkter
// på föremålet så att även delvis synlig röra räknas.
const blocks = [
  [-1.1, 0.4, -0.12, 2.3, 1.48, 1.12],
  [-7, 0, -1.3, 6, 3, -1],
  [-1.1, 1.46, -0.12, 2.3, 1.5, 1.12],
].map((a) => new Box3(new Vector3(...a), new Vector3(...a.slice(3))));
export function createShot() {
  const cam = new PerspectiveCamera(35, 16 / 9, 0.1, 80),
    point = new Vector3(),
    ndc = new Vector3(),
    v = new Vector3(),
    ray = new Ray();
  function set(mode, rig = null) {
    if (rig) {
      cam.position.set(rig.x, rig.y, rig.z);
      const h = Math.cos(rig.pitch);
      cam.lookAt(rig.x + Math.sin(rig.yaw) * h, rig.y + Math.sin(rig.pitch), rig.z + Math.cos(rig.yaw) * h);
      cam.fov = rig.fov;
      cam.updateProjectionMatrix();
      cam.updateMatrixWorld(true);
      return;
    }
    const close = mode === 1 || mode === true;
    cam.position.set(close ? -0.25 : -0.7, close ? 2.45 : 2.28, 7.4);
    cam.fov = close ? 23 : 36;
    cam.lookAt(close ? -0.18 : -0.3, close ? 2.15 : 1.55, 0.8);
    if (mode === 2) {
      cam.position.set(3.2, 3.65, 6.4);
      cam.fov = 32;
      cam.lookAt(-0.6, 1.94, 0.72);
    }
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld(true);
  }
  function sees(x, y, z) {
    point.set(x, y, z);
    ndc.copy(point).project(cam);
    if (Math.abs(ndc.x) > 1 || Math.abs(ndc.y) > 1 || Math.abs(ndc.z) > 1) return false;
    ray.origin.copy(cam.position);
    ray.direction.subVectors(point, cam.position).normalize();
    for (const box of blocks)
      if (
        ray.intersectBox(box, v) &&
        v.distanceToSquared(cam.position) + 0.001 < point.distanceToSquared(cam.position)
      )
        return false;
    return true;
  }
  function visible(m) {
    const y = ground(m.x, m.z) + (m.y || 0),
      r = m.r || 0.36,
      h = m.height || 0.5;
    return (
      sees(m.x, y + h * 0.6, m.z) ||
      sees(m.x, y + h, m.z) ||
      sees(m.x - r * 0.75, y + h * 0.5, m.z) ||
      sees(m.x + r * 0.75, y + h * 0.5, m.z) ||
      sees(m.x, y + 0.09, m.z)
    );
  }
  set(false);
  return { cam, set, sees, visible };
}

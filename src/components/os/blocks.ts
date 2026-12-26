import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export type Vec3 = [number, number, number];
/** size, centre, colour, rotation */
export type Block = [Vec3, Vec3, string, Vec3?];

/** Many coloured blocks as one mesh, so the furniture costs a single draw call. */
export function blocks(list: Block[], sharp = false) {
  const matrix = new THREE.Matrix4();
  const color = new THREE.Color();
  const parts = list.map(([size, at, hex, turn = [0, 0, 0]]) => {
    const thin = Math.min(...size);
    // One bevel step is enough on small pieces, for a third of the triangles
    const g = sharp
      ? new THREE.BoxGeometry(...size).toNonIndexed()
      : new RoundedBoxGeometry(...size, thin < 0.3 ? 1 : 2, Math.min(0.045, thin * 0.3));
    matrix.makeRotationFromEuler(new THREE.Euler(...turn)).setPosition(...at);
    g.applyMatrix4(matrix);
    color.set(hex);
    const n = g.attributes.position.count;
    const colors = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) color.toArray(colors, i * 3);
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return g;
  });
  return mergeGeometries(parts);
}

/** Moves a whole model: turned around its own upright axis, scaled, then put in place. */
export function place(list: Block[], at: Vec3, yaw = 0, scale = 1): Block[] {
  const spin = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
  return list.map(([size, centre, color, turn = [0, 0, 0]]) => {
    const p = new THREE.Vector3(...centre).multiplyScalar(scale).applyQuaternion(spin);
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)).premultiply(spin);
    const e = new THREE.Euler().setFromQuaternion(q);
    return [
      [size[0] * scale, size[1] * scale, size[2] * scale],
      [p.x + at[0], p.y + at[1], p.z + at[2]],
      color,
      [e.x, e.y, e.z],
    ];
  });
}

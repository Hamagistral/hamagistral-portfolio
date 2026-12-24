import * as THREE from "three";

/** Keycap colours of the hero keyboard, shared by the 3D and the flat version. */
const TONES = {
  graphite: { cap: "#3a3a3f", icon: "#f3efe9" },
  dark: { cap: "#222225", icon: "#f3efe9" },
  cream: { cap: "#e9e3d9", icon: "#1a1918" },
  orange: { cap: "#ff7a45", icon: "#1c0c05" },
};

const ORANGE = [0, 10, 20];
const CREAM = [5, 7, 15, 18];

export function keyTone(index: number) {
  if (ORANGE.includes(index)) return TONES.orange;
  if (CREAM.includes(index)) return TONES.cream;
  return (index + Math.floor(index / 6)) % 3 === 0 ? TONES.dark : TONES.graphite;
}

/** A slab lying flat with round corners seen from above and soft edges. Centred on the origin. */
export function roundedSlab(width: number, depth: number, height: number, radius: number, bevel: number, taper = 0) {
  const x = width / 2 - bevel;
  const y = depth / 2 - bevel;
  const r = Math.max(0.01, radius - bevel);
  const shape = new THREE.Shape();
  shape.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
  shape.absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  shape.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  shape.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: height - bevel * 2,
    bevelEnabled: true,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 6,
    curveSegments: 12,
  });
  geometry.rotateX(-Math.PI / 2);
  geometry.center();
  if (taper) {
    const p = geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const k = 1 - taper * (p.getY(i) / height + 0.5);
      p.setX(i, p.getX(i) * k);
      p.setZ(i, p.getZ(i) * k);
    }
  }
  return geometry;
}

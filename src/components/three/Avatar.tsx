"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

// Built by scripts/build-avatar.mjs
const MODEL = "/models/avatar.glb?v=24";
const NECK_PIVOT: [number, number, number] = [0, -1.4, -0.12];
const LENS = { x: 0.56, y: 0.44, r: 0.385, z: 1.1 };
const EYE = { x: 0.49, y: 0.44, z: 0.805 };

/** Height range over which the neck goes from fixed in the collar to moving with the head. */
const NECK_BEND = [-1.8, -1.12];

/** The head mesh on two bones, so the base of the neck stays inside the T-shirt. */
function bendableHead(source: THREE.Mesh) {
  const geometry = source.geometry.clone();
  const position = geometry.attributes.position;
  const index = new Uint8Array(position.count * 4);
  const weight = new Float32Array(position.count * 4);
  for (let i = 0; i < position.count; i++) {
    const w = THREE.MathUtils.smoothstep(position.getY(i) * source.scale.y + source.position.y, NECK_BEND[0], NECK_BEND[1]);
    index[i * 4 + 1] = 1;
    weight[i * 4] = 1 - w;
    weight[i * 4 + 1] = w;
  }
  geometry.setAttribute("skinIndex", new THREE.BufferAttribute(index, 4));
  geometry.setAttribute("skinWeight", new THREE.BufferAttribute(weight, 4));

  const material = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.55, sheen: 0.2, sheenRoughness: 0.5, sheenColor: "#ffb08a" });
  const mesh = new THREE.SkinnedMesh(geometry, material);
  mesh.position.copy(source.position);
  mesh.scale.copy(source.scale);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  const root = new THREE.Group();
  const base = new THREE.Bone();
  const neck = new THREE.Bone();
  neck.position.set(...NECK_PIVOT);
  base.add(neck);
  root.add(base, mesh);
  root.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton([base, neck]));
  return { root, neck };
}

type Props = {
  still: boolean;
};

export function Avatar({ still }: Props) {
  const { nodes } = useGLTF(MODEL, false, true);
  const gl = useThree((s) => s.gl);
  const body = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const eyes = useRef<THREE.Group>(null);
  const look = useRef({ x: 0, y: 0 });
  const skin = useMemo(() => bendableHead(nodes.head as THREE.Mesh), [nodes]);
  const neck = useRef<THREE.Object3D>(null);

  // Follow the cursor across the whole page, not just over the canvas.
  useEffect(() => {
    if (still) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = gl.domElement.getBoundingClientRect();
      look.current.x = THREE.MathUtils.clamp((e.clientX - r.left - r.width / 2) / (window.innerWidth * 0.5), -1, 1);
      look.current.y = THREE.MathUtils.clamp((e.clientY - r.top - r.height * 0.4) / (window.innerHeight * 0.6), -1, 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [gl, still]);

  useFrame(({ clock }, delta) => {
    if (!body.current || !head.current || !eyes.current) return;
    const t = still ? 0 : clock.elapsedTime;
    const { x, y } = look.current;
    const damp = THREE.MathUtils.damp;
    body.current.rotation.y = damp(body.current.rotation.y, x * 0.1, 8, delta);
    body.current.position.y = Math.sin(t * 1.3) * 0.012;
    head.current.rotation.y = damp(head.current.rotation.y, x * 0.42 + Math.sin(t * 0.5) * 0.03, 5, delta);
    head.current.rotation.x = damp(head.current.rotation.x, y * 0.2 + Math.sin(t * 0.7) * 0.012, 5, delta);
    head.current.rotation.z = damp(head.current.rotation.z, -x * 0.04, 5, delta);

    neck.current?.rotation.copy(head.current.rotation);

    eyes.current.position.x = damp(eyes.current.position.x, x * 0.05, 10, delta);
    eyes.current.position.y = damp(eyes.current.position.y, -y * 0.03, 10, delta);
    // A quick blink every ~4s
    const phase = t % 4.2;
    const open = phase > 4 ? Math.abs((phase - 4.1) / 0.1) : 1;
    for (const eye of eyes.current.children) eye.scale.y = Math.max(0.08, open);
  });

  const part = (name: string) => {
    const m = nodes[name] as THREE.Mesh;
    return { geometry: m.geometry, position: m.position, scale: m.scale };
  };

  const eyeGeometry = useMemo(() => new THREE.SphereGeometry(1, 48, 32), []);

  return (
    <group ref={body}>
      <mesh {...part("shirt")} receiveShadow castShadow>
        <meshStandardMaterial vertexColors color="#363836" roughness={0.85} />
      </mesh>

      <primitive object={skin.root} />
      <primitive object={skin.neck} ref={neck} attach={() => () => {}} />
      <group ref={head} position={NECK_PIVOT}>
        <group position={[-NECK_PIVOT[0], -NECK_PIVOT[1], -NECK_PIVOT[2]]}>
          <mesh {...part("hair")} castShadow receiveShadow>
            <meshPhysicalMaterial vertexColors color="#625b59" roughness={0.68} clearcoat={0.1} clearcoatRoughness={0.5} />
          </mesh>
          <mesh {...part("brows")}>
            <meshStandardMaterial color="#352e2e" roughness={0.65} />
          </mesh>
          <mesh {...part("glasses")}>
            <meshPhysicalMaterial color="#1a1a1c" roughness={0.4} clearcoat={0.4} clearcoatRoughness={0.3} />
          </mesh>
          <mesh {...part("rivets")}>
            <meshStandardMaterial color="#d8dade" metalness={0.9} roughness={0.25} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * LENS.x, LENS.y, LENS.z]} rotation={[0, s * 0.18, 0]} renderOrder={2}>
              <circleGeometry args={[LENS.r, 48]} />
              <meshPhysicalMaterial color="#ffffff" transparent opacity={0.08} roughness={0.05} depthWrite={false} />
            </mesh>
          ))}
          <group ref={eyes}>
            {[-1, 1].map((s) => (
              <group key={s} position={[s * EYE.x, EYE.y, EYE.z]} rotation={[0, s * 0.54, 0]}>
                <mesh geometry={eyeGeometry} scale={[0.126, 0.14, 0.05]}>
                  <meshPhysicalMaterial color="#2b2526" roughness={0.3} clearcoat={0.8} clearcoatRoughness={0.2} />
                </mesh>
              </group>
            ))}
          </group>
        </group>
      </group>
    </group>
  );
}

useGLTF.preload(MODEL, false, true);

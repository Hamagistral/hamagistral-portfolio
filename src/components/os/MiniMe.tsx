"use client";

import { useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { blocks, type Vec3 } from "./blocks";
import { playSound } from "./sound";

const SKIN = "#eeb096";
const HAIR = "#2f2725";
const SHIRT = "#191b20";
const FRAME = "#0c0c0e";
const JEANS = "#2f416b";

/** centre, size, colour */
type Pixel = [Vec3, Vec3, string];

// One unit is one "pixel"; the figure is 24 pixels tall and faces +z.
const HEAD: Pixel[] = [
  [[0, 4, 0], [8, 8, 7], SKIN],
  [[-4.5, 3.6, 0], [1, 2, 2], "#e09a80"],
  [[4.5, 3.6, 0], [1, 2, 2], "#e09a80"],
  // hair: cap, back, sides, uneven quiff
  [[0, 8.4, -0.2], [8.6, 1.6, 7.8], HAIR],
  [[0, 5.2, -3.7], [8.6, 6, 1], HAIR],
  [[-4.2, 6.2, -1], [0.8, 3.4, 5.4], HAIR],
  [[4.2, 6.2, -1], [0.8, 3.4, 5.4], HAIR],
  [[-2.6, 8.4, 3.5], [3, 2.2, 1.6], HAIR],
  [[0.2, 9, 3.4], [2.8, 2.4, 1.8], "#3b3230"],
  [[2.9, 8.5, 3.4], [2.6, 2, 1.5], HAIR],
  [[0.6, 9.6, 0.6], [5, 1.2, 4], "#3b3230"],
  // face
  [[-1.9, 6.2, 3.6], [2, 0.5, 0.3], HAIR],
  [[1.9, 6.2, 3.6], [2, 0.5, 0.3], HAIR],
  [[-1.9, 4.4, 3.55], [1, 1.3, 0.5], "#1d1717"],
  [[1.9, 4.4, 3.55], [1, 1.3, 0.5], "#1d1717"],
  [[0, 3, 3.8], [1.2, 1.2, 0.8], "#e39f84"],
  [[0, 1.4, 3.55], [2.4, 0.5, 0.2], "#b5604f"],
  // glasses
  ...[-1.9, 1.9].flatMap((x): Pixel[] => [
    [[x, 5.75, 4], [3.2, 0.5, 0.5], FRAME],
    [[x, 3.05, 4], [3.2, 0.5, 0.5], FRAME],
    [[x - 1.5, 4.4, 4], [0.5, 2.9, 0.5], FRAME],
    [[x + 1.5, 4.4, 4], [0.5, 2.9, 0.5], FRAME],
  ]),
  [[0, 4.9, 4], [0.9, 0.5, 0.5], FRAME],
  [[-4.15, 5, 1.8], [0.4, 0.5, 4], FRAME],
  [[4.15, 5, 1.8], [0.4, 0.5, 4], FRAME],
];
const TORSO: Pixel[] = [
  [[0, 0, 0], [7, 7, 4], SHIRT],
  [[0, 3.4, 0.2], [3, 0.8, 4], SKIN],
];
const ARM: Pixel[] = [
  [[0, -1.3, 0], [2, 3.4, 2.6], SHIRT],
  [[0, -4.6, 0], [1.8, 3.4, 2.2], SKIN],
];
const LEG: Pixel[] = [
  [[0, -2.4, 0], [3, 5, 3.2], JEANS],
  [[0, -5.4, 0.5], [3, 1.4, 4.4], "#f2eee6"],
  [[0, -5.9, 0.5], [3.1, 0.4, 4.5], "#ff7a45"],
];

/** Each body part is one mesh, so he costs six draw calls instead of fifty. */
function Part({ blocks: list }: { blocks: Pixel[] }) {
  const geometry = useMemo(() => blocks(list.map(([at, size, color]) => [size, at, color]), true), [list]);
  return (
    <mesh geometry={geometry} castShadow>
      <meshStandardMaterial vertexColors roughness={0.8} />
    </mesh>
  );
}

/** Walk speed is read every frame: 0 is standing, 1 is walking. */
export function MiniMe({ speed }: { speed: RefObject<number> }) {
  const body = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const limbs = useRef<THREE.Group>(null);
  const cycle = useRef(0);
  const blend = useRef(0);

  useFrame(({ clock }, delta) => {
    if (!body.current || !head.current || !limbs.current) return;
    blend.current = THREE.MathUtils.damp(blend.current, speed.current, 12, delta);
    const footfalls = Math.floor(cycle.current / Math.PI - 0.5);
    cycle.current += delta * 11 * blend.current;
    if (speed.current && Math.floor(cycle.current / Math.PI - 0.5) !== footfalls) playSound("step");
    const swing = Math.sin(cycle.current) * 0.75 * blend.current;
    const [armL, armR, legL, legR] = limbs.current.children;
    armL.rotation.x = -swing;
    armR.rotation.x = swing;
    legL.rotation.x = swing;
    legR.rotation.x = -swing;
    const idle = Math.sin(clock.elapsedTime * 2.4) * 0.15 * (1 - blend.current);
    body.current.position.y = Math.abs(Math.cos(cycle.current)) * 0.8 * blend.current + idle;
    head.current.rotation.y = Math.sin(clock.elapsedTime * 0.8) * 0.18 * (1 - blend.current);
  });

  return (
    <group scale={0.095}>
      <group ref={body}>
        <group position={[0, 9.7, 0]}><Part blocks={TORSO} /></group>
        <group ref={head} position={[0, 13.4, 0]}><Part blocks={HEAD} /></group>
        <group ref={limbs}>
          <group position={[-4.6, 12.4, 0]}><Part blocks={ARM} /></group>
          <group position={[4.6, 12.4, 0]}><Part blocks={ARM} /></group>
          <group position={[-1.8, 6.2, 0]}><Part blocks={LEG} /></group>
          <group position={[1.8, 6.2, 0]}><Part blocks={LEG} /></group>
        </group>
      </group>
    </group>
  );
}

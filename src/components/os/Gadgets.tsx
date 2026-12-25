"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { place, type Block } from "./blocks";
import { ARCADE } from "./config";
import type { Palette } from "./palette";
import { arcadeMarquee, arcadeScreen } from "./textures";

type RoomColors = Palette["room"];
const ORANGE = "#ff7a45";

const RACK = { x: 3.66, z: -5.45, units: 4, stand: 0.95 };
const unitY = (i: number) => RACK.stand + 0.27 + i * 0.32;

/** A small home server rack on a wooden stand, between the window and the bookshelf. */
export function rackBlocks(c: RoomColors): Block[] {
  const top = unitY(RACK.units - 1) + 0.24;
  const middle = (RACK.stand + top) / 2;
  const list: Block[] = [
    // stand with two doors
    [[1.1, RACK.stand, 0.74], [0, RACK.stand / 2, 0], c.wood],
    [[0.48, RACK.stand - 0.2, 0.03], [-0.26, RACK.stand / 2, 0.375], c.woodDark],
    [[0.48, RACK.stand - 0.2, 0.03], [0.26, RACK.stand / 2, 0.375], c.woodDark],
    [[1.0, 0.07, 0.68], [0, RACK.stand + 0.04, 0], c.dark],
    [[1.0, 0.07, 0.68], [0, top, 0], c.dark],
    [[0.07, top - RACK.stand, 0.68], [-0.47, middle, 0], c.dark],
    [[0.07, top - RACK.stand, 0.68], [0.47, middle, 0], c.dark],
    [[0.94, top - RACK.stand, 0.05], [0, middle, -0.3], c.dark],
  ];
  for (let i = 0; i < RACK.units; i++) {
    const y = unitY(i);
    list.push([[0.85, 0.27, 0.56], [0, y, 0.02], c.chair]);
    if (i % 3 === 1) for (let k = 0; k < 4; k++) list.push([[0.12, 0.17, 0.03], [-0.32 + k * 0.145, y, 0.305], c.chairBase]);
    else for (let k = 0; k < 3; k++) list.push([[0.42, 0.022, 0.02], [-0.15, y - 0.065 + k * 0.065, 0.302], c.chairBase]);
  }
  return place(list, [RACK.x, 0, RACK.z]);
}

/** Three interleaved groups of lights, each with its own rhythm. */
export function RackLights() {
  const groups = useMemo(
    () =>
      [0, 1, 2].map((g) => {
        const dots: THREE.BufferGeometry[] = [];
        for (let i = 0; i < RACK.units; i++)
          for (let k = 0; k < 2; k++)
            if ((i * 2 + k) % 3 === g) dots.push(new THREE.PlaneGeometry(0.05, 0.05).translate(0.27 + k * 0.08, unitY(i) + 0.05, 0.32));
        return mergeGeometries(dots);
      }),
    []
  );
  const materials = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    materials.current.forEach((m, i) => {
      if (m) m.opacity = 0.45 + 0.55 * THREE.MathUtils.smoothstep(Math.sin(t * (1.1 + i * 0.6) + i * 2), -0.3, 0.3);
    });
  });
  return (
    <group position={[RACK.x, 0, RACK.z]}>
      {groups.map((geometry, i) => (
        <mesh key={i} geometry={geometry}>
          <meshBasicMaterial
            ref={(m) => void (materials.current[i] = m)}
            color={["#7ddc8f", ORANGE, "#7fc4ff"][i]}
            transparent
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}

const ARCADE_YAW = -Math.PI / 2;

/** Arcade cabinet against the right wall, under the poster. */
export function arcadeBlocks(c: RoomColors): Block[] {
  const list: Block[] = [
    [[1.0, 1.15, 0.95], [0, 0.58, -0.05], c.chair],
    [[1.0, 0.14, 0.62], [0, 1.24, 0.3], c.chairBase, [0.18, 0, 0]],
    [[1.0, 1.5, 0.55], [0, 1.9, -0.3], c.chair],
    [[1.0, 0.36, 0.8], [0, 2.72, -0.16], c.chairBase],
    // coin door
    [[0.4, 0.42, 0.04], [0, 0.5, 0.44], c.chairBase],
    [[0.06, 0.12, 0.03], [-0.08, 0.55, 0.47], ORANGE],
    [[0.06, 0.12, 0.03], [0.08, 0.55, 0.47], ORANGE],
    // stick and buttons
    [[0.04, 0.2, 0.04], [-0.26, 1.4, 0.32], c.dark],
    [[0.12, 0.12, 0.12], [-0.26, 1.52, 0.32], "#e0452f"],
    [[0.1, 0.05, 0.1], [0.08, 1.33, 0.3], "#f3c53b"],
    [[0.1, 0.05, 0.1], [0.24, 1.33, 0.28], "#7fc4ff"],
    [[0.1, 0.05, 0.1], [0.16, 1.31, 0.42], ORANGE],
  ];
  for (const s of [-1, 1])
    list.push(
      [[0.08, 1.2, 1.05], [s * 0.53, 0.6, 0], c.chair],
      [[0.08, 1.75, 0.72], [s * 0.53, 2.02, -0.22], c.chair],
      [[0.08, 0.22, 0.98], [s * 0.53, 1.24, 0.06], c.chair],
      // orange trim
      [[0.1, 1.2, 0.09], [s * 0.53, 0.6, 0.5], ORANGE],
      [[0.1, 1.6, 0.09], [s * 0.53, 2.1, 0.12], ORANGE]
    );
  return place(list, [ARCADE.x, 0, ARCADE.z], ARCADE_YAW);
}

export function ArcadeLights() {
  const { screen, marquee } = useMemo(() => ({ screen: arcadeScreen(), marquee: arcadeMarquee() }), []);
  return (
    <group position={[ARCADE.x, 0, ARCADE.z]} rotation={[0, ARCADE_YAW, 0]}>
      <mesh position={[0, 1.93, 0.02]} rotation={[-0.12, 0, 0]}>
        <planeGeometry args={[0.92, 1.05]} />
        <meshBasicMaterial map={screen} toneMapped={false} />
      </mesh>
      <mesh position={[0, 2.72, 0.245]}>
        <planeGeometry args={[0.96, 0.28]} />
        <meshBasicMaterial map={marquee} toneMapped={false} />
      </mesh>
    </group>
  );
}

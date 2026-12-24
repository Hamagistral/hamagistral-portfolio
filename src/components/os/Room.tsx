"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { usePalette, type Palette } from "./palette";
import { gradient, naturePoster, radial, spacePoster, windowView } from "./textures";

const BACK = -5.9;
const SIDE = 10.02;

type Vec3 = [number, number, number];
/** size, centre, colour, rotation */
type Block = [Vec3, Vec3, string, Vec3?];

/** Many coloured blocks as one mesh, so the furniture costs a single draw call. */
function blocks(list: Block[]) {
  const matrix = new THREE.Matrix4();
  const color = new THREE.Color();
  const parts = list.map(([size, at, hex, turn = [0, 0, 0]]) => {
    const g = new RoundedBoxGeometry(...size, 2, Math.min(0.045, Math.min(...size) * 0.3));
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

type RoomColors = Palette["room"];

function deskBlocks(c: RoomColors): Block[] {
  const x = -6.3;
  const z = -4.95;
  return [
    [[4.7, 0.16, 1.7], [x, 1.75, z], c.wood],
    [[0.16, 1.7, 1.5], [x - 2.2, 0.85, z], c.woodDark],
    [[1.3, 1.66, 1.45], [x + 1.6, 0.84, z], c.woodDark],
    // his own little computer
    [[2.1, 1.26, 0.1], [x - 0.2, 2.75, z - 0.25], c.dark],
    [[0.2, 0.4, 0.1], [x - 0.2, 2.02, z - 0.3], c.dark],
    [[0.8, 0.05, 0.45], [x - 0.2, 1.86, z - 0.25], c.dark],
    [[1.3, 0.06, 0.4], [x - 0.2, 1.87, z + 0.4], c.paper],
    // mug
    [[0.24, 0.28, 0.24], [x + 1.15, 1.97, z + 0.3], "#ff7a45"],
    // desk lamp
    [[0.5, 0.07, 0.5], [x + 1.8, 1.87, z - 0.2], c.dark],
    [[0.07, 1.1, 0.07], [x + 1.8, 2.4, z - 0.2], c.dark],
    [[0.75, 0.07, 0.07], [x + 1.47, 2.95, z - 0.2], c.dark],
  ];
}

function shelfBlocks(c: RoomColors): Block[] {
  const x = 6.4;
  const z = -5.35;
  const w = 3.7;
  const list: Block[] = [
    [[0.14, 5.3, 0.95], [x - w / 2, 2.65, z], c.wood],
    [[0.14, 5.3, 0.95], [x + w / 2, 2.65, z], c.wood],
    [[w, 5.2, 0.06], [x, 2.65, z - 0.44], c.woodDark],
  ];
  for (const y of [0.1, 1.4, 2.7, 4.0, 5.3]) list.push([[w + 0.14, 0.13, 0.95], [x, y, z], c.wood]);
  // [shelf height, first x, number of books]
  const rows = [[1.4, -1.65, 9], [2.7, -1.65, 7], [4.0, -0.35, 8]];
  rows.forEach(([y, start, count], r) => {
    let at = x + start;
    for (let i = 0; i < count; i++) {
      const seed = (i * 7 + r * 5) % 11;
      const width = 0.16 + (seed % 3) * 0.045;
      const height = 0.72 + (seed % 4) * 0.085;
      const leaning = i === count - 1;
      list.push([
        [width, height, 0.6],
        [at + width / 2 + (leaning ? 0.12 : 0), y + 0.07 + height / 2, z + 0.08],
        c.books[seed % c.books.length],
        [0, 0, leaning ? 0.2 : 0],
      ]);
      at += width + 0.015;
    }
  });
  // small things beside the books
  list.push(
    [[0.62, 0.5, 0.5], [x + 1.05, 3.02, z + 0.05], c.paper],
    [[0.4, 0.22, 0.02], [x + 1.05, 3.02, z + 0.31], "#ff7a45"],
    [[0.75, 0.16, 0.55], [x - 1.1, 4.15, z + 0.05], c.books[1]],
    [[0.65, 0.14, 0.5], [x - 1.08, 4.3, z + 0.05], c.books[3]]
  );
  return list.concat(plantBlocks(c, x + 1.15, 5.37, z, 0.42), plantBlocks(c, x - 1.08, 4.37, z + 0.05, 0.28));
}

/** A blocky potted plant; s is the pot size. */
function plantBlocks(c: RoomColors, x: number, y: number, z: number, s: number): Block[] {
  const list: Block[] = [[[s, s * 0.85, s], [x, y + s * 0.42, z], c.pot]];
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4;
    const lean = i === 0 ? 0 : 0.28 + (i % 3) * 0.2;
    const len = s * (1.7 - lean * 0.7);
    // each leaf starts in the pot and leans outwards
    const dir = new THREE.Vector3(Math.sin(lean) * Math.cos(a), Math.cos(lean), Math.sin(lean) * Math.sin(a));
    const turn = new THREE.Euler().setFromQuaternion(
      new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)
    );
    list.push([
      [s * 0.3, len, s * 0.12],
      [x + dir.x * len * 0.5, y + s * 0.75 + dir.y * len * 0.5, z + dir.z * len * 0.5],
      i % 2 ? c.leaf : c.leafDark,
      [turn.x, turn.y, turn.z],
    ]);
  }
  return list;
}

const WINDOW = { y: 4.1, w: 5, h: 2.6 };

function roomBlocks(c: RoomColors): Block[] {
  const { y, w, h } = WINDOW;
  const z = BACK + 0.1;
  return [
    // skirting
    [[20, 0.34, 0.1], [0, 0.17, BACK + 0.05], c.trim],
    [[0.1, 0.34, 12.6], [-SIDE + 0.07, 0.17, 0.4], c.trim],
    [[0.1, 0.34, 12.6], [SIDE - 0.07, 0.17, 0.4], c.trim],
    // window
    [[w + 0.36, 0.18, 0.2], [0, y + h / 2 + 0.06, z], c.trim],
    [[0.18, h, 0.2], [-w / 2 - 0.09, y, z], c.trim],
    [[0.18, h, 0.2], [w / 2 + 0.09, y, z], c.trim],
    [[0.1, h, 0.12], [0, y, z], c.trim],
    [[w + 0.8, 0.16, 0.6], [0, y - h / 2 - 0.06, z + 0.18], c.trim],
    ...plantBlocks(c, 1.75, y - h / 2 + 0.02, z + 0.2, 0.36),
    // floor lamp
    [[0.8, 0.08, 0.8], [9.15, 0.04, -4.9], c.dark],
    [[0.08, 3.9, 0.08], [9.15, 1.95, -4.9], c.dark],
    // rug, border then field
    [[14.6, 0.02, 4.2], [0, -0.004, 0.15], c.rugEdge],
    [[14.1, 0.02, 3.7], [0, 0, 0.15], c.rug],
    ...plantBlocks(c, -9.3, 0, -5.1, 1.05),
    ...deskBlocks(c),
    ...shelfBlocks(c),
  ];
}

const ORANGE = "#ff7a45";

/** Gaming chair, facing +z. */
function chairBlocks(c: RoomColors): { base: Block[]; back: Block[] } {
  const base: Block[] = [
    [[0.13, 0.5, 0.13], [0, 0.5, 0], c.chairBase],
    [[0.5, 0.1, 0.5], [0, 0.76, 0], c.chairBase],
    // seat with raised sides
    [[0.86, 0.2, 1.1], [0, 0.93, 0.05], c.chair],
    [[0.2, 0.28, 1.1], [-0.5, 0.97, 0.05], c.chairSide],
    [[0.2, 0.28, 1.1], [0.5, 0.97, 0.05], c.chairSide],
    [[0.08, 0.02, 1.0], [-0.33, 1.035, 0.05], ORANGE],
    [[0.08, 0.02, 1.0], [0.33, 1.035, 0.05], ORANGE],
  ];
  for (const s of [-1, 1]) {
    base.push([[0.08, 0.5, 0.12], [s * 0.68, 1.12, -0.05], c.chairBase], [[0.2, 0.08, 0.66], [s * 0.68, 1.4, 0.02], c.chairSide]);
  }
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    base.push(
      [[0.13, 0.09, 0.74], [Math.sin(a) * 0.36, 0.22, Math.cos(a) * 0.36], c.chairBase, [0, a, 0]],
      [[0.12, 0.17, 0.17], [Math.sin(a) * 0.7, 0.09, Math.cos(a) * 0.7], c.chairSide, [0, a, 0]]
    );
  }
  // hinged at the seat, y = 0 there
  const back: Block[] = [
    [[0.84, 1.75, 0.18], [0, 0.88, 0], c.chair],
    [[0.2, 0.75, 0.32], [-0.48, 0.42, 0.05], c.chairSide],
    [[0.2, 0.75, 0.32], [0.48, 0.42, 0.05], c.chairSide],
    [[0.22, 0.62, 0.3], [-0.5, 1.2, 0.05], c.chairSide],
    [[0.22, 0.62, 0.3], [0.5, 1.2, 0.05], c.chairSide],
    [[0.62, 0.34, 0.2], [0, 1.88, 0], c.chairSide],
    // stripes, front and back, and the two pillows
    [[0.08, 1.55, 0.22], [-0.3, 0.9, 0], ORANGE],
    [[0.08, 1.55, 0.22], [0.3, 0.9, 0], ORANGE],
    [[0.5, 0.26, 0.14], [0, 1.6, 0.14], ORANGE],
    [[0.56, 0.32, 0.14], [0, 0.32, 0.14], c.chairSide],
  ];
  return { base, back };
}

function Chair({ c }: { c: RoomColors }) {
  const { base, back } = useMemo(() => {
    const parts = chairBlocks(c);
    return { base: blocks(parts.base), back: blocks(parts.back) };
  }, [c]);
  return (
    // pushed back from the desk and turned right, as if he just got up
    <group position={[-7.75, 0, -3.35]} rotation={[0, 2.75, 0]}>
      <mesh geometry={base} castShadow>
        <meshStandardMaterial vertexColors roughness={0.6} />
      </mesh>
      <mesh geometry={back} position={[0, 1.0, -0.5]} rotation={[-0.14, 0, 0]} castShadow>
        <meshStandardMaterial vertexColors roughness={0.6} />
      </mesh>
    </group>
  );
}

function Posters({ c }: { c: RoomColors }) {
  const posters = useMemo<{ map: THREE.Texture; at: Vec3; turn: number; w: number }[]>(
    () => [
      { map: spacePoster(), at: [-6.1, 4.55, BACK + 0.06], turn: 0, w: 2.5 },
      { map: naturePoster(), at: [SIDE - 0.06, 4.4, -1.9], turn: -Math.PI / 2, w: 3.4 },
    ],
    []
  );
  return posters.map(({ map, at, turn, w }) => (
    <group key={turn} position={at} rotation={[0, turn, 0]}>
      <mesh castShadow>
        <boxGeometry args={[w + 0.14, w * 0.64 + 0.14, 0.1]} />
        <meshStandardMaterial color={c.dark} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0, 0.055]}>
        <planeGeometry args={[w, w * 0.64]} />
        <meshBasicMaterial map={map} color={c.picture} toneMapped={false} />
      </mesh>
    </group>
  ));
}

/** Shows the visitor's local time. */
function Clock({ c }: { c: RoomColors }) {
  const hour = useRef<THREE.Group>(null);
  const minute = useRef<THREE.Group>(null);
  useFrame(() => {
    const now = new Date();
    const m = now.getMinutes() + now.getSeconds() / 60;
    if (minute.current) minute.current.rotation.z = (-m / 60) * Math.PI * 2;
    if (hour.current) hour.current.rotation.z = (-((now.getHours() % 12) + m / 60) / 12) * Math.PI * 2;
  });
  return (
    <group position={[3.6, 4.6, BACK + 0.08]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.56, 0.56, 0.1, 48]} />
        <meshStandardMaterial color={c.dark} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0, 0.055]}>
        <circleGeometry args={[0.49, 48]} />
        <meshStandardMaterial color={c.paper} roughness={0.9} />
      </mesh>
      <group ref={hour} position={[0, 0, 0.07]}>
        <mesh position={[0, 0.12, 0]}>
          <planeGeometry args={[0.06, 0.26]} />
          <meshBasicMaterial color="#1c1a19" />
        </mesh>
      </group>
      <group ref={minute} position={[0, 0, 0.08]}>
        <mesh position={[0, 0.18, 0]}>
          <planeGeometry args={[0.04, 0.38]} />
          <meshBasicMaterial color="#ff7a45" />
        </mesh>
      </group>
    </group>
  );
}

/** Mini-me's own desk room, seen through the monitor. Floor is at y = 0. */
export function Room() {
  const c = usePalette().room;
  const floorShadow = usePalette().floorShadow;
  const { wall, view, glow, furniture } = useMemo(
    () => ({
      wall: gradient(c.wallTop, c.wallBottom),
      view: windowView(c.view),
      glow: radial("rgba(255,176,112,0.85)", "rgba(255,150,80,0)"),
      furniture: blocks(roomBlocks(c)),
    }),
    [c]
  );
  /** Daylight or moonlight through the two panes, slanting across the floor. */
  const patch = useMemo(() => {
    const shape = (x0: number, x1: number) =>
      new THREE.Shape([
        new THREE.Vector2(x0, 0),
        new THREE.Vector2(x1, 0),
        new THREE.Vector2(x1 - 1.5, -3.4),
        new THREE.Vector2(x0 - 1.5, -3.4),
      ]);
    return new THREE.ShapeGeometry([shape(-2.4, -0.1), shape(0.1, 2.4)]);
  }, []);
  const flat: Vec3 = [-Math.PI / 2, 0, 0];

  return (
    <group>
      <mesh rotation={flat} position={[0, 0, 0.4]}>
        <planeGeometry args={[20.2, 12.7]} />
        <meshBasicMaterial color={c.floor} toneMapped={false} />
      </mesh>
      <mesh rotation={flat} position={[0, 0.014, 0.4]} receiveShadow renderOrder={1}>
        <planeGeometry args={[20, 12.6]} />
        <shadowMaterial transparent opacity={floorShadow} depthWrite={false} />
      </mesh>
      <mesh geometry={patch} rotation={flat} position={[0.4, 0.018, -1.5]} renderOrder={2}>
        <meshBasicMaterial color={c.beam} transparent opacity={c.beamOpacity} depthWrite={false} toneMapped={false} />
      </mesh>

      <mesh position={[0, 4.6, BACK]}>
        <planeGeometry args={[20.2, 9.2]} />
        <meshBasicMaterial map={wall} toneMapped={false} />
      </mesh>
      <mesh position={[0, 4.6, BACK + 0.01]} receiveShadow renderOrder={1}>
        <planeGeometry args={[20, 9.2]} />
        <shadowMaterial transparent opacity={floorShadow * 0.7} depthWrite={false} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} rotation={[0, (-s * Math.PI) / 2, 0]} position={[s * SIDE, 4.6, 0.4]}>
          <planeGeometry args={[12.7, 9.2]} />
          <meshBasicMaterial map={wall} color="#e6e1dd" toneMapped={false} />
        </mesh>
      ))}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 9.2, 0.4]}>
        <planeGeometry args={[20.2, 12.7]} />
        <meshBasicMaterial color={c.wallTop} toneMapped={false} />
      </mesh>

      <mesh position={[0, WINDOW.y, BACK + 0.03]}>
        <planeGeometry args={[WINDOW.w, WINDOW.h]} />
        <meshBasicMaterial map={view} toneMapped={false} />
      </mesh>

      <mesh geometry={furniture} castShadow>
        <meshStandardMaterial vertexColors roughness={0.8} />
      </mesh>

      {/* the four folders again, on his own screen */}
      <group position={[-6.5, 2.75, -5.14]}>
        <mesh>
          <planeGeometry args={[1.94, 1.1]} />
          <meshBasicMaterial color={c.screen} toneMapped={false} />
        </mesh>
        {[-0.63, -0.21, 0.21, 0.63].map((x) => (
          <mesh key={x} position={[x, -0.12, 0.01]}>
            <planeGeometry args={[0.32, 0.24]} />
            <meshBasicMaterial color="#ff7a45" toneMapped={false} />
          </mesh>
        ))}
      </group>

      {/* lamps */}
      <mesh position={[9.15, 4.1, -4.9]}>
        <cylinderGeometry args={[0.42, 0.68, 0.85, 32]} />
        <meshStandardMaterial color={c.shade} emissive="#ff9a55" emissiveIntensity={c.lamp} roughness={0.9} />
      </mesh>
      <mesh position={[-5.2, 2.83, -5.15]}>
        <cylinderGeometry args={[0.12, 0.3, 0.3, 24]} />
        <meshStandardMaterial color="#ff7a45" emissive="#ff7a45" emissiveIntensity={c.lamp * 0.5} roughness={0.6} />
      </mesh>
      <mesh position={[8.6, 4.2, BACK + 0.04]} renderOrder={2}>
        <planeGeometry args={[7, 7]} />
        <meshBasicMaterial map={glow} transparent opacity={c.glow} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh position={[-5.4, 2.6, BACK + 0.04]} renderOrder={2}>
        <planeGeometry args={[4.6, 4.2]} />
        <meshBasicMaterial map={glow} transparent opacity={c.glow} depthWrite={false} toneMapped={false} />
      </mesh>

      <Chair c={c} />
      <Clock c={c} />
      <Posters c={c} />
    </group>
  );
}

"use client";

import { useMemo } from "react";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { usePalette } from "./palette";
import { keyLegends, radial, signLabel, type KeySpec } from "./textures";

const DESK_Y = -4.2;

// --- monitor -------------------------------------------------------------

function roundedRect<T extends THREE.Path>(path: T, x0: number, y0: number, x1: number, y1: number, r: number) {
  path.moveTo(x0 + r, y0);
  path.lineTo(x1 - r, y0);
  path.absarc(x1 - r, y0 + r, r, -Math.PI / 2, 0, false);
  path.lineTo(x1, y1 - r);
  path.absarc(x1 - r, y1 - r, r, 0, Math.PI / 2, false);
  path.lineTo(x0 + r, y1);
  path.absarc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI, false);
  path.lineTo(x0, y0 + r);
  path.absarc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5, false);
  return path;
}

/** A frame around the screen opening, [x, bottom, top, corner radius] for each edge. */
function frame(outer: number[], inner: number[], depth: number, bevel: number) {
  const shape = roundedRect(new THREE.Shape(), -outer[0], outer[1], outer[0], outer[2], outer[3]);
  shape.holes.push(roundedRect(new THREE.Path(), -inner[0], inner[1], inner[0], inner[2], inner[3]));
  return new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 4,
    curveSegments: 12,
  });
}

function Monitor() {
  const c = usePalette();
  const shell = useMemo(() => frame([10.62, -0.98, 9.72, 0.38], [10.2, -0.12, 9.36, 0.16], 0.5, 0.06), []);
  const bezel = useMemo(() => frame([10.3, -0.22, 9.46, 0.2], [9.98, 0.06, 9.16, 0.08], 0.5, 0.015), []);
  const badge = useMemo(() => signLabel("HamzaOS", c.badge), [c]);
  return (
    <group>
      <mesh geometry={shell} position={[0, 0, 6.7]}>
        <meshStandardMaterial color={c.metal} metalness={c.metalness} roughness={0.42} />
      </mesh>
      <mesh geometry={bezel} position={[0, 0, 6.76]}>
        <meshPhysicalMaterial color={c.bezel} roughness={0.6} clearcoat={0.3} clearcoatRoughness={0.4} />
      </mesh>
      <mesh position={[0, -0.6, 7.275]}>
        <planeGeometry args={[2.6, 0.49]} />
        <meshBasicMaterial map={badge} transparent />
      </mesh>
      <mesh position={[9.7, -0.6, 7.27]}>
        <circleGeometry args={[0.06, 20]} />
        <meshBasicMaterial color="#ff7a45" toneMapped={false} />
      </mesh>
      {/* arm and foot */}
      <RoundedBox args={[2.5, 3.6, 0.42]} radius={0.12} position={[0, -2.45, 5.9]}>
        <meshStandardMaterial color={c.stand} metalness={c.metalness} roughness={0.38} />
      </RoundedBox>
      <mesh position={[0, DESK_Y + 0.13, 6.9]} scale={[1.55, 1, 0.92]}>
        <cylinderGeometry args={[2.9, 3, 0.22, 72]} />
        <meshStandardMaterial color={c.stand} metalness={c.metalness} roughness={0.34} />
      </mesh>
    </group>
  );
}

// --- keyboard ------------------------------------------------------------

const PITCH = 0.76;
const COLS = 16;
const ROWS: (string | [string, number])[][] = [
  ["Esc", "F1", "F2", "F3", "F4", "F5", "F6", "F7", "F8", "F9", "F10", "F11", "F12", "Prt", "Ins", "Del"],
  ["`", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "=", ["Back", 2], "Home"],
  [["Tab", 1.5], "Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "[", "]", ["\\", 1.5], "PgUp"],
  [["Caps", 1.75], "A", "S", "D", "F", "G", "H", "J", "K", "L", ";", "'", ["Enter", 2.25], "PgDn"],
  [["Shift", 2.25], "Z", "X", "C", "V", "B", "N", "M", ",", ".", "/", ["Shift", 1.75], "↑", "End"],
  [["Ctrl", 1.25], ["Win", 1.25], ["Alt", 1.25], ["", 6.25], "Alt", "Fn", "Ctrl", "←", "↓", "→"],
];
const KEYS: KeySpec[] = ROWS.flatMap((row, r) => {
  let x = 0;
  return row.map((entry) => {
    const [label, w] = typeof entry === "string" ? [entry, 1] : entry;
    const kind = label === "Esc" || label === "Enter" ? "accent" : label.length > 1 || w > 1.25 ? "mod" : "main";
    const key: KeySpec = { label, w, x, row: r, kind: label === "" ? "main" : kind };
    x += w;
    return key;
  });
});
const KEY_HEIGHT = 0.3;

/** All keycaps of one colour as a single mesh; tops are narrower than bases. */
function keycaps(kind: KeySpec["kind"]) {
  return mergeGeometries(
    KEYS.filter((k) => k.kind === kind).map((k) => {
      const w = k.w * PITCH - 0.075;
      const d = PITCH - 0.075;
      const g = new RoundedBoxGeometry(w, KEY_HEIGHT, d, 3, 0.07);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const up = p.getY(i) / KEY_HEIGHT + 0.5;
        p.setX(i, p.getX(i) * (1 - (up * 0.1) / w));
        p.setZ(i, p.getZ(i) * (1 - (up * 0.1) / d));
      }
      g.translate((k.x + k.w / 2 - COLS / 2) * PITCH, 0, (k.row + 0.5 - ROWS.length / 2) * PITCH);
      return g;
    })
  );
}

function Keyboard() {
  const c = usePalette();
  const caps = useMemo(() => (["main", "mod", "accent"] as const).map((kind) => ({ kind, geometry: keycaps(kind) })), []);
  const legends = useMemo(() => keyLegends(KEYS, COLS, ROWS.length, c.legends), [c]);
  const width = COLS * PITCH;
  const depth = ROWS.length * PITCH;
  return (
    <group position={[-2.6, DESK_Y + 0.42, 13.6]} rotation={[0.07, 0, 0]}>
      <RoundedBox args={[width + 0.42, 0.42, depth + 0.42]} radius={0.12} smoothness={4}>
        <meshStandardMaterial color={c.keyCase} metalness={c.metalness} roughness={0.42} />
      </RoundedBox>
      {/* backlight between the keys */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.216, 0]}>
        <planeGeometry args={[width, depth]} />
        <meshBasicMaterial color={c.keyGlow} />
      </mesh>
      {caps.map(({ kind, geometry }) => (
        <mesh key={kind} geometry={geometry} position={[0, 0.39, 0]}>
          <meshStandardMaterial color={c.keys[kind]} roughness={0.62} />
        </mesh>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.39 + KEY_HEIGHT / 2 + 0.004, 0]}>
        <planeGeometry args={[width, depth]} />
        <meshBasicMaterial map={legends} transparent depthWrite={false} />
      </mesh>
    </group>
  );
}

// --- mouse ---------------------------------------------------------------

const MOUSE = { length: 3.7, halfWidth: 1.08, height: 1.12 };
const power = (v: number, p: number) => Math.sign(v) * Math.abs(v) ** p;

/** Point on the mouse shell: t runs front to back, a arches from right to left. */
function shell(t: number, a: number, lift = 0) {
  const u = 2 * t - 1;
  const plan = (1 - Math.abs(u) ** 2.7) ** (1 / 2.7);
  // Slight waist for the grip, and the palm hump behind the middle
  const w = MOUSE.halfWidth * plan * (1 - 0.09 * Math.exp(-(((t - 0.45) / 0.18) ** 2)));
  const h = MOUSE.height * (1 - Math.abs(u) ** 3) ** 0.5 * (0.62 + 0.38 * Math.sin(Math.min(1, t * 1.55) * (Math.PI / 2)) ** 2);
  return new THREE.Vector3(
    power(Math.cos(a), 0.8) * (w + lift),
    power(Math.sin(a), 0.72) * h + lift,
    (t - 0.5) * MOUSE.length
  );
}

function mouseBody() {
  const N = 64;
  const M = 48;
  const positions: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= N; i++) {
    const t = (1 - Math.cos((i / N) * Math.PI)) / 2;
    for (let j = 0; j <= M; j++) positions.push(...shell(t, (j / M) * Math.PI).toArray());
  }
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < M; j++) {
      const p = i * (M + 1) + j;
      index.push(p, p + 1, p + M + 1, p + 1, p + M + 2, p + M + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

const range = (from: number, to: number, n = 28) => Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * i) / n);
const line = (points: THREE.Vector3[], radius: number, closed = false) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, closed), points.length * 3, radius, 8, closed);

function Mouse() {
  const c = usePalette();
  const parts = useMemo(() => {
    const side = (a: number) => range(0.32, 0.56, 10).map((t) => shell(t, a, 0.004));
    return {
      body: mouseBody(),
      seams: [
        line(range(0.012, 0.46).map((t) => shell(t, Math.PI / 2, 0.002)), 0.018),
        line(range(0.3, Math.PI - 0.3).map((a) => shell(0.46, a, 0.002)), 0.014),
      ],
      buttons: [line(side(Math.PI - 0.5).slice(0, 5), 0.055), line(side(Math.PI - 0.5).slice(6), 0.055)],
      glow: line(
        [...range(0.02, 0.98, 24).map((t) => shell(t, 0)), ...range(0.98, 0.02, 24).map((t) => shell(t, Math.PI))].map((p) =>
          p.setY(0.05)
        ),
        0.03,
        true
      ),
      wheel: shell(0.2, Math.PI / 2).add(new THREE.Vector3(0, -0.17, 0)),
    };
  }, []);
  return (
    <group position={[6.9, DESK_Y + 0.12, 13.6]} rotation={[0, 0.12, 0]}>
      <mesh geometry={parts.body}>
        <meshPhysicalMaterial color={c.mouse} roughness={0.42} clearcoat={0.35} clearcoatRoughness={0.4} side={THREE.DoubleSide} />
      </mesh>
      {parts.seams.map((g, i) => (
        <mesh key={i} geometry={g}>
          <meshBasicMaterial color={c.seam} />
        </mesh>
      ))}
      {parts.buttons.map((g, i) => (
        <mesh key={i} geometry={g}>
          <meshStandardMaterial color={c.mouseButton} roughness={0.5} />
        </mesh>
      ))}
      <mesh geometry={parts.glow}>
        <meshBasicMaterial color="#ff7a45" toneMapped={false} />
      </mesh>
      <group position={parts.wheel} rotation={[0, 0, Math.PI / 2]}>
        <mesh>
          <cylinderGeometry args={[0.3, 0.3, 0.2, 32]} />
          <meshStandardMaterial color="#0d0d0f" roughness={0.85} />
        </mesh>
        <mesh>
          <cylinderGeometry args={[0.306, 0.306, 0.05, 32]} />
          <meshBasicMaterial color="#ff7a45" toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

// --- desk ----------------------------------------------------------------

function Desk() {
  const c = usePalette();
  const { shadow, glow } = useMemo(
    () => ({
      shadow: radial("rgba(0,0,0,0.75)", "rgba(0,0,0,0)", 0.25),
      glow: radial("rgba(255,122,69,0.4)", "rgba(255,122,69,0)"),
    }),
    []
  );
  const flat: [number, number, number] = [-Math.PI / 2, 0, 0];
  return (
    <group position={[0, DESK_Y, 0]}>
      <mesh rotation={flat} position={[0, 0, 9]}>
        <planeGeometry args={[43.7, 23.7]} />
        <meshStandardMaterial color={c.desk} roughness={0.75} />
      </mesh>
      <RoundedBox args={[44, 0.9, 24]} radius={0.14} position={[0, -0.455, 9]}>
        <meshStandardMaterial color={c.deskEdge} roughness={0.75} />
      </RoundedBox>
      {/* screen light and contact shadows */}
      <mesh rotation={flat} position={[0, 0.01, 10.5]} renderOrder={1}>
        <planeGeometry args={[30, 13]} />
        <meshBasicMaterial map={glow} transparent depthWrite={false} opacity={0.3} />
      </mesh>
      <mesh rotation={flat} position={[0, 0.02, 6.9]} renderOrder={2}>
        <planeGeometry args={[13, 8]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} opacity={c.shadow} />
      </mesh>
      <mesh rotation={flat} position={[0.6, 0.02, 13.9]} renderOrder={2}>
        <planeGeometry args={[25, 9.4]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} opacity={c.shadow} />
      </mesh>
      <RoundedBox args={[19.6, 0.1, 6.6]} radius={0.045} position={[0.4, 0.06, 13.6]}>
        <meshStandardMaterial color={c.mat} roughness={0.95} />
      </RoundedBox>
      <mesh rotation={flat} position={[6.95, 0.12, 13.7]} renderOrder={3}>
        <planeGeometry args={[3.6, 5.2]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} opacity={c.shadow} />
      </mesh>
    </group>
  );
}

/** The workstation seen from outside. Its screen is a real opening into Room. */
export function Computer() {
  return (
    <group>
      <Desk />
      <Monitor />
      <Keyboard />
      <Mouse />
    </group>
  );
}

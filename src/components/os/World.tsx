"use client";

import { useRef, type RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Html, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { ARCADE, BIN, FOLDERS, FOLDER_Z, type FolderId, type SpotId } from "./config";
import { Adaptive, Warm } from "../three/Adaptive";
import { Computer } from "./Computer";
import { Folder3D } from "./Folder3D";
import { MiniMe } from "./MiniMe";
import { usePalette } from "./palette";
import { Room } from "./Room";

const MAX_DPR = 1.5;

export type Goal = { id: FolderId; n: number };

type SceneProps = {
  /** Scroll track; its progress drives the camera into the screen. */
  track: RefObject<HTMLElement | null>;
  /** Pressed movement keys, by KeyboardEvent.code. */
  keys: RefObject<Set<string>>;
  playing: boolean;
  /** Folder to walk to and open. */
  goal: Goal | null;
  openFolder: FolderId | null;
  near: SpotId | null;
  visited: FolderId[];
  onNear: (spot: SpotId | null) => void;
  onSelect: (id: FolderId) => void;
  onBin: () => void;
  /** Standing at the arcade with its game open. */
  gaming: boolean;
  onArcade: () => void;
  onArrive: (id: FolderId) => void;
  onEntered: (id: FolderId) => void;
};

type Mode = "free" | "walk" | "hop" | "inside" | "out";

const FRONT_Z = -0.55;
const BOUNDS = { x: 8.2, back: -0.9, front: 1.15 };
const SPEED = 5.2;
const folderX = (id: FolderId) => FOLDERS.find((f) => f.id === id)?.x ?? 0;
const pressed = (keys: Set<string>, ...codes: string[]) => (codes.some((c) => keys.has(c)) ? 1 : 0);

function Scene(props: SceneProps) {
  const { track, keys, playing, goal, openFolder, near, visited } = props;
  const palette = usePalette();
  const player = useRef<THREE.Group>(null);
  const speed = useRef(0);
  const state = useRef({ mode: "free" as Mode, t: 0, id: "skills" as FolderId, handled: 0, near: null as SpotId | null });
  const view = useRef({ x: 0, look: new THREE.Vector3() });

  useFrame(({ camera, size }, rawDelta) => {
    const p = player.current;
    if (!p) return;
    const delta = Math.min(rawDelta, 0.05);
    const s = state.current;
    speed.current = 0;

    // --- player ---
    if (goal && goal.n !== s.handled) {
      s.handled = goal.n;
      s.id = goal.id;
      s.mode = "walk";
      p.scale.setScalar(1);
    }
    if (openFolder && (s.mode === "free" || s.mode === "walk")) {
      // Opened from the menu: he is already in there
      s.mode = "inside";
      s.id = openFolder;
    }

    if (props.gaming && s.mode !== "inside") {
      s.mode = "free";
      p.position.set(BOUNDS.x, 0, ARCADE.z);
      p.rotation.y = Math.PI / 2;
      p.scale.setScalar(1);
    }

    const moveTowards = (dx: number, dz: number, step: number) => {
      const len = Math.hypot(dx, dz);
      if (len < 1e-4) return;
      p.position.x += (dx / len) * Math.min(step, len);
      p.position.z += (dz / len) * Math.min(step, len);
      const turn = Math.atan2(dx, dz) - p.rotation.y;
      p.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-14 * delta));
      speed.current = 1;
    };

    if (s.mode === "free" || s.mode === "walk") {
      const dx = pressed(keys.current, "ArrowRight", "KeyD") - pressed(keys.current, "ArrowLeft", "KeyA");
      const dz = pressed(keys.current, "ArrowDown", "KeyS") - pressed(keys.current, "ArrowUp", "KeyW");
      if (playing && (dx || dz)) {
        s.mode = "free";
        // A long target keeps diagonal speed equal to straight speed
        moveTowards(dx * 100, dz * 100, SPEED * delta);
        p.position.x = THREE.MathUtils.clamp(p.position.x, -BOUNDS.x, BOUNDS.x);
        p.position.z = THREE.MathUtils.clamp(p.position.z, BOUNDS.back, BOUNDS.front);
      } else if (s.mode === "walk") {
        const tx = folderX(s.id) - p.position.x;
        const tz = FRONT_Z + 0.5 - p.position.z;
        if (Math.hypot(tx, tz) < 0.06) {
          s.mode = "hop";
          s.t = 0;
          p.rotation.y = Math.PI;
          props.onArrive(s.id);
        } else {
          moveTowards(tx, tz, SPEED * 1.5 * delta);
        }
      }
    }
    if (s.mode === "hop" || s.mode === "out") {
      s.t = Math.min(1, s.t + delta / (s.mode === "hop" ? 0.75 : 0.5));
      // Wait for the lid to fall before jumping in
      const k = s.mode === "hop" ? THREE.MathUtils.smoothstep(s.t, 0.35, 1) : 1 - s.t;
      p.position.set(folderX(s.id), Math.sin(k * Math.PI) * 1.9, THREE.MathUtils.lerp(FRONT_Z + 0.5, FOLDER_Z, k));
      p.scale.setScalar(1 - 0.85 * k ** 3);
      if (s.t >= 1) {
        if (s.mode === "hop") {
          s.mode = "inside";
          props.onEntered(s.id);
        } else {
          s.mode = "free";
          p.position.y = 0;
          p.scale.setScalar(1);
        }
      }
    }
    if (s.mode === "inside") {
      if (openFolder) {
        s.id = openFolder;
      } else {
        s.mode = "out";
        s.t = 0;
        p.rotation.y = 0;
      }
    }
    p.visible = s.mode !== "inside";

    // --- what is within reach ---
    let reach: SpotId | null = null;
    if (playing && s.mode === "free") {
      const f = FOLDERS.find((d) => Math.abs(d.x - p.position.x) < 1.45 && p.position.z < 1.2);
      if (f) reach = f.id;
      else if (p.position.x > 7) reach = p.position.z < 0.1 ? "arcade" : "bin";
    }
    if (reach !== s.near) {
      s.near = reach;
      props.onNear(reach);
    }

    // --- camera: from the desk, through the screen, onto the desktop ---
    const rect = track.current?.getBoundingClientRect();
    const range = rect ? rect.height - size.height : 1;
    const raw = rect ? THREE.MathUtils.clamp(-rect.top / Math.max(1, range), 0, 1) : 0;
    const k = THREE.MathUtils.smootherstep(raw, 0, 0.92);
    const aspect = size.width / size.height;
    const narrow = THREE.MathUtils.clamp((1.5 - aspect) / 0.9, 0, 1);
    const v = view.current;
    v.x = THREE.MathUtils.damp(v.x, p.position.x * THREE.MathUtils.lerp(0.55, 0.95, narrow), 4, delta);
    const far = 41 * THREE.MathUtils.lerp(1, 2.1, narrow);
    camera.position.set(
      THREE.MathUtils.lerp(-9 * (1 - k), v.x, k),
      THREE.MathUtils.lerp(8.5, 4.3, k),
      THREE.MathUtils.lerp(far, 6.75, k)
    );
    v.look.set(v.x * k, THREE.MathUtils.lerp(THREE.MathUtils.lerp(4.7, 2.4, narrow), 1.75, k), THREE.MathUtils.lerp(4, -2, k));
    camera.lookAt(v.look);
    if (camera instanceof THREE.PerspectiveCamera) {
      const fov = THREE.MathUtils.lerp(38, THREE.MathUtils.lerp(50, 62, narrow), k);
      if (Math.abs(camera.fov - fov) > 0.01) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
    }
  });

  return (
    <>
      <ambientLight intensity={palette.ambient} />
      <hemisphereLight args={["#fff1e6", "#ff8a50", 0.45]} />
      {/* screen light falling on the desk */}
      <pointLight position={[0, 2, 11]} color={palette.screenLight} intensity={palette.screenLightPower} distance={18} />
      <Environment resolution={128} frames={1} environmentIntensity={0.9}>
        <Lightformer form="rect" intensity={3} position={[-7, 7, 6]} rotation-y={0.8} scale={[4, 8, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[8, 5, 4]} rotation-y={-1} scale={[2, 9, 1]} color="#ffd2b5" />
        <Lightformer form="rect" intensity={1.2} position={[0, 10, 0]} rotation-x={Math.PI / 2} scale={[14, 4, 1]} />
      </Environment>
      <directionalLight
        position={[4, 9, 10]}
        intensity={2}
        color="#fff0e2"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
        shadow-normalBias={0.03}
      >
        <orthographicCamera attach="shadow-camera" args={[-11, 11, 8, -8, 1, 28]} />
      </directionalLight>

      <Computer />
      <Room />
      {FOLDERS.map((def) => (
        <Folder3D
          key={def.id}
          def={def}
          open={openFolder === def.id}
          near={near === def.id}
          visited={visited.includes(def.id)}
          onSelect={() => props.onSelect(def.id)}
        />
      ))}

      <group
        position={[BIN.x, 0, BIN.z]}
        onClick={(e) => {
          e.stopPropagation();
          props.onBin();
        }}
      >
        <mesh position={[0, 0.5, 0]} castShadow>
          <cylinderGeometry args={[0.5, 0.4, 1, 48, 1, true]} />
          <meshStandardMaterial color="#9a9aa2" metalness={0.6} roughness={0.4} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 1, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.5, 0.035, 12, 48]} />
          <meshStandardMaterial color="#ff7a45" roughness={0.4} />
        </mesh>
        {near === "bin" && (
          <Html center position={[0, 1.8, 0]} zIndexRange={[5, 0]} style={{ pointerEvents: "none", whiteSpace: "nowrap" }}>
            <span className="os-bubble">
              <kbd>E</kbd> Look inside
            </span>
          </Html>
        )}
      </group>

      <group position={[ARCADE.x, 0, ARCADE.z]}>
        {/* the cabinet is part of the room; this only catches clicks */}
        <mesh
          position={[-0.1, 1.45, 0]}
          visible={false}
          onClick={(e) => {
            e.stopPropagation();
            props.onArcade();
          }}
        >
          <boxGeometry args={[1.3, 2.9, 1.2]} />
        </mesh>
        {near === "arcade" && (
          <Html center position={[-0.4, 3.25, 0]} zIndexRange={[5, 0]} style={{ pointerEvents: "none", whiteSpace: "nowrap" }}>
            <span className="os-bubble">
              <kbd>E</kbd> Play
            </span>
          </Html>
        )}
      </group>

      <group ref={player} position={[0, 0, 0]}>
        <MiniMe speed={speed} />
      </group>
    </>
  );
}

export default function World({ active, onReady, ...scene }: SceneProps & { active: boolean; onReady: () => void }) {
  return (
    <Canvas
      camera={{ position: [-9, 8.5, 37], fov: 38, near: 0.3, far: 140 }}
      dpr={[1, MAX_DPR]}
      frameloop={active ? "always" : "never"}
      gl={{ antialias: true, alpha: true }}
      shadows="percentage"
      style={{ touchAction: "pan-y" }}
    >
      <Adaptive maxDpr={MAX_DPR} />
      <Scene {...scene} />
      <Warm onReady={onReady} />
    </Canvas>
  );
}

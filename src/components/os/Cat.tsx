"use client";

import { useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { blocks, type Block, type Vec3 } from "./blocks";
import { playSound } from "./sound";
import { sleepLetter } from "./textures";

const FUR = "#ee8238";
const STRIPE = "#c65a1c";
const CREAM = "#ffe3c4";
const INK = "#3a1c10";

const BODY: Block[] = [
  [[1.0, 0.42, 0.44], [0.08, 0.23, 0], FUR],
  [[0.72, 0.12, 0.36], [0.12, 0.46, 0], FUR],
  [[0.07, 0.07, 0.45], [-0.1, 0.46, 0], STRIPE],
  [[0.07, 0.13, 0.46], [0.1, 0.44, 0], STRIPE],
  [[0.07, 0.13, 0.46], [0.3, 0.44, 0], STRIPE],
  [[0.3, 0.3, 0.1], [0.4, 0.2, 0.2], FUR],
  [[0.26, 0.1, 0.14], [-0.28, 0.06, 0.24], CREAM],
];
const HEAD: Block[] = [
  [[0.44, 0.36, 0.36], [0, 0, 0], FUR],
  [[0.12, 0.13, 0.08], [-0.15, 0.23, 0.02], FUR, [0, 0, 0.2]],
  [[0.12, 0.13, 0.08], [0.15, 0.23, 0.02], FUR, [0, 0, -0.2]],
  [[0.06, 0.07, 0.03], [-0.15, 0.22, 0.06], "#f4a98a", [0, 0, 0.2]],
  [[0.06, 0.07, 0.03], [0.15, 0.22, 0.06], "#f4a98a", [0, 0, -0.2]],
  [[0.05, 0.1, 0.03], [0, 0.14, 0.175], STRIPE],
  [[0.04, 0.07, 0.03], [-0.08, 0.15, 0.175], STRIPE],
  [[0.04, 0.07, 0.03], [0.08, 0.15, 0.175], STRIPE],
  [[0.24, 0.13, 0.08], [0, -0.09, 0.17], CREAM],
  [[0.06, 0.04, 0.04], [0, -0.03, 0.21], "#d9604f"],
  // closed eyes
  [[0.1, 0.025, 0.03], [-0.12, 0.03, 0.18], INK],
  [[0.1, 0.025, 0.03], [0.12, 0.03, 0.18], INK],
];
const TAIL_LENGTH = 0.2;
const tailPart = (color: string): Block[] => [[[0.13, TAIL_LENGTH + 0.05, 0.13], [0, -TAIL_LENGTH / 2, 0], color]];
const TAIL = [FUR, STRIPE, FUR, CREAM];

/** Asleep on the windowsill: he breathes, his tail hangs over the edge and sways. */
export function Cat({ position, ink }: { position: Vec3; ink: string }) {
  const body = useRef<THREE.Mesh>(null);
  const head = useRef<THREE.Group>(null);
  const tail = useRef<(THREE.Group | null)[]>([]);
  const letters = useRef<(THREE.Mesh | null)[]>([]);
  const petted = useRef(-10);
  const model = useMemo(() => ({ body: blocks(BODY), head: blocks(HEAD), tail: TAIL.map((c) => blocks(tailPart(c))) }), []);
  const letter = useMemo(() => sleepLetter(), []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (petted.current < 0) petted.current = petted.current === -1 ? t : petted.current;
    const happy = petted.current >= 0 ? Math.max(0, 1 - (t - petted.current) / 1.8) : 0;
    const breath = Math.sin(t * 1.5);
    body.current?.scale.set(1, 1 + breath * 0.025, 1);
    if (head.current) {
      head.current.position.y = 0.24 + breath * 0.008 + Math.sin(happy * Math.PI) * 0.08;
      head.current.rotation.z = 0.1 + Math.sin(happy * 12) * 0.08 * happy;
    }
    tail.current.forEach((part, i) => {
      if (part) part.rotation.z = Math.sin(t * (1.3 + happy * 0.4) - i * 0.7) * (0.1 + i * 0.07) + (i === 0 ? 0.08 : 0);
    });
    letters.current.forEach((mesh, i) => {
      if (!mesh) return;
      const k = (t / 4.2 + i / 3) % 1;
      mesh.position.set(-0.4 + k * 0.32 + Math.sin(k * 7) * 0.05, 0.55 + k * 0.95, 0.12);
      mesh.scale.setScalar(0.13 + k * 0.17);
      (mesh.material as THREE.MeshBasicMaterial).opacity = Math.min(1, k * 6, (1 - k) * 2.5) * 0.9;
    });
  });

  const pet = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    petted.current = -1;
    playSound("purr");
  };

  return (
    <group position={position}>
      <group
        onClick={pet}
        onPointerOver={() => (document.body.style.cursor = "var(--cursor-hand)")}
        onPointerOut={() => (document.body.style.cursor = "")}
      >
        <mesh ref={body} geometry={model.body} castShadow>
          <meshStandardMaterial vertexColors roughness={0.85} />
        </mesh>
        <group ref={head} position={[-0.5, 0.24, 0.1]} rotation={[0.08, 0.12, 0.1]}>
          <mesh geometry={model.head} castShadow>
            <meshStandardMaterial vertexColors roughness={0.85} />
          </mesh>
        </group>
      </group>
      <group position={[0.52, 0.1, 0.32]}>
        <Tail parts={model.tail} register={(i, part) => void (tail.current[i] = part)} />
      </group>
      {[0, 1, 2].map((i) => (
        <mesh key={i} ref={(m) => void (letters.current[i] = m)} renderOrder={3}>
          <planeGeometry />
          <meshBasicMaterial map={letter} color={ink} transparent opacity={0} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

/** Each part hangs from the end of the one before. */
type TailProps = { parts: THREE.BufferGeometry[]; register: (i: number, part: THREE.Group | null) => void; i?: number };
function Tail({ parts, register, i = 0 }: TailProps) {
  return (
    <group ref={(g) => register(i, g)} position={[0, i ? -TAIL_LENGTH : 0, 0]}>
      <mesh geometry={parts[i]} castShadow>
        <meshStandardMaterial vertexColors roughness={0.85} />
      </mesh>
      {i + 1 < parts.length && <Tail parts={parts} register={register} i={i + 1} />}
    </group>
  );
}

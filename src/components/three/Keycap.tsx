"use client";

import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { useIconTexture } from "./useIconTexture";
import { keyTone, roundedSlab } from "./keyStyle";
import type { Key } from "@/lib/data";

const ACCENT = "#ff7a45";

// Every key shares one shape
const CAP = roundedSlab(0.9, 0.9, 0.55, 0.24, 0.09, 0.1);

type Props = {
  keyData: Key;
  index: number;
  position: [number, number, number];
};

export function Keycap({ keyData, index, position }: Props) {
  const group = useRef<THREE.Group>(null);
  const material = useRef<THREE.MeshStandardMaterial>(null);
  const [hovered, setHovered] = useState(false);
  const tone = keyTone(index);
  const texture = useIconTexture(keyData.slug, tone.icon);

  useFrame((_, delta) => {
    if (!group.current || !material.current) return;
    const t = 1 - Math.pow(0.001, delta); // frame-rate independent lerp
    group.current.position.y = THREE.MathUtils.lerp(
      group.current.position.y,
      position[1] + (hovered ? -0.16 : 0),
      t
    );
    material.current.emissiveIntensity = THREE.MathUtils.lerp(
      material.current.emissiveIntensity,
      hovered ? 0.55 : 0,
      t
    );
  });

  return (
    <group
      ref={group}
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "var(--cursor-hand)";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "";
      }}
    >
      <mesh geometry={CAP} castShadow receiveShadow>
        <meshStandardMaterial
          ref={material}
          color={tone.cap}
          roughness={0.5}
          metalness={0.05}
          emissive={ACCENT}
          emissiveIntensity={0}
        />
      </mesh>
      {texture && (
        <mesh position={[0, 0.283, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.72, 0.72]} />
          <meshStandardMaterial
            map={texture}
            transparent
            roughness={0.5}
            polygonOffset
            polygonOffsetFactor={-1}
          />
        </mesh>
      )}
      {hovered && (
        <Html
          center
          position={[0, 0.85, 0]}
          zIndexRange={[1000, 0]}
          style={{ pointerEvents: "none", whiteSpace: "nowrap" }}
        >
          <span
            style={{
              display: "inline-block",
              fontSize: "13px",
              fontWeight: 500,
              fontFamily: "var(--font-figtree), sans-serif",
              padding: "5px 12px",
              borderRadius: "4px",
              background: "rgba(12,12,12,0.9)",
              color: "#f3efe9",
            }}
          >
            {keyData.label}
          </span>
        </Html>
      )}
    </group>
  );
}

"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { FOLDER_Z, type FolderDef } from "./config";
import { folderLabel } from "./textures";

type Props = {
  def: FolderDef;
  open: boolean;
  near: boolean;
  visited: boolean;
  onSelect: () => void;
};

export function Folder3D({ def, open, near, visited, onSelect }: Props) {
  const root = useRef<THREE.Group>(null);
  const lid = useRef<THREE.Group>(null);
  const papers = useRef<THREE.Group>(null);
  const lidMaterial = useRef<THREE.MeshStandardMaterial>(null);
  const hovered = useRef(false);
  const label = useMemo(() => folderLabel(def.label, def.icon), [def]);

  useFrame((_, delta) => {
    if (!root.current || !lid.current || !papers.current || !lidMaterial.current) return;
    const damp = THREE.MathUtils.damp;
    const lit = near || hovered.current;
    root.current.position.y = damp(root.current.position.y, lit && !open ? 0.22 : 0, 9, delta);
    lid.current.rotation.x = damp(lid.current.rotation.x, open ? 1.25 : lit ? 0.2 : 0.07, 9, delta);
    papers.current.position.y = damp(papers.current.position.y, open ? 0.55 : lit ? 0.14 : 0, 8, delta);
    lidMaterial.current.emissiveIntensity = damp(lidMaterial.current.emissiveIntensity, lit || open ? 0.42 : 0.08, 9, delta);
  });

  return (
    <group position={[def.x, 0, FOLDER_Z]}>
      <group
        ref={root}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          hovered.current = true;
        }}
        onPointerOut={() => {
          hovered.current = false;
        }}
      >
        {/* back with tab */}
        <RoundedBox args={[2.6, 1.95, 0.14]} radius={0.06} position={[0, 0.98, -0.28]} castShadow>
          <meshStandardMaterial color="#c9501f" roughness={0.7} />
        </RoundedBox>
        <RoundedBox args={[1.05, 0.42, 0.14]} radius={0.06} position={[-0.72, 2.02, -0.28]} castShadow>
          <meshStandardMaterial color="#c9501f" roughness={0.7} />
        </RoundedBox>
        <group ref={papers}>
          <mesh position={[0.08, 1.06, -0.13]} rotation={[0, 0, -0.03]} castShadow>
            <boxGeometry args={[2.25, 1.8, 0.04]} />
            <meshStandardMaterial color="#ece7df" />
          </mesh>
          <mesh position={[-0.05, 1.0, -0.04]} rotation={[0, 0, 0.02]}>
            <boxGeometry args={[2.25, 1.75, 0.04]} />
            <meshStandardMaterial color="#d9d3ca" />
          </mesh>
        </group>
        {/* front, hinged along the floor */}
        <group ref={lid} position={[0, 0.04, 0.1]}>
          <RoundedBox args={[2.6, 1.62, 0.12]} radius={0.06} position={[0, 0.81, 0]} castShadow>
            <meshStandardMaterial ref={lidMaterial} color="#ff7a45" emissive="#ff7a45" emissiveIntensity={0.08} roughness={0.6} />
          </RoundedBox>
          <mesh position={[0, 0.8, 0.068]}>
            <planeGeometry args={[2.4, 1.55]} />
            <meshBasicMaterial map={label} transparent />
          </mesh>
          {visited && (
            <mesh position={[1.08, 1.4, 0.09]}>
              <boxGeometry args={[0.13, 0.13, 0.02]} />
              <meshBasicMaterial color="#1c0c05" />
            </mesh>
          )}
        </group>
      </group>
      {near && !open && (
        <Html center position={[0, 2.95, 0]} zIndexRange={[5, 0]} style={{ pointerEvents: "none", whiteSpace: "nowrap" }}>
          <span className="os-bubble">
            <kbd>E</kbd> Open
          </span>
        </Html>
      )}
    </group>
  );
}

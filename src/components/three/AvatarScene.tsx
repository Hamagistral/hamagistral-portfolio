"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { Adaptive, Warm } from "./Adaptive";
import { Avatar } from "./Avatar";

const MAX_DPR = 1.75;

type Props = {
  /** Pause rendering while scrolled out of view. */
  active: boolean;
  /** Reduced motion: no tracking, breathing or blinking. */
  still: boolean;
  onReady: () => void;
};

export default function AvatarScene({ active, still, onReady }: Props) {
  return (
    <Canvas
      camera={{ position: [0, 0, 18.4], fov: 20 }}
      onCreated={({ camera }) => camera.lookAt(0, 0, 0)}
      dpr={[1, MAX_DPR]}
      frameloop={active ? "always" : "never"}
      gl={{ antialias: true, alpha: true }}
      shadows="percentage"
    >
      <Adaptive maxDpr={MAX_DPR} />
      <ambientLight intensity={0.25} />
      <directionalLight
        position={[2.2, 5.5, 7]}
        intensity={1.8}
        color="#ffeada"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-radius={3}
      >
        <orthographicCamera attach="shadow-camera" args={[-3.2, 3.2, 3.2, -3.8, 1, 18]} />
      </directionalLight>
      {/* bright rims from behind, as in the original render */}
      <directionalLight
        position={[-6, 2.5, -6]}
        intensity={1.8}
        castShadow
        shadow-mapSize={[512, 512]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.05}
        shadow-radius={4}
      >
        <orthographicCamera attach="shadow-camera" args={[-3.4, 3.4, 3.2, -4, 1, 18]} />
      </directionalLight>
      <directionalLight
        position={[6, 2.5, -6]}
        intensity={1.8}
        castShadow
        shadow-mapSize={[512, 512]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.05}
        shadow-radius={4}
      >
        <orthographicCamera attach="shadow-camera" args={[-3.4, 3.4, 3.2, -4, 1, 18]} />
      </directionalLight>

      {/* Rendered locally, so no HDR download */}
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={1.6} position={[0, 5, 4]} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={0.7} position={[-6, 1, 2]} scale={[2, 6, 1]} color="#dfe8ff" />
        <Lightformer form="rect" intensity={0.8} position={[6, 1, 2]} scale={[2, 6, 1]} color="#ffe2cf" />
        <Lightformer form="rect" intensity={0.6} position={[0, 0, 8]} scale={[8, 8, 1]} />
      </Environment>

      <Suspense fallback={null}>
        {/* centres the bust in the frame */}
        <group position={[0, 0.42, 0]}>
          <Avatar still={still} />
        </group>
        <Warm onReady={onReady} />
      </Suspense>
    </Canvas>
  );
}

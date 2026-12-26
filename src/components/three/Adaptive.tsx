"use client";

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";

/** Share of the full resolution, and how many frames each shadow is kept for. */
const LEVELS = [
  { scale: 1, shadowEvery: 2 },
  { scale: 0.8, shadowEvery: 3 },
  { scale: 0.64, shadowEvery: 5 },
  { scale: 0.5, shadowEvery: 8 },
];
const TARGET = 1 / 42;
const SAMPLE = 40;
// Shared, so the next scene starts at the level this computer can handle
let level = 0;

/**
 * Keeps a scene smooth: when frames take too long it lowers the resolution a
 * step, and it redraws shadows less often than the picture.
 */
export function Adaptive({ maxDpr }: { maxDpr: number }) {
  const setDpr = useThree((s) => s.setDpr);
  const run = useRef({ frame: 0, time: 0, count: 0, settle: 30, applied: -1 });

  useFrame((state, delta) => {
    const r = run.current;
    state.gl.shadowMap.autoUpdate = false;
    if (r.applied !== level) {
      r.applied = level;
      setDpr(Math.max(0.7, Math.min(maxDpr, window.devicePixelRatio) * LEVELS[level].scale));
    }
    if (r.frame++ % LEVELS[level].shadowEvery === 0 || state.frameloop === "demand") state.gl.shadowMap.needsUpdate = true;

    // Loading and coming back into view cause long frames that say nothing about speed
    if (delta > 0.25) r.settle = 20;
    if (r.settle > 0) {
      r.settle--;
      r.time = r.count = 0;
      return;
    }
    r.time += delta;
    if (++r.count < SAMPLE) return;
    if (r.time / r.count > TARGET && level < LEVELS.length - 1) {
      level++;
      r.settle = 20;
    }
    r.time = r.count = 0;
  });
  return null;
}

/** Reports once a scene has drawn a few frames, so it can be paused until needed. */
export function Warm({ onReady }: { onReady: () => void }) {
  const left = useRef(4);
  useFrame(() => {
    if (left.current > 0 && --left.current === 0) onReady();
  });
  return null;
}

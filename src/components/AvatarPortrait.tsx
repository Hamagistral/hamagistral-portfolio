"use client";

import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useReducedMotion } from "framer-motion";

const AvatarScene = dynamic(() => import("./three/scenes").then((m) => m.AvatarScene), { ssr: false });

// Shown only if WebGL or the model is unavailable.
function StaticPortrait() {
  return (
    <Image
      src="/3d_hamagistral.png"
      alt=""
      fill
      sizes="(max-width: 768px) 80vw, 512px"
      className="object-cover"
    />
  );
}

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <StaticPortrait /> : this.props.children;
  }
}

export function AvatarPortrait() {
  const wrapper = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [inView, setInView] = useState(false);
  const [ready, setReady] = useState(false);
  const still = useReducedMotion() ?? false;

  // Prepare the scene well before it scrolls in, and draw it only on screen.
  useEffect(() => {
    if (!wrapper.current) return;
    const nearby = new IntersectionObserver(([entry]) => entry.isIntersecting && setMounted(true), { rootMargin: "500px" });
    const visible = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting);
      if (entry.isIntersecting) setMounted(true);
    });
    // Let the hero finish first
    const el = wrapper.current;
    const wait = setTimeout(() => nearby.observe(el), 2500);
    visible.observe(wrapper.current);
    return () => {
      clearTimeout(wait);
      nearby.disconnect();
      visible.disconnect();
    };
  }, []);

  return (
    <div
      ref={wrapper}
      role="img"
      aria-label="3D avatar of Hamza El Belghiti"
      className="relative aspect-square w-full max-w-lg mx-auto"
    >
      {mounted && (
        <SceneBoundary>
          <AvatarScene active={inView || !ready} still={still} onReady={() => setReady(true)} />
        </SceneBoundary>
      )}
    </div>
  );
}

"use client";

import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useReducedMotion } from "framer-motion";

const AvatarScene = dynamic(() => import("./three/AvatarScene"), { ssr: false });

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
  const still = useReducedMotion() ?? false;

  // Load the scene just before it scrolls in, and pause it once it leaves.
  useEffect(() => {
    if (!wrapper.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setMounted(true);
      },
      { rootMargin: "300px" }
    );
    observer.observe(wrapper.current);
    return () => observer.disconnect();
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
          <AvatarScene active={inView} still={still} />
        </SceneBoundary>
      )}
    </div>
  );
}

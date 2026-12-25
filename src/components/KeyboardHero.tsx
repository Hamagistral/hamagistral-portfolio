"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { KEYS } from "@/lib/data";
import { keyTone } from "./three/keyStyle";

// Flat fallback, only for browsers without WebGL.
function StaticKeys() {
  return (
    <div className="grid grid-cols-6 gap-2 max-w-sm mx-auto rotate-[-4deg]">
      {KEYS.map((key, i) => (
        <div
          key={key.slug}
          title={key.label}
          className="aspect-square rounded-2xl flex items-center justify-center"
          style={{ backgroundColor: keyTone(i).cap }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/icons/${key.slug}.svg`}
            alt={key.label}
            className={`w-1/2 h-1/2 opacity-95 ${keyTone(i).icon === "#f3efe9" ? "invert" : ""}`}
          />
        </div>
      ))}
    </div>
  );
}

const KeyboardScene = dynamic(() => import("./three/scenes").then((m) => m.KeyboardScene), {
  ssr: false,
});

function hasWebGL() {
  const gl = document.createElement("canvas").getContext("webgl2");
  gl?.getExtension("WEBGL_lose_context")?.loseContext();
  return Boolean(gl);
}

type Mode = { webgl: boolean; compact: boolean; touch: boolean; still: boolean };

type Props = {
  className?: string;
};

export default function KeyboardHero({
  className = "h-[340px] sm:h-[400px] md:h-[460px] w-full",
}: Props) {
  const [mode, setMode] = useState<Mode | null>(null);
  const [near, setNear] = useState(false); // has been close to the viewport
  const [visible, setVisible] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // The text comes first: 3D waits for the browser to be free
    const idle = window.requestIdleCallback ?? ((run: () => void) => window.setTimeout(run, 200));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    const matches = (query: string) => window.matchMedia(query).matches;
    const id = idle(() => setMode({
      webgl: hasWebGL(),
      compact: matches("(max-width: 767px)"),
      touch: matches("(pointer: coarse)"),
      still: matches("(prefers-reduced-motion: reduce)"),
    }), { timeout: 1200 });
    return () => cancel(id);
  }, []);

  // Mount the canvas once it is near the viewport, and stop drawing off-screen.
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
        if (entry.isIntersecting) setNear(true);
      },
      { rootMargin: "100px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={wrapperRef} className={className} aria-label="3D tech-stack keyboard">
      {!mode || !near ? null : mode.webgl ? (
        <KeyboardScene
          compact={mode.compact}
          touch={mode.touch}
          frameloop={!visible ? "never" : mode.still ? "demand" : "always"}
        />
      ) : (
        <div className="h-full w-full flex items-center justify-center">
          <StaticKeys />
        </div>
      )}
    </div>
  );
}

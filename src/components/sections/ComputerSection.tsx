"use client";

import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { ArrowDownRight, List, Monitor, X } from "lucide-react";
import { FOLDERS, OPEN_FOLDER_EVENT, type FolderId, type SpotId } from "../os/config";
import type { Goal } from "../os/World";
import { SkillsContent } from "./Skills";
import { ExperienceContent } from "./Experience";
import { ProjectsContent } from "./Projects";
import { BlogContent } from "./Blog";

const World = dynamic(() => import("../os/World"), { ssr: false });

const CONTENT: Record<FolderId, ReactNode> = {
  skills: <SkillsContent />,
  experience: <ExperienceContent />,
  projects: <ProjectsContent />,
  blog: <BlogContent />,
};
const MOVE_KEYS = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "KeyW", "KeyA", "KeyS", "KeyD"]);
const BIN_JOKES = [
  "final_v2_REAL_final.ipynb",
  "One dashboard nobody opened.",
  "SELECT * FROM motivation; -- 0 rows",
];
const isFolder = (v: unknown): v is FolderId => FOLDERS.some((f) => f.id === v);

/** Without WebGL the folders still open from the taskbar. */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function ComputerSection() {
  const track = useRef<HTMLElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  const keys = useRef(new Set<string>());
  const jokes = useRef(0);

  const [quick, setQuick] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [inView, setInView] = useState(false);
  const [ready, setReady] = useState(false);
  const [inside, setInside] = useState(false);
  const [intro, setIntro] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [near, setNear] = useState<SpotId | null>(null);
  const [goal, setGoal] = useState<Goal | null>(null);
  const [folder, setFolder] = useState<FolderId | null>(null);
  const [windowOpen, setWindowOpen] = useState(false);
  const [visited, setVisited] = useState<FolderId[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const scrollInside = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + el.offsetHeight - window.innerHeight, behavior: "instant" });
  }, []);

  const showWindow = useCallback((id: FolderId) => {
    keys.current.clear();
    setFolder(id);
    setWindowOpen(true);
    setVisited((v) => (v.includes(id) ? v : [...v, id]));
  }, []);

  /** Walk there when the scene is running, otherwise just open it. */
  const visit = useCallback(
    (id: FolderId) => {
      if (folder) return;
      if (ready && inside) setGoal((g) => ({ id, n: (g?.n ?? 0) + 1 }));
      else {
        scrollInside();
        showWindow(id);
      }
    },
    [folder, inside, ready, scrollInside, showWindow]
  );

  const close = useCallback(() => {
    setWindowOpen(false);
    setFolder(null);
    track.current?.focus({ preventScroll: true });
  }, []);

  const start = useCallback(() => {
    scrollInside();
    setPlaying(true);
    track.current?.focus({ preventScroll: true });
  }, [scrollInside]);

  const lookInBin = useCallback(() => {
    setToast(BIN_JOKES[jokes.current++ % BIN_JOKES.length]);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setMounted(true);
      },
      { rootMargin: "400px" }
    );
    observer.observe(el);
    const onScroll = () => {
      const r = el.getBoundingClientRect();
      const progress = -r.top / Math.max(1, r.height - window.innerHeight);
      const now = progress > 0.85 && r.bottom > window.innerHeight * 0.6;
      setInside(now);
      setIntro(progress < 0.12);
      if (!now) {
        keys.current.clear();
        setPlaying(false);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Menu links and #skills-style URLs open the folder straight away.
  useEffect(() => {
    const go = (id: unknown) => {
      if (!isFolder(id)) return;
      if (quick) document.getElementById(id)?.scrollIntoView();
      else {
        scrollInside();
        showWindow(id);
      }
    };
    const onOpen = (e: Event) => go((e as CustomEvent).detail);
    const onHash = () => go(window.location.hash.slice(1));
    window.addEventListener(OPEN_FOLDER_EVENT, onOpen);
    window.addEventListener("hashchange", onHash);
    return () => {
      window.removeEventListener(OPEN_FOLDER_EVENT, onOpen);
      window.removeEventListener("hashchange", onHash);
    };
  }, [quick, scrollInside, showWindow]);

  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!isFolder(id)) return;
    const raf = requestAnimationFrame(() => {
      scrollInside();
      showWindow(id);
    });
    return () => cancelAnimationFrame(raf);
  }, [scrollInside, showWindow]);

  useEffect(() => {
    if (windowOpen) windowRef.current?.focus({ preventScroll: true });
  }, [windowOpen, folder]);

  useEffect(() => {
    if (quick) return;
    const pressedKeys = keys.current;
    const onDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (windowOpen) {
        if (e.key === "Escape") close();
        return;
      }
      const target = e.target as HTMLElement;
      if (target.closest("input, textarea, select, [contenteditable]")) return;
      const onControl = target.closest("a, button") !== null;
      if (!playing) {
        if (e.key === "Enter" && inside && !onControl) {
          e.preventDefault();
          start();
        }
        return;
      }
      if (MOVE_KEYS.has(e.code)) {
        e.preventDefault();
        pressedKeys.add(e.code);
      } else if (e.key === "Escape") {
        pressedKeys.clear();
        setPlaying(false);
      } else if ((e.code === "KeyE" || (e.key === "Enter" && !onControl)) && !e.repeat) {
        if (near === "bin") lookInBin();
        else if (near) visit(near);
      }
    };
    const onUp = (e: KeyboardEvent) => pressedKeys.delete(e.code);
    const onBlur = () => pressedKeys.clear();
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
      window.removeEventListener("blur", onBlur);
    };
  }, [close, inside, lookInBin, near, playing, quick, start, visit, windowOpen]);

  const toggleQuick = () => {
    setQuick((q) => !q);
    setReady(false);
    setPlaying(false);
    setFolder(null);
    setWindowOpen(false);
    requestAnimationFrame(() => track.current?.scrollIntoView({ behavior: "instant" }));
  };

  const done = visited.length === FOLDERS.length;
  const current = FOLDERS.find((f) => f.id === folder);

  return (
    <section
      ref={track}
      id="explore"
      tabIndex={-1}
      aria-label="Explore my work"
      className={`os relative outline-none ${quick ? "py-28" : "h-[240vh]"}`}
      style={{ scrollMarginTop: 0 }}
    >
      <div className={quick ? "max-w-6xl mx-auto px-6" : "sticky top-0 h-svh overflow-hidden"}>
        {quick ? (
          <button type="button" onClick={toggleQuick} className="os-button mb-4">
            <Monitor size={15} /> Back to the computer
          </button>
        ) : (
          <>
            <div className="absolute inset-0">
              {mounted && (
                <SceneBoundary>
                  <World
                    active={inView}
                    onReady={() => setReady(true)}
                    track={track}
                    keys={keys}
                    playing={playing && !folder}
                    goal={goal}
                    openFolder={folder}
                    near={near}
                    visited={visited}
                    onNear={setNear}
                    onSelect={visit}
                    onBin={lookInBin}
                    onArrive={setFolder}
                    onEntered={showWindow}
                  />
                </SceneBoundary>
              )}
            </div>
            <div className={`os-vignette transition-opacity duration-500 ${inside ? "opacity-100" : "opacity-0"}`} aria-hidden="true" />

            <div
              className={`absolute top-24 inset-x-0 px-6 text-center transition-opacity duration-500 ${intro ? "" : "opacity-0 pointer-events-none"}`}
            >
              <p className="hud-label mb-3 justify-center">02 / Explore</p>
              <h2 className="font-display font-medium tracking-tight text-3xl sm:text-5xl">Step inside my computer</h2>
              <p className="mt-3 text-sm text-muted">Keep scrolling to go in</p>
            </div>

            {inside && !windowOpen && (
              <div className="absolute inset-x-0 bottom-20 z-10 flex flex-col items-center gap-3 px-4 pointer-events-none">
                {toast && <p role="status" className="os-bubble">{toast}</p>}
                {playing ? (
                  <p className="os-hint">
                    <kbd>↑</kbd> <kbd>←</kbd> <kbd>↓</kbd> <kbd>→</kbd> move · <kbd>E</kbd> open · <kbd>Esc</kbd> exit
                  </p>
                ) : (
                  <>
                    <button type="button" onClick={start} className="os-start pointer-events-auto">
                      <span>Press Enter to start</span>
                      <ArrowDownRight aria-hidden="true" />
                    </button>
                    <p className="os-hint os-tap">Tap a folder to open it</p>
                  </>
                )}
              </div>
            )}

            <div className={`os-taskbar ${inside ? "translate-y-0" : "translate-y-full invisible"}`}>
              <div className="flex gap-1.5 overflow-x-auto">
                {FOLDERS.map((f) => (
                  <button key={f.id} type="button" onClick={() => (folder ? showWindow(f.id) : visit(f.id))} className="os-task" aria-pressed={folder === f.id}>
                    {f.name}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {done ? (
                  <a href="#contact" className="os-task os-task-done">4/4 · say hi</a>
                ) : (
                  <span className="hidden sm:inline px-2">{visited.length}/{FOLDERS.length} explored</span>
                )}
                <button type="button" onClick={toggleQuick} className="os-task">
                  <List size={14} aria-hidden="true" />
                  <span className="hidden sm:inline">Quick view</span>
                  <span className="sr-only sm:hidden">Quick view</span>
                </button>
              </div>
            </div>
          </>
        )}

        {/* The content is always in the page; the mode only decides how it shows. */}
        <div
          ref={windowRef}
          tabIndex={-1}
          role={quick ? undefined : "dialog"}
          aria-label={quick ? undefined : current?.title}
          className={quick ? "outline-none" : `os-window ${windowOpen ? "" : "hidden"}`}
        >
          {!quick && (
            <div className="os-titlebar">
              <span className="hud-label truncate">HamzaOS / {current?.label}</span>
              <button type="button" onClick={close} aria-label="Close folder">
                <X size={18} />
              </button>
            </div>
          )}
          <div className={quick ? "" : "os-scroll flex-1 overflow-y-auto overscroll-contain p-5 sm:p-10"} key={quick ? "all" : folder}>
            {FOLDERS.map((f) => (
              <div key={f.id} id={quick ? f.id : undefined} className={quick ? "pt-20 scroll-mt-10" : folder === f.id ? "" : "hidden"}>
                <h2 className="font-display font-medium tracking-tight text-3xl sm:text-5xl mb-10">{f.title}</h2>
                {CONTENT[f.id]}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

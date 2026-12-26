"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { Heart, X } from "lucide-react";
import { playSound } from "../sound";
import { draw, newGame, SIZE, step, type Game, type Input } from "./engine";

const BEST_KEY = "bug-invaders-best";
const RANKS: [number, string][] = [
  [3000, "Principal Exterminator"],
  [1800, "Staff Debugger"],
  [900, "Senior Debugger"],
  [350, "Junior Debugger"],
  [0, "Intern on their first day"],
];
const KEYS: Record<string, "left" | "right" | "fire"> = {
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
  Space: "fire",
  ArrowUp: "fire",
  KeyW: "fire",
};

type Phase = "ready" | "playing" | "paused" | "over";

export default function BugInvaders({ onClose }: { onClose: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const game = useRef<Game | null>(null);
  const input = useRef<Input>({ left: false, right: false, fire: false, target: null });
  const [phase, setPhase] = useState<Phase>("ready");
  const [hud, setHud] = useState({ score: 0, lives: 3, wave: 1 });
  const [over, setOver] = useState<Game["over"]>(false);
  const [best, setBest] = useState(() => Number(localStorage.getItem(BEST_KEY)) || 0);
  const [record, setRecord] = useState(false);

  const play = useCallback(() => {
    if (phase !== "paused") {
      game.current = newGame();
      setHud({ score: 0, lives: 3, wave: 1 });
      setRecord(false);
      playSound("start");
    }
    input.current = { left: false, right: false, fire: false, target: null };
    setPhase("playing");
    root.current?.focus({ preventScroll: true });
  }, [phase]);

  useEffect(() => root.current?.focus({ preventScroll: true }), []);

  // Runs all the time so the screen is alive behind the menus; only steps while playing
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    const font = getComputedStyle(document.documentElement).getPropertyValue("--font-figtree").trim() || "sans-serif";
    game.current ??= newGame();
    let last = performance.now();
    let raf = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const g = game.current;
      if (!g) return;
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); // the first frame can predate `last`
      last = now;
      if (phase === "playing") {
        for (const event of step(g, input.current, dt)) playSound(event);
        setHud((h) => (h.score === g.score && h.lives === g.lives && h.wave === g.wave ? h : { score: g.score, lives: g.lives, wave: g.wave }));
        if (g.over) {
          setOver(g.over);
          setPhase("over");
          if (g.score > (Number(localStorage.getItem(BEST_KEY)) || 0)) {
            localStorage.setItem(BEST_KEY, String(g.score));
            setBest(g.score);
            setRecord(true);
          }
        }
      } else if (phase === "ready") {
        g.time += dt;
        g.banner = 0;
      }
      draw(ctx, g, font);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const onControl = (e.target as HTMLElement).closest("a, button, input") !== null;
      const action = KEYS[e.code];
      if ((e.target as HTMLElement).closest("input")) return;
      if (action && !(onControl && e.code === "Space")) {
        e.preventDefault();
        input.current[action] = true;
      }
      if (e.code === "ArrowDown") e.preventDefault();
      if (e.repeat || onControl) return;
      if (e.key === "Enter" && phase !== "playing") play();
      if (e.key.toLowerCase() === "p" && (phase === "playing" || phase === "paused")) {
        if (phase === "paused") play();
        else setPhase("paused");
      }
    };
    const onUp = (e: KeyboardEvent) => {
      const action = KEYS[e.code];
      if (action) input.current[action] = false;
    };
    const pause = () => setPhase((p) => (p === "playing" ? "paused" : p));
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    window.addEventListener("blur", pause);
    document.addEventListener("visibilitychange", pause);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
      window.removeEventListener("blur", pause);
      document.removeEventListener("visibilitychange", pause);
    };
  }, [phase, play]);

  // Finger or mouse: the pilot follows and fires while held
  const aim = (e: PointerEvent<HTMLCanvasElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    input.current.target = ((e.clientX - box.left) / box.width) * SIZE;
  };
  const hold = (e: PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    aim(e);
    input.current.fire = true;
  };
  const release = () => {
    input.current.target = null;
    input.current.fire = false;
  };

  return (
    <div ref={root} tabIndex={-1} role="dialog" aria-label="Bug Invaders, arcade game" className="arcade">
      <div className="arcade-marquee">
        <span>Bug Invaders</span>
        <button type="button" onClick={onClose} aria-label="Close game">
          <X size={18} />
        </button>
      </div>
      <div className="arcade-hud">
        <span>
          Score <b data-score>{hud.score}</b>
        </span>
        <span className="flex gap-1" role="img" aria-label={`${hud.lives} lives left`}>
          {[1, 2, 3].map((n) => (
            <Heart key={n} size={15} fill={n <= hud.lives ? "#ff7a45" : "none"} color={n <= hud.lives ? "#ff7a45" : "#5b5d68"} />
          ))}
        </span>
        <span>
          Best <b>{Math.max(best, hud.score)}</b>
        </span>
      </div>
      <div className="arcade-screen">
        <canvas
          ref={canvas}
          width={SIZE}
          height={SIZE}
          onPointerDown={hold}
          onPointerMove={(e) => input.current.target !== null && aim(e)}
          onPointerUp={release}
          onPointerCancel={release}
        />
        {phase !== "playing" && (
          <div className="arcade-menu">
            {phase === "ready" && (
              <>
                <h3>Bugs are heading for production</h3>
                <p>Squash them before they get there. Catch clean data for 50 points, and coffee to shoot faster.</p>
              </>
            )}
            {phase === "paused" && <h3>Paused</h3>}
            {phase === "over" && (
              <>
                <h3>{over === "production" ? "The bugs reached production" : "Too many errors"}</h3>
                <p>
                  {hud.score} points{record ? ", a new best" : ""}.<br />
                  Your rank: <b>{RANKS.find(([min]) => hud.score >= min)?.[1]}</b>
                </p>
              </>
            )}
            <button type="button" onClick={play} className="hud-button hud-button-lg">
              {phase === "ready" ? "Play" : phase === "paused" ? "Resume" : "Play again"}
            </button>
          </div>
        )}
      </div>
      <p className="arcade-help">
        <span className="arcade-keys">
          <kbd>←</kbd> <kbd>→</kbd> move · <kbd>Space</kbd> shoot · <kbd>P</kbd> pause · <kbd>Esc</kbd> leave
        </span>
        <span className="arcade-touch">Hold and slide your finger to move and shoot</span>
      </p>
    </div>
  );
}

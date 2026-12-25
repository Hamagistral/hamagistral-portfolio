/**
 * Music and effects for the computer, synthesised in the browser: no audio
 * files to download and nothing to license.
 */

type GameEffect = "shoot" | "hit" | "hurt" | "pickup" | "wave" | "over";
export type Effect = "start" | "step" | "near" | "open" | "close" | "bin" | "purr" | "done" | GameEffect;

type Note = [step: number, midi: number, length: number];
type Bar = { bass: number; chord: number[]; tune: Note[] };

const STEP = 60 / 78 / 4; // a sixteenth at 78 bpm
const MUSIC_LEVEL = 0.8;
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

const VERSE: Bar[] = [
  { bass: 38, chord: [53, 57, 60, 64], tune: [[0, 76, 3], [4, 74, 2], [6, 72, 5], [12, 69, 3]] },
  { bass: 43, chord: [53, 57, 59, 64], tune: [[0, 71, 5], [6, 74, 2], [8, 76, 7]] },
  { bass: 36, chord: [52, 55, 59, 62], tune: [[0, 79, 3], [4, 76, 2], [6, 74, 2], [8, 72, 7]] },
  { bass: 45, chord: [52, 55, 60, 64], tune: [[4, 69, 2], [6, 72, 2], [8, 76, 7]] },
];
const BRIDGE: Bar[] = [
  { bass: 41, chord: [52, 57, 60, 64], tune: [[0, 81, 5], [6, 79, 2], [8, 76, 7]] },
  { bass: 40, chord: [50, 55, 59, 62], tune: [[0, 79, 5], [6, 76, 2], [8, 74, 7]] },
  { bass: 38, chord: [53, 57, 60, 64], tune: [[0, 77, 3], [4, 76, 2], [6, 74, 2], [8, 72, 4], [13, 74, 2]] },
  { bass: 43, chord: [53, 57, 59, 64], tune: [[0, 71, 7], [8, 74, 7]] },
];
// Opens without the tune, so the loop has room to breathe
const SONG: Bar[] = [...VERSE.map((bar) => ({ ...bar, tune: [] })), ...VERSE, ...BRIDGE, ...VERSE];
export const SONG_STEPS = SONG.length * 16;

function tone(out: AudioNode, type: OscillatorType, from: number, at: number, length: number, level: number, to = from) {
  const osc = out.context.createOscillator();
  const env = out.context.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, at);
  if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, at + length);
  env.gain.setValueAtTime(0, at);
  env.gain.linearRampToValueAtTime(level, at + 0.008);
  env.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(env).connect(out);
  osc.start(at);
  osc.stop(at + length + 0.02);
}

const noises = new WeakMap<BaseAudioContext, AudioBuffer>();
function noise(out: AudioNode, filter: BiquadFilterType, frequency: number, at: number, length: number, level: number) {
  const ctx = out.context;
  let buffer = noises.get(ctx);
  if (!buffer) {
    buffer = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    noises.set(ctx, buffer);
  }
  const source = ctx.createBufferSource();
  const band = ctx.createBiquadFilter();
  const env = ctx.createGain();
  source.buffer = buffer;
  band.type = filter;
  band.frequency.value = frequency;
  env.gain.setValueAtTime(level, at);
  env.gain.exponentialRampToValueAtTime(0.0001, at + length);
  source.connect(band).connect(env).connect(out);
  source.start(at, Math.random() * 0.2, length + 0.02);
}

export function playStep(out: AudioNode, index: number, at: number) {
  const bar = SONG[Math.floor(index / 16) % SONG.length];
  const s = index % 16;
  if (s % 4 === 2) at += STEP * 0.16; // a little swing

  if (s === 0 || s === 10) {
    const length = s === 0 ? STEP * 9 : STEP * 5;
    bar.chord.forEach((n, i) => {
      tone(out, "triangle", hz(n), at + i * 0.014, length, s === 0 ? 0.1 : 0.06);
      tone(out, "sine", hz(n + 12), at + i * 0.014, length * 0.5, 0.02);
    });
  }
  if (s === 0 || s === 7 || s === 10) tone(out, "sine", hz(bar.bass), at, STEP * (s === 0 ? 6 : 3), 0.24);
  if (s === 0 || s === 10) tone(out, "sine", 120, at, 0.16, 0.32, 45);
  if (s === 4 || s === 12) noise(out, "bandpass", 1700, at, 0.12, 0.13);
  if (s % 2 === 0) noise(out, "highpass", 8000, at, 0.035, s % 4 === 2 ? 0.035 : 0.018);
  for (const [step, midi, length] of bar.tune) {
    if (step !== s) continue;
    tone(out, "square", hz(midi), at, STEP * length, 0.03);
    tone(out, "square", hz(midi), at + STEP * 3, STEP * length, 0.009); // echo
  }
}

let stepSide = 0;
export function playEffect(out: AudioNode, effect: Effect, at: number) {
  const run = (notes: number[], gap: number, length: number, level: number) =>
    notes.forEach((n, i) => tone(out, "square", hz(n), at + i * gap, length, level));
  switch (effect) {
    case "start":
      return run([60, 67, 72, 76, 79], 0.07, 0.22, 0.05);
    case "step":
      stepSide = 1 - stepSide;
      return tone(out, "triangle", stepSide ? 190 : 160, at, 0.06, 0.09, 80);
    case "near":
      return tone(out, "triangle", hz(84), at, 0.09, 0.07);
    case "open":
      noise(out, "bandpass", 1200, at, 0.22, 0.1);
      return run([67, 72, 76, 84], 0.055, 0.16, 0.045);
    case "close":
      return run([79, 72, 64], 0.06, 0.14, 0.04);
    case "bin":
      [0, 0.07, 0.12, 0.2].forEach((d) => noise(out, "bandpass", 2600, at + d, 0.06, 0.2));
      return tone(out, "square", 220, at + 0.28, 0.25, 0.04, 90);
    case "purr":
      tone(out, "triangle", 620, at, 0.16, 0.07, 880);
      tone(out, "triangle", 880, at + 0.16, 0.22, 0.06, 560);
      for (let i = 0; i < 14; i++) noise(out, "lowpass", 220, at + 0.45 + i * 0.05, 0.045, 0.3);
      return;
    case "shoot":
      return tone(out, "square", 900, at, 0.09, 0.022, 260);
    case "hit":
      noise(out, "bandpass", 1500, at, 0.09, 0.14);
      return tone(out, "square", 320, at, 0.1, 0.035, 90);
    case "hurt":
      noise(out, "lowpass", 700, at, 0.35, 0.35);
      return tone(out, "sawtooth", 240, at, 0.35, 0.06, 50);
    case "pickup":
      return run([79, 86], 0.06, 0.12, 0.045);
    case "wave":
      return run([67, 71, 74, 79], 0.08, 0.18, 0.045);
    case "over":
      return run([67, 63, 60, 55], 0.16, 0.3, 0.05);
    case "done":
      return run([72, 76, 79, 84, 79, 84, 88], 0.11, 0.3, 0.05);
  }
}

type Rig = { ctx: AudioContext; master: GainNode; effects: GainNode; music: GainNode; tone: BiquadFilterNode };
let rig: Rig | null = null;
let wanted = false;
let muffled = false;
let timer: ReturnType<typeof setInterval> | undefined;
let sleep: ReturnType<typeof setTimeout> | undefined;
let index = 0;
let next = 0;

function tick() {
  if (!rig || rig.ctx.state !== "running") return;
  const now = rig.ctx.currentTime;
  if (next < now) next = now + 0.06; // first note, or the timer was held up
  while (next < now + 0.35) {
    playStep(rig.music, index, next);
    index = (index + 1) % SONG_STEPS;
    next += STEP;
  }
}

function onVisibility() {
  if (document.hidden) void rig?.ctx.suspend();
  else if (wanted) void rig?.ctx.resume();
}

function apply() {
  if (!rig) return;
  const { ctx, music, tone: filter } = rig;
  clearTimeout(sleep);
  const now = ctx.currentTime;
  music.gain.setTargetAtTime(wanted ? MUSIC_LEVEL * (muffled ? 0.45 : 1) : 0, now, wanted ? 0.35 : 0.12);
  filter.frequency.setTargetAtTime(muffled ? 700 : 5200, now, 0.25);
  if (wanted) {
    if (!document.hidden) void ctx.resume();
    timer ??= setInterval(tick, 100);
  } else {
    clearInterval(timer);
    timer = undefined;
    sleep = setTimeout(() => void ctx.suspend(), 900);
  }
}

/** Browsers only allow sound after a click, tap or key press: call this from one. */
export function unlockSound() {
  const first = !rig;
  if (!rig) {
    if (typeof AudioContext === "undefined") return;
    const ctx = new AudioContext();
    const limiter = ctx.createDynamicsCompressor();
    const master = ctx.createGain();
    master.gain.value = soundVolume.get();
    limiter.connect(master).connect(ctx.destination);
    const filter = ctx.createBiquadFilter();
    filter.frequency.value = 5200;
    filter.connect(limiter);
    const music = ctx.createGain();
    music.gain.value = 0;
    music.connect(filter);
    const effects = ctx.createGain();
    effects.gain.value = 1.5;
    effects.connect(limiter);
    rig = { ctx, master, effects, music, tone: filter };
    document.addEventListener("visibilitychange", onVisibility);
  }
  // A new context can already be running here, and still needs its music started
  if (!first && rig.ctx.state === "running") return;
  void rig.ctx.resume();
  apply();
}

/** `muffle` turns the music down while something is being read. */
export function setSound(on: boolean, muffle = false) {
  wanted = on;
  muffled = muffle;
  apply();
}

export function playSound(effect: Effect) {
  if (!wanted || !rig || document.hidden) return;
  playEffect(rig.effects, effect, rig.ctx.currentTime + 0.01);
}

// The visitor's choice: on, until they switch it off.
const CHOICE_KEY = "room-sound";
const VOLUME_KEY = "room-volume";
const DEFAULT_VOLUME = 0.5;
const listeners = new Set<() => void>();
export const soundChoice = {
  get: () => localStorage.getItem(CHOICE_KEY) !== "off",
  getServer: () => true,
  set(on: boolean) {
    localStorage.setItem(CHOICE_KEY, on ? "on" : "off");
    listeners.forEach((listener) => listener());
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  },
};

/** 0 to 1, on top of the visitor's own volume. */
export const soundVolume = {
  get() {
    const saved = localStorage.getItem(VOLUME_KEY);
    return saved === null ? DEFAULT_VOLUME : Number(saved);
  },
  getServer: () => DEFAULT_VOLUME,
  set(value: number) {
    const volume = Math.round(Math.max(0, Math.min(1, value)) * 100) / 100;
    localStorage.setItem(VOLUME_KEY, String(volume));
    rig?.master.gain.setTargetAtTime(volume, rig.ctx.currentTime, 0.03);
    // Moving the slider is also a way to switch sound back on
    localStorage.setItem(CHOICE_KEY, volume > 0 ? "on" : "off");
    listeners.forEach((listener) => listener());
  },
  subscribe: soundChoice.subscribe,
};

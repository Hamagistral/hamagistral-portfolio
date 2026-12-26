import { BUG_COLORS, BUGS, COFFEE, drawSprite, PILOT, PILOT_COLORS } from "./sprites";

/** Bug Invaders, without any React: a state, a step and a drawing. */

export const SIZE = 320;
const COLS = 8;
const ROWS = 4;
const BUG = { w: 22, h: 16, dx: 30, dy: 24 };
const PILOT_Y = SIZE - 40;
const PILOT_W = 24;
/** Bugs that get this low are in production. */
const PRODUCTION = PILOT_Y - 8;
const BOOST_TIME = 6;

type Bug = { col: number; row: number };
type Point = { x: number; y: number };
type Bit = Point & { vx: number; vy: number; life: number; color: string };
type Drop = Point & { kind: "data" | "coffee" };

export type GameEvent = "shoot" | "hit" | "hurt" | "pickup" | "wave" | "over";
export type Input = { left: boolean; right: boolean; fire: boolean; target: number | null };

export type Game = {
  time: number;
  x: number;
  score: number;
  lives: number;
  wave: number;
  over: false | "lives" | "production";
  bugs: Bug[];
  origin: Point;
  dir: 1 | -1;
  shots: Point[];
  errors: Point[];
  drops: Drop[];
  bits: Bit[];
  reload: number;
  nextError: number;
  safe: number;
  boost: number;
  banner: number;
};

function hatch(game: Game) {
  game.bugs = Array.from({ length: COLS * ROWS }, (_, i) => ({ col: i % COLS, row: Math.floor(i / COLS) }));
  game.origin = { x: 24, y: 30 + Math.min(game.wave - 1, 4) * 8 };
  game.dir = 1;
  game.errors = [];
  game.nextError = 1.5;
  game.banner = 1.4;
}

export function newGame(): Game {
  const game: Game = {
    time: 0, x: SIZE / 2, score: 0, lives: 3, wave: 1, over: false, bugs: [], origin: { x: 0, y: 0 }, dir: 1,
    shots: [], errors: [], drops: [], bits: [], reload: 0, nextError: 0, safe: 0, boost: 0, banner: 0,
  };
  hatch(game);
  return game;
}

const bugAt = (game: Game, bug: Bug): Point => ({ x: game.origin.x + bug.col * BUG.dx, y: game.origin.y + bug.row * BUG.dy });
const bugKind = (row: number) => (row === 0 ? 0 : row === 1 ? 1 : 2);

function burst(game: Game, x: number, y: number, color: string, count: number) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = 25 + Math.random() * 70;
    game.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.25 + Math.random() * 0.3, color });
  }
}

export function step(game: Game, input: Input, dt: number): GameEvent[] {
  const events: GameEvent[] = [];
  game.time += dt;
  game.safe = Math.max(0, game.safe - dt);
  game.boost = Math.max(0, game.boost - dt);
  game.banner = Math.max(0, game.banner - dt);
  game.reload -= dt;

  // pilot
  const reach = 175 * dt;
  if (input.target !== null) game.x += Math.max(-reach * 1.6, Math.min(reach * 1.6, input.target - game.x));
  else game.x += (Number(input.right) - Number(input.left)) * reach;
  game.x = Math.max(PILOT_W / 2 + 4, Math.min(SIZE - PILOT_W / 2 - 4, game.x));
  if (input.fire && game.reload <= 0) {
    game.reload = game.boost ? 0.15 : 0.32;
    game.shots.push({ x: game.x, y: PILOT_Y - 4 });
    events.push("shoot");
  }

  // bugs: faster with every wave, and as their numbers drop
  const gone = 1 - game.bugs.length / (COLS * ROWS);
  const speed = (13 + game.wave * 5) * (1 + gone * 2.4);
  if (game.bugs.length) {
    game.origin.x += speed * game.dir * dt;
    const columns = game.bugs.map((b) => b.col);
    const left = game.origin.x + Math.min(...columns) * BUG.dx;
    const right = game.origin.x + Math.max(...columns) * BUG.dx + BUG.w;
    if ((game.dir === 1 && right > SIZE - 8) || (game.dir === -1 && left < 8)) {
      game.dir = game.dir === 1 ? -1 : 1;
      game.origin.y += 9;
    }
    const lowest = game.origin.y + Math.max(...game.bugs.map((b) => b.row)) * BUG.dy + BUG.h;
    if (lowest >= PRODUCTION) {
      game.over = "production";
      events.push("over");
      return events;
    }
    game.nextError -= dt;
    if (game.nextError <= 0) {
      game.nextError = Math.max(0.4, 1.35 - game.wave * 0.13) * (0.6 + Math.random() * 0.8);
      const col = columns[Math.floor(Math.random() * columns.length)];
      const front = game.bugs.filter((b) => b.col === col).reduce((a, b) => (b.row > a.row ? b : a));
      const p = bugAt(game, front);
      game.errors.push({ x: p.x + BUG.w / 2, y: p.y + BUG.h });
    }
  }

  // shots
  game.shots = game.shots.filter((shot) => {
    shot.y -= 330 * dt;
    const i = game.bugs.findIndex((bug) => {
      const p = bugAt(game, bug);
      return shot.x > p.x - 1 && shot.x < p.x + BUG.w + 1 && shot.y > p.y && shot.y < p.y + BUG.h;
    });
    if (i < 0) return shot.y > -8;
    const [bug] = game.bugs.splice(i, 1);
    const p = bugAt(game, bug);
    const x = p.x + BUG.w / 2;
    const y = p.y + BUG.h / 2;
    burst(game, x, y, BUG_COLORS[bugKind(bug.row)], 10);
    game.score += (ROWS - bug.row) * 10;
    events.push("hit");
    const luck = Math.random();
    if (luck < 0.05) game.drops.push({ x, y, kind: "coffee" });
    else if (luck < 0.2) game.drops.push({ x, y, kind: "data" });
    return false;
  });

  // errors and drops falling on the pilot
  const touches = (p: Point, margin: number) => Math.abs(p.x - game.x) < PILOT_W / 2 + margin && p.y > PILOT_Y - margin && p.y < PILOT_Y + 24;
  game.errors = game.errors.filter((error) => {
    error.y += (95 + game.wave * 9) * dt;
    if (!touches(error, 0)) return error.y < SIZE;
    if (game.safe > 0) return false;
    game.lives--;
    game.safe = 1.8;
    burst(game, game.x, PILOT_Y + 8, "#ff7a45", 18);
    events.push("hurt");
    return false;
  });
  if (game.lives <= 0) {
    game.over = "lives";
    events.push("over");
    return events;
  }
  game.drops = game.drops.filter((drop) => {
    drop.y += 62 * dt;
    if (!touches(drop, 7)) return drop.y < SIZE;
    if (drop.kind === "coffee") game.boost = BOOST_TIME;
    else game.score += 50;
    burst(game, drop.x, drop.y, drop.kind === "coffee" ? "#ffe3c4" : "#7fc4ff", 8);
    events.push("pickup");
    return false;
  });

  game.bits = game.bits.filter((bit) => {
    bit.x += bit.vx * dt;
    bit.y += bit.vy * dt;
    bit.life -= dt;
    return bit.life > 0;
  });

  if (!game.bugs.length) {
    game.wave++;
    game.score += 100;
    hatch(game);
    events.push("wave");
  }
  return events;
}

export function draw(ctx: CanvasRenderingContext2D, game: Game, font: string) {
  const px = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  };
  px(0, 0, SIZE, SIZE, "#0b0f1c");
  for (let i = 0; i < 46; i++) px((i * 83) % SIZE, (i * 137 + game.time * (4 + (i % 3) * 5)) % SIZE, 1 + (i % 2), 1 + (i % 2), i % 3 ? "#2c3656" : "#54628c");

  // the line to defend
  for (let x = 0; x < SIZE; x += 12) px(x, PRODUCTION + 34, 7, 2, "#ff7a45");
  ctx.font = `600 9px ${font}`;
  ctx.textAlign = "right";
  ctx.fillStyle = "#ff9b70";
  ctx.fillText("PRODUCTION", SIZE - 6, SIZE - 3);

  const frame = Math.floor(game.time * 2.5) % 2;
  for (const bug of game.bugs) {
    const p = bugAt(game, bug);
    const kind = bugKind(bug.row);
    drawSprite(ctx, BUGS[kind][frame], Math.round(p.x), Math.round(p.y), 2, BUG_COLORS[kind]);
  }
  for (const s of game.shots) px(s.x - 1, s.y - 4, 3, 8, game.boost ? "#ffe3c4" : "#ffffff");
  for (const e of game.errors) {
    const w = Math.floor(e.y / 6) % 2 ? 2 : -2;
    px(e.x - 1 + w, e.y - 5, 3, 4, "#ff4b4b");
    px(e.x - 1 - w, e.y - 1, 3, 4, "#ff4b4b");
  }
  for (const d of game.drops) {
    if (d.kind === "coffee") drawSprite(ctx, COFFEE, Math.round(d.x - 9), Math.round(d.y - 7), 2, { "#": "#8b93a8", O: "#ffe3c4" });
    else {
      px(d.x - 6, d.y - 6, 12, 12, "#2f6fb0");
      px(d.x - 6, d.y - 6, 12, 3, "#a8dbff");
      px(d.x - 6, d.y - 1, 12, 2, "#7fc4ff");
    }
  }
  if (game.safe === 0 || Math.floor(game.time * 12) % 2) drawSprite(ctx, PILOT, Math.round(game.x - PILOT_W / 2), PILOT_Y, 2, PILOT_COLORS);
  if (game.boost) px(game.x - 12, PILOT_Y + 25, Math.ceil((game.boost / BOOST_TIME) * 24), 2, "#ffe3c4");
  for (const b of game.bits) px(b.x - 1, b.y - 1, 3, 3, b.color);

  if (game.banner && !game.over) {
    ctx.font = `600 22px ${font}`;
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(`Sprint ${game.wave}`, SIZE / 2, 190);
  }
}

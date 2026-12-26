import * as THREE from "three";
import { BUG_COLORS, BUGS, drawSprite, PILOT, PILOT_COLORS } from "./arcade/sprites";

function canvasTexture(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  const ctx = canvas.getContext("2d");
  if (ctx) draw(ctx);
  return { texture, ctx };
}

const fontVar = (name: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "sans-serif";

/** Draws text once now, and again when the web font has loaded. */
function textTexture(width: number, height: number, draw: (ctx: CanvasRenderingContext2D, font: string) => void) {
  const font = fontVar("--font-figtree");
  const { texture, ctx } = canvasTexture(width, height, (c) => draw(c, font));
  document.fonts
    .load(`600 64px ${font}`)
    .then(() => {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);
      draw(ctx, font);
      texture.needsUpdate = true;
    })
    .catch(() => {});
  return texture;
}

/** Icon top left, name bottom left. */
export function folderLabel(label: string, icon: string[]) {
  return textTexture(768, 496, (ctx, font) => {
    const ink = "#1c0c05";
    ctx.save();
    ctx.translate(48, 48);
    ctx.scale(5.6, 5.6);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.8;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    icon.forEach((d) => ctx.stroke(new Path2D(d)));
    ctx.restore();
    ctx.fillStyle = ink;
    ctx.font = `600 84px ${font}`;
    ctx.fillText(label, 48, 440);
  });
}

export function signLabel(text: string, color: string) {
  return textTexture(512, 96, (ctx, font) => {
    ctx.font = `600 56px ${font}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = color;
    ctx.fillText(text, 256, 50);
  });
}

export type KeySpec = { label: string; x: number; row: number; w: number; kind: "main" | "mod" | "accent" };

/** Legends for the whole keyboard on one transparent sheet, 128px per key unit. */
export function keyLegends(keys: KeySpec[], cols: number, rows: number, colors: Record<KeySpec["kind"], string>) {
  const U = 128;
  return textTexture(cols * U, rows * U, (ctx, font) => {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const k of keys) {
      ctx.fillStyle = colors[k.kind];
      ctx.font = `500 ${k.label.length > 2 ? 27 : 42}px ${font}`;
      ctx.fillText(k.label, (k.x + k.w / 2) * U, (k.row + 0.5) * U);
    }
  });
}

/** Plain top-to-bottom fade. */
export function gradient(top: string, bottom: string) {
  return canvasTexture(4, 512, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, top);
    g.addColorStop(1, bottom);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 4, 512);
  }).texture;
}

/** Soft round falloff, used for shadows, glows and fading edges. */
export function radial(inner: string, outer: string, hold = 0) {
  return canvasTexture(256, 256, (ctx) => {
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, inner);
    g.addColorStop(hold, inner);
    g.addColorStop(1, outer);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  }).texture;
}

export type ViewColors = { top: string; bottom: string; orb: string; far: string; near: string; night: boolean };

/** Hills under a plain sky, for the window of the room. */
export function windowView(c: ViewColors) {
  return canvasTexture(1000, 580, (ctx) => {
    const sky = ctx.createLinearGradient(0, 0, 0, 480);
    sky.addColorStop(0, c.top);
    sky.addColorStop(1, c.bottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1000, 580);
    ctx.fillStyle = c.orb;
    if (c.night) {
      for (let i = 0; i < 26; i++) {
        ctx.globalAlpha = 0.25 + (i % 4) * 0.15;
        ctx.fillRect((i * 389) % 1000, (i * 137) % 300, 4, 4);
      }
      ctx.globalAlpha = 1;
    }
    ctx.beginPath();
    ctx.arc(760, 130, c.night ? 38 : 50, 0, Math.PI * 2);
    ctx.fill();
    if (!c.night) {
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      for (const [x, y, s] of [[170, 120, 1], [560, 210, 0.7]]) {
        for (const [dx, dy, w] of [[0, 0, 190], [35, -26, 110], [70, 24, 160]]) {
          ctx.beginPath();
          ctx.roundRect(x + dx * s, y + dy * s, w * s, 34 * s, 17 * s);
          ctx.fill();
        }
      }
    }
    const hills = (color: string, base: number, height: number, length: number, shift: number) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, 580);
      for (let x = 0; x <= 1000; x += 10) {
        ctx.lineTo(x, base - Math.sin(x / length + shift) * height - Math.sin(x / (length * 0.43) + shift) * height * 0.35);
      }
      ctx.lineTo(1000, 580);
      ctx.fill();
    };
    hills(c.far, 390, 48, 150, 0.6);
    hills(c.near, 480, 34, 210, 2.4);
  }).texture;
}

type Ctx = CanvasRenderingContext2D;

function disc(ctx: Ctx, x: number, y: number, r: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

/** Poster: a ringed planet with two moons. */
export function spacePoster() {
  return canvasTexture(1000, 640, (ctx) => {
    ctx.fillStyle = "#1a2138";
    ctx.fillRect(0, 0, 1000, 640);
    for (let i = 0; i < 60; i++) {
      ctx.globalAlpha = 0.35 + (i % 4) * 0.2;
      disc(ctx, (i * 397) % 1000, (i * 211) % 640, 1.5 + (i % 3) * 1.3, "#f6ead6");
    }
    ctx.globalAlpha = 1;
    const ring = (from: number, to: number) => {
      ctx.save();
      ctx.translate(520, 330);
      ctx.rotate(-0.32);
      ctx.strokeStyle = "#f2cfa4";
      ctx.lineWidth = 20;
      ctx.beginPath();
      ctx.ellipse(0, 0, 330, 78, 0, from, to);
      ctx.stroke();
      ctx.strokeStyle = "#c98d62";
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.ellipse(0, 0, 285, 62, 0, from, to);
      ctx.stroke();
      ctx.restore();
    };
    ring(Math.PI, Math.PI * 2);
    disc(ctx, 520, 330, 178, "#ef7d4b");
    ctx.save();
    ctx.beginPath();
    ctx.arc(520, 330, 178, 0, Math.PI * 2);
    ctx.clip();
    ctx.translate(520, 330);
    ctx.rotate(-0.32);
    ctx.fillStyle = "#f7a878";
    ctx.fillRect(-200, -110, 400, 34);
    ctx.fillStyle = "#d9612f";
    ctx.fillRect(-200, 40, 400, 46);
    ctx.fillRect(-200, 112, 400, 20);
    ctx.restore();
    ring(0, Math.PI);
    disc(ctx, 175, 150, 46, "#e9dcc6");
    disc(ctx, 160, 140, 9, "#cdbda4");
    disc(ctx, 190, 165, 12, "#cdbda4");
    disc(ctx, 850, 500, 26, "#8fa5c4");
  }).texture;
}

/** Poster: sun over mountains, a lake and pines. */
export function naturePoster() {
  return canvasTexture(1000, 640, (ctx) => {
    const area = (color: string, points: number[][]) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      points.forEach(([x, y]) => ctx.lineTo(x, y));
      ctx.fill();
    };
    ctx.fillStyle = "#f6dfc3";
    ctx.fillRect(0, 0, 1000, 640);
    disc(ctx, 640, 190, 88, "#f2875a");
    area("#c3b9b4", [[0, 430], [0, 300], [150, 190], [300, 320], [430, 230], [620, 390], [800, 250], [1000, 380], [1000, 430]]);
    area("#7f9298", [[60, 430], [330, 130], [600, 430]]);
    area("#fbf3e6", [[330, 130], [262, 205], [305, 225], [335, 200], [372, 228], [400, 208]]);
    area("#5f7a7c", [[480, 430], [760, 220], [1000, 400], [1000, 430]]);
    ctx.fillStyle = "#a9c6c4";
    ctx.fillRect(0, 425, 1000, 215);
    ctx.fillStyle = "#f3b08a";
    for (const [y, w] of [[448, 150], [474, 104], [500, 62]]) {
      ctx.beginPath();
      ctx.roundRect(640 - w / 2, y, w, 10, 5);
      ctx.fill();
    }
    area("#4d6b55", [[0, 640], [0, 520], [260, 560], [520, 625], [760, 580], [1000, 500], [1000, 640]]);
    for (const [x, y, k] of [[70, 570, 1.25], [175, 590, 0.95], [265, 605, 0.7], [800, 610, 0.8], [885, 590, 1.1], [965, 570, 1.35]]) {
      for (let i = 0; i < 3; i++) {
        const top = y - (190 - i * 50) * k;
        const half = (34 + i * 13) * k;
        area("#33503f", [[x, top], [x - half, top + 88 * k], [x + half, top + 88 * k]]);
      }
    }
  }).texture;
}

/** The "z" that floats up from the cat. White, to be tinted. */
export function sleepLetter() {
  return canvasTexture(64, 64, (ctx) => {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(8, 8, 48, 10);
    for (let i = 0; i < 4; i++) ctx.fillRect(40 - i * 9, 18 + i * 7, 14, 8);
    ctx.fillRect(8, 46, 48, 10);
  }).texture;
}

/** A shooter frozen mid-game. */
export function arcadeScreen() {
  return canvasTexture(184, 210, (ctx) => {
    const px = (x: number, y: number, w: number, h: number, color: string) => {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, h);
    };
    px(0, 0, 184, 210, "#0b1020");
    for (let i = 0; i < 40; i++) px((i * 47) % 184, (i * 83) % 210, 2, 2, "#5b6a94");
    px(12, 10, 44, 5, "#ff7a45");
    px(136, 10, 36, 5, "#ff7a45");
    BUG_COLORS.forEach((color, row) => {
      for (let n = 0; n < 4; n++) drawSprite(ctx, BUGS[row][n % 2], 14 + n * 41, 28 + row * 32, 3, color);
    });
    px(98, 128, 4, 14, "#ffffff");
    px(60, 146, 4, 10, "#e0452f");
    drawSprite(ctx, PILOT, 82, 166, 3, PILOT_COLORS);
  }).texture;
}

export function arcadeMarquee() {
  return textTexture(480, 140, (ctx, font) => {
    ctx.fillStyle = "#ffb27a";
    ctx.fillRect(0, 0, 480, 140);
    ctx.fillStyle = "#2a1008";
    ctx.font = `700 78px ${font}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("BUG INVADERS", 240, 74, 440);
  });
}

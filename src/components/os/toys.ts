import type { Block } from "./blocks";

/** Little brick-built models for the bookshelf. Each stands on y = 0 and faces +z. */

const GREY = "#a9adb3";
const GREY_DARK = "#6c7178";
const WHITE = "#eeeae2";
const BLACK = "#1a1a1d";
const BLUE = "#3f6fb5";
const ORANGE = "#ff7a45";

function baseplate(width: number, depth: number, color: string): Block[] {
  const list: Block[] = [[[width, 0.05, depth], [0, 0.025, 0], color]];
  const step = 0.14;
  const nx = Math.floor(width / step);
  const nz = Math.floor(depth / step);
  for (let i = 0; i < nx; i++)
    for (let k = 0; k < nz; k++)
      list.push([[0.07, 0.03, 0.07], [(i - (nx - 1) / 2) * step, 0.06, (k - (nz - 1) / 2) * step], color]);
  return list;
}

/** Ball cockpit between two tall panels, on a display stand. */
export function fighter(): Block[] {
  const y = 0.72;
  const list: Block[] = [
    ...baseplate(0.56, 0.42, BLACK),
    [[0.05, 0.6, 0.05], [0, 0.32, -0.02], GREY_DARK],
    [[0.32, 0.22, 0.32], [0, y, 0], GREY],
    [[0.22, 0.32, 0.32], [0, y, 0], GREY],
    [[0.32, 0.32, 0.22], [0, y, 0], GREY],
    [[0.17, 0.17, 0.06], [0, y, 0.15], BLACK],
    [[0.03, 0.2, 0.07], [0, y, 0.16], GREY],
    [[0.2, 0.03, 0.07], [0, y, 0.16], GREY],
    [[0.84, 0.09, 0.1], [0, y, 0], GREY_DARK],
  ];
  for (const s of [-1, 1]) {
    const x = s * 0.44;
    list.push(
      [[0.035, 0.84, 0.44], [x, y, 0], BLACK],
      [[0.03, 0.5, 0.68], [x, y, 0], BLACK],
      [[0.055, 0.04, 0.48], [x, y + 0.42, 0], GREY],
      [[0.055, 0.04, 0.48], [x, y - 0.42, 0], GREY],
      [[0.055, 0.04, 0.7], [x, y, 0], GREY],
      [[0.055, 0.84, 0.04], [x, y, 0], GREY]
    );
    for (const a of [-1, 1])
      for (const b of [-1, 1]) list.push([[0.055, 0.48, 0.04], [x, y + a * 0.21, b * 0.29], GREY, [a * b * -0.5, 0, 0]]);
  }
  return list;
}

/** Blue and white dome-headed droid. */
export function domeDroid(): Block[] {
  const list: Block[] = [
    [[0.36, 0.42, 0.32], [0, 0.4, 0], WHITE],
    [[0.36, 0.08, 0.32], [0, 0.65, 0], GREY],
    [[0.33, 0.1, 0.29], [0, 0.73, 0], BLUE],
    [[0.22, 0.07, 0.2], [0, 0.81, 0], GREY],
    [[0.09, 0.08, 0.05], [0.02, 0.73, 0.15], BLACK],
    [[0.05, 0.05, 0.05], [0.11, 0.73, 0.14], "#e0452f"],
    [[0.2, 0.05, 0.03], [0, 0.54, 0.16], BLUE],
    [[0.2, 0.05, 0.03], [0, 0.46, 0.16], BLUE],
    [[0.09, 0.15, 0.03], [-0.07, 0.31, 0.16], BLUE],
    [[0.07, 0.15, 0.03], [0.07, 0.31, 0.16], GREY],
    [[0.18, 0.1, 0.24], [0, 0.13, 0], GREY_DARK],
  ];
  for (const s of [-1, 1])
    list.push(
      [[0.1, 0.2, 0.2], [s * 0.24, 0.52, 0], WHITE],
      [[0.08, 0.34, 0.11], [s * 0.24, 0.27, 0], WHITE],
      [[0.12, 0.1, 0.28], [s * 0.24, 0.05, 0.02], BLUE]
    );
  return list;
}

/** Orange and white droid that rolls on a ball. */
export function ballDroid(): Block[] {
  return [
    [[0.44, 0.26, 0.26], [0, 0.23, 0], WHITE],
    [[0.26, 0.44, 0.26], [0, 0.23, 0], WHITE],
    [[0.36, 0.36, 0.34], [0, 0.23, 0], WHITE],
    [[0.2, 0.2, 0.05], [0, 0.23, 0.17], ORANGE],
    [[0.1, 0.1, 0.05], [0, 0.23, 0.185], GREY],
    [[0.05, 0.2, 0.2], [0.21, 0.23, 0], ORANGE],
    [[0.05, 0.2, 0.2], [-0.21, 0.23, 0], ORANGE],
    [[0.3, 0.07, 0.28], [0, 0.49, 0], WHITE],
    [[0.3, 0.03, 0.29], [0, 0.535, 0], ORANGE],
    [[0.24, 0.08, 0.22], [0, 0.58, 0], WHITE],
    [[0.08, 0.08, 0.05], [0, 0.54, 0.14], BLACK],
    [[0.015, 0.16, 0.015], [0.05, 0.69, 0], GREY_DARK],
  ];
}

/** A scrambled puzzle cube, 0.5 wide. */
export function puzzleCube(): Block[] {
  const stickers = ["#e0452f", "#f3c53b", "#3f8f5a", BLUE, WHITE, ORANGE];
  const list: Block[] = [[[0.5, 0.5, 0.5], [0, 0.25, 0], BLACK]];
  for (let i = 0; i < 3; i++)
    for (let k = 0; k < 3; k++) {
      const a = (i - 1) * 0.16;
      const b = (k - 1) * 0.16;
      list.push(
        [[0.14, 0.14, 0.02], [a, 0.25 + b, 0.25], stickers[(i * 4 + k * 3) % 6]],
        [[0.02, 0.14, 0.14], [0.25, 0.25 + b, a], stickers[(i * 5 + k * 2 + 1) % 6]],
        [[0.02, 0.14, 0.14], [-0.25, 0.25 + b, a], stickers[(i * 2 + k * 5 + 3) % 6]],
        [[0.14, 0.02, 0.14], [a, 0.5, b], stickers[(i + k * 4 + 2) % 6]]
      );
    }
  return list;
}

/** Beige all-in-one computer with a prompt on its screen. */
export function retroComputer(paper: string): Block[] {
  return [
    [[0.7, 0.72, 0.5], [0, 0.42, 0], paper],
    [[0.6, 0.08, 0.44], [0, 0.04, 0], paper],
    [[0.52, 0.38, 0.03], [0, 0.52, 0.245], BLACK],
    [[0.2, 0.03, 0.03], [0.15, 0.2, 0.25], GREY_DARK],
    // >_
    [[0.1, 0.03, 0.02], [-0.15, 0.6, 0.262], ORANGE, [0, 0, -0.6]],
    [[0.1, 0.03, 0.02], [-0.15, 0.55, 0.262], ORANGE, [0, 0, 0.6]],
    [[0.12, 0.03, 0.02], [0, 0.52, 0.262], ORANGE],
  ];
}

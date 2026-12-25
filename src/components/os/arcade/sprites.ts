/** Pixel art: one character is one pixel, "." is empty, the rest are palette keys. */

export type Sprite = string[];

const BEETLE = ["..#.....#..", "...#...#...", "#..#####..#", ".#########.", "..##.#.##..", ".#########.", "#..#####..#", "...#.#.#..."];
const SPIDER = ["#...###...#", ".#.#####.#.", "..##.#.##..", "###########", "..#######..", ".#.#####.#.", "#..#...#..#", "#.........#"];
const FLY = [".##.....##.", "####...####", "#####.#####", ".#########.", "...#.#.#...", "...#####...", "....###....", "...#...#..."];

const swap = (sprite: Sprite, rows: Record<number, string>) => sprite.map((row, i) => rows[i] ?? row);

/** Two frames each, so the legs and wings move. */
export const BUGS: [Sprite, Sprite][] = [
  [FLY, swap(FLY, { 0: "...........", 1: "###.....###", 2: ".####.####.", 7: "..#.....#.." })],
  [SPIDER, swap(SPIDER, { 0: "....###....", 1: "##.#####.##", 5: "##.#####.##", 6: "...#...#...", 7: "..#.....#.." })],
  [BEETLE, swap(BEETLE, { 0: "...#...#...", 2: "...#####...", 3: "###########", 6: "..#######..", 7: "##.#.#.#.##" })],
];
export const BUG_COLORS = ["#7ddc8f", "#7fc4ff", "#f3c53b"];

/** Mini-me behind the controls. */
export const PILOT: Sprite = [
  "...HHHHHH...",
  "..HHHHHHHH..",
  "..HSSSSSSH..",
  "..KKKKKKKK..",
  "..KWKSSKWK..",
  "..KKKSSKKK..",
  "..SSSSSSSS..",
  "...SSSSSS...",
  ".OOOOOOOOOO.",
  "OOOOOOOOOOOO",
  "OO.OOOOOO.OO",
];
export const PILOT_COLORS: Record<string, string> = { H: "#5a453d", S: "#eeb096", K: "#0c0c0e", W: "#ffffff", O: "#ff7a45" };

export const COFFEE: Sprite = ["..#..#...", "...#..#..", "OOOOOOO..", "OOOOOOOOO", "OOOOOOO.O", "OOOOOOOOO", ".OOOOO..."];

export function drawSprite(
  ctx: CanvasRenderingContext2D,
  sprite: Sprite,
  x: number,
  y: number,
  size: number,
  color: string | Record<string, string>
) {
  sprite.forEach((row, r) => {
    for (let i = 0; i < row.length; i++) {
      if (row[i] === ".") continue;
      ctx.fillStyle = typeof color === "string" ? color : color[row[i]] ?? "#ffffff";
      ctx.fillRect(x + i * size, y + r * size, size, size);
    }
  });
}

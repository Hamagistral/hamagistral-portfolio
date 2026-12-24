import { useSyncExternalStore } from "react";

/** Colours of the 3D scene for each site theme. */
export const PALETTES = {
  dark: {
    // the room inside the screen
    room: {
      wallTop: "#1a1716",
      wallBottom: "#2d2520",
      floor: "#211a17",
      trim: "#4a3f38",
      wood: "#7a573f",
      woodDark: "#4b3528",
      dark: "#1b1a1b",
      chair: "#3a383d",
      chairSide: "#262529",
      chairBase: "#1b1a1b",
      paper: "#cfc7bb",
      pot: "#b4582f",
      leaf: "#5d7a5c",
      leafDark: "#42593f",
      books: ["#8b8378", "#a34f2a", "#4d5663", "#c9b79c", "#3b3735", "#6b7a66"],
      rug: "#3b2e28",
      rugEdge: "#6a4632",
      picture: "#a8a09a",
      screen: "#17130f",
      shade: "#f2d9bd",
      lamp: 0.9,
      glow: 0.42,
      beam: "#8fa6d8",
      beamOpacity: 0.045,
      view: { top: "#0d1322", bottom: "#33334a", orb: "#f1e7d0", far: "#232a40", near: "#161b2b", night: true },
    },
    floorShadow: 0.5,
    // the workstation
    desk: "#2b2827",
    deskEdge: "#1d1b1a",
    mat: "#161516",
    metalness: 0.72,
    metal: "#6d6d73",
    stand: "#77777d",
    bezel: "#050506",
    badge: "#e4dfd6",
    keyCase: "#5a5a60",
    keyGlow: "#8a3510",
    keys: { main: "#38383d", mod: "#222226", accent: "#ff7a45" },
    legends: { main: "#ece8e1", mod: "#a7a29a", accent: "#2a1008" },
    mouse: "#3a3a40",
    mouseButton: "#4a4a50",
    seam: "#060607",
    shadow: 1,
    screenLight: "#ffb48a",
    screenLightPower: 40,
    ambient: 0.55,
  },
  light: {
    room: {
      wallTop: "#f8f3ed",
      wallBottom: "#f3e7dc",
      floor: "#e7d5c4",
      trim: "#ffffff",
      wood: "#dcb48c",
      woodDark: "#b98d66",
      dark: "#3a3634",
      chair: "#4a474c",
      chairSide: "#343236",
      chairBase: "#3a3634",
      paper: "#fffaf3",
      pot: "#d9774a",
      leaf: "#7fa07a",
      leafDark: "#5f8260",
      books: ["#d8cbbb", "#d9774a", "#7d8b99", "#f0e4d2", "#5b5551", "#9db098"],
      rug: "#f7e6d6",
      rugEdge: "#e2b594",
      picture: "#ffffff",
      screen: "#fff3ea",
      shade: "#fff1de",
      lamp: 0.12,
      glow: 0,
      beam: "#fff6e2",
      beamOpacity: 0.28,
      view: { top: "#bfd9e6", bottom: "#fbeee0", orb: "#fff7e3", far: "#b9cdbd", near: "#93b096", night: false },
    },
    floorShadow: 0.16,
    desk: "#efe9e1",
    deskEdge: "#d9d1c6",
    mat: "#d3ccc2",
    metalness: 0.2,
    metal: "#f3f2ef",
    stand: "#ecebe7",
    bezel: "#1a1a1c",
    badge: "#4b4842",
    keyCase: "#e9e7e3",
    keyGlow: "#f0a582",
    keys: { main: "#fbfaf7", mod: "#d9d4cc", accent: "#ff7a45" },
    legends: { main: "#2b2926", mod: "#4b4842", accent: "#2a1008" },
    mouse: "#f6f4f0",
    mouseButton: "#c9c4bc",
    seam: "#a39d94",
    shadow: 0.3,
    screenLight: "#fff3ea",
    screenLightPower: 12,
    ambient: 1.1,
  },
};

export type Palette = typeof PALETTES.dark;

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

/** The palette for the current theme; follows the theme button. */
export function usePalette(): Palette {
  const light = useSyncExternalStore(
    subscribe,
    () => document.documentElement.getAttribute("data-theme") === "light",
    () => false
  );
  return light ? PALETTES.light : PALETTES.dark;
}

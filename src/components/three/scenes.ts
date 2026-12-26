// One entry for every 3D scene. Separate dynamic imports each got their own
// copy of three.js, so visitors downloaded it twice.
export { default as KeyboardScene } from "./KeyboardScene";
export { default as AvatarScene } from "./AvatarScene";
export { default as World } from "../os/World";

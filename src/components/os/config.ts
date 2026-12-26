export type FolderId = "skills" | "experience" | "projects" | "blog";
export type SpotId = FolderId | "bin" | "arcade";

export type FolderDef = {
  id: FolderId;
  /** Short name for the taskbar. */
  name: string;
  /** Name on the folder. */
  label: string;
  title: string;
  x: number;
  /** Lucide icon paths on a 24px grid. */
  icon: string[];
};

export const FOLDER_Z = -2.6;
/** Against the right wall: the arcade cabinet, and the bin tucked in beside it. */
export const ARCADE = { x: 9.35, z: -0.55 };
export const BIN = { x: 9.38, z: 0.6 };

/** Fired by the nav to open a folder directly. */
export const OPEN_FOLDER_EVENT = "open-folder";

export const FOLDERS: FolderDef[] = [
  {
    id: "skills",
    name: "Skills",
    label: "My skills",
    title: "Tools I reach for",
    x: -5.1,
    icon: [
      "m18 16 4-4-4-4",
      "m6 8-4 4 4 4",
      "m14.5 4-5 16",
    ],
  },
  {
    id: "experience",
    name: "Experience",
    label: "My experience",
    title: "Where I've worked",
    x: -1.7,
    icon: [
      "M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16",
      "M4 6h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z",
    ],
  },
  {
    id: "projects",
    name: "Projects",
    label: "My projects",
    title: "My work",
    x: 1.7,
    icon: [
      "M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z",
      "m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z",
      "M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0",
      "M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5",
    ],
  },
  {
    id: "blog",
    name: "Articles",
    label: "My articles",
    title: "Latest articles",
    x: 5.1,
    icon: [
      "M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z",
      "M14 2v4a2 2 0 0 0 2 2h4",
      "M16 13H8",
      "M16 17H8",
      "M10 9H8",
    ],
  },
];

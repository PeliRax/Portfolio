import type { SectionId } from "./content";

export type Vec3 = [number, number, number];

// Units: the desk top sits at y = 1 (about 75 cm). You sit at SEAT facing the
// back wall (z = WALL_Z). The music desk runs along the left wall, and the
// bookshelf and gym corner along the right wall.
export const DESK_TOP = 1;
export const WALL_Z = -1;
export const FRONT_WALL_Z = 2.6;
export const LEFT_WALL_X = -2.25;
export const RIGHT_WALL_X = 2.5;

/** Eye position when seated at the main desk. */
export const SEAT: Vec3 = [-0.1, 1.65, 0.9];

// Keep in sync with md:w-[420px] in info-panel.tsx.
export const PANEL_WIDTH = 420;

export const MAIN_DESK = { x: -0.05, z: -0.52, width: 2.2, depth: 0.95 };
// Along the left wall, so width (x) is its depth and depth (z) its length.
export const SIDE_DESK = { x: LEFT_WALL_X + 0.4, z: 0.25, width: 0.75, depth: 1.8 };

export const spots = {
  // Main desk
  monitor: [-0.15, DESK_TOP, -0.74],
  keyboard: [-0.15, DESK_TOP, -0.3],
  mouse: [0.42, DESK_TOP, -0.27],
  laptopStand: [0.8, DESK_TOP, -0.68],
  headphones: [-0.92, DESK_TOP, -0.74],
  contactDuck: [-0.73, DESK_TOP, -0.49], // Just ahead of the monitor's left edge, beside the headset.
  glass: [0.9, DESK_TOP, -0.2],
  glasses: [0.26, DESK_TOP, -0.52],
  // Music desk, along the left wall (things face +x, toward the chair)
  midi: [-1.85, DESK_TOP, 0.35],
  synthLaptop: [-1.88, DESK_TOP, -0.35], // Leave clearance for the open lid and the music group's hover scale.
  console: [-1.95, DESK_TOP, 0.98],
  controller: [-1.66, DESK_TOP, 0.92],
  // Walls
  window: [LEFT_WALL_X, 2.05, 0.25],
  plant: [LEFT_WALL_X + 0.07, 1.475, 0.78],
  clock: [0.85, 2.35, WALL_Z],
  duckShelf: [-0.15, 1.98, WALL_Z],
  poster: [-1.7, 1.85, WALL_Z],
  // Right wall
  bookshelf: [RIGHT_WALL_X, 0, -0.45],
  gym: [2.0, 0, 0.75],
} satisfies Record<string, Vec3>;

// Where the hidden ducks sit (the point under each duck), grouped by which
// way you're looking. Ducks face +x by default: turn -π/2 faces the back of
// the room toward you, 0 faces the right wall, π faces back from it.
// Each duck owns its color, including when collected. White is reserved for contact.
export const HIDDEN_DUCKS: { at: Vec3; turn: number; color: string }[] = [
  // Ahead: supported surfaces with space around the desk accessories.
  { at: [spots.clock[0], spots.clock[1] + 0.21, spots.clock[2] + 0.055], turn: Math.PI, color: "#ffd33d" }, // yellow, perched on the clock facing the desk
  { at: [0.93, DESK_TOP, -0.64], turn: -2.4, color: "#ed5a4f" }, // coral, beside the laptop stand
  { at: [0.45, DESK_TOP, -0.62], turn: -1.9, color: "#36b9f2" }, // blue, beside the laptop stand
  // Left: both ends of the windowsill and the front of the music desk.
  { at: [-2.16, 1.475, -0.35], turn: 0.3, color: "#ab83f2" }, // lavender
  { at: [-1.58, DESK_TOP, -0.18], turn: 0.4, color: "#8be6bc" }, // mint
  { at: [-2.13, 1.475, 0.5], turn: 0.2, color: "#f59b38" }, // orange, clear of the plant
  // Right: deliberate gaps in the bookcase and an open part of the gym mat.
  { at: [2.28, 1.435, -0.2], turn: 2.9, color: "#f08ec5" }, // pink, bookcase top
  { at: [2.25, 0.9725, -0.78], turn: 2.8, color: "#179c98" }, // teal, upper shelf
  { at: [2.26, 0.0525, -0.13], turn: 3.3, color: "#b9d94e" }, // lime, bottom shelf
  { at: [1.7, 0.012, 1.18], turn: 2.6, color: "#a96a43" }, // cocoa, between belt and weights
];

export type View = { position: Vec3; target: Vec3 };

/** Where the camera leans in to when you click something. */
export const views: Record<SectionId, View> = {
  experience: { position: [-0.15, 1.5, 0.35], target: [-0.15, 1.43, -0.74] },
  skills: { position: [0.2, 1.6, 0.25], target: [0.38, 1.5, -0.72] },
  projects: { position: [0.5, 1.6, 0.35], target: [0.78, 1.36, -0.7] },
  contact: { position: [-0.6, 1.42, 0.24], target: [-0.73, 1.12, -0.49] },
  ducks: { position: [-0.15, 2.15, 1.05], target: [-0.15, 2.15, -0.95] },
  music: { position: [-0.85, 1.85, 0.35], target: [-1.88, 1.1, 0.1] },
  about: { position: [0.8, 1.3, -0.3], target: [2.3, 0.75, -0.45] },
  interests: { position: [0.65, 1.65, 0.05], target: [2.3, 1.05, -0.45] },
  gym: { position: [-0.25, 1.62, 1.5], target: [2.03, 0.59, 1.02] },
};

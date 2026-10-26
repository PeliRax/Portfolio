// Which way you're looking while seated. Kept outside React so dragging
// doesn't re-render anything: the camera rig reads it every frame.
//
// Yaw is in radians: 0 faces the desk, positive turns left (music desk),
// negative turns right (bookshelf and gym). Pitch tilts the view down.

export type Facing = "left" | "center" | "right";

export const FACINGS: Record<Facing, { yaw: number; pitch: number }> = {
  left: { yaw: 1.2, pitch: 0.12 },
  center: { yaw: 0, pitch: 0.08 },
  right: { yaw: -1.35, pitch: 0.4 },
};

export const YAW_MIN = -1.6;
export const YAW_MAX = 1.5;

export const look = { yaw: 0 };

/** Pointer travel (px) beyond which a click counts as a drag to look around. */
export const DRAG_SLOP = 6;

export function setYaw(yaw: number) {
  look.yaw = Math.min(YAW_MAX, Math.max(YAW_MIN, yaw));
}

export function nearestFacing(yaw = look.yaw): Facing {
  let best: Facing = "center";
  for (const facing of Object.keys(FACINGS) as Facing[]) {
    if (Math.abs(FACINGS[facing].yaw - yaw) < Math.abs(FACINGS[best].yaw - yaw)) best = facing;
  }
  return best;
}

/** Blends pitch between the facings, so free dragging tilts smoothly. */
export function pitchFor(yaw: number) {
  const side = yaw >= 0 ? FACINGS.left : FACINGS.right;
  const t = Math.min(1, Math.abs(yaw) / Math.abs(side.yaw));
  return FACINGS.center.pitch + (side.pitch - FACINGS.center.pitch) * t;
}

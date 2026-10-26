export type PortfolioView = "portfolio" | "room";

export const DESKTOP_ROOM_QUERY =
  "(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

export function preferredView(search: string, desktop: boolean, saveData: boolean): PortfolioView {
  const requested = new URLSearchParams(search).get("view");
  if (requested === "room" || requested === "portfolio") return requested;
  return desktop && !saveData ? "room" : "portfolio";
}

/** Phones only: a coarse pointer with no hover, narrower than a tablet. */
export const PHONE_QUERY = "(hover: none) and (pointer: coarse) and (max-width: 767px)";
export const PORTRAIT_QUERY = "(orientation: portrait)";

/**
 * The room is laid out for a wide view. A phone held upright is asked to
 * turn; a desktop window of any shape (half a monitor, say) is left alone.
 */
export function roomNeedsLandscape(phone: boolean, portrait: boolean) {
  return phone && portrait;
}

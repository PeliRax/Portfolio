export type PortfolioView = "portfolio" | "room";

/**
 * Everyone starts in the room unless a link asks for the portfolio, or the
 * browser has Data Saver on (the room is a much bigger download).
 */
export function preferredView(search: string, saveData: boolean): PortfolioView {
  const requested = new URLSearchParams(search).get("view");
  if (requested === "room" || requested === "portfolio") return requested;
  return saveData ? "portfolio" : "room";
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

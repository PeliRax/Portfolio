export type PortfolioView = "portfolio" | "room";

/**
 * Desktop visitors start in the room. Phones start on the portfolio, which has
 * a button into the room, and so does a browser with Data Saver on (the room
 * is a much bigger download). A link that asks for a view always gets it.
 */
export function preferredView(search: string, saveData: boolean, phone = false): PortfolioView {
  const requested = new URLSearchParams(search).get("view");
  if (requested === "room" || requested === "portfolio") return requested;
  return saveData || phone ? "portfolio" : "room";
}

/**
 * A touch screen whose short side is under tablet width, held either way up.
 * Wider than PHONE_QUERY on purpose: a phone opened in landscape still lands
 * on the portfolio.
 */
export const LANDING_PHONE_QUERY =
  "(hover: none) and (pointer: coarse) and (max-width: 767px), (hover: none) and (pointer: coarse) and (max-height: 767px)";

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

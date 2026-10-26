export type PortfolioView = "portfolio" | "room";

export const DESKTOP_ROOM_QUERY =
  "(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

export function preferredView(search: string, desktop: boolean, saveData: boolean): PortfolioView {
  const requested = new URLSearchParams(search).get("view");
  if (requested === "room" || requested === "portfolio") return requested;
  return desktop && !saveData ? "room" : "portfolio";
}

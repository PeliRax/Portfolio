"use client";

import { useSyncExternalStore } from "react";
import { PHONE_QUERY, PORTRAIT_QUERY, roomNeedsLandscape } from "../portfolio/view-preference";

function subscribe(notify: () => void) {
  const queries = [window.matchMedia(PHONE_QUERY), window.matchMedia(PORTRAIT_QUERY)];
  for (const query of queries) query.addEventListener("change", notify);
  return () => { for (const query of queries) query.removeEventListener("change", notify); };
}
const snapshot = () => roomNeedsLandscape(window.matchMedia(PHONE_QUERY).matches, window.matchMedia(PORTRAIT_QUERY).matches);
const serverSnapshot = () => false;

/** True while a phone is held upright in the room. */
export function usePhonePortrait() {
  return useSyncExternalStore(subscribe, snapshot, serverSnapshot);
}

// Web pages can only lock orientation while fullscreen, and only where the
// browser allows it (Android browsers do; iPhones do not). Both calls are
// best-effort: when either is missing or refused, the rotate screen stays up
// until the phone is physically turned.
type LockableOrientation = ScreenOrientation & { lock?: (orientation: "landscape") => Promise<void> };

let enteredFullscreen = false;

export function canRequestLandscape() {
  return typeof document !== "undefined" && !!document.documentElement.requestFullscreen && !!(screen.orientation as LockableOrientation).lock;
}

export async function requestLandscape() {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen({ navigationUI: "hide" });
      enteredFullscreen = true;
    }
    await (screen.orientation as LockableOrientation).lock?.("landscape");
  } catch {
    // Not supported or refused: the prompt remains and the user can turn the phone.
  }
}

/** Undo what requestLandscape did, so leaving the room returns a normal page. */
export function releaseLandscape() {
  try { screen.orientation.unlock(); } catch { /* never locked */ }
  if (enteredFullscreen && document.fullscreenElement) document.exitFullscreen().catch(() => {});
  enteredFullscreen = false;
}

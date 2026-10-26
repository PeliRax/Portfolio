"use client";

import { Component, useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { LightweightPortfolio } from "./lightweight-portfolio";
import { DESKTOP_ROOM_QUERY, preferredView, type PortfolioView } from "./view-preference";

// Nothing from the room (including Three.js) is evaluated or fetched until mounted.
const Room = dynamic(() => import("../desk/desk-experience").then((module) => module.DeskExperience), {
  ssr: false,
  loading: () => <div role="status" className="fixed inset-0 grid place-items-center bg-[#07070b] text-violet-200">Opening the room…</div>,
});

function subscribe(notify: () => void) {
  const query = window.matchMedia(DESKTOP_ROOM_QUERY);
  query.addEventListener("change", notify);
  window.addEventListener("popstate", notify);
  return () => {
    query.removeEventListener("change", notify);
    window.removeEventListener("popstate", notify);
  };
}

function snapshot(): PortfolioView {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return preferredView(window.location.search, window.matchMedia(DESKTOP_ROOM_QUERY).matches, !!connection?.saveData);
}
const serverSnapshot = (): PortfolioView => "portfolio";

class RoomBoundary extends Component<{ children: ReactNode; onFailure: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: Error) {
    console.error("The 3D room failed to load:", error);
    this.props.onFailure();
  }
  render() { return this.state.failed ? null : this.props.children; }
}

export function PortfolioExperience() {
  const automatic = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  const [choice, setChoice] = useState<PortfolioView | null>(null);
  const [notice, setNotice] = useState("");
  // Keep hunt progress while the expensive scene is unmounted.
  const [foundDucks, setFoundDucks] = useState<readonly number[]>([]);
  const findDuck = useCallback((index: number) => setFoundDucks((found) => found.includes(index) ? found : [...found, index]), []);
  const returnFocus = useRef(false);
  const exploreButton = useRef<HTMLButtonElement>(null);
  const view = choice ?? automatic;

  const choose = useCallback((next: PortfolioView) => {
    setChoice(next);
    const url = new URL(window.location.href);
    url.searchParams.set("view", next);
    window.history.replaceState(null, "", url);
    returnFocus.current = next === "portfolio";
  }, []);

  const leaveRoom = useCallback(() => choose("portfolio"), [choose]);
  const onFailure = useCallback(() => {
    setNotice("The 3D room couldn't open on this device. Everything in the portfolio is available here.");
    choose("portfolio");
  }, [choose]);

  useEffect(() => {
    if (view === "portfolio" && returnFocus.current) {
      exploreButton.current?.focus({ preventScroll: true });
      returnFocus.current = false;
    }
  }, [view]);

  if (view === "room") {
    return (
      <RoomBoundary onFailure={onFailure}>
        <Room onExit={leaveRoom} onUnsupported={onFailure} found={foundDucks} onFindDuck={findDuck} />
        {/* Always available, even if the scene chunk is slow to download. */}
        <button onClick={leaveRoom} className="fixed bottom-4 left-4 z-50 min-h-11 rounded-full border border-white/20 bg-[#111019] px-4 text-sm text-white focus-visible:outline-2 focus-visible:outline-violet-300">
          Back to portfolio
        </button>
      </RoomBoundary>
    );
  }

  return <LightweightPortfolio notice={notice} exploreRef={exploreButton} onExplore={() => { setNotice(""); choose("room"); }} />;
}

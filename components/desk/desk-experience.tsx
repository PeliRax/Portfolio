"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type PointerEvent } from "react";
import dynamic from "next/dynamic";
import { Canvas } from "@react-three/fiber";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Gamepad2, Volume2, VolumeX } from "lucide-react";
import { getSectionGroup, profile, sectionGroups, sections, type SectionId } from "./content";
import { DeskScene } from "./scene";
import { InfoPanel } from "./info-panel";
import { HUNT_COUNT } from "./duck-hunt";
import { isSoundOn, setSoundOn, squeak, subscribeToSound } from "./audio";
import { DRAG_SLOP, FACINGS, look, nearestFacing, setYaw, type Facing } from "./look";
import { SceneActivity, usePageVisible } from "./scene-activity";
import { PerfHud, PerfProbe, perfRequested } from "./perf-hud";
import { releaseLandscape, usePhonePortrait } from "./orientation";
import { RotatePrompt } from "./rotate-prompt";

const DuckRunner = dynamic(() => import("./duck-runner"), {
  ssr: false,
  loading: () => <div role="status" className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 text-sm text-white/75">Loading Duck Runner…</div>,
});

// Turning explores the room; portfolio categories are independent of direction.
const TURN: Record<Facing, { left?: Facing; right?: Facing }> = {
  left: { right: "center" },
  center: { left: "left", right: "right" },
  right: { left: "center" },
};

const pill =
  "pointer-events-auto flex items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-3 py-1.5 text-sm text-white/75 backdrop-blur transition-colors hover:text-white";

export function DeskExperience({ onExit, onUnsupported, found, onFindDuck }: {
  onExit: () => void;
  onUnsupported: () => void;
  found: readonly number[];
  onFindDuck: (index: number) => void;
}) {
  const [active, setActive] = useState<SectionId | null>(null);
  const [runnerOpen, setRunnerOpen] = useState(false);
  const runnerLauncher = useRef<HTMLButtonElement>(null);
  const returnFromRunner = useCallback(() => runnerLauncher.current?.focus({ preventScroll: true }), []);
  const [ready, setReady] = useState(false);
  // Keep model detail; reduce pixel work progressively on slower GPUs.
  const [maxDpr, setMaxDpr] = useState(1.25);
  const reduceResolution = useCallback(() => {
    if (perfRequested()) console.info("[perf] sustained slow animation: lowering the canvas resolution a step");
    setMaxDpr((dpr) => Math.max(0.75, dpr - 0.25));
  }, []);
  const pageVisible = usePageVisible();
  // A phone held upright gets a rotate screen; the scene pauses beneath it.
  const sideways = usePhonePortrait();
  useEffect(() => releaseLandscape, []);
  const [explored, setExplored] = useState(false);
  const soundOn = useSyncExternalStore(subscribeToSound, isSoundOn, () => false);
  const [facing, setFacing] = useState<Facing>(() => nearestFacing());
  const drag = useRef<{ x: number; yaw: number } | null>(null);
  // Development only: ?perf shows frame timings for this browser and GPU.
  const [perf] = useState(perfRequested);

  const turnTo = useCallback((next: Facing) => {
    setYaw(FACINGS[next].yaw);
    setFacing(next);
    setExplored(true);
  }, []);

  // Drag anywhere on the room to look around (only while seated).
  const onPointerDown = (e: PointerEvent) => {
    if (!active && !runnerOpen) drag.current = { x: e.clientX, yaw: look.yaw };
  };
  const onPointerMove = (e: PointerEvent) => {
    const start = drag.current;
    if (!start) return;
    const dx = e.clientX - start.x;
    if (Math.abs(dx) < DRAG_SLOP) return;
    setYaw(start.yaw + (dx / window.innerWidth) * 2.6);
    setFacing(nearestFacing());
    setExplored(true);
  };
  const endDrag = () => {
    drag.current = null;
  };

  const select = useCallback((id: SectionId) => {
    setActive(id);
    setExplored(true);
    if (id === "contact") squeak(1.15);
  }, []);
  const back = useCallback(() => setActive(null), []);
  const openRunner = useCallback(() => {
    drag.current = null;
    setActive(null);
    setExplored(true);
    setRunnerOpen(true);
  }, []);
  const closeRunner = useCallback(() => setRunnerOpen(false), []);
  const findDuck = useCallback((index: number) => {
    setExplored(true);
    onFindDuck(index);
  }, [onFindDuck]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (runnerOpen) { setRunnerOpen(false); return; }
        setActive(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [runnerOpen]);

  useEffect(() => {
    if (active || runnerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      const side = e.key === "ArrowLeft" ? "left" : e.key === "ArrowRight" ? "right" : null;
      const next = side && TURN[facing][side];
      if (next) turnTo(next);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, runnerOpen, facing, turnTo]);

  const ducks = { found: found.length, total: HUNT_COUNT };
  const turns = TURN[facing];
  const activeGroup = active ? getSectionGroup(active) : undefined;

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#07070b] text-white">
      <div
        className="absolute inset-0 touch-none"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        onPointerCancel={endDrag}
      >
        <Canvas
          // Canvas fallback children mount even when WebGL works. Keep this
          // message passive; the error boundary handles real renderer failures.
          fallback={<p>The 3D room needs canvas support. Use “Back to portfolio” to continue.</p>}
          frameloop="demand"
          shadows="percentage"
          dpr={[0.75, maxDpr]}
          // Starts behind the chair; the camera rig rolls it up to the desk.
          camera={{ fov: 55, near: 0.05, far: 60, position: [-0.1, 2.0, 2.4] }}
          onPointerMissed={back}
          onCreated={(state) => { if (process.env.NODE_ENV === "development") (window as unknown as { __desk?: unknown }).__desk = state; setReady(true); }}
        >
          <SceneActivity running={pageVisible && !runnerOpen && !sideways} onContextLost={onUnsupported} onSlow={reduceResolution}>
            <DeskScene active={active} found={found} greeting={ready && !explored && !active} onSelect={select} onBack={back} onFindDuck={findDuck} onPlayRunner={openRunner} />
          </SceneActivity>
          {perf && <PerfProbe />}
        </Canvas>
      </div>
      {perf && <PerfHud />}
      {sideways && <RotatePrompt />}

      {ready && !active && facing === "left" && (
        <button ref={runnerLauncher} onClick={openRunner} className={`${pill} fixed bottom-7 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap`}>
          <Gamepad2 className="h-4 w-4 text-[#f5d68a]" /> Play Duck Runner
        </button>
      )}

      {/* Look-around arrows, only while seated */}
      {ready && !active && !runnerOpen && (
        <>
          {turns.left && (
            <button
              onClick={() => turnTo(turns.left!)}
              className={`${pill} fixed left-3 top-1/2 z-20 -translate-y-1/2 md:left-6`}
              aria-label="Look left"
            >
              <ChevronLeft className="h-4 w-4" />
              Look left
            </button>
          )}
          {turns.right && (
            <button
              onClick={() => turnTo(turns.right!)}
              className={`${pill} fixed right-3 top-1/2 z-20 -translate-y-1/2 md:right-6`}
              aria-label="Look right"
            >
              Look right
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </>
      )}

      {/* Server-rendered, so it shows while the 3D code is still downloading. */}
      <AnimatePresence>
        {!ready && (
          <motion.div
            exit={{ opacity: 0, transition: { duration: 0.6 } }}
            className="fixed inset-0 z-10 flex items-center justify-center bg-[#07070b]"
          >
            <p className="animate-pulse font-mono text-sm text-white/50">Logging on…</p>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-col gap-3 p-4 md:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-lg font-semibold tracking-tight">{profile.name}</p>
            <p className="text-sm text-white/55">{profile.title}</p>
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            {found.length > 0 && (
              <button onClick={() => select("ducks")} className={pill}>
                Ducks {found.length} / {HUNT_COUNT}
              </button>
            )}
            <button
              onClick={() => (soundOn ? setSoundOn(false) : select("music"))}
              className={pill}
              aria-label={soundOn ? "Turn sound off" : "Sound is off: play the MIDI keyboard to turn it on"}
              title={soundOn ? "Turn sound off" : "Play the MIDI keyboard to turn sound on"}
            >
              {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
            <button onClick={onExit} className={pill}>
              Read portfolio
            </button>
          </div>
        </div>
        <nav aria-label="Portfolio sections" className="pointer-events-auto flex w-fit gap-1 rounded-full border border-white/15 bg-black/50 p-1 backdrop-blur">
          {sectionGroups.map((group) => (
            <button
              key={group.id}
              onClick={() => select(group.sections[0])}
              aria-current={activeGroup?.id === group.id ? "true" : undefined}
              className={`rounded-full px-4 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300 ${activeGroup?.id === group.id ? "bg-violet-300/20 text-violet-100" : "text-white/65 hover:bg-white/10 hover:text-white"}`}
            >
              {group.title}
            </button>
          ))}
        </nav>
      </header>

      <AnimatePresence>
        {ready && !explored && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { delay: 1.2 } }}
            exit={{ opacity: 0 }}
            className="pointer-events-none fixed inset-x-0 bottom-8 z-20 text-center text-sm text-white/60"
          >
            Drag or use ← → to look around. Click things to explore.
          </motion.p>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {active && (
          <InfoPanel key={activeGroup?.id ?? active} section={sections[active]} ducks={ducks} soundOn={soundOn} onClose={back} onSelect={select} />
        )}
      </AnimatePresence>

      {runnerOpen && <DuckRunner onClose={closeRunner} returnFocus={returnFromRunner} />}
    </div>
  );
}

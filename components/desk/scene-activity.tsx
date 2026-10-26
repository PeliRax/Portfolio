"use client";

import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useSyncExternalStore, type ReactNode } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { AnimationPerformance, RenderDemand, RenderPacer } from "./render-demand";

const subscribe = (notify: () => void) => {
  document.addEventListener("visibilitychange", notify);
  return () => document.removeEventListener("visibilitychange", notify);
};
const isVisible = () => !document.hidden;
const serverVisible = () => true;

export function usePageVisible() {
  return useSyncExternalStore(subscribe, isVisible, serverVisible);
}

const SceneRendering = createContext<{
  running: boolean;
  requestFrame: () => void;
  continueAnimation: () => void;
} | null>(null);

export function useSceneRendering() {
  const context = useContext(SceneRendering);
  if (!context) throw new Error("Scene rendering must be inside SceneActivity.");
  return context;
}

const always = () => true;

/** Ambient animations wake the renderer at their own rate, and stop when hidden. */
export function useSceneTick(intervalMs: number, shouldWake: () => boolean = always) {
  const { running, requestFrame } = useSceneRendering();
  const predicate = useRef(shouldWake);
  useEffect(() => { predicate.current = shouldWake; }, [shouldWake]);
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => { if (predicate.current()) requestFrame(); }, intervalMs);
    return () => window.clearInterval(timer);
  }, [running, requestFrame, intervalMs]);
}

/** No permanent animation loop: motion requests follow-up frames until settled. */
export function SceneActivity({ running, onContextLost, onSlow, children }: {
  running: boolean;
  onContextLost: () => void;
  onSlow: () => void;
  children: ReactNode;
}) {
  const invalidate = useThree((state) => state.invalidate);
  const canvas = useThree((state) => state.gl.domElement);
  const demand = useMemo(() => new RenderDemand(invalidate), [invalidate]);
  const performance = useMemo(() => new AnimationPerformance(), []);
  const context = useMemo(() => ({ running, requestFrame: demand.requestFrame, continueAnimation: demand.continueAnimation }), [running, demand]);

  useLayoutEffect(() => {
    demand.setRunning(running);
    return () => demand.setRunning(false);
  }, [running, demand]);

  useEffect(() => {
    canvas.addEventListener("webglcontextlost", onContextLost);
    // Pointer parallax and dragging mutate refs rather than React props.
    canvas.addEventListener("pointermove", demand.requestFrame, { passive: true });
    canvas.addEventListener("pointerdown", demand.requestFrame, { passive: true });
    canvas.addEventListener("pointerleave", demand.requestFrame, { passive: true });
    return () => {
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("pointermove", demand.requestFrame);
      canvas.removeEventListener("pointerdown", demand.requestFrame);
      canvas.removeEventListener("pointerleave", demand.requestFrame);
    };
  }, [canvas, onContextLost, demand]);

  // Runs before animation callbacks; their requests apply to the next frame.
  useFrame(() => {
    if (performance.observe(globalThis.performance.now(), demand.beginFrame())) onSlow();
  }, -100);

  // Taking over the draw (a positive priority) lets a frame run its animation
  // callbacks without drawing: on a high-refresh display every other frame is
  // deferred, and deferring asks for the next frame so no requested change is lost.
  const pacer = useMemo(() => new RenderPacer(), []);
  useFrame((state) => {
    if (pacer.shouldDraw(globalThis.performance.now())) state.gl.render(state.scene, state.camera);
    else invalidate();
  }, 1);
  return <SceneRendering.Provider value={context}>{children}</SceneRendering.Provider>;
}

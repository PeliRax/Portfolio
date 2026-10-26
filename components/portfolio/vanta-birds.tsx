"use client";

import { useEffect, useRef } from "react";

// The origami-bird flock behind the hero, from Vanta.js (vantajs.com).
// Vanta targets three.js r134, so it gets its own copy ("three-vanta"),
// separate from the r186 build the 3D room uses. Both are fetched only once
// the browser is idle, so the portfolio's first paint stays light.

type VantaEffect = {
  destroy: () => void;
  renderer?: { dispose: () => void; forceContextLoss: () => void } | null;
};

const OPTIONS = {
  backgroundColor: 0x09080d,
  backgroundAlpha: 0,
  color1: 0x7c3aed,
  color2: 0xc4b5fd,
  colorMode: "lerpGradient",
  birdSize: 1.2,
  wingSpan: 25,
  speedLimit: 1.5,
  separation: 40,
  alignment: 30,
  cohesion: 25,
  quantity: 3,
  mouseControls: true,
  touchControls: true,
  gyroControls: false,
  minHeight: 200,
  minWidth: 200,
};

export function VantaBirds({ className }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (reduceMotion || saveData) return;

    let effect: VantaEffect | undefined;
    let cancelled = false;

    const load = async () => {
      const [THREE, { default: BIRDS }] = await Promise.all([
        import("three-vanta"),
        import("vanta/dist/vanta.birds.min"),
      ]);
      if (cancelled) return;
      // Vanta's phone fallback still asks for THREE.VertexColors, which
      // three.js dropped in r126; `true` is what that flag became. That path
      // also reads BufferAttribute.length, which r134 supports but warns about
      // once per bird, so mute just that message while the flock is built.
      const warn = console.warn;
      console.warn = (...args: unknown[]) => {
        if (typeof args[0] === "string" && args[0].startsWith("THREE.BufferAttribute: .length")) return;
        warn(...args);
      };
      try {
        effect = BIRDS({ el, THREE: { ...THREE, VertexColors: true }, ...OPTIONS });
      } finally {
        console.warn = warn;
      }
      el.dataset.ready = "true";
    };

    const run = () => {
      load().catch((error) => console.warn("The origami birds couldn't load:", error));
    };
    const idle = "requestIdleCallback" in window;
    const handle = idle ? window.requestIdleCallback(run, { timeout: 2000 }) : window.setTimeout(run, 300);

    return () => {
      cancelled = true;
      if (idle) window.cancelIdleCallback(handle);
      else window.clearTimeout(handle);
      if (effect) {
        // destroy() removes the canvas but keeps the WebGL context alive, so
        // release it too; otherwise switching views repeatedly leaks contexts.
        const renderer = effect.renderer;
        effect.destroy();
        renderer?.dispose();
        renderer?.forceContextLoss();
      }
    };
  }, []);

  return <div ref={host} className={className} aria-hidden="true" />;
}

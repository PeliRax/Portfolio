"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";

// Development only: open the room with ?perf to see where frame time goes on
// the machine in front of you. Numbers are collected inside the Canvas and
// written straight into the DOM twice a second, so the HUD itself never
// re-renders the scene. Every frame over LONG_FRAME_MS, and every gap between
// display frames over it, is also logged to the console with a "[perf]" prefix
// and what it contained, so a stutter can be matched to its cause.

const LONG_FRAME_MS = 25;
const LOG_LINES = 6;

type Sample = {
  rafFrames: number;
  renderedFrames: number;
  frameStart: number;
  frameMs: number[];
  renderMs: number[];
  longFrames: number;
  calls: number;
  triangles: number;
  programs: number;
  geometries: number;
  textures: number;
  renderer: string;
  buffer: string;
  canvasDpr: number;
  gpuWaitMs: number;
  gpuWaitAt: number;
  log: string[];
};

const sample: Sample = {
  rafFrames: 0, renderedFrames: 0, frameStart: 0, frameMs: [], renderMs: [], longFrames: 0,
  calls: 0, triangles: 0, programs: 0, geometries: 0, textures: 0, renderer: "", buffer: "",
  canvasDpr: 0, gpuWaitMs: 0, gpuWaitAt: 0, log: [],
};

const seconds = (ms: number) => `+${(ms / 1000).toFixed(1)}s`;

function note(line: string) {
  sample.log.push(line);
  if (sample.log.length > LOG_LINES) sample.log.shift();
  console.info(`[perf] ${line}`);
}

/** True when the page was opened with ?perf. Only ever true in development. */
export function perfRequested() {
  return process.env.NODE_ENV === "development" && typeof window !== "undefined" && new URLSearchParams(window.location.search).has("perf");
}

/** Lives inside the Canvas: times each rendered frame and reads renderer counters. */
export function PerfProbe() {
  const gl = useThree((state) => state.gl);
  const canvasDpr = useThree((state) => state.viewport.dpr);
  sample.canvasDpr = canvasDpr;

  useEffect(() => {
    const context = gl.getContext();
    const debug = context.getExtension("WEBGL_debug_renderer_info");
    sample.renderer = debug ? String(context.getParameter(debug.UNMASKED_RENDERER_WEBGL)) : "unknown GPU";
    // Brave and privacy modes mask the GPU name, so time the GPU directly
    // instead: once a second, wait for the frame's GPU work to finish. A wait
    // far above the CPU cost means the GPU (or a software fallback) is the limit.
    const measureGpu = (now: number) => {
      if (now - sample.gpuWaitAt < 1000) return;
      context.finish();
      sample.gpuWaitMs = performance.now() - now;
      sample.gpuWaitAt = now;
    };
    // Wrap render so the measurement includes everything up to the last GL call of the frame.
    const render = gl.render.bind(gl);
    gl.render = ((scene, camera) => {
      const programsBefore = gl.info.programs?.length ?? 0;
      const texturesBefore = gl.info.memory.textures;
      const shadowBake = gl.shadowMap.needsUpdate;
      const start = performance.now();
      render(scene, camera);
      const end = performance.now();
      const renderTime = end - start;
      sample.renderMs.push(renderTime);
      sample.renderedFrames++;
      sample.calls = gl.info.render.calls;
      sample.triangles = gl.info.render.triangles;
      sample.programs = gl.info.programs?.length ?? 0;
      sample.geometries = gl.info.memory.geometries;
      sample.textures = gl.info.memory.textures;
      sample.buffer = `${gl.domElement.width}×${gl.domElement.height}`;
      if (sample.frameStart) {
        const total = end - sample.frameStart;
        sample.frameMs.push(total);
        if (total > LONG_FRAME_MS) {
          sample.longFrames++;
          const causes = [
            `callbacks ${(start - sample.frameStart).toFixed(1)} draw ${renderTime.toFixed(1)}`,
            sample.programs > programsBefore ? `compiled ${sample.programs - programsBefore} shader(s)` : "",
            sample.textures > texturesBefore ? `uploaded ${sample.textures - texturesBefore} texture(s)` : "",
            shadowBake ? "shadow bake" : "",
            `${sample.calls} calls`,
          ].filter(Boolean);
          note(`${seconds(end)} long frame ${total.toFixed(0)} ms: ${causes.join(" · ")}`);
        }
      }
      measureGpu(end);
    }) as typeof gl.render;
    return () => { gl.render = render; };
  }, [gl]);

  // Runs first in the frame (before the scene's own callbacks and the render).
  useFrame(() => { sample.frameStart = performance.now(); }, -1000);
  return null;
}

const percentile = (values: number[], p: number) => {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))];
};

/** Lives in the DOM beside the Canvas. */
export function PerfHud() {
  const box = useRef<HTMLPreElement>(null);

  useEffect(() => {
    // The display frame loop. A gap here is the main thread busy with
    // something other than the scene: React commits, layout, garbage collection.
    let lastRaf = 0;
    let frame = requestAnimationFrame(function tick(now) {
      sample.rafFrames++;
      if (lastRaf && now - lastRaf > LONG_FRAME_MS && !document.hidden) {
        note(`${seconds(now)} main thread busy ${(now - lastRaf).toFixed(0)} ms between display frames`);
      }
      lastRaf = now;
      frame = requestAnimationFrame(tick);
    });
    let last = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const elapsed = (now - last) / 1000;
      last = now;
      const displayHz = Math.round(sample.rafFrames / elapsed);
      const renderedHz = Math.round(sample.renderedFrames / elapsed);
      const lines = [
        `display      ${displayHz} Hz   rendered ${renderedHz} fps`,
        `frame cpu    ${percentile(sample.frameMs, 0.5).toFixed(1)} ms  p95 ${percentile(sample.frameMs, 0.95).toFixed(1)}  max ${percentile(sample.frameMs, 1).toFixed(1)}`,
        `render only  ${percentile(sample.renderMs, 0.5).toFixed(1)} ms  p95 ${percentile(sample.renderMs, 0.95).toFixed(1)}`,
        `gpu wait     ${sample.gpuWaitMs.toFixed(1)} ms`,
        `long >${LONG_FRAME_MS}ms   ${sample.longFrames}`,
        `draw calls   ${sample.calls}   tris ${sample.triangles.toLocaleString()}`,
        `programs ${sample.programs}  geometries ${sample.geometries}  textures ${sample.textures}`,
        `buffer       ${sample.buffer}  canvas dpr ${sample.canvasDpr.toFixed(2)}  device dpr ${window.devicePixelRatio.toFixed(2)}`,
        sample.renderer,
        "",
        ...(sample.log.length ? sample.log : ["(no long frames yet; the console gets the full list)"]),
      ];
      if (box.current) box.current.textContent = lines.join("\n");
      sample.rafFrames = sample.renderedFrames = 0;
      sample.frameMs.length = sample.renderMs.length = 0;
    }, 500);
    return () => { cancelAnimationFrame(frame); window.clearInterval(timer); };
  }, []);

  return (
    <pre
      ref={box}
      aria-hidden="true"
      className="pointer-events-none fixed bottom-16 right-3 z-50 max-w-[min(92vw,38rem)] whitespace-pre-wrap rounded-lg border border-white/15 bg-black/70 px-3 py-2 font-mono text-[11px] leading-relaxed text-[#d9f99d]"
    >
      perf…
    </pre>
  );
}

"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ArrowUp, Gamepad2, Pause, Play, RotateCcw, X } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { createRun, jump, runScore, RUNNER_HEIGHT, RUNNER_WIDTH, stepRun, type RunStatus } from "./duck-runner-engine";
import { drawRunner } from "./duck-runner-art";

const BEST_KEY = "peli-rax:duck-runner:best";
const button = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-200 disabled:opacity-35";

export default function DuckRunner({ onClose, returnFocus }: { onClose: () => void; returnFocus: () => void }) {
  // The dialog portal mounts after this component's first effects. Track the
  // actual node so rendering starts when the playfield is attached.
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);
  const primaryAction = useRef<HTMLButtonElement>(null);
  const game = useRef(createRun());
  const best = useRef(0);
  const [view, setView] = useState({ status: "ready" as RunStatus, score: 0, stars: 0, best: 0 });
  const [unavailable, setUnavailable] = useState(false);

  const publish = useCallback(() => {
    const run = game.current;
    const score = runScore(run);
    if (run.status === "over" && score > best.current) {
      best.current = score;
      try { window.localStorage.setItem(BEST_KEY, String(score)); } catch { /* Playing also works without storage. */ }
    }
    setView({ status: run.status, score, stars: run.starsCollected, best: best.current });
  }, []);

  useEffect(() => {
    try {
      const saved = Number(window.localStorage.getItem(BEST_KEY));
      if (Number.isSafeInteger(saved) && saved > 0) best.current = saved;
    } catch { /* Private browsing can disable storage. */ }
    publish();
  }, [publish]);

  const start = useCallback(() => {
    game.current = createRun();
    game.current.status = "running";
    publish();
    canvas?.focus({ preventScroll: true });
  }, [canvas, publish]);

  const pause = useCallback(() => {
    const run = game.current;
    if (run.status !== "running" && run.status !== "paused") return;
    run.status = run.status === "running" ? "paused" : "running";
    publish();
    canvas?.focus({ preventScroll: true });
  }, [canvas, publish]);

  const hop = useCallback(() => {
    const run = game.current;
    if (run.status === "ready" || run.status === "over") start();
    else if (run.status === "running") jump(run);
    canvas?.focus({ preventScroll: true });
  }, [canvas, start]);

  // Stop on tab switches rather than returning to a surprise collision.
  useEffect(() => {
    const suspend = () => {
      if (game.current.status === "running") {
        game.current.status = "paused";
        publish();
      }
    };
    const onVisibility = () => { if (document.hidden) suspend(); };
    window.addEventListener("blur", suspend);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("blur", suspend);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [publish]);

  // The 2D game owns one animation loop; idle/paused screens render only once.
  useEffect(() => {
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) { setUnavailable(true); return; }
    setUnavailable(false);
    context.imageSmoothingEnabled = false;
    let frame = 0;
    let previous: number | null = null;
    let lastHud = 0;
    const tick = (now: number) => {
      const run = game.current;
      const delta = previous === null ? 0 : Math.min((now - previous) / 1000, 0.1);
      previous = now;
      stepRun(run, delta);
      drawRunner(context, run);
      if (now - lastHud >= 100 || run.status !== "running") {
        publish();
        lastHud = now;
      }
      if (run.status === "running") frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [canvas, view.status, publish]);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    // Keep Space/Enter activation working on the dialog's actual buttons.
    if (event.key === " " && (event.target as HTMLElement).closest("button")) return;
    if ([" ", "ArrowUp", "w", "W"].includes(event.key)) {
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) hop();
    } else if (event.key.toLowerCase() === "p") {
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) pause();
    }
  };

  const overlay = view.status !== "running";
  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent
        showCloseButton={false}
        onKeyDown={onKeyDown}
        onOpenAutoFocus={(event) => { event.preventDefault(); primaryAction.current?.focus(); }}
        onPointerDownOutside={(event) => event.preventDefault()}
        onCloseAutoFocus={(event) => { event.preventDefault(); returnFocus(); }}
        className="max-h-[calc(100dvh-2rem)] gap-0 overflow-y-auto rounded-3xl border-[#514667] bg-[#191522] p-0 text-[#f4effa] shadow-2xl sm:max-w-[860px] motion-reduce:animate-none"
      >
        <header className="flex items-start justify-between gap-3 px-5 pt-5 pb-4 sm:px-7 sm:pt-6">
          <div>
            <p className="mb-2 flex items-center gap-2 font-mono text-[10px] tracking-[0.22em] text-[#b5a0cf]">
              <Gamepad2 className="h-4 w-4" /> POCKET ARCADE / 01
            </p>
            <DialogTitle className="text-2xl font-bold tracking-tight sm:text-3xl">Duck Runner</DialogTitle>
            <DialogDescription className="mt-2 max-w-sm text-xs leading-relaxed text-[#b7acbf] sm:text-sm">
              Hop over planters. Catch stars. See how far your little duck can go.
            </DialogDescription>
          </div>
          <button onClick={onClose} aria-label="Close Duck Runner" className={`${button} h-11 w-11 shrink-0 border border-white/10 bg-white/5 p-0 hover:bg-white/10`}>
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="mx-3 rounded-2xl border border-[#4a3e60] bg-[#0d0c16] p-2 sm:mx-5 sm:p-3">
          <div className="mb-2 flex items-center justify-between gap-3 px-2 py-1 font-mono text-xs tabular-nums">
            <span className="text-[#b9abc9]">SCORE <span className="ml-1 text-[#f5deb1]">{String(view.score).padStart(4, "0")}</span></span>
            <span className="text-[#b9abc9]">BEST <span className="ml-1 text-[#f5deb1]">{String(view.best).padStart(4, "0")}</span></span>
            <span className="text-[#f5cb6f]" aria-label={`${view.stars} stars collected`}>✦ {view.stars}</span>
          </div>
          <div className="relative isolate overflow-hidden rounded-lg border border-white/10">
            <canvas
              ref={setCanvas}
              width={RUNNER_WIDTH}
              height={RUNNER_HEIGHT}
              tabIndex={0}
              onPointerDown={(event) => { if (event.button === 0) { event.preventDefault(); hop(); } }}
              aria-label="Duck Runner playfield. Press Space, Up, or W to jump; P to pause."
              className="block h-auto w-full touch-none bg-[#16132e] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-200"
              style={{ imageRendering: "pixelated" }}
            />
            {(overlay || unavailable) && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#100c20]/45 text-center">
                <div className="px-4 py-2">
                  <p role="status" className="text-lg font-bold tracking-tight text-[#fff4d5] sm:text-2xl">
                    {unavailable ? "The game screen couldn’t start" : view.status === "over" ? "A good run, little duck." : view.status === "paused" ? "Taking a breather" : "Ready for a little adventure?"}
                  </p>
                  <p className="mt-1 text-xs text-[#ddd0ee] sm:text-sm">
                    {unavailable ? "Close the game and open it again to retry." : view.status === "over" ? `${view.score} points · ${view.stars} stars collected` : view.status === "paused" ? "Your run is right where you left it." : "One jump at a time. Stars are worth 25 points."}
                  </p>
                  {!unavailable && (
                    <button
                      ref={primaryAction}
                      onClick={view.status === "paused" ? pause : start}
                      className={`${button} pointer-events-auto mt-3 bg-[#f5d68a] text-[#282033] hover:bg-[#ffe6a8] sm:mt-5`}
                    >
                      {view.status === "over" ? <RotateCcw className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                      {view.status === "over" ? "Run again" : view.status === "paused" ? "Keep running" : "Let’s run"}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-7 sm:py-5">
          <p className="text-xs leading-relaxed text-[#afa1bd]">
            <span className="hidden sm:inline">Space / ↑ / W to jump · P to pause<br /></span>
            Tap the game or use the jump button.
          </p>
          <div className="flex gap-2">
            <button
              onClick={pause}
              disabled={unavailable || (view.status !== "running" && view.status !== "paused")}
              aria-label={view.status === "paused" ? "Resume game" : "Pause game"}
              className={`${button} border border-white/15 bg-white/5 hover:bg-white/10`}
            >
              {view.status === "paused" ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
              <span className="sr-only sm:not-sr-only">{view.status === "paused" ? "Resume" : "Pause"}</span>
            </button>
            <button onClick={hop} disabled={unavailable || view.status !== "running"} className={`${button} bg-[#b9a0dc] text-[#22182e] hover:bg-[#ceb7ed]`}>
              <ArrowUp className="h-4 w-4" /> Jump
            </button>
          </div>
        </footer>
      </DialogContent>
    </Dialog>
  );
}

"use client";

import { useState } from "react";
import { RotateCw, Smartphone } from "lucide-react";
import { canRequestLandscape, requestLandscape } from "./orientation";

/** Covers the room while a phone is upright. The scene is paused underneath. */
export function RotatePrompt() {
  const [offerFullscreen] = useState(canRequestLandscape);
  return (
    <div role="status" aria-live="polite" className="fixed inset-0 z-40 flex touch-none flex-col items-center justify-center gap-5 bg-[#07070b] px-8 text-center text-white">
      <div className="relative" aria-hidden="true">
        <Smartphone className="h-16 w-16 text-violet-200 motion-safe:animate-[spin_3s_ease-in-out_infinite] motion-safe:[animation-direction:alternate]" />
        <RotateCw className="absolute -right-3 -top-3 h-6 w-6 text-[#f5d68a]" />
      </div>
      <p className="text-lg font-semibold tracking-tight">Turn your phone sideways</p>
      <p className="max-w-xs text-sm text-white/60">The room is built for a wide view. It will carry on as soon as the phone is in landscape.</p>
      {offerFullscreen && (
        <button onClick={() => { void requestLandscape(); }} className="min-h-11 rounded-full border border-white/20 bg-white/10 px-5 text-sm font-medium text-white focus-visible:outline-2 focus-visible:outline-violet-300">
          Rotate for me
        </button>
      )}
    </div>
  );
}

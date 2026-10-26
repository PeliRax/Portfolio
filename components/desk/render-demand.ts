/** Distinguish animation follow-ups from occasional clock/window/input frames. */
export class RenderDemand {
  private running = false;
  private animationPending = false;
  private readonly invalidate: () => void;

  constructor(invalidate: () => void) { this.invalidate = invalidate; }

  setRunning(running: boolean) {
    this.running = running;
    this.animationPending = false;
    if (running) this.requestFrame();
  }

  requestFrame = () => {
    if (this.running) this.invalidate();
  };

  continueAnimation = () => {
    if (!this.running) return;
    this.animationPending = true;
    this.invalidate();
  };

  beginFrame() {
    const continuing = this.running && this.animationPending;
    this.animationPending = false;
    return continuing;
  }
}

/**
 * Shortest gap between two drawn frames. High-refresh displays ask for a frame
 * every 4-8 ms, and drawing the whole room that often costs more CPU than a
 * frame has, so frames land unevenly and the motion looks worse, not better.
 * Just under 10 ms means every frame up to 100 Hz, and a steady every-second
 * frame on 120-200 Hz panels (60-100 fps), never an irregular mix.
 */
export const MIN_RENDER_INTERVAL_MS = 9.5;

/** Decides whether this animation frame is drawn or deferred to the next one. */
export class RenderPacer {
  private lastDraw = -Infinity;
  private readonly minInterval: number;

  // Node's type stripping (used by the tests) rejects parameter properties.
  constructor(minInterval = MIN_RENDER_INTERVAL_MS) { this.minInterval = minInterval; }

  shouldDraw(now: number) {
    if (now - this.lastDraw < this.minInterval) return false;
    this.lastDraw = now;
    return true;
  }
}

/**
 * While the room is new, shaders are still compiling, textures uploading and
 * the shadow map baking. Those stalls are not the steady frame rate, so they
 * must not lower the resolution for the rest of the visit.
 */
export const WARMUP_MS = 3000;

/** Sample only consecutive animation frames. An intentional pause is not lag. */
export class AnimationPerformance {
  private firstTime: number | null = null;
  private lastTime: number | null = null;
  private elapsed = 0;
  private frames = 0;
  private windows: number[] = [];

  observe(now: number, continuing: boolean) {
    if (this.firstTime === null) this.firstTime = now;
    if (now - this.firstTime < WARMUP_MS) continuing = false;
    if (!continuing || this.lastTime === null) {
      this.lastTime = now;
      this.elapsed = this.frames = 0;
      this.windows.length = 0;
      return false;
    }
    this.elapsed += Math.max(0, now - this.lastTime);
    this.lastTime = now;
    this.frames++;
    if (this.elapsed < 250) return false;
    this.windows.push(this.frames * 1000 / this.elapsed);
    this.elapsed = this.frames = 0;
    if (this.windows.length < 6) return false;
    const slow = this.windows.filter((fps) => fps < 50).length >= 5;
    this.windows.length = 0;
    return slow;
  }
}

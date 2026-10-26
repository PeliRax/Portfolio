export const RUNNER_WIDTH = 768;
export const RUNNER_HEIGHT = 360;
export const GROUND = 282;
export const DUCK_X = 116;
export const DUCK_SIZE = 48;

export type RunStatus = "ready" | "running" | "paused" | "over";
export type Obstacle = { x: number; width: number; height: number; variant: number };
export type Star = { x: number; y: number; collected: boolean };
export type Run = {
  status: RunStatus;
  time: number;
  distance: number;
  height: number;
  velocity: number;
  jumpBuffer: number;
  spawnIn: number;
  starsCollected: number;
  obstacles: Obstacle[];
  stars: Star[];
};

export function createRun(): Run {
  return {
    status: "ready", time: 0, distance: 0, height: 0, velocity: 0,
    jumpBuffer: 0, spawnIn: 540, starsCollected: 0,
    obstacles: [{ x: RUNNER_WIDTH + 60, width: 36, height: 44, variant: 0 }],
    stars: [{ x: RUNNER_WIDTH + 78, y: GROUND - 110, collected: false }],
  };
}

export const runScore = (run: Run) => Math.floor(run.distance / 14) + run.starsCollected * 25;
export const runSpeed = (run: Run) => 260 + Math.min(160, run.time * 3.5);

export function jump(run: Run) {
  if (run.status !== "running") return;
  // A short buffer makes taps just before landing feel responsive.
  run.jumpBuffer = 0.12;
  if (run.height === 0) {
    run.velocity = 650;
    run.jumpBuffer = 0;
  }
}

/** Small physics steps keep collisions reliable even on slower devices. */
export function stepRun(run: Run, delta: number, random: () => number = Math.random) {
  if (run.status !== "running" || !Number.isFinite(delta) || delta <= 0) return;
  let remaining = Math.min(delta, 0.1);
  while (remaining > 0 && run.status === "running") {
    const dt = Math.min(remaining, 1 / 120);
    remaining -= dt;
    run.time += dt;
    const travel = runSpeed(run) * dt;
    run.distance += travel;
    run.spawnIn -= travel;

    run.jumpBuffer = Math.max(0, run.jumpBuffer - dt);
    if (run.height === 0 && run.jumpBuffer > 0) {
      run.velocity = 650;
      run.jumpBuffer = 0;
    }
    run.velocity -= 1850 * dt;
    run.height = Math.max(0, run.height + run.velocity * dt);
    if (run.height === 0) run.velocity = 0;

    for (const obstacle of run.obstacles) obstacle.x -= travel;
    for (const star of run.stars) star.x -= travel;
    if (run.spawnIn <= 0) {
      const variant = Math.floor(random() * 3);
      const width = 32 + variant * 6;
      const x = RUNNER_WIDTH + 60;
      run.obstacles.push({ x, width, height: 40 + variant * 6, variant });
      run.stars.push({ x: x + width / 2, y: GROUND - 110, collected: false });
      // Even at full speed, there is room to land before the next jump.
      run.spawnIn += 500 + random() * 150;
    }
    run.obstacles = run.obstacles.filter((obstacle) => obstacle.x + obstacle.width > -20);
    run.stars = run.stars.filter((star) => star.x > -20 && !star.collected);

    const left = DUCK_X + 8;
    const right = DUCK_X + DUCK_SIZE - 6;
    const top = GROUND - run.height - DUCK_SIZE + 7;
    const bottom = GROUND - run.height - 4;
    for (const obstacle of run.obstacles) {
      if (right > obstacle.x + 4 && left < obstacle.x + obstacle.width - 4 && bottom > GROUND - obstacle.height + 5) {
        run.status = "over";
        return;
      }
    }
    for (const star of run.stars) {
      if (!star.collected && star.x + 10 > left && star.x - 10 < right && star.y + 10 > top && star.y - 10 < bottom) {
        star.collected = true;
        run.starsCollected++;
      }
    }
  }
}

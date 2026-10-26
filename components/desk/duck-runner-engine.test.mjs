import test from "node:test";
import assert from "node:assert/strict";
import { createRun, DUCK_SIZE, DUCK_X, GROUND, jump, runScore, runSpeed, stepRun } from "./duck-runner-engine.ts";

const running = () => { const run = createRun(); run.status = "running"; return run; };

test("hitting a planter ends the run and freezes the score", () => {
  const run = running();
  for (let i = 0; i < 300; i++) stepRun(run, 1 / 60, () => 0.5);
  assert.equal(run.status, "over");
  assert.ok(run.time > 2 && run.time < 3, "first obstacle gives the player time to react");
  const ended = structuredClone(run);
  jump(run);
  stepRun(run, 0.1);
  assert.deepEqual(run, ended);
});

test("a well-timed jump clears obstacles and collects stars, including at full speed", () => {
  for (const frame of [1 / 120, 1 / 60, 1 / 30, 0.1]) {
    const run = running();
    const frames = Math.ceil(70 / frame);
    let draw = 0;
    const hardestSpawns = () => draw++ % 2 === 0 ? 0.999 : 0;
    for (let i = 0; i < frames && run.status === "running"; i++) {
      const next = run.obstacles.find((obstacle) => obstacle.x + obstacle.width > DUCK_X);
      if (run.height === 0 && next && next.x < DUCK_X + DUCK_SIZE + runSpeed(run) * 0.18) jump(run);
      stepRun(run, frame, hardestSpawns);
    }
    assert.equal(run.status, "running", `run is playable at ${Math.round(1 / frame)} fps`);
    assert.equal(runSpeed(run), 420);
    assert.ok(run.starsCollected > 30, "stars are reachable on the jump arc");
    assert.ok(runScore(run) > 2000);
  }
});

test("jumping in midair cannot reset upward velocity", () => {
  const run = running();
  jump(run);
  stepRun(run, 0.1);
  const velocity = run.velocity;
  jump(run);
  assert.equal(run.velocity, velocity);
  for (let i = 0; i < 45; i++) stepRun(run, 1 / 60);
  assert.equal(run.height, 0);
});

test("a tap shortly before landing is buffered into the next jump", () => {
  const run = running();
  run.height = 5;
  run.velocity = -400;
  jump(run);
  for (let i = 0; i < 4; i++) stepRun(run, 1 / 60);
  assert.ok(run.height > 0);
  assert.ok(run.velocity > 0);
});

test("each star awards 25 points only once", () => {
  const run = running();
  run.stars = [{ x: DUCK_X + 25, y: GROUND - 24, collected: false }];
  stepRun(run, 1 / 60);
  assert.equal(run.starsCollected, 1);
  assert.equal(runScore(run), 25);
  for (let i = 0; i < 10; i++) stepRun(run, 1 / 60);
  assert.equal(run.starsCollected, 1);
});

test("paused and ready runs do not advance or accept jumps", () => {
  for (const status of ["paused", "ready"]) {
    const run = createRun();
    run.status = status;
    const before = structuredClone(run);
    jump(run);
    stepRun(run, 0.1);
    assert.deepEqual(run, before);
  }
});

test("restart resets distance, score, jumps, and collectibles", () => {
  const first = running();
  jump(first);
  stepRun(first, 0.1);
  const second = createRun();
  assert.equal(second.status, "ready");
  assert.equal(runScore(second), 0);
  assert.equal(second.height, 0);
  assert.equal(second.velocity, 0);
  assert.equal(second.starsCollected, 0);
  assert.notEqual(second.obstacles, first.obstacles);
});

test("long frames are bounded and invalid frame times are ignored", () => {
  const stalled = running();
  const normal = running();
  stepRun(stalled, 30);
  stepRun(normal, 0.1);
  assert.deepEqual(stalled, normal);
  const before = structuredClone(stalled);
  for (const delta of [NaN, Infinity, -1, 0]) stepRun(stalled, delta);
  assert.deepEqual(stalled, before);
});

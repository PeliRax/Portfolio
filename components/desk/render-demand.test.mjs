import test from "node:test";
import assert from "node:assert/strict";
import { PerspectiveCamera, Vector3 } from "three";
import { AnimationPerformance, RenderDemand, RenderPacer } from "./render-demand.ts";
import { CameraMotion } from "./camera-motion.ts";

test("a settled scene stops requesting frames; clock/input wakes are single frames", () => {
  let queued = false;
  const demand = new RenderDemand(() => { queued = true; });
  demand.setRunning(true);
  assert.equal(queued, true);
  queued = false;
  assert.equal(demand.beginFrame(), false);
  assert.equal(queued, false);
  for (let second = 0; second < 10; second++) {
    demand.requestFrame();
    assert.equal(queued, true);
    queued = false;
    assert.equal(demand.beginFrame(), false);
    assert.equal(queued, false, "an ambient tick must not restart an endless loop");
  }
});

test("camera transitions finish, leave no render loop, and pointer/resize changes restart them", () => {
  let queued = false;
  const demand = new RenderDemand(() => { queued = true; });
  const camera = new PerspectiveCamera(55, 16 / 9, 0.05, 60);
  camera.position.set(-0.1, 2, 2.4);
  const motion = new CameraMotion();
  const position = new Vector3(-0.1, 1.65, 0.9);
  const target = new Vector3(-0.1, 1.57, -0.1);
  let width = 1280, height = 720, shiftX = 0, shiftY = 0, fov = 46;
  const update = () => motion.update(camera, position, target, fov, shiftX, shiftY, width, height, 0.08, 0.14);
  const settle = () => {
    let frames = 0;
    demand.requestFrame();
    while (queued && frames++ < 600) {
      queued = false;
      demand.beginFrame();
      if (update()) demand.continueAnimation();
    }
    assert.ok(frames < 600, "animation must reach rest");
    assert.equal(queued, false);
    assert.ok(camera.position.equals(position));
    assert.equal(camera.fov, fov);
    assert.equal(camera.view.offsetX, shiftX);
    assert.equal(camera.view.offsetY, shiftY);
    return frames;
  };
  demand.setRunning(true);
  assert.ok(settle() > 1, "preserve opening camera easing");

  let projections = 0;
  const original = camera.updateProjectionMatrix.bind(camera);
  camera.updateProjectionMatrix = () => { projections++; original(); };
  for (let i = 0; i < 600; i++) assert.equal(update(), false);
  assert.equal(projections, 0, "no projection matrix rebuilds while stationary");

  target.x -= 0.08;
  assert.ok(settle() > 1, "pointer parallax still animates");
  assert.equal(projections, 0, "rotation alone doesn't change projection");
  position.set(0.3, 1.5, 0.2); shiftX = 210; fov = 40;
  assert.ok(settle() > 1, "focusing a desktop panel still eases");
  assert.ok(projections > 0);

  width = 390; height = 844; shiftX = 0; shiftY = height * 0.29; fov = 48;
  settle();
  assert.equal(camera.view.fullWidth, 390);
  assert.equal(camera.view.fullHeight, 844);
});

test("hidden tabs and an open game suppress both animation and ambient requests", () => {
  let requests = 0;
  const demand = new RenderDemand(() => requests++);
  demand.setRunning(true);
  demand.continueAnimation();
  demand.setRunning(false);
  const before = requests;
  for (let i = 0; i < 100; i++) {
    demand.requestFrame();
    demand.continueAnimation();
  }
  assert.equal(requests, before);
  assert.equal(demand.beginFrame(), false);
  demand.setRunning(true);
  assert.equal(requests, before + 1);
  assert.equal(demand.beginFrame(), false, "a resume must not count the pause as a slow frame");
  demand.continueAnimation();
  assert.equal(demand.beginFrame(), true);
});

test("idle clock/window frames never reduce resolution, including after animations", () => {
  const performance = new AnimationPerformance();
  let now = 0;
  performance.observe(now, false);
  for (let i = 0; i < 240; i++) assert.equal(performance.observe(now += 1000 / 60, true), false);
  for (let i = 0; i < 600; i++) assert.equal(performance.observe(now += 1000 / 12, false), false);
  for (let i = 0; i < 60; i++) assert.equal(performance.observe(now += 1000, false), false);
  for (let i = 0; i < 240; i++) assert.equal(performance.observe(now += 1000 / 60, true), false);
});

test("sustained slow motion still triggers adaptive resolution; isolated stutters don't", () => {
  const slow = new AnimationPerformance();
  let now = 0, declines = 0;
  slow.observe(now, false);
  // The first seconds are warm-up (shader compiles, texture uploads) and never count.
  for (let i = 0; i < 60; i++) assert.equal(slow.observe(now += 1000 / 30, true), false);
  for (let i = 0; i < 240; i++) if (slow.observe(now += 1000 / 30, true)) declines++;
  assert.ok(declines > 0);
  const normal = new AnimationPerformance();
  normal.observe(0, false);
  now = 0;
  for (let i = 0; i < 480; i++) assert.equal(normal.observe(now += i === 250 ? 100 : 1000 / 60, true), false);
});

test("drawing is paced to a steady divisor of the display rate and never drops a request", () => {
  const drawnAt = (intervalMs, frames = 60) => {
    const pacer = new RenderPacer();
    const drawn = [];
    for (let i = 0; i < frames; i++) if (pacer.shouldDraw(1000 + i * intervalMs)) drawn.push(i);
    return drawn;
  };
  const gaps = (drawn) => new Set(drawn.slice(1).map((frame, i) => frame - drawn[i]));
  assert.deepEqual(gaps(drawnAt(1000 / 60)), new Set([1]), "60 Hz draws every frame");
  assert.deepEqual(gaps(drawnAt(1000 / 100)), new Set([1]), "100 Hz draws every frame");
  assert.deepEqual(gaps(drawnAt(1000 / 120)), new Set([2]), "120 Hz draws every second frame");
  assert.deepEqual(gaps(drawnAt(1000 / 156)), new Set([2]), "156 Hz draws every second frame");
  assert.deepEqual(gaps(drawnAt(1000 / 240)), new Set([3]), "240 Hz draws every third frame");

  const pacer = new RenderPacer();
  assert.equal(pacer.shouldDraw(5000), true, "a frame after idle is drawn at once");
  assert.equal(pacer.shouldDraw(5004), false, "a frame right behind it is deferred");
  assert.equal(pacer.shouldDraw(5012), true, "and drawn on the next display frame");
});

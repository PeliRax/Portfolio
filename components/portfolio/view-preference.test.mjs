import { test } from "node:test";
import assert from "node:assert/strict";
import { preferredView, roomNeedsLandscape } from "./view-preference.ts";

test("phones and tablets open the portfolio without requesting the room", () => {
  assert.equal(preferredView("", false, false), "portfolio");
});
test("desktop can keep the room as the default", () => {
  assert.equal(preferredView("", true, false), "room");
});
test("data saver and reduced-motion/touch media results default to the portfolio", () => {
  assert.equal(preferredView("", true, true), "portfolio");
  assert.equal(preferredView("", false, false), "portfolio");
});
test("an explicit choice overrides device defaults, including on reload", () => {
  assert.equal(preferredView("?view=room", false, true), "room");
  assert.equal(preferredView("?view=portfolio", true, false), "portfolio");
  assert.equal(preferredView("?view=unknown", false, false), "portfolio");
});
test("only a phone held upright is asked to turn; desktop windows of any shape are fine", () => {
  assert.equal(roomNeedsLandscape(true, true), true);
  assert.equal(roomNeedsLandscape(true, false), false);
  assert.equal(roomNeedsLandscape(false, true), false, "a tall desktop window is not a phone");
  assert.equal(roomNeedsLandscape(false, false), false);
});

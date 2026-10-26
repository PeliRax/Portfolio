import { test } from "node:test";
import assert from "node:assert/strict";
import { preferredView, roomNeedsLandscape } from "./view-preference.ts";

test("the room is the default view", () => {
  assert.equal(preferredView("", false), "room");
  assert.equal(preferredView("?view=unknown", false), "room");
});
test("data saver starts on the portfolio", () => {
  assert.equal(preferredView("", true), "portfolio");
});
test("an explicit choice overrides the default, including on reload", () => {
  assert.equal(preferredView("?view=room", true), "room");
  assert.equal(preferredView("?view=portfolio", false), "portfolio");
});
test("only a phone held upright is asked to turn; desktop windows of any shape are fine", () => {
  assert.equal(roomNeedsLandscape(true, true), true);
  assert.equal(roomNeedsLandscape(true, false), false);
  assert.equal(roomNeedsLandscape(false, true), false, "a tall desktop window is not a phone");
  assert.equal(roomNeedsLandscape(false, false), false);
});

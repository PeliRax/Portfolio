import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import Module, { createRequire } from "node:module";
import ts from "typescript";
import React from "react";
import { act, create } from "react-test-renderer";

// Component tests only: no browser, DOM navigation, or WebGL is used here.
// Match Fiber's DOM contract: fallback children mount inside <canvas> even
// when rendering succeeds. Scene rendering itself belongs to the other root.
const repo = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const require = createRequire(import.meta.url);
const empty = () => null;
let failRenderer = false;
function Canvas({ fallback, onCreated }) {
  React.useEffect(() => { onCreated?.(); }, []);
  if (failRenderer) throw new Error("Simulated WebGL initialization failure");
  return React.createElement("canvas", null, fallback);
}

const cache = new Map();
function load(relative) {
  const filename = resolve(repo, relative);
  if (cache.has(filename)) return cache.get(filename).exports;
  const loaded = new Module(filename);
  cache.set(filename, loaded);
  loaded.paths = Module._nodeModulePaths(dirname(filename));
  loaded.require = (name) => {
    if (name === "@react-three/fiber") return { Canvas };
    if (name === "next/dynamic") return () => filename.endsWith("portfolio-experience.tsx")
      ? load("components/desk/desk-experience.tsx").DeskExperience : empty;
    if (name === "framer-motion") return {
      AnimatePresence: ({ children }) => children,
      motion: { div: "div", p: "p" },
    };
    if (filename.endsWith("desk-experience.tsx")) {
      if (name === "./scene") return { DeskScene: empty };
      if (name === "./info-panel") return { InfoPanel: empty };
      if (name === "./duck-hunt") return { HUNT_COUNT: 10 };
      if (name === "./scene-activity") return { SceneActivity: empty, usePageVisible: () => true };
      if (name === "./audio") return { isSoundOn: () => false, subscribeToSound: () => () => {}, setSoundOn() {}, squeak() {} };
    }
    if (name.endsWith(".css")) return {};
    if (name.startsWith(".")) {
      const base = resolve(dirname(filename), name);
      const path = [base, `${base}.tsx`, `${base}.ts`].find((path) => existsSync(path));
      assert.ok(path, `Missing test dependency ${name}`);
      return load(path);
    }
    return require(name);
  };
  const result = ts.transpileModule(readFileSync(filename, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
    fileName: filename,
  });
  loaded._compile(result.outputText, filename);
  return loaded.exports;
}
const { PortfolioExperience } = load("components/portfolio/portfolio-experience.tsx");

function environment(t) {
  const previousWindow = globalThis.window;
  const previousAct = globalThis.IS_REACT_ACT_ENVIRONMENT;
  let url = new URL("https://pelirax.com/desk?view=portfolio");
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  globalThis.window = {
    get location() { return url; },
    history: { replaceState(_state, _unused, next) { url = new URL(next); } },
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    addEventListener() {}, removeEventListener() {},
  };
  failRenderer = false;
  t.after(() => {
    globalThis.window = previousWindow;
    globalThis.IS_REACT_ACT_ENVIRONMENT = previousAct;
    failRenderer = false;
  });
  // React 19's test-renderer warning is expected; retain unexpected errors.
  t.mock.method(console, "error", (...args) => {
    const message = String(args[0]);
    const simulatedFailure = args.some((arg) => arg instanceof Error && arg.message === "Simulated WebGL initialization failure");
    if (message.startsWith("react-test-renderer is deprecated") || (failRenderer && simulatedFailure)) return;
    throw new Error(`Unexpected React error: ${message}`);
  });
  return () => url;
}
const text = (node) => typeof node === "string" ? node : (node.children ?? []).map(text).join("");
const button = (renderer, label) => renderer.root.findAllByType("button").find((node) => text(node).startsWith(label));

test("the portfolio's room button opens the room and canvas fallback never redirects", async (t) => {
  const url = environment(t);
  let renderer;
  await act(async () => { renderer = create(React.createElement(PortfolioExperience)); });
  // Opening it twice also proves the round trip back to the portfolio works.
  for (const label of ["Explore the 3D room", "Explore the 3D room"]) {
    assert.ok(button(renderer, label));
    await act(async () => { button(renderer, label).props.onClick(); });
    assert.equal(url().searchParams.get("view"), "room");
    assert.equal(renderer.root.findAllByType("canvas").length, 1);
    assert.ok(text(renderer.root.findByType("canvas")).includes("canvas support"));
    assert.equal(button(renderer, "Explore the 3D room"), undefined);
    // Flush passive effects too: this is when the old fallback redirected.
    await act(async () => {});
    assert.equal(url().searchParams.get("view"), "room");
    await act(async () => { button(renderer, "Back to portfolio").props.onClick(); });
    assert.equal(url().searchParams.get("view"), "portfolio");
    assert.equal(renderer.root.findAllByType("canvas").length, 0);
  }
  await act(async () => { renderer.unmount(); });
});

test("a genuine renderer failure still returns to the readable portfolio", async (t) => {
  const url = environment(t);
  let renderer;
  await act(async () => { renderer = create(React.createElement(PortfolioExperience)); });
  failRenderer = true;
  await act(async () => { button(renderer, "Explore the 3D room").props.onClick(); });
  assert.equal(url().searchParams.get("view"), "portfolio");
  assert.ok(button(renderer, "Explore the 3D room"));
  assert.match(text(renderer.root), /couldn't open on this device/);
  await act(async () => { renderer.unmount(); });
});

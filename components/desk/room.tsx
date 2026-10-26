"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { spots } from "./layout";
import { canvasTexture, paintSky, posterTexture } from "./textures";
import { texasHours } from "./time";
import { useSceneRendering, useSceneTick } from "./scene-activity";
export { RoomShell, Plant, WallClock } from "./room-props";
export { Bookshelf } from "./bookshelf";

// Floor and walls only receive shadows; see ShadowSetup in scene.tsx.
export const RECEIVE_ONLY = { receiveOnly: true };

const WINDOW_W = 1.25;
const WINDOW_H = 1.05;
const FRAME = 0.05;
const FRAME_COLOR = "#1f1f29";

/** An animated city outside, with lighting that follows the time in Texas. */
export function Window() {
  const sky = useMemo(() => {
    const sky = canvasTexture(768, 646);
    // This animated screen is viewed nearly straight-on. Don't regenerate a
    // full mip chain and anisotropic samples on every canvas upload.
    sky.texture.generateMipmaps = false;
    sky.texture.minFilter = THREE.LinearFilter;
    sky.texture.anisotropy = 1;
    return sky;
  }, []);
  const light = useRef<THREE.PointLight>(null!);
  const reducedMotion = useRef(false);
  const lastPaint = useRef(-Infinity);
  const lastCheck = useRef(-Infinity);
  const drift = useRef(0);
  const visible = useRef(false);
  const { requestFrame } = useSceneRendering();
  useSceneTick(1000 / 12, () => visible.current && !reducedMotion.current);
  // Keep the time-of-day light current even when the window is out of view.
  useSceneTick(60_000);
  const scratch = useMemo(() => ({
    frustum: new THREE.Frustum(),
    projection: new THREE.Matrix4(),
    bounds: new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(...spots.window), new THREE.Vector3(0.12, WINDOW_H, WINDOW_W)),
  }), []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => { reducedMotion.current = media.matches; lastPaint.current = lastCheck.current = -Infinity; requestFrame(); };
    update();
    media.addEventListener("change", update);
    return () => {
      media.removeEventListener("change", update);
      sky.texture.dispose();
    };
  }, [sky, requestFrame]);

  useFrame(({ clock, camera, pointer }, delta) => {
    const elapsed = clock.elapsedTime;
    const interval = reducedMotion.current ? 60 : 1 / 12;
    drift.current = reducedMotion.current ? 0 : THREE.MathUtils.damp(drift.current, pointer.x, 2, delta);
    camera.updateMatrixWorld();
    scratch.projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    scratch.frustum.setFromProjectionMatrix(scratch.projection);
    const wasVisible = visible.current;
    visible.current = scratch.frustum.intersectsBox(scratch.bounds);
    if (!wasVisible && visible.current) lastCheck.current = -Infinity;
    if (elapsed - lastCheck.current < interval * 0.9 || document.hidden) return;
    lastCheck.current = elapsed;
    // Being in front of the camera is not enough: skip painting when the
    // window is outside the actual view, including when looking at the desk.
    if (lastPaint.current !== -Infinity && !visible.current && elapsed - lastPaint.current < 60) return;
    const daylight = paintSky(sky.ctx, 768, 646, texasHours(), reducedMotion.current ? 0 : elapsed, drift.current);
    sky.texture.needsUpdate = true;
    light.current.intensity = 0.5 + daylight * 1.5;
    light.current.color.set(daylight > 0.5 ? "#d6e4ff" : "#8f8cff");
    lastPaint.current = elapsed;
  });

  const bars: [number, number, number, number, number][] = [
    // x, y, width, height, depth
    [0, WINDOW_H / 2 + FRAME / 2, WINDOW_W + FRAME * 2, FRAME, 0.08],
    [0, -WINDOW_H / 2 - FRAME / 2, WINDOW_W + FRAME * 2, FRAME, 0.08],
    [-WINDOW_W / 2 - FRAME / 2, 0, FRAME, WINDOW_H, 0.08],
    [WINDOW_W / 2 + FRAME / 2, 0, FRAME, WINDOW_H, 0.08],
    [0, 0, 0.025, WINDOW_H, 0.04],
    [0, 0.08, WINDOW_W, 0.025, 0.04],
  ];

  return (
    <group position={spots.window} rotation-y={Math.PI / 2}>
      <mesh position-z={0.005} userData={RECEIVE_ONLY}>
        <planeGeometry args={[WINDOW_W, WINDOW_H]} />
        <meshBasicMaterial map={sky.texture} toneMapped={false} />
      </mesh>
      {bars.map(([x, y, w, h, d], i) => (
        <mesh key={i} position={[x, y, d / 2]}>
          <boxGeometry args={[w, h, d]} />
          <meshStandardMaterial color={FRAME_COLOR} />
        </mesh>
      ))}
      <mesh position={[0, -WINDOW_H / 2 - FRAME - 0.02, 0.11]}>
        <boxGeometry args={[WINDOW_W + 0.24, 0.04, 0.28]} />
        <meshStandardMaterial color="#363340" roughness={0.65} />
      </mesh>
      <mesh position={[0, -WINDOW_H / 2 - FRAME - 0.048, 0.15]}>
        <boxGeometry args={[WINDOW_W + 0.18, 0.016, 0.19]} />
        <meshStandardMaterial color="#191923" />
      </mesh>
      {/* A raised blind and the window latch. */}
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[0, WINDOW_H / 2 + 0.024 - i * 0.022, 0.063]} rotation-x={0.2}>
          <boxGeometry args={[WINDOW_W + 0.09, 0.021, 0.054]} />
          <meshStandardMaterial color={i % 2 ? "#464151" : "#514b5d"} roughness={0.9} />
        </mesh>
      ))}
      <group position={[0.025, -0.14, 0.045]}>
        <mesh>
          <boxGeometry args={[0.03, 0.052, 0.013]} />
          <meshStandardMaterial color="#656272" metalness={0.65} roughness={0.3} />
        </mesh>
        <mesh position={[0.017, 0, 0.012]} rotation-z={Math.PI / 2}>
          <capsuleGeometry args={[0.006, 0.033, 4, 8]} />
          <meshStandardMaterial color="#a5a1b2" metalness={0.65} roughness={0.3} />
        </mesh>
      </group>
      <pointLight ref={light} position={[0, -0.1, 0.7]} distance={3.2} decay={1.4} />
    </group>
  );
}

export function Poster() {
  const art = useMemo(() => posterTexture(), []);
  useEffect(() => () => art.dispose(), [art]);
  return (
    <group position={spots.poster}>
      <mesh position-z={0.021}>
        <boxGeometry args={[0.78, 1.08, 0.04]} />
        <meshStandardMaterial color="#191923" metalness={0.35} roughness={0.4} />
      </mesh>
      <mesh position-z={0.043}>
        <planeGeometry args={[0.7, 1.0]} />
        <meshStandardMaterial map={art} emissiveMap={art} emissive="#ffffff" emissiveIntensity={0.22} roughness={0.9} />
      </mesh>
    </group>
  );
}

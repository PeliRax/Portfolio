"use client";

import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useCursor } from "@react-three/drei";
import * as THREE from "three";
import { duckGeometries, DUCK_BASE_OFFSET } from "./duck";
import { squeak } from "./audio";
import { HIDDEN_DUCKS } from "./layout";
import { DRAG_SLOP } from "./look";
import { BeveledBox } from "./model-parts";
import { instanceBoundsRaycast } from "./bounds-raycast";
import { useSceneRendering } from "./scene-activity";

export const HUNT_COUNT = HIDDEN_DUCKS.length;

const HIDDEN_SCALE = 0.05;
const SHELF_SCALE = 0.055;
const HOP_SECONDS = 0.55;
const POP_SECONDS = 0.45;

// Two boards of five slots, relative to spots.duckShelf.
const BOARDS = [0, 0.34];
const SLOTS_PER_BOARD = 5;
const BOARD_WIDTH = 1.1;
const BOARD_DEPTH = 0.16;

function slotPosition(slot: number, target: THREE.Vector3) {
  const board = Math.floor(slot / SLOTS_PER_BOARD);
  const column = slot % SLOTS_PER_BOARD;
  const usable = BOARD_WIDTH - 0.2;
  return target.set(
    -usable / 2 + (column * usable) / (SLOTS_PER_BOARD - 1),
    BOARDS[board] + 0.0125 + DUCK_BASE_OFFSET * SHELF_SCALE,
    BOARD_DEPTH / 2,
  );
}

/**
 * The ducks hidden around the room. Two instanced meshes (body, then beak and
 * eyes) draw all of them. Clicking one hops it before moving it to the shelf;
 * a color is only visible in one location at a time.
 */
export function HiddenDucks({ found, onFind }: { found: readonly number[]; onFind: (index: number) => void }) {
  const { body, details } = duckGeometries();
  const bodies = useRef<THREE.InstancedMesh>(null!);
  const extras = useRef<THREE.InstancedMesh>(null!);
  const clock = useThree((s) => s.clock);
  const gl = useThree((s) => s.gl);
  const hops = useRef(new Map<number, number | null>());
  const { requestFrame, continueAnimation } = useSceneRendering();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const [hovered, setHovered] = useState(false);
  useCursor(hovered);

  const place = useCallback((i: number, lift = 0, squash = 0, wiggle = 0, hide = false) => {
    const spot = HIDDEN_DUCKS[i];
    dummy.position.set(spot.at[0], spot.at[1] + DUCK_BASE_OFFSET * HIDDEN_SCALE + lift, spot.at[2]);
    dummy.rotation.set(0, spot.turn + wiggle, 0);
    const s = hide || found.includes(i) ? 0 : HIDDEN_SCALE;
    dummy.scale.set(s * (1 + squash), s * (1 - squash), s * (1 + squash));
    dummy.updateMatrix();
    bodies.current.setMatrixAt(i, dummy.matrix);
    extras.current.setMatrixAt(i, dummy.matrix);
  }, [dummy, found]);

  useLayoutEffect(() => {
    const color = new THREE.Color();
    for (let i = 0; i < HUNT_COUNT; i++) {
      place(i);
      bodies.current.setColorAt(i, color.set(HIDDEN_DUCKS[i].color));
    }
    bodies.current.instanceMatrix.needsUpdate = true;
    bodies.current.instanceColor!.needsUpdate = true;
    extras.current.instanceMatrix.needsUpdate = true;
    bodies.current.computeBoundingSphere();
    extras.current.computeBoundingSphere();
    // Rebake after a collection so the old location doesn't retain a ghost shadow.
    gl.shadowMap.needsUpdate = true;
  }, [place, body, details, gl]);

  useFrame(() => {
    if (hops.current.size === 0) return;
    for (const [i, start] of hops.current) {
      // Start on the first rendered frame, not the stale clock from before idle.
      if (start === null) hops.current.set(i, clock.elapsedTime);
      const t = (clock.elapsedTime - (start ?? clock.elapsedTime)) / HOP_SECONDS;
      if (t >= 1) {
        place(i, 0, 0, 0, true);
        hops.current.delete(i);
        setHovered(false);
        onFind(i);
        continue;
      }
      place(
        i,
        Math.sin(t * Math.PI) * 0.07,
        Math.sin(t * Math.PI * 3) * 0.18 * (1 - t),
        Math.sin(t * Math.PI * 2) * 0.4,
      );
    }
    bodies.current.instanceMatrix.needsUpdate = true;
    extras.current.instanceMatrix.needsUpdate = true;
    if (hops.current.size > 0) continueAnimation();
  });

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    if (e.instanceId === undefined || e.delta > DRAG_SLOP) return;
    e.stopPropagation();
    const i = e.instanceId;
    if (found.includes(i) || hops.current.has(i)) return;
    squeak(0.85 + (i % 7) * 0.06);
    hops.current.set(i, null);
    requestFrame();
  };
  const hover = {
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      setHovered(true);
    },
    onPointerOut: () => setHovered(false),
  };

  return (
    <>
      <instancedMesh ref={bodies} args={[body, undefined, HUNT_COUNT]} raycast={instanceBoundsRaycast} dispose={null} onClick={onClick} {...hover}>
        <meshStandardMaterial roughness={0.32} />
      </instancedMesh>
      <instancedMesh ref={extras} args={[details, undefined, HUNT_COUNT]} raycast={instanceBoundsRaycast} dispose={null} onClick={onClick} {...hover}>
        <meshStandardMaterial vertexColors roughness={0.38} />
      </instancedMesh>
    </>
  );
}

/** The shelf above the desk. It starts empty and fills as ducks are found. */
export function DuckShelf({ found }: { found: readonly number[] }) {
  const { body, details } = duckGeometries();
  const bodies = useRef<THREE.InstancedMesh>(null!);
  const extras = useRef<THREE.InstancedMesh>(null!);
  const clock = useThree((s) => s.clock);
  const gl = useThree((s) => s.gl);
  const pops = useRef(new Map<number, number | null>());
  const { requestFrame, continueAnimation } = useSceneRendering();
  const shown = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const place = (slot: number, grow: number) => {
    slotPosition(slot, dummy.position);
    dummy.rotation.set(0, -Math.PI / 2 + ((slot * 37) % 9) * 0.06 - 0.24, 0);
    // A little overshoot as it pops in.
    const s = SHELF_SCALE * (grow < 1 ? Math.sin(grow * Math.PI * 0.75) / Math.sin(Math.PI * 0.75) : 1);
    dummy.scale.setScalar(Math.max(s, 0.0001));
    dummy.updateMatrix();
    bodies.current.setMatrixAt(slot, dummy.matrix);
    extras.current.setMatrixAt(slot, dummy.matrix);
  };

  useLayoutEffect(() => {
    const color = new THREE.Color();
    // Create the colour buffer up front, so the first find doesn't recompile the shader.
    if (!bodies.current.instanceColor) bodies.current.setColorAt(0, color.set("#ffffff"));
    for (let slot = shown.current; slot < found.length; slot++) {
      pops.current.set(slot, null);
      place(slot, 0);
      bodies.current.setColorAt(slot, color.set(HIDDEN_DUCKS[found[slot]].color));
    }
    shown.current = found.length;
    bodies.current.count = found.length;
    extras.current.count = found.length;
    bodies.current.instanceMatrix.needsUpdate = true;
    extras.current.instanceMatrix.needsUpdate = true;
    bodies.current.instanceColor!.needsUpdate = true;
    bodies.current.computeBoundingSphere();
    extras.current.computeBoundingSphere();
    requestFrame();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [found]);

  useFrame(() => {
    if (pops.current.size === 0) return;
    for (const [slot, start] of pops.current) {
      if (start === null) pops.current.set(slot, clock.elapsedTime);
      const t = (clock.elapsedTime - (start ?? clock.elapsedTime)) / POP_SECONDS;
      place(slot, Math.min(t, 1));
      if (t >= 1) {
        pops.current.delete(slot);
        gl.shadowMap.needsUpdate = true;
      }
    }
    bodies.current.instanceMatrix.needsUpdate = true;
    extras.current.instanceMatrix.needsUpdate = true;
    bodies.current.computeBoundingSphere();
    extras.current.computeBoundingSphere();
    if (pops.current.size > 0) continueAnimation();
  });

  return (
    <group>
      {BOARDS.map((y) => (
        <group key={y}>
          <BeveledBox position={[0, y, BOARD_DEPTH / 2]} size={[BOARD_WIDTH, 0.025, BOARD_DEPTH]} radius={0.006} color="#34303e" roughness={0.55} />
          <BeveledBox position={[0, y - 0.016, BOARD_DEPTH - 0.012]} size={[BOARD_WIDTH - 0.035, 0.014, 0.021]} radius={0.004} color="#17151f" />
          {[-1, 1].map((side) => (
            <group key={side} position-x={side * (BOARD_WIDTH / 2 - 0.16)}>
              <BeveledBox position={[0, y - 0.057, 0.018]} size={[0.027, 0.092, 0.019]} radius={0.004} color="#5a5065" metalness={0.6} />
              <BeveledBox position={[0, y - 0.022, 0.065]} size={[0.027, 0.017, 0.11]} radius={0.003} color="#5a5065" metalness={0.6} />
            </group>
          ))}
          {/* LED strip under the front edge */}
          <mesh position={[0, y - 0.0235, BOARD_DEPTH - 0.012]}>
            <boxGeometry args={[BOARD_WIDTH - 0.065, 0.004, 0.01]} />
            <meshBasicMaterial color="#a855f7" toneMapped={false} />
          </mesh>
        </group>
      ))}
      {/* Starts with no instances drawn; the count grows with `found`. */}
      <instancedMesh ref={bodies} args={[body, undefined, HUNT_COUNT]} raycast={instanceBoundsRaycast} dispose={null} count={0}>
        <meshStandardMaterial roughness={0.32} />
      </instancedMesh>
      <instancedMesh ref={extras} args={[details, undefined, HUNT_COUNT]} raycast={instanceBoundsRaycast} dispose={null} count={0}>
        <meshStandardMaterial vertexColors roughness={0.38} />
      </instancedMesh>
    </group>
  );
}

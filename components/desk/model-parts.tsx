"use client";

import { useMemo, type ReactNode } from "react";
import type { ThreeElements } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Vec3 } from "./layout";
import { boundsRaycast } from "./bounds-raycast";

export { RoundedBoxGeometry };

type BoxProps = Omit<ThreeElements["mesh"], "args" | "children"> & {
  size: Vec3;
  radius?: number;
  color?: string;
  roughness?: number;
  metalness?: number;
  children?: ReactNode;
};

// The room is built from a few hundred of these boxes. Identical sizes and
// finishes share one geometry and one material for the life of the page, so
// the renderer switches buffers and uploads uniforms far less often, and the
// GPU holds one copy of each. Nothing mutates a shared material: parts that
// change (lit pads, pressed keys) pass their own material as children.
const boxGeometries = new Map<string, RoundedBoxGeometry>();
const boxMaterials = new Map<string, THREE.MeshStandardMaterial>();

function sharedBoxGeometry(w: number, h: number, d: number, r: number) {
  const key = `${w},${h},${d},${r}`;
  let geometry = boxGeometries.get(key);
  if (!geometry) boxGeometries.set(key, (geometry = new RoundedBoxGeometry(w, h, d, 2, r)));
  return geometry;
}

function sharedBoxMaterial(color: string, roughness: number, metalness: number) {
  const key = `${color},${roughness},${metalness}`;
  let material = boxMaterials.get(key);
  if (!material) boxMaterials.set(key, (material = new THREE.MeshStandardMaterial({ color, roughness, metalness })));
  return material;
}

/** Small bevels catch the room's existing lights without adding more lights. */
export function BeveledBox({ size: [w, h, d], radius, color = "#292933", roughness = 0.55, metalness = 0, children, ...props }: BoxProps) {
  const r = radius ?? Math.min(w, h, d) * 0.2;
  const geometry = useMemo(() => sharedBoxGeometry(w, h, d, r), [w, h, d, r]);
  const material = useMemo(() => (children ? undefined : sharedBoxMaterial(color, roughness, metalness)), [children, color, roughness, metalness]);
  return <mesh raycast={boundsRaycast} {...props} geometry={geometry} material={material}>{children}</mesh>;
}

export function Cable({ points, radius = 0.004, color = "#171820" }: { points: Vec3[]; radius?: number; color?: string }) {
  const key = points.flat().join(",");
  const curve = useMemo(() => new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return <mesh><tubeGeometry args={[curve, 24, radius, 6, false]} /><meshStandardMaterial color={color} roughness={0.7} /></mesh>;
}

/** Static detail can use vertex colors and a single draw instead of one per part. */
export function colorGeometry(geometry: THREE.BufferGeometry, hex: string) {
  const color = new THREE.Color(hex);
  const colors = new Float32Array(geometry.attributes.position.count * 3);
  for (let i = 0; i < colors.length; i += 3) color.toArray(colors, i);
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return geometry;
}

export function mergeParts(parts: THREE.BufferGeometry[]) {
  const normalized = parts.map((part) => part.index ? part.toNonIndexed() : part);
  const merged = mergeGeometries(normalized)!;
  for (const part of new Set([...parts, ...normalized])) part.dispose();
  return merged;
}

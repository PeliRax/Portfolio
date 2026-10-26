"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { DESK_TOP, WALL_Z, type Vec3 } from "./layout";
import { duckGeometries, DUCK_BASE_OFFSET } from "./duck";
import { codeEditorTexture, glowTexture, projectsScreenTexture, stickyTexture } from "./textures";
import { BeveledBox, Cable, RoundedBoxGeometry } from "./model-parts";
import { keyboardLegends, laptopDeckTexture, surfaceTexture } from "./hardware-textures";
import { KEYCAPS } from "./keyboard-layout";
export { HeadphoneStand } from "./headphones";
export { Mouse, Glasses } from "./desk-accessories";
export { WaterGlass } from "./water-glass";

const METAL = "#42434e";

export function Desk({ x, z, width, depth }: { x: number; z: number; width: number; depth: number }) {
  const wood = useMemo(() => surfaceTexture("wood"), []);
  useEffect(() => () => wood.dispose(), [wood]);
  return (
    <group position={[x, 0, z]}>
      <BeveledBox position-y={DESK_TOP - 0.023} size={[width, 0.046, depth]} radius={0.014}>
        <meshStandardMaterial map={wood} roughness={0.6} />
      </BeveledBox>
      <BeveledBox position-y={DESK_TOP - 0.054} size={[width - 0.08, 0.026, depth - 0.08]} color="#171820" />
      {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => (
        <group key={`${sx}:${sz}`} position={[sx * (width / 2 - 0.07), 0, sz * (depth / 2 - 0.08)]}>
          <BeveledBox position-y={0.478} size={[0.055, 0.91, 0.055]} radius={0.006} color={METAL} metalness={0.55} />
          <BeveledBox position-y={0.021} size={[0.072, 0.042, 0.072]} radius={0.009} color="#17181e" />
          <BeveledBox position-y={0.89} size={[0.09, 0.02, 0.09]} color="#53525c" metalness={0.5} />
        </group>
      )))}
      {[-1, 1].map((side) => (
        <BeveledBox key={side} position={[0, 0.89, side * (depth / 2 - 0.08)]} size={[width - 0.14, 0.045, 0.032]} color="#282933" metalness={0.4} />
      ))}
      <BeveledBox position={[0, 0.79, -depth / 2 + 0.14]} size={[width * 0.64, 0.045, 0.15]} color="#1b1c25" />
      <Cable points={[[width * 0.3, 0.97, -depth / 2 + 0.01], [width * 0.3, 0.77, -depth / 2 + 0.045], [0.1, 0.77, -depth / 2 + 0.1], [-width * 0.26, 0.79, -depth / 2 + 0.1]]} />
    </group>
  );
}

export function WallGlow({ at, size }: { at: [number, number]; size: [number, number] }) {
  const glow = useMemo(() => glowTexture("rgba(168, 85, 247, 0.6)"), []);
  useEffect(() => () => glow.dispose(), [glow]);
  return <mesh position={[at[0], at[1], WALL_Z + 0.004]} userData={{ receiveOnly: true }}><planeGeometry args={size} /><meshBasicMaterial map={glow} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh>;
}

export function Monitor() {
  const screen = useMemo(() => codeEditorTexture(), []);
  useEffect(() => () => screen.dispose(), [screen]);
  return (
    <group>
      <BeveledBox position={[0, 0.011, 0.02]} size={[0.32, 0.022, 0.22]} radius={0.01} color={METAL} metalness={0.55} />
      <BeveledBox position={[0, 0.19, -0.06]} size={[0.048, 0.36, 0.039]} color={METAL} metalness={0.6} />
      <BeveledBox position={[0, 0.42, -0.01]} size={[1.16, 0.68, 0.065]} radius={0.017} color="#16171f" roughness={0.4} />
      <BeveledBox position={[0, 0.42, 0.018]} size={[1.125, 0.652, 0.01]} radius={0.004} color="#07090f" />
      <mesh position={[0, 0.43, 0.024]}><planeGeometry args={[1.1, 0.62]} /><meshBasicMaterial map={screen} toneMapped={false} /></mesh>
      <BeveledBox position={[0, 0.104, 0.025]} size={[0.066, 0.006, 0.0015]} color="#7a7488" radius={0.001} />
      <mesh position={[0.532, 0.105, 0.026]}><circleGeometry args={[0.0025, 12]} /><meshBasicMaterial color="#b5c9f6" toneMapped={false} /></mesh>
      <Cable points={[[0, 0.33, -0.055], [0.05, 0.2, -0.10], [0.02, 0.08, -0.13], [0.10, 0.018, -0.21]]} radius={0.005} />
      {[-0.2, -0.1, 0, 0.1, 0.2].map((x) => <BeveledBox key={x} position={[x, 0.74, -0.043]} size={[0.066, 0.007, 0.004]} color="#06070c" />)}
    </group>
  );
}

// Web stack down the right edge of the bezel, everything else down the left.
const STICKIES: { text: string; color: string; position: Vec3; tilt: number }[] = [
  { text: "Next.js", color: "#c4b5fd", position: [0.56, 0.68, 0], tilt: 0.06 },
  { text: "TS", color: "#a5f3fc", position: [0.6, 0.53, 0], tilt: -0.1 },
  { text: "SQL", color: "#f0abfc", position: [0.55, 0.38, 0], tilt: 0.04 },
  { text: "C", color: "#c7d2fe", position: [0.59, 0.23, 0], tilt: -0.06 },
  { text: "C#", color: "#ddd6fe", position: [-0.57, 0.68, 0], tilt: -0.05 },
  { text: "C++", color: "#a7f3d0", position: [-0.6, 0.53, 0], tilt: 0.08 },
  { text: "Godot", color: "#bfdbfe", position: [-0.56, 0.38, 0], tilt: -0.03 },
];

export function StickyNotes() {
  const textures = useMemo(() => STICKIES.map((s) => stickyTexture(s.text, s.color)), []);
  const paper = useMemo(() => {
    const g = new THREE.PlaneGeometry(0.13, 0.13, 5, 8);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const t = (0.065 - p.getY(i)) / 0.13; p.setZ(i, Math.pow(t, 3) * 0.014); }
    g.computeVertexNormals(); return g;
  }, []);
  useEffect(() => () => textures.forEach((t) => t.dispose()), [textures]);
  return <group position={[0, 0, 0.029]}>{STICKIES.map((s, i) => (
    <mesh key={s.text} position={s.position} rotation-z={s.tilt} geometry={paper} dispose={null}><meshStandardMaterial map={textures[i]} side={THREE.DoubleSide} roughness={0.9} /></mesh>
  ))}</group>;
}

/** Physical keycaps share a single instanced draw; their legends share one texture. */
export function Keyboard() {
  const keys = useRef<THREE.InstancedMesh>(null!);
  const geometry = useMemo(() => new RoundedBoxGeometry(1, 1, 1, 1, 0.12), []);
  const legends = useMemo(() => keyboardLegends(), []);
  useEffect(() => () => legends.dispose(), [legends]);
  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    KEYCAPS.forEach((key, i) => {
      dummy.position.set(key.x, 0.041, key.z);
      dummy.scale.set(key.width, 0.021, key.depth);
      dummy.updateMatrix(); keys.current.setMatrixAt(i, dummy.matrix);
      keys.current.setColorAt(i, color.set(key.accent ? "#655075" : "#30303b"));
    });
    keys.current.instanceMatrix.needsUpdate = true;
    keys.current.instanceColor!.needsUpdate = true;
    keys.current.computeBoundingSphere();
  }, [geometry]);
  return (
    <group>
      <BeveledBox position-y={0.016} size={[0.87, 0.032, 0.29]} radius={0.01} color="#191a23" />
      <BeveledBox position-y={0.031} size={[0.837, 0.005, 0.256]} radius={0.002}>
        <meshStandardMaterial color="#221e2c" emissive="#8843bb" emissiveIntensity={0.12} roughness={0.5} />
      </BeveledBox>
      <instancedMesh ref={keys} args={[geometry, undefined, KEYCAPS.length]}><meshStandardMaterial roughness={0.6} /></instancedMesh>
      <mesh position-y={0.052} rotation-x={-Math.PI / 2} userData={{ receiveOnly: true }}>
        <planeGeometry args={[0.82, 0.23]} /><meshStandardMaterial map={legends} transparent depthWrite={false} emissiveMap={legends} emissive="#ffffff" emissiveIntensity={0.35} roughness={0.6} />
      </mesh>
      <BeveledBox position={[0, 0.014, 0.197]} size={[0.85, 0.028, 0.085]} radius={0.012} color="#25232e" roughness={0.92} />
      <BeveledBox position={[0, 0.017, 0.238]} size={[0.79, 0.002, 0.001]} color="#64586d" />
      <Cable points={[[0.15, 0.018, -0.145], [0.15, 0.009, -0.19], [0.29, 0.008, -0.23], [0.31, 0.006, -0.38]]} radius={0.003} />
    </group>
  );
}

export function Laptop({ screen }: { screen: THREE.Texture }) {
  const deck = useMemo(() => laptopDeckTexture(), []);
  useEffect(() => () => deck.dispose(), [deck]);
  return (
    <group>
      <BeveledBox position-y={0.012} size={[0.5, 0.024, 0.34]} radius={0.008} color="#53515e" metalness={0.6} roughness={0.38} />
      <mesh position={[0, 0.0245, 0]} rotation-x={-Math.PI / 2}><planeGeometry args={[0.482, 0.317]} /><meshStandardMaterial map={deck} metalness={0.15} roughness={0.6} /></mesh>
      {[-1, 1].map((side) => <mesh key={side} position={[side * 0.16, 0.027, -0.153]} rotation-z={Math.PI / 2}><cylinderGeometry args={[0.013, 0.013, 0.064, 16]} /><meshStandardMaterial color="#6a6572" metalness={0.65} roughness={0.3} /></mesh>)}
      {[-0.07, -0.025, 0.033].map((z, i) => <BeveledBox key={z} position={[-0.2505, 0.013, z]} size={[0.001, 0.008, i === 0 ? 0.023 : 0.015]} radius={0.0004} color="#10121a" />)}
      <BeveledBox position={[0, 0.02, 0.17]} size={[0.064, 0.003, 0.002]} color="#24232e" />
      <group position={[0, 0.025, -0.17]} rotation-x={-0.22}>
        <BeveledBox position-y={0.165} size={[0.5, 0.33, 0.014]} radius={0.007} color="#393744" metalness={0.5} roughness={0.35} />
        <BeveledBox position={[0, 0.166, 0.007]} size={[0.48, 0.31, 0.002]} radius={0.001} color="#080b13" />
        <mesh position={[0, 0.17, 0.0085]}><planeGeometry args={[0.462, 0.288]} /><meshBasicMaterial map={screen} toneMapped={false} /></mesh>
        <mesh position={[0, 0.319, 0.0087]}><circleGeometry args={[0.0026, 12]} /><meshStandardMaterial color="#507487" metalness={0.45} roughness={0.18} /></mesh>
        <BeveledBox position={[0, 0.012, 0.0085]} size={[0.052, 0.002, 0.001]} color="#8d849b" />
      </group>
    </group>
  );
}

export function LaptopOnStand() {
  const screen = useMemo(() => projectsScreenTexture(), []);
  useEffect(() => () => screen.dispose(), [screen]);
  return (
    <group>
      {[-1, 1].map((side) => (
        <group key={side} position-x={side * 0.237}>
          <BeveledBox position-y={0.112} size={[0.022, 0.224, 0.27]} radius={0.004} color={METAL} metalness={0.7} roughness={0.3} />
          <BeveledBox position-y={0.007} size={[0.037, 0.014, 0.29]} color="#20212a" />
        </group>
      ))}
      <group position-y={0.22} rotation-x={0.08}>
        <BeveledBox position-y={0.006} size={[0.52, 0.012, 0.34]} radius={0.003} color="#585461" metalness={0.65} roughness={0.35} />
        {[-1, 1].map((side) => <BeveledBox key={side} position={[side * 0.19, 0.018, 0.16]} size={[0.052, 0.024, 0.013]} radius={0.005} color="#23232e" />)}
        <group position-y={0.014}><Laptop screen={screen} /></group>
      </group>
    </group>
  );
}

export function RubberDuck({ scale = 0.1, color = "#ffd23f" }: { scale?: number; color?: string }) {
  const { body, details } = duckGeometries();
  return <group position-y={DUCK_BASE_OFFSET * scale} scale={scale} dispose={null}>
    <mesh geometry={body}><meshStandardMaterial color={color} roughness={0.32} /></mesh>
    <mesh geometry={details}><meshStandardMaterial vertexColors roughness={0.38} /></mesh>
  </group>;
}


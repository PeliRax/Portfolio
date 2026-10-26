"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { colorGeometry, mergeParts } from "./model-parts";

const CLEAR = { shadowless: true };

function limeGeometry() {
  const parts = [colorGeometry(new THREE.CylinderGeometry(0.0175, 0.0175, 0.003, 40), "#578347")];
  for (const side of [-1, 1]) {
    parts.push(colorGeometry(new THREE.CircleGeometry(0.0159, 40).rotateX(-side * Math.PI / 2).translate(0, side * 0.0016, 0), "#c9d59d"));
    for (let i = 0; i < 7; i++) {
      const segment = new THREE.RingGeometry(0.0018, 0.0142, 8, 1, i * Math.PI * 2 / 7 + 0.045, Math.PI * 2 / 7 - 0.09);
      segment.rotateX(-side * Math.PI / 2).translate(0, side * 0.00172, 0);
      parts.push(colorGeometry(segment, i % 2 ? "#91ad63" : "#aac278"));
    }
  }
  return mergeParts(parts);
}

/** Ordered convex surfaces avoid self-sorting artifacts in the clear tumbler. */
export function WaterGlass() {
  const lime = useMemo(limeGeometry, []);
  return (
    <group name="water-glass">
      {/* An opaque coaster grounds the glass; clear surfaces do not cast solid shadows. */}
      <mesh position-y={0.002}><cylinderGeometry args={[0.051, 0.051, 0.004, 48]} /><meshStandardMaterial color="#55434c" roughness={0.95} /></mesh>
      <group position-y={0.004}>
        {/* One open outer wall, drawn back-to-front around a single water volume. */}
        <mesh position-y={0.074} userData={CLEAR} renderOrder={10}>
          <cylinderGeometry args={[0.045, 0.038, 0.136, 64, 1, true]} />
          <meshPhysicalMaterial color="#cddde9" transparent opacity={0.12} roughness={0.13} clearcoat={1} side={THREE.BackSide} depthWrite={false} />
        </mesh>
        <mesh position-y={0.006} userData={CLEAR} renderOrder={11}>
          <cylinderGeometry args={[0.038, 0.037, 0.008, 48]} />
          <meshPhysicalMaterial color="#cedde6" transparent opacity={0.28} roughness={0.15} depthWrite={false} />
        </mesh>
        {/* Bottom is above the base; the widest liquid radius stays inside the inner wall. */}
        <mesh position-y={0.061} userData={CLEAR} renderOrder={20}>
          <cylinderGeometry args={[0.0402, 0.0356, 0.096, 64]} />
          <meshPhysicalMaterial color="#c1dbdf" transparent opacity={0.19} roughness={0.12} clearcoat={0.5} depthWrite={false} />
        </mesh>
        <mesh position-y={0.1092} rotation-x={Math.PI / 2} userData={CLEAR} renderOrder={21}>
          <torusGeometry args={[0.0398, 0.00035, 6, 64]} />
          <meshBasicMaterial color="#d0e3e8" transparent opacity={0.28} depthWrite={false} />
        </mesh>
        {/* Small, separated slices have clearance from the floor, wall, and waterline. */}
        <mesh geometry={lime} position={[-0.006, 0.038, -0.003]} rotation={[1.03, 0.24, -0.4]}><meshStandardMaterial vertexColors roughness={0.7} /></mesh>
        <mesh geometry={lime} position={[0.007, 0.082, 0.004]} rotation={[1.31, -0.2, 0.5]}><meshStandardMaterial vertexColors roughness={0.7} /></mesh>
        <mesh position-y={0.074} userData={CLEAR} renderOrder={30}>
          <cylinderGeometry args={[0.045, 0.038, 0.136, 64, 1, true]} />
          <meshPhysicalMaterial color="#d7e5ed" transparent opacity={0.15} roughness={0.1} clearcoat={1} side={THREE.FrontSide} depthWrite={false} />
        </mesh>
        <mesh position-y={0.142} rotation-x={Math.PI / 2} userData={CLEAR} renderOrder={31}>
          <torusGeometry args={[0.0438, 0.0012, 10, 64]} />
          <meshStandardMaterial color="#e2edf0" transparent opacity={0.65} roughness={0.18} depthWrite={false} />
        </mesh>
        <mesh position-y={0.01} rotation-x={Math.PI / 2} userData={CLEAR} renderOrder={31}>
          <torusGeometry args={[0.0374, 0.001, 8, 64]} />
          <meshStandardMaterial color="#d1dfe8" transparent opacity={0.38} roughness={0.22} depthWrite={false} />
        </mesh>
      </group>
    </group>
  );
}

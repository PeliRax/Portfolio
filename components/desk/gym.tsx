"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { canvasTexture, seeded } from "./textures";
import { LiftingBelt, ResistanceBand } from "./gym-accessories";
import { mergeParts } from "./model-parts";

const RUBBER = "#353640";
const STEEL = "#a5adb9";

function weightLabel(value: string, plate = false) {
  const { ctx, texture } = canvasTexture(256, 256);
  ctx.fillStyle = plate ? "#30313a" : "#33343d";
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = "#757681";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(128, 128, 113, 0, Math.PI * 2);
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = "#dadce2";
  ctx.font = `bold ${plate ? 40 : 76}px sans-serif`;
  ctx.fillText(value, 128, plate ? 65 : 145);
  ctx.font = "bold 23px sans-serif";
  ctx.fillStyle = "#aaaab9";
  ctx.fillText("LB", 128, plate ? 214 : 184);
  if (plate) {
    ctx.font = "14px sans-serif";
    ctx.fillText("STANDARD", 128, 88);
    // Leave the actual bore open, not a painted silver dot.
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(128, 128, 24, 0, Math.PI * 2);
    ctx.fill();
  }
  texture.needsUpdate = true;
  return texture;
}

function Dumbbell({ label }: { label: THREE.Texture }) {
  const grip = useMemo(() => mergeParts(Array.from({ length: 13 }, (_, i) =>
    new THREE.TorusGeometry(0.018, 0.0015, 4, 12).rotateY(Math.PI / 2).translate((i - 6) * 0.011, 0, 0),
  )), []);
  return (
    <group position-y={0.105}>
      <mesh rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.018, 0.018, 0.38, 16]} />
        <meshStandardMaterial color={STEEL} metalness={0.8} roughness={0.3} />
      </mesh>
      {/* Closely spaced grip rings catch the light like machined knurling. */}
      <mesh geometry={grip}>
        <meshStandardMaterial color="#59606d" metalness={0.65} roughness={0.45} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} position-x={side * 0.164} rotation-z={-side * Math.PI / 2}>
          <mesh>
            <cylinderGeometry args={[0.115, 0.115, 0.07, 6]} />
            <meshStandardMaterial color={RUBBER} roughness={0.82} />
          </mesh>
          <mesh position-y={0.045}>
            <cylinderGeometry args={[0.096, 0.115, 0.02, 6]} />
            <meshStandardMaterial color="#41424c" roughness={0.78} />
          </mesh>
          <mesh position-y={-0.045}>
            <cylinderGeometry args={[0.115, 0.096, 0.02, 6]} />
            <meshStandardMaterial color={RUBBER} roughness={0.82} />
          </mesh>
          <mesh position-y={0.0555} rotation-x={-Math.PI / 2}>
            <circleGeometry args={[0.079, 24]} />
            <meshStandardMaterial map={label} roughness={0.85} />
          </mesh>
          <mesh position-y={-0.06}>
            <cylinderGeometry args={[0.028, 0.028, 0.015, 16]} />
            <meshStandardMaterial color={STEEL} metalness={0.75} roughness={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Plate({ geometry, label }: { geometry: THREE.BufferGeometry; label: THREE.Texture }) {
  return (
    <group position-y={0.302}>
      <mesh geometry={geometry}>
        <meshStandardMaterial color={RUBBER} roughness={0.75} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} position-z={side * 0.034} rotation-y={side < 0 ? Math.PI : 0}>
          <mesh>
            <ringGeometry args={[0.055, 0.269, 64]} />
            <meshStandardMaterial map={label} transparent roughness={0.85} />
          </mesh>
          <mesh position-z={0.003}>
            <torusGeometry args={[0.284, 0.008, 6, 64]} />
            <meshStandardMaterial color="#565760" roughness={0.65} />
          </mesh>
          <mesh position-z={0.004}>
            <ringGeometry args={[0.039, 0.057, 32]} />
            <meshStandardMaterial color={STEEL} metalness={0.8} roughness={0.25} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Detailed equipment with room for a full-size belt and the existing hidden ducks. */
export function GymCorner() {
  const assets = useMemo(() => {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, 0.295, 0, Math.PI * 2, false);
    const hole = new THREE.Path();
    hole.absarc(0, 0, 0.039, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    const plate = new THREE.ExtrudeGeometry(shape, { depth: 0.052, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: 0.005, bevelThickness: 0.006, curveSegments: 32 });
    plate.translate(0, 0, -0.026);
    const { ctx, texture: mat } = canvasTexture(512, 512);
    ctx.fillStyle = "#20212a";
    ctx.fillRect(0, 0, 512, 512);
    const rand = seeded(31);
    for (let i = 0; i < 5500; i++) {
      ctx.fillStyle = rand() < 0.5 ? "#2b2c35" : "#191a22";
      ctx.fillRect(rand() * 512, rand() * 512, 1.5, 1.5);
    }
    ctx.strokeStyle = "#74608f";
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.strokeRect(12, 12, 488, 488);
    mat.needsUpdate = true;
    return { plate, mat, dumbbellLabel: weightLabel("25"), plateLabel: weightLabel("45", true) };
  }, []);
  useEffect(() => () => Object.values(assets).forEach((asset) => asset.dispose()), [assets]);

  return (
    <group name="gym-equipment">
      <mesh position={[0.28, 0.006, 0]}>
        <boxGeometry args={[1.84, 0.012, 1.0]} />
        <meshStandardMaterial color="#16161d" roughness={0.95} />
      </mesh>
      <mesh position={[0.28, 0.0125, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[1.84, 1.0]} />
        <meshStandardMaterial map={assets.mat} roughness={0.95} />
      </mesh>
      <mesh position={[0.28, 0.008, 0.501]}>
        <boxGeometry args={[1.79, 0.008, 0.003]} />
        <meshStandardMaterial color="#80609c" />
      </mesh>
      <group position={[-0.17, 0.013, 0.015]} rotation-y={0.45}>
        <Dumbbell label={assets.dumbbellLabel} />
      </group>
      <group position={[0.035, 0.013, 0.28]} rotation-y={0.12}>
        <Dumbbell label={assets.dumbbellLabel} />
      </group>
      <group position={[0.28, 0.013, -0.39]} rotation-x={-0.12}>
        <Plate geometry={assets.plate} label={assets.plateLabel} />
      </group>
      <group position={[0.43, 0.013, -0.29]} rotation={[-0.18, -0.16, 0]}>
        <Plate geometry={assets.plate} label={assets.plateLabel} />
      </group>
      {/* Shaker beside the dumbbells. */}
      <group position={[-0.45, 0.013, 0.25]}>
        <mesh position-y={0.101}>
          <cylinderGeometry args={[0.048, 0.036, 0.19, 32]} />
          <meshStandardMaterial color="#545067" roughness={0.4} metalness={0.1} />
        </mesh>
        <mesh position-y={0.017}>
          <cylinderGeometry args={[0.039, 0.038, 0.018, 24]} />
          <meshStandardMaterial color="#25232f" />
        </mesh>
        <mesh position-y={0.209}>
          <cylinderGeometry args={[0.05, 0.051, 0.027, 32]} />
          <meshStandardMaterial color="#7755af" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.236, 0.019]} rotation-x={0.12}>
          <boxGeometry args={[0.025, 0.024, 0.038]} />
          <meshStandardMaterial color="#a88bd3" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.22, -0.04]}>
          <torusGeometry args={[0.028, 0.005, 8, 20, Math.PI]} />
          <meshStandardMaterial color="#9c7bcd" />
        </mesh>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} position={[0.015, 0.053 + i * 0.026, 0.043]}>
            <boxGeometry args={[i % 2 ? 0.011 : 0.019, 0.002, 0.002]} />
            <meshStandardMaterial color="#c4bfdb" />
          </mesh>
        ))}
      </group>
      {/* Full-size coil, beside the dumbbells rather than intersecting them. */}
      <group position={[0.85, 0.081, 0.08]} rotation-y={-0.25}>
        <LiftingBelt />
      </group>
      {/* Wall-mounted pegs, flat resistance bands and a pair of wrist straps. */}
      <group position={[-0.26, 1.25, -0.48]}>
        <mesh>
          <boxGeometry args={[0.42, 0.065, 0.025]} />
          <meshStandardMaterial color="#393641" metalness={0.4} roughness={0.55} />
        </mesh>
        {[-0.14, 0, 0.14].map((x) => (
          <mesh key={x} position={[x, 0, 0.045]} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.009, 0.009, 0.08, 12]} />
            <meshStandardMaterial color={STEEL} metalness={0.6} roughness={0.35} />
          </mesh>
        ))}
        {[{ x: -0.14, color: "#8660b3", length: 0.53, lean: 1 }, { x: 0, color: "#438892", length: 0.44, lean: -0.87 }].map(({ x, color, length, lean }) => (
          <group key={x} position={[x, 0, 0.074]}>
            <ResistanceBand length={length} color={color} lean={lean} />
          </group>
        ))}
        {[-1, 1].map((side) => (
          <group key={side} position={[0.14 + side * 0.017, -0.13, 0.07]} rotation-z={side * 0.12}>
            <mesh>
              <boxGeometry args={[0.028, 0.25, 0.007]} />
              <meshStandardMaterial color="#555360" roughness={1} />
            </mesh>
            <mesh position={[0, -0.09, 0.005]}>
              <boxGeometry args={[0.022, 0.025, 0.002]} />
              <meshStandardMaterial color="#9a7bce" />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

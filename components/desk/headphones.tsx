"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { BeveledBox, Cable } from "./model-parts";

function headband(inner: number, outer: number, depth: number, start: number) {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outer, start, Math.PI - start, false);
  shape.absarc(0, 0, inner, Math.PI - start, start, true);
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: true, bevelSize: 0.0015, bevelThickness: 0.0015,
    bevelSegments: 2, curveSegments: 36, steps: 1,
  });
  geometry.translate(0, 0, -depth / 2);
  return geometry;
}

/** A padded over-ear headset, resting on the saddle rather than through it. */
export function HeadphoneStand() {
  const shell = useMemo(() => headband(0.119, 0.126, 0.043, 0.06), []);
  const padding = useMemo(() => headband(0.109, 0.12, 0.038, 0.36), []);
  return (
    <group name="headphone-stand">
      <BeveledBox position-y={0.008} size={[0.135, 0.016, 0.14]} radius={0.007} color="#42434e" metalness={0.5} />
      <BeveledBox position={[0, 0.183, -0.018]} size={[0.013, 0.35, 0.021]} color="#65616e" metalness={0.7} />
      <BeveledBox position-y={0.365} size={[0.065, 0.023, 0.054]} radius={0.009} color="#32313a" roughness={0.85} />
      <group rotation-y={-0.28}>
        <mesh geometry={shell} position-y={0.27}><meshStandardMaterial color="#38363e" roughness={0.55} /></mesh>
        <mesh geometry={padding} position-y={0.27}><meshStandardMaterial color="#211f28" roughness={0.95} /></mesh>
        {[-1, 1].map((side) => (
          <group key={side}>
            {/* Forked metal yokes meet the swivel on each side of the cup. */}
            {[-1, 1].map((front) => (
              <Cable key={front} points={[
                [side * 0.122, 0.279, front * 0.017],
                [side * 0.127, 0.264, front * 0.031],
                [side * 0.128, 0.234, front * 0.047],
                [side * 0.119, 0.215, front * 0.047],
              ]} radius={0.0035} color="#974457" />
            ))}
            <group position={[side * 0.109, 0.212, 0]} rotation-y={side * Math.PI / 2}>
              <mesh rotation-x={Math.PI / 2} scale={[0.88, 1, 1.25]}>
                <cylinderGeometry args={[0.052, 0.048, 0.031, 40]} />
                <meshStandardMaterial color="#33313b" roughness={0.58} />
              </mesh>
              <BeveledBox position-z={0.017} size={[0.066, 0.091, 0.009]} radius={0.012} color="#45414a" roughness={0.5} />
              <mesh position-z={-0.029} scale={[0.86, 1.24, 1]}>
                <torusGeometry args={[0.038, 0.011, 12, 40]} />
                <meshStandardMaterial color="#24212a" roughness={0.98} />
              </mesh>
              <mesh position-z={-0.027} scale={[0.84, 1.22, 1]}>
                <circleGeometry args={[0.035, 32]} />
                <meshStandardMaterial color="#111219" roughness={1} side={THREE.DoubleSide} />
              </mesh>
              <BeveledBox position={[0, 0, 0.023]} rotation-z={-0.35} size={[0.003, 0.03, 0.002]} color="#b1a9b7" metalness={0.5} />
              {[-1, 1].map((front) => (
                <mesh key={front} position={[front * 0.044, 0, 0.002]} rotation-y={Math.PI / 2}>
                  <cylinderGeometry args={[0.006, 0.006, 0.005, 16]} />
                  <meshStandardMaterial color="#756874" metalness={0.6} roughness={0.35} />
                </mesh>
              ))}
            </group>
          </group>
        ))}
        <Cable points={[[0.128, 0.186, 0.025], [0.135, 0.162, 0.078], [0.096, 0.147, 0.141], [0.054, 0.154, 0.16]]} radius={0.003} color="#4b4652" />
        <mesh position={[0.05, 0.154, 0.162]} rotation-y={-0.8} scale={[1, 1, 1.7]}>
          <sphereGeometry args={[0.008, 16, 12]} />
          <meshStandardMaterial color="#23212b" roughness={1} />
        </mesh>
      </group>
    </group>
  );
}

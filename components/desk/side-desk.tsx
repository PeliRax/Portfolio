"use client";

import { useEffect, useMemo, useState } from "react";
import { Html, useCursor } from "@react-three/drei";
import { consoleScreenTexture, synthScreenTexture } from "./textures";
import { Laptop } from "./main-desk";
import { BeveledBox, Cable } from "./model-parts";
import { DRAG_SLOP } from "./look";

export function SynthLaptop() {
  const screen = useMemo(() => synthScreenTexture(), []);
  useEffect(() => () => screen.dispose(), [screen]);
  return <Laptop screen={screen} />;
}

/** A two-tone controller with separate grips, sticks, D-pad and face buttons. */
export function Controller() {
  return (
    <group rotation-y={0.35}>
      <BeveledBox position-y={0.027} size={[0.152, 0.032, 0.078]} radius={0.015} color="#534d5f" roughness={0.48} />
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 0.065, 0.022, 0.035]} rotation={[Math.PI / 2, 0, side * 0.34]}><capsuleGeometry args={[0.025, 0.045, 8, 20]} /><meshStandardMaterial color="#514959" roughness={0.6} /></mesh>
          <mesh position={[side * 0.043, 0.043, 0.025]}><cylinderGeometry args={[0.017, 0.018, 0.004, 24]} /><meshStandardMaterial color="#1b1922" /></mesh>
          <mesh position={[side * 0.043, 0.05, 0.025]}><cylinderGeometry args={[0.011, 0.009, 0.012, 20]} /><meshStandardMaterial color="#14131b" roughness={0.88} /></mesh>
          <mesh position={[side * 0.043, 0.056, 0.025]} rotation-x={-Math.PI / 2}><torusGeometry args={[0.0085, 0.0013, 6, 20]} /><meshStandardMaterial color="#68606e" /></mesh>
          <BeveledBox position={[side * 0.055, 0.032, -0.042]} size={[0.036, 0.014, 0.018]} radius={0.005} color="#24222c" />
          <BeveledBox position={[side * 0.055, 0.017, -0.05]} size={[0.035, 0.02, 0.019]} radius={0.008} color="#35303e" />
        </group>
      ))}
      <BeveledBox position={[0, 0.044, -0.014]} size={[0.058, 0.004, 0.035]} radius={0.006} color="#25222f" />
      <Cable points={[[-0.032, 0.047, 0.002], [-0.034, 0.047, -0.033], [0, 0.047, -0.035], [0.034, 0.047, -0.033], [0.032, 0.047, 0.002]]} radius={0.001} color="#a47bdb" />
      <BeveledBox position={[-0.056, 0.049, -0.013]} size={[0.026, 0.007, 0.008]} radius={0.002} color="#1c1b24" />
      <BeveledBox position={[-0.056, 0.049, -0.013]} size={[0.008, 0.007, 0.026]} radius={0.002} color="#1c1b24" />
      {[[-1, 0, "#b989d2"], [0, -1, "#82bfc0"], [1, 0, "#c78ca6"], [0, 1, "#96a7d5"]].map(([x, z, color], i) => (
        <group key={i} position={[0.056 + Number(x) * 0.011, 0.048, -0.013 + Number(z) * 0.011]}>
          <mesh><cylinderGeometry args={[0.0045, 0.005, 0.007, 14]} /><meshStandardMaterial color="#211f2c" /></mesh>
          <mesh position-y={0.0037} rotation-x={-Math.PI / 2}><ringGeometry args={[0.002, 0.0027, i === 1 ? 3 : i === 0 ? 4 : 16]} /><meshStandardMaterial color={String(color)} /></mesh>
        </group>
      ))}
      <mesh position={[0, 0.046, 0.018]}><cylinderGeometry args={[0.004, 0.004, 0.003, 16]} /><meshStandardMaterial color="#9b8cb1" metalness={0.4} /></mesh>
      <BeveledBox position={[0, 0.034, 0.046]} size={[0.015, 0.004, 0.002]} color="#0f1016" />
    </group>
  );
}

export function Console({ onPlay }: { onPlay: () => void }) {
  const screen = useMemo(() => consoleScreenTexture(), []);
  const [hovered, setHovered] = useState(false);
  useCursor(hovered);
  useEffect(() => () => screen.dispose(), [screen]);
  return (
    <group
      rotation-y={-0.4}
      onPointerOver={(event) => { event.stopPropagation(); setHovered(true); }}
      onPointerOut={() => setHovered(false)}
      onClick={(event) => {
        event.stopPropagation();
        if (event.delta <= DRAG_SLOP) { setHovered(false); onPlay(); }
      }}
    >
      {hovered && (
        <Html position={[0, 0.22, 0]} center zIndexRange={[10, 0]} style={{ pointerEvents: "none" }}>
          <span className="whitespace-nowrap rounded-full bg-black/80 px-3 py-1.5 text-xs font-medium text-[#f5d68a] ring-1 ring-white/15">Play Duck Runner</span>
        </Html>
      )}
      <BeveledBox position={[0, 0.028, -0.03]} rotation-x={0.55} size={[0.12, 0.053, 0.008]} color="#35303e" />
      <group rotation-x={-0.35}>
        <BeveledBox position-y={0.065} size={[0.205, 0.123, 0.018]} radius={0.006} color="#24232c" />
        <BeveledBox position={[0, 0.065, 0.009]} size={[0.191, 0.111, 0.002]} radius={0.001} color="#070910" />
        <mesh position={[0, 0.065, 0.0105]}><planeGeometry args={[0.174, 0.097]} /><meshBasicMaterial map={screen} toneMapped={false} /></mesh>
        {[-1, 1].map((side) => (
          <group key={side} position-x={side * 0.119}>
            <BeveledBox position-y={0.065} size={[0.034, 0.123, 0.024]} radius={0.012} color={side < 0 ? "#786496" : "#4c485f"} roughness={0.45} />
            <mesh position={[0, side < 0 ? 0.091 : 0.042, 0.017]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.009, 0.01, 0.008, 20]} /><meshStandardMaterial color="#15151d" roughness={0.8} /></mesh>
            <mesh position={[0, side < 0 ? 0.091 : 0.042, 0.022]}><torusGeometry args={[0.007, 0.001, 6, 20]} /><meshStandardMaterial color="#766d83" /></mesh>
            {[[0, 1], [1, 0], [0, -1], [-1, 0]].map(([x, y], i) => (
              <mesh key={i} position={[x * 0.007, (side < 0 ? 0.048 : 0.086) + y * 0.007, 0.014]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.0029, 0.003, 0.004, 12]} /><meshStandardMaterial color="#d1c6e0" /></mesh>
            ))}
            <BeveledBox position={[0, 0.121, -0.002]} size={[0.027, 0.01, 0.019]} radius={0.004} color="#2d293a" />
            <BeveledBox position={[0, 0.014, 0.013]} size={[0.007, 0.007, 0.002]} color="#25232e" />
          </group>
        ))}
        {[-0.064, -0.05, -0.036, -0.022, -0.008, 0.006].map((x) => <BeveledBox key={x} position={[x, 0.126, 0]} size={[0.007, 0.001, 0.008]} color="#0b0d14" />)}
      </group>
    </group>
  );
}

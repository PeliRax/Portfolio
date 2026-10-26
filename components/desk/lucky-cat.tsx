"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const GOLD = "#e7ba52";
const INK = "#30201c";

/** A small, rounded maneki-neko. Half the height of the original desk cat. */
export function LuckyCat() {
  const paw = useRef<THREE.Group>(null!);
  const eyes = useMemo(() => [-1, 1].map((side) => {
    const points = Array.from({ length: 13 }, (_, i) => {
      const t = i / 12;
      return new THREE.Vector3(side * 0.021 + (t - 0.5) * 0.021, 0.138 + Math.sin(t * Math.PI) * 0.007, 0.047);
    });
    return new THREE.CatmullRomCurve3(points);
  }), []);

  useFrame(({ clock }) => {
    paw.current.rotation.x = -0.16 + Math.sin(clock.elapsedTime * 2.3) * 0.24;
  });

  const gold = <meshStandardMaterial color={GOLD} metalness={0.62} roughness={0.25} />;
  return (
    <group scale={0.45} name="gold-lucky-cat">
      <mesh position-y={0.008} scale={[1, 1, 0.85]}>
        <cylinderGeometry args={[0.065, 0.068, 0.016, 32]} />
        <meshStandardMaterial color="#231d32" roughness={0.45} />
      </mesh>
      <mesh position-y={0.064} scale={[0.059, 0.063, 0.046]}>
        <sphereGeometry args={[1, 28, 20]} />
        {gold}
      </mesh>
      <mesh position={[0, 0.139, 0]} scale={[1.12, 0.91, 0.94]}>
        <sphereGeometry args={[0.05, 28, 20]} />
        {gold}
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 0.035, 0.18, -0.002]} rotation-z={-side * 0.25} scale={[1, 1, 0.65]}>
            <coneGeometry args={[0.019, 0.041, 4]} />
            {gold}
          </mesh>
          <mesh position={[side * 0.035, 0.182, 0.01]} rotation-z={-side * 0.25} scale={[1, 1, 0.3]}>
            <coneGeometry args={[0.01, 0.022, 3]} />
            <meshStandardMaterial color="#b45858" roughness={0.6} />
          </mesh>
          <mesh position={[side * 0.036, 0.021, 0.033]} scale={[1, 0.65, 1.2]}>
            <sphereGeometry args={[0.022, 18, 12]} />
            {gold}
          </mesh>
          <mesh position={[side * 0.014, 0.122, 0.043]} scale={[1.3, 0.8, 0.48]}>
            <sphereGeometry args={[0.018, 18, 12]} />
            <meshStandardMaterial color="#f5d583" metalness={0.4} roughness={0.3} />
          </mesh>
          {[0, 1].map((i) => (
            <mesh key={i} position={[side * 0.038, 0.122 - i * 0.006, 0.034]} rotation-z={side * (0.2 + i * 0.3)}>
              <boxGeometry args={[0.013, 0.0018, 0.002]} />
              <meshStandardMaterial color={INK} />
            </mesh>
          ))}
        </group>
      ))}
      {eyes.map((curve, i) => (
        <mesh key={i}>
          <tubeGeometry args={[curve, 12, 0.0022, 6, false]} />
          <meshStandardMaterial color={INK} />
        </mesh>
      ))}
      <mesh position={[0, 0.128, 0.054]} rotation-z={Math.PI}>
        <coneGeometry args={[0.005, 0.006, 3]} />
        <meshStandardMaterial color="#a7434e" />
      </mesh>
      <mesh position={[0, 0.119, 0.052]}>
        <boxGeometry args={[0.002, 0.008, 0.002]} />
        <meshStandardMaterial color={INK} />
      </mesh>
      <mesh position-y={0.103} rotation-x={Math.PI / 2} scale={[1, 0.8, 1]}>
        <torusGeometry args={[0.04, 0.006, 8, 32]} />
        <meshStandardMaterial color="#a82f46" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.094, 0.043]}>
        <sphereGeometry args={[0.009, 16, 12]} />
        <meshStandardMaterial color="#ffe49a" metalness={0.7} roughness={0.2} />
      </mesh>
      {/* Oval koban coin, with an inset rim and embossed marks. */}
      <group position={[0.003, 0.052, 0.045]} rotation-z={-0.12}>
        <mesh scale={[0.025, 0.035, 0.006]}>
          <sphereGeometry args={[1, 24, 16]} />
          <meshStandardMaterial color="#f5d374" metalness={0.65} roughness={0.28} />
        </mesh>
        <mesh position-z={0.005} scale={[0.7, 1, 1]}>
          <torusGeometry args={[0.028, 0.0015, 6, 32]} />
          <meshStandardMaterial color="#947027" metalness={0.5} />
        </mesh>
        {[-0.014, 0, 0.014].map((y) => (
          <mesh key={y} position={[0, y, 0.007]} rotation-z={0.12}>
            <boxGeometry args={[0.018, 0.003, 0.001]} />
            <meshStandardMaterial color="#8c6425" />
          </mesh>
        ))}
      </group>
      <mesh position={[-0.038, 0.065, 0.035]} rotation-z={-0.65} scale={[1, 1.4, 1]}>
        <sphereGeometry args={[0.016, 18, 12]} />
        {gold}
      </mesh>
      <group ref={paw} position={[0.048, 0.1, 0]}>
        <mesh position-y={0.025}>
          <capsuleGeometry args={[0.014, 0.035, 6, 16]} />
          {gold}
        </mesh>
        <mesh position={[0, 0.046, 0.003]}>
          <sphereGeometry args={[0.018, 20, 14]} />
          {gold}
        </mesh>
        <mesh position={[0, 0.046, 0.019]} scale={[1, 1.2, 0.3]}>
          <sphereGeometry args={[0.008, 12, 8]} />
          <meshStandardMaterial color="#bd6260" />
        </mesh>
        {[-1, 0, 1].map((i) => (
          <mesh key={i} position={[i * 0.008, 0.058, 0.014]} scale={[1, 1, 0.4]}>
            <sphereGeometry args={[0.003, 8, 6]} />
            <meshStandardMaterial color="#bd6260" />
          </mesh>
        ))}
      </group>
    </group>
  );
}

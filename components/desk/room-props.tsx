"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { FRONT_WALL_Z, LEFT_WALL_X, RIGHT_WALL_X, WALL_Z, spots } from "./layout";
import { canvasTexture, seeded } from "./textures";
import { clockFaceTexture, surfaceTexture } from "./hardware-textures";
import { BeveledBox, colorGeometry, mergeParts } from "./model-parts";
import { texasHours } from "./time";
import { useSceneTick } from "./scene-activity";

const RECEIVE_ONLY = { receiveOnly: true };
const WALLS: { at: [number, number]; turn: number; color: string }[] = [
  { at: [0, WALL_Z], turn: 0, color: "#1c1c27" },
  { at: [LEFT_WALL_X, 0], turn: Math.PI / 2, color: "#191923" },
  { at: [RIGHT_WALL_X, 0], turn: -Math.PI / 2, color: "#191923" },
  { at: [0, FRONT_WALL_Z], turn: Math.PI, color: "#1c1c27" },
];

export function RoomShell() {
  const surfaces = useMemo(() => {
    const { ctx, texture: floor } = canvasTexture(1024, 1024);
    const rand = seeded(47);
    ctx.fillStyle = "#2c2b35"; ctx.fillRect(0, 0, 1024, 1024);
    for (let plank = 0; plank < 8; plank++) {
      ctx.fillStyle = plank % 2 ? "#2c2b36" : "#30303b";
      ctx.fillRect(plank * 128, 0, 127, 1024);
      ctx.fillStyle = "#181923"; ctx.fillRect(plank * 128, 0, 1.5, 1024);
      const end = (plank * 317) % 1024;
      ctx.fillRect(plank * 128, end, 128, 1.5);
      for (let i = 0; i < 220; i++) {
        ctx.fillStyle = `rgba(157,149,173,${rand() * 0.09})`;
        ctx.fillRect(plank * 128 + 3 + rand() * 122, rand() * 1024, 0.5, 30 + rand() * 200);
      }
    }
    floor.wrapS = floor.wrapT = THREE.RepeatWrapping; floor.repeat.set(6, 6);
    return { floor, rug: surfaceTexture("rug") };
  }, []);
  useEffect(() => () => Object.values(surfaces).forEach((t) => t.dispose()), [surfaces]);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} userData={RECEIVE_ONLY}><planeGeometry args={[30, 30]} /><meshStandardMaterial map={surfaces.floor} roughness={0.78} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.003, 0.55]} userData={RECEIVE_ONLY}><planeGeometry args={[3, 2.2]} /><meshStandardMaterial map={surfaces.rug} roughness={1} /></mesh>
      {WALLS.map(({ at: [x, z], turn, color }) => (
        <group key={turn} position={[x, 0, z]} rotation-y={turn}>
          <mesh position-y={5} userData={RECEIVE_ONLY}><planeGeometry args={[30, 10]} /><meshStandardMaterial color={color} roughness={0.95} /></mesh>
          <BeveledBox position={[0, 0.055, 0.013]} size={[30, 0.11, 0.026]} radius={0.004} color="#282631" userData={RECEIVE_ONLY} />
          <BeveledBox position={[0, 0.112, 0.016]} size={[30, 0.012, 0.033]} radius={0.004} color="#3a3444" userData={RECEIVE_ONLY} />
        </group>
      ))}
      <group position={[1.4, 0, FRONT_WALL_Z]} rotation-y={Math.PI}>
        <BeveledBox position={[0, 1.05, 0.015]} size={[1.02, 2.1, 0.03]} color="#12131b" userData={RECEIVE_ONLY} />
        <BeveledBox position={[0, 1.01, 0.035]} size={[0.87, 2.02, 0.036]} radius={0.006} color="#2e2a38" userData={RECEIVE_ONLY} />
        {[-1, 1].map((side) => <BeveledBox key={side} position={[side * 0.49, 1.06, 0.035]} size={[0.062, 2.12, 0.055]} color="#41384b" userData={RECEIVE_ONLY} />)}
        <BeveledBox position={[0, 2.09, 0.035]} size={[1.04, 0.065, 0.055]} color="#41384b" userData={RECEIVE_ONLY} />
        {[0.49, 1.49].map((y) => <BeveledBox key={y} position={[0, y, 0.055]} size={[0.64, 0.74, 0.007]} color="#25232f" userData={RECEIVE_ONLY} />)}
        <BeveledBox position={[-0.335, 1, 0.066]} size={[0.052, 0.16, 0.014]} color="#706979" metalness={0.7} />
        <BeveledBox position={[-0.29, 1.035, 0.09]} size={[0.1, 0.019, 0.025]} radius={0.009} color="#a7a0ad" metalness={0.75} roughness={0.25} />
      </group>
    </group>
  );
}

export function Plant() {
  const plant = useMemo(() => {
    const rand = seeded(8), leaves: THREE.BufferGeometry[] = [], stems: THREE.BufferGeometry[] = [], stones: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 11; i++) {
      const angle = i / 11 * Math.PI * 2, length = 0.13 + rand() * 0.11;
      const width = 0.013 + rand() * 0.012, bend = 0.015 + rand() * 0.045;
      const matrix = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0, angle, 0.15 + rand() * 0.7));
      matrix.setPosition(0, 0.095, 0);
      const vertices: number[] = [], indices: number[] = [];
      for (let row = 0; row <= 12; row++) {
        const t = row / 12;
        for (let col = -1; col <= 1; col++) vertices.push(col * Math.sin(t * Math.PI) * width, t * length, t * t * bend + (col === 0 ? Math.sin(t * Math.PI) * 0.003 : 0));
        if (row < 12) for (let col = 0; col < 2; col++) { const a = row * 3 + col; indices.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); }
      }
      const leaf = new THREE.BufferGeometry(); leaf.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3)); leaf.setIndex(indices); leaf.computeVertexNormals();
      // mergeParts expects the same attributes on every mesh.
      leaf.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(vertices.length / 3 * 2), 2));
      leaves.push(colorGeometry(leaf.applyMatrix4(matrix), ["#427d62", "#579574", "#326f56"][i % 3]));
      const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, length * 0.5, 0), new THREE.Vector3(0, length, bend));
      stems.push(colorGeometry(new THREE.TubeGeometry(curve, 10, 0.001, 4, false).applyMatrix4(matrix), "#a0b880"));
    }
    for (let i = 0; i < 18; i++) {
      const angle = rand() * Math.PI * 2, r = Math.sqrt(rand()) * 0.048;
      stones.push(colorGeometry(new THREE.SphereGeometry(0.003 + rand() * 0.003, 6, 4).scale(1, 0.5, 1).translate(Math.cos(angle) * r, 0.094, Math.sin(angle) * r), i % 2 ? "#928484" : "#584d58"));
    }
    return { leaves: mergeParts(leaves), stems: mergeParts(stems), stones: mergeParts(stones), pot: [[0.04, 0], [0.044, 0.005], [0.055, 0.085], [0.057, 0.1], [0.052, 0.102], [0.049, 0.092]].map(([x, y]) => new THREE.Vector2(x, y)) };
  }, []);
  return (
    <group position={spots.plant}>
      <mesh position-y={0.003}><cylinderGeometry args={[0.055, 0.053, 0.006, 32]} /><meshStandardMaterial color="#66506c" roughness={0.45} /></mesh>
      <mesh><latheGeometry args={[plant.pot, 32]} /><meshStandardMaterial color="#64526f" roughness={0.4} metalness={0.05} side={THREE.DoubleSide} /></mesh>
      <mesh position-y={0.097} rotation-x={Math.PI / 2}><torusGeometry args={[0.054, 0.003, 8, 32]} /><meshStandardMaterial color="#a18ba7" roughness={0.35} /></mesh>
      <mesh position-y={0.092} rotation-x={-Math.PI / 2}><circleGeometry args={[0.05, 24]} /><meshStandardMaterial color="#322932" roughness={1} /></mesh>
      <mesh geometry={plant.stones}><meshStandardMaterial vertexColors roughness={1} /></mesh>
      <mesh geometry={plant.leaves}><meshStandardMaterial vertexColors side={THREE.DoubleSide} roughness={0.65} /></mesh>
      <mesh geometry={plant.stems}><meshStandardMaterial vertexColors roughness={0.7} /></mesh>
    </group>
  );
}

export function WallClock() {
  useSceneTick(1000);
  const hourHand = useRef<THREE.Group>(null!), minuteHand = useRef<THREE.Group>(null!), secondHand = useRef<THREE.Group>(null!);
  const face = useMemo(() => clockFaceTexture(), []);
  useEffect(() => () => face.dispose(), [face]);
  useFrame(() => {
    const hours = texasHours();
    secondHand.current.rotation.z = -(Math.floor(hours * 3600) % 60) / 60 * Math.PI * 2;
    minuteHand.current.rotation.z = -((hours * 60) % 60) / 60 * Math.PI * 2;
    hourHand.current.rotation.z = -(hours % 12) / 12 * Math.PI * 2;
  });
  const hand = (length: number, width: number, color: string) => <BeveledBox position-y={length / 2 - 0.02} size={[width, length, 0.004]} radius={0.002} color={color} metalness={0.35} />;
  return (
    <group position={spots.clock}>
      <mesh position-z={0.023} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.21, 0.21, 0.046, 64]} /><meshStandardMaterial color="#34313f" metalness={0.6} roughness={0.3} /></mesh>
      <mesh position-z={0.048}><torusGeometry args={[0.196, 0.011, 10, 64]} /><meshStandardMaterial color="#817387" metalness={0.65} roughness={0.3} /></mesh>
      <mesh position-z={0.047}><circleGeometry args={[0.19, 64]} /><meshStandardMaterial map={face} roughness={0.75} /></mesh>
      <group ref={hourHand} position-z={0.051}>{hand(0.108, 0.011, "#39313f")}</group>
      <group ref={minuteHand} position-z={0.056}>{hand(0.151, 0.007, "#39313f")}</group>
      <group ref={secondHand} position-z={0.061}>{hand(0.172, 0.0025, "#865aab")}</group>
      <mesh position-z={0.065}><sphereGeometry args={[0.009, 16, 12]} /><meshStandardMaterial color="#a38eb7" metalness={0.65} roughness={0.25} /></mesh>
    </group>
  );
}

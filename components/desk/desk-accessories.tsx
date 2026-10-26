"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { BeveledBox, Cable, mergeParts } from "./model-parts";

function mousePoint(t: number, u: number, lift = 0) {
  const angle = (u - 0.5) * Math.PI;
  const taper = Math.pow(Math.max(0, Math.sin(Math.PI * t)), 0.43);
  const width = 0.043 * taper * (0.89 + 0.11 * t);
  const height = (0.023 + 0.02 * Math.exp(-Math.pow((t - 0.64) / 0.29, 2))) * taper;
  return new THREE.Vector3(
    Math.sin(angle) * width,
    0.012 + height * Math.pow(Math.max(0, Math.cos(angle)), 0.7) + lift,
    -0.072 + t * 0.146,
  );
}

/** Every panel follows the same surface, so buttons cannot poke through the shell. */
function mousePanel(t0: number, t1: number, u0: number, u1: number, lift = 0) {
  const positions: number[] = [], indices: number[] = [];
  const rows = 32, columns = 24;
  for (let row = 0; row <= rows; row++) {
    for (let column = 0; column <= columns; column++) {
      positions.push(...mousePoint(THREE.MathUtils.lerp(t0, t1, row / rows), THREE.MathUtils.lerp(u0, u1, column / columns), lift).toArray());
      if (row < rows && column < columns) {
        const a = row * (columns + 1) + column;
        indices.push(a, a + columns + 1, a + 1, a + 1, a + columns + 1, a + columns + 2);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function Mouse() {
  const parts = useMemo(() => {
    const outline = new THREE.Shape();
    for (let side = 0; side <= 1; side++) {
      for (let i = 0; i <= 48; i++) {
        const point = mousePoint(side ? 1 - i / 48 : i / 48, side);
        if (!side && !i) outline.moveTo(point.x, point.z);
        else outline.lineTo(point.x, point.z);
      }
    }
    outline.closePath();
    const base = new THREE.ExtrudeGeometry(outline, { depth: 0.007, bevelEnabled: true, bevelSize: 0.001, bevelThickness: 0.001, bevelSegments: 2, steps: 1 });
    base.rotateX(Math.PI / 2); base.translate(0, 0.0125, 0);
    const treads = mergeParts(Array.from({ length: 14 }, (_, i) => {
      const angle = i * Math.PI / 7;
      return new THREE.BoxGeometry(0.0086, 0.0008, 0.001).rotateX(angle).translate(0, Math.cos(angle) * 0.0086, Math.sin(angle) * 0.0086);
    }));
    return {
      base, treads, body: mousePanel(0, 1, 0, 1), palm: mousePanel(0.49, 0.985, 0.035, 0.965, 0.001),
      left: mousePanel(0.018, 0.478, 0.065, 0.458, 0.001),
      right: mousePanel(0.018, 0.478, 0.542, 0.935, 0.001),
    };
  }, []);
  const wheelY = mousePoint(0.29, 0.5).y - 0.001;
  return (
    <group name="sculpted-mouse">
      <BeveledBox position={[0.012, 0.002, 0.005]} size={[0.19, 0.004, 0.24]} radius={0.002} color="#272333" roughness={0.95} />
      <mesh geometry={parts.base}><meshStandardMaterial color="#12131c" roughness={0.72} /></mesh>
      <mesh geometry={parts.body}><meshStandardMaterial color="#24242d" roughness={0.8} /></mesh>
      <mesh geometry={parts.palm}><meshStandardMaterial color="#41404a" roughness={0.53} /></mesh>
      {[parts.left, parts.right].map((geometry, i) => <mesh key={i} geometry={geometry}><meshStandardMaterial color="#484650" roughness={0.48} /></mesh>)}
      <BeveledBox position={[0, wheelY - 0.004, -0.0297]} size={[0.012, 0.007, 0.027]} radius={0.003} color="#15151c" />
      <group position={[0, wheelY, -0.0297]}>
        <mesh rotation-z={Math.PI / 2}><cylinderGeometry args={[0.009, 0.009, 0.0085, 32]} /><meshStandardMaterial color="#171820" roughness={0.93} /></mesh>
        {[-1, 1].map((side) => <mesh key={side} position-x={side * 0.0044} rotation-y={Math.PI / 2}><circleGeometry args={[0.007, 24]} /><meshStandardMaterial color="#7f659e" side={THREE.DoubleSide} roughness={0.5} /></mesh>)}
        <mesh geometry={parts.treads}><meshStandardMaterial color="#514c58" roughness={0.8} /></mesh>
      </group>
      <BeveledBox position={[0, mousePoint(0.44, 0.5).y + 0.0008, -0.0078]} rotation-x={-0.18} size={[0.004, 0.002, 0.008]} radius={0.0006} color="#70647d" />
      {[-0.009, 0.012].map((z) => <BeveledBox key={z} position={[-0.037, 0.025, z]} rotation-z={-0.3} size={[0.004, 0.005, 0.016]} radius={0.001} color="#706b79" roughness={0.4} />)}
      <Cable points={[[-0.033, 0.012, 0.04], [-0.023, 0.012, 0.059], [0, 0.012, 0.072], [0.023, 0.012, 0.059], [0.033, 0.012, 0.04]]} radius={0.0007} color="#a180bc" />
    </group>
  );
}

function roundedLens(width: number, height: number, radius: number) {
  const shape = new THREE.Shape(), x = width / 2, y = height / 2;
  shape.moveTo(-x + radius, -y);
  shape.lineTo(x - radius, -y); shape.quadraticCurveTo(x, -y, x, -y + radius);
  shape.lineTo(x, y - radius); shape.quadraticCurveTo(x, y, x - radius, y);
  shape.lineTo(-x + radius, y); shape.quadraticCurveTo(-x, y, -x, y - radius);
  shape.lineTo(-x, -y + radius); shape.quadraticCurveTo(-x, -y, -x + radius, -y);
  shape.closePath();
  return shape;
}

export function Glasses() {
  const { frame, lens } = useMemo(() => {
    const outline = roundedLens(0.071, 0.049, 0.013);
    const opening = roundedLens(0.063, 0.041, 0.011);
    outline.holes.push(new THREE.Path(opening.getPoints(12).reverse()));
    const frame = new THREE.ExtrudeGeometry(outline, { depth: 0.0032, bevelEnabled: true, bevelSize: 0.0007, bevelThickness: 0.0007, bevelSegments: 2, curveSegments: 16, steps: 1 });
    frame.translate(0, 0, -0.0016);
    return { frame, lens: new THREE.ShapeGeometry(opening, 24) };
  }, []);
  return (
    <group name="folded-glasses" position-y={0.021} rotation={[-1.34, 0.12, -0.24]}>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position-x={side * 0.043} geometry={frame}><meshStandardMaterial color="#65515b" metalness={0.2} roughness={0.35} /></mesh>
          <mesh position={[side * 0.043, 0, 0.0004]} geometry={lens} userData={{ shadowless: true }} renderOrder={2}>
            <meshPhysicalMaterial color="#c8d9ec" transparent opacity={0.12} depthWrite={false} roughness={0.08} clearcoat={1} side={THREE.DoubleSide} />
          </mesh>
          <BeveledBox position={[side * 0.0805, 0.009, -0.001]} size={[0.006, 0.009, 0.005]} radius={0.001} color="#aaa0a8" metalness={0.75} roughness={0.3} />
          <mesh position={[side * 0.073, 0.013, 0.0025]}><sphereGeometry args={[0.0012, 10, 8]} /><meshStandardMaterial color="#c3b6b8" metalness={0.7} /></mesh>
          {/* Folded temples sit below the lenses, with separated tips. */}
          <Cable points={[[side * 0.082, 0.009, -0.003], [side * 0.079, 0.01, -0.011], [side * 0.016, side * 0.014, -0.012], [-side * 0.048, side * 0.014, -0.012], [-side * 0.061, side * 0.005, -0.011]]} radius={0.0018} color="#574750" />
          <Cable points={[[-side * 0.038, side * 0.014, -0.012], [-side * 0.053, side * 0.012, -0.012], [-side * 0.061, side * 0.005, -0.011]]} radius={0.0023} color="#3b303a" />
        </group>
      ))}
      <Cable points={[[-0.009, 0.005, 0], [-0.005, 0.010, 0.001], [0.005, 0.010, 0.001], [0.009, 0.005, 0]]} radius={0.0022} color="#7c646e" />
    </group>
  );
}

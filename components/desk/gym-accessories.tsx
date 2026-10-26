"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { BeveledBox } from "./model-parts";
import { canvasTexture, seeded } from "./textures";

type StrapSection = { center: THREE.Vector3; across: THREE.Vector3; normal: THREE.Vector3; width: number; thickness: number };

/** Sweep a rectangular strap: broad flat faces, thin edges, and no stretched tubes. */
function strapGeometry(sample: (t: number) => StrapSection, closed = false) {
  const positions: number[] = [], uvs: number[] = [], indices: number[] = [];
  const segments = 96;
  for (let i = 0; i <= segments; i++) {
    const { center, across, normal, width, thickness } = sample(i / segments);
    const corners = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([w, d]) => (
      center.clone().addScaledVector(across, w * width / 2).addScaledVector(normal, d * thickness / 2)
    ));
    for (let face = 0; face < 4; face++) {
      // Separate vertices keep the leather/rubber edge distinct from its face.
      positions.push(...corners[face].toArray(), ...corners[(face + 1) % 4].toArray());
      uvs.push(i / segments, 0, i / segments, 1);
      if (i < segments) {
        const a = i * 8 + face * 2;
        indices.push(a, a + 1, a + 8, a + 1, a + 9, a + 8);
      }
    }
  }
  if (!closed) {
    indices.push(0, 2, 4, 0, 4, 6);
    const end = segments * 8;
    indices.push(end, end + 4, end + 2, end, end + 6, end + 4);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function LiftingBelt() {
  const geometry = useMemo(() => strapGeometry((t) => {
    const angle = 0.18 + t * (Math.PI * 2 - 0.36);
    const endTaper = Math.min(1, Math.min(t, 1 - t) / 0.1);
    return {
      center: new THREE.Vector3(Math.sin(angle) * 0.285, 0, Math.cos(angle) * 0.285),
      across: new THREE.Vector3(0, 1, 0),
      normal: new THREE.Vector3(Math.sin(angle), 0, Math.cos(angle)),
      width: 0.079 + 0.054 * Math.sin(endTaper * Math.PI / 2), thickness: 0.009,
    };
  }), []);
  const leather = useMemo(() => {
    const { ctx, texture } = canvasTexture(1024, 256);
    ctx.fillStyle = "#5f4b50";
    ctx.fillRect(0, 0, 1024, 256);
    const random = seeded(91);
    for (let i = 0; i < 18000; i++) {
      ctx.fillStyle = random() > 0.5 ? "#69555a" : "#534247";
      ctx.fillRect(random() * 1024, random() * 256, 1.5, 1);
    }
    ctx.strokeStyle = "#aa8c7a";
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    for (const y of [15, 241]) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1024, y); ctx.stroke();
    }
    ctx.setLineDash([]);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = "#342b30";
      ctx.beginPath(); ctx.ellipse(28 + i * 17, 128, 3.3, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#897075"; ctx.lineWidth = 1; ctx.stroke();
    }
    texture.needsUpdate = true;
    return texture;
  }, []);
  useEffect(() => () => leather.dispose(), [leather]);
  return (
    <group name="lifting-belt">
      {/* 0.58 across, compared with the 0.60 diameter of the 45 lb plates. */}
      <mesh geometry={geometry}><meshStandardMaterial map={leather} roughness={0.86} /></mesh>
      <BeveledBox position={[-0.025, 0, 0.284]} size={[0.103, 0.074, 0.009]} radius={0.004} color="#5b464b" roughness={0.9} />
      <group position={[0, 0, 0.297]}>
        {[-1, 1].map((side) => (
          <group key={side}>
            <BeveledBox position-x={side * 0.046} size={[0.008, 0.086, 0.008]} radius={0.003} color="#aab0bb" metalness={0.82} roughness={0.25} />
            <BeveledBox position-y={side * 0.039} size={[0.093, 0.008, 0.008]} radius={0.003} color="#aab0bb" metalness={0.82} roughness={0.25} />
            <BeveledBox position={[0.001, side * 0.014, 0.004]} size={[0.088, 0.004, 0.004]} radius={0.001} color="#c3c4cd" metalness={0.8} roughness={0.25} />
          </group>
        ))}
      </group>
      <BeveledBox position={[0.078, 0, 0.275]} rotation-y={0.27} size={[0.016, 0.091, 0.016]} radius={0.003} color="#3d3037" roughness={0.95} />
    </group>
  );
}

export function ResistanceBand({ length, color, lean = 1 }: { length: number; color: string; lean?: number }) {
  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      [0, 0.009, 0], [0.017, -0.018, 0.002], [0.021, -0.2, 0.001],
      [0.043, -0.7, 0.006], [0.032, -0.95, 0.012], [0, -1, 0.014],
      [-0.036, -0.95, 0.011], [-0.045, -0.72, 0.003], [-0.025, -0.22, -0.003], [-0.017, -0.018, 0],
    ].map(([x, y, z]) => new THREE.Vector3(x * lean, y * length, z)), true, "centripetal");
    return strapGeometry((t) => {
      const tangent = curve.getTangentAt(t).normalize();
      const across = new THREE.Vector3(-tangent.y, tangent.x, 0).normalize();
      across.applyAxisAngle(tangent, Math.sin(t * Math.PI * 2) * 0.3);
      return { center: curve.getPointAt(t), across, normal: tangent.clone().cross(across).normalize(), width: 0.018, thickness: 0.003 };
    }, true);
  }, [length, lean]);
  return <mesh name="flat-resistance-band" geometry={geometry} userData={{ shadowless: true }}>
    <meshStandardMaterial color={color} roughness={0.82} />
  </mesh>;
}

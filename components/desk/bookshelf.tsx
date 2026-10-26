"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { canvasTexture, seeded } from "./textures";
import { BeveledBox, colorGeometry, mergeParts, RoundedBoxGeometry } from "./model-parts";

const SHELF = { width: 0.95, height: 1.42, depth: 0.34 };
// Preserve the gaps and heights used by the hidden ducks.
const ROWS = [{ y: 0.04, from: -0.42, to: 0.18 }, { y: 0.5, from: -0.42, to: 0.1 }, { y: 0.96, from: -0.2, to: 0.42 }];
const COLORS = ["#51456e", "#635580", "#394e6c", "#546775", "#46665c", "#646075", "#84729c", "#b2aaba"];
const TITLES = ["WORLD RELIGIONS", "THE GIVER", "CLEAN CODE", "ASTROPHYSICS", "MATHEMATICS", "PHILOSOPHY", "ALGORITHMS", "SACRED TEXTS", "SYSTEM DESIGN", "THE UNIVERSE", "SOFTWARE DESIGN", "COMPARATIVE RELIGION"];

/** Covers, paper blocks and foil spine details are merged into three draws. */
export function Bookshelf() {
  const books = useMemo(() => {
    const rand = seeded(13), colorRand = seeded(5);
    const covers: THREE.BufferGeometry[] = [], pages: THREE.BufferGeometry[] = [], spines: THREE.BufferGeometry[] = [];
    const { ctx, texture } = canvasTexture(1024, 2048);
    let index = 0;
    for (const row of ROWS) {
      let x = row.from;
      while (x < row.to - 0.04) {
        const w = Math.min(0.035 + rand() * 0.05, row.to - x);
        const h = 0.26 + rand() * 0.13, d = 0.22 + rand() * 0.06;
        const tilt = x + w >= row.to - 0.04 && row.to < 0.4 ? -0.17 : 0;
        const color = COLORS[Math.floor(colorRand() * COLORS.length)];
        const matrix = new THREE.Matrix4().compose(new THREE.Vector3(x + w / 2, row.y + 0.0125 + h / 2, SHELF.depth / 2), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, tilt)), new THREE.Vector3(1, 1, 1));
        for (const side of [-1, 1]) covers.push(colorGeometry(new RoundedBoxGeometry(0.004, h, d, 1, 0.001).translate(side * (w / 2 - 0.002), 0, 0).applyMatrix4(matrix), color));
        covers.push(colorGeometry(new RoundedBoxGeometry(w, h, 0.012, 2, 0.005).translate(0, 0, d / 2 - 0.006).applyMatrix4(matrix), color));
        pages.push(colorGeometry(new THREE.BoxGeometry(w - 0.01, h - 0.012, d - 0.016).translate(0, 0, -0.002).applyMatrix4(matrix), "#b6b0be"));
        // Subtle page layers visible at the top and side.
        for (let s = 1; s < 4; s++) pages.push(colorGeometry(new THREE.BoxGeometry(0.001, h - 0.014, d - 0.014).translate(-w / 2 + 0.005 + (w - 0.01) * s / 4, 0, -0.002).applyMatrix4(matrix), "#85818e"));
        const col = index % 4, r = Math.floor(index / 4);
        const sx = col * 256, sy = r * 256;
        ctx.fillStyle = color; ctx.fillRect(sx, sy, 256, 256);
        ctx.fillStyle = "#cfc1d3";
        ctx.fillRect(sx + 25, sy + 15, 206, 2); ctx.fillRect(sx + 25, sy + 239, 206, 2);
        ctx.save(); ctx.translate(sx + 128, sy + 128); ctx.rotate(-Math.PI / 2);
        // Compensate for a narrow physical spine so lettering stays proportionate.
        ctx.scale(1, h / w);
        ctx.font = "16px Georgia, serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(TITLES[index % TITLES.length], 0, 0, 192); ctx.restore();
        ctx.fillStyle = "#cfc1d3"; ctx.beginPath(); ctx.arc(sx + 128, sy + 218, 9, 0, Math.PI * 2); ctx.fill();
        const face = new THREE.PlaneGeometry(w - 0.004, h - 0.005);
        const uv = face.attributes.uv;
        for (let i = 0; i < uv.count; i++) uv.setXY(i, (col + uv.getX(i)) / 4, 1 - (r + 1 - uv.getY(i)) / 8);
        face.translate(0, 0, d / 2 + 0.0003).applyMatrix4(matrix); spines.push(face);
        x += w + 0.004; index++;
      }
    }
    return { covers: mergeParts(covers), pages: mergeParts(pages), spines: mergeParts(spines), texture };
  }, []);
  useEffect(() => () => Object.values(books).forEach((item) => item.dispose()), [books]);
  const { width, height, depth } = SHELF;
  return (
    <group>
      {[-1, 1].map((side) => <BeveledBox key={side} position={[side * (width / 2 - 0.015), height / 2, depth / 2]} size={[0.03, height, depth]} radius={0.006} color="#34313e" roughness={0.65} />)}
      <BeveledBox position={[0, height / 2, 0.006]} size={[width, height, 0.012]} color="#1b1b25" />
      <BeveledBox position={[0, height, depth / 2]} size={[width, 0.03, depth]} radius={0.006} color="#393440" />
      {ROWS.map((row) => <BeveledBox key={row.y} position={[0, row.y, depth / 2]} size={[width - 0.06, 0.025, depth - 0.02]} radius={0.005} color="#3b3545" />)}
      {[...ROWS.slice(1).map((row) => row.y), height].map((y) => (
        <group key={y}>
          <BeveledBox position={[0, y - 0.015, depth - 0.023]} size={[width - 0.1, 0.012, 0.022]} color="#1b1b23" />
          <mesh position={[0, y - 0.022, depth - 0.02]}><boxGeometry args={[width - 0.12, 0.004, 0.012]} /><meshBasicMaterial color="#b585ed" toneMapped={false} /></mesh>
          {[-1, 1].map((side) => <BeveledBox key={side} position={[side * (width / 2 - 0.04), y - 0.03, depth / 2]} size={[0.013, 0.008, 0.026]} color="#8b7e99" metalness={0.6} />)}
        </group>
      ))}
      <mesh geometry={books.covers}><meshStandardMaterial vertexColors roughness={0.7} /></mesh>
      <mesh geometry={books.pages}><meshStandardMaterial vertexColors roughness={0.95} /></mesh>
      <mesh geometry={books.spines}><meshStandardMaterial map={books.texture} roughness={0.65} /></mesh>
      <pointLight position={[0, 0.85, depth + 0.35]} color="#b794f6" intensity={1.2} distance={1.8} decay={1.5} />
    </group>
  );
}

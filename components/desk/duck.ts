import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

function paintVertices(geometry: THREE.BufferGeometry, hex: string) {
  const color = new THREE.Color(hex);
  const count = geometry.attributes.position.count;
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) color.toArray(colors, i * 3);
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return geometry;
}

let cache: { body: THREE.BufferGeometry; details: THREE.BufferGeometry } | null = null;

/** Smooth molded ducks. The shared two-part geometry keeps the hunt instanced. */
export function duckGeometries() {
  if (cache) return cache;
  const body = new THREE.SphereGeometry(1, 28, 20).scale(1.18, 0.85, 0.88);
  const neck = new THREE.SphereGeometry(0.47, 24, 16).scale(0.95, 1.25, 1).translate(0.53, 0.53, 0);
  const head = new THREE.SphereGeometry(0.55, 28, 20).scale(1, 1, 0.96).translate(0.64, 0.95, 0);
  const tail = new THREE.SphereGeometry(1, 20, 14).scale(0.5, 0.22, 0.4).rotateZ(-0.45).translate(-1.0, 0.34, 0);
  const wings = [-1, 1].map((side) => new THREE.SphereGeometry(1, 24, 16).scale(0.64, 0.32, 0.16).rotateZ(-0.18).translate(-0.18, 0.12, side * 0.77));
  const topBill = paintVertices(new THREE.SphereGeometry(1, 24, 14).scale(0.43, 0.095, 0.29).translate(1.14, 0.87, 0), "#f39b37");
  const bottomBill = paintVertices(new THREE.SphereGeometry(1, 24, 12).scale(0.37, 0.047, 0.255).translate(1.15, 0.797, 0), "#d86a24");
  const details = [topBill, bottomBill];
  for (const side of [-1, 1]) {
    details.push(
      paintVertices(new THREE.SphereGeometry(0.072, 16, 12).scale(0.75, 1, 1).translate(0.96, 1.095, side * 0.357), "#17141d"),
      paintVertices(new THREE.SphereGeometry(0.022, 10, 8).translate(0.978, 1.124, side * 0.405), "#fff7ed"),
      paintVertices(new THREE.SphereGeometry(0.018, 8, 6).scale(1.4, 0.3, 1).translate(1.28, 0.947, side * 0.11), "#975022"),
    );
  }
  const bodyParts = [body, neck, head, tail, ...wings];
  cache = { body: mergeGeometries(bodyParts)!, details: mergeGeometries(details)! };
  [...bodyParts, ...details].forEach((part) => part.dispose());
  return cache;
}
/** Height from a duck's base to its body centre, per unit of scale. */
export const DUCK_BASE_OFFSET = 0.85;


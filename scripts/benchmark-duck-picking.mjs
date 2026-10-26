// Isolated CPU benchmark; this does not measure browser frame rate or GPU time.
import { performance } from "node:perf_hooks";
import { InstancedMesh, MeshBasicMaterial, Object3D, Raycaster, Vector3 } from "three";
import { duckGeometries } from "../components/desk/duck.ts";
import { HIDDEN_DUCKS, SEAT } from "../components/desk/layout.ts";
import { instanceBoundsRaycast } from "../components/desk/bounds-raycast.ts";

const { body, details } = duckGeometries();
const meshes = [body, details].map((geometry) => new InstancedMesh(geometry, new MeshBasicMaterial(), HIDDEN_DUCKS.length));
const transform = new Object3D();
HIDDEN_DUCKS.forEach((duck, i) => {
  transform.position.set(duck.at[0], duck.at[1] + 0.0425, duck.at[2]);
  transform.rotation.y = duck.turn;
  transform.scale.setScalar(0.05);
  transform.updateMatrix();
  for (const mesh of meshes) mesh.setMatrixAt(i, transform.matrix);
});
for (const mesh of meshes) { mesh.updateMatrixWorld(true); mesh.computeBoundingSphere(); mesh.geometry.computeBoundingBox(); }
const rays = HIDDEN_DUCKS.map((duck) => {
  const origin = new Vector3(...SEAT);
  const target = new Vector3(duck.at[0], duck.at[1] + 0.07, duck.at[2]);
  return new Raycaster(origin, target.sub(origin).normalize());
});
function measure() {
  const hits = [];
  const start = performance.now();
  for (let i = 0; i < 4000; i++) {
    hits.length = 0;
    for (const mesh of meshes) mesh.raycast(rays[i % rays.length], hits);
  }
  return performance.now() - start;
}
measure();
const before = measure();
for (const mesh of meshes) mesh.raycast = instanceBoundsRaycast;
measure();
const after = measure();
console.log(JSON.stringify({ raySamples: 4000, trianglePickingMs: Math.round(before), boundsPickingMs: Math.round(after), speedup: Number((before / after).toFixed(1)), scope: "isolated CPU picking benchmark, not FPS" }, null, 2));

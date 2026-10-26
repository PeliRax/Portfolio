import test from "node:test";
import assert from "node:assert/strict";
import { BoxGeometry, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from "three";
import { boundsRaycast, instanceBoundsRaycast } from "./bounds-raycast.ts";

test("box picking matches real geometry under rotation, scale, and translation", () => {
  const mesh = new Mesh(new BoxGeometry(2, 2, 2), new MeshBasicMaterial());
  mesh.position.set(2, 1, -6);
  mesh.rotation.set(0.2, 0.8, 0.1);
  mesh.scale.set(2, 0.5, 1.5);
  mesh.updateMatrixWorld(true);
  const origin = new Vector3(2, 1, 0);
  const ray = new Raycaster(origin, mesh.position.clone().sub(origin).normalize());
  const exact = ray.intersectObject(mesh);
  mesh.raycast = boundsRaycast;
  const fast = ray.intersectObject(mesh);
  assert.equal(fast.length, 1);
  assert.ok(Math.abs(exact[0].distance - fast[0].distance) < 1e-6);
  assert.ok(exact[0].point.distanceTo(fast[0].point) < 1e-6);
  assert.equal(fast[0].object, mesh);
});

test("picking ignores misses and respects the near/far range", () => {
  const mesh = new Mesh(new BoxGeometry(1, 1, 1), new MeshBasicMaterial());
  mesh.position.z = -5;
  mesh.updateMatrixWorld(true);
  mesh.raycast = boundsRaycast;
  const ray = new Raycaster(new Vector3(), new Vector3(0, 0, -1));
  ray.far = 4;
  assert.equal(ray.intersectObject(mesh).length, 0);
  ray.far = 10;
  ray.near = 6;
  assert.equal(ray.intersectObject(mesh).length, 0);
  ray.near = 0;
  ray.ray.direction.set(0, 1, 0);
  assert.equal(ray.intersectObject(mesh).length, 0);
});

test("duck picking preserves instance IDs, transforms and nearest-first order", () => {
  const mesh = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshBasicMaterial(), 3);
  mesh.position.x = 2;
  mesh.setMatrixAt(0, new Matrix4().makeTranslation(0, 0, -6));
  mesh.setMatrixAt(1, new Matrix4().makeTranslation(0, 0, -3));
  mesh.setMatrixAt(2, new Matrix4().makeScale(0, 0, 0));
  mesh.updateMatrixWorld(true);
  mesh.raycast = instanceBoundsRaycast;
  const ray = new Raycaster(new Vector3(2, 0, 0), new Vector3(0, 0, -1));
  const hits = ray.intersectObject(mesh);
  assert.deepEqual(hits.map((hit) => hit.instanceId), [1, 0]);
  assert.deepEqual(hits.map((hit) => hit.distance), [2.5, 5.5]);
  assert.ok(hits.every((hit) => hit.object === mesh));
  mesh.count = 0;
  assert.equal(ray.intersectObject(mesh).length, 0, "an empty shelf cannot intercept clicks");
});

test("moved instances are pickable without stale aggregate bounding spheres", () => {
  const mesh = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshBasicMaterial(), 1);
  mesh.computeBoundingSphere();
  mesh.setMatrixAt(0, new Matrix4().makeTranslation(4, 0, -5));
  mesh.updateMatrixWorld(true);
  mesh.raycast = instanceBoundsRaycast;
  const ray = new Raycaster(new Vector3(4, 0, 0), new Vector3(0, 0, -1));
  assert.equal(ray.intersectObject(mesh)[0]?.instanceId, 0);
});

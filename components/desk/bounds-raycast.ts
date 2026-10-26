import { Matrix4, Ray, Vector3, type InstancedMesh, type Intersection, type Mesh, type Raycaster } from "three";

const inverse = new Matrix4();
const localRay = new Ray();
const point = new Vector3();
const instance = new Matrix4();
const world = new Matrix4();

function intersectBounds(mesh: Mesh, matrix: Matrix4, raycaster: Raycaster, hits: Intersection[], instanceId?: number) {
  // Collected ducks use zero scale. A singular matrix must never become a hit.
  if (matrix.determinant() === 0) return;
  const geometry = mesh.geometry;
  if (!geometry.boundingBox) geometry.computeBoundingBox();
  if (!geometry.boundingBox) return;
  inverse.copy(matrix).invert();
  localRay.copy(raycaster.ray).applyMatrix4(inverse);
  if (!localRay.intersectBox(geometry.boundingBox, point)) return;
  point.applyMatrix4(matrix);
  const distance = point.distanceTo(raycaster.ray.origin);
  if (distance < raycaster.near || distance > raycaster.far) return;
  hits.push({ distance, point: point.clone(), object: mesh, ...(instanceId === undefined ? {} : { instanceId }) });
}

/** Picking only: the rendered geometry and its detail are unchanged. */
export function boundsRaycast(this: Mesh, raycaster: Raycaster, hits: Intersection[]) {
  intersectBounds(this, this.matrixWorld, raycaster, hits);
}

export function instanceBoundsRaycast(this: InstancedMesh, raycaster: Raycaster, hits: Intersection[]) {
  for (let i = 0; i < this.count; i++) {
    this.getMatrixAt(i, instance);
    world.multiplyMatrices(this.matrixWorld, instance);
    intersectBounds(this, world, raycaster, hits, i);
  }
}

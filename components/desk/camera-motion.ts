import * as THREE from "three";

export function dampToRest(current: number, target: number, ease: number, tolerance: number) {
  const next = current + (target - current) * ease;
  return Math.abs(target - next) <= tolerance ? target : next;
}

/** Same camera easing, with a precise resting point and no idle projection work. */
export class CameraMotion {
  private readonly matrix = new THREE.Matrix4();
  private readonly rotation = new THREE.Quaternion();
  private shiftX = 0;
  private shiftY = 0;

  update(camera: THREE.PerspectiveCamera, position: THREE.Vector3, target: THREE.Vector3,
    fov: number, targetX: number, targetY: number, width: number, height: number,
    ease: number, rotationEase: number) {
    camera.position.lerp(position, ease);
    if (camera.position.distanceToSquared(position) < 1e-8) camera.position.copy(position);
    this.matrix.lookAt(position, target, camera.up);
    this.rotation.setFromRotationMatrix(this.matrix);
    camera.quaternion.slerp(this.rotation, rotationEase);
    const rotating = camera.quaternion.angleTo(this.rotation) > 0.00001;
    if (!rotating) camera.quaternion.copy(this.rotation);

    const previousFov = camera.fov;
    camera.fov = dampToRest(camera.fov, fov, ease, 0.001);
    this.shiftX = dampToRest(this.shiftX, targetX, ease, 0.01);
    this.shiftY = dampToRest(this.shiftY, targetY, ease, 0.01);
    const view = camera.view;
    if (previousFov !== camera.fov || !view?.enabled || view.fullWidth !== width || view.fullHeight !== height
      || view.offsetX !== this.shiftX || view.offsetY !== this.shiftY || view.width !== width || view.height !== height) {
      camera.setViewOffset(width, height, this.shiftX, this.shiftY, width, height);
    }

    return camera.position.distanceToSquared(position) > 0 || rotating || camera.fov !== fov
      || this.shiftX !== targetX || this.shiftY !== targetY;
  }
}

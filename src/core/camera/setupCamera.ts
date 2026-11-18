import * as THREE from "three";
import {
  HOME_CAMERA_STATE,
  HOME_CAMERA_TARGET,
  ORTHO_DISTANCE,
  type ViewType,
} from "../render/ViewportRenderer";

export function setupOrthographicCamera(
  target: THREE.Vector3,
  type: ViewType,
): THREE.OrthographicCamera {
  const size = 100;

  const camera = new THREE.OrthographicCamera(
    -size,
    size,
    size,
    -size,
    HOME_CAMERA_STATE.near,
    HOME_CAMERA_STATE.far,
  );

  const distance = ORTHO_DISTANCE;

  switch (type) {
    case "xy":
      // Looking down the Z axis
      camera.up.set(0, 1, 0);
      camera.position.set(target.x, target.y, target.z + distance);
      break;

    case "yz":
      // Looking along the X axis
      camera.up.set(0, 0, 1);
      camera.position.set(target.x + distance, target.y, target.z);
      break;

    case "xz":
      // Looking along the Y axis
      camera.up.set(0, 0, 1);
      camera.position.set(target.x, target.y + distance, target.z);
      break;
  }

  camera.zoom = HOME_CAMERA_STATE.zoom;
  camera.lookAt(target);
  return camera;
}

export function setupPerspectiveCamera(
  width: number,
  height: number,
): THREE.PerspectiveCamera {
  const { position, target, up, fov, near, far, zoom } = HOME_CAMERA_STATE;

  const perspective = new THREE.PerspectiveCamera(
    fov,
    width / Math.max(height, 1),
    near,
    far,
  );

  perspective.up.copy(up);
  perspective.position.copy(position);
  perspective.zoom = zoom;
  perspective.lookAt(target);

  return perspective;
}

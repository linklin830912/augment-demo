import * as THREE from "three";
import {
  HOME_CAMERA_OFFSET,
  ORTHO_DISTANCE,
  type ViewType,
} from "../render/ViewportRenderer";

// const CAMERA_CONFIG = {
//   orthographicDistance: 1000,
//   perspectiveOffset: new THREE.Vector3(150, 150, 150),
//   orthographicFrustumSize: 100,
// };

export function setupOrthographicCamera(
  target: THREE.Vector3,
  type: ViewType,
): THREE.OrthographicCamera {
  const size = 1000;

  const camera = new THREE.OrthographicCamera(
    -size,
    size,
    size,
    -size,
    0.1,
    10000,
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
      camera.position.set(target.x, target.y - distance, target.z);
      break;
  }

  camera.lookAt(target);
  return camera;
}

export function setupPerspectiveCamera(
  width: number,
  height: number,
  target: THREE.Vector3,
): THREE.PerspectiveCamera {
  const perspective = new THREE.PerspectiveCamera(
    60,
    width / height,
    0.1,
    100000,
  );

  // Mining coordinates: X, Y, Z (Z is vertical)
  perspective.up.set(0, 0, 1);
  const position = target.clone().add(HOME_CAMERA_OFFSET);
  perspective.position.copy(target).add(position);

  perspective.lookAt(target);

  return perspective;
}

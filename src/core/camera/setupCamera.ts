import * as THREE from "three";

export function setupCamera(
  width: number,
  height: number,
  target: THREE.Vector3,
) {
  const perspective = new THREE.PerspectiveCamera(
    60,
    width / height,
    0.1,
    100000,
  );
  // Mining coordinates: X, Y, Z (Z is vertical)
  perspective.up.set(0, 0, 1);
  perspective.position.set(target.x + 150, target.y + 150, target.z + 150);
  perspective.lookAt(target);

  const xyCamera = new THREE.OrthographicCamera(
    -100,
    100,
    100,
    -100,
    0.1,
    10000,
  );

  xyCamera.up.set(0, 1, 0);
  xyCamera.position.set(0, 0, 1000);
  xyCamera.lookAt(target);

  const yzCamera = new THREE.OrthographicCamera(
    -100,
    100,
    100,
    -100,
    0.1,
    10000,
  );

  yzCamera.up.set(0, 0, 1);
  yzCamera.position.set(1000, 0, 0);
  yzCamera.lookAt(target);

  const xzCamera = new THREE.OrthographicCamera(
    -100,
    100,
    100,
    -100,
    0.1,
    10000,
  );

  xzCamera.up.set(0, 0, 1);
  xzCamera.position.set(0, 1000, 0);
  xzCamera.lookAt(target);

  return { perspective, xy: xyCamera, yz: yzCamera, xz: xzCamera };
}

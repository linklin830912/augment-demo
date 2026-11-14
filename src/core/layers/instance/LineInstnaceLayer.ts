import * as THREE from "three";
export class LineInstanceLayer {
  constructor(scene: THREE.Scene, positions: Float32Array, color: THREE.Color) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const line = new THREE.Line(
      geometry,
      new THREE.LineBasicMaterial({ color }),
    );

    scene.add(line);
  }
}

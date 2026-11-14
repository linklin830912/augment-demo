import * as THREE from "three";

export function createTest(scene: THREE.Scene) {
  // Test triangle
  const geometry = new THREE.BufferGeometry();

  const vertices = new Float32Array([
    -50,
    -50,
    0, // Bottom left
    50,
    -50,
    0, // Bottom right
    0,
    50,
    0, // Top
  ]);

  geometry.setAttribute("position", new THREE.BufferAttribute(vertices, 3));

  geometry.computeVertexNormals();

  const material = new THREE.MeshStandardMaterial({
    color: 0x00ff88,
    side: THREE.DoubleSide,
  });

  const triangle = new THREE.Mesh(geometry, material);

  scene.add(triangle);
}

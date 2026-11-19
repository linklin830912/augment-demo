import * as THREE from "three";
import { MESH_FRAGMENT_SHADER, MESH_VERTEX_SHADER } from "./shaders/mesh";

export interface MeshInstanceAttributes {
  vertices: Float32Array;
  indices: Uint32Array;
  point0: Float32Array;
  point1: Float32Array;
  point2: Float32Array;
}

export interface MeshInstanceUniforms {
  uColor: { value: THREE.Color };
  uOpacity: { value: number };
  uAllowAnalysis: { value: boolean };
  uInPlane: { value: THREE.Vector3 };
}

export class MeshInstanceLayer {
  private mesh: THREE.Mesh;
  private readonly uniforms: MeshInstanceUniforms;
  private readonly capacity: number;
  private count = 0;

  private vertices: Float32Array;
  private indices: Uint32Array;

  constructor(
    scene: THREE.Scene,
    color: THREE.Color,
    capacity: number = 1634541,
  ) {
    this.capacity = capacity;

    const geometry = new THREE.BufferGeometry();

    this.uniforms = {
      uColor: { value: color.clone() },
      uOpacity: { value: 0.65 },
      uAllowAnalysis: { value: false },
      uInPlane: { value: new THREE.Vector3(0, 0, 0) },
    };

    const material = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      uniforms: this.uniforms as any,
      vertexShader: MESH_VERTEX_SHADER,
      fragmentShader: MESH_FRAGMENT_SHADER,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.frustumCulled = false;

    this.vertices = new Float32Array(this.capacity * 3);
    this.indices = new Uint32Array(this.capacity);

    geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(this.vertices, 3),
    );

    for (const name of ["aPoint0", "aPoint1", "aPoint2"]) {
      geometry.setAttribute(
        name,
        new THREE.BufferAttribute(new Float32Array(capacity * 3), 3),
      );
    }

    geometry.setIndex(new THREE.BufferAttribute(this.indices, 1));
    geometry.setDrawRange(0, 0);

    scene.add(this.mesh);
  }

  addData(attributes: MeshInstanceAttributes): void {
    const geometry = this.mesh.geometry;

    const vertexStart = this.count * 3;

    const indexStart = this.count;
    const end = indexStart + attributes.indices.length;

    // Append vertices.
    this.vertices.set(attributes.vertices, vertexStart);
    this.indices.set(attributes.indices, indexStart);

    geometry.getAttribute("aPoint0").array.set(attributes.point0, vertexStart);

    geometry.getAttribute("aPoint1").array.set(attributes.point1, vertexStart);

    geometry.getAttribute("aPoint2").array.set(attributes.point2, vertexStart);

    this.count = end;

    // Update draw range.
    geometry.setDrawRange(0, this.count);

    // Update GPU buffers.
    for (const name of ["aPoint0", "aPoint1", "aPoint2"]) {
      const attribute = geometry.getAttribute(name) as THREE.BufferAttribute;
      attribute.addUpdateRange(vertexStart, attributes.vertices.length);
      attribute.needsUpdate = true;
    }

    const position = geometry.getAttribute("position") as THREE.BufferAttribute;
    position.addUpdateRange(vertexStart, attributes.vertices.length);
    position.needsUpdate = true;

    const index = geometry.index!;
    index.addUpdateRange(indexStart, attributes.indices.length);
    index.needsUpdate = true;
  }

  setPlaneController(isAllow: boolean, xyz: THREE.Vector3): void {
    this.uniforms.uAllowAnalysis.value = isAllow;
    this.uniforms.uInPlane.value.copy(xyz);
  }

  setOpacity(opacity: number): void {
    this.uniforms.uOpacity.value = Math.min(1, Math.max(0, opacity));
  }

  setVisible(visible: boolean): void {
    this.mesh.visible = visible;
  }

  dispose(scene: THREE.Scene): void {
    scene.remove(this.mesh);
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
  }
}

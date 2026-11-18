import * as THREE from "three";
import {
  MESH_FRAGMENT_SHADER,
  MESH_VERTEX_SHADER,
} from "./shaders/mesh";

export interface MeshInstanceAttributes {
  vertices: Float32Array;
  indices: Uint32Array;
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

  constructor(scene: THREE.Scene, color: THREE.Color) {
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

    scene.add(this.mesh);
  }

  addData(attributes: MeshInstanceAttributes): void {
    const geometry = this.mesh.geometry;

    const oldVertices = geometry.getAttribute("position")?.array as
      | Float32Array
      | undefined;
    const oldIndices = geometry.index?.array as Uint32Array | undefined;

    const vertices = new Float32Array(
      (oldVertices?.length ?? 0) + attributes.vertices.length,
    );

    const indices = new Uint32Array(
      (oldIndices?.length ?? 0) + attributes.indices.length,
    );

    if (oldVertices) vertices.set(oldVertices);
    if (oldIndices) indices.set(oldIndices);

    vertices.set(attributes.vertices, oldVertices?.length ?? 0);
    indices.set(attributes.indices, oldIndices?.length ?? 0);

    geometry.setAttribute("position", new THREE.BufferAttribute(vertices, 3));

    geometry.setIndex(new THREE.BufferAttribute(indices, 1));

    geometry.computeVertexNormals();
  }

  setPlaneController(isAllow: boolean, xyz: THREE.Vector3): void {
    this.uniforms.uAllowAnalysis.value = isAllow;
    this.uniforms.uInPlane.value.copy(xyz);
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

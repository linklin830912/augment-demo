import * as THREE from "three";
import { BOX_FRAGMENT_SHADER, BOX_VERTEX_SHADER } from "./shaders/box";
import { createGradeTexture } from "../createGradeTexture";

export interface BoxInstanceAttributes {
  positions: Float32Array;
  scales: Float32Array;
  categories: Uint32Array;
  grades: Float32Array;

  mbm?: {
    indices: Int32Array;
    position: Float32Array;
    bearings: Float32Array;
  };
}

export class BoxInstanceLayer {
  private mesh: THREE.InstancedMesh;

  readonly gradeTexture: THREE.DataArrayTexture;

  private uniforms: {
    uGradeTexture: { value: THREE.DataArrayTexture };
    uGradeIndex: { value: number };
    uGradeMin: { value: number };
    uGradeMax: { value: number };
    uIsMbm: { value: boolean };
  };

  constructor(scene: THREE.Scene, data: BoxInstanceAttributes) {
    const count = data.positions.length / 3;

    if (
      !Number.isInteger(count) ||
      count === 0 ||
      data.scales.length !== count * 3 ||
      data.categories.length !== count * 3 ||
      data.grades.length !== count * 11
    ) {
      throw new Error("Invalid box instance attribute lengths.");
    }

    const geometry = new THREE.BoxGeometry(1, 1, 1);

    // Instance matrices
    this.mesh = new THREE.InstancedMesh(
      geometry,
      new THREE.MeshBasicMaterial(),
      count,
    );

    const dummy = new THREE.Object3D();

    for (let i = 0; i < count; i++) {
      const offset = i * 3;

      dummy.position.set(
        data.positions[offset],
        data.positions[offset + 1],
        data.positions[offset + 2],
      );

      dummy.scale.set(
        data.scales[offset],
        data.scales[offset + 1],
        data.scales[offset + 2],
      );

      dummy.updateMatrix();
      this.mesh.setMatrixAt(i, dummy.matrix);
    }

    this.mesh.instanceMatrix.needsUpdate = true;

    // Instance index
    const instanceIndices = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      instanceIndices[i] = i;
    }

    geometry.setAttribute(
      "aInstanceIndex",
      new THREE.InstancedBufferAttribute(instanceIndices, 1),
    );

    // Categories
    geometry.setAttribute(
      "aCategories",
      new THREE.InstancedBufferAttribute(data.categories, 3),
    );

    // Grade texture: 11 columns x block count rows
    this.gradeTexture = createGradeTexture(data.grades, count);

    // MBM attributes
    if (data.mbm) {
      geometry.setAttribute(
        "aMbmIndices",
        new THREE.InstancedBufferAttribute(data.mbm.indices, 2),
      );

      geometry.setAttribute(
        "aMbmPosition",
        new THREE.InstancedBufferAttribute(data.mbm.position, 3),
      );

      geometry.setAttribute(
        "aMbmBearings",
        new THREE.InstancedBufferAttribute(data.mbm.bearings, 3),
      );
    }

    this.uniforms = {
      uGradeTexture: { value: this.gradeTexture },
      uGradeIndex: { value: 0 },
      uGradeMin: { value: 0 },
      uGradeMax: { value: 100 },
      uIsMbm: { value: data.mbm !== undefined },
    };

    const material = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      uniforms: this.uniforms,
      vertexShader: BOX_VERTEX_SHADER,
      fragmentShader: BOX_FRAGMENT_SHADER,
    });

    this.mesh.material = material;

    scene.add(this.mesh);
  }

  setGradeIndex(index: number): void {
    if (!Number.isInteger(index) || index < 0 || index >= 11) {
      throw new Error("Grade index must be between 0 and 10.");
    }

    this.uniforms.uGradeIndex.value = index;
  }

  setGradeRange(min: number, max: number): void {
    if (max <= min) {
      throw new Error("Invalid grade range.");
    }

    this.uniforms.uGradeMin.value = min;
    this.uniforms.uGradeMax.value = max;
  }

  setVisible(visible: boolean): void {
    this.mesh.visible = visible;
  }

  dispose(scene: THREE.Scene): void {
    scene.remove(this.mesh);
    this.mesh.geometry.dispose();

    const material = this.mesh.material;

    if (Array.isArray(material)) {
      material.forEach((item) => item.dispose());
    } else {
      material.dispose();
    }

    this.gradeTexture.dispose();
  }
}

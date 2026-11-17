import * as THREE from "three";
import { BOX_FRAGMENT_SHADER, BOX_VERTEX_SHADER } from "./shaders/box";
import { createGradeTexture } from "../perf/createGradeTexture";
import { GRADE_RANGES } from "../converter/mBMDataToBox";

export const GRADE_WIDTH = 11;
const MAX_TEXTURE_HEIGHT = 16384;

export interface BoxInstanceAttributes {
  positions: Float32Array;
  scales: Float32Array;
  categories: Uint32Array;
  grades: Float32Array;

  mbm?: {
    indices: Int32Array;
    position: Float32Array;
    bearings: Float32Array;
    movement: Float32Array;
  };
}

export interface BoxInstanceUniforms {
  uFilterByDisplacement: { value: number };
  uCatIndex: { value: number };
  uGradeTexture: { value: THREE.DataArrayTexture };
  uGradeIndex: { value: number };
  uGradeMin: { value: number };
  uGradeMax: { value: number };
  uGradeMinLim: { value: number };
  uGradeMaxLim: { value: number };
  uColorDisp: { value: number };
  uIsMbm: { value: boolean };
  uMovementProgress: { value: number };
  uOutlineColor: { value: THREE.Color };
  uOutlineWidth: { value: number };
  uShowOutline: { value: boolean };
  uAllowAnalysis: { value: boolean };
  uInPlane: { value: THREE.Vector3 };
  uIsBlastHolePick: { value: boolean };
  uBlastHole: { value: THREE.Vector4 };
  uBlastHoleRadius: { value: number };
}

export class BoxInstanceLayer {
  private readonly mesh: THREE.InstancedMesh;
  private readonly gradeTexture: THREE.DataArrayTexture;
  private readonly uniforms: BoxInstanceUniforms;

  private readonly capacity: number;
  private count = 0;

  private readonly categories: Uint32Array;

  private mbm?: {
    indices: Int32Array;
    position: Float32Array;
    bearings: Float32Array;
    movement: Float32Array;
  };

  private readonly dummy = new THREE.Object3D();

  constructor(scene: THREE.Scene, capacity: number) {
    if (!Number.isInteger(capacity) || capacity <= 0) {
      throw new Error("Invalid instance capacity.");
    }

    this.capacity = capacity;

    const layerCount = Math.ceil(capacity / MAX_TEXTURE_HEIGHT);

    if (layerCount > 256) {
      throw new Error("Grade texture exceeds supported layer capacity.");
    }

    // Geometry
    const geometry = new THREE.BoxGeometry(1, 1, 1);

    // Instance index
    const instanceIndices = new Uint32Array(capacity);

    for (let i = 0; i < capacity; i++) {
      instanceIndices[i] = i;
    }

    const indexAttribute = new THREE.InstancedBufferAttribute(
      instanceIndices,
      1,
      false,
    );

    indexAttribute.setUsage(THREE.StaticDrawUsage);
    indexAttribute.gpuType = THREE.IntType;

    geometry.setAttribute("aInstanceIndex", indexAttribute);

    // Categories
    this.categories = new Uint32Array(capacity * 3);

    const categoryAttribute = new THREE.InstancedBufferAttribute(
      this.categories,
      3,
      false,
      1,
    );

    categoryAttribute.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute("aCategories", categoryAttribute);

    // Grade texture
    this.gradeTexture = createGradeTexture(new Float32Array(0), capacity);

    // Uniforms
    this.uniforms = {
      uFilterByDisplacement: { value: 0 },
      uCatIndex: { value: 0 },
      uColorDisp: { value: 0 },
      uGradeTexture: { value: this.gradeTexture },
      uGradeIndex: { value: 0 },
      uGradeMin: { value: 0 },
      uGradeMax: { value: 100 },
      uGradeMinLim: { value: 0 },
      uGradeMaxLim: { value: 100 },
      uIsMbm: { value: false },
      uMovementProgress: { value: 0 },
      uOutlineColor: { value: new THREE.Color("white") },
      uOutlineWidth: { value: 0.01 },
      uShowOutline: { value: false },
      uAllowAnalysis: { value: false },
      uInPlane: { value: new THREE.Vector3(0, 0, 0) },
      uIsBlastHolePick: { value: false },
      uBlastHole: { value: new THREE.Vector4(0, 0, 0, 0) },
      uBlastHoleRadius: { value: 0 },
    };

    // Material
    const material = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      uniforms: this.uniforms as any,
      vertexShader: BOX_VERTEX_SHADER,
      fragmentShader: BOX_FRAGMENT_SHADER,
    });

    // Instanced mesh
    this.mesh = new THREE.InstancedMesh(geometry, material, capacity);

    this.mesh.count = 0;
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    this.mesh.frustumCulled = false;

    scene.add(this.mesh);
  }

  // Add streaming batch
  addData(data: BoxInstanceAttributes): void {
    const batchCount = data.positions.length / 3;

    if (
      !Number.isInteger(batchCount) ||
      batchCount === 0 ||
      data.scales.length !== batchCount * 3 ||
      data.categories.length !== batchCount * 3 ||
      data.grades.length !== batchCount * GRADE_WIDTH
    ) {
      throw new Error("Invalid box instance attribute lengths.");
    }

    if (data.mbm) {
      if (
        data.mbm.indices.length !== batchCount * 2 ||
        data.mbm.position.length !== batchCount * 3 ||
        data.mbm.bearings.length !== batchCount * 3 ||
        data.mbm.movement.length !== batchCount * 3
      ) {
        throw new Error("Invalid MBM attribute lengths.");
      }
    }

    const start = this.count;
    const end = start + batchCount;

    if (end > this.capacity) {
      throw new Error(
        `Box instance capacity exceeded: ${end}/${this.capacity}`,
      );
    }

    // 1. Instance matrices
    for (let i = 0; i < batchCount; i++) {
      const sourceOffset = i * 3;
      const instanceIndex = start + i;

      this.dummy.position.set(
        data.positions[sourceOffset],
        data.positions[sourceOffset + 1],
        data.positions[sourceOffset + 2],
      );

      this.dummy.scale.set(
        data.scales[sourceOffset],
        data.scales[sourceOffset + 1],
        data.scales[sourceOffset + 2],
      );

      this.dummy.updateMatrix();

      this.mesh.setMatrixAt(instanceIndex, this.dummy.matrix);
    }

    const instanceMatrix = this.mesh.instanceMatrix;

    instanceMatrix.addUpdateRange(start * 16, batchCount * 16);
    instanceMatrix.needsUpdate = true;

    // 2. Categories
    this.categories.set(data.categories, start * 3);

    const categoryAttribute = this.mesh.geometry.getAttribute(
      "aCategories",
    ) as THREE.InstancedBufferAttribute;

    categoryAttribute.addUpdateRange(start * 3, batchCount * 3);
    categoryAttribute.gpuType = THREE.IntType;
    categoryAttribute.needsUpdate = true;

    // 3. Grade texture
    const textureData = this.gradeTexture.image.data as Float32Array;

    textureData.set(data.grades, start * GRADE_WIDTH);
    this.gradeTexture.needsUpdate = true;

    // 4. MBM attributes
    if (data.mbm) {
      this.updateMBM(data.mbm, start, batchCount);
    }

    // 5. Update active instance count
    this.count = end;
    this.mesh.count = this.count;
  }

  // Category
  setCategoryIndex(index: number): void {
    this.uniforms.uCatIndex.value = index;
  }

  // Grade
  setGradeIndex(index: number): void {
    this.uniforms.uGradeIndex.value = GRADE_RANGES[index].index;
    this.uniforms.uGradeMax.value = GRADE_RANGES[index].max;
    this.uniforms.uGradeMin.value = GRADE_RANGES[index].min;
  }

  setGradeLimit(min: number, max: number): void {
    this.uniforms.uGradeMinLim.value = min;
    this.uniforms.uGradeMaxLim.value = max;
  }

  // Color display mode
  setColorDisplayMode(mode: number): void {
    if (mode !== 0 && mode !== 1) {
      throw new Error("Color display mode must be 0 (category) or 1 (grade).");
    }

    this.uniforms.uColorDisp.value = mode;
  }

  // MBM movement simulation
  setMovementProgress(progress: number): void {
    this.uniforms.uMovementProgress.value = THREE.MathUtils.clamp(
      progress,
      0,
      1,
    );
  }

  setFilterByDisplacement(filterValue: number): void {
    this.uniforms.uFilterByDisplacement.value = Math.max(0, filterValue);
  }

  setShowOutline(show: boolean): void {
    this.uniforms.uShowOutline.value = show;
  }

  // allow plane controller
  setPlaneController(isAllow: boolean, xyz: THREE.Vector3): void {
    this.uniforms.uAllowAnalysis.value = isAllow;
    this.uniforms.uInPlane.value.copy(xyz);
  }

  setBlastHoleIntersection(
    xyzw: THREE.Vector4 | null,
    radius: number = 0,
  ): void {
    if (xyzw == null) {
      this.uniforms.uIsBlastHolePick.value = false;
      this.uniforms.uBlastHole.value.set(0, 0, 0, 0);
      this.uniforms.uBlastHoleRadius.value = 0;
      return;
    }

    this.uniforms.uIsBlastHolePick.value = true;
    this.uniforms.uBlastHole.value.copy(xyzw);
    this.uniforms.uBlastHoleRadius.value = Math.max(0, radius);
  }

  // MBM attributes
  private updateMBM(
    data: NonNullable<BoxInstanceAttributes["mbm"]>,
    start: number,
    batchCount: number,
  ): void {
    if (!this.mbm) {
      this.mbm = {
        indices: new Int32Array(this.capacity * 2),
        position: new Float32Array(this.capacity * 3),
        bearings: new Float32Array(this.capacity * 3),
        movement: new Float32Array(this.capacity * 3),
      };

      const geometry = this.mesh.geometry;

      const indicesAttribute = new THREE.InstancedBufferAttribute(
        this.mbm.indices,
        2,
      );

      const positionAttribute = new THREE.InstancedBufferAttribute(
        this.mbm.position,
        3,
      );

      const bearingsAttribute = new THREE.InstancedBufferAttribute(
        this.mbm.bearings,
        3,
      );

      const movementAttribute = new THREE.InstancedBufferAttribute(
        this.mbm.movement,
        3,
      );

      indicesAttribute.setUsage(THREE.DynamicDrawUsage);
      positionAttribute.setUsage(THREE.DynamicDrawUsage);
      bearingsAttribute.setUsage(THREE.DynamicDrawUsage);
      movementAttribute.setUsage(THREE.DynamicDrawUsage);

      geometry.setAttribute("aMbmIndices", indicesAttribute);
      geometry.setAttribute("aMbmPosition", positionAttribute);
      geometry.setAttribute("aMbmBearings", bearingsAttribute);
      geometry.setAttribute("aMbmMovement", movementAttribute);

      this.uniforms.uIsMbm.value = true;
    }

    this.mbm.indices.set(data.indices, start * 2);
    this.mbm.position.set(data.position, start * 3);
    this.mbm.bearings.set(data.bearings, start * 3);
    this.mbm.movement.set(data.movement, start * 3);

    const geometry = this.mesh.geometry;

    const updates = [
      {
        name: "aMbmIndices",
        offset: start * 2,
        count: batchCount * 2,
      },
      {
        name: "aMbmPosition",
        offset: start * 3,
        count: batchCount * 3,
      },
      {
        name: "aMbmBearings",
        offset: start * 3,
        count: batchCount * 3,
      },
      {
        name: "aMbmMovement",
        offset: start * 3,
        count: batchCount * 3,
      },
    ];

    for (const update of updates) {
      const attribute = geometry.getAttribute(
        update.name,
      ) as THREE.InstancedBufferAttribute;

      attribute.addUpdateRange(update.offset, update.count);
      attribute.needsUpdate = true;
    }
  }

  // Visibility
  setVisible(visible: boolean): void {
    this.mesh.visible = visible;
  }

  // Information
  getCount(): number {
    return this.count;
  }

  getCapacity(): number {
    return this.capacity;
  }

  // Dispose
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

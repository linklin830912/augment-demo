import * as THREE from "three";

import { createGradeTexture } from "../perf/createGradeTexture";
import { GRADE_RANGES } from "../converter/mBMDataToBox";

import {
  LINE_SEG_FRAGMENT_SHADER,
  LINE_SEG_VERTEX_SHADER,
} from "./shaders/lineseg";
import { GRADE_WIDTH, MAX_TEXTURE_HEIGHT } from "./BoxInstnaceLayer_old";

export interface LineSegInstanceAttributes {
  startPositions: Float32Array;
  categories: Uint32Array;
  grades: Float32Array;

  mbm?: {
    indices: Int32Array;
    endPositions: Float32Array;
    bearings: Float32Array;
    movement: Float32Array;
  };
}

export interface LineSegInstanceUniforms {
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
  uAllowAnalysis: { value: boolean };
  uInPlane: { value: THREE.Vector3 };
  uIsBlastHolePick: { value: boolean };
  uBlastHole: { value: THREE.Vector4 };
  uBlastHoleRadius: { value: number };
}

export class LineSegInstanceLayer {
  private readonly line: THREE.LineSegments;
  private readonly geometry: THREE.InstancedBufferGeometry;

  private readonly gradeTexture: THREE.DataArrayTexture;
  private readonly uniforms: LineSegInstanceUniforms;

  private readonly capacity: number;
  private count = 0;

  private readonly startPositions: Float32Array;
  private readonly endPositions: Float32Array;
  private readonly categories: Uint32Array;

  private mbm?: {
    indices: Int32Array;
    bearings: Float32Array;
    movement: Float32Array;
  };

  constructor(scene: THREE.Scene, capacity: number) {
    if (!Number.isInteger(capacity) || capacity <= 0) {
      throw new Error("Invalid instance capacity.");
    }

    this.capacity = capacity;

    const layerCount = Math.ceil(capacity / MAX_TEXTURE_HEIGHT);

    if (layerCount > 256) {
      throw new Error("Grade texture exceeds supported layer capacity.");
    }

    // Per-instance CPU buffers.
    this.startPositions = new Float32Array(capacity * 3);
    this.endPositions = new Float32Array(capacity * 3);
    this.categories = new Uint32Array(capacity * 3);

    // Instanced geometry: two vertices define one line segment.
    this.geometry = new THREE.InstancedBufferGeometry();

    this.geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(
        [
          0,
          0,
          0, // Start vertex
          1,
          0,
          0, // End vertex
        ],
        3,
      ),
    );

    this.geometry.instanceCount = 0;

    // Start positions.
    const startPositionAttribute = new THREE.InstancedBufferAttribute(
      this.startPositions,
      3,
    );

    startPositionAttribute.setUsage(THREE.DynamicDrawUsage);

    this.geometry.setAttribute("aStartPosition", startPositionAttribute);

    // End positions.
    const endPositionAttribute = new THREE.InstancedBufferAttribute(
      this.endPositions,
      3,
    );

    endPositionAttribute.setUsage(THREE.DynamicDrawUsage);

    this.geometry.setAttribute("aEndPosition", endPositionAttribute);

    // Instance index.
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

    this.geometry.setAttribute("aInstanceIndex", indexAttribute);

    // Categories.
    const categoryAttribute = new THREE.InstancedBufferAttribute(
      this.categories,
      3,
      false,
    );

    categoryAttribute.setUsage(THREE.DynamicDrawUsage);
    categoryAttribute.gpuType = THREE.IntType;

    this.geometry.setAttribute("aCategories", categoryAttribute);

    // Grade texture.
    this.gradeTexture = createGradeTexture(new Float32Array(0), capacity);

    // Uniforms.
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

      uAllowAnalysis: { value: false },
      uInPlane: { value: new THREE.Vector3(0, 0, 0) },

      uIsBlastHolePick: { value: false },
      uBlastHole: { value: new THREE.Vector4(0, 0, 0, 0) },
      uBlastHoleRadius: { value: 0 },
    };

    // Material.
    const material = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      uniforms: this.uniforms as any,
      vertexShader: LINE_SEG_VERTEX_SHADER,
      fragmentShader: LINE_SEG_FRAGMENT_SHADER,
    });

    this.line = new THREE.LineSegments(this.geometry, material);
    this.line.frustumCulled = false;
    scene.add(this.line);
  }

  // Add streaming batch.
  addData(data: LineSegInstanceAttributes): void {
    if (data.startPositions.length % 3 !== 0) {
      throw new Error("startPositions length must be divisible by 3.");
    }

    const batchCount = data.startPositions.length / 3;

    if (data.categories.length !== batchCount * 3) {
      throw new Error("Invalid category attribute length.");
    }

    if (data.grades.length !== batchCount * GRADE_WIDTH) {
      throw new Error("Invalid grade attribute length.");
    }

    if (data.mbm) {
      if (
        data.mbm.indices.length !== batchCount * 2 ||
        data.mbm.endPositions.length !== batchCount * 3 ||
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
        `Line segment instance capacity exceeded: ${end}/${this.capacity}`,
      );
    }

    // 1. Start positions.
    this.startPositions.set(data.startPositions, start * 3);

    const startPositionAttribute = this.geometry.getAttribute(
      "aStartPosition",
    ) as THREE.InstancedBufferAttribute;

    startPositionAttribute.addUpdateRange(start * 3, batchCount * 3);

    startPositionAttribute.needsUpdate = true;

    // 2. Default end positions.
    // Until MBM data is available, use the start position.
    this.endPositions.set(data.startPositions, start * 3);

    const endPositionAttribute = this.geometry.getAttribute(
      "aEndPosition",
    ) as THREE.InstancedBufferAttribute;

    endPositionAttribute.addUpdateRange(start * 3, batchCount * 3);

    endPositionAttribute.needsUpdate = true;

    // 3. Categories.
    this.categories.set(data.categories, start * 3);

    const categoryAttribute = this.geometry.getAttribute(
      "aCategories",
    ) as THREE.InstancedBufferAttribute;

    categoryAttribute.addUpdateRange(start * 3, batchCount * 3);

    categoryAttribute.needsUpdate = true;

    // 4. Grade texture.
    const textureData = this.gradeTexture.image.data as Float32Array;

    textureData.set(data.grades, start * GRADE_WIDTH);

    this.gradeTexture.needsUpdate = true;

    // 5. MBM attributes.
    if (data.mbm) {
      this.updateMBM(data.mbm, start, batchCount);
    }

    // 6. Update active instance count.
    this.count = end;
    this.geometry.instanceCount = this.count;
  }

  // Category.
  setCategoryIndex(index: number): void {
    this.uniforms.uCatIndex.value = index;
  }

  // Grade.
  setGradeIndex(index: number): void {
    this.uniforms.uGradeIndex.value = GRADE_RANGES[index].index;
    this.uniforms.uGradeMax.value = GRADE_RANGES[index].max;
    this.uniforms.uGradeMin.value = GRADE_RANGES[index].min;
  }

  setGradeLimit(min: number, max: number): void {
    this.uniforms.uGradeMinLim.value = min;
    this.uniforms.uGradeMaxLim.value = max;
  }

  // Color display mode.
  setColorDisplayMode(mode: number): void {
    if (mode !== 0 && mode !== 1) {
      throw new Error("Color display mode must be 0 (category) or 1 (grade).");
    }

    this.uniforms.uColorDisp.value = mode;
  }

  // MBM movement simulation.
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

  // Plane controller.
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

  // MBM attributes.
  private updateMBM(
    data: NonNullable<LineSegInstanceAttributes["mbm"]>,
    start: number,
    batchCount: number,
  ): void {
    if (!this.mbm) {
      this.mbm = {
        indices: new Int32Array(this.capacity * 2),
        bearings: new Float32Array(this.capacity * 3),
        movement: new Float32Array(this.capacity * 3),
      };

      const indicesAttribute = new THREE.InstancedBufferAttribute(
        this.mbm.indices,
        2,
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
      bearingsAttribute.setUsage(THREE.DynamicDrawUsage);
      movementAttribute.setUsage(THREE.DynamicDrawUsage);

      indicesAttribute.gpuType = THREE.IntType;

      this.geometry.setAttribute("aMbmIndices", indicesAttribute);

      this.geometry.setAttribute("aMbmBearings", bearingsAttribute);

      this.geometry.setAttribute("aMbmMovement", movementAttribute);

      this.uniforms.uIsMbm.value = true;
    }

    // Update endpoint positions.
    this.endPositions.set(data.endPositions, start * 3);

    const endPositionAttribute = this.geometry.getAttribute(
      "aEndPosition",
    ) as THREE.InstancedBufferAttribute;

    endPositionAttribute.addUpdateRange(start * 3, batchCount * 3);

    endPositionAttribute.needsUpdate = true;

    // Update MBM index, bearing, and movement data.
    this.mbm.indices.set(data.indices, start * 2);

    this.mbm.bearings.set(data.bearings, start * 3);

    this.mbm.movement.set(data.movement, start * 3);

    const updates = [
      {
        name: "aMbmIndices",
        offset: start * 2,
        count: batchCount * 2,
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
      const attribute = this.geometry.getAttribute(
        update.name,
      ) as THREE.InstancedBufferAttribute;

      attribute.addUpdateRange(update.offset, update.count);

      attribute.needsUpdate = true;
    }
  }

  // Visibility.
  setVisible(visible: boolean): void {
    this.line.visible = visible;
  }

  // Information.
  getCount(): number {
    return this.count;
  }

  getCapacity(): number {
    return this.capacity;
  }

  // Dispose.
  dispose(scene: THREE.Scene): void {
    scene.remove(this.line);

    this.geometry.dispose();

    const material = this.line.material;

    if (Array.isArray(material)) {
      material.forEach((item) => item.dispose());
    } else {
      material.dispose();
    }

    this.gradeTexture.dispose();
  }
}

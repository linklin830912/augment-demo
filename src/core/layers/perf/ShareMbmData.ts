import * as THREE from "three";

import { createGradeTexture } from "./createGradeTexture";
import { GRADE_RANGES } from "../converter/mBMDataToBox";
import {
  GRADE_WIDTH,
  MAX_TEXTURE_HEIGHT,
} from "../instance/BoxInstnaceLayer_old";

export interface ShareMbmAttributes {
  positions: Float32Array;
  scales: Float32Array;
  categories: Uint32Array;
  grades: Float32Array;

  mbm: {
    indices: Int32Array;
    position: Float32Array;
    bearings: Float32Array;
    movement: Float32Array;
  };
}

export interface ShareMbmUniforms {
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

export interface ShareMbmDataAttUni {
  attributes: Omit<ShareMbmAttributes, "grades">;
  uniforms: ShareMbmUniforms;
  instanceIndices: Uint32Array;
  capacity: number;
}

export class ShareMbmData {
  private readonly uniforms: ShareMbmUniforms;
  private readonly capacity: number;
  private count = 0;
  private readonly positions: Float32Array;
  private readonly scales: Float32Array;
  private readonly categories: Uint32Array;
  private instanceIndices: Uint32Array;
  private readonly gradeTexture: THREE.DataArrayTexture;

  private mbm: {
    indices: Int32Array;
    bearings: Float32Array;
    movement: Float32Array;
    position: Float32Array;
  };

  constructor(capacity: number) {
    if (!Number.isInteger(capacity) || capacity <= 0) {
      throw new Error("Invalid instance capacity.");
    }

    this.capacity = capacity;
    this.positions = new Float32Array(capacity * 3);
    this.scales = new Float32Array(capacity * 3);
    this.categories = new Uint32Array(capacity * 3);
    this.mbm = {
      indices: new Int32Array(this.capacity * 2),
      bearings: new Float32Array(this.capacity * 3),
      movement: new Float32Array(this.capacity * 3),
      position: new Float32Array(capacity * 3),
    };
    this.instanceIndices = new Uint32Array(capacity);
    for (let i = 0; i < capacity; i++) {
      this.instanceIndices[i] = i;
    }

    this.gradeTexture = createGradeTexture(new Float32Array(0), capacity);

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
      uIsMbm: { value: true },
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
  }

  // Add streaming batch.
  addData(data: ShareMbmAttributes): { start: number; end: number } {
    if (data.positions.length % 3 !== 0) {
      throw new Error("startPositions length must be divisible by 3.");
    }

    const batchCount = data.positions.length / 3;

    if (data.categories.length !== batchCount * 3) {
      throw new Error("Invalid category attribute length.");
    }

    if (data.grades.length !== batchCount * GRADE_WIDTH) {
      throw new Error("Invalid grade attribute length.");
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
        `Line segment instance capacity exceeded: ${end}/${this.capacity}`,
      );
    }

    this.positions.set(data.positions, start * 3);
    this.scales.set(data.scales, start * 3);
    this.categories.set(data.categories, start * 3);

    const textureData = this.gradeTexture.image.data as Float32Array;
    textureData.set(data.grades, start * GRADE_WIDTH);
    this.gradeTexture.needsUpdate = true;

    this.mbm.indices.set(data.mbm.indices, start * 2);
    this.mbm.bearings.set(data.mbm.bearings, start * 3);
    this.mbm.movement.set(data.mbm.movement, start * 3);
    this.mbm.position.set(data.mbm.position, start * 3);

    this.count = end;
    return { start, end };
  }

  getSharedData(): ShareMbmDataAttUni {
    return {
      attributes: {
        positions: this.positions,
        scales: this.scales,
        categories: this.categories,
        mbm: this.mbm,
      },
      uniforms: this.uniforms,
      instanceIndices: this.instanceIndices,
      capacity: this.capacity,
    };
  }

  dispose() {
    this.gradeTexture.dispose();
  }
}

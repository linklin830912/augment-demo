import * as THREE from "three";
import type {
  ShareMbmAttributes,
  ShareMbmUniforms,
} from "../perf/ShareMbmData";

export const GRADE_WIDTH = 11;
export const MAX_TEXTURE_HEIGHT = 16384;

export const GRADE_RANGES: Record<
  number,
  { min: number; max: number; index: number }
> = {
  10: { min: 0, max: 16, index: 0 },
  5: { min: 4, max: 7, index: 1 },
  3: { min: 5, max: 51, index: 2 },
  6: { min: 0, max: 3, index: 3 },
  11: { min: 0, max: 1, index: 4 },
  2: { min: 0, max: 17, index: 5 },
  4: { min: 1, max: 7, index: 6 },
  7: { min: 50, max: 3062, index: 7 },
  1: { min: 6, max: 200, index: 8 },
  9: { min: 0, max: 6, index: 9 },
  8: { min: 0, max: 2, index: 10 },
};

type SharedMbmAttributeData = Pick<
  ShareMbmAttributes,
  "positions" | "categories" | "mbm"
> & {
  mbm: ShareMbmAttributes["mbm"];
};

export abstract class MbmGroupInstanceLayer {
  protected readonly uniforms: ShareMbmUniforms;
  protected positionAttribute!: THREE.InstancedBufferAttribute;
  protected categoryAttribute!: THREE.InstancedBufferAttribute;
  protected mbmIndiceAttribute!: THREE.InstancedBufferAttribute;
  protected mbmPositionAttribute!: THREE.InstancedBufferAttribute;
  protected mbmBearingAttribute!: THREE.InstancedBufferAttribute;
  protected mbmMmovementAttribute!: THREE.InstancedBufferAttribute;

  protected constructor(uniforms: ShareMbmUniforms) {
    this.uniforms = uniforms;
  }

  protected bindSharedInstanceAttributes(
    geometry: THREE.BufferGeometry,
    instanceIndices: Uint32Array,
    attributes: SharedMbmAttributeData,
  ): void {
    const indexAttribute = new THREE.InstancedBufferAttribute(
      instanceIndices,
      1,
      false,
    );
    indexAttribute.setUsage(THREE.StaticDrawUsage);
    indexAttribute.gpuType = THREE.IntType;
    geometry.setAttribute("aInstanceIndex", indexAttribute);

    this.positionAttribute = new THREE.InstancedBufferAttribute(
      attributes.positions,
      3,
    );
    this.positionAttribute.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute("aPositions", this.positionAttribute);

    this.categoryAttribute = new THREE.InstancedBufferAttribute(
      attributes.categories,
      3,
      false,
      1,
    );
    this.categoryAttribute.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute("aCategories", this.categoryAttribute);

    this.mbmIndiceAttribute = new THREE.InstancedBufferAttribute(
      attributes.mbm.indices,
      2,
    );
    this.mbmIndiceAttribute.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute("aMbmIndices", this.mbmIndiceAttribute);

    this.mbmPositionAttribute = new THREE.InstancedBufferAttribute(
      attributes.mbm.position,
      3,
    );
    this.mbmPositionAttribute.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute("aMbmPosition", this.mbmPositionAttribute);

    this.mbmBearingAttribute = new THREE.InstancedBufferAttribute(
      attributes.mbm.bearings,
      3,
    );
    this.mbmBearingAttribute.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute("aMbmBearings", this.mbmBearingAttribute);

    this.mbmMmovementAttribute = new THREE.InstancedBufferAttribute(
      attributes.mbm.movement,
      3,
    );
    this.mbmMmovementAttribute.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute("aMbmMovement", this.mbmMmovementAttribute);
  }

  addData(start: number, end: number): void {
    const batchCount = end - start;

    this.positionAttribute.addUpdateRange(start * 3, batchCount * 3);
    this.positionAttribute.needsUpdate = true;

    this.categoryAttribute.addUpdateRange(start * 3, batchCount * 3);
    this.categoryAttribute.needsUpdate = true;

    this.mbmIndiceAttribute.addUpdateRange(start * 2, batchCount * 2);
    this.mbmIndiceAttribute.needsUpdate = true;

    this.mbmPositionAttribute.addUpdateRange(start * 3, batchCount * 3);
    this.mbmPositionAttribute.needsUpdate = true;

    this.mbmBearingAttribute.addUpdateRange(start * 3, batchCount * 3);
    this.mbmBearingAttribute.needsUpdate = true;

    this.mbmMmovementAttribute.addUpdateRange(start * 3, batchCount * 3);
    this.mbmMmovementAttribute.needsUpdate = true;
  }

  setCategoryIndex(index: number): void {
    this.uniforms.uCatIndex.value = index;
  }

  setGradeIndex(index: number): void {
    this.uniforms.uGradeIndex.value = GRADE_RANGES[index].index;
    this.uniforms.uGradeMax.value = GRADE_RANGES[index].max;
    this.uniforms.uGradeMin.value = GRADE_RANGES[index].min;
  }

  setGradeLimit(min: number, max: number): void {
    this.uniforms.uGradeMinLim.value = min;
    this.uniforms.uGradeMaxLim.value = max;
  }

  setColorDisplayMode(mode: number): void {
    if (mode !== 0 && mode !== 1) {
      throw new Error("Color display mode must be 0 (category) or 1 (grade).");
    }

    this.uniforms.uColorDisp.value = mode;
  }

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
}

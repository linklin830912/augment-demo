import * as THREE from "three";
import { BOX_FRAGMENT_SHADER, BOX_VERTEX_SHADER } from "./shaders/box";
import { createGradeTexture } from "../perf/createGradeTexture";
import { GRADE_RANGES } from "../converter/mBMDataToBox";
import type { ShareMbmData, ShareMbmDataAttUni } from "../perf/ShareMbmData";

export const GRADE_WIDTH = 11;
export const MAX_TEXTURE_HEIGHT = 16384;

export interface BoxInstanceAttributes {
  positions: Float32Array;
  scales: Float32Array;
  categories: Uint32Array;
  mbm: {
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
  private readonly uniforms: BoxInstanceUniforms;
  private readonly positionAttribute: THREE.InstancedBufferAttribute;
  private readonly scaleAttribute: THREE.InstancedBufferAttribute;
  private readonly categoryAttribute: THREE.InstancedBufferAttribute;
  private readonly mbmIndiceAttribute: THREE.InstancedBufferAttribute;
  private readonly mbmPositionAttribute: THREE.InstancedBufferAttribute;
  private readonly mbmBearingAttribute: THREE.InstancedBufferAttribute;
  private readonly mbmMmovementAttribute: THREE.InstancedBufferAttribute;

  // private readonly dummy = new THREE.Object3D();

  constructor(scene: THREE.Scene, shareMbmData: ShareMbmData) {
    const { instanceIndices, capacity, attributes, uniforms } =
      shareMbmData.getSharedData();

    const geometry = new THREE.BoxGeometry(1, 1, 1);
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

    this.scaleAttribute = new THREE.InstancedBufferAttribute(
      attributes.scales,
      3,
    );
    this.scaleAttribute.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute("aScales", this.scaleAttribute);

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

    this.uniforms = uniforms;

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
  addData(start: number, end: number): void {
    const batchCount = end - start;

    this.positionAttribute.addUpdateRange(start * 3, batchCount * 3);
    this.positionAttribute.needsUpdate = true;

    this.scaleAttribute.addUpdateRange(start * 3, batchCount * 3);
    this.scaleAttribute.needsUpdate = true;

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

    this.mesh.count = end;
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

  // Visibility
  setVisible(visible: boolean): void {
    this.mesh.visible = visible;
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

    // this.gradeTexture.dispose();
  }
}

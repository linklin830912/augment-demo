import * as THREE from "three";

import { createGradeTexture } from "../perf/createGradeTexture";
import { GRADE_RANGES } from "../converter/mBMDataToBox";

import {
  LINE_SEG_FRAGMENT_SHADER,
  LINE_SEG_VERTEX_SHADER,
} from "./shaders/lineseg";
import { GRADE_WIDTH, MAX_TEXTURE_HEIGHT } from "./BoxInstnaceLayer_old";
import type { ShareMbmData } from "../perf/ShareMbmData";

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

  // private readonly gradeTexture: THREE.DataArrayTexture;
  private readonly uniforms: LineSegInstanceUniforms;

  // private readonly capacity: number;
  // private count = 0;

  // private readonly startPositions: Float32Array;
  // private readonly endPositions: Float32Array;
  // private readonly categories: Uint32Array;

  private mbm?: {
    indices: Int32Array;
    bearings: Float32Array;
    movement: Float32Array;
  };

  private readonly positionAttribute: THREE.InstancedBufferAttribute;
  // private readonly scaleAttribute: THREE.InstancedBufferAttribute;
  private readonly categoryAttribute: THREE.InstancedBufferAttribute;
  private readonly mbmIndiceAttribute: THREE.InstancedBufferAttribute;
  private readonly mbmPositionAttribute: THREE.InstancedBufferAttribute;
  private readonly mbmBearingAttribute: THREE.InstancedBufferAttribute;
  private readonly mbmMmovementAttribute: THREE.InstancedBufferAttribute;

  constructor(scene: THREE.Scene, data: ShareMbmData) {
    const { instanceIndices, attributes, uniforms } = data.getSharedData();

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

    const indexAttribute = new THREE.InstancedBufferAttribute(
      instanceIndices,
      1,
      false,
    );
    indexAttribute.setUsage(THREE.StaticDrawUsage);
    indexAttribute.gpuType = THREE.IntType;
    this.geometry.setAttribute("aInstanceIndex", indexAttribute);

    this.positionAttribute = new THREE.InstancedBufferAttribute(
      attributes.positions,
      3,
    );
    this.positionAttribute.setUsage(THREE.DynamicDrawUsage);
    this.geometry.setAttribute("aPositions", this.positionAttribute);

    this.categoryAttribute = new THREE.InstancedBufferAttribute(
      attributes.categories,
      3,
      false,
      1,
    );

    this.categoryAttribute.setUsage(THREE.DynamicDrawUsage);
    this.geometry.setAttribute("aCategories", this.categoryAttribute);

    this.mbmIndiceAttribute = new THREE.InstancedBufferAttribute(
      attributes.mbm.indices,
      2,
    );
    this.mbmIndiceAttribute.setUsage(THREE.DynamicDrawUsage);
    this.geometry.setAttribute("aMbmIndices", this.mbmIndiceAttribute);

    this.mbmPositionAttribute = new THREE.InstancedBufferAttribute(
      attributes.mbm.position,
      3,
    );
    this.mbmPositionAttribute.setUsage(THREE.DynamicDrawUsage);
    this.geometry.setAttribute("aMbmPosition", this.mbmPositionAttribute);

    this.mbmBearingAttribute = new THREE.InstancedBufferAttribute(
      attributes.mbm.bearings,
      3,
    );
    this.mbmBearingAttribute.setUsage(THREE.DynamicDrawUsage);
    this.geometry.setAttribute("aMbmBearings", this.mbmBearingAttribute);

    this.mbmMmovementAttribute = new THREE.InstancedBufferAttribute(
      attributes.mbm.movement,
      3,
    );
    this.mbmMmovementAttribute.setUsage(THREE.DynamicDrawUsage);
    this.geometry.setAttribute("aMbmMovement", this.mbmMmovementAttribute);

    this.uniforms = uniforms;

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

    this.geometry.instanceCount = end;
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

  // Visibility.
  setVisible(visible: boolean): void {
    this.line.visible = visible;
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
  }
}

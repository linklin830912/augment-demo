import * as THREE from "three";
import {
  LINE_SEG_FRAGMENT_SHADER,
  LINE_SEG_VERTEX_SHADER,
} from "./shaders/lineseg";
import type { ShareMbmData } from "../perf/ShareMbmData";
import { MbmGroupInstanceLayer } from "./MbmGroupInstanceLayer";

export class LineSegInstanceLayer extends MbmGroupInstanceLayer {
  private readonly line: THREE.LineSegments;
  private readonly geometry: THREE.InstancedBufferGeometry;

  constructor(scene: THREE.Scene, data: ShareMbmData) {
    const { instanceIndices, attributes, uniforms } = data.getSharedData();

    super(uniforms);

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

    this.bindSharedInstanceAttributes(
      this.geometry,
      instanceIndices,
      attributes,
    );

    const material = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      uniforms: this.uniforms as unknown as Record<string, THREE.IUniform>,
      vertexShader: LINE_SEG_VERTEX_SHADER,
      fragmentShader: LINE_SEG_FRAGMENT_SHADER,
    });

    this.line = new THREE.LineSegments(this.geometry, material);
    this.line.frustumCulled = false;
    scene.add(this.line);
  }

  override addData(start: number, end: number): void {
    super.addData(start, end);
    this.geometry.instanceCount = end;
  }

  setVisible(visible: boolean): void {
    this.line.visible = visible;
  }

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

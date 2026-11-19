import * as THREE from "three";
import { BOX_FRAGMENT_SHADER, BOX_VERTEX_SHADER } from "./shaders/box";
import type { ShareMbmData } from "../perf/ShareMbmData";
import { MbmGroupInstanceLayer } from "./MbmGroupInstanceLayer";

export class BoxInstanceLayer extends MbmGroupInstanceLayer {
  private readonly mesh: THREE.InstancedMesh;
  private readonly scaleAttribute: THREE.InstancedBufferAttribute;

  constructor(scene: THREE.Scene, shareMbmData: ShareMbmData) {
    const { instanceIndices, capacity, attributes, uniforms } =
      shareMbmData.getSharedData();

    super(uniforms);

    const geometry = new THREE.BoxGeometry(1, 1, 1);

    this.bindSharedInstanceAttributes(geometry, instanceIndices, attributes);

    this.scaleAttribute = new THREE.InstancedBufferAttribute(
      attributes.scales,
      3,
    );
    this.scaleAttribute.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute("aScales", this.scaleAttribute);

    const material = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      uniforms: this.uniforms as unknown as Record<string, THREE.IUniform>,
      vertexShader: BOX_VERTEX_SHADER,
      fragmentShader: BOX_FRAGMENT_SHADER,
    });

    this.mesh = new THREE.InstancedMesh(geometry, material, capacity);
    this.mesh.count = 0;
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;

    scene.add(this.mesh);
  }

  override addData(start: number, end: number): void {
    super.addData(start, end);

    const batchCount = end - start;

    this.scaleAttribute.addUpdateRange(start * 3, batchCount * 3);
    this.scaleAttribute.needsUpdate = true;

    this.mesh.count = end;
  }

  setShowOutline(show: boolean): void {
    this.uniforms.uShowOutline.value = show;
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
  }
}

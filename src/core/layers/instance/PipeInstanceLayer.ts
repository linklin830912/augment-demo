import * as THREE from "three";
import { PIPE_FRAGMENT_SHADER, PIPE_VERTEX_SHADER } from "./shaders/pipe";

export interface PipeInstanceAttributes {
  positions: Float32Array;
  radius: Float32Array;
  depth: Float32Array;
  subdrill: Float32Array;
}

export interface PipeInstanceUniforms {
  udefaultColor: { value: THREE.Color };
  usubdrillColor: { value: THREE.Color };
}

export class PipeInstanceLayer {
  private readonly mesh: THREE.InstancedMesh;
  private readonly uniforms: PipeInstanceUniforms;
  private readonly dummy = new THREE.Object3D();

  private readonly capacity: number;
  private readonly subdrillStartAttribute: THREE.InstancedBufferAttribute;

  private instanceCount = 0;

  constructor(
    scene: THREE.Scene,
    defaultColor: THREE.ColorRepresentation = 0x00aaff,
    subdrillColor: THREE.ColorRepresentation = 0xff6600,
    capacity = 520,
  ) {
    this.capacity = capacity;

    // Geometry: starts at Z = 0 and extends towards negative Z.
    const geometry = new THREE.CylinderGeometry(1, 1, 1, 8);
    geometry.rotateX(-Math.PI / 2);
    geometry.translate(0, 0, -0.5);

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

    // Subdrill start distance, measured from the collar.
    const subdrillStarts = new Float32Array(capacity);

    this.subdrillStartAttribute = new THREE.InstancedBufferAttribute(
      subdrillStarts,
      1,
    );

    this.subdrillStartAttribute.setUsage(THREE.DynamicDrawUsage);

    geometry.setAttribute("aSubdrillStart", this.subdrillStartAttribute);

    // Uniforms
    this.uniforms = {
      udefaultColor: {
        value: new THREE.Color(defaultColor),
      },
      usubdrillColor: {
        value: new THREE.Color(subdrillColor),
      },
    };

    // Material
    const material = new THREE.ShaderMaterial({
      uniforms: this.uniforms as any,
      vertexShader: PIPE_VERTEX_SHADER,
      fragmentShader: PIPE_FRAGMENT_SHADER,
    });

    // Instanced mesh
    this.mesh = new THREE.InstancedMesh(geometry, material, capacity);

    this.mesh.count = 0;
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;

    scene.add(this.mesh);
  }

  // Add streaming batch
  addData(data: PipeInstanceAttributes): void {
    const count = data.radius.length;

    if (count === 0) return;

    if (
      data.positions.length !== count * 3 ||
      data.depth.length !== count ||
      data.subdrill.length !== count
    ) {
      throw new Error("PipeInstanceAttributes have inconsistent lengths.");
    }

    if (this.instanceCount + count > this.capacity) {
      throw new Error(
        `Pipe capacity exceeded: ${this.instanceCount + count}/${this.capacity}`,
      );
    }

    const start = this.instanceCount;

    for (let i = 0; i < count; i++) {
      const sourceOffset = i * 3;
      const instanceIndex = start + i;

      const x = data.positions[sourceOffset];
      const y = data.positions[sourceOffset + 1];
      const z = data.positions[sourceOffset + 2];

      const radius = data.radius[i];
      const depth = data.depth[i];
      const subdrill = data.subdrill[i];
      const totalDepth = depth + subdrill;

      // Position at collar and extend downward along negative Z.
      this.dummy.position.set(x, y, z);
      this.dummy.scale.set(radius, radius, totalDepth);
      this.dummy.quaternion.identity();

      this.dummy.updateMatrix();

      this.mesh.setMatrixAt(instanceIndex, this.dummy.matrix);

      // Distance from collar where subdrill starts.
      this.subdrillStartAttribute.setX(instanceIndex, depth);
    }

    this.instanceCount += count;
    this.mesh.count = this.instanceCount;

    // Update instance matrices
    const instanceMatrix = this.mesh.instanceMatrix;

    instanceMatrix.addUpdateRange(start * 16, count * 16);
    instanceMatrix.needsUpdate = true;

    // Update subdrill attribute
    this.subdrillStartAttribute.addUpdateRange(start, count);
    this.subdrillStartAttribute.needsUpdate = true;
  }

  setVisible(visible: boolean): void {
    this.mesh.visible = visible;
  }

  setDefaultColor(color: THREE.ColorRepresentation): void {
    this.uniforms.udefaultColor.value.set(color);
  }

  setSubdrillColor(color: THREE.ColorRepresentation): void {
    this.uniforms.usubdrillColor.value.set(color);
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

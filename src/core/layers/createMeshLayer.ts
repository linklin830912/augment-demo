import type { SurfaceData } from "../../services/type";
import * as THREE from "three";
import { MeshInstanceLayer } from "./instance/MeshInstnaceLayer";

export function createMeshLayer(
  scene: THREE.Scene,
  raw: SurfaceData[],
  color: THREE.Color,
): MeshInstanceLayer {
  const vertices = new Float32Array(raw.length * 3);
  const indices = new Uint32Array(raw.length);

  for (let i = 0; i < raw.length; i++) {
    const offset = i * 3;

    vertices[offset] = raw[i].X;
    vertices[offset + 1] = raw[i].Y;
    vertices[offset + 2] = raw[i].Z;
    indices[i] = i;
    // One triangle per three rows
    // if (i % 3 === 0 && i + 2 < raw.length) {
    //   indices.push(i, i + 1, i + 2);
    // }
  }
  console.log("!!! vertices", vertices);
  console.log("!!!indices", indices);
  return new MeshInstanceLayer(
    scene,
    vertices,
    new Uint32Array(indices),
    color,
  );
}

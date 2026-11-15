import type { SurfaceData } from "../../../services/type";
import type { MeshInstanceAttributes } from "../instance/MeshInstnaceLayer";

export function surfaceDataToMesh(
  raw: SurfaceData[],
  start: number,
): MeshInstanceAttributes {
  const vertices = new Float32Array(raw.length * 3);
  const indices = new Uint32Array(raw.length);

  for (let i = 0; i < raw.length; i++) {
    const offset = i * 3;

    vertices[offset] = raw[i].X;
    vertices[offset + 1] = raw[i].Y;
    vertices[offset + 2] = raw[i].Z;
    indices[i] = i + start;
  }

  return { vertices, indices };
}

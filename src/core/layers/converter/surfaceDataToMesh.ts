import type { SurfaceData } from "../../../services/type";
import type { MeshInstanceAttributes } from "../instance/MeshInstnaceLayer";

export function surfaceDataToMesh(
  raw: SurfaceData[],
  start: number,
): MeshInstanceAttributes {
  const vertices = new Float32Array(raw.length * 3);
  const indices = new Uint32Array(raw.length);
  const point0 = new Float32Array(raw.length * 3);
  const point1 = new Float32Array(raw.length * 3);
  const point2 = new Float32Array(raw.length * 3);

  for (let i = 0; i < raw.length; i++) {
    const offset = i * 3;

    vertices[offset] = raw[i].X;
    vertices[offset + 1] = raw[i].Y;
    vertices[offset + 2] = raw[i].Z;

    indices[i] = i + start;

    if (i % 3 == 0) {
      point0[offset] = raw[i].X;
      point0[offset + 1] = raw[i].Y;
      point0[offset + 2] = raw[i].Z;

      let next = 3;
      point0[offset + next] = raw[i].X;
      point0[offset + 1 + next] = raw[i].Y;
      point0[offset + 2 + next] = raw[i].Z;

      next += 3;
      point0[offset + next] = raw[i].X;
      point0[offset + 1 + next] = raw[i].Y;
      point0[offset + 2 + next] = raw[i].Z;
    } else if (i % 3 == 1) {
      point1[offset] = raw[i].X;
      point1[offset + 1] = raw[i].Y;
      point1[offset + 2] = raw[i].Z;

      let next = 3;
      point1[offset + next] = raw[i].X;
      point1[offset + 1 + next] = raw[i].Y;
      point1[offset + 2 + next] = raw[i].Z;

      let prev = -3;
      point1[offset + prev] = raw[i].X;
      point1[offset + 1 + prev] = raw[i].Y;
      point1[offset + 2 + prev] = raw[i].Z;
    } else {
      point2[offset] = raw[i].X;
      point2[offset + 1] = raw[i].Y;
      point2[offset + 2] = raw[i].Z;

      let prev = -3;
      point2[offset + prev] = raw[i].X;
      point2[offset + 1 + prev] = raw[i].Y;
      point2[offset + 2 + prev] = raw[i].Z;

      prev -= 3;
      point2[offset + prev] = raw[i].X;
      point2[offset + 1 + prev] = raw[i].Y;
      point2[offset + 2 + prev] = raw[i].Z;
    }
  }

  return { vertices, indices, point0, point1, point2 };
}

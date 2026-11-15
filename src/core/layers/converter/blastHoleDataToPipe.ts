import type { BlastHoleData } from "../../../services/type";
import type { PipeInstanceAttributes } from "../instance/PipeInstanceLayer";

export function blastHoleDataToPipe(
  data: BlastHoleData[],
): PipeInstanceAttributes {
  const count = data.length;

  const positions = new Float32Array(count * 3);
  const radius = new Float32Array(count);
  const depth = new Float32Array(count);
  const subdrill = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const hole = data[i];
    const offset = i * 3;

    // Collar position
    positions[offset] = hole.XCOLLAR;
    positions[offset + 1] = hole.YCOLLAR;
    positions[offset + 2] = hole.ZCOLLAR;

    // Diameter (mm) -> radius (m)
    radius[i] = hole.Diameter / 2000;

    // Depth
    depth[i] = hole.DEPTH;

    // Subdrill
    subdrill[i] = hole.Subdrill;
  }

  return {
    positions,
    radius,
    depth,
    subdrill,
  };
}

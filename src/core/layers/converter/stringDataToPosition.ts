import type { StringData } from "../../../services/type";

export function stringDataToPosition(raw: StringData[]): Float32Array {
  const data = new Float32Array(raw.length * 3);

  for (let i = 0; i < raw.length; i++) {
    const offset = i * 3;

    data[offset] = raw[i].X;
    data[offset + 1] = raw[i].Y;
    data[offset + 2] = raw[i].Z;
  }

  return data;
}

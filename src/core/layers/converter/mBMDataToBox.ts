import type { MbmData } from "../../../services/type";
import {
  GRADE_WIDTH,
  type BoxInstanceAttributes,
} from "../instance/BoxInstnaceLayer";

export const GRADE_RANGES: Record<
  number,
  { min: number; max: number; index: number }
> = {
  10: { min: 0, max: 16, index: 0 },
  5: { min: 4, max: 7, index: 1 },
  3: { min: 5, max: 51, index: 2 },
  6: { min: 0, max: 3, index: 3 },
  11: { min: 0, max: 1, index: 4 },
  2: { min: 0, max: 17, index: 5 },
  4: { min: 1, max: 7, index: 6 },
  7: { min: 50, max: 3062, index: 7 },
  1: { min: 6, max: 200, index: 8 },
  9: { min: 0, max: 6, index: 9 },
  8: { min: 0, max: 2, index: 10 },
};

export const CATEGORY_RANGES: Record<string, { min: number; max: number }> = {
  cat_2: { min: 1, max: 5 },
  cat_3: { min: 1, max: 6 },
  cat_1: { min: 1, max: 6 },
};

export function mBMDataToBox(raw: MbmData[]): BoxInstanceAttributes {
  const count = raw.length;

  if (count === 0) {
    throw new Error("Cannot create MBM layer: no data.");
  }

  // Block attributes
  const positions = new Float32Array(count * 3);
  const scales = new Float32Array(count * 3);
  const categories = new Uint32Array(count * 3);

  // 11 grades per block
  const grades = new Float32Array(count * GRADE_WIDTH);

  // MBM attributes
  const indices = new Int32Array(count * 2);
  const mbmPosition = new Float32Array(count * 3);
  const bearings = new Float32Array(count * 3);
  const movement = new Float32Array(count * 3);

  const getNumber = (value: unknown, fallback: number): number => {
    if (value === null || value === undefined || value === "") {
      return fallback;
    }

    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  };

  for (let i = 0; i < count; i++) {
    const row = raw[i];

    const offset3 = i * 3;
    const offset2 = i * 2;
    const offset11 = i * GRADE_WIDTH;

    // Original block position: XC, YC, ZC
    const x = getNumber(row.XC, 0);
    const y = getNumber(row.YC, 0);
    const z = getNumber(row.ZC, 0);

    positions[offset3] = x;
    positions[offset3 + 1] = y;
    positions[offset3 + 2] = z;

    // Block dimensions
    scales[offset3] = row.Xinc;
    scales[offset3 + 1] = row.Yinc;
    scales[offset3 + 2] = row.Zinc;

    // Categories
    categories[offset3] = row.cat_2;
    categories[offset3 + 1] = row.cat_3;
    categories[offset3 + 2] = row.cat_1;

    // Grades
    grades.set(
      [
        row.grade_10,
        row.grade_05,
        row.grade_03,
        row.grade_06,
        row.grade_11,
        row.grade_02,
        row.grade_04,
        row.grade_07,
        row.grade_01,
        row.grade_09,
        row.grade_08,
      ],
      offset11,
    );

    // PREN, PSTN: -1 means missing
    indices[offset2] = getNumber(row.PREN, -1);
    indices[offset2 + 1] = getNumber(row.PSTN, -1);

    // Final block position: XF, YF, ZF
    const xf = getNumber(row.XF, NaN);
    const yf = getNumber(row.YF, NaN);
    const zf = getNumber(row.ZF, NaN);

    mbmPosition[offset3] = xf;
    mbmPosition[offset3 + 1] = yf;
    mbmPosition[offset3 + 2] = zf;

    // Movement vector: final position - original position
    if (Number.isFinite(xf) && Number.isFinite(yf) && Number.isFinite(zf)) {
      movement[offset3] = xf - x;
      movement[offset3 + 1] = yf - y;
      movement[offset3 + 2] = zf - z;
    }

    // BEARNG_A, BEARNG_Z, DISP_A
    bearings[offset3] = getNumber(row.BEARNG_A, NaN);
    bearings[offset3 + 1] = getNumber(row.BEARNG_Z, NaN);
    bearings[offset3 + 2] = getNumber(row.DISP_A, NaN);
  }

  return {
    positions,
    scales,
    categories,
    grades,
    mbm: {
      indices,
      position: mbmPosition,
      bearings,
      movement,
    },
  };
}

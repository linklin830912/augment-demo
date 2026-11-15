import type { MbmData } from "../../../services/type";
import type { BoxInstanceAttributes } from "../instance/BoxInstnaceLayer";

export const GRADE_RANGES: Record<string, { min: number; max: number }> = {
  grade_10: { min: 0, max: 16 },
  grade_05: { min: 4, max: 7 },
  grade_03: { min: 5, max: 51 },
  grade_06: { min: 0, max: 3 },
  grade_11: { min: 0, max: 1 },
  grade_02: { min: 0, max: 17 },
  grade_04: { min: 1, max: 7 },
  grade_07: { min: 50, max: 3062 },
  grade_01: { min: 6, max: 200 },
  grade_09: { min: 0, max: 6 },
  grade_08: { min: 0, max: 2 },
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
  const grades = new Float32Array(count * 11);

  // MBM attributes
  const indices = new Int32Array(count * 2);
  const mbmPosition = new Float32Array(count * 3);
  const bearings = new Float32Array(count * 3);

  // Default values for missing data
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
    const offset11 = i * 11;

    // Block position
    positions[offset3] = row.XC;
    positions[offset3 + 1] = row.YC;
    positions[offset3 + 2] = row.ZC;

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

    // XF, YF, ZF: NaN means missing
    mbmPosition[offset3] = getNumber(row.XF, NaN);
    mbmPosition[offset3 + 1] = getNumber(row.YF, NaN);
    mbmPosition[offset3 + 2] = getNumber(row.ZF, NaN);

    // BEARNG_A, BEARNG_Z, DISP_A: NaN means missing
    bearings[offset3] = getNumber(row.BEARNG_A, NaN);
    bearings[offset3 + 1] = getNumber(row.BEARNG_Z, NaN);
    bearings[offset3 + 2] = getNumber(row.DISP_A, NaN);
  }

  const data: BoxInstanceAttributes = {
    positions,
    scales,
    categories,
    grades,
    mbm: {
      indices,
      position: mbmPosition,
      bearings,
    },
  };

  return data;
}

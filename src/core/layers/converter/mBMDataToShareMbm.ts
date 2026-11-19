import type { MbmData } from "../../../services/type";
import { GRADE_WIDTH } from "../instance/MbmGroupInstanceLayer";
import type { ShareMbmAttributes } from "../perf/ShareMbmData";

export function mBMDataToShareMbm(raw: MbmData[]): ShareMbmAttributes {
  const count = raw.length;

  if (count === 0) {
    throw new Error("Cannot create shared MBM attributes: no data.");
  }

  const positions = new Float32Array(count * 3);
  const scales = new Float32Array(count * 3);
  const categories = new Uint32Array(count * 3);
  const grades = new Float32Array(count * GRADE_WIDTH);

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

    const x = getNumber(row.XC, 0);
    const y = getNumber(row.YC, 0);
    const z = getNumber(row.ZC, 0);

    positions[offset3] = x;
    positions[offset3 + 1] = y;
    positions[offset3 + 2] = z;

    scales[offset3] = row.Xinc;
    scales[offset3 + 1] = row.Yinc;
    scales[offset3 + 2] = row.Zinc;

    categories[offset3] = row.cat_2;
    categories[offset3 + 1] = row.cat_3;
    categories[offset3 + 2] = row.cat_1;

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

    indices[offset2] = getNumber(row.PREN, -1);
    indices[offset2 + 1] = getNumber(row.PSTN, -1);

    const xf = getNumber(row.XF, NaN);
    const yf = getNumber(row.YF, NaN);
    const zf = getNumber(row.ZF, NaN);

    mbmPosition[offset3] = xf;
    mbmPosition[offset3 + 1] = yf;
    mbmPosition[offset3 + 2] = zf;

    if (Number.isFinite(xf) && Number.isFinite(yf) && Number.isFinite(zf)) {
      movement[offset3] = xf - x;
      movement[offset3 + 1] = yf - y;
      movement[offset3 + 2] = zf - z;
    }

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

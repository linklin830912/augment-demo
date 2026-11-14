// Block model: 1_blockmodel.csv
export interface BlockModelData {
  IJK: number;
  XC: number;
  YC: number;
  ZC: number;
  Xinc: number;
  Yinc: number;
  Zinc: number;

  cat_2: number;
  cat_3: number;
  cat_1: number;

  grade_10: number;
  grade_05: number;
  grade_03: number;
  grade_06: number;
  grade_11: number;
  grade_02: number;
  grade_04: number;
  grade_07: number;
  grade_01: number;
  grade_09: number;
  grade_08: number;

  BLAST_ID: string;
}

export interface MbmOptionData {
  PREN: number;
  PSTN: number;
  XF: number;
  YF: number;
  ZF: number;
  BEARNG_A: number;
  BEARNG_Z: number;
  DISP_A: number;
}

// MBM: 1_mbm.csv
export type MbmData = BlockModelData & MbmOptionData;

// Blast holes: 1_blastholes.csv
export interface BlastHoleData {
  BHID: string;
  XCOLLAR: number;
  YCOLLAR: number;
  ZCOLLAR: number;
  HoleType: string;
  MatType: string;
  DEPTH: number;
  Subdrill: number;
  Angle: number;
  Diameter: number;
  Bearing: number;
  KG: number;
  TIMING: string | number;
  STEM: number;
}

// Surface: 1_pre_surface.csv / 1_pst_surface.csv
export interface SurfaceData {
  PID: number;
  X: number;
  Y: number;
  Z: number;
  FID: number;
}

// String: 1_pre_string.csv / 1_pst_string.csv
export interface StringData {
  PID: number;
  X: number;
  Y: number;
  Z: number;
  SID: number;
}

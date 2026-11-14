import { CsvService } from "./csvService";
import type {
  BlockModelData,
  MbmData,
  BlastHoleData,
  SurfaceData,
  StringData,
} from "./type";

export const getBlockModel = () =>
  CsvService.get<BlockModelData>("1_blockmodel.csv");

export const getMBM = () => CsvService.get<MbmData>("1_mbm.csv", "output");

export const getBlastHoles = () =>
  CsvService.get<BlastHoleData>("1_blastholes.csv");

export const getPreSurface = () =>
  CsvService.get<SurfaceData>("1_pre_surface.csv");

export const getPstSurface = () =>
  CsvService.get<SurfaceData>("1_pst_surface.csv");

export const getPreString = () =>
  CsvService.get<StringData>("1_pre_string.csv");

export const getPstString = () =>
  CsvService.get<StringData>("1_pst_string.csv");

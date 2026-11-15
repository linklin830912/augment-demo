import { createStore } from "zustand/vanilla";
import { GRADE_RANGES } from "./layers/converter/mBMDataToBox";
import type { BoxInstanceLayer } from "./layers/instance/BoxInstnaceLayer";

export type MbmColorDisplayMode = 0 | 1;

const DEFAULT_GRADE_INDEX = 1;
const DEFAULT_GRADE_RANGE = GRADE_RANGES[DEFAULT_GRADE_INDEX];

export interface SceneState {
  mbmLayer: BoxInstanceLayer | null;
  mbmCatIndex: number;
  mbmGradeIndex: number;
  mbmColorDisp: MbmColorDisplayMode;
  mbmMovementProgress: number;
  mbmFilterByDisplacement: number;
  mbmGradeMinLim: number;
  mbmGradeMaxLim: number;

  setMbmLayer: (layer: BoxInstanceLayer) => void;
  setMbmCatIndex: (val: number) => void;
  setMbmGradeIndex: (index: number) => void;
  setMbmColorDisp: (mode: MbmColorDisplayMode) => void;
  setMovementProgress: (progress: number) => void;
  setFilterByDisplacement: (filterValue: number) => void;
  setGradeLimit: (min: number, max: number) => void;
}

export function createSceneStore() {
  return createStore<SceneState>((set, get) => ({
    mbmLayer: null,
    mbmGradeIndex: DEFAULT_GRADE_INDEX,
    mbmCatIndex: 0,
    mbmColorDisp: 0,
    mbmMovementProgress: 0,
    mbmFilterByDisplacement: 0,
    mbmGradeMinLim: DEFAULT_GRADE_RANGE.min,
    mbmGradeMaxLim: DEFAULT_GRADE_RANGE.max,

    setMbmLayer: (layer) => {
      const {
        mbmCatIndex,
        mbmGradeIndex,
        mbmMovementProgress,
        mbmFilterByDisplacement,
        mbmGradeMinLim,
        mbmGradeMaxLim,
      } = get();

      layer.setCategoryIndex(mbmCatIndex);
      layer.setGradeIndex(mbmGradeIndex);
      layer.setMovementProgress(mbmMovementProgress);
      layer.setFilterByDisplacement(mbmFilterByDisplacement);
      layer.setGradeLimit(mbmGradeMinLim, mbmGradeMaxLim);

      set({ mbmLayer: layer });
    },

    setMbmCatIndex: (val) => {
      if (!Number.isInteger(val) || val < 0 || val > 2) {
        throw new Error("MBM category index must be between 0 and 2.");
      }

      const { mbmLayer } = get();

      mbmLayer?.setCategoryIndex(val);

      set({ mbmCatIndex: val });
    },

    setMbmGradeIndex: (index) => {
      const range = GRADE_RANGES[index];

      if (!range) {
        throw new Error(`Unknown grade index: ${index}`);
      }

      get().mbmLayer?.setGradeIndex(index);
      get().mbmLayer?.setGradeLimit(range.min, range.max);

      set({
        mbmGradeIndex: index,
        mbmGradeMinLim: range.min,
        mbmGradeMaxLim: range.max,
      });
    },

    setMbmColorDisp: (mode) => {
      if (mode !== 0 && mode !== 1) {
        throw new Error("Color display mode must be 0 or 1.");
      }

      get().mbmLayer?.setColorDisplayMode(mode);
      set({ mbmColorDisp: mode });
    },

    setMovementProgress: (val) => {
      const progress = Math.min(1, Math.max(0, val));
      get().mbmLayer?.setMovementProgress(progress);
      set({ mbmMovementProgress: progress });
    },

    setFilterByDisplacement: (filterValue) => {
      const value = Number.isFinite(filterValue)
        ? Math.max(0, filterValue)
        : 0;

      get().mbmLayer?.setFilterByDisplacement(value);
      set({ mbmFilterByDisplacement: value });
    },

    setGradeLimit: (min, max) => {
      const nextMin = Number.isFinite(min) ? min : get().mbmGradeMinLim;
      const nextMax = Number.isFinite(max) ? max : get().mbmGradeMaxLim;

      get().mbmLayer?.setGradeLimit(nextMin, nextMax);
      set({ mbmGradeMinLim: nextMin, mbmGradeMaxLim: nextMax });
    },
  }));
}

export type SceneStore = ReturnType<typeof createSceneStore>;

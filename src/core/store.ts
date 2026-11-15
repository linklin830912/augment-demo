import { createStore } from "zustand/vanilla";
import type { BoxInstanceLayer } from "./layers/instance/BoxInstnaceLayer";

export type MbmColorDisplayMode = 0 | 1;
export interface SceneState {
  mbmLayer: BoxInstanceLayer | null;
  mbmCatIndex: number;
  mbmGradeIndex: number;
  mbmColorDisp: MbmColorDisplayMode;

  setMbmLayer: (layer: BoxInstanceLayer) => void;
  setMbmCatIndex: (val: number) => void;
  setMbmGradeIndex: (index: number) => void;
  setMbmColorDisp: (mode: MbmColorDisplayMode) => void;
}

export function createSceneStore() {
  return createStore<SceneState>((set, get) => ({
    mbmLayer: null,
    mbmGradeIndex: 1,
    mbmCatIndex: 0,
    mbmColorDisp: 0,

    setMbmLayer: (layer) => {
      const { mbmCatIndex } = get();

      // Apply the currently selected category.
      layer.setCategoryIndex(mbmCatIndex);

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
      get().mbmLayer?.setGradeIndex(index);
      set({ mbmGradeIndex: index });
    },

    setMbmColorDisp: (mode) => {
      if (mode !== 0 && mode !== 1) {
        throw new Error("Color display mode must be 0 or 1.");
      }

      get().mbmLayer?.setColorDisplayMode(mode);
      set({ mbmColorDisp: mode });
    },
  }));
}

export type SceneStore = ReturnType<typeof createSceneStore>;

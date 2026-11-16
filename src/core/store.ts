import { createStore } from "zustand/vanilla";
import { GRADE_RANGES } from "./layers/converter/mBMDataToBox";
import type { BoxInstanceLayer } from "./layers/instance/BoxInstnaceLayer";
import type { LineInstanceLayer } from "./layers/instance/LineInstnaceLayer";
import type { MeshInstanceLayer } from "./layers/instance/MeshInstnaceLayer";
import type { PipeInstanceLayer } from "./layers/instance/PipeInstanceLayer";

export type MbmColorDisplayMode = 0 | 1;
export type SurfaceMode = "pre" | "pst";
export type BoundaryMode = "pre" | "pst";
export type LayerId = "mbm" | "blastHole";

export type LayerVisibility = Record<LayerId, boolean>;

const DEFAULT_GRADE_INDEX = 1;
const DEFAULT_GRADE_RANGE = GRADE_RANGES[DEFAULT_GRADE_INDEX];

const DEFAULT_LAYER_VISIBILITY: LayerVisibility = {
  mbm: true,
  blastHole: true,
};

export interface SceneLayers {
  preSurface: MeshInstanceLayer | null;
  mbm: BoxInstanceLayer | null;
  pstSurface: MeshInstanceLayer | null;
  blastHole: PipeInstanceLayer | null;
  preString: LineInstanceLayer | null;
  pstString: LineInstanceLayer | null;
}

function applySurfaceVisibility(
  layers: SceneLayers,
  showSurface: boolean,
  surfaceMode: SurfaceMode,
): void {
  const showPre = showSurface && surfaceMode === "pre";
  const showPst = showSurface && surfaceMode === "pst";

  layers.preSurface?.setVisible(showPre);
  layers.pstSurface?.setVisible(showPst);
}

function applyBoundaryVisibility(
  layers: SceneLayers,
  showBoundary: boolean,
  boundaryMode: BoundaryMode,
): void {
  const showPre = showBoundary && boundaryMode === "pre";
  const showPst = showBoundary && boundaryMode === "pst";

  layers.preString?.setVisible(showPre);
  layers.pstString?.setVisible(showPst);
}

export interface SceneState {
  layers: SceneLayers;
  layerVisibility: LayerVisibility;
  showSurface: boolean;
  surfaceMode: SurfaceMode;
  showBoundary: boolean;
  boundaryMode: BoundaryMode;

  mbmCatIndex: number;
  mbmGradeIndex: number;
  mbmColorDisp: MbmColorDisplayMode;
  mbmMovementProgress: number;
  mbmFilterByDisplacement: number;
  mbmGradeMinLim: number;
  mbmGradeMaxLim: number;

  setLayers: (layers: {
    preSurface: MeshInstanceLayer;
    mbm: BoxInstanceLayer;
    pstSurface: MeshInstanceLayer;
    blastHole: PipeInstanceLayer;
    preString: LineInstanceLayer;
    pstString: LineInstanceLayer;
  }) => void;
  setLayerVisible: (id: LayerId, visible: boolean) => void;
  setShowSurface: (visible: boolean) => void;
  setSurfaceMode: (mode: SurfaceMode) => void;
  setShowBoundary: (visible: boolean) => void;
  setBoundaryMode: (mode: BoundaryMode) => void;
  setMbmCatIndex: (val: number) => void;
  setMbmGradeIndex: (index: number) => void;
  setMbmColorDisp: (mode: MbmColorDisplayMode) => void;
  setMovementProgress: (progress: number) => void;
  setFilterByDisplacement: (filterValue: number) => void;
  setGradeLimit: (min: number, max: number) => void;
}

export function createSceneStore() {
  return createStore<SceneState>((set, get) => ({
    layers: {
      preSurface: null,
      mbm: null,
      pstSurface: null,
      blastHole: null,
      preString: null,
      pstString: null,
    },
    layerVisibility: { ...DEFAULT_LAYER_VISIBILITY },
    showSurface: true,
    surfaceMode: "pre",
    showBoundary: true,
    boundaryMode: "pre",

    mbmGradeIndex: DEFAULT_GRADE_INDEX,
    mbmCatIndex: 0,
    mbmColorDisp: 0,
    mbmMovementProgress: 0,
    mbmFilterByDisplacement: 0,
    mbmGradeMinLim: DEFAULT_GRADE_RANGE.min,
    mbmGradeMaxLim: DEFAULT_GRADE_RANGE.max,

    setLayers: ({
      preSurface,
      mbm,
      pstSurface,
      blastHole,
      preString,
      pstString,
    }) => {
      const {
        layerVisibility,
        showSurface,
        surfaceMode,
        showBoundary,
        boundaryMode,
        mbmCatIndex,
        mbmGradeIndex,
        mbmMovementProgress,
        mbmFilterByDisplacement,
        mbmGradeMinLim,
        mbmGradeMaxLim,
      } = get();

      mbm.setCategoryIndex(mbmCatIndex);
      mbm.setGradeIndex(mbmGradeIndex);
      mbm.setMovementProgress(mbmMovementProgress);
      mbm.setFilterByDisplacement(mbmFilterByDisplacement);
      mbm.setGradeLimit(mbmGradeMinLim, mbmGradeMaxLim);

      const nextLayers = {
        preSurface,
        mbm,
        pstSurface,
        blastHole,
        preString,
        pstString,
      };

      applySurfaceVisibility(nextLayers, showSurface, surfaceMode);
      applyBoundaryVisibility(nextLayers, showBoundary, boundaryMode);
      mbm.setVisible(layerVisibility.mbm);
      blastHole.setVisible(layerVisibility.blastHole);

      set({ layers: nextLayers });
    },

    setLayerVisible: (id, visible) => {
      const { layers, layerVisibility } = get();

      layers[id]?.setVisible(visible);

      set({
        layerVisibility: {
          ...layerVisibility,
          [id]: visible,
        },
      });
    },

    setShowSurface: (visible) => {
      const { layers, surfaceMode } = get();

      applySurfaceVisibility(layers, visible, surfaceMode);
      set({ showSurface: visible });
    },

    setSurfaceMode: (mode) => {
      if (mode !== "pre" && mode !== "pst") {
        throw new Error('Surface mode must be "pre" or "pst".');
      }

      const { layers, showSurface } = get();

      applySurfaceVisibility(layers, showSurface, mode);
      set({ surfaceMode: mode });
    },

    setShowBoundary: (visible) => {
      const { layers, boundaryMode } = get();

      applyBoundaryVisibility(layers, visible, boundaryMode);
      set({ showBoundary: visible });
    },

    setBoundaryMode: (mode) => {
      if (mode !== "pre" && mode !== "pst") {
        throw new Error('Boundary mode must be "pre" or "pst".');
      }

      const { layers, showBoundary } = get();

      applyBoundaryVisibility(layers, showBoundary, mode);
      set({ boundaryMode: mode });
    },

    setMbmCatIndex: (val) => {
      if (!Number.isInteger(val) || val < 0 || val > 2) {
        throw new Error("MBM category index must be between 0 and 2.");
      }

      get().layers.mbm?.setCategoryIndex(val);

      set({ mbmCatIndex: val });
    },

    setMbmGradeIndex: (index) => {
      const range = GRADE_RANGES[index];

      if (!range) {
        throw new Error(`Unknown grade index: ${index}`);
      }

      get().layers.mbm?.setGradeIndex(index);
      get().layers.mbm?.setGradeLimit(range.min, range.max);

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

      get().layers.mbm?.setColorDisplayMode(mode);
      set({ mbmColorDisp: mode });
    },

    setMovementProgress: (val) => {
      const progress = Math.min(1, Math.max(0, val));
      get().layers.mbm?.setMovementProgress(progress);
      set({ mbmMovementProgress: progress });
    },

    setFilterByDisplacement: (filterValue) => {
      const value = Number.isFinite(filterValue)
        ? Math.max(0, filterValue)
        : 0;

      get().layers.mbm?.setFilterByDisplacement(value);
      set({ mbmFilterByDisplacement: value });
    },

    setGradeLimit: (min, max) => {
      const nextMin = Number.isFinite(min) ? min : get().mbmGradeMinLim;
      const nextMax = Number.isFinite(max) ? max : get().mbmGradeMaxLim;

      get().layers.mbm?.setGradeLimit(nextMin, nextMax);
      set({ mbmGradeMinLim: nextMin, mbmGradeMaxLim: nextMax });
    },
  }));
}

export type SceneStore = ReturnType<typeof createSceneStore>;

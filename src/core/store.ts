import * as THREE from "three";
import { createStore } from "zustand/vanilla";
import {
  getAnalysisBounds,
  getAnalysisCenter,
} from "./constants/analysisBounds";
import { GRADE_RANGES } from "./layers/converter/mBMDataToBox";
import type { PlaneControlLayer } from "./layers/control/PlaneControlLayer";
import type { BoxInstanceLayer } from "./layers/instance/BoxInstnaceLayer";
import type { LineInstanceLayer } from "./layers/instance/LineInstnaceLayer";
import type { MeshInstanceLayer } from "./layers/instance/MeshInstnaceLayer";
import type { PipeInstanceLayer } from "./layers/instance/PipeInstanceLayer";
import type { TextLayer } from "./layers/labeling/TextLayer";
import type { BlastHoleData } from "../services/type";
import {
  CLOSE_CAMERA_OFFSET,
  HOME_CAMERA_OFFSET,
} from "./render/ViewportRenderer";
import type { ViewportStore } from "./viewportStore";

export type MbmColorDisplayMode = 0 | 1;
export type SurfaceMode = "pre" | "pst";
export type LayerId = "mbm" | "blastHole";

export type LayerVisibility = Record<LayerId, boolean>;

const DEFAULT_GRADE_INDEX = 1;
const DEFAULT_GRADE_RANGE = GRADE_RANGES[DEFAULT_GRADE_INDEX];
const DEFAULT_SURFACE_MODE: SurfaceMode = "pre";
const DEFAULT_ANALYSIS_CENTER = getAnalysisCenter(DEFAULT_SURFACE_MODE);

const DEFAULT_LAYER_VISIBILITY: LayerVisibility = {
  mbm: true,
  blastHole: true,
};

export interface SceneLayers {
  preSurface: MeshInstanceLayer | null;
  mbm: BoxInstanceLayer | null;
  pstSurface: MeshInstanceLayer | null;
  blastHole: PipeInstanceLayer | null;
  blastHoleLabel: TextLayer | null;
  preString: LineInstanceLayer | null;
  pstString: LineInstanceLayer | null;
  plane: PlaneControlLayer | null;
}

function applySurfaceAndBoundaryVisibility(
  layers: SceneLayers,
  enabled: boolean,
  showSurface: boolean,
  showBoundary: boolean,
  mode: SurfaceMode,
): void {
  const isPre = mode === "pre";

  layers.preSurface?.setVisible(enabled && showSurface && isPre);
  layers.pstSurface?.setVisible(enabled && showSurface && !isPre);
  layers.preString?.setVisible(enabled && showBoundary && isPre);
  layers.pstString?.setVisible(enabled && showBoundary && !isPre);
}

function applyAnalysisPlane(
  plane: PlaneControlLayer | null,
  mbm: BoxInstanceLayer | null,
  mode: SurfaceMode,
  visible: boolean,
  position: { x: number; y: number; z: number },
): void {
  const xyz = new THREE.Vector3(position.x, position.y, position.z);

  if (plane) {
    const bounds = getAnalysisBounds(mode);

    plane.setBound(bounds.min, bounds.max);
    plane.setX(position.x);
    plane.setY(position.y);
    plane.setZ(position.z);
    plane.setVisible(visible);
  }

  mbm?.setPlaneController(visible, xyz);
}

function syncMbmPlaneController(
  mbm: BoxInstanceLayer | null,
  visible: boolean,
  position: { x: number; y: number; z: number },
): void {
  mbm?.setPlaneController(
    visible,
    new THREE.Vector3(position.x, position.y, position.z),
  );
}

export interface SceneState {
  layers: SceneLayers;
  layerVisibility: LayerVisibility;
  showSurfaceAndBoundary: boolean;
  showSurface: boolean;
  showBoundary: boolean;
  showAnalysis: boolean;
  surfaceMode: SurfaceMode;
  analysisX: number;
  analysisY: number;
  analysisZ: number;

  mbmCatIndex: number;
  mbmGradeIndex: number;
  mbmColorDisp: MbmColorDisplayMode;
  mbmMovementProgress: number;
  mbmFilterByDisplacement: number;
  mbmGradeMinLim: number;
  mbmGradeMaxLim: number;
  mbmShowOutline: boolean;
  selectedBlastHoleId: string | null;
  showBlastHoleLabels: boolean;

  setLayers: (layers: {
    preSurface: MeshInstanceLayer;
    mbm: BoxInstanceLayer;
    pstSurface: MeshInstanceLayer;
    blastHole: PipeInstanceLayer;
    blastHoleLabel: TextLayer;
    preString: LineInstanceLayer;
    pstString: LineInstanceLayer;
    plane: PlaneControlLayer;
  }) => void;
  setLayerVisible: (id: LayerId, visible: boolean) => void;
  setShowSurfaceAndBoundary: (visible: boolean) => void;
  setShowSurface: (visible: boolean) => void;
  setShowBoundary: (visible: boolean) => void;
  setShowAnalysis: (visible: boolean) => void;
  setSurfaceMode: (mode: SurfaceMode) => void;
  setAnalysisX: (value: number) => void;
  setAnalysisY: (value: number) => void;
  setAnalysisZ: (value: number) => void;
  setMbmCatIndex: (val: number) => void;
  setMbmGradeIndex: (index: number) => void;
  setMbmColorDisp: (mode: MbmColorDisplayMode) => void;
  setMovementProgress: (progress: number) => void;
  setFilterByDisplacement: (filterValue: number) => void;
  setGradeLimit: (min: number, max: number) => void;
  setShowOutline: (show: boolean) => void;
  setShowBlastHoleLabels: (show: boolean) => void;
  setBlastHoleLabelPending: (bhid: string | null) => void;
  setBlastHolePick: (hole: BlastHoleData | null) => void;
}

export function createSceneStore(viewportStore: ViewportStore) {
  const markDirty = () => viewportStore.getState().markDirty();

  return createStore<SceneState>((set, get) => ({
    layers: {
      preSurface: null,
      mbm: null,
      pstSurface: null,
      blastHole: null,
      blastHoleLabel: null,
      preString: null,
      pstString: null,
      plane: null,
    },
    layerVisibility: { ...DEFAULT_LAYER_VISIBILITY },
    showSurfaceAndBoundary: true,
    showSurface: true,
    showBoundary: true,
    showAnalysis: false,
    surfaceMode: DEFAULT_SURFACE_MODE,
    analysisX: DEFAULT_ANALYSIS_CENTER.x,
    analysisY: DEFAULT_ANALYSIS_CENTER.y,
    analysisZ: DEFAULT_ANALYSIS_CENTER.z,

    mbmGradeIndex: DEFAULT_GRADE_INDEX,
    mbmCatIndex: 0,
    mbmColorDisp: 0,
    mbmMovementProgress: 0,
    mbmFilterByDisplacement: 0,
    mbmGradeMinLim: DEFAULT_GRADE_RANGE.min,
    mbmGradeMaxLim: DEFAULT_GRADE_RANGE.max,
    mbmShowOutline: false,
    selectedBlastHoleId: null,
    showBlastHoleLabels: false,

    setLayers: ({
      preSurface,
      mbm,
      pstSurface,
      blastHole,
      blastHoleLabel,
      preString,
      pstString,
      plane,
    }) => {
      const {
        layerVisibility,
        showSurfaceAndBoundary,
        showSurface,
        showBoundary,
        showAnalysis,
        surfaceMode,
        analysisX,
        analysisY,
        analysisZ,
        mbmCatIndex,
        mbmGradeIndex,
        mbmMovementProgress,
        mbmFilterByDisplacement,
        mbmGradeMinLim,
        mbmGradeMaxLim,
        mbmShowOutline,
        showBlastHoleLabels,
      } = get();

      mbm.setCategoryIndex(mbmCatIndex);
      mbm.setGradeIndex(mbmGradeIndex);
      mbm.setMovementProgress(mbmMovementProgress);
      mbm.setFilterByDisplacement(mbmFilterByDisplacement);
      mbm.setGradeLimit(mbmGradeMinLim, mbmGradeMaxLim);
      mbm.setShowOutline(mbmShowOutline);
      mbm.setBlastHoleIntersection(null);
      blastHoleLabel.setVisible(showBlastHoleLabels);
      blastHoleLabel.setPending(null);
      blastHoleLabel.setIsPicked(null);

      const nextLayers = {
        preSurface,
        mbm,
        pstSurface,
        blastHole,
        blastHoleLabel,
        preString,
        pstString,
        plane,
      };

      applySurfaceAndBoundaryVisibility(
        nextLayers,
        showSurfaceAndBoundary,
        showSurface,
        showBoundary,
        surfaceMode,
      );
      applyAnalysisPlane(plane, mbm, surfaceMode, showAnalysis, {
        x: analysisX,
        y: analysisY,
        z: analysisZ,
      });
      mbm.setVisible(layerVisibility.mbm);
      blastHole.setVisible(layerVisibility.blastHole);

      set({ layers: nextLayers, selectedBlastHoleId: null });
      markDirty();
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
      markDirty();
    },

    setShowSurfaceAndBoundary: (visible) => {
      const { layers, showSurface, showBoundary, surfaceMode } = get();

      applySurfaceAndBoundaryVisibility(
        layers,
        visible,
        showSurface,
        showBoundary,
        surfaceMode,
      );
      set({ showSurfaceAndBoundary: visible });
      markDirty();
    },

    setShowSurface: (visible) => {
      const { layers, showSurfaceAndBoundary, showBoundary, surfaceMode } =
        get();

      applySurfaceAndBoundaryVisibility(
        layers,
        showSurfaceAndBoundary,
        visible,
        showBoundary,
        surfaceMode,
      );
      set({ showSurface: visible });
      markDirty();
    },

    setShowBoundary: (visible) => {
      const { layers, showSurfaceAndBoundary, showSurface, surfaceMode } =
        get();

      applySurfaceAndBoundaryVisibility(
        layers,
        showSurfaceAndBoundary,
        showSurface,
        visible,
        surfaceMode,
      );
      set({ showBoundary: visible });
      markDirty();
    },

    setShowAnalysis: (visible) => {
      const { layers, analysisX, analysisY, analysisZ } = get();

      layers.plane?.setVisible(visible);
      syncMbmPlaneController(layers.mbm, visible, {
        x: analysisX,
        y: analysisY,
        z: analysisZ,
      });
      set({ showAnalysis: visible });
      markDirty();
    },

    setSurfaceMode: (mode) => {
      if (mode !== "pre" && mode !== "pst") {
        throw new Error('Surface mode must be "pre" or "pst".');
      }

      const {
        layers,
        showSurfaceAndBoundary,
        showSurface,
        showBoundary,
        showAnalysis,
      } = get();
      const center = getAnalysisCenter(mode);

      applySurfaceAndBoundaryVisibility(
        layers,
        showSurfaceAndBoundary,
        showSurface,
        showBoundary,
        mode,
      );
      applyAnalysisPlane(layers.plane, layers.mbm, mode, showAnalysis, center);

      set({
        surfaceMode: mode,
        analysisX: center.x,
        analysisY: center.y,
        analysisZ: center.z,
      });
      markDirty();
    },

    setAnalysisX: (value) => {
      const { layers, analysisY, analysisZ, showAnalysis } = get();
      const next = Number.isFinite(value) ? value : get().analysisX;

      layers.plane?.setX(next);
      syncMbmPlaneController(layers.mbm, showAnalysis, {
        x: next,
        y: analysisY,
        z: analysisZ,
      });
      set({ analysisX: next });
      markDirty();
    },

    setAnalysisY: (value) => {
      const { layers, analysisX, analysisZ, showAnalysis } = get();
      const next = Number.isFinite(value) ? value : get().analysisY;

      layers.plane?.setY(next);
      syncMbmPlaneController(layers.mbm, showAnalysis, {
        x: analysisX,
        y: next,
        z: analysisZ,
      });
      set({ analysisY: next });
      markDirty();
    },

    setAnalysisZ: (value) => {
      const { layers, analysisX, analysisY, showAnalysis } = get();
      const next = Number.isFinite(value) ? value : get().analysisZ;

      layers.plane?.setZ(next);
      syncMbmPlaneController(layers.mbm, showAnalysis, {
        x: analysisX,
        y: analysisY,
        z: next,
      });
      set({ analysisZ: next });
      markDirty();
    },

    setMbmCatIndex: (val) => {
      if (!Number.isInteger(val) || val < 0 || val > 2) {
        throw new Error("MBM category index must be between 0 and 2.");
      }

      get().layers.mbm?.setCategoryIndex(val);

      set({ mbmCatIndex: val });
      markDirty();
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
      markDirty();
    },

    setMbmColorDisp: (mode) => {
      if (mode !== 0 && mode !== 1) {
        throw new Error("Color display mode must be 0 or 1.");
      }

      get().layers.mbm?.setColorDisplayMode(mode);
      set({ mbmColorDisp: mode });
      markDirty();
    },

    setMovementProgress: (val) => {
      const progress = Math.min(1, Math.max(0, val));
      get().layers.mbm?.setMovementProgress(progress);
      set({ mbmMovementProgress: progress });
      markDirty();
    },

    setFilterByDisplacement: (filterValue) => {
      const value = Number.isFinite(filterValue) ? Math.max(0, filterValue) : 0;

      get().layers.mbm?.setFilterByDisplacement(value);
      set({ mbmFilterByDisplacement: value });
      markDirty();
    },

    setGradeLimit: (min, max) => {
      const nextMin = Number.isFinite(min) ? min : get().mbmGradeMinLim;
      const nextMax = Number.isFinite(max) ? max : get().mbmGradeMaxLim;

      get().layers.mbm?.setGradeLimit(nextMin, nextMax);
      set({ mbmGradeMinLim: nextMin, mbmGradeMaxLim: nextMax });
      markDirty();
    },

    setShowOutline: (show) => {
      get().layers.mbm?.setShowOutline(show);
      set({ mbmShowOutline: show });
      markDirty();
    },

    setShowBlastHoleLabels: (show) => {
      get().layers.blastHoleLabel?.setVisible(show);
      set({ showBlastHoleLabels: show });
      markDirty();
    },

    setBlastHoleLabelPending: (bhid) => {
      if (bhid == null || bhid.trim() === "") {
        get().layers.blastHoleLabel?.setPending(null);
        markDirty();
        return;
      }

      const labelId = Number(bhid);

      get().layers.blastHoleLabel?.setPending(
        Number.isFinite(labelId) ? labelId : null,
      );
      markDirty();
    },

    setBlastHolePick: (hole) => {
      if (hole == null) {
        get().layers.mbm?.setBlastHoleIntersection(null, 0);
        get().layers.blastHoleLabel?.setPending(null);
        get().layers.blastHoleLabel?.setIsPicked(null);
        viewportStore.getState().flyHome();
        set({ selectedBlastHoleId: null });
        markDirty();
        return;
      }

      const xyzw = new THREE.Vector4(
        hole.XCOLLAR,
        hole.YCOLLAR,
        hole.ZCOLLAR,
        hole.DEPTH + hole.Subdrill,
      );
      const radius = Math.max(0, hole.Diameter / 2) / 200;
      const target = new THREE.Vector3(
        hole.XCOLLAR,
        hole.YCOLLAR,
        hole.ZCOLLAR,
      );
      const position = target.clone().add(CLOSE_CAMERA_OFFSET);
      const labelId = Number(hole.BHID);

      get().layers.mbm?.setBlastHoleIntersection(xyzw, radius);
      get().layers.blastHoleLabel?.setIsPicked(
        Number.isFinite(labelId) ? labelId : null,
      );
      viewportStore.getState().flyTo(position, target);
      set({ selectedBlastHoleId: String(hole.BHID) });
      markDirty();
    },
  }));
}

export type SceneStore = ReturnType<typeof createSceneStore>;

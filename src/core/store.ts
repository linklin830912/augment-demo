import * as THREE from "three";
import { createStore } from "zustand/vanilla";
import {
  getAnalysisBounds,
  getAnalysisCenter,
  resolveAnalysisMode,
  type SurfaceMode,
} from "./constants/analysisBounds";
import { GRADE_RANGES } from "./layers/instance/MbmGroupInstanceLayer";
import type { PlaneControlLayer } from "./layers/control/PlaneControlLayer";
import type { BoxInstanceLayer } from "./layers/instance/BoxInstnaceLayer";
import type { LineInstanceLayer } from "./layers/instance/LineInstnaceLayer";
import type { LineSegInstanceLayer } from "./layers/instance/LineSegInstnaceLayer";
import type { MbmGroupInstanceLayer } from "./layers/instance/MbmGroupInstanceLayer";
import type { MeshInstanceLayer } from "./layers/instance/MeshInstnaceLayer";
import type { PipeInstanceLayer } from "./layers/instance/PipeInstanceLayer";
import type { TextLayer } from "./layers/labeling/TextLayer";
import type { ShareMbmData } from "./layers/perf/ShareMbmData";
import type { BlastHoleData } from "../services/type";
import { CLOSE_CAMERA_OFFSET } from "./render/ViewportRenderer";
import type { ViewportStore } from "./viewportStore";

export type MbmColorDisplayMode = 0 | 1;
export type { SurfaceMode };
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
  mbmLineSeg: LineSegInstanceLayer | null;
  pstSurface: MeshInstanceLayer | null;
  blastHole: PipeInstanceLayer | null;
  blastHoleLabel: TextLayer | null;
  preString: LineInstanceLayer | null;
  pstString: LineInstanceLayer | null;
  plane: PlaneControlLayer | null;
}

type MbmControlLayer = MbmGroupInstanceLayer;

function forEachMbmLayer(
  layers: Pick<SceneLayers, "mbm" | "mbmLineSeg">,
  fn: (layer: MbmControlLayer) => void,
): void {
  if (layers.mbm) fn(layers.mbm);
  if (layers.mbmLineSeg) fn(layers.mbmLineSeg);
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

function isSurfaceVisible(
  showSurfaceAndBoundary: boolean,
  showSurface: boolean,
): boolean {
  return showSurfaceAndBoundary && showSurface;
}

function syncSurfacePlaneController(
  layers: Pick<SceneLayers, "preSurface" | "pstSurface">,
  surfaceVisible: boolean,
  analysisVisible: boolean,
  position: { x: number; y: number; z: number },
): void {
  const allow = analysisVisible && surfaceVisible;
  const xyz = new THREE.Vector3(position.x, position.y, position.z);

  layers.preSurface?.setPlaneController(allow, xyz);
  layers.pstSurface?.setPlaneController(allow, xyz);
}

function applyAnalysisPlane(
  plane: PlaneControlLayer | null,
  layers: Pick<SceneLayers, "mbm" | "mbmLineSeg" | "preSurface" | "pstSurface">,
  surfaceMode: SurfaceMode,
  surfaceVisible: boolean,
  visible: boolean,
  position: { x: number; y: number; z: number },
): void {
  const xyz = new THREE.Vector3(position.x, position.y, position.z);
  const analysisMode = resolveAnalysisMode(surfaceMode, surfaceVisible);

  if (plane) {
    const bounds = getAnalysisBounds(analysisMode);

    plane.setBound(bounds.min, bounds.max);
    plane.setX(position.x);
    plane.setY(position.y);
    plane.setZ(position.z);
    plane.setVisible(visible);
  }

  forEachMbmLayer(layers, (layer) => {
    layer.setPlaneController(visible, xyz);
  });

  syncSurfacePlaneController(layers, surfaceVisible, visible, position);
}

function syncMbmPlaneController(
  layers: Pick<SceneLayers, "mbm" | "mbmLineSeg" | "preSurface" | "pstSurface">,
  visible: boolean,
  surfaceVisible: boolean,
  position: { x: number; y: number; z: number },
): void {
  const xyz = new THREE.Vector3(position.x, position.y, position.z);

  forEachMbmLayer(layers, (layer) => {
    layer.setPlaneController(visible, xyz);
  });

  syncSurfacePlaneController(layers, surfaceVisible, visible, position);
}

export interface SceneState {
  layers: SceneLayers;
  shareMbmData: ShareMbmData | null;
  layerVisibility: LayerVisibility;
  showSurfaceAndBoundary: boolean;
  showSurface: boolean;
  showBoundary: boolean;
  surfaceOpacity: number;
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
  mbmShowMovement: boolean;
  selectedBlastHoleId: string | null;
  showBlastHoleLabels: boolean;

  setLayers: (layers: {
    preSurface: MeshInstanceLayer;
    mbm: BoxInstanceLayer;
    mbmLineSeg: LineSegInstanceLayer;
    pstSurface: MeshInstanceLayer;
    blastHole: PipeInstanceLayer;
    blastHoleLabel: TextLayer;
    preString: LineInstanceLayer;
    pstString: LineInstanceLayer;
    plane: PlaneControlLayer;
    shareMbmData: ShareMbmData;
  }) => void;
  setLayerVisible: (id: LayerId, visible: boolean) => void;
  setShowSurfaceAndBoundary: (visible: boolean) => void;
  setShowSurface: (visible: boolean) => void;
  setShowBoundary: (visible: boolean) => void;
  setSurfaceOpacity: (opacity: number) => void;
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
  setShowMovement: (show: boolean) => void;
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
      mbmLineSeg: null,
      pstSurface: null,
      blastHole: null,
      blastHoleLabel: null,
      preString: null,
      pstString: null,
      plane: null,
    },
    shareMbmData: null,
    layerVisibility: { ...DEFAULT_LAYER_VISIBILITY },
    showSurfaceAndBoundary: true,
    showSurface: true,
    showBoundary: true,
    surfaceOpacity: 0.65,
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
    mbmShowMovement: false,
    selectedBlastHoleId: null,
    showBlastHoleLabels: false,

    setLayers: ({
      preSurface,
      mbm,
      mbmLineSeg,
      pstSurface,
      blastHole,
      blastHoleLabel,
      preString,
      pstString,
      plane,
      shareMbmData,
    }) => {
      const {
        layerVisibility,
        showSurfaceAndBoundary,
        showSurface,
        showBoundary,
        surfaceOpacity,
        showAnalysis,
        surfaceMode,
        analysisX,
        analysisY,
        analysisZ,
        mbmCatIndex,
        mbmGradeIndex,
        mbmColorDisp,
        mbmMovementProgress,
        mbmFilterByDisplacement,
        mbmGradeMinLim,
        mbmGradeMaxLim,
        mbmShowOutline,
        mbmShowMovement,
        showBlastHoleLabels,
      } = get();

      const nextLayers = {
        preSurface,
        mbm,
        mbmLineSeg,
        pstSurface,
        blastHole,
        blastHoleLabel,
        preString,
        pstString,
        plane,
      };

      forEachMbmLayer(nextLayers, (layer) => {
        layer.setCategoryIndex(mbmCatIndex);
        layer.setGradeIndex(mbmGradeIndex);
        layer.setColorDisplayMode(mbmColorDisp);
        layer.setMovementProgress(mbmMovementProgress);
        layer.setFilterByDisplacement(mbmFilterByDisplacement);
        layer.setGradeLimit(mbmGradeMinLim, mbmGradeMaxLim);
        layer.setBlastHoleIntersection(null);
      });

      // Outline exists on the box layer only.
      mbm.setShowOutline(mbmShowOutline);
      mbm.setVisible(layerVisibility.mbm);
      mbmLineSeg.setVisible(layerVisibility.mbm && mbmShowMovement);

      preSurface.setOpacity(surfaceOpacity);
      pstSurface.setOpacity(surfaceOpacity);

      blastHoleLabel.setVisible(showBlastHoleLabels);
      blastHoleLabel.setPending(null);
      blastHoleLabel.setIsPicked(null);

      applySurfaceAndBoundaryVisibility(
        nextLayers,
        showSurfaceAndBoundary,
        showSurface,
        showBoundary,
        surfaceMode,
      );
      applyAnalysisPlane(
        plane,
        nextLayers,
        surfaceMode,
        isSurfaceVisible(showSurfaceAndBoundary, showSurface),
        showAnalysis,
        {
          x: analysisX,
          y: analysisY,
          z: analysisZ,
        },
      );
      blastHole.setVisible(layerVisibility.blastHole);

      set({
        layers: nextLayers,
        shareMbmData,
        selectedBlastHoleId: null,
      });
      markDirty();
    },

    setLayerVisible: (id, visible) => {
      const { layers, layerVisibility, mbmShowMovement } = get();

      layers[id]?.setVisible(visible);

      if (id === "mbm") {
        layers.mbmLineSeg?.setVisible(visible && mbmShowMovement);
      }

      set({
        layerVisibility: {
          ...layerVisibility,
          [id]: visible,
        },
      });
      markDirty();
    },

    setShowSurfaceAndBoundary: (visible) => {
      const {
        layers,
        showSurface,
        showBoundary,
        surfaceMode,
        showAnalysis,
        analysisX,
        analysisY,
        analysisZ,
      } = get();

      applySurfaceAndBoundaryVisibility(
        layers,
        visible,
        showSurface,
        showBoundary,
        surfaceMode,
      );

      if (showAnalysis) {
        applyAnalysisPlane(
          layers.plane,
          layers,
          surfaceMode,
          isSurfaceVisible(visible, showSurface),
          true,
          { x: analysisX, y: analysisY, z: analysisZ },
        );
      }

      set({ showSurfaceAndBoundary: visible });
      markDirty();
    },

    setShowSurface: (visible) => {
      const {
        layers,
        showSurfaceAndBoundary,
        showBoundary,
        surfaceMode,
        showAnalysis,
        analysisX,
        analysisY,
        analysisZ,
      } = get();

      applySurfaceAndBoundaryVisibility(
        layers,
        showSurfaceAndBoundary,
        visible,
        showBoundary,
        surfaceMode,
      );

      if (showAnalysis) {
        applyAnalysisPlane(
          layers.plane,
          layers,
          surfaceMode,
          isSurfaceVisible(showSurfaceAndBoundary, visible),
          true,
          { x: analysisX, y: analysisY, z: analysisZ },
        );
      }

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

    setSurfaceOpacity: (opacity) => {
      const next = Math.min(
        1,
        Math.max(0, Number.isFinite(opacity) ? opacity : 0.65),
      );
      const { layers } = get();

      layers.preSurface?.setOpacity(next);
      layers.pstSurface?.setOpacity(next);
      set({ surfaceOpacity: next });
      markDirty();
    },

    setShowAnalysis: (visible) => {
      const {
        layers,
        surfaceMode,
        showSurfaceAndBoundary,
        showSurface,
        analysisX,
        analysisY,
        analysisZ,
      } = get();

      applyAnalysisPlane(
        layers.plane,
        layers,
        surfaceMode,
        isSurfaceVisible(showSurfaceAndBoundary, showSurface),
        visible,
        { x: analysisX, y: analysisY, z: analysisZ },
      );

      if (visible) {
        viewportStore.getState().flyHome();
      }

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
      const surfaceVisible = isSurfaceVisible(
        showSurfaceAndBoundary,
        showSurface,
      );
      const analysisMode = resolveAnalysisMode(mode, surfaceVisible);
      const center = getAnalysisCenter(analysisMode);

      applySurfaceAndBoundaryVisibility(
        layers,
        showSurfaceAndBoundary,
        showSurface,
        showBoundary,
        mode,
      );
      applyAnalysisPlane(
        layers.plane,
        layers,
        mode,
        surfaceVisible,
        showAnalysis,
        center,
      );

      set({
        surfaceMode: mode,
        analysisX: center.x,
        analysisY: center.y,
        analysisZ: center.z,
      });
      markDirty();
    },

    setAnalysisX: (value) => {
      const {
        layers,
        analysisY,
        analysisZ,
        showAnalysis,
        showSurfaceAndBoundary,
        showSurface,
      } = get();
      const next = Number.isFinite(value) ? value : get().analysisX;

      layers.plane?.setX(next);
      syncMbmPlaneController(
        layers,
        showAnalysis,
        isSurfaceVisible(showSurfaceAndBoundary, showSurface),
        {
          x: next,
          y: analysisY,
          z: analysisZ,
        },
      );
      set({ analysisX: next });
      markDirty();
    },

    setAnalysisY: (value) => {
      const {
        layers,
        analysisX,
        analysisZ,
        showAnalysis,
        showSurfaceAndBoundary,
        showSurface,
      } = get();
      const next = Number.isFinite(value) ? value : get().analysisY;

      layers.plane?.setY(next);
      syncMbmPlaneController(
        layers,
        showAnalysis,
        isSurfaceVisible(showSurfaceAndBoundary, showSurface),
        {
          x: analysisX,
          y: next,
          z: analysisZ,
        },
      );
      set({ analysisY: next });
      markDirty();
    },

    setAnalysisZ: (value) => {
      const {
        layers,
        analysisX,
        analysisY,
        showAnalysis,
        showSurfaceAndBoundary,
        showSurface,
      } = get();
      const next = Number.isFinite(value) ? value : get().analysisZ;

      layers.plane?.setZ(next);
      syncMbmPlaneController(
        layers,
        showAnalysis,
        isSurfaceVisible(showSurfaceAndBoundary, showSurface),
        {
          x: analysisX,
          y: analysisY,
          z: next,
        },
      );
      set({ analysisZ: next });
      markDirty();
    },

    setMbmCatIndex: (val) => {
      if (!Number.isInteger(val) || val < 0 || val > 2) {
        throw new Error("MBM category index must be between 0 and 2.");
      }

      forEachMbmLayer(get().layers, (layer) => {
        layer.setCategoryIndex(val);
      });

      set({ mbmCatIndex: val });
      markDirty();
    },

    setMbmGradeIndex: (index) => {
      const range = GRADE_RANGES[index];

      if (!range) {
        throw new Error(`Unknown grade index: ${index}`);
      }

      forEachMbmLayer(get().layers, (layer) => {
        layer.setGradeIndex(index);
        layer.setGradeLimit(range.min, range.max);
      });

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

      forEachMbmLayer(get().layers, (layer) => {
        layer.setColorDisplayMode(mode);
      });
      set({ mbmColorDisp: mode });
      markDirty();
    },

    setMovementProgress: (val) => {
      const progress = Math.min(1, Math.max(0, val));

      forEachMbmLayer(get().layers, (layer) => {
        layer.setMovementProgress(progress);
      });
      set({ mbmMovementProgress: progress });
      markDirty();
    },

    setFilterByDisplacement: (filterValue) => {
      const value = Number.isFinite(filterValue) ? Math.max(0, filterValue) : 0;

      forEachMbmLayer(get().layers, (layer) => {
        layer.setFilterByDisplacement(value);
      });
      set({ mbmFilterByDisplacement: value });
      markDirty();
    },

    setGradeLimit: (min, max) => {
      const nextMin = Number.isFinite(min) ? min : get().mbmGradeMinLim;
      const nextMax = Number.isFinite(max) ? max : get().mbmGradeMaxLim;

      forEachMbmLayer(get().layers, (layer) => {
        layer.setGradeLimit(nextMin, nextMax);
      });
      set({ mbmGradeMinLim: nextMin, mbmGradeMaxLim: nextMax });
      markDirty();
    },

    setShowOutline: (show) => {
      // Outline uniform exists on the box layer only.
      get().layers.mbm?.setShowOutline(show);
      set({ mbmShowOutline: show });
      markDirty();
    },

    setShowMovement: (show) => {
      const { layers, layerVisibility } = get();

      layers.mbmLineSeg?.setVisible(layerVisibility.mbm && show);
      set({ mbmShowMovement: show });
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
        forEachMbmLayer(get().layers, (layer) => {
          layer.setBlastHoleIntersection(null, 0);
        });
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

      forEachMbmLayer(get().layers, (layer) => {
        layer.setBlastHoleIntersection(xyzw, radius);
      });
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

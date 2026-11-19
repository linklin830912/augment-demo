import * as THREE from "three";
import { BoxInstanceLayer } from "./layers/instance/BoxInstnaceLayer";
import type { MbmData, SurfaceData } from "../services/type";
import { stream } from "../services/stream";
import { surfaceDataToMesh } from "./layers/converter/surfaceDataToMesh";
import { MeshInstanceLayer } from "./layers/instance/MeshInstnaceLayer";
import { getBlastHoles, getPreString, getPstString } from "../services/api";
import { createSceneStore } from "./store";
import { PipeInstanceLayer } from "./layers/instance/PipeInstanceLayer";
import { blastHoleDataToPipe } from "./layers/converter/blastHoleDataToPipe";
import { blastHoleDataToText } from "./layers/converter/blastHoleDataToText";
import { LineInstanceLayer } from "./layers/instance/LineInstnaceLayer";
import { PlaneControlLayer } from "./layers/control/PlaneControlLayer";
import {
  getAnalysisBounds,
  resolveAnalysisMode,
} from "./constants/analysisBounds";
import { ViewportRenderer } from "./render/ViewportRenderer";
import { stringDataToPosition } from "./layers/converter/stringDataToPosition";
import { createViewportStore } from "./viewportStore";
import { TextLayer } from "./layers/labeling/TextLayer";
import { LineSegInstanceLayer } from "./layers/instance/LineSegInstnaceLayer";
import { ShareMbmData } from "./layers/perf/ShareMbmData";
import { mBMDataToShareMbm } from "./layers/converter/mBMDataToShareMbm";

export class Engine {
  readonly viewportStore = createViewportStore();
  readonly sceneStore = createSceneStore(this.viewportStore);
  readonly scene: THREE.Scene;

  readonly viewportMain: ViewportRenderer;
  readonly viewport0: ViewportRenderer;
  readonly viewport1: ViewportRenderer;
  readonly viewport2: ViewportRenderer;

  private animationFrameId: number | null = null;
  private disposed = false;

  constructor(
    containerMain: HTMLElement,
    container0: HTMLElement,
    container1: HTMLElement,
    container2: HTMLElement,
  ) {
    // Scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x20242a);

    // Viewports
    this.viewportMain = new ViewportRenderer(
      this.scene,
      containerMain,
      "perspective",
    );

    this.viewport0 = new ViewportRenderer(this.scene, container0, "xy");

    this.viewport1 = new ViewportRenderer(this.scene, container1, "yz");

    this.viewport2 = new ViewportRenderer(this.scene, container2, "xz");

    this.viewportStore.getState().setViewports({
      main: this.viewportMain,
      "0": this.viewport0,
      "1": this.viewport1,
      "2": this.viewport2,
    });

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1);
    this.scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 2);
    directionalLight.position.set(100, 100, 200);
    this.scene.add(directionalLight);

    // Start rendering
    this.animate();
  }

  async initialize(isDisposed: () => boolean): Promise<void> {
    const shouldStop = (): boolean => this.disposed || isDisposed();

    if (shouldStop()) return;

    // Layers
    const preSurfaceLayer = new MeshInstanceLayer(
      this.scene,
      new THREE.Color("#A9825A"),
    );

    const capacity = 394017;
    const shareMbmData = new ShareMbmData(capacity);
    const mbmLayer = new BoxInstanceLayer(this.scene, shareMbmData);
    const memLineSegLayer = new LineSegInstanceLayer(this.scene, shareMbmData);

    const preStringLayer = new LineInstanceLayer(
      this.scene,
      new THREE.Color("red"),
    );

    const pstStringLayer = new LineInstanceLayer(
      this.scene,
      new THREE.Color("red"),
    );

    const pstSurfaceLayer = new MeshInstanceLayer(
      this.scene,
      new THREE.Color("#A9825A"),
    );

    const blastHoleLayer = new PipeInstanceLayer(this.scene);
    const textLayer = new TextLayer(this.scene);

    const { surfaceMode, showSurfaceAndBoundary, showSurface } =
      this.sceneStore.getState();
    const analysisBounds = getAnalysisBounds(
      resolveAnalysisMode(surfaceMode, showSurfaceAndBoundary && showSurface),
    );

    const planeLayer = new PlaneControlLayer(
      this.scene,
      analysisBounds.min,
      analysisBounds.max,
    );

    if (shouldStop()) return;

    this.sceneStore.getState().setLayers({
      preSurface: preSurfaceLayer,
      mbm: mbmLayer,
      mbmLineSeg: memLineSegLayer,
      pstSurface: pstSurfaceLayer,
      blastHole: blastHoleLayer,
      blastHoleLabel: textLayer,
      preString: preStringLayer,
      pstString: pstStringLayer,
      plane: planeLayer,
      shareMbmData,
    });

    this.viewportStore.getState().setIsStreaming(true);

    await Promise.all([
      (async () => {
        const data = await getBlastHoles();

        if (shouldStop()) return;

        blastHoleLayer.addData(blastHoleDataToPipe(data));
        textLayer.addData(blastHoleDataToText(data));
      })(),

      (async () => {
        const data = await getPreString();

        if (shouldStop()) return;

        preStringLayer.addData(stringDataToPosition(data));
      })(),

      (async () => {
        const data = await getPstString();

        if (shouldStop()) return;

        pstStringLayer.addData(stringDataToPosition(data));
      })(),

      stream<MbmData>({
        url: "/data/output/1_mbm.csv",
        onChunk: (rows) => {
          if (shouldStop()) return;

          const shareData = mBMDataToShareMbm(rows);
          const { start, end } = shareMbmData.addData(shareData);
          mbmLayer.addData(start, end);
          memLineSegLayer.addData(start, end);
        },
      }),

      stream<SurfaceData>({
        url: "/data/input/1_pre_surface.csv",
        onChunk: (rows, total) => {
          if (shouldStop()) return;

          preSurfaceLayer.addData(surfaceDataToMesh(rows, total));
        },
      }),

      stream<SurfaceData>({
        url: "/data/input/1_pst_surface.csv",
        onChunk: (rows, total) => {
          if (shouldStop()) return;

          pstSurfaceLayer.addData(surfaceDataToMesh(rows, total));
        },
      }),
    ]);

    this.viewportStore.getState().setIsStreaming(false);
  }

  private animate = (): void => {
    if (this.disposed) return;

    this.animationFrameId = requestAnimationFrame(this.animate);

    this.viewportMain.render();
    this.viewport0.render();
    this.viewport1.render();
    this.viewport2.render();
  };

  dispose(): void {
    if (this.disposed) return;

    this.disposed = true;

    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }

    const { layers, shareMbmData } = this.sceneStore.getState();

    layers.preSurface?.dispose(this.scene);
    layers.pstSurface?.dispose(this.scene);
    layers.mbm?.dispose(this.scene);
    layers.mbmLineSeg?.dispose(this.scene);
    layers.blastHole?.dispose(this.scene);
    layers.blastHoleLabel?.dispose(this.scene);
    layers.preString?.dispose();
    layers.pstString?.dispose();
    layers.plane?.dispose();

    shareMbmData?.dispose();

    this.sceneStore.setState({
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
    });

    // Dispose any remaining scene geometry and materials (e.g. leftovers).
    this.scene.traverse((object) => {
      if (
        object instanceof THREE.Mesh ||
        object instanceof THREE.Line ||
        object instanceof THREE.Points
      ) {
        object.geometry.dispose();

        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];

        materials.forEach((material) => material.dispose());
      }
    });

    // Dispose each viewport and its WebGL renderer.
    this.viewportMain.dispose();
    this.viewport0.dispose();
    this.viewport1.dispose();
    this.viewport2.dispose();
  }
}

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

import { BoxInstanceLayer } from "./layers/instance/BoxInstnaceLayer";
import { mBMDataToBox } from "./layers/converter/mBMDataToBox";
import type { MbmData } from "../services/type";
import { stream } from "../services/stream";
import { MeshInstanceLayer } from "./layers/instance/MeshInstnaceLayer";
import { getBlastHoles, getPreString, getPstString } from "../services/api";
import { createSceneStore } from "./store";
import { PipeInstanceLayer } from "./layers/instance/PipeInstanceLayer";
import { blastHoleDataToPipe } from "./layers/converter/blastHoleDataToPipe";
import { LineInstanceLayer } from "./layers/instance/LineInstnaceLayer";
import { stringDataToPosition } from "./layers/converter/stringDataToPosition";
import { PlaneControlLayer } from "./layers/control/PlaneControlLayer";
import { getAnalysisBounds } from "./constants/analysisBounds";
import { ViewportRenderer } from "./render/ViewportRenderer";
import { setupCamera } from "./camera/setupCamera";

export class Engine {
  readonly sceneStore = createSceneStore();
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly renderer: THREE.WebGLRenderer;
  readonly controls: OrbitControls;

  private viewport: ViewportRenderer;
  private container: HTMLElement;

  private animationFrameId: number | null = null;
  private resizeObserver: ResizeObserver;

  private disposed = false;

  constructor(container: HTMLElement) {
    this.container = container;

    // Scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x20242a);

    // Camera
    const width = container.clientWidth || 1;
    const height = container.clientHeight || 1;

    const target = new THREE.Vector3(567.65, 206.27, 40);
    const cameras = setupCamera(width, height, target);

    this.camera = cameras.perspective;

    // Renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height);

    container.appendChild(this.renderer.domElement);

    // Multiple viewport renderer
    this.viewport = new ViewportRenderer(this.renderer, this.scene, cameras);

    // Basic lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1);
    this.scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 2);
    directionalLight.position.set(100, 100, 200);
    this.scene.add(directionalLight);

    // Camera controls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);

    this.controls.target.copy(target);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;

    this.controls.enableRotate = true;
    this.controls.enableZoom = true;
    this.controls.enablePan = true;

    this.controls.screenSpacePanning = true;

    this.controls.update();

    // Resize handling
    this.resizeObserver = new ResizeObserver(() => {
      this.resize();
    });

    this.resizeObserver.observe(container);

    // Start rendering
    this.animate();
  }

  async initialize(
    isDisposed: () => boolean = () => this.disposed,
  ): Promise<void> {
    if (isDisposed()) return;

    // Create layers
    const preSurfaceLayer = new MeshInstanceLayer(
      this.scene,
      new THREE.Color("#A9825A"),
    );

    const mbmLayer = new BoxInstanceLayer(this.scene, 394017);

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

    // Analysis planes
    const { surfaceMode } = this.sceneStore.getState();
    const analysisBounds = getAnalysisBounds(surfaceMode);

    const planeLayer = new PlaneControlLayer(
      this.scene,
      analysisBounds.min,
      analysisBounds.max,
    );

    // Register layers
    this.sceneStore.getState().setLayers({
      preSurface: preSurfaceLayer,
      mbm: mbmLayer,
      pstSurface: pstSurfaceLayer,
      blastHole: blastHoleLayer,
      preString: preStringLayer,
      pstString: pstStringLayer,
      plane: planeLayer,
    });

    // Load data
    await Promise.all([
      (async () => {
        const data = await getBlastHoles();

        if (isDisposed()) return;

        blastHoleLayer.addData(blastHoleDataToPipe(data));
      })(),

      (async () => {
        const data = await getPreString();

        if (isDisposed()) return;

        preStringLayer.addData(stringDataToPosition(data));
      })(),

      (async () => {
        const data = await getPstString();

        if (isDisposed()) return;

        pstStringLayer.addData(stringDataToPosition(data));
      })(),

      stream<MbmData>({
        url: "/data/output/1_mbm.csv",

        onChunk: (rows) => {
          if (isDisposed()) return;

          mbmLayer.addData(mBMDataToBox(rows));
        },
      }),

      // Pre-surface streaming
      // stream<SurfaceData>({
      //   url: "/data/input/1_pre_surface.csv",
      //   onChunk: (rows, total) => {
      //     if (isDisposed()) return;
      //     preSurfaceLayer.addData(surfaceDataToMesh(rows, total));
      //   },
      // }),

      // Post-surface streaming
      // stream<SurfaceData>({
      //   url: "/data/input/1_pst_surface.csv",
      //   onChunk: (rows, total) => {
      //     if (isDisposed()) return;
      //     pstSurfaceLayer.addData(surfaceDataToMesh(rows, total));
      //   },
      // }),
    ]);
  }

  private animate = (): void => {
    if (this.disposed) return;

    this.animationFrameId = requestAnimationFrame(this.animate);

    this.controls.update();

    this.viewport.render();
  };

  private resize(): void {
    if (this.disposed) return;

    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    if (width === 0 || height === 0) return;

    this.renderer.setSize(width, height);

    this.viewport.resize(width, height);
  }

  setHideSatelliteViewport(hide: boolean): void {
    this.viewport.setHideSatelliteViewport(hide);
  }

  dispose(): void {
    if (this.disposed) return;

    this.disposed = true;

    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }

    this.resizeObserver.disconnect();

    this.controls.dispose();

    this.scene.traverse((object) => {
      if (object instanceof THREE.Mesh || object instanceof THREE.Line) {
        object.geometry.dispose();

        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];

        materials.forEach((material) => material.dispose());
      }
    });

    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}

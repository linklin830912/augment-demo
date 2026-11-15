import * as THREE from "three";
import { createTest } from "./test";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { BoxInstanceLayer } from "./layers/instance/BoxInstnaceLayer";
import { mBMDataToBox } from "./layers/converter/mBMDataToBox";
import type { MbmData, SurfaceData } from "../services/type";
import { stream } from "../services/stream";
import { surfaceDataToMesh } from "./layers/converter/surfaceDataToMesh";
import { MeshInstanceLayer } from "./layers/instance/MeshInstnaceLayer";
import { getPreSurface } from "../services/api";
import { createMeshLayer } from "./layers/createMeshLayer";
import { createSceneStore } from "./store";

export class Engine {
  readonly sceneStore = createSceneStore();
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly renderer: THREE.WebGLRenderer;
  readonly controls: OrbitControls;

  private container: HTMLElement;
  private animationFrameId: number | null = null;
  private resizeObserver: ResizeObserver;

  constructor(container: HTMLElement) {
    this.container = container;

    // Scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x20242a);

    // Camera
    const width = container.clientWidth || 1;
    const height = container.clientHeight || 1;

    this.camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 100000);

    // Mining coordinates: X, Y, Z (Z is vertical)
    this.camera.up.set(0, 0, 1);

    // First point of the string
    const target = new THREE.Vector3(567.65, 206.27, 40);

    // Camera offset from the target
    this.camera.position.set(target.x + 150, target.y + 150, target.z + 150);

    this.camera.lookAt(target);
    // Renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    this.renderer.setSize(width, height);

    container.appendChild(this.renderer.domElement);

    // Basic lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1);
    this.scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 2);

    directionalLight.position.set(100, 100, 200);
    this.scene.add(directionalLight);

    // Camera controls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);

    this.controls.target.set(0, 0, 0);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;

    this.controls.enableRotate = true;
    this.controls.enableZoom = true;
    this.controls.enablePan = true;

    this.controls.screenSpacePanning = true;

    this.controls.update();

    createTest(this.scene);

    // Resize handling
    this.resizeObserver = new ResizeObserver(() => {
      this.resize();
    });

    this.resizeObserver.observe(container);

    // Start rendering
    this.animate();
  }

  async initialize(isDisposed: () => boolean): Promise<void> {
    createTest(this.scene);
    // const data = await getPreString();
    // const data = await getPreSurface();
    // const data = await getMBM();

    if (isDisposed()) return;

    // const preStringLayer = createStringLayer(
    //   this.scene,
    //   data,
    //   new THREE.Color("red"),
    // );

    // const preSurfaceLayer = createMeshLayer(
    //   this.scene,
    //   data,
    //   new THREE.Color("red"),
    // );

    // console.log("!!!", this.renderer.capabilities.maxTextureSize);

    // const layer = createMBMLayer(this.scene, data);

    const preSurfaceLayer = new MeshInstanceLayer(
      this.scene,
      new THREE.Color("#A9825A"),
    );
    const mbmLayer = new BoxInstanceLayer(this.scene, 394017);
    this.sceneStore.getState().setMbmLayer(mbmLayer);

    await Promise.all([
      stream<MbmData>({
        url: "/data/output/1_mbm.csv",
        onChunk: (rows) => {
          mbmLayer.addData(mBMDataToBox(rows));
        },
      }),
      stream<SurfaceData>({
        url: "/data/input/1_pre_surface.csv",
        onChunk: (rows, total) => {
          preSurfaceLayer.addData(surfaceDataToMesh(rows, total));
        },
      }),
    ]);

    // mbmLayer.test();
  }

  private animate = (): void => {
    this.animationFrameId = requestAnimationFrame(this.animate);
    this.renderer.render(this.scene, this.camera);
  };

  private resize(): void {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    if (width === 0 || height === 0) return;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(width, height);
  }

  dispose(): void {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }

    this.resizeObserver.disconnect();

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

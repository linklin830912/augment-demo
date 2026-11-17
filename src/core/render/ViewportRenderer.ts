import * as THREE from "three";
import {
  setupOrthographicCamera,
  setupPerspectiveCamera,
} from "../camera/setupCamera";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { CSS2DRenderer } from "three/addons/renderers/CSS2DRenderer.js";

export type ViewType = "xy" | "yz" | "xz" | "perspective";

export const HOME_CAMERA_TARGET = new THREE.Vector3(567.65, 206.27, 40);
export const HOME_CAMERA_OFFSET = new THREE.Vector3(550, 250, 100);
export const CLOSE_CAMERA_OFFSET = new THREE.Vector3(10, 10, 10);
export const HOME_CAMERA_POSITION =
  HOME_CAMERA_TARGET.clone().add(HOME_CAMERA_OFFSET);

export const ORTHO_DISTANCE = 100;

export class ViewportRenderer {
  readonly renderer: THREE.WebGLRenderer;

  private scene: THREE.Scene;
  private container: HTMLElement;

  private width: number;
  private height: number;
  private labelRenderer: CSS2DRenderer | null = null;
  private camera: THREE.PerspectiveCamera | THREE.OrthographicCamera;
  private controls: OrbitControls;
  private resizeObserver: ResizeObserver;
  private viewType: ViewType;
  private readonly target: THREE.Vector3;
  private disposed: boolean = false;

  //   private isRenderAllowed: boolean = true;
  private dirty: boolean = true;
  private isStreaming: boolean = true;

  constructor(scene: THREE.Scene, container: HTMLElement, viewType: ViewType) {
    this.scene = scene;
    this.container = container;
    this.viewType = viewType;
    this.width = container.clientWidth || 1;
    this.height = container.clientHeight || 1;

    if (this.viewType === "perspective") {
      this.labelRenderer = new CSS2DRenderer();
      this.labelRenderer.setSize(this.width, this.height);

      this.labelRenderer.domElement.style.position = "absolute";
      this.labelRenderer.domElement.style.top = "0";
      this.labelRenderer.domElement.style.left = "0";
      this.labelRenderer.domElement.style.pointerEvents = "none";
      this.labelRenderer.domElement.style.zIndex = "1";

      container.appendChild(this.labelRenderer.domElement);
    }

    this.target = HOME_CAMERA_TARGET.clone();

    // Camera
    this.camera =
      viewType === "perspective"
        ? setupPerspectiveCamera(this.width, this.height, HOME_CAMERA_TARGET)
        : setupOrthographicCamera(this.target, viewType);

    // Renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(this.width, this.height);

    this.renderer.domElement.style.display = "block";
    this.container.appendChild(this.renderer.domElement);

    // Camera controls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);

    this.controls.target.copy(this.target);

    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;

    // Keep orthographic views fixed to their respective planes.
    this.controls.enableRotate = viewType === "perspective";

    this.controls.enableZoom = true;
    this.controls.enablePan = true;
    this.controls.screenSpacePanning = true;
    this.controls.addEventListener("change", () => {
      this.dirty = true;
    });

    this.controls.update();

    // Resize handling
    this.resizeObserver = new ResizeObserver(() => {
      this.resize();
    });

    this.resizeObserver.observe(this.container);
  }

  setIsRenderAllowed(isAllow: boolean) {
    this.dirty = isAllow;
  }

  setIsStreaming(streaming: boolean) {
    this.isStreaming = streaming;

    // Ensure one more paint after streaming so late-added labels/meshes appear.
    if (!streaming) {
      this.dirty = true;
    }
  }

  setCameraFlyTo(position: THREE.Vector3, target: THREE.Vector3): void {
    this.controls.target.copy(target);

    if (this.viewType === "perspective") {
      this.camera.position.copy(position);
    } else {
      this.camera.position.copy(this.getOrthographicPosition(target));
    }

    this.camera.lookAt(target);
    this.controls.update();
    this.dirty = true;
  }

  private getOrthographicPosition(target: THREE.Vector3): THREE.Vector3 {
    switch (this.viewType) {
      case "xy":
        return new THREE.Vector3(target.x, target.y, target.z + ORTHO_DISTANCE);
      case "yz":
        return new THREE.Vector3(target.x + ORTHO_DISTANCE, target.y, target.z);
      case "xz":
        return new THREE.Vector3(target.x, target.y - ORTHO_DISTANCE, target.z);
      default:
        return target.clone().add(HOME_CAMERA_OFFSET);
    }
  }

  render(): void {
    if (!this.isStreaming) {
      if (!this.dirty) return;
      this.dirty = false;
    }

    if (this.disposed || this.width === 0 || this.height === 0) {
      return;
    }

    // Required for OrbitControls damping.
    this.controls.update();

    this.renderer.setViewport(0, 0, this.width, this.height);
    this.renderer.setScissorTest(false);

    // The scene background is used to clear the canvas.
    this.renderer.render(this.scene, this.camera);
    if (this.viewType === "perspective")
      this.labelRenderer?.render(this.scene, this.camera);
  }

  private resize(): void {
    if (this.disposed) return;

    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    if (width === 0 || height === 0) return;

    this.width = width;
    this.height = height;

    this.renderer.setSize(width, height);
    this.labelRenderer?.setSize(width, height);

    if (this.camera instanceof THREE.PerspectiveCamera) {
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
      this.dirty = true;
      return;
    }

    // Preserve the orthographic camera's vertical world-space range.
    const aspect = width / height;

    const frustumHeight = this.camera.top - this.camera.bottom;
    const frustumCenterY = (this.camera.top + this.camera.bottom) / 2;
    const frustumCenterX = (this.camera.left + this.camera.right) / 2;

    const frustumWidth = frustumHeight * aspect;

    this.camera.left = frustumCenterX - frustumWidth / 2;
    this.camera.right = frustumCenterX + frustumWidth / 2;
    this.camera.top = frustumCenterY + frustumHeight / 2;
    this.camera.bottom = frustumCenterY - frustumHeight / 2;

    this.camera.updateProjectionMatrix();
    this.dirty = true;
  }

  dispose(): void {
    if (this.disposed) return;

    this.disposed = true;

    this.resizeObserver.disconnect();
    this.controls.dispose();

    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}

import * as THREE from "three";

export class ViewportRenderer {
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;

  private perspectiveCamera: THREE.PerspectiveCamera;
  private xyCamera: THREE.OrthographicCamera;
  private yzCamera: THREE.OrthographicCamera;
  private xzCamera: THREE.OrthographicCamera;

  private sideWidth = 0.25;
  private gap = 8;
  private hideSatelliteViewport = false;

  constructor(
    renderer: THREE.WebGLRenderer,
    scene: THREE.Scene,
    cameras: {
      perspective: THREE.PerspectiveCamera;
      xy: THREE.OrthographicCamera;
      yz: THREE.OrthographicCamera;
      xz: THREE.OrthographicCamera;
    },
  ) {
    this.renderer = renderer;
    this.scene = scene;

    this.perspectiveCamera = cameras.perspective;
    this.xyCamera = cameras.xy;
    this.yzCamera = cameras.yz;
    this.xzCamera = cameras.xz;
  }

  render(): void {
    const canvas = this.renderer.domElement;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    if (width === 0 || height === 0) return;

    this.renderer.setScissorTest(true);

    // Main perspective viewport occupies the full canvas
    this.renderer.setViewport(0, 0, width, height);
    this.renderer.setScissor(0, 0, width, height);

    this.renderer.setClearColor(0x202020, 1);
    this.renderer.clear(true, true, true);

    this.perspectiveCamera.aspect = width / height;
    this.perspectiveCamera.updateProjectionMatrix();

    this.renderer.render(this.scene, this.perspectiveCamera);

    // Render only the main viewport
    if (this.hideSatelliteViewport) {
      this.renderer.setScissorTest(false);
      return;
    }

    const sideWidth = Math.floor(width * this.sideWidth);
    const viewportWidth = sideWidth;
    const viewportHeight = Math.floor((height - this.gap * 4) / 3);

    const right = width - sideWidth - this.gap;

    const viewports = [
      {
        camera: this.xyCamera,
        y: height - viewportHeight - this.gap,
      },
      {
        camera: this.yzCamera,
        y: height - viewportHeight * 2 - this.gap * 2,
      },
      {
        camera: this.xzCamera,
        y: this.gap,
      },
    ];

    for (const viewport of viewports) {
      const { camera, y } = viewport;

      const x = right;

      // Convert top-origin CSS coordinates to WebGL bottom-origin
      const glY = height - y - viewportHeight;

      this.renderer.setViewport(x, glY, viewportWidth, viewportHeight);

      this.renderer.setScissor(x, glY, viewportWidth, viewportHeight);

      // Update orthographic camera dimensions
      camera.left = -viewportWidth / 2;
      camera.right = viewportWidth / 2;
      camera.top = viewportHeight / 2;
      camera.bottom = -viewportHeight / 2;

      camera.updateProjectionMatrix();

      this.renderer.clearDepth();
      this.renderer.render(this.scene, camera);
    }

    this.renderer.setScissorTest(false);
  }

  resize(width: number, height: number): void {
    if (width === 0 || height === 0) return;

    this.perspectiveCamera.aspect = width / height;
    this.perspectiveCamera.updateProjectionMatrix();
  }

  setHideSatelliteViewport(hide: boolean): void {
    this.hideSatelliteViewport = hide;
  }

  setSideWidth(width: number): void {
    this.sideWidth = THREE.MathUtils.clamp(width, 0.15, 0.5);
  }

  setGap(gap: number): void {
    this.gap = Math.max(0, gap);
  }
}

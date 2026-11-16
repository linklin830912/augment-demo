import * as THREE from "three";

export class PlaneControlLayer {
  private scene: THREE.Scene;
  private bounds: THREE.Box3;

  private xyPlane: THREE.Mesh;
  private yzPlane: THREE.Mesh;
  private xzPlane: THREE.Mesh;

  constructor(scene: THREE.Scene, min: THREE.Vector3, max: THREE.Vector3) {
    this.scene = scene;
    this.bounds = new THREE.Box3(min.clone(), max.clone());

    this.xyPlane = this.createPlane(0xff4444);
    this.yzPlane = this.createPlane(0x44ff44);
    this.xzPlane = this.createPlane(0x4488ff);

    // Orient planes
    this.yzPlane.rotation.y = Math.PI / 2;
    this.xzPlane.rotation.x = -Math.PI / 2;

    scene.add(this.xyPlane);
    scene.add(this.yzPlane);
    scene.add(this.xzPlane);

    this.setBound(min, max);
  }

  private createPlane(color: THREE.ColorRepresentation): THREE.Mesh {
    const geometry = new THREE.PlaneGeometry(1, 1);

    const material = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    return new THREE.Mesh(geometry, material);
  }

  setBound(min: THREE.Vector3, max: THREE.Vector3): void {
    this.bounds.set(min, max);

    const size = new THREE.Vector3();
    const center = new THREE.Vector3();

    this.bounds.getSize(size);
    this.bounds.getCenter(center);

    // Resize XY plane
    this.xyPlane.scale.set(size.x, size.y, 1);

    // Resize YZ plane
    this.yzPlane.scale.set(size.z, size.y, 1);

    // Resize XZ plane
    this.xzPlane.scale.set(size.x, size.z, 1);

    // Reset all planes to the center of the new bounding box
    this.xyPlane.position.set(center.x, center.y, center.z);
    this.yzPlane.position.set(center.x, center.y, center.z);
    this.xzPlane.position.set(center.x, center.y, center.z);
  }

  // Move XY plane along Z
  setZ(z: number): void {
    this.xyPlane.position.z = THREE.MathUtils.clamp(
      z,
      this.bounds.min.z,
      this.bounds.max.z,
    );
  }

  // Move YZ plane along X
  setX(x: number): void {
    this.yzPlane.position.x = THREE.MathUtils.clamp(
      x,
      this.bounds.min.x,
      this.bounds.max.x,
    );
  }

  // Move XZ plane along Y
  setY(y: number): void {
    this.xzPlane.position.y = THREE.MathUtils.clamp(
      y,
      this.bounds.min.y,
      this.bounds.max.y,
    );
  }

  setVisible(visible: boolean): void {
    this.xyPlane.visible = visible;
    this.yzPlane.visible = visible;
    this.xzPlane.visible = visible;
  }

  getPlanes() {
    return {
      xy: this.xyPlane,
      yz: this.yzPlane,
      xz: this.xzPlane,
    };
  }

  getBound(): THREE.Box3 {
    return this.bounds.clone();
  }

  dispose(): void {
    for (const plane of [this.xyPlane, this.yzPlane, this.xzPlane]) {
      plane.geometry.dispose();
      (plane.material as THREE.Material).dispose();
      this.scene.remove(plane);
    }
  }
}

import * as THREE from "three";
import { Line2 } from "three/addons/lines/Line2.js";
import { LineGeometry } from "three/addons/lines/LineGeometry.js";
import { LineMaterial } from "three/addons/lines/LineMaterial.js";

export class PlaneControlLayer {
  private scene: THREE.Scene;
  private bounds: THREE.Box3;

  private xyPlane: THREE.Mesh;
  private yzPlane: THREE.Mesh;
  private xzPlane: THREE.Mesh;

  private xLine: Line2;
  private yLine: Line2;
  private zLine: Line2;

  constructor(scene: THREE.Scene, min: THREE.Vector3, max: THREE.Vector3) {
    this.scene = scene;
    this.bounds = new THREE.Box3(min.clone(), max.clone());

    this.xyPlane = this.createPlane(0xff4444);
    this.yzPlane = this.createPlane(0x44ff44);
    this.xzPlane = this.createPlane(0x4488ff);

    this.xLine = this.createAxisLine(0xff4444);
    this.yLine = this.createAxisLine(0x44ff44);
    this.zLine = this.createAxisLine(0x4488ff);

    // Orient planes
    this.yzPlane.rotation.y = Math.PI / 2;
    this.xzPlane.rotation.x = -Math.PI / 2;

    // Planes are data-only (positions drive axis lines / analysis).
    scene.add(this.xLine);
    scene.add(this.yLine);
    scene.add(this.zLine);

    this.setBound(min, max);
  }

  private createPlane(color: THREE.ColorRepresentation): THREE.Mesh {
    const geometry = new THREE.PlaneGeometry(1, 1);

    const material = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.1,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    return new THREE.Mesh(geometry, material);
  }

  private createAxisLine(color: THREE.ColorRepresentation): Line2 {
    const geometry = new LineGeometry();
    geometry.setPositions([0, 0, 0, 0, 0, 0]);

    const material = new LineMaterial({
      color: new THREE.Color(color).getHex(),
      linewidth: 3,
      worldUnits: false,
      depthTest: false,
      transparent: true,
    });

    material.resolution.set(window.innerWidth, window.innerHeight);

    const line = new Line2(geometry, material);
    line.renderOrder = 2;
    line.computeLineDistances();
    return line;
  }

  private getIntersection(): THREE.Vector3 {
    return new THREE.Vector3(
      this.yzPlane.position.x,
      this.xzPlane.position.y,
      this.xyPlane.position.z,
    );
  }

  private setLinePoints(
    line: Line2,
    start: THREE.Vector3,
    end: THREE.Vector3,
  ): void {
    line.geometry.setPositions([
      start.x,
      start.y,
      start.z,
      end.x,
      end.y,
      end.z,
    ]);
    line.computeLineDistances();
  }

  private updateAxisLines(): void {
    const start = this.getIntersection();

    this.setLinePoints(
      this.xLine,
      start,
      new THREE.Vector3(this.bounds.max.x, start.y, start.z),
    );

    this.setLinePoints(
      this.yLine,
      start,
      new THREE.Vector3(start.x, this.bounds.max.y, start.z),
    );

    this.setLinePoints(
      this.zLine,
      start,
      new THREE.Vector3(start.x, start.y, this.bounds.max.z),
    );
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

    this.updateAxisLines();
  }

  // Move XY plane along Z
  setZ(z: number): void {
    this.xyPlane.position.z = THREE.MathUtils.clamp(
      z,
      this.bounds.min.z,
      this.bounds.max.z,
    );
    this.updateAxisLines();
  }

  // Move YZ plane along X
  setX(x: number): void {
    this.yzPlane.position.x = THREE.MathUtils.clamp(
      x,
      this.bounds.min.x,
      this.bounds.max.x,
    );
    this.updateAxisLines();
  }

  // Move XZ plane along Y
  setY(y: number): void {
    this.xzPlane.position.y = THREE.MathUtils.clamp(
      y,
      this.bounds.min.y,
      this.bounds.max.y,
    );
    this.updateAxisLines();
  }

  setVisible(visible: boolean): void {
    this.xyPlane.visible = visible;
    this.yzPlane.visible = visible;
    this.xzPlane.visible = visible;
    this.xLine.visible = visible;
    this.yLine.visible = visible;
    this.zLine.visible = visible;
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

    for (const line of [this.xLine, this.yLine, this.zLine]) {
      line.geometry.dispose();
      line.material.dispose();
      this.scene.remove(line);
    }
  }
}

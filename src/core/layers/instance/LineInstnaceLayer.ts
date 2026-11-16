import * as THREE from "three";

export class LineInstanceLayer {
  private geometry: THREE.BufferGeometry;
  private material: THREE.LineBasicMaterial;
  private line: THREE.Line;

  private positions: number[] = [];

  constructor(
    scene: THREE.Scene,
    color: THREE.Color = new THREE.Color(0xffffff),
  ) {
    this.geometry = new THREE.BufferGeometry();

    this.material = new THREE.LineBasicMaterial({
      color,
      linewidth: 10,
    });

    this.line = new THREE.Line(this.geometry, this.material);

    scene.add(this.line);
  }

  addData(positions: Float32Array): void {
    if (positions.length % 6 !== 0) {
      throw new Error(
        "Line positions must contain pairs of XYZ points (6 values per segment).",
      );
    }
    for (let i = 0; i < positions.length; i++) {
      this.positions.push(positions[i]);
    }

    this.geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(this.positions, 3),
    );

    this.geometry.computeBoundingSphere();
  }

  clear(): void {
    this.positions = [];
    this.geometry.deleteAttribute("position");
  }

  setColor(color: THREE.Color): void {
    this.material.color.copy(color);
  }

  setVisible(visible: boolean): void {
    this.line.visible = visible;
  }

  dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
    this.line.removeFromParent();
  }
}

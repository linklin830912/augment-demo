import * as THREE from "three";
import { CSS2DObject } from "three/examples/jsm/renderers/CSS2DRenderer.js";
import "./TextLayer.css";

export interface TextData {
  position: THREE.Vector3;
  id: number;
}

const DEFAULT_LABEL = "default-label";
const SELECTED_LABEL = "selected-label";
const PENDING_LABEL = "pending-label";

export class TextLayer {
  private selected: number | null = null;
  private pending: number | null = null;

  private readonly group: THREE.Group;

  private readonly labelRecord: Record<number, CSS2DObject> = {};

  constructor(scene: THREE.Scene) {
    this.group = new THREE.Group();
    this.group.name = "TextLayer";

    scene.add(this.group);
  }

  // Add streaming batch
  addData(data: TextData[]): void {
    data.forEach((d) => {
      // Prevent duplicate labels
      if (this.labelRecord[d.id]) return;

      const div = document.createElement("div");

      div.className = DEFAULT_LABEL;
      div.textContent = d.id.toString();
      const label = new CSS2DObject(div);

      label.position.copy(d.position);

      this.labelRecord[d.id] = label;

      this.group.add(label);
    });
  }

  // Preview matching BHID while typing
  setPending(id: number | null): void {
    if (this.pending !== null && this.pending !== this.selected) {
      const previous = this.labelRecord[this.pending];

      if (previous) {
        previous.element.className = DEFAULT_LABEL;
      }
    }

    this.pending = id;

    if (id === null || id === this.selected) return;

    const current = this.labelRecord[id];

    if (current) {
      current.element.className = PENDING_LABEL;
    }
  }

  // Select label
  setIsPicked(id: number | null): void {
    if (this.pending !== null && this.pending !== this.selected) {
      const pendingLabel = this.labelRecord[this.pending];

      if (pendingLabel) {
        pendingLabel.element.className = DEFAULT_LABEL;
      }
    }

    this.pending = null;

    if (this.selected !== null) {
      const previous = this.labelRecord[this.selected];

      if (previous) {
        previous.element.className = DEFAULT_LABEL;
      }
    }

    this.selected = id;

    if (id === null) return;

    const current = this.labelRecord[id];

    if (current) {
      current.element.className = SELECTED_LABEL;
    }
  }

  // Update visibility
  setVisible(visible: boolean): void {
    this.group.visible = visible;
  }

  // Remove all labels
  clear(): void {
    this.group.clear();
    Object.keys(this.labelRecord).forEach((key) => {
      delete this.labelRecord[Number(key)];
    });
    this.selected = null;
    this.pending = null;
  }

  // Dispose layer
  dispose(scene: THREE.Scene): void {
    scene.remove(this.group);

    this.clear();
  }
}

import type { StringData } from "../../services/type";
import * as THREE from "three";
import { LineInstanceLayer } from "./instance/LineInstnaceLayer";

export function createStringLayer(
  scene: THREE.Scene,
  raw: StringData[],
  color: THREE.Color,
): LineInstanceLayer {
  const data = new Float32Array(raw.length * 3);

  for (let i = 0; i < raw.length; i++) {
    const offset = i * 3;

    data[offset] = raw[i].X;
    data[offset + 1] = raw[i].Y;
    data[offset + 2] = raw[i].Z;
  }

  return new LineInstanceLayer(scene, data, color);
}

import * as THREE from "three";
import type { BlastHoleData } from "../../../services/type";
import type { TextData } from "../labeling/TextLayer";

export function blastHoleDataToText(data: BlastHoleData[]): TextData[] {
  return data.map((hole) => ({
    id: Number(hole.BHID),
    position: new THREE.Vector3(hole.XCOLLAR, hole.YCOLLAR, hole.ZCOLLAR),
  }));
}

import * as THREE from "three";

export type AnalysisMode = "pre" | "pst";

export const ANALYSIS_BOUNDS = {
  pre: {
    min: new THREE.Vector3(485.5 - 5, 206.27 - 5, 40 - 5),
    max: new THREE.Vector3(595.45 + 5, 414.41 + 5, 60 + 5),
  },
  pst: {
    min: new THREE.Vector3(469.96 - 5, 206.43 - 5, 40 - 5),
    max: new THREE.Vector3(618.38 + 5, 455.66 + 5, 65 + 5),
  },
} as const;

export function getAnalysisBounds(mode: AnalysisMode) {
  return ANALYSIS_BOUNDS[mode];
}

export function getAnalysisCenter(mode: AnalysisMode) {
  const { min, max } = ANALYSIS_BOUNDS[mode];

  return {
    x: (min.x + max.x) / 2,
    y: (min.y + max.y) / 2,
    z: (min.z + max.z) / 2,
  };
}

import * as THREE from "three";

export type AnalysisMode = "pre" | "pst";

export const ANALYSIS_BOUNDS = {
  pre: {
    min: new THREE.Vector3(485.5, 206.27, 40),
    max: new THREE.Vector3(595.45, 414.41, 70),
  },
  pst: {
    min: new THREE.Vector3(469.96, 206.43, 40),
    max: new THREE.Vector3(618.38, 455.66, 70),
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

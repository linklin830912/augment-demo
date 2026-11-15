import { useStore } from "zustand";
import type { SceneState, SceneStore } from "../../core/store";

export function useSceneStore<T>(
  sceneStore: SceneStore,
  selector: (state: SceneState) => T,
): T {
  return useStore(sceneStore, selector);
}

import { useStore } from "zustand";
import type { ViewportState, ViewportStore } from "../../core/viewportStore";

export function useViewportStore<T>(
  viewportStore: ViewportStore,
  selector: (state: ViewportState) => T,
): T {
  return useStore(viewportStore, selector);
}

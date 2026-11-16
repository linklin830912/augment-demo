import * as THREE from "three";
import { createStore } from "zustand/vanilla";
import type { ViewportRenderer } from "./render/ViewportRenderer";
import {
  HOME_CAMERA_OFFSET,
  HOME_CAMERA_TARGET,
} from "./render/ViewportRenderer";

export type ViewportId = "main" | "0" | "1" | "2";

export type ViewportMap = Record<ViewportId, ViewportRenderer | null>;
export type ViewportRenderAllowed = Record<ViewportId, boolean>;

const DEFAULT_RENDER_ALLOWED: ViewportRenderAllowed = {
  main: false,
  "0": false,
  "1": false,
  "2": false,
};

const SIDE_VIEWPORT_IDS: Exclude<ViewportId, "main">[] = ["0", "1", "2"];
const ALL_VIEWPORT_IDS: ViewportId[] = ["main", "0", "1", "2"];

export interface ViewportState {
  viewports: ViewportMap;
  renderAllowed: ViewportRenderAllowed;
  setIsStreaming: (val: boolean) => void;
  setViewports: (viewports: {
    main: ViewportRenderer;
    "0": ViewportRenderer;
    "1": ViewportRenderer;
    "2": ViewportRenderer;
  }) => void;
  setRenderAllowed: (id: ViewportId, isAllow: boolean) => void;
  setSideViewportsAllowed: (isAllow: boolean) => void;
  markDirty: () => void;
  flyTo: (position: THREE.Vector3, target: THREE.Vector3) => void;
  flyHome: () => void;
}

export function createViewportStore() {
  return createStore<ViewportState>((set, get) => ({
    viewports: {
      main: null,
      "0": null,
      "1": null,
      "2": null,
    },
    renderAllowed: { ...DEFAULT_RENDER_ALLOWED },

    setViewports: (nextViewports) => {
      const { renderAllowed } = get();

      nextViewports.main.setIsRenderAllowed(renderAllowed.main);
      nextViewports["0"].setIsRenderAllowed(renderAllowed["0"]);
      nextViewports["1"].setIsRenderAllowed(renderAllowed["1"]);
      nextViewports["2"].setIsRenderAllowed(renderAllowed["2"]);

      set({
        viewports: {
          main: nextViewports.main,
          "0": nextViewports["0"],
          "1": nextViewports["1"],
          "2": nextViewports["2"],
        },
      });
    },

    setIsStreaming: (stream) => {
      const { viewports } = get();
      viewports["main"]?.setIsStreaming(stream);
      viewports["0"]?.setIsStreaming(stream);
      viewports["1"]?.setIsStreaming(stream);
      viewports["2"]?.setIsStreaming(stream);
    },

    setRenderAllowed: (id, isAllow) => {
      const { viewports, renderAllowed } = get();

      viewports[id]?.setIsRenderAllowed(isAllow);

      set({
        renderAllowed: {
          ...renderAllowed,
          [id]: isAllow,
        },
      });
    },

    setSideViewportsAllowed: (isAllow) => {
      const { viewports, renderAllowed } = get();
      const nextAllowed = { ...renderAllowed };

      for (const id of SIDE_VIEWPORT_IDS) {
        viewports[id]?.setIsRenderAllowed(isAllow);
        nextAllowed[id] = isAllow;
      }

      set({ renderAllowed: nextAllowed });
    },

    markDirty: () => {
      const { viewports } = get();

      viewports.main?.setIsRenderAllowed(true);
      viewports["0"]?.setIsRenderAllowed(true);
      viewports["1"]?.setIsRenderAllowed(true);
      viewports["2"]?.setIsRenderAllowed(true);
    },

    flyTo: (position, target) => {
      const { viewports } = get();

      for (const id of ALL_VIEWPORT_IDS) {
        viewports[id]?.setCameraFlyTo(position, target);
      }
    },

    flyHome: () => {
      const target = HOME_CAMERA_TARGET.clone();
      const position = target.clone().add(HOME_CAMERA_OFFSET);
      get().flyTo(position, target);
    },
  }));
}

export type ViewportStore = ReturnType<typeof createViewportStore>;

import { createStore } from "zustand/vanilla";
import type { ViewportRenderer } from "./render/ViewportRenderer";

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
  }));
}

export type ViewportStore = ReturnType<typeof createViewportStore>;

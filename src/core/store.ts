import { createStore } from "zustand/vanilla";
import type { EngineStatus } from "./types";

export interface CoreState {
  engineStatus: EngineStatus;
  selectedObjectId: string | null;

  setEngineStatus: (status: EngineStatus) => void;
  selectObject: (id: string | null) => void;
}

export const coreStore = createStore<CoreState>((set) => ({
  engineStatus: "idle",
  selectedObjectId: null,

  setEngineStatus: (engineStatus) => set({ engineStatus }),
  selectObject: (selectedObjectId) => set({ selectedObjectId }),
}));

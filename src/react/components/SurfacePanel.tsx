import type { SceneStore } from "../../core/store";
import { useSceneStore } from "../hooks/useSceneStore";
import "./SurfacePanel.css";

interface SurfacePanelProps {
  sceneStore: SceneStore;
}

export function SurfacePanel({ sceneStore }: SurfacePanelProps) {
  const surfaceMode = useSceneStore(sceneStore, (state) => state.surfaceMode);

  const setSurfaceMode = useSceneStore(
    sceneStore,
    (state) => state.setSurfaceMode,
  );

  const showPre = surfaceMode === "pre";

  return (
    <div className="surface-panel">
      <div className="surface-panel__section">
        <div className="surface-panel__header">
          <span className="surface-panel__title">Surface</span>
          <span className="surface-panel__subtitle">Display mode</span>
        </div>

        <div
          className="surface-panel__toggle"
          role="group"
          aria-label="Surface display mode"
        >
          <button
            type="button"
            className={`surface-panel__toggle-option ${
              showPre ? "surface-panel__toggle-option--active" : ""
            }`}
            aria-pressed={showPre}
            onClick={() => setSurfaceMode("pre")}
          >
            Pre
          </button>

          <button
            type="button"
            className={`surface-panel__toggle-option ${
              !showPre ? "surface-panel__toggle-option--active" : ""
            }`}
            aria-pressed={!showPre}
            onClick={() => setSurfaceMode("pst")}
          >
            Pst
          </button>
        </div>
      </div>
    </div>
  );
}

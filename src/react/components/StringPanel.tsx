import type { SceneStore } from "../../core/store";
import { useSceneStore } from "../hooks/useSceneStore";
import "./StringPanel.css";

interface StringPanelProps {
  sceneStore: SceneStore;
}

export function StringPanel({ sceneStore }: StringPanelProps) {
  const boundaryMode = useSceneStore(
    sceneStore,
    (state) => state.boundaryMode,
  );

  const setBoundaryMode = useSceneStore(
    sceneStore,
    (state) => state.setBoundaryMode,
  );

  const showPre = boundaryMode === "pre";

  return (
    <div className="string-panel">
      <div className="string-panel__section">
        <div className="string-panel__header">
          <span className="string-panel__title">Boundary</span>
          <span className="string-panel__subtitle">Display mode</span>
        </div>

        <div
          className="string-panel__toggle"
          role="group"
          aria-label="Boundary display mode"
        >
          <button
            type="button"
            className={`string-panel__toggle-option ${
              showPre ? "string-panel__toggle-option--active" : ""
            }`}
            aria-pressed={showPre}
            onClick={() => setBoundaryMode("pre")}
          >
            Pre
          </button>

          <button
            type="button"
            className={`string-panel__toggle-option ${
              !showPre ? "string-panel__toggle-option--active" : ""
            }`}
            aria-pressed={!showPre}
            onClick={() => setBoundaryMode("pst")}
          >
            Pst
          </button>
        </div>
      </div>
    </div>
  );
}

import type { SceneStore } from "../../core/store";
import { useSceneStore } from "../hooks/useSceneStore";
import "./SurfaceBoundaryPanel.css";

interface SurfaceBoundaryPanelProps {
  sceneStore: SceneStore;
}

export function SurfaceBoundaryPanel({
  sceneStore,
}: SurfaceBoundaryPanelProps) {
  const showSurface = useSceneStore(sceneStore, (state) => state.showSurface);
  const showBoundary = useSceneStore(
    sceneStore,
    (state) => state.showBoundary,
  );

  const setShowSurface = useSceneStore(
    sceneStore,
    (state) => state.setShowSurface,
  );
  const setShowBoundary = useSceneStore(
    sceneStore,
    (state) => state.setShowBoundary,
  );

  return (
    <div className="surface-boundary-panel">
      <div className="surface-boundary-panel__header">
        <span className="surface-boundary-panel__title">
          Surface &amp; boundary
        </span>
        <span className="surface-boundary-panel__subtitle">Visibility</span>
      </div>

      <div className="surface-boundary-panel__checks">
        <label className="surface-boundary-panel__check">
          <input
            type="checkbox"
            checked={showSurface}
            onChange={(event) => setShowSurface(event.target.checked)}
          />
          <span>Show surface</span>
        </label>

        <label className="surface-boundary-panel__check">
          <input
            type="checkbox"
            checked={showBoundary}
            onChange={(event) => setShowBoundary(event.target.checked)}
          />
          <span>Show boundary</span>
        </label>
      </div>
    </div>
  );
}

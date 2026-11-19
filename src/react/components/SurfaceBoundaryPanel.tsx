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
  const surfaceOpacity = useSceneStore(
    sceneStore,
    (state) => state.surfaceOpacity,
  );

  const setShowSurface = useSceneStore(
    sceneStore,
    (state) => state.setShowSurface,
  );
  const setShowBoundary = useSceneStore(
    sceneStore,
    (state) => state.setShowBoundary,
  );
  const setSurfaceOpacity = useSceneStore(
    sceneStore,
    (state) => state.setSurfaceOpacity,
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

      <div className="surface-boundary-panel__slider-row">
        <div className="surface-boundary-panel__slider-header">
          <span className="surface-boundary-panel__slider-label">Opacity</span>
          <span className="surface-boundary-panel__slider-value">
            {surfaceOpacity.toFixed(2)}
          </span>
        </div>
        <input
          className="surface-boundary-panel__slider"
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={surfaceOpacity}
          disabled={!showSurface}
          aria-label="Surface opacity"
          onChange={(event) => setSurfaceOpacity(Number(event.target.value))}
        />
      </div>
    </div>
  );
}

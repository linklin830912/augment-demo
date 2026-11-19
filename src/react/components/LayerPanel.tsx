import type { LayerId, SceneStore } from "../../core/store";
import { useSceneStore } from "../hooks/useSceneStore";
import "./LayerPanel.css";

interface LayerPanelProps {
  sceneStore: SceneStore;
}

const LAYERS: { id: LayerId; label: string }[] = [
  { id: "mbm", label: "Blast Model & MBM" },
  { id: "blastHole", label: "Blast holes" },
];

export function LayerPanel({ sceneStore }: LayerPanelProps) {
  const layerVisibility = useSceneStore(
    sceneStore,
    (state) => state.layerVisibility,
  );

  const setLayerVisible = useSceneStore(
    sceneStore,
    (state) => state.setLayerVisible,
  );

  const showSurfaceAndBoundary = useSceneStore(
    sceneStore,
    (state) => state.showSurfaceAndBoundary,
  );

  const setShowSurfaceAndBoundary = useSceneStore(
    sceneStore,
    (state) => state.setShowSurfaceAndBoundary,
  );

  const showAnalysis = useSceneStore(
    sceneStore,
    (state) => state.showAnalysis,
  );

  const setShowAnalysis = useSceneStore(
    sceneStore,
    (state) => state.setShowAnalysis,
  );

  const surfaceMode = useSceneStore(sceneStore, (state) => state.surfaceMode);

  const setSurfaceMode = useSceneStore(
    sceneStore,
    (state) => state.setSurfaceMode,
  );

  const showPre = surfaceMode === "pre";
  const modeEnabled = showSurfaceAndBoundary || showAnalysis;

  return (
    <div className="layer-panel">
      <span className="layer-panel__title">Layers</span>

      <div className="layer-panel__list">
        <div
          className={`layer-panel__toggle ${
            modeEnabled ? "" : "layer-panel__toggle--disabled"
          }`}
          role="group"
          aria-label="Pre or pst mode"
        >
          <button
            type="button"
            className={`layer-panel__toggle-option ${
              showPre ? "layer-panel__toggle-option--active" : ""
            }`}
            aria-pressed={showPre}
            disabled={!modeEnabled}
            onClick={() => setSurfaceMode("pre")}
          >
            Pre
          </button>

          <button
            type="button"
            className={`layer-panel__toggle-option ${
              !showPre ? "layer-panel__toggle-option--active" : ""
            }`}
            aria-pressed={!showPre}
            disabled={!modeEnabled}
            onClick={() => setSurfaceMode("pst")}
          >
            Pst
          </button>
        </div>

        <button
          type="button"
          className={`layer-panel__row ${
            showSurfaceAndBoundary ? "layer-panel__row--active" : ""
          }`}
          aria-pressed={showSurfaceAndBoundary}
          onClick={() => setShowSurfaceAndBoundary(!showSurfaceAndBoundary)}
        >
          <span className="layer-panel__label">Surface &amp; boundary</span>
          <span
            className={`layer-panel__switch ${
              showSurfaceAndBoundary ? "layer-panel__switch--on" : ""
            }`}
            aria-hidden="true"
          >
            <span className="layer-panel__switch-thumb" />
          </span>
        </button>

        {LAYERS.map((layer) => {
          const visible = layerVisibility[layer.id];

          return (
            <button
              key={layer.id}
              type="button"
              className={`layer-panel__row ${
                visible ? "layer-panel__row--active" : ""
              }`}
              aria-pressed={visible}
              onClick={() => setLayerVisible(layer.id, !visible)}
            >
              <span className="layer-panel__label">{layer.label}</span>
              <span
                className={`layer-panel__switch ${
                  visible ? "layer-panel__switch--on" : ""
                }`}
                aria-hidden="true"
              >
                <span className="layer-panel__switch-thumb" />
              </span>
            </button>
          );
        })}

        <button
          type="button"
          className={`layer-panel__row ${
            showAnalysis ? "layer-panel__row--active" : ""
          }`}
          aria-pressed={showAnalysis}
          onClick={() => setShowAnalysis(!showAnalysis)}
        >
          <span className="layer-panel__label">Analysis</span>
          <span
            className={`layer-panel__switch ${
              showAnalysis ? "layer-panel__switch--on" : ""
            }`}
            aria-hidden="true"
          >
            <span className="layer-panel__switch-thumb" />
          </span>
        </button>
      </div>
    </div>
  );
}

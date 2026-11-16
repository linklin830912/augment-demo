import type { LayerId, SceneStore } from "../../core/store";
import { useSceneStore } from "../hooks/useSceneStore";
import "./LayerPanel.css";

interface LayerPanelProps {
  sceneStore: SceneStore;
}

const LAYERS: { id: LayerId; label: string }[] = [
  { id: "mbm", label: "MBM" },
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

  const showSurface = useSceneStore(sceneStore, (state) => state.showSurface);

  const setShowSurface = useSceneStore(
    sceneStore,
    (state) => state.setShowSurface,
  );

  const showBoundary = useSceneStore(
    sceneStore,
    (state) => state.showBoundary,
  );

  const setShowBoundary = useSceneStore(
    sceneStore,
    (state) => state.setShowBoundary,
  );

  return (
    <div className="layer-panel">
      <div className="layer-panel__header">
        <span className="layer-panel__title">Layers</span>
        <span className="layer-panel__subtitle">Visibility</span>
      </div>

      <div className="layer-panel__list">
        <button
          type="button"
          className={`layer-panel__row ${
            showSurface ? "layer-panel__row--active" : ""
          }`}
          aria-pressed={showSurface}
          onClick={() => setShowSurface(!showSurface)}
        >
          <span className="layer-panel__label">Show surface</span>
          <span
            className={`layer-panel__switch ${
              showSurface ? "layer-panel__switch--on" : ""
            }`}
            aria-hidden="true"
          >
            <span className="layer-panel__switch-thumb" />
          </span>
        </button>

        <button
          type="button"
          className={`layer-panel__row ${
            showBoundary ? "layer-panel__row--active" : ""
          }`}
          aria-pressed={showBoundary}
          onClick={() => setShowBoundary(!showBoundary)}
        >
          <span className="layer-panel__label">Show boundary</span>
          <span
            className={`layer-panel__switch ${
              showBoundary ? "layer-panel__switch--on" : ""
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
      </div>
    </div>
  );
}

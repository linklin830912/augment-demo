import {
  getAnalysisBounds,
  resolveAnalysisMode,
} from "../../core/constants/analysisBounds";
import type { SceneStore } from "../../core/store";
import { useSceneStore } from "../hooks/useSceneStore";
import "./AnalysisPanel.css";

interface AnalysisPanelProps {
  sceneStore: SceneStore;
}

export function AnalysisPanel({ sceneStore }: AnalysisPanelProps) {
  const surfaceMode = useSceneStore(sceneStore, (state) => state.surfaceMode);
  const showSurfaceAndBoundary = useSceneStore(
    sceneStore,
    (state) => state.showSurfaceAndBoundary,
  );
  const showSurface = useSceneStore(sceneStore, (state) => state.showSurface);
  const analysisX = useSceneStore(sceneStore, (state) => state.analysisX);
  const analysisY = useSceneStore(sceneStore, (state) => state.analysisY);
  const analysisZ = useSceneStore(sceneStore, (state) => state.analysisZ);

  const setAnalysisX = useSceneStore(sceneStore, (state) => state.setAnalysisX);
  const setAnalysisY = useSceneStore(sceneStore, (state) => state.setAnalysisY);
  const setAnalysisZ = useSceneStore(sceneStore, (state) => state.setAnalysisZ);

  const bounds = getAnalysisBounds(
    resolveAnalysisMode(
      surfaceMode,
      showSurfaceAndBoundary && showSurface,
    ),
  );

  return (
    <div className="analysis-panel">
      <div className="analysis-panel__header">
        <span className="analysis-panel__title">Analysis</span>
        <span className="analysis-panel__subtitle">Section planes</span>
      </div>

      <SliderRow
        label="X"
        value={analysisX}
        min={bounds.min.x}
        max={bounds.max.x}
        onChange={setAnalysisX}
      />

      <SliderRow
        label="Y"
        value={analysisY}
        min={bounds.min.y}
        max={bounds.max.y}
        onChange={setAnalysisY}
      />

      <SliderRow
        label="Z"
        value={analysisZ}
        min={bounds.min.z}
        max={bounds.max.z}
        onChange={setAnalysisZ}
      />
    </div>
  );
}

function SliderRow({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="analysis-panel__slider-row">
      <div className="analysis-panel__slider-header">
        <span className="analysis-panel__slider-label">{label}</span>
        <span className="analysis-panel__slider-value">
          {value.toFixed(2)}
        </span>
      </div>

      <input
        className="analysis-panel__slider"
        type="range"
        min={min}
        max={max}
        step={0.01}
        value={value}
        aria-label={`${label} plane`}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  );
}

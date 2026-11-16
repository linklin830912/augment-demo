import { useEffect, useRef, useState } from "react";
import { Engine } from "../../core/Engine";
import { useSceneStore } from "../hooks/useSceneStore";
import { AnalysisPanel } from "./AnalysisPanel";
import { LayerPanel } from "./LayerPanel";
import { MbmPanel } from "./MbmPanel";
import { SurfaceBoundaryPanel } from "./SurfaceBoundaryPanel";

import "./Viewer.css";

export default function Viewer() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [engine, setEngine] = useState<Engine | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const engine = new Engine(container);
    let disposed = false;

    setEngine(engine);

    void (async () => {
      await engine.initialize(() => disposed);
    })();

    return () => {
      disposed = true;
      engine.dispose();
    };
  }, []);

  return (
    <div className="viewer">
      <div ref={containerRef} className="viewer__canvas" />
      {engine && <ViewerPanels sceneStore={engine.sceneStore} />}
    </div>
  );
}

function ViewerPanels({
  sceneStore,
}: {
  sceneStore: Engine["sceneStore"];
}) {
  const showSurfaceAndBoundary = useSceneStore(
    sceneStore,
    (state) => state.showSurfaceAndBoundary,
  );

  const showAnalysis = useSceneStore(
    sceneStore,
    (state) => state.showAnalysis,
  );

  const mbmVisible = useSceneStore(
    sceneStore,
    (state) => state.layerVisibility.mbm,
  );

  return (
    <div className="viewer__panels">
      <LayerPanel sceneStore={sceneStore} />

      <div className="viewer__panels-scroll">
        {showSurfaceAndBoundary ? (
          <SurfaceBoundaryPanel sceneStore={sceneStore} />
        ) : null}
        {showAnalysis ? <AnalysisPanel sceneStore={sceneStore} /> : null}
        {mbmVisible ? <MbmPanel sceneStore={sceneStore} /> : null}
      </div>
    </div>
  );
}

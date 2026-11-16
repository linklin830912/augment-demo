import { useEffect, useRef, useState } from "react";
import { Engine } from "../../core/Engine";
import { useSceneStore } from "../hooks/useSceneStore";
import { LayerPanel } from "./LayerPanel";
import { MbmPanel } from "./MbmPanel";
import { StringPanel } from "./StringPanel";
import { SurfacePanel } from "./SurfacePanel";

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
  const showSurface = useSceneStore(sceneStore, (state) => state.showSurface);

  const showBoundary = useSceneStore(
    sceneStore,
    (state) => state.showBoundary,
  );

  const mbmVisible = useSceneStore(
    sceneStore,
    (state) => state.layerVisibility.mbm,
  );

  return (
    <div className="viewer__panels">
      <LayerPanel sceneStore={sceneStore} />

      <div className="viewer__panels-scroll">
        {showSurface ? <SurfacePanel sceneStore={sceneStore} /> : null}
        {showBoundary ? <StringPanel sceneStore={sceneStore} /> : null}
        {mbmVisible ? <MbmPanel sceneStore={sceneStore} /> : null}
      </div>
    </div>
  );
}

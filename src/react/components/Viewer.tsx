import { useEffect, useRef, useState } from "react";
import { Engine } from "../../core/Engine";
import { MbmPanel } from "./MbmPanel";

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
      {engine && <MbmPanel sceneStore={engine.sceneStore} />}
    </div>
  );
}

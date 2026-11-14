import { useEffect, useRef } from "react";
import { Engine } from "../../core/Engine";

export default function Viewer() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const engine = new Engine(container);
    let disposed = false;

    void (async () => {
      await engine.initialize(() => disposed);
    })();

    return () => {
      disposed = true;
      engine.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        width: "100%",
        height: "100%",
        overflow: "hidden",
      }}
    />
  );
}

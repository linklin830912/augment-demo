import { useEffect, useRef, useState } from "react";
import { Engine } from "../../core/Engine";
import { createSceneStore } from "../../core/store";
import {
  createViewportStore,
  type ViewportId,
} from "../../core/viewportStore";
import { useSceneStore } from "../hooks/useSceneStore";
import { useViewportStore } from "../hooks/useViewportStore";
import { AnalysisPanel } from "./AnalysisPanel";
import { BlastholePanel } from "./BlastholePanel";
import { LayerPanel } from "./LayerPanel";
import { MbmPanel } from "./MbmPanel";
import { SurfaceBoundaryPanel } from "./SurfaceBoundaryPanel";

import "./Viewer.css";

const SIDE_VIEWS = [
  { id: "0" as const, label: "XY", refKey: "container0Ref" },
  { id: "1" as const, label: "YZ", refKey: "container1Ref" },
  { id: "2" as const, label: "XZ", refKey: "container2Ref" },
] as const;

type SideViewportId = Exclude<ViewportId, "main">;

const nullViewportStore = createViewportStore();
const nullSceneStore = createSceneStore(nullViewportStore);

export default function Viewer() {
  const containerMainRef = useRef<HTMLDivElement>(null);
  const container0Ref = useRef<HTMLDivElement>(null);
  const container1Ref = useRef<HTMLDivElement>(null);
  const container2Ref = useRef<HTMLDivElement>(null);
  const [engine, setEngine] = useState<Engine | null>(null);

  useEffect(() => {
    const containerMain = containerMainRef.current;
    const container0 = container0Ref.current;
    const container1 = container1Ref.current;
    const container2 = container2Ref.current;

    if (!containerMain || !container0 || !container1 || !container2) return;

    const nextEngine = new Engine(
      containerMain,
      container0,
      container1,
      container2,
    );
    let disposed = false;

    setEngine(nextEngine);

    void (async () => {
      await nextEngine.initialize(() => disposed);
    })();

    return () => {
      disposed = true;
      nextEngine.dispose();
    };
  }, []);

  const sideRefs = {
    container0Ref,
    container1Ref,
    container2Ref,
  } as const;

  return (
    <div className="viewer">
      <div
        ref={containerMainRef}
        className="viewer__canvas viewer__canvas--main"
      />

      <SideViewportRail engine={engine} sideRefs={sideRefs} />

      {engine && <ViewerPanels sceneStore={engine.sceneStore} />}
    </div>
  );
}

function SideViewportRail({
  engine,
  sideRefs,
}: {
  engine: Engine | null;
  sideRefs: {
    container0Ref: React.RefObject<HTMLDivElement | null>;
    container1Ref: React.RefObject<HTMLDivElement | null>;
    container2Ref: React.RefObject<HTMLDivElement | null>;
  };
}) {
  const showAnalysis = useSceneStore(
    engine?.sceneStore ?? nullSceneStore,
    (state) => state.showAnalysis,
  );

  const setSideViewportsAllowed = useViewportStore(
    engine?.viewportStore ?? nullViewportStore,
    (state) => state.setSideViewportsAllowed,
  );

  const analysisEnabled = Boolean(engine) && showAnalysis;

  useEffect(() => {
    if (!engine) return;
    setSideViewportsAllowed(showAnalysis);
  }, [engine, showAnalysis, setSideViewportsAllowed]);

  return (
    <aside
      className={`viewer__side ${analysisEnabled ? "" : "viewer__side--hidden"}`}
      aria-hidden={!analysisEnabled}
    >
      {SIDE_VIEWS.map((view) => (
        <SideViewportFolder
          key={view.id}
          id={view.id}
          label={view.label}
          canvasRef={sideRefs[view.refKey]}
          viewportStore={engine?.viewportStore ?? null}
          analysisEnabled={analysisEnabled}
        />
      ))}
    </aside>
  );
}

function SideViewportFolder({
  id,
  label,
  canvasRef,
  viewportStore,
  analysisEnabled,
}: {
  id: SideViewportId;
  label: string;
  canvasRef: React.RefObject<HTMLDivElement | null>;
  viewportStore: Engine["viewportStore"] | null;
  analysisEnabled: boolean;
}) {
  const isAllowed = useViewportStore(
    viewportStore ?? nullViewportStore,
    (state) => state.renderAllowed[id],
  );

  const setRenderAllowed = useViewportStore(
    viewportStore ?? nullViewportStore,
    (state) => state.setRenderAllowed,
  );

  const isCollapsed = !analysisEnabled || !isAllowed;

  return (
    <div
      className={`viewer__side-item ${
        isCollapsed ? "viewer__side-item--collapsed" : ""
      }`}
    >
      <button
        type="button"
        className="viewer__side-folder"
        aria-expanded={!isCollapsed}
        aria-label={
          isCollapsed ? `Expand ${label} view` : `Collapse ${label} view`
        }
        disabled={!analysisEnabled}
        onClick={() => {
          if (!viewportStore) return;
          setRenderAllowed(id, !isAllowed);
        }}
      >
        <span className="viewer__side-folder-label">{label}</span>
        <span className="viewer__side-folder-icon" aria-hidden="true">
          {isCollapsed ? "+" : "–"}
        </span>
      </button>

      <div
        ref={canvasRef}
        className="viewer__canvas viewer__canvas--side"
        hidden={isCollapsed}
      />
    </div>
  );
}

function ViewerPanels({ sceneStore }: { sceneStore: Engine["sceneStore"] }) {
  const showSurfaceAndBoundary = useSceneStore(
    sceneStore,
    (state) => state.showSurfaceAndBoundary,
  );

  const showAnalysis = useSceneStore(sceneStore, (state) => state.showAnalysis);

  const mbmVisible = useSceneStore(
    sceneStore,
    (state) => state.layerVisibility.mbm,
  );

  const blastHoleVisible = useSceneStore(
    sceneStore,
    (state) => state.layerVisibility.blastHole,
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
        {blastHoleVisible ? <BlastholePanel sceneStore={sceneStore} /> : null}
      </div>
    </div>
  );
}

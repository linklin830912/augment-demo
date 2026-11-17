import { useEffect, useMemo, useState } from "react";
import { getBlastHoles } from "../../services/api";
import type { BlastHoleData } from "../../services/type";
import type { SceneStore } from "../../core/store";
import { useSceneStore } from "../hooks/useSceneStore";
import "./BlastholePanel.css";

interface BlastholePanelProps {
  sceneStore: SceneStore;
}

export function BlastholePanel({ sceneStore }: BlastholePanelProps) {
  const [holes, setHoles] = useState<BlastHoleData[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [pickError, setPickError] = useState<string | null>(null);
  const [bhidInput, setBhidInput] = useState("");

  const selectedBlastHoleId = useSceneStore(
    sceneStore,
    (state) => state.selectedBlastHoleId,
  );

  const setBlastHolePick = useSceneStore(
    sceneStore,
    (state) => state.setBlastHolePick,
  );

  const showBlastHoleLabels = useSceneStore(
    sceneStore,
    (state) => state.showBlastHoleLabels,
  );

  const setShowBlastHoleLabels = useSceneStore(
    sceneStore,
    (state) => state.setShowBlastHoleLabels,
  );

  const setBlastHoleLabelPending = useSceneStore(
    sceneStore,
    (state) => state.setBlastHoleLabelPending,
  );

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      try {
        const data = await getBlastHoles();
        if (cancelled) return;
        setHoles(data);
        setLoadError(null);
      } catch (error) {
        if (cancelled) return;
        setLoadError(
          error instanceof Error ? error.message : "Failed to load blast holes.",
        );
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (selectedBlastHoleId != null) {
      setBhidInput(selectedBlastHoleId);
    }
  }, [selectedBlastHoleId]);

  const holesById = useMemo(() => {
    const map = new Map<string, BlastHoleData>();

    for (const hole of holes) {
      const id = String(hole.BHID);
      if (!map.has(id)) {
        map.set(id, hole);
      }
    }

    return map;
  }, [holes]);

  const isPicked = selectedBlastHoleId != null;

  const handlePick = () => {
    if (isPicked) {
      setBlastHolePick(null);
      setPickError(null);
      return;
    }

    const nextId = bhidInput.trim();

    if (!nextId) {
      setPickError("Enter a BHID.");
      return;
    }

    const hole = holesById.get(nextId);

    if (!hole) {
      setPickError(`BHID ${nextId} not found.`);
      return;
    }

    setPickError(null);
    setBlastHolePick(hole);
  };

  return (
    <div className="blasthole-panel">
      <div className="blasthole-panel__header">
        <span className="blasthole-panel__title">Blast holes</span>
        <span className="blasthole-panel__subtitle">Pick BHID</span>
      </div>

      <div className="blasthole-panel__row">
        <input
          className="blasthole-panel__number"
          type="number"
          inputMode="numeric"
          value={bhidInput}
          aria-label="Blast hole BHID"
          placeholder="BHID"
          disabled={isPicked}
          onChange={(event) => {
            const nextValue = event.target.value;
            setBhidInput(nextValue);
            setPickError(null);

            const trimmed = nextValue.trim();
            const match = trimmed ? holesById.get(trimmed) : undefined;
            setBlastHoleLabelPending(
              match ? String(match.BHID) : null,
            );
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              handlePick();
            }
          }}
        />

        <button
          type="button"
          className={`blasthole-panel__pick ${
            isPicked ? "blasthole-panel__pick--drop" : ""
          }`}
          onClick={handlePick}
        >
          {isPicked ? "Drop" : "Pick"}
        </button>
      </div>

      <button
        type="button"
        className="blasthole-panel__switch-row"
        aria-pressed={showBlastHoleLabels}
        onClick={() => setShowBlastHoleLabels(!showBlastHoleLabels)}
      >
        <span className="blasthole-panel__subtitle">Show labels</span>
        <span
          className={`blasthole-panel__switch ${
            showBlastHoleLabels ? "blasthole-panel__switch--on" : ""
          }`}
          aria-hidden="true"
        >
          <span className="blasthole-panel__switch-thumb" />
        </span>
      </button>

      {loadError || pickError ? (
        <span className="blasthole-panel__error">
          {loadError ?? pickError}
        </span>
      ) : null}
    </div>
  );
}

import { useCallback, useEffect, useRef, useState } from "react";
import { GRADE_RANGES } from "../../core/layers/instance/MbmGroupInstanceLayer";
import type { SceneStore } from "../../core/store";
import { useSceneStore } from "../hooks/useSceneStore";
import "./MbmPanel.css";

interface MbmPanelProps {
  sceneStore: SceneStore;
}

const CATEGORIES = [
  { label: "cat_1", value: 2 },
  { label: "cat_2", value: 0 },
  { label: "cat_3", value: 1 },
];

// Automatically generate grade_1 through grade_11.
const GRADES = Object.keys(GRADE_RANGES)
  .map(Number)
  .sort((a, b) => a - b);

export function MbmPanel({ sceneStore }: MbmPanelProps) {
  const colorDisp = useSceneStore(sceneStore, (state) => state.mbmColorDisp);

  const setColorDisp = useSceneStore(
    sceneStore,
    (state) => state.setMbmColorDisp,
  );

  const mbmCatIndex = useSceneStore(sceneStore, (state) => state.mbmCatIndex);

  const setMbmCatIndex = useSceneStore(
    sceneStore,
    (state) => state.setMbmCatIndex,
  );

  const mbmGradeIndex = useSceneStore(
    sceneStore,
    (state) => state.mbmGradeIndex,
  );

  const setMbmGradeIndex = useSceneStore(
    sceneStore,
    (state) => state.setMbmGradeIndex,
  );

  const movementProgress = useSceneStore(
    sceneStore,
    (state) => state.mbmMovementProgress,
  );

  const setMovementProgress = useSceneStore(
    sceneStore,
    (state) => state.setMovementProgress,
  );

  const [localMovementProgress, setLocalMovementProgress] =
    useState(movementProgress);
  const movementRafIdRef = useRef(0);
  const latestMovementProgressRef = useRef(movementProgress);

  useEffect(() => {
    setLocalMovementProgress(movementProgress);
  }, [movementProgress]);

  const updateMovementProgress = useCallback(
    (progress: number) => {
      latestMovementProgressRef.current = progress;

      if (movementRafIdRef.current) return;

      movementRafIdRef.current = requestAnimationFrame(() => {
        setMovementProgress(latestMovementProgressRef.current);
        movementRafIdRef.current = 0;
      });
    },
    [setMovementProgress],
  );

  useEffect(() => {
    return () => {
      if (movementRafIdRef.current) {
        cancelAnimationFrame(movementRafIdRef.current);
        movementRafIdRef.current = 0;
      }
    };
  }, []);

  const filterByDisplacement = useSceneStore(
    sceneStore,
    (state) => state.mbmFilterByDisplacement,
  );

  const setFilterByDisplacement = useSceneStore(
    sceneStore,
    (state) => state.setFilterByDisplacement,
  );

  const showOutline = useSceneStore(
    sceneStore,
    (state) => state.mbmShowOutline,
  );

  const setShowOutline = useSceneStore(
    sceneStore,
    (state) => state.setShowOutline,
  );

  const showMovement = useSceneStore(
    sceneStore,
    (state) => state.mbmShowMovement,
  );

  const setShowMovement = useSceneStore(
    sceneStore,
    (state) => state.setShowMovement,
  );

  const gradeMinLim = useSceneStore(
    sceneStore,
    (state) => state.mbmGradeMinLim,
  );

  const gradeMaxLim = useSceneStore(
    sceneStore,
    (state) => state.mbmGradeMaxLim,
  );

  const setGradeLimit = useSceneStore(
    sceneStore,
    (state) => state.setGradeLimit,
  );

  const [localGradeMinLim, setLocalGradeMinLim] = useState(gradeMinLim);
  const [localGradeMaxLim, setLocalGradeMaxLim] = useState(gradeMaxLim);
  const gradeLimitRafIdRef = useRef(0);
  const latestGradeLimitRef = useRef({ min: gradeMinLim, max: gradeMaxLim });

  useEffect(() => {
    setLocalGradeMinLim(gradeMinLim);
    setLocalGradeMaxLim(gradeMaxLim);
    latestGradeLimitRef.current = { min: gradeMinLim, max: gradeMaxLim };
  }, [gradeMinLim, gradeMaxLim]);

  const updateGradeLimit = useCallback(
    (min: number, max: number) => {
      latestGradeLimitRef.current = { min, max };

      if (gradeLimitRafIdRef.current) return;

      gradeLimitRafIdRef.current = requestAnimationFrame(() => {
        const latest = latestGradeLimitRef.current;
        setGradeLimit(latest.min, latest.max);
        gradeLimitRafIdRef.current = 0;
      });
    },
    [setGradeLimit],
  );

  useEffect(() => {
    return () => {
      if (gradeLimitRafIdRef.current) {
        cancelAnimationFrame(gradeLimitRafIdRef.current);
        gradeLimitRafIdRef.current = 0;
      }
    };
  }, []);

  const showCategory = colorDisp === 0;
  const gradeRange = GRADE_RANGES[mbmGradeIndex];
  const gradeSpan = Math.max(gradeRange.max - gradeRange.min, 0.001);
  const gradeStep = gradeSpan >= 10 ? 1 : 0.001;
  const gradeMinPct =
    ((localGradeMinLim - gradeRange.min) / gradeSpan) * 100;
  const gradeMaxPct =
    ((localGradeMaxLim - gradeRange.min) / gradeSpan) * 100;

  return (
    <div className="mbm-panel">
      <div className="mbm-panel__section">
        <div className="mbm-panel__header">
          <span className="mbm-panel__title">Blast Model &amp; MBM</span>
          <span className="mbm-panel__subtitle">Color display</span>
        </div>

        <div
          className="mbm-panel__toggle"
          role="group"
          aria-label="Color display mode"
        >
          <button
            type="button"
            className={`mbm-panel__toggle-option ${
              showCategory ? "mbm-panel__toggle-option--active" : ""
            }`}
            aria-pressed={showCategory}
            onClick={() => setColorDisp(0)}
          >
            Category
          </button>

          <button
            type="button"
            className={`mbm-panel__toggle-option ${
              !showCategory ? "mbm-panel__toggle-option--active" : ""
            }`}
            aria-pressed={!showCategory}
            onClick={() => setColorDisp(1)}
          >
            Grade
          </button>
        </div>
      </div>

      <div className="mbm-panel__divider" />

      {showCategory ? (
        <div className="mbm-panel__section">
          <span className="mbm-panel__subtitle">Category</span>

          <div className="mbm-panel__options mbm-panel__options--categories">
            {CATEGORIES.map((category) => (
              <button
                key={category.label}
                type="button"
                className={`mbm-panel__option ${
                  mbmCatIndex === category.value
                    ? "mbm-panel__option--active"
                    : ""
                }`}
                onClick={() => setMbmCatIndex(category.value)}
              >
                {category.label}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="mbm-panel__section">
          <span className="mbm-panel__subtitle">Grade</span>

          <select
            className="mbm-panel__select"
            value={mbmGradeIndex}
            onChange={(event) => {
              setMbmGradeIndex(Number(event.target.value));
            }}
          >
            {GRADES.map((grade) => (
              <option key={grade} value={grade}>
                {`grade_${grade}`}
              </option>
            ))}
          </select>

          <div className="mbm-panel__slider-header">
            <span className="mbm-panel__subtitle">Limit</span>
            <span className="mbm-panel__slider-value">
              {localGradeMinLim.toFixed(gradeStep < 1 ? 3 : 0)}
              {" – "}
              {localGradeMaxLim.toFixed(gradeStep < 1 ? 3 : 0)}
            </span>
          </div>

          <div className="mbm-panel__range">
            <div className="mbm-panel__range-track" />
            <div
              className="mbm-panel__range-fill"
              style={{
                left: `${gradeMinPct}%`,
                width: `${Math.max(gradeMaxPct - gradeMinPct, 0)}%`,
              }}
            />

            <input
              className="mbm-panel__range-thumb"
              type="range"
              min={gradeRange.min}
              max={gradeRange.max}
              step={gradeStep}
              value={localGradeMinLim}
              aria-label="Grade minimum limit"
              onChange={(event) => {
                const next = Number(event.target.value);
                if (!Number.isFinite(next)) return;
                const min = Math.min(next, localGradeMaxLim);
                setLocalGradeMinLim(min);
                updateGradeLimit(min, localGradeMaxLim);
              }}
            />

            <input
              className="mbm-panel__range-thumb"
              type="range"
              min={gradeRange.min}
              max={gradeRange.max}
              step={gradeStep}
              value={localGradeMaxLim}
              aria-label="Grade maximum limit"
              onChange={(event) => {
                const next = Number(event.target.value);
                if (!Number.isFinite(next)) return;
                const max = Math.max(next, localGradeMinLim);
                setLocalGradeMaxLim(max);
                updateGradeLimit(localGradeMinLim, max);
              }}
            />
          </div>
        </div>
      )}

      <div className="mbm-panel__divider" />

      <div className="mbm-panel__section">
        <div className="mbm-panel__slider-header">
          <span className="mbm-panel__subtitle">Movement</span>
          <span className="mbm-panel__slider-value">
            {localMovementProgress.toFixed(3)}
          </span>
        </div>

        <input
          className="mbm-panel__slider"
          type="range"
          min={0}
          max={1}
          step={0.001}
          value={localMovementProgress}
          aria-label="Movement progress"
          onChange={(event) => {
            const next = Number(event.target.value);
            setLocalMovementProgress(next);
            updateMovementProgress(next);
          }}
        />
      </div>

      <div className="mbm-panel__divider" />

      <div className="mbm-panel__section">
        <span className="mbm-panel__subtitle">Displacement filter</span>

        <input
          className="mbm-panel__number"
          type="number"
          min={0}
          step={0.001}
          value={filterByDisplacement}
          aria-label="Filter by displacement"
          onChange={(event) => {
            const next = Number(event.target.value);
            if (!Number.isFinite(next)) return;
            setFilterByDisplacement(next);
          }}
        />
      </div>

      <div className="mbm-panel__divider" />

      <div className="mbm-panel__section">
        <button
          type="button"
          className={`mbm-panel__switch-row ${
            showOutline ? "mbm-panel__switch-row--active" : ""
          }`}
          aria-pressed={showOutline}
          onClick={() => setShowOutline(!showOutline)}
        >
          <span className="mbm-panel__subtitle">Show outline</span>
          <span
            className={`mbm-panel__switch ${
              showOutline ? "mbm-panel__switch--on" : ""
            }`}
            aria-hidden="true"
          >
            <span className="mbm-panel__switch-thumb" />
          </span>
        </button>

        <button
          type="button"
          className={`mbm-panel__switch-row ${
            showMovement ? "mbm-panel__switch-row--active" : ""
          }`}
          aria-pressed={showMovement}
          onClick={() => setShowMovement(!showMovement)}
        >
          <span className="mbm-panel__subtitle">Show movement</span>
          <span
            className={`mbm-panel__switch ${
              showMovement ? "mbm-panel__switch--on" : ""
            }`}
            aria-hidden="true"
          >
            <span className="mbm-panel__switch-thumb" />
          </span>
        </button>
      </div>
    </div>
  );
}

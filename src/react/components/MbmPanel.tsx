import { GRADE_RANGES } from "../../core/layers/converter/mBMDataToBox";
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

  return (
    <div className="mbm-panel">
      <div className="mbm-panel__section">
        <div className="mbm-panel__header">
          <span className="mbm-panel__title">MBM</span>
          <span className="mbm-panel__subtitle">Color display</span>
        </div>

        <div className="mbm-panel__options">
          <button
            type="button"
            className={`mbm-panel__option ${
              colorDisp === 0 ? "mbm-panel__option--active" : ""
            }`}
            onClick={() => setColorDisp(0)}
          >
            Category
          </button>

          <button
            type="button"
            className={`mbm-panel__option ${
              colorDisp === 1 ? "mbm-panel__option--active" : ""
            }`}
            onClick={() => setColorDisp(1)}
          >
            Grade
          </button>
        </div>
      </div>

      <div className="mbm-panel__divider" />

      <div className="mbm-panel__section">
        <span className="mbm-panel__subtitle">Category</span>

        <div className="mbm-panel__options">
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

      <div className="mbm-panel__divider" />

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
      </div>
    </div>
  );
}

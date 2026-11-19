import type { BoxInstanceAttributes } from "../instance/BoxInstnaceLayer";
import type { LineSegInstanceAttributes } from "../instance/LineSegInstnaceLayer_old";

export function boxToLineSeg(
  box: BoxInstanceAttributes,
): LineSegInstanceAttributes {
  const lineSeg: LineSegInstanceAttributes = {
    startPositions: box.positions,
    categories: box.categories,
    grades: box.grades,
  };

  if (box.mbm) {
    lineSeg.mbm = {
      indices: box.mbm.indices,
      endPositions: box.mbm.position,
      bearings: box.mbm.bearings,
      movement: box.mbm.movement,
    };
  }

  return lineSeg;
}

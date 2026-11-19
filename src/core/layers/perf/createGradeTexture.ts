import * as THREE from "three";
import {
  GRADE_WIDTH,
  MAX_TEXTURE_HEIGHT,
} from "../instance/MbmGroupInstanceLayer";

export function createGradeTexture(
  grades: Float32Array,
  capacity: number,
): THREE.DataArrayTexture {
  const layerCount = Math.ceil(capacity / MAX_TEXTURE_HEIGHT);

  const textureData = new Float32Array(
    GRADE_WIDTH * MAX_TEXTURE_HEIGHT * layerCount,
  );

  textureData.set(grades);

  const texture = new THREE.DataArrayTexture(
    textureData,
    GRADE_WIDTH,
    MAX_TEXTURE_HEIGHT,
    layerCount,
  );

  texture.format = THREE.RedFormat;
  texture.type = THREE.FloatType;

  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;

  texture.generateMipmaps = false;
  texture.unpackAlignment = 1;

  texture.needsUpdate = true;

  return texture;
}

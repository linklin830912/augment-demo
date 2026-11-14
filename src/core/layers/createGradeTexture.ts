import * as THREE from "three";

const GRADE_WIDTH = 11;
const MAX_TEXTURE_HEIGHT = 16384;

export function createGradeTexture(
  grades: Float32Array,
  count: number,
): THREE.DataArrayTexture {
  const layerCount = Math.ceil(count / MAX_TEXTURE_HEIGHT);

  // Each texture layer has the same dimensions.
  const textureData = new Float32Array(
    GRADE_WIDTH * MAX_TEXTURE_HEIGHT * layerCount,
  );

  // Copy the original grade data into the texture layers.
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

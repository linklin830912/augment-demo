export const MESH_VERTEX_SHADER = `
precision highp float;

out vec3 vWorldPosition;

void main() {
  vec4 worldPosition = modelMatrix * vec4(position, 1.0);
  vWorldPosition = worldPosition.xyz;
  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}
`;

export const MESH_FRAGMENT_SHADER = `
precision highp float;

layout(location = 0) out vec4 outColor;

in vec3 vWorldPosition;

uniform vec3 uColor;
uniform float uOpacity;
uniform bool uAllowAnalysis;
uniform vec3 uInPlane;

void allowAnalysis() {
  if (uAllowAnalysis) {
    if (
      vWorldPosition.x > uInPlane.x &&
      vWorldPosition.y > uInPlane.y &&
      vWorldPosition.z > uInPlane.z
    ) {
      discard;
    }
  }
}

bool isSectionEdge() {
  if (uAllowAnalysis) {
    float edgeWidth = 0.1;

    if (
      vWorldPosition.x > uInPlane.x - edgeWidth &&
      vWorldPosition.y > uInPlane.y - edgeWidth &&
      vWorldPosition.z > uInPlane.z - edgeWidth
    ) {
      return true;
    }
  }

  return false;
}

void main() {
  allowAnalysis();
  
  outColor = isSectionEdge() ? vec4(1.0, 0.0, 1.0, 1.0) : vec4(uColor, uOpacity);
}
`;

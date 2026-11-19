export const MESH_VERTEX_SHADER = `
precision highp float;

in vec3 aPoint0;
in vec3 aPoint1;
in vec3 aPoint2;

out vec3 vWorldPosition;
out vec3 vPoint0;
out vec3 vPoint1;
out vec3 vPoint2;

void main() {


  vec4 worldPosition = modelMatrix * vec4(position, 1.0);
  vPoint0 =  (modelMatrix * vec4(aPoint0, 1.0)).xyz;
  vPoint1 =  (modelMatrix * vec4(aPoint1, 1.0)).xyz;
  vPoint2 =  (modelMatrix * vec4(aPoint2, 1.0)).xyz;

  vWorldPosition = worldPosition.xyz;
  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}
`;

export const MESH_FRAGMENT_SHADER = `
precision highp float;

layout(location = 0) out vec4 outColor;

in vec3 vWorldPosition;
in vec3 vPoint0;
in vec3 vPoint1;
in vec3 vPoint2;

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

vec3 calculateShade(vec3 baseColor) {
  vec3 edge1 = vPoint1 - vPoint0;
  vec3 edge2 = vPoint2 - vPoint0;

  vec3 normal = normalize(cross(edge1, edge2));

  // Ensure normals consistently face upward.
  if (normal.z < 0.0) {
    normal = -normal;
  }

  vec3 lightDirection = normalize(vec3(-0.5, -0.5, 1.0));

  float diffuse = max(dot(normal, lightDirection), 0.0);

  float ambient = 0.65;
  float lighting = ambient + diffuse * 0.65;

  return baseColor * lighting;
}

void main() {
  allowAnalysis();

  vec3 baseColor = uColor;
  baseColor = calculateShade(baseColor);
  
  outColor = isSectionEdge() ? vec4(1.0, 0.0, 1.0, 1.0) : vec4(baseColor, uOpacity);
}
`;

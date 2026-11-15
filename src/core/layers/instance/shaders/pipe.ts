export const PIPE_VERTEX_SHADER = `
  attribute float aSubdrillStart;

  varying float vIsSubdrill;

  void main() {
    // Original geometry is from Z = 0 to Z = -1.
    // After instance scaling, local Z is scaled by total depth.
    float distanceFromCollar = -position.z * instanceMatrix[2][2];

    vIsSubdrill = step(aSubdrillStart, distanceFromCollar);

    vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(position, 1.0);

    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const PIPE_FRAGMENT_SHADER = `
  uniform vec3 udefaultColor;
  uniform vec3 usubdrillColor;

  varying float vIsSubdrill;

  void main() {
    vec3 color = vIsSubdrill > 0.5
    ? usubdrillColor
    : udefaultColor;

    gl_FragColor = vec4(color, 1.0);
  }
`;

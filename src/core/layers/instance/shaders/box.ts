export const BOX_VERTEX_SHADER = `

  flat out int vInstanceIndex;

  void main() {
    vInstanceIndex = gl_InstanceID;

    vec4 instancePosition =
      instanceMatrix * vec4(position, 1.0);

    gl_Position =
      projectionMatrix * modelViewMatrix * instancePosition;
  }
`;

export const BOX_FRAGMENT_SHADER = `
precision highp float;
precision highp sampler2DArray;

layout(location = 0) out vec4 outColor;

uniform sampler2DArray uGradeTexture;

uniform int uGradeIndex;
uniform float uGradeMin;
uniform float uGradeMax;

flat in int vInstanceIndex;

void main() {
    int layer = vInstanceIndex / 16384;
    int row = vInstanceIndex % 16384;

    float grade = texelFetch(
        uGradeTexture,
        ivec3(uGradeIndex, row, layer),
        0
    ).r;

    float t = clamp(
        (grade - uGradeMin) / (uGradeMax - uGradeMin),
        0.0,
        1.0
    );

    vec3 lowColor = vec3(0.05, 0.15, 0.9);
    vec3 highColor = vec3(1.0, 0.15, 0.05);

    outColor = vec4(
        mix(lowColor, highColor, t),
        1.0
    );
}
`;

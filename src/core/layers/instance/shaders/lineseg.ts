export const LINE_SEG_VERTEX_SHADER = `
precision highp float;
precision highp int;

in uint aInstanceIndex;
in uvec3 aCategories;

in vec3 aStartPosition;
in vec3 aEndPosition;

// MBM movement
in vec3 aMbmMovement;

uniform int uCatIndex;
uniform int uColorDisp;
uniform bool uIsMbm;
uniform float uMovementProgress;

flat out uint vCategory;
flat out uint vInstanceIndex;

out float vDisplacement;
out vec3 vWorldPosition;
out vec3 vWorldCenter;

void main() {
    // Pass instance information to the fragment shader.
    vInstanceIndex = aInstanceIndex;
    vCategory = aCategories[uCatIndex];

    // Magnitude of the MBM movement vector.
    vDisplacement = length(aMbmMovement);

    float progress = uIsMbm
        ? clamp(uMovementProgress, 0.0, 1.0)
        : 0.0;

    vec3 animatedEndPosition = mix(
        aStartPosition,
        aEndPosition,
        progress
    );

    vec3 finalPosition = mix(
        aStartPosition,
        animatedEndPosition,
        clamp(position.x, 0.0, 1.0)
    );

    // Transform the final vertex into world space.
    vec4 worldPosition = modelMatrix * vec4(finalPosition, 1.0);

    vWorldPosition = worldPosition.xyz;
    vWorldCenter = aStartPosition;

    // Transform into clip space.
    gl_Position = projectionMatrix
        * viewMatrix
        * worldPosition;
}
`;

export const LINE_SEG_FRAGMENT_SHADER = `
precision highp float;
precision highp int;

layout(location = 0) out vec4 outColor;

flat in uint vCategory;
flat in uint vInstanceIndex;

in float vDisplacement;
in vec3 vWorldPosition;
in vec3 vWorldCenter;

uniform sampler2DArray uGradeTexture;

uniform int uGradeIndex;
uniform float uGradeMin;
uniform float uGradeMax;
uniform float uGradeMinLim;
uniform float uGradeMaxLim;

uniform int uColorDisp;
uniform float uFilterByDisplacement;

uniform bool uAllowAnalysis;
uniform vec3 uInPlane;

uniform bool uIsBlastHolePick;
uniform vec4 uBlastHole;
uniform float uBlastHoleRadius;

vec3 getCategoryColor() {
    uint category = vCategory;

    if (category == 1u) {
        return vec3(1.0, 0.0, 0.0);
    } else if (category == 2u) {
        return vec3(1.0, 0.5, 0.0);
    } else if (category == 3u) {
        return vec3(1.0, 1.0, 0.0);
    } else if (category == 4u) {
        return vec3(0.0, 1.0, 0.0);
    } else if (category == 5u) {
        return vec3(0.0, 0.0, 1.0);
    } else if (category == 6u) {
        return vec3(1.0, 0.0, 1.0);
    }

    return vec3(1.0, 1.0, 1.0);
}

vec3 getGradeColor() {
    // Locate the grade value in the texture array.
    int layer = int(vInstanceIndex / 16384u);
    int row = int(vInstanceIndex % 16384u);

    // Read the selected grade column.
    float grade = texelFetch(
        uGradeTexture,
        ivec3(uGradeIndex, row, layer),
        0
    ).r;

    // Normalize grade into the 0-1 range.
    float range = max(uGradeMax - uGradeMin, 0.000001);

    if (
        grade > uGradeMaxLim ||
        grade < uGradeMinLim ||
        grade == 0.0
    ) {
        discard;
    }

    float t = clamp(
        (grade - uGradeMin) / range,
        0.0,
        1.0
    );

    // Interpolate between colour stops.
    vec3 lowColor = vec3(0.0, 0.0, 1.0);
    vec3 midColor = vec3(0.0, 1.0, 0.0);
    vec3 highColor = vec3(1.0, 0.0, 0.0);

    if (t < 0.5) {
        return mix(
            lowColor,
            midColor,
            t * 2.0
        );
    }

    return mix(
        midColor,
        highColor,
        (t - 0.5) * 2.0
    );
}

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

void pickByBlastHole() {
    if (uIsBlastHolePick) {
        vec2 delta = vWorldCenter.xy - uBlastHole.xy;

        float distanceToAxis = length(delta);

        bool insideRadius =
            distanceToAxis <= uBlastHoleRadius;

        bool insideDepth =
            vWorldCenter.z <= uBlastHole.z &&
            vWorldCenter.z >= uBlastHole.z - uBlastHole.w;

        if (!insideRadius || !insideDepth) {
            discard;
        }
    }
}

void main() {
    // Filter instances by movement magnitude.
    if (vDisplacement < uFilterByDisplacement) {
        discard;
    }

    // Apply spatial filtering.
    allowAnalysis();

    // Apply blast-hole selection.
    pickByBlastHole();

    vec3 finalColor;

    if (uColorDisp == 0) {
        finalColor = getCategoryColor();
    } else {
        finalColor = getGradeColor();
    }

    outColor = vec4(finalColor, 1.0);
}
`;

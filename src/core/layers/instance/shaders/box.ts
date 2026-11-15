// export const BOX_VERTEX_SHADER = `
// in uvec3 aCategories;
// uniform int uCatIndex;
// uniform int uColorDisp;
// flat out uint vCategory;

// void main() {
//     vCategory = aCategories[uCatIndex];

//     vec4 transformed = instanceMatrix * vec4(position, 1.0);

//     gl_Position = projectionMatrix * modelViewMatrix * transformed;
// }
// `;

// export const BOX_FRAGMENT_SHADER = `
// precision highp float;
// precision highp int;

// layout(location = 0) out vec4 outColor;

// uniform int uColorDisp;
// flat in uint vCategory;
// flat in uint vInstanceIndex;

// void main() {

//     uint category = vCategory;

//     if (category == 1u) {
//         outColor = vec4(1.0, 0.0, 0.0, 1.0);
//     } else if (category == 2u) {
//         outColor = vec4(1.0, 0.5, 0.0, 1.0);
//     } else if (category == 3u) {
//         outColor = vec4(1.0, 1.0, 0.0, 1.0);
//     } else if (category == 4u) {
//         outColor = vec4(0.0, 1.0, 0.0, 1.0);
//     } else if (category == 5u) {
//         outColor = vec4(0.0, 0.0, 1.0, 1.0);
//     } else if (category == 6u) {
//         outColor = vec4(1.0, 0.0, 1.0, 1.0);
//     } else {
//         outColor = vec4(1.0, 1.0, 1.0, 1.0);
//     }
// }
// `;

export const BOX_VERTEX_SHADER = `

in uint aInstanceIndex;
in uvec3 aCategories;
uniform int uCatIndex;
uniform int uColorDisp;

flat out uint vCategory;
flat out uint vInstanceIndex;

void main() {
    vInstanceIndex = aInstanceIndex;
    vCategory = aCategories[uCatIndex];

    vec4 transformed = instanceMatrix * vec4(position, 1.0);

    gl_Position = projectionMatrix * modelViewMatrix * transformed;
}
`;

export const BOX_FRAGMENT_SHADER = `
precision highp float;
precision highp int;

layout(location = 0) out vec4 outColor;

uniform int uColorDisp;

// Category
flat in uint vCategory;

// Grade
flat in uint vInstanceIndex;

uniform sampler2DArray uGradeTexture;
uniform int uGradeIndex;
uniform float uGradeMin;
uniform float uGradeMax;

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

    float t = clamp(
        (grade - uGradeMin) / range,
        0.0,
        1.0
    );

    // Interpolate between color stops.
    vec3 lowColor = vec3(0.0, 0.0, 1.0);
    vec3 midColor = vec3(0.0, 1.0, 0.0);
    vec3 highColor = vec3(1.0, 0.0, 0.0);

    if (t < 0.5) {
        return mix(lowColor, midColor, t * 2.0);
    }

    return mix(midColor, highColor, (t - 0.5) * 2.0);
}

void main() {
    vec3 finalColor;

    if (uColorDisp == 0) {
        finalColor = getCategoryColor();
    } else {
        finalColor = getGradeColor();
    }

    outColor = vec4(finalColor, 1.0);
}
`;

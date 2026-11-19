export const BOX_VERTEX_SHADER = `
in uint aInstanceIndex;
in uvec3 aCategories;

in vec3 aPositions;
in vec3 aScales;
in vec3 aMbmMovement;

uniform int uCatIndex;
uniform bool uIsMbm;
uniform float uMovementProgress;

flat out uint vCategory;
flat out uint vInstanceIndex;
out float vDisplacement;
out vec3 vNormal;
out vec3 vLocalPosition;
out vec3 vWorldPosition;
out vec3 vWorldCenter;

void main() {
    vInstanceIndex = aInstanceIndex;
    vCategory = aCategories[uCatIndex];

    vDisplacement = length(aMbmMovement);
    vLocalPosition = position;

    // Apply per-instance scale and position.
    vec3 scaledPosition = position * aScales;
    vec3 instancePosition = aPositions;
    vec3 movedPosition = aPositions;

    // Animate block movement from original to predicted position.
    if (uIsMbm) {
        movedPosition += aMbmMovement * uMovementProgress;
    }

    // World-space position.
    vec3 worldPosition = movedPosition + scaledPosition;

    // Transform into view space.
    vec4 viewPosition = viewMatrix * modelMatrix * vec4(worldPosition, 1.0);

    vWorldPosition = (modelMatrix * vec4(worldPosition, 1.0)).xyz;
    vWorldCenter = (modelMatrix * vec4(instancePosition, 1.0)).xyz;

    // Normal transformation for non-uniform instance scale.
    mat3 instanceNormalMatrix = mat3(
        modelMatrix * mat4(
            1.0 / aScales.x, 0.0, 0.0, 0.0,
            0.0, 1.0 / aScales.y, 0.0, 0.0,
            0.0, 0.0, 1.0 / aScales.z, 0.0,
            0.0, 0.0, 0.0, 1.0
        )
    );

    vNormal = normalize(instanceNormalMatrix * normal);

    gl_Position = projectionMatrix * viewPosition;
}
`;

// export const BOX_VERTEX_SHADER = `

// in uint aInstanceIndex;
// in uvec3 aCategories;

// uniform int uCatIndex;
// uniform int uColorDisp;

// // MBM movement
// in vec3 aMbmMovement;
// uniform bool uIsMbm;
// uniform float uMovementProgress;

// flat out uint vCategory;
// flat out uint vInstanceIndex;
// out float vDisplacement;
// out vec3 vNormal;
// out vec3 vLocalPosition;
// out vec3 vWorldPosition;
// out vec3 vWorldCenter;

// void main() {
//     vInstanceIndex = aInstanceIndex;
//     vCategory = aCategories[uCatIndex];
//     vDisplacement = length(aMbmMovement);
//     vLocalPosition = position;

//     vec4 transformed = instanceMatrix * vec4(position, 1.0);
//     vec4 transformedCenter = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);

//     // Animate block movement from original to predicted position
//     if (uIsMbm) {
//         transformed.xyz += aMbmMovement * uMovementProgress;
//     }

//     vWorldPosition = (modelMatrix * transformed).xyz;
//     vWorldCenter = (modelMatrix * transformedCenter).xyz;

//     mat3 normalMatrix = mat3(modelViewMatrix * instanceMatrix);

//     vNormal = normalize(normalMatrix * normal);

//     gl_Position = projectionMatrix * modelViewMatrix * transformed;
// }
// `;

export const BOX_FRAGMENT_SHADER = `
precision highp float;
precision highp int;

layout(location = 0) out vec4 outColor;

flat in uint vCategory;
flat in uint vInstanceIndex;
in float vDisplacement;
in vec3 vNormal;
in vec3 vLocalPosition;
in vec3 vWorldPosition;
in vec3 vWorldCenter;

uniform sampler2DArray uGradeTexture;
uniform int uGradeIndex;
uniform float uGradeMin;
uniform float uGradeMax;
uniform float uGradeMinLim;
uniform float uGradeMaxLim;
uniform vec3 uOutlineColor;
uniform float uOutlineWidth;
uniform int uColorDisp;
uniform float uFilterByDisplacement;
uniform bool uAllowAnalysis;
uniform vec3 uInPlane;
uniform bool uIsBlastHolePick;
uniform vec4 uBlastHole;
uniform float uBlastHoleRadius;
uniform bool uShowOutline;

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

    if (grade > uGradeMaxLim || grade < uGradeMinLim || grade == 0.0) {
        discard;
    }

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

vec3 applyLighting(vec3 color) {
    vec3 normalDir = normalize(vNormal);
    vec3 lightDir = normalize(vec3(0.5, 1.0, 0.8));

    float ambient = 0.35;
    float diffuse = max(dot(normalDir, lightDir), 0.0);

    float lighting = ambient + diffuse * 0.65;

    return color * lighting;
}

vec3 addOutline(vec3 baseColor) {
    vec3 p = abs(vLocalPosition);

    bool edgeZ =
        p.x >= 0.5 - uOutlineWidth &&
        p.y >= 0.5 - uOutlineWidth;

    bool edgeY =
        p.x >= 0.5 - uOutlineWidth &&
        p.z >= 0.5 - uOutlineWidth;
    
    bool edgeX =
        p.y >= 0.5 - uOutlineWidth &&
        p.z >= 0.5 - uOutlineWidth;

    bool isEdge = edgeX || edgeY || edgeZ;

    return isEdge ? uOutlineColor : baseColor;
}

void allowAnalysis(){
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

// pip shape
// void pickByBlastHole() {
//     if (uIsBlastHolePick) {
//         vec2 delta = vWorldPosition.xy - uBlastHole.xy;

//         float distanceToAxis = length(delta);

//         bool insideRadius = distanceToAxis <= uBlastHoleRadius;

//         bool insideDepth =
//             vWorldPosition.z <= uBlastHole.z &&
//             vWorldPosition.z >= uBlastHole.z - uBlastHole.w;

//         if (!insideRadius || !insideDepth) {
//             discard;
//         }
//     }
// }

void pickByBlastHole() {
    if (uIsBlastHolePick) {
    
        vec2 delta = vWorldCenter.xy - uBlastHole.xy;

        float distanceToAxis = length(delta);

        bool insideRadius = distanceToAxis <= uBlastHoleRadius;

        bool insideDepth =
            vWorldCenter.z <= uBlastHole.z &&
            vWorldCenter.z >= uBlastHole.z - uBlastHole.w;

        if (!insideRadius || !insideDepth) {
            discard;
        }
    }
}

void main() {
    vec3 finalColor;
    
    if (vDisplacement < uFilterByDisplacement) {
        discard;
    }

    allowAnalysis();
    pickByBlastHole();

    if (uColorDisp == 0) {
        finalColor = getCategoryColor();
    } else {
        finalColor = getGradeColor();
    }

    finalColor = applyLighting(finalColor);
    if(uShowOutline){
        finalColor = addOutline(finalColor);
    }    

    outColor = vec4(finalColor, 1.0);
}
`;

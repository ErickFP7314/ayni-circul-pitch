/* ============================================================================
 * GLSL ES 3.00 shaders for a GPU "stable fluids" Navier–Stokes solver
 * (semi-Lagrangian advection · vorticity confinement · Jacobi pressure
 * projection) plus two painterly display passes:
 *   - BACKGROUND_DISPLAY: opaque ambient marbling (night sky or ink-on-paper)
 *   - TRANSITION_DISPLAY: premultiplied overlay whose coverage mask is driven
 *     by the dye density field, so paint floods in and dissolves organically.
 * ============================================================================ */

export const BASE_VERTEX = /* glsl */ `#version 300 es
precision highp float;
layout(location = 0) in vec2 aPosition;
uniform vec2 texelSize;
out vec2 vUv;
out vec2 vL;
out vec2 vR;
out vec2 vT;
out vec2 vB;
void main () {
  vUv = aPosition * 0.5 + 0.5;
  vL = vUv - vec2(texelSize.x, 0.0);
  vR = vUv + vec2(texelSize.x, 0.0);
  vT = vUv + vec2(0.0, texelSize.y);
  vB = vUv - vec2(0.0, texelSize.y);
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const HEADER = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
out vec4 fragColor;
`;

export const CLEAR_SHADER = `${HEADER}
uniform sampler2D uTexture;
uniform float value;
void main () {
  fragColor = value * texture(uTexture, vUv);
}`;

/* Additive gaussian splat: drawn with blend(ONE, ONE) straight into the
 * current target and scissored to the gaussian's footprint, so a splat costs
 * a few thousand fragments instead of a full-texture ping-pong pass. */
export const SPLAT_SHADER = `${HEADER}
uniform float aspectRatio;
uniform vec4 color;
uniform vec2 point;
uniform float radius;
void main () {
  vec2 p = vUv - point.xy;
  p.x *= aspectRatio;
  fragColor = exp(-dot(p, p) / radius) * color;
}`;

export const ADVECTION_SHADER = `${HEADER}
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform vec2 texelSize;
uniform float dt;
uniform float dissipation;
void main () {
  vec2 coord = vUv - dt * texture(uVelocity, vUv).xy * texelSize;
  vec4 result = texture(uSource, coord);
  float decay = 1.0 + dissipation * dt;
  fragColor = result / decay;
}`;

export const DIVERGENCE_SHADER = `${HEADER}
uniform sampler2D uVelocity;
void main () {
  float L = texture(uVelocity, vL).x;
  float R = texture(uVelocity, vR).x;
  float T = texture(uVelocity, vT).y;
  float B = texture(uVelocity, vB).y;
  vec2 C = texture(uVelocity, vUv).xy;
  if (vL.x < 0.0) { L = -C.x; }
  if (vR.x > 1.0) { R = -C.x; }
  if (vT.y > 1.0) { T = -C.y; }
  if (vB.y < 0.0) { B = -C.y; }
  float div = 0.5 * (R - L + T - B);
  fragColor = vec4(div, 0.0, 0.0, 1.0);
}`;

export const CURL_SHADER = `${HEADER}
uniform sampler2D uVelocity;
void main () {
  float L = texture(uVelocity, vL).y;
  float R = texture(uVelocity, vR).y;
  float T = texture(uVelocity, vT).x;
  float B = texture(uVelocity, vB).x;
  float vorticity = R - L - T + B;
  fragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
}`;

export const VORTICITY_SHADER = `${HEADER}
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform float curl;
uniform float dt;
void main () {
  float L = texture(uCurl, vL).x;
  float R = texture(uCurl, vR).x;
  float T = texture(uCurl, vT).x;
  float B = texture(uCurl, vB).x;
  float C = texture(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  force /= length(force) + 0.0001;
  force *= curl * C;
  force.y *= -1.0;
  vec2 velocity = texture(uVelocity, vUv).xy;
  velocity += force * dt;
  velocity = min(max(velocity, -1000.0), 1000.0);
  fragColor = vec4(velocity, 0.0, 1.0);
}`;

export const PRESSURE_SHADER = `${HEADER}
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
void main () {
  float L = texture(uPressure, vL).x;
  float R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x;
  float B = texture(uPressure, vB).x;
  float divergence = texture(uDivergence, vUv).x;
  float pressure = (L + R + B + T - divergence) * 0.25;
  fragColor = vec4(pressure, 0.0, 0.0, 1.0);
}`;

export const GRADIENT_SUBTRACT_SHADER = `${HEADER}
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
void main () {
  float L = texture(uPressure, vL).x;
  float R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x;
  float B = texture(uPressure, vB).x;
  vec2 velocity = texture(uVelocity, vUv).xy;
  velocity.xy -= vec2(R - L, T - B);
  fragColor = vec4(velocity, 0.0, 1.0);
}`;

/* Shared painterly helpers ------------------------------------------------ */
const NOISE = `
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 2; i++) {
    v += a * vnoise(p);
    p = p * 2.03 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}
vec3 saturate3(vec3 c, float k) {
  float l = dot(c, vec3(0.299, 0.587, 0.114));
  return clamp(mix(vec3(l), c, k), 0.0, 1.0);
}
// Paint model: rgb = pigment premultiplied by amount, a = amount of paint.
// Thickness is tone-mapped (amount piles far above 1 where splats overlap);
// pigment is the amount-weighted average color, so paints mix like paint
// (not like light) and dark pigments cover just as well as bright ones.
float thick(vec4 c) { return 1.0 - exp(-c.a * 1.7); }
vec3 pigOf(vec4 c) { return c.rgb / max(c.a, 0.0001); }
float luma(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }

struct Paint { float dens; vec3 pig; vec3 n; float vein; };

// Thickness, pigment, relief normal and "veins": thin lines where two
// different pigments meet, like the dark borders of ebru marbling.
Paint samplePaint(sampler2D dyeTex, vec2 uv, vec2 o, float relief) {
  vec4 c0 = texture(dyeTex, uv);
  vec4 cL = texture(dyeTex, uv - vec2(o.x, 0.0));
  vec4 cR = texture(dyeTex, uv + vec2(o.x, 0.0));
  vec4 cB = texture(dyeTex, uv - vec2(0.0, o.y));
  vec4 cT = texture(dyeTex, uv + vec2(0.0, o.y));
  float tL = thick(cL);
  float tR = thick(cR);
  float tB = thick(cB);
  float tT = thick(cT);
  vec3 pL = pigOf(cL);
  vec3 pR = pigOf(cR);
  vec3 pB = pigOf(cB);
  vec3 pT = pigOf(cT);
  Paint P;
  P.dens = thick(c0);
  P.pig = pigOf(c0);
  float hL = tL * (1.0 + 0.35 * luma(pL));
  float hR = tR * (1.0 + 0.35 * luma(pR));
  float hB = tB * (1.0 + 0.35 * luma(pB));
  float hT = tT * (1.0 + 0.35 * luma(pT));
  P.n = normalize(vec3(hL - hR, hB - hT, relief));
  float both = smoothstep(0.08, 0.35, min(min(tL, tR), min(tB, tT)));
  float edge = (length(pL - pR) + length(pB - pT)) * both;
  P.vein = smoothstep(0.16, 0.5, edge);
  return P;
}
`;

/* Ambient background: night sky (luminous pigment) or ink-on-paper. */
export const BACKGROUND_DISPLAY = `${HEADER}
uniform sampler2D uDye;
uniform vec2 uDyeTexel;
uniform vec2 uRes;
uniform float uTime;
uniform vec3 uBaseA;
uniform vec3 uBaseB;
uniform vec3 uGlow;
uniform float uPaper;
uniform float uStrength;
uniform float uBands;
${NOISE}
void main () {
  vec2 uv = vUv;
  float aspect = uRes.x / max(uRes.y, 1.0);

  // Slowly breathing base gradient with a soft nebula / paper fibre texture
  float g = uv.y * 0.55 + vnoise(uv * vec2(3.0 * aspect, 2.2) + uTime * 0.015) * 0.5;
  vec3 base = mix(uBaseA, uBaseB, clamp(g, 0.0, 1.0));
  float glowSpot = smoothstep(0.75, 0.0, length((uv - vec2(0.78, 0.82)) * vec2(aspect, 1.0)));
  base += uGlow * glowSpot * (uPaper > 0.5 ? 0.05 : 0.12);

  Paint P = samplePaint(uDye, uv, uDyeTexel * 2.0, 0.14);
  float dens = P.dens;
  vec3 pig = P.pig;
  vec3 L = normalize(vec3(-0.45, 0.65, 0.62));
  float diff = clamp(dot(P.n, L), 0.0, 1.0);
  float spec = pow(clamp(dot(reflect(-L, P.n), vec3(0.0, 0.0, 1.0)), 0.0, 1.0), 26.0);
  float amt = smoothstep(0.0, 0.85, dens) * uStrength;

  // Veins at pigment borders + a couple of iso-thickness contours
  float iso = abs(fract(dens * 2.5 + vnoise(uv * 4.0 + uTime * 0.03) * 0.5) - 0.5);
  float vein = max(P.vein, smoothstep(0.04, 0.0, iso) * smoothstep(0.05, 0.3, dens) * 0.6);

  vec3 col;
  if (uPaper < 0.5) {
    // Night: luminous pigment streaks over a dark sky (stays dark overall)
    vec3 glow = saturate3(pig, 1.25) * amt * (0.4 + 0.5 * diff);
    col = base * (1.0 - amt * 0.45) + glow;
    col = mix(col, col * 0.3, vein * uBands * 0.6);
    col += spec * amt * 0.35;
  } else {
    // Paper: saturated ink floating on cream, thin dark ebru veins
    vec3 inkc = saturate3(pig, 1.4) * (0.8 + 0.2 * diff);
    col = mix(base, inkc, clamp(amt * 0.95, 0.0, 0.8));
    col = mix(col, col * 0.5, vein * uBands * 0.5);
    col += spec * amt * 0.14;
  }

  vec2 q = uv - 0.5;
  q.x *= aspect * 0.75;
  col *= 1.0 - dot(q, q) * (uPaper > 0.5 ? 0.28 : 0.75);
  float grain = hash(uv * uRes + fract(uTime * 7.0) * 113.0) - 0.5;
  col += grain * (uPaper > 0.5 ? 0.028 : 0.022);
  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

/* Transition overlay: premultiplied alpha, paint-driven coverage mask. */
export const TRANSITION_DISPLAY = `${HEADER}
uniform sampler2D uDye;
uniform vec2 uDyeTexel;
uniform vec2 uRes;
uniform float uTime;
uniform float uCover;
uniform vec3 uInk;
uniform vec3 uRim;
uniform float uBands;
uniform float uPaper;
${NOISE}
void main () {
  vec2 uv = vUv;
  float aspect = uRes.x / max(uRes.y, 1.0);

  Paint P = samplePaint(uDye, uv, uDyeTexel * 1.6, 0.1);
  float dens = P.dens;
  vec3 L = normalize(vec3(-0.4, 0.62, 0.68));
  float diff = clamp(dot(P.n, L), 0.0, 1.0);
  float spec = pow(clamp(dot(reflect(-L, P.n), vec3(0.0, 0.0, 1.0)), 0.0, 1.0), 34.0);

  float amt = smoothstep(0.0, 0.55, dens);
  vec3 col = mix(uInk, saturate3(P.pig, 1.15), amt);

  // Ebru veins where pigments meet, plus faint iso-thickness filaments
  float wob = fbm(uv * vec2(3.5 * aspect, 3.5) + uTime * 0.08);
  float iso = abs(fract(dens * 2.5 + wob * 0.6) - 0.5);
  float vein = max(P.vein, smoothstep(0.04, 0.0, iso) * smoothstep(0.04, 0.25, dens) * 0.5);
  col = mix(col, uPaper > 0.5 ? col * 0.25 : col * 0.14, vein * uBands);

  // Glossy liquid-metal lighting
  col *= 0.74 + 0.4 * diff;
  col += spec * (uPaper > 0.5 ? 0.22 : 0.4);

  // Coverage: paint-dense areas cover first and uncover last
  float field = dens * 0.72 + fbm(uv * vec2(3.0 * aspect, 3.0) - uTime * 0.12) * 0.28;
  float w = 0.14;
  float t = mix(1.0, -w, uCover);
  float a = smoothstep(t, t + w, field);

  // Wet meniscus rim where paint meets the slide
  float rim = smoothstep(0.0, 0.5, a) * (1.0 - smoothstep(0.5, 1.0, a));
  col = mix(col, uRim, rim * 0.9);
  a = clamp(a + rim * 0.15, 0.0, 1.0);

  float grain = hash(uv * uRes + fract(uTime * 9.0) * 97.0) - 0.5;
  col += grain * 0.03;
  fragColor = vec4(clamp(col, 0.0, 1.0) * a, a);
}`;

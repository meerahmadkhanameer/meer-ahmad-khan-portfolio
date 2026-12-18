import { RefObject, useEffect, useRef } from 'react';
import * as THREE from 'three';

interface EarthNetworkWebGLBackgroundProps {
  className?: string;
  interactive?: boolean;
  frameRef?: RefObject<HTMLDivElement | null>;
  focusCenter?: boolean;
}

const EARTH_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vPositionObj;
  varying vec3 vViewDir;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vPositionObj = normalize(position);
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

/**
 * Custom Non-NASA Photorealistic 3D Technological Earth Shader:
 * - Uses finite-difference terrain relief height mapping (`earth-mask.g`), deep navy oceans,
 *   illuminated coastlines (`earth-mask.b`), twilight sunlight across continents, wispy orbital clouds,
 *   warm golden nocturnal city lights, and a celestial blue + warm gold horizon atmosphere.
 */
const EARTH_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uTexMix;
  uniform sampler2D uDayTex;
  uniform sampler2D uMaskTex;
  uniform sampler2D uLightsTex;
  uniform sampler2D uCloudTex;

  varying vec3 vNormalWorld;
  varying vec3 vPositionObj;
  varying vec3 vViewDir;
  varying vec2 vUv;

  void main() {
    vec3 nWorld = normalize(vNormalWorld);
    vec3 vDir = normalize(vViewDir);
    vec3 pObj = normalize(vPositionObj);

    // Upper-back key sunlight + subtle front twilight fill for cinematic 3D depth
    vec3 sunDir = normalize(vec3(0.14, 0.78, -0.58));
    vec3 fillDir = normalize(vec3(-0.24, 0.50, 0.83));

    vec3 dayTex = texture2D(uDayTex, vUv).rgb;
    vec3 maskTex = texture2D(uMaskTex, vUv).rgb;
    float cityLights = texture2D(uLightsTex, vUv).r;

    vec2 cloudUv = vec2(fract(vUv.x + uTime * 0.0018), vUv.y);
    float cloudDensity = texture2D(uCloudTex, cloudUv).r;
    float cloudShadow = texture2D(
      uCloudTex,
      vec2(fract(cloudUv.x - 0.0022), clamp(cloudUv.y + 0.0020, 0.01, 0.99))
    ).r;

    float oceanMask = smoothstep(0.40, 0.84, maskTex.r);
    float landMask = 1.0 - oceanMask;
    float coastRim = maskTex.b;

    // Height-relief finite-difference normal mapping over land from earth-mask.g
    float epsU = 0.0009765625;
    float epsV = 0.001953125;
    float hR = texture2D(uMaskTex, vec2(fract(vUv.x + epsU), vUv.y)).g;
    float hU = texture2D(uMaskTex, vec2(vUv.x, clamp(vUv.y + epsV, 0.001, 0.999))).g;
    float dHdu = (hR - maskTex.g) * landMask * 2.3;
    float dHdv = (hU - maskTex.g) * landMask * 2.3;

    vec3 upRef = abs(nWorld.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
    vec3 tangent = normalize(cross(upRef, nWorld));
    vec3 bitangent = normalize(cross(nWorld, tangent));
    vec3 bumpedNormal = normalize(nWorld - tangent * dHdu - bitangent * dHdv);

    float ndotl = dot(nWorld, sunDir);
    float ndotlBump = max(dot(bumpedNormal, sunDir), 0.0);
    float fillDiff = max(dot(bumpedNormal, fillDir), 0.0);

    float dayFactor = smoothstep(-0.26, 0.34, ndotl);
    float nightFactor = smoothstep(0.32, -0.18, ndotl);
    float terminatorBand = exp(-pow((ndotl + 0.04) * 5.2, 2.0));

    // Deep navy-blue oceans (#020817 -> #0a2450) + twilight/sunlit land relief
    vec3 fallbackEarth = mix(vec3(0.015, 0.042, 0.098), vec3(0.008, 0.028, 0.088), oceanMask);
    vec3 rawAlbedo = mix(fallbackEarth, dayTex, uTexMix);
    vec3 twilightTone = vec3(0.028, 0.072, 0.165) * (0.45 + 0.55 * dot(rawAlbedo, vec3(0.333)));
    vec3 albedo = mix(twilightTone, rawAlbedo * vec3(0.84, 0.92, 1.06), 0.25 + 0.75 * dayFactor);

    vec3 litSurface = albedo * (0.14 + 0.20 * fillDiff + 1.18 * pow(ndotlBump, 0.88) * dayFactor);

    // Subtle twilight blue refraction & wet ocean specular reflection
    litSurface += vec3(0.22, 0.58, 0.95) * terminatorBand * 0.15 * (1.0 - cloudDensity * 0.45) * uTexMix;
    litSurface *= 1.0 - cloudShadow * (0.15 + 0.22 * dayFactor) * uTexMix;

    vec3 halfVec = normalize(sunDir + vDir);
    float specSun = pow(max(dot(nWorld, halfVec), 0.0), 48.0);
    vec3 halfFill = normalize(fillDir + vDir);
    float specFill = pow(max(dot(nWorld, halfFill), 0.0), 26.0);
    litSurface += vec3(0.68, 0.88, 1.0) * (specSun * 0.60 + specFill * 0.16) * oceanMask * (1.0 - cloudDensity * 0.75) * uTexMix;

    // Warm golden shoreline luminescence on populated coastal contours
    float coastalPop = coastRim * smoothstep(0.04, 0.52, cityLights + 0.09) * nightFactor * uTexMix;
    litSurface += vec3(1.0, 0.76, 0.22) * coastalPop * 0.26;

    // Subtle translucent orbital clouds
    float cloudLit = 0.08 + 0.16 * fillDiff + 1.22 * smoothstep(-0.18, 0.42, ndotl);
    vec3 cloudColor = mix(vec3(0.24, 0.38, 0.58), vec3(0.90, 0.96, 1.0), smoothstep(0.05, 0.85, cloudLit)) * cloudLit;
    float cloudAlpha = smoothstep(0.24, 0.88, cloudDensity) * 0.66 * uTexMix;
    vec3 composite = mix(litSurface, cloudColor, cloudAlpha);

    // Crisp Golden (#FFD700) -> Amber (#FFB300) Nocturnal City Lights
    float cityIntensity = pow(cityLights, 0.88) * nightFactor * (1.0 - cloudAlpha * 0.56) * uTexMix;
    float shimmer = 0.92 + 0.08 * sin(uTime * 1.5 + pObj.x * 24.0 + pObj.z * 18.0);
    vec3 amberCity = vec3(1.0, 0.70, 0.0);     // #FFB300
    vec3 goldCity = vec3(1.0, 0.84, 0.0);      // #FFD700
    vec3 softGlow = vec3(1.0, 0.95, 0.65);     // #FFE680+
    vec3 cityCol = mix(amberCity, mix(goldCity, softGlow, smoothstep(0.45, 0.92, cityLights)), smoothstep(0.20, 0.72, cityLights));
    composite += cityCol * cityIntensity * shimmer * 1.95;

    // Cinematic Blue Atmosphere Limb + Subtle Warm Gold Antigravity Rim Accents
    float ndotv = clamp(dot(nWorld, vDir), 0.0, 1.0);
    float limb = pow(1.0 - ndotv, 3.2);
    float razorLimb = pow(1.0 - ndotv, 7.0);
    float sunLimb = smoothstep(-0.36, 0.56, ndotl);

    vec3 deepAtmos = vec3(0.10, 0.40, 0.92);
    vec3 brightAtmos = vec3(0.50, 0.84, 1.0);
    vec3 atmosCol = mix(deepAtmos, brightAtmos, smoothstep(0.18, 0.78, limb));
    atmosCol = mix(atmosCol, vec3(1.0, 0.86, 0.35), clamp(pow(1.0 - sunLimb, 2.0) * 0.24, 0.0, 0.24));

    composite += atmosCol * (limb * 0.72 + razorLimb * 0.86) * (0.14 + 0.88 * sunLimb);

    gl_FragColor = vec4(composite, 1.0);
  }
`;

const ATMOSPHERE_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const ATMOSPHERE_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  void main() {
    vec3 nWorld = normalize(vNormalWorld);
    vec3 vDir = normalize(vViewDir);
    vec3 sunDir = normalize(vec3(0.14, 0.78, -0.58));

    float ndotv = dot(nWorld, vDir);
    float corona = pow(clamp(0.64 - ndotv, 0.0, 1.0), 4.2);
    float topArc = smoothstep(-0.34, 0.74, nWorld.y) * smoothstep(-0.52, 0.52, dot(nWorld, sunDir));

    vec3 deepBlue = vec3(0.12, 0.44, 0.92);
    vec3 skyCyan = vec3(0.48, 0.84, 1.0);
    vec3 col = mix(deepBlue, skyCyan, clamp(corona * 1.32, 0.0, 1.0));

    float alpha = corona * (0.12 + 0.82 * topArc);
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.76));
  }
`;

/**
 * Medium-Sized Glowing Golden Network Hub Inside the Earth:
 * - Warm golden-yellow (#FFD700 / #FFB300) volumetric outer glow
 * - Subtle illuminated crisp golden circular ring + slow pulse ripple
 * - Bright central core gradient (#FFE680 -> #FFFFFF)
 */
const INNER_HUB_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const INNER_HUB_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    vec2 centered = (vUv - vec2(0.5)) * 2.0;
    float r = length(centered);
    if (r > 1.0) discard;

    float breathe = 0.86 + 0.14 * sin(uTime * 1.75);

    // 1. Bright central pinpoint & soft #FFE680 halo core
    float core = exp(-r * 6.8);
    float midGlow = exp(-r * 2.8) * 0.62;

    // 2. Subtle crisp illuminated circular ring at medium radius + gentle pulse ripple
    float ringRadius = 0.56 + 0.015 * sin(uTime * 1.4);
    float mainRing = exp(-pow((r - ringRadius) * 20.0, 2.0)) * 0.95;

    float rippleRadius = fract(uTime * 0.24);
    float rippleRing = exp(-pow((r - rippleRadius) * 14.0, 2.0)) * (1.0 - rippleRadius) * 0.48;

    float outerSoft = smoothstep(1.0, 0.35, r) * 0.24;

    vec3 primaryGold = vec3(1.0, 0.843, 0.0);    // #FFD700
    vec3 warmAmber = vec3(1.0, 0.702, 0.0);      // #FFB300
    vec3 softGlow = vec3(1.0, 0.902, 0.502);     // #FFE680
    vec3 whiteCore = vec3(1.0, 0.99, 0.94);

    vec3 col = mix(warmAmber, primaryGold, clamp(midGlow + mainRing, 0.0, 1.0));
    col = mix(col, softGlow, clamp(mainRing * 0.7 + core * 0.6, 0.0, 1.0));
    col = mix(col, whiteCore, clamp(core * 0.85, 0.0, 1.0));

    float alpha = (core * 0.92 + midGlow + mainRing + rippleRing + outerSoft) * breathe;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.96));
  }
`;

// Curved Golden Antigravity Network Filament Shaders (#FFD700 / #FFC107 / #FFB300 / #FFE680)
const GOLDEN_ARC_VERTEX = /* glsl */ `
  attribute float aProgress;
  attribute float aSeed;
  attribute float aTier;

  varying float vProgress;
  varying float vSeed;
  varying float vTier;
  varying float vDepthFade;

  void main() {
    vProgress = aProgress;
    vSeed = aSeed;
    vTier = aTier;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vDepthFade = smoothstep(11.4, 3.8, -mvPos.z);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const GOLDEN_ARC_FRAGMENT = /* glsl */ `
  uniform float uTime;

  varying float vProgress;
  varying float vSeed;
  varying float vTier;
  varying float vDepthFade;

  void main() {
    float archMask = sin(vProgress * 3.14159265);
    float wave = pow(0.5 + 0.5 * sin(vProgress * 6.28318 - uTime * (1.2 + vTier * 0.55) + vSeed * 18.0), 6.0);

    vec3 amber = vec3(1.0, 0.702, 0.0);       // #FFB300
    vec3 gold = vec3(1.0, 0.843, 0.0);        // #FFD700
    vec3 softGlow = vec3(1.0, 0.902, 0.502);  // #FFE680

    vec3 baseCol = mix(amber, gold, vTier);
    vec3 col = mix(baseCol, softGlow, wave * 0.85);

    // Tier controls distinct levels of line brightness & transparency
    float baseAlpha = vTier > 0.5 ? 0.38 : 0.17;
    float pulseBoost = vTier > 0.5 ? 0.44 : 0.24;
    float alpha = (baseAlpha + wave * pulseBoost) * (0.42 + 0.58 * archMask) * vDepthFade;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.92));
  }
`;

const GOLDEN_NODE_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;

  attribute float aPhase;
  attribute float aSize;
  attribute float aHero;

  varying float vPulse;
  varying float vHero;
  varying float vDepthFade;

  void main() {
    vPulse = clamp(0.62 + 0.38 * sin(uTime * 1.9 + aPhase), 0.32, 1.0);
    vHero = aHero;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vDepthFade = smoothstep(11.2, 3.8, -mvPos.z);

    gl_PointSize = aSize * uPixelRatio * (0.88 + vPulse * 0.32) * (16.0 / max(-mvPos.z, 1.0));
    gl_Position = projectionMatrix * mvPos;
  }
`;

const GOLDEN_NODE_FRAGMENT = /* glsl */ `
  varying float vPulse;
  varying float vHero;
  varying float vDepthFade;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    float core = smoothstep(0.16, 0.0, dist);
    float halo = exp(-dist * 7.2) * (1.0 - smoothstep(0.32, 0.5, dist));
    float flareH = exp(-abs(uv.y) * 24.0) * exp(-abs(uv.x) * 4.5);
    float flareV = exp(-abs(uv.x) * 24.0) * exp(-abs(uv.y) * 4.5);
    float spikes = (flareH + flareV) * smoothstep(0.5, 0.06, dist) * vHero;

    vec3 gold = vec3(1.0, 0.843, 0.0);        // #FFD700
    vec3 softGlow = vec3(1.0, 0.902, 0.502);  // #FFE680
    vec3 col = mix(gold, vec3(1.0, 0.99, 0.92), clamp(core + spikes * 0.72, 0.0, 1.0));
    col = mix(col, softGlow, 0.25);

    float alpha = (core * 0.95 + halo * (0.44 + 0.45 * vHero) + spikes * 0.75) * vPulse * (0.24 + 0.76 * vDepthFade);
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
  }
`;

const SHOOTING_STAR_VERTEX = /* glsl */ `
  attribute float aTrail;
  attribute float aAlpha;
  attribute vec3 aHeadColor;
  varying float vTrail;
  varying float vAlpha;
  varying vec3 vHeadColor;

  void main() {
    vTrail = aTrail;
    vAlpha = aAlpha;
    vHeadColor = aHeadColor;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SHOOTING_STAR_FRAGMENT = /* glsl */ `
  varying float vTrail;
  varying float vAlpha;
  varying vec3 vHeadColor;

  void main() {
    float tailAlpha = pow(vTrail, 2.2);
    vec3 col = mix(vec3(0.75, 0.62, 0.28), vHeadColor, pow(vTrail, 1.4));
    gl_FragColor = vec4(col, tailAlpha * vAlpha * 0.88);
  }
`;

function hash01(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function latLonToVec3(latDeg: number, lonDeg: number, radius: number): THREE.Vector3 {
  const phi = (90 - latDeg) * (Math.PI / 180);
  const theta = (lonDeg + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

interface ArcSplineRecord {
  points: THREE.Vector3[];
  progress: number;
  speed: number;
}

function buildCurvedGoldenNetwork(
  anchors: THREE.Vector3[],
  edgePairs: Array<[number, number]>,
  segmentsPerArc: number,
  arcLift: number,
  tierBias: number,
  pixelRatio: number,
  nodeBaseSize: number,
  heroChance: number
) {
  const totalSegs = edgePairs.length * segmentsPerArc;
  const posArr = new Float32Array(totalSegs * 6);
  const progArr = new Float32Array(totalSegs * 2);
  const seedArr = new Float32Array(totalSegs * 2);
  const tierArr = new Float32Array(totalSegs * 2);
  const splines: ArcSplineRecord[] = [];

  let ptr = 0;
  for (let e = 0; e < edgePairs.length; e++) {
    const [aIdx, bIdx] = edgePairs[e];
    const pA = anchors[aIdx];
    const pB = anchors[bIdx];
    const rA = pA.length();
    const rB = pB.length();
    const chord = pA.distanceTo(pB);
    const peakR = Math.max(rA, rB) * (1.0 + Math.min(arcLift, chord * 0.018));
    const seed = hash01(e * 13.7 + aIdx * 3.1 + bIdx * 5.7);
    const tier = seed > tierBias ? 1.0 : 0.0;

    const curvePts: THREE.Vector3[] = [pA.clone()];
    for (let s = 1; s <= segmentsPerArc; s++) {
      const t = s / segmentsPerArc;
      const arch = Math.sin(t * Math.PI);
      const r = rA * (1 - t) + rB * t + (peakR - Math.max(rA, rB)) * arch;
      const cur = new THREE.Vector3().lerpVectors(pA, pB, t).normalize().multiplyScalar(r);
      const prev = curvePts[curvePts.length - 1];
      curvePts.push(cur);

      posArr[ptr * 3] = prev.x;
      posArr[ptr * 3 + 1] = prev.y;
      posArr[ptr * 3 + 2] = prev.z;
      progArr[ptr] = (s - 1) / segmentsPerArc;
      seedArr[ptr] = seed;
      tierArr[ptr] = tier;
      ptr++;

      posArr[ptr * 3] = cur.x;
      posArr[ptr * 3 + 1] = cur.y;
      posArr[ptr * 3 + 2] = cur.z;
      progArr[ptr] = t;
      seedArr[ptr] = seed;
      tierArr[ptr] = tier;
      ptr++;
    }

    if (e % 2 === 0 || tier > 0.5) {
      splines.push({
        points: curvePts,
        progress: (e * 0.19) % 1,
        speed: 0.15 + (e % 4) * 0.045,
      });
    }
  }

  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
  lineGeo.setAttribute('aProgress', new THREE.BufferAttribute(progArr, 1));
  lineGeo.setAttribute('aSeed', new THREE.BufferAttribute(seedArr, 1));
  lineGeo.setAttribute('aTier', new THREE.BufferAttribute(tierArr, 1));

  const lineMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: GOLDEN_ARC_VERTEX,
    fragmentShader: GOLDEN_ARC_FRAGMENT,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const lines = new THREE.LineSegments(lineGeo, lineMat);

  const nPos = new Float32Array(anchors.length * 3);
  const nPhase = new Float32Array(anchors.length);
  const nSize = new Float32Array(anchors.length);
  const nHero = new Float32Array(anchors.length);

  for (let i = 0; i < anchors.length; i++) {
    const p = anchors[i];
    const h = hash01(i * 19.3 + nodeBaseSize);
    const isHero = h > 1 - heroChance ? 1.0 : 0.0;
    nPos[i * 3] = p.x;
    nPos[i * 3 + 1] = p.y;
    nPos[i * 3 + 2] = p.z;
    nPhase[i] = h * 18.0 + i * 0.45;
    nHero[i] = isHero;
    nSize[i] = isHero > 0.5 ? nodeBaseSize * 2.2 + hash01(i + 3.1) * 2.2 : nodeBaseSize + hash01(i + 1.4);
  }

  const nodeGeo = new THREE.BufferGeometry();
  nodeGeo.setAttribute('position', new THREE.BufferAttribute(nPos, 3));
  nodeGeo.setAttribute('aPhase', new THREE.BufferAttribute(nPhase, 1));
  nodeGeo.setAttribute('aSize', new THREE.BufferAttribute(nSize, 1));
  nodeGeo.setAttribute('aHero', new THREE.BufferAttribute(nHero, 1));

  const nodeMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
    },
    vertexShader: GOLDEN_NODE_VERTEX,
    fragmentShader: GOLDEN_NODE_FRAGMENT,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const nodes = new THREE.Points(nodeGeo, nodeMat);

  return { lines, lineGeo, lineMat, nodes, nodeGeo, nodeMat, splines };
}

const GLOBAL_HUB_COORDS: Array<[number, number]> = [
  [40.71, -74.01], [37.77, -122.42], [41.88, -87.63], [29.76, -95.36], [43.65, -79.38],
  [49.28, -123.12], [19.43, -99.13], [-23.55, -46.63], [-34.60, -58.38], [4.71, -74.07],
  [51.51, -0.13], [48.86, 2.35], [52.52, 13.40], [52.37, 4.90], [47.37, 8.54],
  [40.42, -3.70], [41.90, 12.49], [59.33, 18.07], [55.76, 37.62], [41.01, 28.98],
  [30.04, 31.24], [25.20, 55.27], [31.52, 74.35], [24.86, 67.01], [28.61, 77.21],
  [19.08, 72.88], [1.35, 103.82], [22.32, 114.17], [31.23, 121.47], [35.69, 139.69],
  [37.57, 126.98], [-33.87, 151.21], [-26.20, 28.04], [6.52, 3.38],
];

function createFallbackTexture(): THREE.DataTexture {
  const data = new Uint8Array([8, 20, 46, 255]);
  const tex = new THREE.DataTexture(data, 1, 1, THREE.RGBAFormat);
  tex.needsUpdate = true;
  return tex;
}

export function EarthNetworkWebGLBackground({
  className = '',
  interactive = true,
  frameRef,
  focusCenter = false,
}: EarthNetworkWebGLBackgroundProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const focusCenterRef = useRef(focusCenter);
  focusCenterRef.current = focusCenter;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const handleContextLost = (event: Event) => {
      event.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;
    let isMobile = width < 768;
    const initialDpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.75);

    renderer.setPixelRatio(initialDpr);
    renderer.setSize(width, height, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 120);
    camera.position.set(0, 0, 7.8);

    const globeGroup = new THREE.Group();
    const spinPivot = new THREE.Group();
    globeGroup.rotation.z = -0.08;
    globeGroup.rotation.x = 0.28;
    spinPivot.rotation.y = 4.68;
    globeGroup.add(spinPivot);
    scene.add(globeGroup);

    const fallbackTex = createFallbackTexture();
    const loader = new THREE.TextureLoader();
    const maxAnisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
    const loadedTextures: THREE.Texture[] = [];

    const loadTex = (
      url: string,
      colorSpace: THREE.ColorSpace,
      wrapRepeat = false
    ) =>
      new Promise<THREE.Texture>((resolve, reject) => {
        loader.load(
          url,
          (tex) => {
            tex.colorSpace = colorSpace;
            tex.minFilter = THREE.LinearMipmapLinearFilter;
            tex.magFilter = THREE.LinearFilter;
            tex.generateMipmaps = true;
            tex.anisotropy = maxAnisotropy;
            if (wrapRepeat) {
              tex.wrapS = THREE.RepeatWrapping;
              tex.wrapT = THREE.ClampToEdgeWrapping;
            }
            loadedTextures.push(tex);
            resolve(tex);
          },
          undefined,
          reject
        );
      });

    // 1. Custom Non-NASA 3D Technological Earth Sphere
    const earthRadius = 2.74;
    const earthGeo = new THREE.SphereGeometry(earthRadius, 68, 68);
    const earthMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uTexMix: { value: 0 },
        uDayTex: { value: fallbackTex },
        uMaskTex: { value: fallbackTex },
        uLightsTex: { value: fallbackTex },
        uCloudTex: { value: fallbackTex },
      },
      vertexShader: EARTH_VERTEX_SHADER,
      fragmentShader: EARTH_FRAGMENT_SHADER,
    });
    spinPivot.add(new THREE.Mesh(earthGeo, earthMat));

    let disposed = false;
    let texReadyAt = 0;

    Promise.all([
      loadTex('/images/earth/earth-day.webp', THREE.SRGBColorSpace, true),
      loadTex('/images/earth/earth-mask.webp', THREE.NoColorSpace, true),
      loadTex('/images/earth/earth-lights.webp', THREE.NoColorSpace, true),
      loadTex('/images/earth/earth-clouds.webp', THREE.NoColorSpace, true),
    ])
      .then(([dayTex, maskTex, lightsTex, cloudTex]) => {
        if (disposed) return;
        earthMat.uniforms.uDayTex.value = dayTex;
        earthMat.uniforms.uMaskTex.value = maskTex;
        earthMat.uniforms.uLightsTex.value = lightsTex;
        earthMat.uniforms.uCloudTex.value = cloudTex;
        texReadyAt = performance.now();
      })
      .catch(() => {
        // Fallback deep-space globe stays cleanly rendered
      });

    // 2. Natural Blue Outer Atmospheric Corona
    const atmoGeo = new THREE.SphereGeometry(earthRadius * 1.092, 56, 56);
    const atmoMat = new THREE.ShaderMaterial({
      vertexShader: ATMOSPHERE_VERTEX_SHADER,
      fragmentShader: ATMOSPHERE_FRAGMENT_SHADER,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    });
    globeGroup.add(new THREE.Mesh(atmoGeo, atmoMat));

    // 3. Medium-Sized Glowing Golden Circular Network Hub Integrated INSIDE the Earth
    const innerHubGroup = new THREE.Group();
    innerHubGroup.position.set(0.06, -0.02, earthRadius * 0.42);
    globeGroup.add(innerHubGroup);

    const innerHubGeo = new THREE.PlaneGeometry(1.42, 1.42);
    const innerHubMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: INNER_HUB_VERTEX_SHADER,
      fragmentShader: INNER_HUB_FRAGMENT_SHADER,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: false,
    });
    const innerHubMesh = new THREE.Mesh(innerHubGeo, innerHubMat);
    innerHubMesh.renderOrder = 3;
    innerHubGroup.add(innerHubMesh);

    const hubOrbitCount = 26;
    const hubOrbitPos = new Float32Array(hubOrbitCount * 3);
    const hubOrbitPhase = new Float32Array(hubOrbitCount);
    const hubOrbitSize = new Float32Array(hubOrbitCount);
    const hubOrbitHero = new Float32Array(hubOrbitCount);
    const hubOrbitBase = Array.from({ length: hubOrbitCount }, (_, i) => ({
      radius: 0.24 + hash01(i * 5.7) * 0.42,
      angle: (i / hubOrbitCount) * Math.PI * 2 + hash01(i * 2.1),
      speed: (i % 2 === 0 ? 1 : -1) * (0.22 + hash01(i * 8.3) * 0.28),
    }));
    for (let i = 0; i < hubOrbitCount; i++) {
      hubOrbitPhase[i] = i * 0.7;
      hubOrbitSize[i] = 2.1 + (i % 3) * 0.75;
      hubOrbitHero[i] = i % 7 === 0 ? 1.0 : 0.0;
    }
    const hubOrbitGeo = new THREE.BufferGeometry();
    hubOrbitGeo.setAttribute('position', new THREE.BufferAttribute(hubOrbitPos, 3));
    hubOrbitGeo.setAttribute('aPhase', new THREE.BufferAttribute(hubOrbitPhase, 1));
    hubOrbitGeo.setAttribute('aSize', new THREE.BufferAttribute(hubOrbitSize, 1));
    hubOrbitGeo.setAttribute('aHero', new THREE.BufferAttribute(hubOrbitHero, 1));

    const hubOrbitMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: initialDpr },
      },
      vertexShader: GOLDEN_NODE_VERTEX,
      fragmentShader: GOLDEN_NODE_FRAGMENT,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: false,
    });
    const hubOrbitPoints = new THREE.Points(hubOrbitGeo, hubOrbitMat);
    hubOrbitPoints.renderOrder = 4;
    innerHubGroup.add(hubOrbitPoints);

    // 4. Curved Golden Antigravity Network: Surface Arcs Wrapping Globe
    const surfaceAnchors = GLOBAL_HUB_COORDS.map(([lat, lon]) =>
      latLonToVec3(lat, lon, earthRadius * 1.012)
    );
    const surfaceEdgeSet = new Set<string>();
    const surfacePairs: Array<[number, number]> = [];
    for (let i = 0; i < surfaceAnchors.length; i++) {
      const nearest: Array<{ j: number; d: number }> = [];
      for (let j = 0; j < surfaceAnchors.length; j++) {
        if (i === j) continue;
        const d = surfaceAnchors[i].distanceTo(surfaceAnchors[j]);
        if (d < earthRadius * 1.15) nearest.push({ j, d });
      }
      nearest.sort((a, b) => a.d - b.d);
      for (let k = 0; k < Math.min(3, nearest.length); k++) {
        const lo = Math.min(i, nearest[k].j);
        const hi = Math.max(i, nearest[k].j);
        const key = `${lo}_${hi}`;
        if (!surfaceEdgeSet.has(key)) {
          surfaceEdgeSet.add(key);
          surfacePairs.push([lo, hi]);
        }
      }
    }

    const surfaceGoldenNet = buildCurvedGoldenNetwork(
      surfaceAnchors,
      surfacePairs,
      16,
      0.036,
      0.38,
      initialDpr,
      3.2,
      0.36
    );
    spinPivot.add(surfaceGoldenNet.lines);
    spinPivot.add(surfaceGoldenNet.nodes);

    // 5. Outer Curved Golden Antigravity Constellation Shell Wrapping Earth Horizon
    const outerShellPivot = new THREE.Group();
    globeGroup.add(outerShellPivot);

    const orbCount = 82;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const orbPoints: THREE.Vector3[] = [];
    for (let i = 0; i < orbCount; i++) {
      const y = 1 - (i / (orbCount - 1)) * 2;
      const slice = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const rShell = earthRadius * (1.064 + hash01(i * 6.9) * 0.028);
      orbPoints.push(
        new THREE.Vector3(Math.cos(theta) * slice * rShell, y * rShell, Math.sin(theta) * slice * rShell)
      );
    }

    const orbEdgeSet = new Set<string>();
    const orbPairs: Array<[number, number]> = [];
    for (let i = 0; i < orbPoints.length; i++) {
      const neighbors: Array<{ j: number; d: number }> = [];
      for (let j = 0; j < orbPoints.length; j++) {
        if (i === j) continue;
        neighbors.push({ j, d: orbPoints[i].distanceTo(orbPoints[j]) });
      }
      neighbors.sort((a, b) => a.d - b.d);
      for (let k = 0; k < 3; k++) {
        const lo = Math.min(i, neighbors[k].j);
        const hi = Math.max(i, neighbors[k].j);
        const key = `${lo}_${hi}`;
        if (!orbEdgeSet.has(key)) {
          orbEdgeSet.add(key);
          orbPairs.push([lo, hi]);
        }
      }
    }

    const outerGoldenNet = buildCurvedGoldenNetwork(
      orbPoints,
      orbPairs,
      10,
      0.012,
      0.48,
      initialDpr,
      2.6,
      0.24
    );
    outerShellPivot.add(outerGoldenNet.lines);
    outerShellPivot.add(outerGoldenNet.nodes);

    // 6. Animated Golden Travelling Particles Along Globe Curvature
    const packetCount = surfaceGoldenNet.splines.length;
    const packetPos = new Float32Array(packetCount * 3);
    const packetPhase = new Float32Array(packetCount);
    const packetSize = new Float32Array(packetCount);
    const packetHero = new Float32Array(packetCount);
    for (let i = 0; i < packetCount; i++) {
      packetPhase[i] = i * 1.1;
      packetSize[i] = 3.2;
      packetHero[i] = i % 5 === 0 ? 1.0 : 0.0;
    }
    const packetGeo = new THREE.BufferGeometry();
    packetGeo.setAttribute('position', new THREE.BufferAttribute(packetPos, 3));
    packetGeo.setAttribute('aPhase', new THREE.BufferAttribute(packetPhase, 1));
    packetGeo.setAttribute('aSize', new THREE.BufferAttribute(packetSize, 1));
    packetGeo.setAttribute('aHero', new THREE.BufferAttribute(packetHero, 1));
    spinPivot.add(new THREE.Points(packetGeo, surfaceGoldenNet.nodeMat));

    // 7. Normal-Speed Golden & Starlight Shooting Stars Around Space
    const meteorCount = 3;
    const starTrailPositions = new Float32Array(meteorCount * 6);
    const starTrailEnds = new Float32Array(meteorCount * 2);
    const starTrailAlphas = new Float32Array(meteorCount * 2);
    const starTrailColors = new Float32Array(meteorCount * 6);

    const shootingStars = Array.from({ length: meteorCount }, (_, idx) => {
      const col = idx % 2 === 0 ? new THREE.Color('#FFE680') : new THREE.Color('#FFD700');
      starTrailEnds[idx * 2] = 0.0;
      starTrailEnds[idx * 2 + 1] = 1.0;
      for (let v = 0; v < 2; v++) {
        starTrailColors[(idx * 2 + v) * 3] = col.r;
        starTrailColors[(idx * 2 + v) * 3 + 1] = col.g;
        starTrailColors[(idx * 2 + v) * 3 + 2] = col.b;
      }
      const isLower = idx % 2 === 1;
      return {
        start: new THREE.Vector3(
          -5.5 + idx * 2.2,
          isLower ? -1.8 - idx * 0.3 : 1.9 + idx * 0.3,
          -2.4 - idx * 0.9
        ),
        dir: new THREE.Vector3(1.0, isLower ? -0.22 : -0.28, 0.1).normalize(),
        length: 1.35 + idx * 0.35,
        speed: 2.85 + idx * 0.45,
        life: 0,
        delay: 1.0 + idx * 1.9,
      };
    });

    const meteorsGeo = new THREE.BufferGeometry();
    meteorsGeo.setAttribute('position', new THREE.BufferAttribute(starTrailPositions, 3));
    meteorsGeo.setAttribute('aTrail', new THREE.BufferAttribute(starTrailEnds, 1));
    meteorsGeo.setAttribute('aAlpha', new THREE.BufferAttribute(starTrailAlphas, 1));
    meteorsGeo.setAttribute('aHeadColor', new THREE.BufferAttribute(starTrailColors, 3));
    const meteorsMat = new THREE.ShaderMaterial({
      vertexShader: SHOOTING_STAR_VERTEX,
      fragmentShader: SHOOTING_STAR_FRAGMENT,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    scene.add(new THREE.LineSegments(meteorsGeo, meteorsMat));

    // Preserve large responsive Earth scale cleanly inside Secure Box (#hero-earth-frame)
    const targetPos = new THREE.Vector3(1.4, 0, 0);
    let targetScale = 0.92;
    let lastFocusMode = focusCenterRef.current;
    let focusTransitionFrames = 0;

    const computeResponsiveLayout = () => {
      const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
      const visH = 2 * camera.position.z * tanHalfFov;
      const visW = visH * (width / Math.max(height, 1));

      if (focusCenterRef.current) {
        targetPos.set(0, 0, 0);
        const minSide = Math.min(width, height);
        const targetRadPx = minSide * (isMobile ? 0.41 : 0.445);
        targetScale = Math.min(
          Math.max(((targetRadPx / Math.max(height, 1)) * visH) / earthRadius, 0.24),
          1.26
        );
        return;
      }

      const frameEl = frameRef?.current;
      if (frameEl && width > 0 && height > 0) {
        const contRect = container.getBoundingClientRect();
        const frameRect = frameEl.getBoundingClientRect();
        if (frameRect.width > 40 && frameRect.height > 40 && contRect.width > 40 && contRect.height > 40) {
          const cx = frameRect.left - contRect.left + frameRect.width * 0.5;
          const cy = frameRect.top - contRect.top + frameRect.height * 0.5;
          const nx = cx / contRect.width - 0.5;
          const ny = 0.5 - cy / contRect.height;

          const worldX = nx * visW;
          const worldY = ny * visH;
          const minDim = Math.min(frameRect.width, frameRect.height);
          const fitRatio = width < 768 ? 0.405 : width < 1024 ? 0.43 : 0.465;
          const worldRad = ((minDim * fitRatio) / contRect.height) * visH;
          targetPos.set(worldX, worldY, 0);
          targetScale = Math.min(Math.max(worldRad / earthRadius, 0.22), 1.26);
          return;
        }
      }

      if (width < 768) {
        targetPos.set(0, -0.78, 0);
        targetScale = 0.39;
      } else if (width < 1024) {
        targetPos.set(0, -0.58, 0);
        targetScale = 0.52;
      } else {
        targetPos.set(1.42, -0.02, 0.1);
        targetScale = 0.94;
      }
    };

    const syncCanvasAndLayout = () => {
      if (!container) return;
      const nextW = container.clientWidth || window.innerWidth;
      const nextH = container.clientHeight || window.innerHeight;
      if (nextW !== width || nextH !== height) {
        width = nextW;
        height = nextH;
        isMobile = width < 768;
        const nextDpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.75);
        camera.aspect = width / Math.max(height, 1);
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(nextDpr);
        renderer.setSize(width, height, false);
        surfaceGoldenNet.nodeMat.uniforms.uPixelRatio.value = nextDpr;
        outerGoldenNet.nodeMat.uniforms.uPixelRatio.value = nextDpr;
        hubOrbitMat.uniforms.uPixelRatio.value = nextDpr;
      }

      if (focusCenterRef.current !== lastFocusMode) {
        lastFocusMode = focusCenterRef.current;
        focusTransitionFrames = 18;
      }

      computeResponsiveLayout();
    };

    computeResponsiveLayout();
    globeGroup.position.copy(targetPos);
    globeGroup.scale.setScalar(targetScale);

    let pointerX = 0;
    let pointerY = 0;
    let isHeroVisible = true;
    let isTabVisible = !document.hidden;

    const handlePointerMove = (e: PointerEvent) => {
      if (!interactive || !isHeroVisible) return;
      pointerX = (e.clientX / width - 0.5) * 0.24;
      pointerY = (e.clientY / height - 0.5) * 0.15;
    };

    if (interactive) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
    }

    const handleResize = () => {
      syncCanvasAndLayout();
      if (focusTransitionFrames === 0) {
        globeGroup.position.copy(targetPos);
        globeGroup.scale.setScalar(targetScale);
      }
    };

    const layoutRO = new ResizeObserver(handleResize);
    layoutRO.observe(container);
    if (frameRef?.current) {
      layoutRO.observe(frameRef.current);
    }
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    const clock = new THREE.Clock();
    const tempVec = new THREE.Vector3();
    let prevElapsed = 0;
    let lastDrawTime = 0;

    const animate = (now = performance.now()) => {
      rafId = 0;
      if (disposed || !isHeroVisible || !isTabVisible) return;

      if (isMobile && lastDrawTime !== 0 && now - lastDrawTime < 32) {
        rafId = requestAnimationFrame(animate);
        return;
      }
      lastDrawTime = now;

      syncCanvasAndLayout();
      if (focusTransitionFrames > 0) {
        globeGroup.position.lerp(targetPos, 0.34);
        const nextS = globeGroup.scale.x + (targetScale - globeGroup.scale.x) * 0.34;
        globeGroup.scale.setScalar(nextS);
        focusTransitionFrames--;
      } else {
        globeGroup.position.copy(targetPos);
        globeGroup.scale.setScalar(targetScale);
      }

      if (texReadyAt > 0 && earthMat.uniforms.uTexMix.value < 1) {
        earthMat.uniforms.uTexMix.value = Math.min(1, (now - texReadyAt) / 380);
      }

      const elapsed = clock.getElapsedTime();
      const dt = Math.min(elapsed - prevElapsed, 0.05);
      prevElapsed = elapsed;

      earthMat.uniforms.uTime.value = elapsed;
      innerHubMat.uniforms.uTime.value = elapsed;
      hubOrbitMat.uniforms.uTime.value = elapsed;
      surfaceGoldenNet.lineMat.uniforms.uTime.value = elapsed;
      surfaceGoldenNet.nodeMat.uniforms.uTime.value = elapsed;
      outerGoldenNet.lineMat.uniforms.uTime.value = elapsed;
      outerGoldenNet.nodeMat.uniforms.uTime.value = elapsed;

      if (!prefersReducedMotion) {
        spinPivot.rotation.y = 4.68 + elapsed * 0.028;
        outerShellPivot.rotation.y = -elapsed * 0.015;
        outerShellPivot.rotation.z = Math.sin(elapsed * 0.14) * 0.035;

        globeGroup.rotation.y += (pointerX - globeGroup.rotation.y) * 0.035;
        globeGroup.rotation.x += (0.28 - pointerY - globeGroup.rotation.x) * 0.035;

        // Keep inner glowing hub facing the viewer steadily
        innerHubGroup.quaternion.copy(globeGroup.quaternion).invert();

        // Update particles orbiting the medium-sized inner golden hub
        const orbitAttr = hubOrbitGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < hubOrbitCount; i++) {
          const item = hubOrbitBase[i];
          const a = item.angle + elapsed * item.speed;
          orbitAttr.setXYZ(i, Math.cos(a) * item.radius, Math.sin(a) * item.radius, 0.02);
        }
        orbitAttr.needsUpdate = true;

        // Animate golden particles travelling across curved arcs
        const pAttr = packetGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < surfaceGoldenNet.splines.length; i++) {
          const sp = surfaceGoldenNet.splines[i];
          sp.progress += sp.speed * dt;
          if (sp.progress >= 1) sp.progress -= 1;

          const fIdx = sp.progress * (sp.points.length - 1);
          const idx0 = Math.floor(fIdx);
          const idx1 = Math.min(idx0 + 1, sp.points.length - 1);
          tempVec.lerpVectors(sp.points[idx0], sp.points[idx1], fIdx - idx0);
          pAttr.setXYZ(i, tempVec.x, tempVec.y, tempVec.z);
        }
        pAttr.needsUpdate = true;

        // Companion normal-speed shooting stars
        const sPosAttr = meteorsGeo.attributes.position as THREE.BufferAttribute;
        const sAlphaAttr = meteorsGeo.attributes.aAlpha as THREE.BufferAttribute;
        for (let i = 0; i < shootingStars.length; i++) {
          const st = shootingStars[i];
          if (st.delay > 0) {
            st.delay -= dt;
            sAlphaAttr.setX(i * 2, 0);
            sAlphaAttr.setX(i * 2 + 1, 0);
            continue;
          }
          st.life += dt * 0.36;
          if (st.life >= 1) {
            st.life = 0;
            st.delay = 2.6 + Math.random() * 4.2;
            const upper = i % 2 === 0;
            st.start.set(
              -6.5 + Math.random() * 7.5,
              upper ? 1.6 + Math.random() * 1.4 : -1.5 - Math.random() * 1.3,
              -2.2 - Math.random() * 3.0
            );
            st.dir
              .set(0.88 + Math.random() * 0.3, -0.22 - Math.random() * 0.22, 0.12)
              .normalize();
            sAlphaAttr.setX(i * 2, 0);
            sAlphaAttr.setX(i * 2 + 1, 0);
            continue;
          }

          const fade = Math.sin(st.life * Math.PI);
          const travel = st.life * st.speed;
          const headX = st.start.x + st.dir.x * travel;
          const headY = st.start.y + st.dir.y * travel;
          const headZ = st.start.z + st.dir.z * travel;
          sPosAttr.setXYZ(i * 2, headX - st.dir.x * st.length, headY - st.dir.y * st.length, headZ - st.dir.z * st.length);
          sPosAttr.setXYZ(i * 2 + 1, headX, headY, headZ);
          sAlphaAttr.setX(i * 2, fade);
          sAlphaAttr.setX(i * 2 + 1, fade);
        }
        sPosAttr.needsUpdate = true;
        sAlphaAttr.needsUpdate = true;
      }

      renderer.render(scene, camera);

      if (!prefersReducedMotion && isHeroVisible && isTabVisible) {
        rafId = requestAnimationFrame(animate);
      }
    };

    const scheduleAnimate = () => {
      if (prefersReducedMotion || rafId !== 0 || !isHeroVisible || !isTabVisible) return;
      prevElapsed = clock.getElapsedTime();
      rafId = requestAnimationFrame(animate);
    };

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        isHeroVisible = visible;
        if (visible) {
          scheduleAnimate();
        } else if (rafId !== 0) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { rootMargin: '120px 0px', threshold: 0 }
    );
    visibilityObserver.observe(container);

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) {
        scheduleAnimate();
      } else if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    animate();

    return () => {
      disposed = true;
      if (rafId !== 0) cancelAnimationFrame(rafId);
      layoutRO.disconnect();
      visibilityObserver.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('resize', handleResize);
      if (interactive) {
        window.removeEventListener('pointermove', handlePointerMove);
      }
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);

      fallbackTex.dispose();
      loadedTextures.forEach((t) => t.dispose());
      earthGeo.dispose();
      earthMat.dispose();
      atmoGeo.dispose();
      atmoMat.dispose();
      innerHubGeo.dispose();
      innerHubMat.dispose();
      hubOrbitGeo.dispose();
      hubOrbitMat.dispose();
      surfaceGoldenNet.lineGeo.dispose();
      surfaceGoldenNet.lineMat.dispose();
      surfaceGoldenNet.nodeGeo.dispose();
      surfaceGoldenNet.nodeMat.dispose();
      outerGoldenNet.lineGeo.dispose();
      outerGoldenNet.lineMat.dispose();
      outerGoldenNet.nodeGeo.dispose();
      outerGoldenNet.nodeMat.dispose();
      packetGeo.dispose();
      meteorsGeo.dispose();
      meteorsMat.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [interactive, frameRef]);

  return (
    <div
      ref={containerRef}
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    />
  );
}

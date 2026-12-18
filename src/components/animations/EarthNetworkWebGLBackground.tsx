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
 * Futuristic High-Tech Digital Earth Shader:
 * - Obsidian-sapphire ocean core & carbon-graphite continents with razor-sharp
 *   laser-etched glowing cyan coastlines (`coastRim`), spherical coordinate gridlines,
 *   hex-matrix continental texture, sweeping orbital telemetry radar band, and
 *   vibrant golden-amber + cyan smart-city network hubs.
 */
const EARTH_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uTexMix;
  uniform sampler2D uMaskTex;
  uniform sampler2D uLightsTex;

  varying vec3 vNormalWorld;
  varying vec3 vPositionObj;
  varying vec3 vViewDir;
  varying vec2 vUv;

  void main() {
    vec3 nWorld = normalize(vNormalWorld);
    vec3 vDir = normalize(vViewDir);
    vec3 pObj = normalize(vPositionObj);

    // Upper-horizon directional key light for crisp holographic dimensionality
    vec3 sunDir = normalize(vec3(-0.14, 0.84, -0.52));

    vec3 maskTex = texture2D(uMaskTex, vUv).rgb;
    float cityLights = texture2D(uLightsTex, vUv).r;

    float oceanMask = smoothstep(0.35, 0.85, maskTex.r);
    float landMask = 1.0 - oceanMask;

    // Sharp continental shoreline contours etched in electric cyan & subtle amber
    float coastRim = smoothstep(0.14, 0.48, maskTex.r) * (1.0 - smoothstep(0.48, 0.88, maskTex.r));

    // Relief slope normals for sculpted futuristic terrain edges
    float dHdu = (maskTex.g - 0.5) * 2.1 * landMask;
    float dHdv = (maskTex.b - 0.5) * 2.1 * landMask;
    vec3 upRef = abs(nWorld.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
    vec3 tangent = normalize(cross(upRef, nWorld));
    vec3 bitangent = normalize(cross(nWorld, tangent));
    vec3 bumpedNormal = normalize(nWorld - tangent * dHdu - bitangent * dHdv);

    float ndotl = dot(nWorld, sunDir);
    float ndotlBump = max(dot(bumpedNormal, sunDir), 0.0);
    float upperKey = smoothstep(-0.38, 0.52, ndotl);

    // Holographic spherical graticule lines + dot-matrix continental mesh
    float lon = atan(pObj.z, pObj.x);
    float lat = asin(clamp(pObj.y, -1.0, 1.0));
    float gridLon = pow(abs(sin(lon * 12.0)), 68.0);
    float gridLat = pow(abs(sin(lat * 12.0)), 68.0);
    float coordGrid = max(gridLon, gridLat);
    float matrixDots = smoothstep(0.76, 0.97, sin(lon * 78.0) * cos(lat * 78.0)) * landMask;

    // Subtle traveling holographic telemetry scan wave sweeping from pole to pole
    float scanWave = exp(-pow(sin(lat * 0.5 - uTime * 0.38), 2.0) * 58.0);

    // Deep futuristic ocean & obsidian land base (clean tech contrast, zero photo blur)
    vec3 deepTechOcean = mix(vec3(0.008, 0.022, 0.062), vec3(0.025, 0.11, 0.25), upperKey * 0.85);
    deepTechOcean += vec3(0.14, 0.58, 0.92) * coordGrid * (0.11 + 0.18 * upperKey);

    float terrainRidge = smoothstep(0.08, 0.42, abs(maskTex.g - 0.5) + abs(maskTex.b - 0.5)) * landMask;
    vec3 deepTechLand = mix(vec3(0.016, 0.032, 0.068), vec3(0.055, 0.145, 0.265), upperKey * 0.82);
    deepTechLand += vec3(0.12, 0.52, 0.84) * terrainRidge * (0.28 + 0.65 * pow(ndotlBump, 0.9));
    deepTechLand += vec3(0.16, 0.68, 0.95) * matrixDots * (0.16 + 0.22 * upperKey);
    deepTechLand += vec3(0.24, 0.78, 1.0) * coordGrid * 0.09;

    vec3 fallbackTech = mix(vec3(0.016, 0.032, 0.072), vec3(0.012, 0.045, 0.11), oceanMask);
    vec3 surface = mix(fallbackTech, mix(deepTechLand, deepTechOcean, oceanMask), uTexMix);

    // Laser-etched glowing continental coastlines & active latitude telemetry scan band
    surface += vec3(0.22, 0.82, 1.0) * coastRim * (0.58 + 0.45 * upperKey) * uTexMix;
    surface += mix(vec3(0.22, 0.82, 1.0), vec3(0.98, 0.82, 0.24), coastRim * 0.65) * scanWave * (0.16 + 0.22 * landMask);

    // Crisp rim reflections along smooth sphere curvature
    vec3 halfVec = normalize(sunDir + vDir);
    float spec = pow(max(dot(nWorld, halfVec), 0.0), 48.0);
    surface += vec3(0.45, 0.86, 1.0) * spec * oceanMask * 0.42;

    // Luminous Smart-City Telemetry Nodes (Amber-Gold core + Cyan tech halo accents)
    float cityGlow = pow(cityLights, 0.86) * landMask * uTexMix;
    float pulse = 0.90 + 0.10 * sin(uTime * 1.7 + pObj.x * 28.0 + pObj.z * 22.0);
    vec3 goldNode = vec3(1.0, 0.72, 0.20);
    vec3 hotCore = vec3(1.0, 0.96, 0.76);
    vec3 cyberCol = mix(goldNode, hotCore, smoothstep(0.28, 0.84, cityLights));
    surface += cyberCol * cityGlow * pulse * 2.05;

    // High-Tech Dual-Tone Holographic Fresnel Edge Glow (Cyan core + subtle solar amber rim highlight)
    float ndotv = clamp(dot(nWorld, vDir), 0.0, 1.0);
    float fresnel = pow(1.0 - ndotv, 2.8);
    float razorRim = pow(1.0 - ndotv, 6.2);
    float topWeight = smoothstep(-0.48, 0.76, nWorld.y) * smoothstep(-0.52, 0.48, ndotl);

    vec3 techCyan = vec3(0.22, 0.76, 1.0);
    vec3 techIce = vec3(0.74, 0.95, 1.0);
    vec3 techAmber = vec3(0.99, 0.82, 0.28);
    vec3 rimCol = mix(techCyan, techIce, smoothstep(0.25, 0.8, fresnel));
    rimCol = mix(rimCol, techAmber, clamp(nWorld.x * 0.45 + 0.2, 0.0, 0.26) * fresnel);

    surface += rimCol * (fresnel * 0.72 + razorRim * 0.95) * (0.22 + 0.86 * topWeight);

    gl_FragColor = vec4(surface, 1.0);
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
    vec3 sunDir = normalize(vec3(-0.14, 0.84, -0.52));

    float ndotv = dot(nWorld, vDir);
    float corona = pow(clamp(0.64 - ndotv, 0.0, 1.0), 4.0);
    float topArc = smoothstep(-0.42, 0.74, nWorld.y) * smoothstep(-0.58, 0.50, dot(nWorld, sunDir));

    vec3 outerBlue = vec3(0.14, 0.62, 1.0);
    vec3 brightCyan = vec3(0.66, 0.93, 1.0);
    vec3 col = mix(outerBlue, brightCyan, clamp(corona * 1.35, 0.0, 1.0));

    float alpha = corona * (0.14 + 0.84 * topArc);
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.82));
  }
`;

const FILAMENT_VERTEX_SHADER = /* glsl */ `
  attribute float aProgress;
  attribute float aSeed;

  varying float vProgress;
  varying float vSeed;
  varying float vDepthFade;
  varying float vLimbBoost;

  void main() {
    vProgress = aProgress;
    vSeed = aSeed;

    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vec3 rotNorm = normalize(mat3(modelMatrix) * normalize(position));
    vec3 viewDir = normalize(cameraPosition - worldPos.xyz);

    vec4 mvPos = viewMatrix * worldPos;
    vDepthFade = smoothstep(11.4, 3.6, -mvPos.z);
    vLimbBoost = 0.42 + 0.58 * pow(clamp(1.0 - abs(dot(rotNorm, viewDir)), 0.0, 1.0), 0.7);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const FILAMENT_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uBaseOpacity;

  varying float vProgress;
  varying float vSeed;
  varying float vDepthFade;
  varying float vLimbBoost;

  void main() {
    float archFade = sin(vProgress * 3.14159265);
    float pulse = pow(0.5 + 0.5 * sin(vProgress * 6.28318 - uTime * 1.85 + vSeed * 20.0), 7.0);
    vec3 electricCyan = vec3(0.28, 0.82, 1.0);
    vec3 warmGold = vec3(0.99, 0.84, 0.28);
    vec3 col = mix(electricCyan, mix(vec3(0.94, 0.99, 1.0), warmGold, step(0.72, vSeed)), pulse * 0.78);

    float alpha = (uBaseOpacity * (0.46 + 0.54 * vLimbBoost) + pulse * 0.44) * (0.45 + 0.55 * archFade) * vDepthFade;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.94));
  }
`;

const TELEMETRY_RING_VERTEX = /* glsl */ `
  attribute float aAngle;
  varying float vAngle;
  varying float vDepthFade;

  void main() {
    vAngle = aAngle;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vDepthFade = smoothstep(11.2, 3.8, -mvPos.z);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const TELEMETRY_RING_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uPhase;
  uniform vec3 uColor;

  varying float vAngle;
  varying float vDepthFade;

  void main() {
    float dash = smoothstep(0.12, 0.45, fract(vAngle * 7.63943 - uTime * 0.25 + uPhase));
    float sweep = pow(0.5 + 0.5 * sin(vAngle * 2.0 - uTime * 1.2 + uPhase), 5.0);
    float alpha = (0.14 + sweep * 0.34) * (0.35 + 0.65 * dash) * vDepthFade;
    vec3 col = mix(uColor, vec3(1.0, 0.98, 0.92), sweep * 0.65);
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.88));
  }
`;

const BEACON_NODE_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;

  attribute float aPhase;
  attribute float aSize;
  attribute float aHero;

  varying float vPulse;
  varying float vHero;
  varying float vDepthFade;

  void main() {
    vPulse = clamp(0.62 + 0.38 * sin(uTime * 1.85 + aPhase), 0.32, 1.0);
    vHero = aHero;

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vDepthFade = smoothstep(11.2, 3.8, -mvPosition.z);

    gl_PointSize = aSize * uPixelRatio * (0.9 + vPulse * 0.32) * (16.5 / max(-mvPosition.z, 1.0));
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const BEACON_NODE_FRAGMENT = /* glsl */ `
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

    vec3 electricCyan = vec3(0.32, 0.86, 1.0);
    vec3 pureCore = vec3(0.97, 0.99, 1.0);
    vec3 col = mix(electricCyan, pureCore, clamp(core + spikes * 0.72, 0.0, 1.0));

    float strength = core * 0.96 + halo * (0.42 + 0.55 * vHero) + spikes * 0.78;
    float alpha = strength * vPulse * (0.24 + 0.76 * vDepthFade);
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
  }
`;

// Tapered 3D Plasma Plume Shader for Signature BIG Near-Earth Shooting Star
const BOLIDE_RIBBON_VERTEX = /* glsl */ `
  attribute float aAlong;
  attribute float aAcross;

  varying float vAlong;
  varying float vAcross;

  void main() {
    vAlong = aAlong;
    vAcross = aAcross;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const BOLIDE_RIBBON_FRAGMENT = /* glsl */ `
  uniform float uFade;
  varying float vAlong;
  varying float vAcross;

  void main() {
    float crossProfile = exp(-pow(abs(vAcross) * 2.2, 2.0));
    float lengthFade = pow(vAlong, 1.85);
    float hotSpine = exp(-pow(abs(vAcross) * 5.2, 2.0)) * pow(vAlong, 2.4);

    vec3 outerPlume = vec3(0.36, 0.84, 1.0);
    vec3 amberAblation = vec3(0.99, 0.82, 0.34);
    vec3 tailCol = mix(outerPlume, amberAblation, smoothstep(0.35, 0.88, vAlong) * 0.45);
    vec3 col = mix(tailCol, vec3(1.0, 0.99, 0.96), hotSpine);

    float alpha = (crossProfile * lengthFade * 0.78 + hotSpine * 0.92) * uFade;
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
    vec3 col = mix(vec3(0.42, 0.62, 0.82), vHeadColor, pow(vTrail, 1.4));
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

function createTelemetryRing(
  radius: number,
  tiltX: number,
  tiltZ: number,
  color: THREE.Color,
  phaseOffset: number
) {
  const segments = 180;
  const positions = new Float32Array((segments + 1) * 3);
  const angles = new Float32Array(segments + 1);
  for (let i = 0; i <= segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    positions[i * 3] = Math.cos(t) * radius;
    positions[i * 3 + 1] = 0;
    positions[i * 3 + 2] = Math.sin(t) * radius;
    angles[i] = t;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aAngle', new THREE.BufferAttribute(angles, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPhase: { value: phaseOffset },
      uColor: { value: color },
    },
    vertexShader: TELEMETRY_RING_VERTEX,
    fragmentShader: TELEMETRY_RING_FRAGMENT,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const line = new THREE.Line(geo, mat);
  line.rotation.set(tiltX, 0, tiltZ);
  return { line, geo, mat };
}

function buildCurvedSphericalNetwork(
  points: THREE.Vector3[],
  edgePairs: Array<[number, number]>,
  segmentsPerArc: number,
  arcLiftMultiplier: number,
  baseOpacity: number,
  pixelRatio: number,
  nodeBaseSize: number,
  heroRatio: number
) {
  const totalSegments = edgePairs.length * segmentsPerArc;
  const linePos = new Float32Array(totalSegments * 6);
  const lineProg = new Float32Array(totalSegments * 2);
  const lineSeed = new Float32Array(totalSegments * 2);

  let ptr = 0;
  for (let e = 0; e < edgePairs.length; e++) {
    const [idxA, idxB] = edgePairs[e];
    const pA = points[idxA];
    const pB = points[idxB];
    const rA = pA.length();
    const rB = pB.length();
    const chord = pA.distanceTo(pB);
    const midLift = Math.max(rA, rB) * (1.0 + Math.min(arcLiftMultiplier, chord * 0.015));
    const seed = hash01(e * 11.7 + idxA * 3.1 + idxB * 5.3);

    let prev = pA.clone();
    for (let s = 1; s <= segmentsPerArc; s++) {
      const t = s / segmentsPerArc;
      const arch = Math.sin(t * Math.PI);
      const radius = rA * (1 - t) + rB * t + (midLift - Math.max(rA, rB)) * arch;
      const cur = new THREE.Vector3().lerpVectors(pA, pB, t).normalize().multiplyScalar(radius);

      linePos[ptr * 3] = prev.x;
      linePos[ptr * 3 + 1] = prev.y;
      linePos[ptr * 3 + 2] = prev.z;
      lineProg[ptr] = (s - 1) / segmentsPerArc;
      lineSeed[ptr] = seed;
      ptr++;

      linePos[ptr * 3] = cur.x;
      linePos[ptr * 3 + 1] = cur.y;
      linePos[ptr * 3 + 2] = cur.z;
      lineProg[ptr] = t;
      lineSeed[ptr] = seed;
      ptr++;

      prev = cur;
    }
  }

  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.BufferAttribute(linePos, 3));
  lineGeo.setAttribute('aProgress', new THREE.BufferAttribute(lineProg, 1));
  lineGeo.setAttribute('aSeed', new THREE.BufferAttribute(lineSeed, 1));

  const lineMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uBaseOpacity: { value: baseOpacity },
    },
    vertexShader: FILAMENT_VERTEX_SHADER,
    fragmentShader: FILAMENT_FRAGMENT_SHADER,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const lines = new THREE.LineSegments(lineGeo, lineMat);

  const nPos = new Float32Array(points.length * 3);
  const nPhase = new Float32Array(points.length);
  const nSize = new Float32Array(points.length);
  const nHero = new Float32Array(points.length);

  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    const h = hash01(i * 19.3 + nodeBaseSize);
    const isHero = h > 1 - heroRatio ? 1.0 : 0.0;
    nPos[i * 3] = p.x;
    nPos[i * 3 + 1] = p.y;
    nPos[i * 3 + 2] = p.z;
    nPhase[i] = h * 18.0 + i * 0.5;
    nHero[i] = isHero;
    nSize[i] = isHero > 0.5 ? nodeBaseSize * 2.35 + hash01(i + 2.7) * 2.6 : nodeBaseSize + hash01(i + 1.4);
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
    vertexShader: BEACON_NODE_VERTEX,
    fragmentShader: BEACON_NODE_FRAGMENT,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const nodes = new THREE.Points(nodeGeo, nodeMat);

  return { lines, lineGeo, lineMat, nodes, nodeGeo, nodeMat };
}

const GLOBAL_ANCHORS: Array<[number, number]> = [
  [40.71, -74.01], [41.88, -87.63], [34.05, -118.24], [37.77, -122.42], [29.76, -95.36],
  [25.76, -80.19], [43.65, -79.38], [47.61, -122.33], [19.43, -99.13], [45.50, -73.57],
  [51.51, -0.13], [48.86, 2.35], [52.52, 13.40], [40.42, -3.70], [41.90, 12.49],
  [55.76, 37.62], [41.01, 28.98], [30.04, 31.24], [25.20, 55.27], [24.71, 46.67],
  [31.52, 74.35], [24.86, 67.01], [28.61, 77.21], [19.08, 72.88], [12.97, 77.59],
  [1.35, 103.82], [13.76, 100.50], [22.32, 114.17], [31.23, 121.47], [39.90, 116.40],
  [37.57, 126.98], [35.69, 139.69], [-6.21, 106.85], [-33.87, 151.21], [-37.81, 144.96],
  [-23.55, -46.63], [-34.60, -58.38], [4.71, -74.07], [-12.05, -77.04],
  [-26.20, 28.04], [6.52, 3.38], [33.57, -7.59], [59.33, 18.07],
];

function createFallbackTexture(): THREE.DataTexture {
  const data = new Uint8Array([8, 22, 46, 255]);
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

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;
    let isMobile = width < 768;
    const initialDpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.75);

    renderer.setPixelRatio(initialDpr);
    renderer.setSize(width, height, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.14;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 120);
    camera.position.set(0, 0, 7.8);

    const globeGroup = new THREE.Group();
    const spinPivot = new THREE.Group();
    globeGroup.rotation.z = -0.06;
    globeGroup.rotation.x = 0.34;
    spinPivot.rotation.y = 4.65;
    globeGroup.add(spinPivot);
    scene.add(globeGroup);

    const fallbackTex = createFallbackTexture();
    const loader = new THREE.TextureLoader();
    const maxAnisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
    const loadedTextures: THREE.Texture[] = [];

    const loadTex = (url: string, wrapRepeat = false) =>
      new Promise<THREE.Texture>((resolve, reject) => {
        loader.load(
          url,
          (tex) => {
            tex.colorSpace = THREE.NoColorSpace;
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

    // 1. Futuristic High-Tech Digital Earth Core
    const earthRadius = 2.74;
    const earthGeo = new THREE.SphereGeometry(earthRadius, 68, 68);
    const earthMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uTexMix: { value: 0 },
        uMaskTex: { value: fallbackTex },
        uLightsTex: { value: fallbackTex },
      },
      vertexShader: EARTH_VERTEX_SHADER,
      fragmentShader: EARTH_FRAGMENT_SHADER,
    });
    spinPivot.add(new THREE.Mesh(earthGeo, earthMat));

    let disposed = false;
    let texReadyAt = 0;

    Promise.all([
      loadTex('/images/earth/earth-mask.webp', true),
      loadTex('/images/earth/earth-lights.webp', true),
    ])
      .then(([maskTex, lightsTex]) => {
        if (disposed) return;
        earthMat.uniforms.uMaskTex.value = maskTex;
        earthMat.uniforms.uLightsTex.value = lightsTex;
        texReadyAt = performance.now();
      })
      .catch(() => {
        // Fallback cyber-obsidian globe stays cleanly rendered
      });

    // 2. Holographic Atmospheric Rim Corona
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

    // 3. Precision Holographic Orbital Gyroscope Rings (Black-and-Gold + Ice Cyan accents)
    const techRings = [
      createTelemetryRing(earthRadius * 1.095, 0.42, 0.24, new THREE.Color('#38bdf8'), 0.0),
      createTelemetryRing(earthRadius * 1.132, -0.50, -0.28, new THREE.Color('#facc15'), 2.3),
    ];
    techRings.forEach((ring) => globeGroup.add(ring.line));

    // 4. Curved Spherical Global Data Network Filaments
    const anchorPts = GLOBAL_ANCHORS.map(([lat, lon]) =>
      latLonToVec3(lat, lon, earthRadius * 1.012)
    );
    const surfacePairs: Array<[number, number]> = [];
    for (let i = 0; i < anchorPts.length; i++) {
      const dists: Array<{ j: number; d: number }> = [];
      for (let j = 0; j < anchorPts.length; j++) {
        if (i === j) continue;
        const d = anchorPts[i].distanceTo(anchorPts[j]);
        if (d < earthRadius * 0.92) {
          dists.push({ j, d });
        }
      }
      dists.sort((a, b) => a.d - b.d);
      for (let k = 0; k < Math.min(3, dists.length); k++) {
        const j = dists[k].j;
        if (i < j) surfacePairs.push([i, j]);
      }
    }

    const surfaceNet = buildCurvedSphericalNetwork(
      anchorPts,
      surfacePairs,
      14,
      0.032,
      0.52,
      initialDpr,
      3.2,
      0.36
    );
    spinPivot.add(surfaceNet.lines);
    spinPivot.add(surfaceNet.nodes);

    // 5. Outer Concentric Fibonacci Telemetry Constellation Dome
    const outerOrbitalPivot = new THREE.Group();
    globeGroup.add(outerOrbitalPivot);

    const orbNodeCount = 86;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const orbPts: THREE.Vector3[] = [];
    for (let i = 0; i < orbNodeCount; i++) {
      const y = 1 - (i / (orbNodeCount - 1)) * 2;
      const rSlice = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const shellR = earthRadius * (1.064 + hash01(i * 7.1) * 0.032);
      orbPts.push(
        new THREE.Vector3(Math.cos(theta) * rSlice * shellR, y * shellR, Math.sin(theta) * rSlice * shellR)
      );
    }

    const orbPairs: Array<[number, number]> = [];
    const orbPairKeys = new Set<string>();
    for (let i = 0; i < orbPts.length; i++) {
      const neighbors: Array<{ j: number; d: number }> = [];
      for (let j = 0; j < orbPts.length; j++) {
        if (i === j) continue;
        neighbors.push({ j, d: orbPts[i].distanceTo(orbPts[j]) });
      }
      neighbors.sort((a, b) => a.d - b.d);
      for (let k = 0; k < 4; k++) {
        const j = neighbors[k].j;
        const lo = Math.min(i, j);
        const hi = Math.max(i, j);
        const key = `${lo}_${hi}`;
        if (!orbPairKeys.has(key)) {
          orbPairKeys.add(key);
          orbPairs.push([lo, hi]);
        }
      }
    }

    const orbitalNet = buildCurvedSphericalNetwork(
      orbPts,
      orbPairs,
      10,
      0.012,
      0.36,
      initialDpr,
      2.9,
      0.28
    );
    outerOrbitalPivot.add(orbitalNet.lines);
    outerOrbitalPivot.add(orbitalNet.nodes);

    // 6. Signature ONE BIG Grazing Near-Earth Shooting Star + Head Starburst Flare
    const bolideAnchor = new THREE.Group();
    scene.add(bolideAnchor);

    const ribbonSegs = 14;
    const ribbonPos = new Float32Array((ribbonSegs + 1) * 2 * 3);
    const ribbonAlong = new Float32Array((ribbonSegs + 1) * 2);
    const ribbonAcross = new Float32Array((ribbonSegs + 1) * 2);
    const ribbonIndices: number[] = [];

    for (let i = 0; i <= ribbonSegs; i++) {
      const t = i / ribbonSegs;
      ribbonAlong[i * 2] = t;
      ribbonAlong[i * 2 + 1] = t;
      ribbonAcross[i * 2] = -1.0;
      ribbonAcross[i * 2 + 1] = 1.0;
      if (i < ribbonSegs) {
        const a = i * 2;
        const b = a + 1;
        const c = a + 2;
        const d = a + 3;
        ribbonIndices.push(a, c, b, b, c, d);
      }
    }

    const bolideGeo = new THREE.BufferGeometry();
    bolideGeo.setAttribute('position', new THREE.BufferAttribute(ribbonPos, 3));
    bolideGeo.setAttribute('aAlong', new THREE.BufferAttribute(ribbonAlong, 1));
    bolideGeo.setAttribute('aAcross', new THREE.BufferAttribute(ribbonAcross, 1));
    bolideGeo.setIndex(ribbonIndices);

    const bolideMat = new THREE.ShaderMaterial({
      uniforms: { uFade: { value: 0 } },
      vertexShader: BOLIDE_RIBBON_VERTEX,
      fragmentShader: BOLIDE_RIBBON_FRAGMENT,
      side: THREE.DoubleSide,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    bolideAnchor.add(new THREE.Mesh(bolideGeo, bolideMat));

    const bolideHeadPos = new Float32Array(3);
    const bolideHeadGeo = new THREE.BufferGeometry();
    bolideHeadGeo.setAttribute('position', new THREE.BufferAttribute(bolideHeadPos, 3));
    bolideHeadGeo.setAttribute('aPhase', new THREE.BufferAttribute(new Float32Array([0]), 1));
    bolideHeadGeo.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array([15.5]), 1));
    bolideHeadGeo.setAttribute('aHero', new THREE.BufferAttribute(new Float32Array([1.0]), 1));
    const bolideHeadMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: initialDpr },
      },
      vertexShader: BEACON_NODE_VERTEX,
      fragmentShader: BEACON_NODE_FRAGMENT,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const bolideHeadPoints = new THREE.Points(bolideHeadGeo, bolideHeadMat);
    bolideAnchor.add(bolideHeadPoints);

    const bolideCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-3.85, 3.05, 0.75),
      new THREE.Vector3(0.45, 3.45, 1.05),
      new THREE.Vector3(4.15, 1.45, 0.15)
    );
    const bolideCurveAlt = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-3.65, -2.55, 0.35),
      new THREE.Vector3(0.35, -3.25, 0.85),
      new THREE.Vector3(3.95, -1.65, -0.15)
    );
    let bolideLife = 0;
    let bolideDelay = 0.35;
    let bolidePassIndex = 0;
    const bolideHeadPt = new THREE.Vector3();
    const bolideSamplePt = new THREE.Vector3();
    const bolidePrevPt = new THREE.Vector3();
    const bolideTangent = new THREE.Vector3();
    const bolidePerp = new THREE.Vector3();
    const camZ = new THREE.Vector3(0, 0, 1);

    // 7. Three Normal-Speed Near-Space Companion Shooting Stars
    const meteorCount = 3;
    const starTrailPositions = new Float32Array(meteorCount * 6);
    const starTrailEnds = new Float32Array(meteorCount * 2);
    const starTrailAlphas = new Float32Array(meteorCount * 2);
    const starTrailColors = new Float32Array(meteorCount * 6);

    const shootingStars = Array.from({ length: meteorCount }, (_, idx) => {
      const col = idx % 2 === 0 ? new THREE.Color('#bae6fd') : new THREE.Color('#fde047');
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
        delay: 1.2 + idx * 1.9,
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

    // Enlarged responsive globe positioning & scaling inside #hero-earth-frame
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
          const fitRatio = width < 768 ? 0.395 : width < 1024 ? 0.42 : 0.455;
          const worldRad = ((minDim * fitRatio) / contRect.height) * visH;
          targetPos.set(worldX, worldY, 0);
          targetScale = Math.min(Math.max(worldRad / earthRadius, 0.22), 1.24);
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
        surfaceNet.nodeMat.uniforms.uPixelRatio.value = nextDpr;
        orbitalNet.nodeMat.uniforms.uPixelRatio.value = nextDpr;
        bolideHeadMat.uniforms.uPixelRatio.value = nextDpr;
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
    bolideAnchor.position.copy(targetPos);
    bolideAnchor.scale.setScalar(targetScale);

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
        bolideAnchor.position.copy(targetPos);
        bolideAnchor.scale.setScalar(targetScale);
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
      bolideAnchor.position.copy(globeGroup.position);
      bolideAnchor.scale.copy(globeGroup.scale);

      if (texReadyAt > 0 && earthMat.uniforms.uTexMix.value < 1) {
        earthMat.uniforms.uTexMix.value = Math.min(1, (now - texReadyAt) / 380);
      }

      const elapsed = clock.getElapsedTime();
      const dt = Math.min(elapsed - prevElapsed, 0.05);
      prevElapsed = elapsed;

      earthMat.uniforms.uTime.value = elapsed;
      surfaceNet.lineMat.uniforms.uTime.value = elapsed;
      surfaceNet.nodeMat.uniforms.uTime.value = elapsed;
      orbitalNet.lineMat.uniforms.uTime.value = elapsed;
      orbitalNet.nodeMat.uniforms.uTime.value = elapsed;
      bolideHeadMat.uniforms.uTime.value = elapsed;
      for (let i = 0; i < techRings.length; i++) {
        techRings[i].mat.uniforms.uTime.value = elapsed;
      }

      if (!prefersReducedMotion) {
        spinPivot.rotation.y = 4.65 + elapsed * 0.032;
        outerOrbitalPivot.rotation.y = elapsed * 0.015;
        outerOrbitalPivot.rotation.z = Math.sin(elapsed * 0.14) * 0.04;
        techRings[0].line.rotation.y = elapsed * 0.035;
        techRings[1].line.rotation.y = -elapsed * 0.028;

        globeGroup.rotation.y += (pointerX - globeGroup.rotation.y) * 0.035;
        globeGroup.rotation.x += (0.34 - pointerY - globeGroup.rotation.x) * 0.035;

        // Animate BIG Grazing Near-Earth Shooting Star at calm natural pace (~2.8s arc)
        if (bolideDelay > 0) {
          bolideDelay -= dt;
          bolideMat.uniforms.uFade.value = 0;
          bolideHeadPoints.visible = false;
        } else {
          bolideLife += dt * 0.34;
          if (bolideLife >= 1) {
            bolideLife = 0;
            bolideDelay = 2.4;
            bolidePassIndex += 1;
            bolideMat.uniforms.uFade.value = 0;
            bolideHeadPoints.visible = false;
          } else {
            bolideHeadPoints.visible = true;
            const curve = bolidePassIndex % 2 === 0 ? bolideCurve : bolideCurveAlt;
            const fade = Math.pow(Math.sin(bolideLife * Math.PI), 0.72);
            bolideMat.uniforms.uFade.value = fade;

            const tailStart = Math.max(0, bolideLife - 0.30);
            const rPosAttr = bolideGeo.attributes.position as THREE.BufferAttribute;
            for (let s = 0; s <= ribbonSegs; s++) {
              const frac = s / ribbonSegs;
              const tCurve = tailStart + (bolideLife - tailStart) * frac;
              curve.getPoint(tCurve, bolideSamplePt);
              curve.getPoint(Math.max(0, tCurve - 0.01), bolidePrevPt);
              bolideTangent.subVectors(bolideSamplePt, bolidePrevPt).normalize();
              bolidePerp.crossVectors(bolideTangent, camZ).normalize();
              if (bolidePerp.lengthSq() < 0.001) bolidePerp.set(0, 1, 0);

              const halfW = (0.012 + Math.pow(frac, 1.45) * 0.062) * (0.65 + 0.35 * fade);
              rPosAttr.setXYZ(
                s * 2,
                bolideSamplePt.x - bolidePerp.x * halfW,
                bolideSamplePt.y - bolidePerp.y * halfW,
                bolideSamplePt.z - bolidePerp.z * halfW
              );
              rPosAttr.setXYZ(
                s * 2 + 1,
                bolideSamplePt.x + bolidePerp.x * halfW,
                bolideSamplePt.y + bolidePerp.y * halfW,
                bolideSamplePt.z + bolidePerp.z * halfW
              );
            }
            rPosAttr.needsUpdate = true;

            curve.getPoint(bolideLife, bolideHeadPt);
            const hPosAttr = bolideHeadGeo.attributes.position as THREE.BufferAttribute;
            hPosAttr.setXYZ(0, bolideHeadPt.x, bolideHeadPt.y, bolideHeadPt.z);
            hPosAttr.needsUpdate = true;
          }
        }

        // Normal-speed companion shooting stars around deep space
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

      fallbackTex.dispose();
      loadedTextures.forEach((t) => t.dispose());
      earthGeo.dispose();
      earthMat.dispose();
      atmoGeo.dispose();
      atmoMat.dispose();
      techRings.forEach((r) => {
        r.geo.dispose();
        r.mat.dispose();
      });
      surfaceNet.lineGeo.dispose();
      surfaceNet.lineMat.dispose();
      surfaceNet.nodeGeo.dispose();
      surfaceNet.nodeMat.dispose();
      orbitalNet.lineGeo.dispose();
      orbitalNet.lineMat.dispose();
      orbitalNet.nodeGeo.dispose();
      orbitalNet.nodeMat.dispose();
      bolideGeo.dispose();
      bolideMat.dispose();
      bolideHeadGeo.dispose();
      bolideHeadMat.dispose();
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

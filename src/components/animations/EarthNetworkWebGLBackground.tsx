import { RefObject, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { assetUrl } from '@/utils/asset';
import {
  buildGlobalCurvedNetwork,
  buildOrbitalFiligreeShell,
} from './earthNetworkData';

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
 * Photorealistic Obsidian-Studio Earth Shader:
 * - Deep oceanic basins with dual-lobe GGX sun-glint specular & Fresnel depth
 * - Authentic continent topography & desaturated earth-day albedo detail
 * - Real-time projected cloud shadows across continents & sunlit oceans
 * - Golden-amber urban clusters, delicate sparkling coastal shorelines & twilight dusk scatter
 * - Subtle high-latitude atmospheric aurora shimmer & crisp optical horizon rim
 */
const EARTH_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uTexMix;
  uniform float uCloudShift;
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

    // 3-point celestial studio lighting rig (top-left warm key + front-right cool fill + soft rim)
    vec3 keyDir = normalize(vec3(-0.56, 0.56, 0.61));
    vec3 fillDir = normalize(vec3(0.84, 0.32, 0.44));

    vec3 dayTex = texture2D(uDayTex, vUv).rgb;
    vec3 maskTex = texture2D(uMaskTex, vUv).rgb;
    float cityLights = texture2D(uLightsTex, vUv).r;

    // Sample drifting clouds offset toward sunlight to project realistic cloud shadows onto the surface
    vec2 cloudShadowUv = vec2(fract(vUv.x - uCloudShift + 0.0065), clamp(vUv.y + 0.0055, 0.001, 0.999));
    float cloudShadowTex = texture2D(uCloudTex, cloudShadowUv).r;
    float cloudShadow = 1.0 - smoothstep(0.32, 0.88, cloudShadowTex) * 0.36;

    float oceanMask = smoothstep(0.40, 0.84, maskTex.r);
    float landMask = 1.0 - oceanMask;

    // Multi-texel topographic finite-difference relief (higher fidelity terrain sculpting)
    float epsU = 0.00095;
    float epsV = 0.0019;
    vec3 maskR = texture2D(uMaskTex, vec2(fract(vUv.x + epsU), vUv.y)).rgb;
    vec3 maskL = texture2D(uMaskTex, vec2(fract(vUv.x - epsU), vUv.y)).rgb;
    vec3 maskU = texture2D(uMaskTex, vec2(vUv.x, clamp(vUv.y + epsV, 0.001, 0.999))).rgb;
    vec3 maskD = texture2D(uMaskTex, vec2(vUv.x, clamp(vUv.y - epsV, 0.001, 0.999))).rgb;

    float elev = clamp((maskTex.g - 0.39) / 0.43, 0.0, 1.0);
    // Fine natural rock micro-relief (replaces harsh geometric faceting)
    float fineRidgeA = sin(pObj.x * 130.0 + pObj.z * 112.0) * cos(pObj.y * 138.0 - pObj.x * 94.0);
    float fineRidgeB = sin(pObj.y * 176.0 - pObj.z * 154.0) * cos(pObj.x * 118.0 + pObj.y * 128.0);
    float dayLumaR = dot(texture2D(uDayTex, vec2(fract(vUv.x + epsU), vUv.y)).rgb, vec3(0.299, 0.587, 0.114));
    float dayLumaU = dot(texture2D(uDayTex, vec2(vUv.x, clamp(vUv.y + epsV, 0.001, 0.999))).rgb, vec3(0.299, 0.587, 0.114));
    float texLuma = dot(dayTex, vec3(0.299, 0.587, 0.114));

    float dHdu = (((maskR.g - maskL.g) * 5.2) + ((dayLumaR - texLuma) * 2.6) + fineRidgeA * (0.028 + elev * 0.055)) * landMask;
    float dHdv = (((maskU.g - maskD.g) * 5.2) + ((dayLumaU - texLuma) * 2.6) + fineRidgeB * (0.028 + elev * 0.055)) * landMask;

    vec3 upRef = abs(nWorld.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
    vec3 tangent = normalize(cross(upRef, nWorld));
    vec3 bitangent = normalize(cross(nWorld, tangent));
    vec3 bumpedNormal = normalize(nWorld - tangent * dHdu - bitangent * dHdv);

    float ndotlSmooth = dot(nWorld, keyDir);
    float ndotlKey = max(dot(bumpedNormal, keyDir), 0.0);
    float ndotlFill = max(dot(bumpedNormal, fillDir), 0.0);
    float dayShade = smoothstep(-0.22, 0.72, ndotlSmooth);

    // 1. Deep Photographic Obsidian-Slate Oceans with Micro-Wave Sun-Glint Specular & Bathymetry Depth
    vec3 oceanAbyss = vec3(0.008, 0.012, 0.020);
    vec3 oceanShelf = vec3(0.064, 0.090, 0.128);
    float shelfHint = smoothstep(0.05, 0.44, maskTex.b);
    float basinGrad = clamp(0.14 + 0.86 * smoothstep(-0.30, 0.88, ndotlSmooth), 0.0, 1.0);
    vec3 oceanCol = mix(oceanAbyss, oceanShelf, basinGrad * (0.78 + shelfHint * 0.46));

    // Procedural multi-octave ocean wave ripple normal perturbation (subtle sunlight shimmer)
    float w1 = sin(pObj.x * 165.0 + pObj.z * 140.0 + uTime * 0.55) * cos(pObj.y * 155.0 - uTime * 0.35);
    float w2 = sin(pObj.y * 230.0 - pObj.x * 195.0 - uTime * 0.42) * cos(pObj.z * 210.0 + uTime * 0.28);
    vec3 oceanNormal = normalize(nWorld + tangent * ((w1 * 0.016) + (w2 * 0.009)) + bitangent * ((w2 * 0.016) - (w1 * 0.009)));

    // Realistic ocean sun-glint (soft wide sheen + razor solar highlight modulated by ripples & cloud shadow)
    vec3 halfVec = normalize(keyDir + vDir);
    float ndoth = max(dot(oceanNormal, halfVec), 0.0);
    float oceanBroadSheen = pow(ndoth, 14.0) * 0.17;
    float oceanSolarGlint = pow(ndoth, 128.0) * 0.40;
    float ndotvBase = clamp(dot(nWorld, vDir), 0.0, 1.0);
    float oceanFresnel = pow(1.0 - ndotvBase, 3.2) * 0.21;
    oceanCol += vec3(0.86, 0.91, 0.98) * (oceanBroadSheen + oceanSolarGlint) * (0.34 + 0.66 * cloudShadow);
    oceanCol += vec3(0.54, 0.68, 0.86) * oceanFresnel * basinGrad;

    // Very faint orbital coordinate bathymetry on sunlit oceans (preserves tech identity)
    float oceanLattice =
      smoothstep(0.935, 1.0, sin(pObj.y * 96.0) * cos(atan(pObj.x, pObj.z) * 144.0));
    oceanCol += vec3(0.18, 0.23, 0.31) * oceanLattice * basinGrad * 0.095;

    // 2. Photographic Desaturated Silver-Graphite Continents with Subtle Natural Albedo & Relief AO
    float highLatFrost = smoothstep(0.42, 0.88, abs(pObj.y));
    float mineralAlbedo = clamp(0.18 + texLuma * 0.72 + elev * 0.36 + highLatFrost * 0.28, 0.12, 1.0);

    float ridgeLit = smoothstep(0.01, 0.92, ndotlKey * 0.96 + ndotlFill * 0.34 + elev * 0.24);
    float cavityAO = mix(0.48, 1.08, smoothstep(0.04, 0.68, elev + texLuma * 0.32));

    vec3 landShadow = vec3(0.046, 0.054, 0.069);
    vec3 landMid = vec3(0.41, 0.46, 0.54);
    vec3 landHighlight = vec3(0.96, 0.97, 0.99);

    vec3 landCol = mix(landShadow, landMid, smoothstep(0.0, 0.45, ridgeLit));
    landCol = mix(landCol, landHighlight, smoothstep(0.36, 0.94, ridgeLit * mineralAlbedo));
    // Whisper of authentic muted color variation from real Earth texture (kept monochrome-elegant)
    vec3 mutedEarthTint = mix(vec3(texLuma), dayTex, 0.18);
    landCol = mix(landCol, landCol * (0.78 + mutedEarthTint * 0.42), 0.52);
    landCol += vec3(0.68, 0.75, 0.84) * pow(ndotlFill, 1.35) * 0.32 * mineralAlbedo;
    landCol *= cavityAO * mix(1.0, cloudShadow, dayShade);

    // Polar ice-sheet crispness on sunlit latitudes
    float polarSnow = smoothstep(0.74, 0.94, abs(pObj.y) + texLuma * 0.16) * (0.28 + 0.72 * dayShade);
    landCol = mix(landCol, vec3(0.86, 0.90, 0.96), polarSnow * 0.42);

    // Subtle solar-terminator twilight scattering band along day-night boundary
    float terminatorBand = exp(-pow((ndotlSmooth + 0.05) * 4.6, 2.0));
    landCol += vec3(0.92, 0.66, 0.22) * terminatorBand * 0.14 * (0.35 + 0.65 * mineralAlbedo);

    // Delicate silver technology micro-dot matrix on landmasses
    float dotU = fract(vUv.x * 520.0) - 0.5;
    float dotV = fract(vUv.y * 260.0) - 0.5;
    float landDot = smoothstep(0.22, 0.05, length(vec2(dotU, dotV)));
    landCol = mix(landCol, vec3(0.96, 0.98, 1.0), landDot * 0.12 * (0.32 + 0.68 * ridgeLit));

    vec3 rawSurface = mix(landCol, oceanCol, oceanMask);
    vec3 surface = mix(oceanAbyss, rawSurface, uTexMix);

    // 3. Illuminated Warm Golden-Amber Urban Light Hubs & Sparkling Coastal Shorelines
    float edgeDelta =
      (abs(smoothstep(0.40, 0.84, maskR.r) - oceanMask) +
       abs(smoothstep(0.40, 0.84, maskU.r) - oceanMask)) * 2.2;
    float coastGlow = clamp(edgeDelta + smoothstep(0.22, 0.65, maskTex.b) * landMask * 0.40, 0.0, 1.0);
    float sparkleMask = smoothstep(0.15, 0.92, sin(pObj.x * 74.0 + pObj.z * 62.0) * cos(pObj.y * 82.0));
    float nightBoost = 0.42 + 0.95 * smoothstep(0.36, -0.38, ndotlSmooth);

    float cityIntensity = pow(cityLights, 0.68) * landMask * (0.50 + 0.86 * nightBoost) * uTexMix;
    float cityGrain = 0.78 + 0.22 * sin(pObj.x * 210.0 + pObj.y * 190.0) * cos(pObj.z * 225.0);
    float coastSpark = coastGlow * (0.26 + 0.74 * sparkleMask) * (0.34 + 0.66 * nightBoost) * uTexMix;
    float twinkle = 0.91 + 0.09 * sin(uTime * 1.45 + pObj.x * 26.0 + pObj.z * 21.0);

    vec3 deepAmber = vec3(1.0, 0.48, 0.08);
    vec3 warmGold = vec3(0.98, 0.88, 0.24);
    vec3 whiteCore = vec3(1.0, 0.99, 0.92);
    vec3 cityCol = mix(deepAmber, mix(warmGold, whiteCore, smoothstep(0.46, 0.90, cityLights)), smoothstep(0.15, 0.56, cityLights));

    surface += cityCol * cityIntensity * cityGrain * twinkle * 3.05;
    surface += mix(deepAmber, warmGold, sparkleMask) * coastSpark * 0.98;

    // Subtle high-latitude orbital aurora ribbon along polar night rim (whisper-soft, realistic)
    float auroraBand = exp(-pow((abs(pObj.y) - 0.86) * 14.0, 2.0));
    float auroraWave = 0.5 + 0.5 * sin(atan(pObj.x, pObj.z) * 5.0 + uTime * 0.35);
    float nightSide = smoothstep(0.15, -0.45, ndotlSmooth);
    surface += vec3(0.96, 0.88, 0.26) * auroraBand * auroraWave * nightSide * 0.09 * uTexMix;

    // 4. Photographic Inner Rayleigh/Platinum Fresnel Horizon Limb + Dark-Side Earthshine Silhouette
    float ndotv = clamp(dot(nWorld, vDir), 0.0, 1.0);
    float rimWide = pow(1.0 - ndotv, 2.5);
    float rimSharp = pow(1.0 - ndotv, 6.4);
    float keyWeight = smoothstep(-0.46, 0.68, ndotlSmooth);

    vec3 slateRim = vec3(0.30, 0.44, 0.64);
    vec3 platinumRim = vec3(0.92, 0.95, 1.0);
    vec3 limbTint = mix(slateRim, platinumRim, smoothstep(0.20, 0.84, keyWeight));
    limbTint = mix(limbTint, vec3(0.98, 0.86, 0.34), smoothstep(0.48, 0.98, rimSharp) * (0.14 + terminatorBand * 0.40));

    surface += limbTint * (rimWide * 0.48 + rimSharp * 0.96) * (0.28 + 0.72 * keyWeight);
    // Subtle dark-side Earthshine rim keeps the sphere curvature razor-crisp against deep space
    float earthshineRim = pow(1.0 - ndotv, 5.2) * smoothstep(0.25, -0.75, ndotlSmooth);
    surface += vec3(0.24, 0.34, 0.50) * earthshineRim * 0.36;

    gl_FragColor = vec4(surface, 1.0);
  }
`;

const CLOUD_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const CLOUD_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTexMix;
  uniform float uOpacityScale;
  uniform float uUvOffset;
  uniform sampler2D uCloudTex;

  varying vec3 vNormalWorld;
  varying vec3 vViewDir;
  varying vec2 vUv;

  void main() {
    vec3 nWorld = normalize(vNormalWorld);
    vec3 vDir = normalize(vViewDir);
    vec3 keyDir = normalize(vec3(-0.56, 0.56, 0.61));

    vec2 sampleUv = vec2(fract(vUv.x + uUvOffset), vUv.y);
    float density = texture2D(uCloudTex, sampleUv).r;
    // Sample slightly toward sunlight to add subtle volumetric cloud self-shadowing & puffiness
    vec2 litUv = vec2(fract(sampleUv.x - 0.0042), clamp(sampleUv.y + 0.0036, 0.001, 0.999));
    float densityTowardSun = texture2D(uCloudTex, litUv).r;
    float reliefShade = clamp(0.68 + (density - densityTowardSun) * 1.65, 0.36, 1.18);

    float ndotl = dot(nWorld, keyDir);
    float light = 0.14 + 0.86 * smoothstep(-0.34, 0.76, ndotl);
    float duskBand = exp(-pow((ndotl + 0.04) * 4.5, 2.0));
    float ndotv = clamp(dot(nWorld, vDir), 0.0, 1.0);
    float limbFade = smoothstep(0.02, 0.34, ndotv);

    float wispAlpha = smoothstep(0.28, 0.87, density) * uOpacityScale * (0.28 + 0.72 * light) * limbFade * uTexMix;
    vec3 baseCol = mix(vec3(0.32, 0.38, 0.50), vec3(0.96, 0.98, 1.0), clamp(light * reliefShade, 0.0, 1.0));
    vec3 wispCol = mix(baseCol, vec3(0.98, 0.82, 0.46), duskBand * 0.28);

    gl_FragColor = vec4(wispCol, wispAlpha);
  }
`;

const INNER_HORIZON_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  void main() {
    vec3 nWorld = normalize(vNormalWorld);
    vec3 vDir = normalize(vViewDir);
    vec3 keyDir = normalize(vec3(-0.56, 0.56, 0.61));

    float ndotv = clamp(dot(nWorld, vDir), 0.0, 1.0);
    float scatter = pow(1.0 - ndotv, 4.6);
    float ndotl = dot(nWorld, keyDir);
    float daySide = smoothstep(-0.38, 0.62, ndotl);
    float dusk = exp(-pow((ndotl + 0.05) * 4.4, 2.0));

    vec3 rayleigh = mix(vec3(0.42, 0.56, 0.78), vec3(0.92, 0.96, 1.0), scatter);
    vec3 col = mix(rayleigh, vec3(0.98, 0.86, 0.36), dusk * 0.22);
    float alpha = scatter * (0.12 + 0.54 * daySide);
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.58));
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
    vec3 keyDir = normalize(vec3(-0.56, 0.58, 0.58));

    float ndotv = dot(nWorld, vDir);
    float corona = pow(clamp(0.63 - ndotv, 0.0, 1.0), 4.0);
    float ndotl = dot(nWorld, keyDir);
    float keyArc = smoothstep(-0.42, 0.65, ndotl);
    float mieCusp = exp(-pow((ndotl + 0.08) * 3.8, 2.0));

    vec3 slateGlow = vec3(0.28, 0.40, 0.58);
    vec3 silverGlow = vec3(0.90, 0.94, 1.0);
    vec3 col = mix(slateGlow, silverGlow, clamp(corona * 1.48, 0.0, 1.0));
    col = mix(col, vec3(0.98, 0.88, 0.34), clamp(mieCusp * 0.22 + (1.0 - keyArc) * 0.10, 0.0, 0.26));

    float alpha = corona * (0.18 + 0.64 * keyArc);
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.64));
  }
`;

function createFallbackTexture(): THREE.DataTexture {
  const data = new Uint8Array([10, 12, 18, 255]);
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
    const computeDpr = (w: number) =>
      w < 768 ? 1 : w >= 2560 ? Math.min(window.devicePixelRatio || 1, 1.3) : Math.min(window.devicePixelRatio || 1, 1.55);
    const initialDpr = computeDpr(width);

    renderer.setPixelRatio(initialDpr);
    renderer.setSize(width, height, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 120);
    camera.position.set(0, 0, 7.8);

    const globeGroup = new THREE.Group();
    const spinPivot = new THREE.Group();
    const cloudPivot = new THREE.Group();

    // Showcase Americas left, dark studio Atlantic center, sculpted silver Africa/Europe right
    globeGroup.rotation.z = -0.09;
    globeGroup.rotation.x = 0.24;
    spinPivot.rotation.y = 5.04;
    cloudPivot.rotation.y = 5.04;
    globeGroup.add(spinPivot);
    globeGroup.add(cloudPivot);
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

    // 1. Sculpted PBR-Inspired Dark Charcoal Ocean + Realistic Continents + Cloud Shadows + Gold Lights
    const earthRadius = 2.72;
    const sphereSegs = isMobile ? 54 : 84;
    const earthGeo = new THREE.SphereGeometry(earthRadius, sphereSegs, sphereSegs);
    const earthMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uTexMix: { value: 0 },
        uCloudShift: { value: 0 },
        uDayTex: { value: fallbackTex },
        uMaskTex: { value: fallbackTex },
        uLightsTex: { value: fallbackTex },
        uCloudTex: { value: fallbackTex },
      },
      vertexShader: EARTH_VERTEX_SHADER,
      fragmentShader: EARTH_FRAGMENT_SHADER,
    });
    spinPivot.add(new THREE.Mesh(earthGeo, earthMat));

    // 2. Dual-Layer Parallax Clouds (Lower Cumulus Deck + High Wispy Cirrus Layer)
    const cloudGeo = new THREE.SphereGeometry(earthRadius * 1.012, sphereSegs, sphereSegs);
    const cloudMat = new THREE.ShaderMaterial({
      uniforms: {
        uTexMix: { value: 0 },
        uOpacityScale: { value: 0.24 },
        uUvOffset: { value: 0.0 },
        uCloudTex: { value: fallbackTex },
      },
      vertexShader: CLOUD_VERTEX_SHADER,
      fragmentShader: CLOUD_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
    });
    cloudPivot.add(new THREE.Mesh(cloudGeo, cloudMat));

    const cirrusGeo = new THREE.SphereGeometry(earthRadius * 1.02, isMobile ? 40 : 64, isMobile ? 40 : 64);
    const cirrusMat = new THREE.ShaderMaterial({
      uniforms: {
        uTexMix: { value: 0 },
        uOpacityScale: { value: 0.12 },
        uUvOffset: { value: 0.34 },
        uCloudTex: { value: fallbackTex },
      },
      vertexShader: CLOUD_VERTEX_SHADER,
      fragmentShader: CLOUD_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
    });
    const cirrusMesh = new THREE.Mesh(cirrusGeo, cirrusMat);
    cirrusMesh.visible = !isMobile;
    cloudPivot.add(cirrusMesh);

    let disposed = false;
    let texReadyAt = 0;

    Promise.all([
      loadTex(assetUrl('/images/earth/earth-day.webp'), THREE.SRGBColorSpace, true),
      loadTex(assetUrl('/images/earth/earth-mask.webp'), THREE.NoColorSpace, true),
      loadTex(assetUrl('/images/earth/earth-lights.webp'), THREE.NoColorSpace, true),
      loadTex(assetUrl('/images/earth/earth-clouds.webp'), THREE.NoColorSpace, true),
    ])
      .then(([dayTex, maskTex, lightsTex, cloudTex]) => {
        if (disposed) return;
        earthMat.uniforms.uDayTex.value = dayTex;
        earthMat.uniforms.uMaskTex.value = maskTex;
        earthMat.uniforms.uLightsTex.value = lightsTex;
        earthMat.uniforms.uCloudTex.value = cloudTex;
        cloudMat.uniforms.uCloudTex.value = cloudTex;
        cirrusMat.uniforms.uCloudTex.value = cloudTex;
        texReadyAt = performance.now();
      })
      .catch(() => {
        // Fallback sculpted charcoal sphere remains visible cleanly
      });

    // 3. Dual-Layer Atmospheric Scattering (Crisp Inner Optical Horizon + Wide Outer Corona)
    const innerHorizonGeo = new THREE.SphereGeometry(earthRadius * 1.024, 56, 56);
    const innerHorizonMat = new THREE.ShaderMaterial({
      vertexShader: ATMOSPHERE_VERTEX_SHADER,
      fragmentShader: INNER_HORIZON_FRAGMENT_SHADER,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    });
    globeGroup.add(new THREE.Mesh(innerHorizonGeo, innerHorizonMat));

    const atmoGeo = new THREE.SphereGeometry(earthRadius * 1.096, 56, 56);
    const atmoMat = new THREE.ShaderMaterial({
      vertexShader: ATMOSPHERE_VERTEX_SHADER,
      fragmentShader: ATMOSPHERE_FRAGMENT_SHADER,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    });
    globeGroup.add(new THREE.Mesh(atmoGeo, atmoMat));

    // 4. Geographically Pinned Curved Intercontinental Arcs + Flying Golden/White Data Packets + Surface Hubs
    const geoNetwork = buildGlobalCurvedNetwork(earthRadius, isMobile, initialDpr);
    spinPivot.add(geoNetwork.arcs);
    spinPivot.add(geoNetwork.packets);
    spinPivot.add(geoNetwork.hubNodes);

    // 5. Multi-Layered Outer Gossamer Orbital Filigree & Scattered Warm Golden/Silver Particles
    const shellPivotA = new THREE.Group();
    const shellPivotB = new THREE.Group();
    globeGroup.add(shellPivotA);
    globeGroup.add(shellPivotB);

    const innerFiligree = buildOrbitalFiligreeShell(
      earthRadius * 1.095,
      isMobile ? 2 : 3,
      1.4,
      0.20,
      0.28,
      initialDpr,
      3.2,
      0.44
    );
    shellPivotA.add(innerFiligree.lines);
    shellPivotA.add(innerFiligree.nodes);

    const outerFiligree = buildOrbitalFiligreeShell(
      earthRadius * 1.185,
      2,
      5.9,
      0.24,
      0.22,
      initialDpr,
      4.2,
      0.60
    );
    shellPivotB.rotation.set(0.32, 0.54, -0.22);
    shellPivotB.add(outerFiligree.lines);
    shellPivotB.add(outerFiligree.nodes);

    // 6. Small realistic shooting stars live inside GlobalAnimatedBackdrop's single rAF pass

    // Responsive positioning inside Hero Secure Box (#hero-earth-frame)
    const targetPos = new THREE.Vector3(1.4, 0, 0);
    let targetScale = 0.88;
    let lastFocusMode = focusCenterRef.current;
    let focusTransitionFrames = 0;

    const computeResponsiveLayout = () => {
      const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
      const visH = 2 * camera.position.z * tanHalfFov;
      const visW = visH * (width / Math.max(height, 1));

      if (focusCenterRef.current) {
        targetPos.set(0, 0, 0);
        const minSide = Math.min(width, height);
        const targetRadPx = minSide * (isMobile ? 0.37 : 0.405);
        targetScale = Math.min(
          Math.max(((targetRadPx / Math.max(height, 1)) * visH) / earthRadius, 0.22),
          1.22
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
          const fitRatio = width < 768 ? 0.365 : width < 1024 ? 0.39 : 0.42;
          const worldRad = ((minDim * fitRatio) / contRect.height) * visH;
          targetPos.set(worldX, worldY, 0);
          targetScale = Math.min(Math.max(worldRad / earthRadius, 0.22), 1.2);
          return;
        }
      }

      if (width < 768) {
        targetPos.set(0, -0.78, 0);
        targetScale = 0.36;
      } else if (width < 1024) {
        targetPos.set(0, -0.58, 0);
        targetScale = 0.48;
      } else {
        targetPos.set(1.42, -0.02, 0.1);
        targetScale = 0.88;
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
        const nextDpr = computeDpr(width);
        camera.aspect = width / Math.max(height, 1);
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(nextDpr);
        renderer.setSize(width, height, false);
        geoNetwork.packetMat.uniforms.uPixelRatio.value = nextDpr;
        geoNetwork.hubMat.uniforms.uPixelRatio.value = nextDpr;
        innerFiligree.nodeMat.uniforms.uPixelRatio.value = nextDpr;
        outerFiligree.nodeMat.uniforms.uPixelRatio.value = nextDpr;
      }

      if (focusCenterRef.current !== lastFocusMode) {
        lastFocusMode = focusCenterRef.current;
        focusTransitionFrames = 18;
      }

      computeResponsiveLayout();
    };

    syncCanvasAndLayout();
    globeGroup.position.copy(targetPos);
    globeGroup.scale.setScalar(targetScale);

    let pointerX = 0;
    let pointerY = 0;
    let isHeroVisible = true;
    let isTabVisible = !document.hidden;

    const handlePointerMove = (e: PointerEvent) => {
      if (!interactive || !isHeroVisible || isMobile) return;
      pointerX = (e.clientX / width - 0.5) * 0.22;
      pointerY = (e.clientY / height - 0.5) * 0.14;
    };

    if (interactive) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
    }

    let rafId = 0;
    const clock = new THREE.Clock();
    let lastDrawTime = 0;

    const animate = (now = performance.now()) => {
      rafId = 0;
      if (disposed || !isHeroVisible || !isTabVisible) return;

      const minInterval = isMobile ? 33 : width >= 2560 ? 22 : 16;
      if (lastDrawTime !== 0 && now - lastDrawTime < minInterval) {
        rafId = requestAnimationFrame(animate);
        return;
      }
      lastDrawTime = now;

      // Avoid forced synchronous layout reads (getBoundingClientRect) inside rAF loop
      if (focusCenterRef.current !== lastFocusMode) {
        lastFocusMode = focusCenterRef.current;
        focusTransitionFrames = 18;
        computeResponsiveLayout();
      }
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
        const mixVal = Math.min(1, (now - texReadyAt) / 420);
        earthMat.uniforms.uTexMix.value = mixVal;
        cloudMat.uniforms.uTexMix.value = mixVal;
        cirrusMat.uniforms.uTexMix.value = mixVal;
      }

      const elapsed = clock.getElapsedTime();

      earthMat.uniforms.uTime.value = elapsed;
      earthMat.uniforms.uCloudShift.value = elapsed * 0.00075;
      cirrusMat.uniforms.uUvOffset.value = 0.34 + elapsed * 0.0014;
      geoNetwork.arcMat.uniforms.uTime.value = elapsed;
      geoNetwork.packetMat.uniforms.uTime.value = elapsed;
      geoNetwork.hubMat.uniforms.uTime.value = elapsed;
      innerFiligree.lineMat.uniforms.uTime.value = elapsed;
      innerFiligree.nodeMat.uniforms.uTime.value = elapsed;
      outerFiligree.lineMat.uniforms.uTime.value = elapsed;
      outerFiligree.nodeMat.uniforms.uTime.value = elapsed;

      if (!prefersReducedMotion) {
        // Multi-speed rotational parallax: planet + drifting cloud decks + outer filigree shells
        spinPivot.rotation.y = 5.04 + elapsed * 0.015;
        cloudPivot.rotation.y = 5.04 + elapsed * 0.0195;
        shellPivotA.rotation.y = -elapsed * 0.009;
        shellPivotB.rotation.y = elapsed * 0.007;

        globeGroup.rotation.y += (pointerX - globeGroup.rotation.y) * 0.035;
        globeGroup.rotation.x += (0.24 - pointerY - globeGroup.rotation.x) * 0.035;
      }

      renderer.render(scene, camera);

      if (!prefersReducedMotion && isHeroVisible && isTabVisible) {
        rafId = requestAnimationFrame(animate);
      }
    };

    const scheduleAnimate = () => {
      if (prefersReducedMotion || rafId !== 0 || !isHeroVisible || !isTabVisible) return;
      rafId = requestAnimationFrame(animate);
    };

    const checkHeroInView = () => {
      const rect = container.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const visible = rect.bottom > -120 && rect.top < vh + 120;
      if (visible && !isHeroVisible) {
        isHeroVisible = true;
        scheduleAnimate();
      }
      return visible;
    };

    const handleResize = () => {
      syncCanvasAndLayout();
      if (focusTransitionFrames === 0) {
        globeGroup.position.copy(targetPos);
        globeGroup.scale.setScalar(targetScale);
      }
      renderer.render(scene, camera);
      checkHeroInView();
    };

    const layoutRO = new ResizeObserver(handleResize);
    layoutRO.observe(container);
    if (frameRef?.current) {
      layoutRO.observe(frameRef.current);
    }
    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', checkHeroInView, { passive: true });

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
      window.removeEventListener('scroll', checkHeroInView);
      if (interactive) {
        window.removeEventListener('pointermove', handlePointerMove);
      }
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);

      fallbackTex.dispose();
      loadedTextures.forEach((t) => t.dispose());
      earthGeo.dispose();
      earthMat.dispose();
      cloudGeo.dispose();
      cloudMat.dispose();
      cirrusGeo.dispose();
      cirrusMat.dispose();
      innerHorizonGeo.dispose();
      innerHorizonMat.dispose();
      atmoGeo.dispose();
      atmoMat.dispose();
      geoNetwork.arcGeo.dispose();
      geoNetwork.arcMat.dispose();
      geoNetwork.packetGeo.dispose();
      geoNetwork.packetMat.dispose();
      geoNetwork.hubGeo.dispose();
      geoNetwork.hubMat.dispose();
      innerFiligree.lineGeo.dispose();
      innerFiligree.lineMat.dispose();
      innerFiligree.nodeGeo.dispose();
      innerFiligree.nodeMat.dispose();
      outerFiligree.lineGeo.dispose();
      outerFiligree.lineMat.dispose();
      outerFiligree.nodeGeo.dispose();
      outerFiligree.nodeMat.dispose();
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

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
 * Orbital Geodesic Constellation & Photorealistic Night/Sunrise Earth Shader:
 * - Samples 2K real-world NASA Blue/Black Marble textures, ocean/terrain tangent-normal mask,
 *   and gossamer upper-rim cloud strata.
 * - Matches a high-orbit horizon view: deep cobalt oceans, dark slate landmasses, golden-white
 *   city light corridors (Europe, Mediterranean, Nile), blazing cyan-white upper-horizon limb,
 *   3D triangulated geodesic wireframe dome, and radiant 4-ray starburst nodes.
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
    // Sun sits behind & above the upper northern limb for dramatic orbital sunrise rim
    vec3 sunDir = normalize(vec3(0.05, 0.86, -0.50));

    vec3 dayTex = texture2D(uDayTex, vUv).rgb;
    vec3 maskTex = texture2D(uMaskTex, vUv).rgb;
    float cityLights = texture2D(uLightsTex, vUv).r;

    vec2 cloudUv = vec2(fract(vUv.x + uTime * 0.0018), vUv.y);
    float cloudDensity = texture2D(uCloudTex, cloudUv).r;
    float cloudShadow = texture2D(
      uCloudTex,
      vec2(fract(cloudUv.x - 0.0022), clamp(cloudUv.y + 0.0016, 0.01, 0.99))
    ).r;

    float oceanMask = smoothstep(0.35, 0.85, maskTex.r);
    float landMask = 1.0 - oceanMask;

    // Direct tangent-space mountain relief normals (G = dH/du, B = dH/dv centered at 0.5)
    float dHdu = (maskTex.g - 0.5) * 2.0 * landMask * 1.45;
    float dHdv = (maskTex.b - 0.5) * 2.0 * landMask * 1.45;

    vec3 upRef = abs(nWorld.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
    vec3 tangent = normalize(cross(upRef, nWorld));
    vec3 bitangent = normalize(cross(nWorld, tangent));
    vec3 bumpedNormal = normalize(nWorld - tangent * dHdu - bitangent * dHdv);

    float ndotl = dot(nWorld, sunDir);
    float ndotlBump = max(dot(bumpedNormal, sunDir), 0.0);

    // Crisp orbital night/twilight ocean vs landmass contrast matching coastal corridors
    float upperHorizonLight = smoothstep(-0.32, 0.42, ndotl);
    vec3 nightLand = vec3(0.016, 0.023, 0.044);
    vec3 nightOcean = vec3(0.028, 0.088, 0.198);
    vec3 twilightOcean = vec3(0.085, 0.30, 0.58);
    vec3 dayTinted = mix(dayTex * vec3(0.45, 0.72, 1.05), dayTex, 0.45);

    vec3 landCol = mix(nightLand, max(nightLand * 1.4, dayTinted * 0.85), upperHorizonLight * 0.82);
    vec3 oceanCol = mix(nightOcean, twilightOcean, upperHorizonLight * 0.92);
    vec3 fallbackBase = mix(vec3(0.02, 0.04, 0.09), vec3(0.06, 0.16, 0.32), oceanMask);
    vec3 litSurface = mix(fallbackBase, mix(landCol, oceanCol, oceanMask), uTexMix);

    // Subtle mountain ridge bounce near northern twilight
    litSurface += vec3(0.14, 0.34, 0.62) * pow(ndotlBump, 1.2) * landMask * upperHorizonLight * 0.35 * uTexMix;

    // Cloud shadow + luminous translucent upper-rim orbital cloud veil
    litSurface *= 1.0 - cloudShadow * upperHorizonLight * 0.28 * uTexMix;
    float cloudMask = smoothstep(0.22, 0.90, cloudDensity) * (0.28 + 0.72 * upperHorizonLight) * 0.72 * uTexMix;
    vec3 cloudCol = mix(vec3(0.14, 0.30, 0.52), vec3(0.84, 0.95, 1.0), smoothstep(-0.18, 0.42, ndotl));
    vec3 compositeSurface = mix(litSurface, cloudCol, cloudMask);

    // Ocean specular sheen catching top orbital sunrise
    vec3 halfVec = normalize(sunDir + vDir);
    float specBase = pow(max(dot(nWorld, halfVec), 0.0), 42.0);
    compositeSurface += vec3(0.55, 0.85, 1.0) * specBase * oceanMask * (1.0 - cloudDensity * 0.75) * 0.42 * uTexMix;

    // Crisp NASA Black Marble City Lights across night/twilight landmasses (Europe, Nile, Med coasts)
    float nightFactor = smoothstep(0.36, -0.18, ndotl);
    float cityIntensity = pow(cityLights, 0.92) * landMask * nightFactor * (1.0 - cloudMask * 0.58) * uTexMix;
    float twinkle = 0.92 + 0.08 * sin(uTime * 1.4 + pObj.x * 26.0 + pObj.z * 20.0);
    vec3 warmAmber = vec3(1.0, 0.68, 0.28);
    vec3 coreWhite = vec3(1.0, 0.95, 0.78);
    vec3 cityCol = mix(warmAmber, coreWhite, smoothstep(0.28, 0.85, cityLights));
    compositeSurface += cityCol * cityIntensity * twinkle * 1.85;

    // Blazing Cyan-White Upper-Horizon Rayleigh Scattering Crescent
    float ndotv = clamp(dot(nWorld, vDir), 0.0, 1.0);
    float limb = pow(1.0 - ndotv, 3.1);
    float razorLimb = pow(1.0 - ndotv, 6.8);
    float topWeight = smoothstep(-0.42, 0.78, nWorld.y) * smoothstep(-0.55, 0.52, ndotl);
    float rimIntensity = 0.14 + 0.98 * topWeight;

    vec3 deepCyan = vec3(0.16, 0.56, 0.96);
    vec3 iceCyan = vec3(0.62, 0.91, 1.0);
    vec3 whiteCore = vec3(0.95, 0.99, 1.0);
    vec3 rimCol = mix(deepCyan, iceCyan, smoothstep(0.15, 0.65, limb));
    rimCol = mix(rimCol, whiteCore, smoothstep(0.35, 0.9, razorLimb) * topWeight);

    compositeSurface += rimCol * (limb * 0.72 + razorLimb * 1.05) * rimIntensity;

    gl_FragColor = vec4(compositeSurface, 1.0);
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
    vec3 sunDir = normalize(vec3(0.05, 0.86, -0.50));

    float ndotv = dot(nWorld, vDir);
    float corona = pow(clamp(0.64 - ndotv, 0.0, 1.0), 4.1);
    float topArc = smoothstep(-0.35, 0.78, nWorld.y) * smoothstep(-0.55, 0.52, dot(nWorld, sunDir));
    float nightGlow = 0.10;

    vec3 deepHalo = vec3(0.14, 0.52, 0.94);
    vec3 brightHalo = vec3(0.68, 0.93, 1.0);
    vec3 col = mix(deepHalo, brightHalo, clamp(corona * 1.35, 0.0, 1.0));

    float alpha = corona * (nightGlow + 0.88 * topArc);
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.86));
  }
`;

const GEODESIC_VERTEX_SHADER = /* glsl */ `
  attribute float aProgress;
  attribute float aSeed;

  varying float vProgress;
  varying float vSeed;
  varying float vDepthFade;
  varying float vHorizonWeight;
  varying float vTopBoost;

  void main() {
    vProgress = aProgress;
    vSeed = aSeed;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vec3 worldNorm = normalize(mat3(modelMatrix) * normalize(position));
    vec3 viewDir = normalize(cameraPosition - worldPos.xyz);

    vec4 mvPos = viewMatrix * worldPos;
    vDepthFade = smoothstep(10.8, 4.1, -mvPos.z);
    // Emphasize silhouette dome vertices & upper hemisphere edges like satellite constellation mesh
    vHorizonWeight = 0.35 + 0.65 * pow(clamp(1.0 - abs(dot(worldNorm, viewDir)), 0.0, 1.0), 0.85);
    vTopBoost = smoothstep(-0.55, 0.85, worldNorm.y);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const GEODESIC_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uBaseOpacity;

  varying float vProgress;
  varying float vSeed;
  varying float vDepthFade;
  varying float vHorizonWeight;
  varying float vTopBoost;

  void main() {
    float wave = pow(0.5 + 0.5 * sin(vProgress * 6.28318 - uTime * 1.45 + vSeed * 18.0), 6.0);
    vec3 meshSilver = vec3(0.70, 0.84, 0.96);
    vec3 meshCyan = vec3(0.52, 0.86, 1.0);
    vec3 col = mix(meshSilver, vec3(0.95, 0.99, 1.0), wave * 0.55 + vTopBoost * 0.25);
    col = mix(col, meshCyan, 0.35);

    float signalBoost = wave * 0.22 * step(0.52, vSeed);
    float alpha = (uBaseOpacity * (0.45 + 0.55 * vHorizonWeight) * (0.58 + 0.42 * vTopBoost) + signalBoost) * vDepthFade;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.85));
  }
`;

const NODE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;

  attribute float aPhase;
  attribute float aSize;
  attribute float aBeacon;

  varying float vPulse;
  varying float vBeacon;
  varying float vDepthFade;

  void main() {
    float selfPulse = 0.62 + 0.38 * sin(uTime * 1.7 + aPhase);
    vPulse = clamp(selfPulse, 0.3, 1.0);
    vBeacon = aBeacon;

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vDepthFade = smoothstep(10.6, 4.3, -mvPosition.z);

    gl_PointSize = aSize * uPixelRatio * (0.88 + vPulse * 0.30) * (15.5 / max(-mvPosition.z, 1.0));
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const NODE_FRAGMENT_SHADER = /* glsl */ `
  varying float vPulse;
  varying float vBeacon;
  varying float vDepthFade;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    float core = smoothstep(0.14, 0.0, dist);
    float halo = exp(-dist * 7.2) * (1.0 - smoothstep(0.32, 0.5, dist));

    // Optical 4-point diffraction starburst on hero satellite constellation beacons
    float flareH = exp(-abs(uv.y) * 26.0) * exp(-abs(uv.x) * 4.5);
    float flareV = exp(-abs(uv.x) * 26.0) * exp(-abs(uv.y) * 4.5);
    float spikes = (flareH + flareV) * smoothstep(0.5, 0.05, dist) * vBeacon;

    vec3 cyanHalo = vec3(0.42, 0.84, 1.0);
    vec3 pureCore = vec3(0.97, 0.99, 1.0);
    vec3 col = mix(cyanHalo, pureCore, clamp(core + spikes * 0.65, 0.0, 1.0));

    float strength = core * 0.95 + halo * (0.38 + 0.55 * vBeacon) + spikes * 0.72;
    float alpha = strength * vPulse * (0.22 + 0.78 * vDepthFade);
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
    vec3 col = mix(vec3(0.45, 0.56, 0.72), vHeadColor, pow(vTrail, 1.5));
    gl_FragColor = vec4(col, tailAlpha * vAlpha * 0.75);
  }
`;

function hash01(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

interface GeodesicLayerResult {
  lines: THREE.LineSegments;
  lineGeo: THREE.BufferGeometry;
  lineMat: THREE.ShaderMaterial;
  nodes: THREE.Points | null;
  nodeGeo: THREE.BufferGeometry | null;
  nodeMat: THREE.ShaderMaterial | null;
}

/**
 * Builds a closed 3D triangulated geodesic constellation shell around the Earth
 * with deduplicated triangle edges, organic radial facet variance, and optional
 * starburst optical nodes at geodesic intersections.
 */
function createGeodesicConstellationLayer(
  baseRadius: number,
  detail: number,
  seedOffset: number,
  radialVariance: number,
  baseOpacity: number,
  withNodes: boolean,
  pixelRatio: number
): GeodesicLayerResult {
  const ico = new THREE.IcosahedronGeometry(baseRadius, detail);
  const posAttr = ico.attributes.position as THREE.BufferAttribute;

  const uniqueVerts: THREE.Vector3[] = [];
  const vertIndexByKey = new Map<string, number>();
  const vertSeeds: number[] = [];

  const getUniqueIdx = (x: number, y: number, z: number): number => {
    const key = `${Math.round(x * 1000)}_${Math.round(y * 1000)}_${Math.round(z * 1000)}`;
    const found = vertIndexByKey.get(key);
    if (found !== undefined) return found;

    const idx = uniqueVerts.length;
    const h = hash01(idx + seedOffset * 97.3);
    const radialMul = 1.0 + (h - 0.5) * radialVariance;
    uniqueVerts.push(new THREE.Vector3(x * radialMul, y * radialMul, z * radialMul));
    vertSeeds.push(h);
    vertIndexByKey.set(key, idx);
    return idx;
  };

  const edgeKeys = new Set<string>();
  const edges: Array<[number, number, number]> = [];
  const pushEdge = (a: number, b: number) => {
    const lo = Math.min(a, b);
    const hi = Math.max(a, b);
    const key = `${lo}_${hi}`;
    if (edgeKeys.has(key)) return;
    edgeKeys.add(key);
    edges.push([lo, hi, hash01(lo * 13.7 + hi * 7.3 + seedOffset)]);
  };

  for (let i = 0; i < posAttr.count; i += 3) {
    const a = getUniqueIdx(posAttr.getX(i), posAttr.getY(i), posAttr.getZ(i));
    const b = getUniqueIdx(posAttr.getX(i + 1), posAttr.getY(i + 1), posAttr.getZ(i + 1));
    const c = getUniqueIdx(posAttr.getX(i + 2), posAttr.getY(i + 2), posAttr.getZ(i + 2));
    pushEdge(a, b);
    pushEdge(b, c);
    pushEdge(c, a);
  }
  ico.dispose();

  const linePositions = new Float32Array(edges.length * 6);
  const lineProgress = new Float32Array(edges.length * 2);
  const lineSeeds = new Float32Array(edges.length * 2);

  for (let i = 0; i < edges.length; i++) {
    const [aIdx, bIdx, edgeSeed] = edges[i];
    const pA = uniqueVerts[aIdx];
    const pB = uniqueVerts[bIdx];

    linePositions[i * 6] = pA.x;
    linePositions[i * 6 + 1] = pA.y;
    linePositions[i * 6 + 2] = pA.z;
    linePositions[i * 6 + 3] = pB.x;
    linePositions[i * 6 + 4] = pB.y;
    linePositions[i * 6 + 5] = pB.z;

    lineProgress[i * 2] = 0.0;
    lineProgress[i * 2 + 1] = 1.0;
    lineSeeds[i * 2] = edgeSeed;
    lineSeeds[i * 2 + 1] = edgeSeed;
  }

  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
  lineGeo.setAttribute('aProgress', new THREE.BufferAttribute(lineProgress, 1));
  lineGeo.setAttribute('aSeed', new THREE.BufferAttribute(lineSeeds, 1));

  const lineMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uBaseOpacity: { value: baseOpacity },
    },
    vertexShader: GEODESIC_VERTEX_SHADER,
    fragmentShader: GEODESIC_FRAGMENT_SHADER,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const lines = new THREE.LineSegments(lineGeo, lineMat);

  let nodes: THREE.Points | null = null;
  let nodeGeo: THREE.BufferGeometry | null = null;
  let nodeMat: THREE.ShaderMaterial | null = null;

  if (withNodes) {
    const nPos = new Float32Array(uniqueVerts.length * 3);
    const nPhase = new Float32Array(uniqueVerts.length);
    const nSize = new Float32Array(uniqueVerts.length);
    const nBeacon = new Float32Array(uniqueVerts.length);

    for (let i = 0; i < uniqueVerts.length; i++) {
      const p = uniqueVerts[i];
      const h = vertSeeds[i];
      const isBeacon = h > 0.77 ? 1.0 : 0.0;

      nPos[i * 3] = p.x;
      nPos[i * 3 + 1] = p.y;
      nPos[i * 3 + 2] = p.z;
      nPhase[i] = h * 18.0 + i * 0.45;
      nBeacon[i] = isBeacon;
      nSize[i] = isBeacon > 0.5 ? 7.8 + hash01(i + 5.1) * 4.2 : 2.3 + hash01(i + 2.3) * 0.9;
    }

    nodeGeo = new THREE.BufferGeometry();
    nodeGeo.setAttribute('position', new THREE.BufferAttribute(nPos, 3));
    nodeGeo.setAttribute('aPhase', new THREE.BufferAttribute(nPhase, 1));
    nodeGeo.setAttribute('aSize', new THREE.BufferAttribute(nSize, 1));
    nodeGeo.setAttribute('aBeacon', new THREE.BufferAttribute(nBeacon, 1));

    nodeMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: pixelRatio },
      },
      vertexShader: NODE_VERTEX_SHADER,
      fragmentShader: NODE_FRAGMENT_SHADER,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    nodes = new THREE.Points(nodeGeo, nodeMat);
  }

  return { lines, lineGeo, lineMat, nodes, nodeGeo, nodeMat };
}

function createFallbackTexture(): THREE.DataTexture {
  const data = new Uint8Array([8, 18, 38, 255]);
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
    renderer.toneMappingExposure = 1.1;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 120);
    camera.position.set(0, 0, 7.8);

    const globeGroup = new THREE.Group();
    const spinPivot = new THREE.Group();
    // Tilt northern hemisphere smoothly toward camera so Europe / Med / Nile sit front-and-center below the cyan horizon
    globeGroup.rotation.z = -0.05;
    globeGroup.rotation.x = 0.34;
    spinPivot.rotation.y = 4.38;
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

    // 1. High-Orbit Night / Sunrise Earth Sphere
    const earthRadius = 2.62;
    const earthGeo = new THREE.SphereGeometry(earthRadius, 64, 64);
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
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    spinPivot.add(earthMesh);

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
        // Fallback deep-space ocean globe stays visible gracefully
      });

    // 2. Radiant Top-Horizon Atmospheric Corona
    const atmoGeo = new THREE.SphereGeometry(earthRadius * 1.135, 52, 52);
    const atmoMat = new THREE.ShaderMaterial({
      vertexShader: ATMOSPHERE_VERTEX_SHADER,
      fragmentShader: ATMOSPHERE_FRAGMENT_SHADER,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    });
    globeGroup.add(new THREE.Mesh(atmoGeo, atmoMat));

    // 3. Multi-Layer 3D Geodesic Triangulated Constellation Cage + Starburst Optical Nodes
    const geodesicOuterPivot = new THREE.Group();
    const geodesicInnerPivot = new THREE.Group();
    globeGroup.add(geodesicOuterPivot);
    globeGroup.add(geodesicInnerPivot);

    const outerCage = createGeodesicConstellationLayer(
      earthRadius * 1.185,
      3,
      1.0,
      0.048,
      0.42,
      true,
      initialDpr
    );
    geodesicOuterPivot.add(outerCage.lines);
    if (outerCage.nodes) {
      geodesicOuterPivot.add(outerCage.nodes);
    }

    const innerCage = createGeodesicConstellationLayer(
      earthRadius * 1.125,
      2,
      4.2,
      0.036,
      0.19,
      false,
      initialDpr
    );
    innerCage.lines.rotation.set(0.32, 0.55, -0.22);
    geodesicInnerPivot.add(innerCage.lines);

    // 4. Subtle Background Shooting Stars Crossing Deep Space
    const meteorCount = 3;
    const starTrailPositions = new Float32Array(meteorCount * 6);
    const starTrailEnds = new Float32Array(meteorCount * 2);
    const starTrailAlphas = new Float32Array(meteorCount * 2);
    const starTrailColors = new Float32Array(meteorCount * 6);

    const shootingStars = Array.from({ length: meteorCount }, (_, idx) => {
      const col = idx % 2 === 0 ? new THREE.Color('#bae6fd') : new THREE.Color('#ffffff');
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
          -6.2 + idx * 2.4,
          isLower ? -1.5 - idx * 0.35 : 1.7 + idx * 0.35,
          -2.6 - idx * 1.1
        ),
        dir: new THREE.Vector3(1.0, isLower ? -0.22 : -0.30, 0.12).normalize(),
        length: 1.05 + idx * 0.35,
        speed: 4.2 + idx * 1.1,
        life: 0,
        delay: idx * 1.9,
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

    // Responsive globe positioning: tracks frameRef pixel-perfectly across Desktop, Tablet & Mobile
    const targetPos = new THREE.Vector3(1.4, 0, 0);
    let targetScale = 0.72;
    let lastFocusMode = focusCenterRef.current;
    let focusTransitionFrames = 0;

    const computeResponsiveLayout = () => {
      const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
      const visH = 2 * camera.position.z * tanHalfFov;
      const visW = visH * (width / Math.max(height, 1));

      if (focusCenterRef.current) {
        targetPos.set(0, 0, 0);
        const minSide = Math.min(width, height);
        const targetRadPx = minSide * (isMobile ? 0.325 : 0.365);
        targetScale = Math.min(
          Math.max(((targetRadPx / Math.max(height, 1)) * visH) / earthRadius, 0.16),
          1.0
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
          const fitRatio = width < 768 ? 0.305 : width < 1024 ? 0.325 : 0.365;
          const worldRad = ((minDim * fitRatio) / contRect.height) * visH;
          targetPos.set(worldX, worldY, 0);
          targetScale = Math.min(Math.max(worldRad / earthRadius, 0.15), 0.96);
          return;
        }
      }

      if (width < 768) {
        targetPos.set(0, -0.78, 0);
        targetScale = 0.29;
      } else if (width < 1024) {
        targetPos.set(0, -0.58, 0);
        targetScale = 0.38;
      } else {
        targetPos.set(1.42, -0.02, 0.1);
        targetScale = 0.72;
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
        if (outerCage.nodeMat) {
          outerCage.nodeMat.uniforms.uPixelRatio.value = nextDpr;
        }
      }

      if (focusCenterRef.current !== lastFocusMode) {
        lastFocusMode = focusCenterRef.current;
        focusTransitionFrames = 22;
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
      pointerX = (e.clientX / width - 0.5) * 0.22;
      pointerY = (e.clientY / height - 0.5) * 0.14;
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
        globeGroup.position.lerp(targetPos, 0.24);
        const nextS = globeGroup.scale.x + (targetScale - globeGroup.scale.x) * 0.24;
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
      outerCage.lineMat.uniforms.uTime.value = elapsed;
      innerCage.lineMat.uniforms.uTime.value = elapsed;
      if (outerCage.nodeMat) {
        outerCage.nodeMat.uniforms.uTime.value = elapsed;
      }

      if (!prefersReducedMotion) {
        spinPivot.rotation.y = 4.38 + elapsed * 0.024;
        geodesicOuterPivot.rotation.y = -elapsed * 0.016;
        geodesicInnerPivot.rotation.y = elapsed * 0.012;

        globeGroup.rotation.y += (pointerX - globeGroup.rotation.y) * 0.035;
        globeGroup.rotation.x += (0.34 - pointerY - globeGroup.rotation.x) * 0.035;

        // Shooting stars around & behind Earth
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
          st.life += dt * 0.72;
          if (st.life >= 1) {
            st.life = 0;
            st.delay = 2.0 + Math.random() * 4.2;
            const upper = i % 2 === 0;
            st.start.set(
              -7 + Math.random() * 9,
              upper ? 1.5 + Math.random() * 1.4 : -1.4 - Math.random() * 1.3,
              -2.2 - Math.random() * 3.0
            );
            st.dir
              .set(0.85 + Math.random() * 0.4, -0.22 - Math.random() * 0.25, 0.12)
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
      outerCage.lineGeo.dispose();
      outerCage.lineMat.dispose();
      outerCage.nodeGeo?.dispose();
      outerCage.nodeMat?.dispose();
      innerCage.lineGeo.dispose();
      innerCage.lineMat.dispose();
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

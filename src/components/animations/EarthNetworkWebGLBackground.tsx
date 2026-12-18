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
 * Photorealistic Left-Lit Orbital 3D Earth Shader matching reference photography:
 * - Grazing left-horizon azure sunlight & bright arctic-blue Rayleigh limb glow
 * - Crisp daytime/twilight cloud swirl tapering smoothly across the central terminator
 * - Deep pitch-dark night oceans & continents on the right hemisphere with vivid warm
 *   golden-orange city light clusters along East Coast / Florida / Caribbean / South America.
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

    // Grazing sunlight from LEFT-BACK limb matching reference left sunlit crescent
    vec3 sunDir = normalize(vec3(-0.88, 0.22, -0.36));
    vec3 coolFillDir = normalize(vec3(-0.55, 0.15, 0.82));

    vec3 dayTex = texture2D(uDayTex, vUv).rgb;
    vec3 maskTex = texture2D(uMaskTex, vUv).rgb;
    float cityLights = texture2D(uLightsTex, vUv).r;

    vec2 cloudUv = vec2(fract(vUv.x + uTime * 0.0018), vUv.y);
    float cloudDensity = texture2D(uCloudTex, cloudUv).r;
    float cloudShadow = texture2D(
      uCloudTex,
      vec2(fract(cloudUv.x - 0.0022), clamp(cloudUv.y + 0.0018, 0.01, 0.99))
    ).r;

    float oceanMask = smoothstep(0.40, 0.84, maskTex.r);
    float landMask = 1.0 - oceanMask;

    // Height-relief bump mapping across continents
    float epsU = 0.0009765625;
    float epsV = 0.001953125;
    float hR = texture2D(uMaskTex, vec2(fract(vUv.x + epsU), vUv.y)).g;
    float hU = texture2D(uMaskTex, vec2(vUv.x, clamp(vUv.y + epsV, 0.001, 0.999))).g;
    float dHdu = (hR - maskTex.g) * landMask * 2.2;
    float dHdv = (hU - maskTex.g) * landMask * 2.2;

    vec3 upRef = abs(nWorld.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
    vec3 tangent = normalize(cross(upRef, nWorld));
    vec3 bitangent = normalize(cross(nWorld, tangent));
    vec3 bumpedNormal = normalize(nWorld - tangent * dHdu - bitangent * dHdv);

    float ndotl = dot(nWorld, sunDir);
    float ndotlBump = max(dot(bumpedNormal, sunDir), 0.0);
    float fillDiff = max(dot(bumpedNormal, coolFillDir), 0.0);

    // Sharp realistic day-to-night orbital terminator from bright left limb to dark right night
    float dayFactor = smoothstep(-0.24, 0.28, ndotl);
    float nightFactor = smoothstep(0.24, -0.14, ndotl);
    float terminatorBand = exp(-pow((ndotl + 0.03) * 5.6, 2.0));

    vec3 nightBase = mix(vec3(0.011, 0.016, 0.028), vec3(0.010, 0.022, 0.048), oceanMask);
    vec3 sunlitBase = mix(
      dayTex * vec3(0.84, 0.96, 1.12),
      mix(vec3(0.04, 0.24, 0.58), vec3(0.14, 0.52, 0.90), fillDiff) * 0.92 + dayTex * 0.35,
      oceanMask
    );
    vec3 rawSurface = mix(nightBase, sunlitBase * (0.18 + 1.25 * pow(ndotlBump, 0.85)), dayFactor);
    rawSurface += vec3(0.06, 0.28, 0.65) * fillDiff * 0.16 * (1.0 - nightFactor * 0.7);
    vec3 surface = mix(nightBase, rawSurface, uTexMix);

    // Cool azure atmospheric refraction across terminator
    surface += vec3(0.16, 0.52, 0.95) * terminatorBand * 0.16 * (1.0 - cloudDensity * 0.45) * uTexMix;

    // Wet ocean specular reflection on left twilight seas
    vec3 halfVec = normalize(sunDir + vDir);
    float spec = pow(max(dot(nWorld, halfVec), 0.0), 42.0);
    surface += vec3(0.65, 0.88, 1.0) * spec * oceanMask * (1.0 - cloudDensity * 0.75) * 0.52 * uTexMix;

    // Crisp illuminated white clouds sweeping across bright left limb -> shadowed charcoal on night side
    surface *= 1.0 - cloudShadow * dayFactor * 0.28 * uTexMix;
    float cloudLit = 0.03 + 1.32 * smoothstep(-0.22, 0.32, ndotl) + 0.14 * fillDiff;
    vec3 cloudCol = mix(vec3(0.10, 0.14, 0.22), vec3(0.96, 0.99, 1.0), smoothstep(0.04, 0.85, cloudLit)) * cloudLit;
    float cloudAlpha = smoothstep(0.20, 0.86, cloudDensity) * 0.84 * uTexMix;
    vec3 composite = mix(surface, cloudCol, cloudAlpha);

    // Crisp Golden-Orange City Lights on shadowed dark hemisphere (zero cyan wash over night side)
    float cityIntensity = pow(cityLights, 0.85) * landMask * nightFactor * (1.0 - cloudAlpha * 0.52) * uTexMix;
    float twinkle = 0.92 + 0.08 * sin(uTime * 1.4 + pObj.x * 24.0 + pObj.z * 18.0);
    vec3 deepAmber = vec3(1.0, 0.54, 0.14);
    vec3 hotGold = vec3(1.0, 0.86, 0.48);
    vec3 whiteCore = vec3(1.0, 0.97, 0.86);
    vec3 cityCol = mix(deepAmber, mix(hotGold, whiteCore, smoothstep(0.55, 0.95, cityLights)), smoothstep(0.20, 0.65, cityLights));
    composite += cityCol * cityIntensity * twinkle * 2.25;

    // Electric Azure Left-Limb Rayleigh Horizon Rim Glow
    float ndotv = clamp(dot(nWorld, vDir), 0.0, 1.0);
    float limb = pow(1.0 - ndotv, 3.2);
    float razorLimb = pow(1.0 - ndotv, 7.2);
    float leftSunWeight = smoothstep(-0.32, 0.48, ndotl);

    vec3 deepAzure = vec3(0.08, 0.38, 0.94);
    vec3 iceBlue = vec3(0.45, 0.82, 1.0);
    vec3 rimCol = mix(deepAzure, iceBlue, smoothstep(0.18, 0.78, limb));
    rimCol = mix(rimCol, vec3(0.92, 0.98, 1.0), smoothstep(0.42, 0.92, razorLimb) * leftSunWeight);

    composite += rimCol * (limb * 0.76 + razorLimb * 0.96) * (0.04 + 0.98 * leftSunWeight);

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
    vec3 sunDir = normalize(vec3(-0.88, 0.22, -0.36));

    float ndotv = dot(nWorld, vDir);
    float corona = pow(clamp(0.64 - ndotv, 0.0, 1.0), 4.0);
    float leftSunArc = smoothstep(-0.26, 0.56, dot(nWorld, sunDir));

    vec3 deepBlue = vec3(0.06, 0.36, 0.92);
    vec3 iceCyan = vec3(0.42, 0.80, 1.0);
    vec3 col = mix(deepBlue, iceCyan, clamp(corona * 1.35, 0.0, 1.0));

    float alpha = corona * (0.02 + 0.90 * leftSunArc);
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.84));
  }
`;

const POLY_EDGE_VERTEX = /* glsl */ `
  attribute float aSeed;

  varying float vSeed;
  varying float vDepthFade;
  varying float vLimbBoost;

  void main() {
    vSeed = aSeed;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vec3 worldNorm = normalize(mat3(modelMatrix) * normalize(position));
    vec3 viewDir = normalize(cameraPosition - worldPos.xyz);

    vec4 mvPos = viewMatrix * worldPos;
    vDepthFade = smoothstep(11.4, 3.8, -mvPos.z);
    vLimbBoost = 0.45 + 0.55 * pow(clamp(1.0 - abs(dot(worldNorm, viewDir)), 0.0, 1.0), 0.7);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const POLY_EDGE_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uBaseOpacity;

  varying float vSeed;
  varying float vDepthFade;
  varying float vLimbBoost;

  void main() {
    float shimmer = 0.75 + 0.25 * sin(uTime * 1.2 + vSeed * 24.0);
    vec3 coldSilver = vec3(0.76, 0.84, 0.94);
    vec3 crispWhite = vec3(0.95, 0.98, 1.0);
    vec3 col = mix(coldSilver, crispWhite, step(0.6, vSeed) * 0.65);

    float alpha = uBaseOpacity * vLimbBoost * shimmer * vDepthFade;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.62));
  }
`;

const POLY_NODE_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;

  attribute float aPhase;
  attribute float aSize;

  varying float vPulse;
  varying float vDepthFade;

  void main() {
    vPulse = clamp(0.68 + 0.32 * sin(uTime * 1.7 + aPhase), 0.35, 1.0);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vDepthFade = smoothstep(11.2, 3.8, -mvPos.z);

    gl_PointSize = aSize * uPixelRatio * (0.9 + vPulse * 0.25) * (15.0 / max(-mvPos.z, 1.0));
    gl_Position = projectionMatrix * mvPos;
  }
`;

const POLY_NODE_FRAGMENT = /* glsl */ `
  varying float vPulse;
  varying float vDepthFade;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    float core = smoothstep(0.18, 0.0, dist);
    float halo = exp(-dist * 7.8) * (1.0 - smoothstep(0.32, 0.5, dist));
    vec3 col = mix(vec3(0.78, 0.88, 1.0), vec3(1.0), core * 0.9);

    float alpha = (core * 0.96 + halo * 0.55) * vPulse * (0.20 + 0.80 * vDepthFade);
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
    vec3 col = mix(vec3(0.65, 0.65, 0.68), vHeadColor, pow(vTrail, 1.4));
    gl_FragColor = vec4(col, tailAlpha * vAlpha * 0.84);
  }
`;

function hash01(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * Builds crisp straight-edged faceted 3D polyhedral triangulated shells with pinpoint
 * vertex intersections & subtle telemetry micro-dot clusters matching reference image.
 */
function buildPolyhedralWireframeCage(
  baseRadius: number,
  detail: number,
  seedOffset: number,
  radialVariance: number,
  baseOpacity: number,
  pixelRatio: number,
  nodeSize: number
) {
  const ico = new THREE.IcosahedronGeometry(baseRadius, detail);
  const posAttr = ico.attributes.position as THREE.BufferAttribute;

  const uniqueVerts: THREE.Vector3[] = [];
  const vertByKey = new Map<string, number>();
  const vertSeeds: number[] = [];

  const getVertIdx = (x: number, y: number, z: number) => {
    const key = `${Math.round(x * 1000)}_${Math.round(y * 1000)}_${Math.round(z * 1000)}`;
    const existing = vertByKey.get(key);
    if (existing !== undefined) return existing;

    const idx = uniqueVerts.length;
    const h = hash01(idx + seedOffset * 91.7);
    const jitter = 1.0 + (h - 0.5) * radialVariance;
    uniqueVerts.push(new THREE.Vector3(x * jitter, y * jitter, z * jitter));
    vertSeeds.push(h);
    vertByKey.set(key, idx);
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
    edges.push([lo, hi, hash01(lo * 11.3 + hi * 5.7 + seedOffset)]);
  };

  for (let i = 0; i < posAttr.count; i += 3) {
    const a = getVertIdx(posAttr.getX(i), posAttr.getY(i), posAttr.getZ(i));
    const b = getVertIdx(posAttr.getX(i + 1), posAttr.getY(i + 1), posAttr.getZ(i + 1));
    const c = getVertIdx(posAttr.getX(i + 2), posAttr.getY(i + 2), posAttr.getZ(i + 2));
    pushEdge(a, b);
    pushEdge(b, c);
    pushEdge(c, a);
  }
  ico.dispose();

  const linePositions = new Float32Array(edges.length * 6);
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
    lineSeeds[i * 2] = edgeSeed;
    lineSeeds[i * 2 + 1] = edgeSeed;
  }

  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
  lineGeo.setAttribute('aSeed', new THREE.BufferAttribute(lineSeeds, 1));

  const lineMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uBaseOpacity: { value: baseOpacity },
    },
    vertexShader: POLY_EDGE_VERTEX,
    fragmentShader: POLY_EDGE_FRAGMENT,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const lines = new THREE.LineSegments(lineGeo, lineMat);

  // Vertex pinpoint dots + miniature floating micro-tag ticks offset right next to nodes
  const extraMicroCount = Math.floor(uniqueVerts.length * 0.45);
  const totalPts = uniqueVerts.length + extraMicroCount * 2;
  const nPos = new Float32Array(totalPts * 3);
  const nPhase = new Float32Array(totalPts);
  const nSize = new Float32Array(totalPts);

  for (let i = 0; i < uniqueVerts.length; i++) {
    const p = uniqueVerts[i];
    nPos[i * 3] = p.x;
    nPos[i * 3 + 1] = p.y;
    nPos[i * 3 + 2] = p.z;
    nPhase[i] = vertSeeds[i] * 16.0 + i * 0.35;
    nSize[i] = nodeSize + (vertSeeds[i] > 0.72 ? 1.5 : 0.0);
  }

  let ptr = uniqueVerts.length;
  for (let i = 0; i < uniqueVerts.length && ptr + 1 < totalPts; i += 2) {
    const p = uniqueVerts[i];
    const h = hash01(i * 21.1 + seedOffset);
    nPos[ptr * 3] = p.x + 0.045;
    nPos[ptr * 3 + 1] = p.y + 0.025;
    nPos[ptr * 3 + 2] = p.z + 0.015;
    nPhase[ptr] = h * 12.0;
    nSize[ptr] = 1.25;
    ptr++;

    nPos[ptr * 3] = p.x + 0.075;
    nPos[ptr * 3 + 1] = p.y + 0.025;
    nPos[ptr * 3 + 2] = p.z + 0.015;
    nPhase[ptr] = h * 12.0;
    nSize[ptr] = 1.1;
    ptr++;
  }

  const nodeGeo = new THREE.BufferGeometry();
  nodeGeo.setAttribute('position', new THREE.BufferAttribute(nPos, 3));
  nodeGeo.setAttribute('aPhase', new THREE.BufferAttribute(nPhase, 1));
  nodeGeo.setAttribute('aSize', new THREE.BufferAttribute(nSize, 1));

  const nodeMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
    },
    vertexShader: POLY_NODE_VERTEX,
    fragmentShader: POLY_NODE_FRAGMENT,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const nodes = new THREE.Points(nodeGeo, nodeMat);

  return { lines, lineGeo, lineMat, nodes, nodeGeo, nodeMat };
}

function createFallbackTexture(): THREE.DataTexture {
  const data = new Uint8Array([8, 16, 36, 255]);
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
    // Tilt and align US East Coast / Florida / Gulf / Atlantic / South America day-night sweep
    globeGroup.rotation.z = -0.10;
    globeGroup.rotation.x = 0.24;
    spinPivot.rotation.y = 6.02;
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

    // 1. Photorealistic Left-Crescent 3D Earth Sphere (zero inner glowing circle)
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
        // Fallback deep-space globe stays visible gracefully
      });

    // 2. Crisp Left-Lit Azure Rayleigh Atmospheric Halo
    const atmoGeo = new THREE.SphereGeometry(earthRadius * 1.088, 56, 56);
    const atmoMat = new THREE.ShaderMaterial({
      vertexShader: ATMOSPHERE_VERTEX_SHADER,
      fragmentShader: ATMOSPHERE_FRAGMENT_SHADER,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    });
    globeGroup.add(new THREE.Mesh(atmoGeo, atmoMat));

    // 3. Multi-Layer Faceted 3D Polyhedral Spider-Web Mesh + Fine Micro-Node Glints
    const meshPivotA = new THREE.Group();
    const meshPivotB = new THREE.Group();
    globeGroup.add(meshPivotA);
    globeGroup.add(meshPivotB);

    const innerMesh = buildPolyhedralWireframeCage(
      earthRadius * 1.135,
      3,
      1.0,
      0.14,
      0.28,
      initialDpr,
      2.4
    );
    meshPivotA.add(innerMesh.lines);
    meshPivotA.add(innerMesh.nodes);

    const outerMesh = buildPolyhedralWireframeCage(
      earthRadius * 1.21,
      2,
      4.7,
      0.18,
      0.19,
      initialDpr,
      2.8
    );
    meshPivotB.rotation.set(0.28, 0.46, -0.18);
    meshPivotB.add(outerMesh.lines);
    meshPivotB.add(outerMesh.nodes);

    // 4. Companion Normal-Speed Shooting Stars Across Deep Black Space
    const meteorCount = 3;
    const starTrailPositions = new Float32Array(meteorCount * 6);
    const starTrailEnds = new Float32Array(meteorCount * 2);
    const starTrailAlphas = new Float32Array(meteorCount * 2);
    const starTrailColors = new Float32Array(meteorCount * 6);

    const shootingStars = Array.from({ length: meteorCount }, (_, idx) => {
      const col = idx % 2 === 0 ? new THREE.Color('#ffffff') : new THREE.Color('#fde047');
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
        const targetRadPx = minSide * (isMobile ? 0.38 : 0.415);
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
          const fitRatio = width < 768 ? 0.365 : width < 1024 ? 0.39 : 0.425;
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
        const nextDpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.75);
        camera.aspect = width / Math.max(height, 1);
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(nextDpr);
        renderer.setSize(width, height, false);
        innerMesh.nodeMat.uniforms.uPixelRatio.value = nextDpr;
        outerMesh.nodeMat.uniforms.uPixelRatio.value = nextDpr;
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
      // Re-render immediately after renderer.setSize so canvas never flashes blank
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

      if (texReadyAt > 0 && earthMat.uniforms.uTexMix.value < 1) {
        earthMat.uniforms.uTexMix.value = Math.min(1, (now - texReadyAt) / 380);
      }

      const elapsed = clock.getElapsedTime();
      const dt = Math.min(elapsed - prevElapsed, 0.05);
      prevElapsed = elapsed;

      earthMat.uniforms.uTime.value = elapsed;
      innerMesh.lineMat.uniforms.uTime.value = elapsed;
      innerMesh.nodeMat.uniforms.uTime.value = elapsed;
      outerMesh.lineMat.uniforms.uTime.value = elapsed;
      outerMesh.nodeMat.uniforms.uTime.value = elapsed;

      if (!prefersReducedMotion) {
        spinPivot.rotation.y = 6.02 + elapsed * 0.016;
        meshPivotA.rotation.y = -elapsed * 0.012;
        meshPivotB.rotation.y = elapsed * 0.009;

        globeGroup.rotation.y += (pointerX - globeGroup.rotation.y) * 0.035;
        globeGroup.rotation.x += (0.24 - pointerY - globeGroup.rotation.x) * 0.035;

        // Normal-speed shooting stars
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
      window.removeEventListener('scroll', checkHeroInView);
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
      innerMesh.lineGeo.dispose();
      innerMesh.lineMat.dispose();
      innerMesh.nodeGeo.dispose();
      innerMesh.nodeMat.dispose();
      outerMesh.lineGeo.dispose();
      outerMesh.lineMat.dispose();
      outerMesh.nodeGeo.dispose();
      outerMesh.nodeMat.dispose();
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

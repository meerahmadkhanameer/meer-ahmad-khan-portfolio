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
 * Photorealistic Space-Grade Planetary Shader:
 * - Samples 2K real-world Earth biomes/oceans, relief bump normals, ocean specular mask,
 *   drifting swirling clouds (+ cloud shadow projection), and crisp Black Marble city lights.
 * - Physically inspired day-to-night solar terminator + twilight refraction + Rayleigh limb glow.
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
    vec3 sunDir = normalize(vec3(0.76, 0.34, 0.55));

    // Sample high-res textures (with graceful deep-space fallback during async decode)
    vec3 dayTex = texture2D(uDayTex, vUv).rgb;
    vec3 maskTex = texture2D(uMaskTex, vUv).rgb;
    float cityLights = texture2D(uLightsTex, vUv).r;

    // Independent cloud drift over rotating crust
    vec2 cloudUv = vec2(fract(vUv.x + uTime * 0.0022), vUv.y);
    float cloudDensity = texture2D(uCloudTex, cloudUv).r;
    float cloudShadow = texture2D(
      uCloudTex,
      vec2(fract(cloudUv.x - 0.0025), clamp(cloudUv.y + 0.0018, 0.01, 0.99))
    ).r;

    float oceanMask = maskTex.r;
    float landMask = maskTex.b;

    // Terrain relief finite-difference bump mapping for realistic mountain shadows
    float epsU = 0.0009765625;
    float epsV = 0.001953125;
    float hR = texture2D(uMaskTex, vec2(fract(vUv.x + epsU), vUv.y)).g;
    float hU = texture2D(uMaskTex, vec2(vUv.x, clamp(vUv.y + epsV, 0.001, 0.999))).g;
    float dHdu = (hR - maskTex.g) * landMask * 1.9;
    float dHdv = (hU - maskTex.g) * landMask * 1.9;

    vec3 upRef = abs(nWorld.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
    vec3 tangent = normalize(cross(upRef, nWorld));
    vec3 bitangent = normalize(cross(nWorld, tangent));
    vec3 bumpedNormal = normalize(nWorld - tangent * dHdu - bitangent * dHdv);

    float ndotl = dot(nWorld, sunDir);
    float ndotlBump = max(dot(bumpedNormal, sunDir), 0.0);

    // Smooth twilight solar terminator transition
    float dayFactor = smoothstep(-0.14, 0.24, ndotl);
    float nightFactor = smoothstep(0.10, -0.22, ndotl);
    float terminatorBand = exp(-pow((ndotl + 0.025) * 6.2, 2.0));

    // Sunlit diffuse + subtle ambient starlight on dark hemisphere
    vec3 fallbackDay = vec3(0.03, 0.07, 0.16);
    vec3 albedo = mix(fallbackDay, dayTex, uTexMix);
    vec3 litSurface = albedo * (0.038 + 1.18 * pow(ndotlBump, 0.92) * dayFactor);

    // Subtle warm sunset atmospheric scatter along solar terminator edge
    litSurface += vec3(0.75, 0.34, 0.12) * terminatorBand * 0.14 * (1.0 - cloudDensity * 0.5) * uTexMix;

    // Cloud shadow on crust beneath thick weather systems
    litSurface *= 1.0 - cloudShadow * dayFactor * 0.28 * uTexMix;

    // Realistic ocean sun specular glint (strictly over liquid ocean & weakened by clouds)
    vec3 halfVec = normalize(sunDir + vDir);
    float specBase = pow(max(dot(nWorld, halfVec), 0.0), 72.0);
    float oceanGlint = specBase * oceanMask * smoothstep(0.0, 0.35, ndotl) * (1.0 - cloudDensity * 0.8) * 0.52 * uTexMix;
    litSurface += vec3(0.95, 0.92, 0.86) * oceanGlint;

    // Drifting sunlit clouds + cool moonlight cloud silhouettes near terminator
    vec3 cloudColor = vec3(0.96, 0.98, 1.0) * (0.03 + 1.12 * smoothstep(-0.08, 0.38, ndotl));
    cloudColor += vec3(0.75, 0.42, 0.22) * terminatorBand * 0.24;
    float cloudAlpha = smoothstep(0.18, 0.88, cloudDensity) * 0.82 * uTexMix;
    vec3 compositeSurface = mix(litSurface, cloudColor, cloudAlpha);

    // Crisp Nocturnal City Lights on dark side (warm incandescent amber -> white-gold cores)
    float cityGlow = pow(cityLights, 1.15) * nightFactor * (1.0 - cloudAlpha * 0.72) * uTexMix;
    float subtleShimmer = 0.90 + 0.10 * sin(uTime * 1.4 + pObj.x * 24.0 + pObj.z * 18.0);
    vec3 warmSodium = vec3(1.0, 0.64, 0.24);
    vec3 crispIncandescent = vec3(1.0, 0.91, 0.68);
    vec3 cityColor = mix(warmSodium, crispIncandescent, smoothstep(0.35, 0.9, cityLights));
    compositeSurface += cityColor * cityGlow * subtleShimmer * 1.65;

    // Physical Rayleigh Atmospheric Horizon Scattering (concentrated on sunlit limb)
    float ndotv = clamp(dot(nWorld, vDir), 0.0, 1.0);
    float limb = pow(1.0 - ndotv, 4.2);
    float razorLimb = pow(1.0 - ndotv, 7.8);
    float sunLimbWeight = smoothstep(-0.34, 0.58, ndotl);
    float airglowFloor = 0.10;
    vec3 rayleighDeep = vec3(0.12, 0.42, 0.88);
    vec3 rayleighBright = vec3(0.56, 0.84, 1.0);
    vec3 limbCol = mix(rayleighDeep, rayleighBright, limb);
    compositeSurface += limbCol * (limb * 0.72 + razorLimb * 0.58) * (airglowFloor + 0.95 * sunLimbWeight);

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
    vec3 sunDir = normalize(vec3(0.76, 0.34, 0.55));

    float ndotv = dot(nWorld, vDir);
    float corona = pow(clamp(0.60 - ndotv, 0.0, 1.0), 4.8);
    float sunSide = smoothstep(-0.32, 0.62, dot(nWorld, sunDir));
    float nightAirglow = 0.08;

    vec3 deepAir = vec3(0.10, 0.38, 0.85);
    vec3 brightAir = vec3(0.54, 0.84, 1.0);
    vec3 col = mix(deepAir, brightAir, clamp(corona * 1.25, 0.0, 1.0));

    float alpha = corona * (nightAirglow + 0.72 * sunSide);
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.72));
  }
`;

const ORBIT_RING_VERTEX = /* glsl */ `
  attribute float aAngle;
  varying float vAngle;
  varying float vDepth;

  void main() {
    vAngle = aAngle;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vDepth = -mvPos.z;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const ORBIT_RING_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uPhaseOffset;
  uniform vec3 uColor;
  varying float vAngle;
  varying float vDepth;

  void main() {
    float depthFade = smoothstep(10.5, 4.4, vDepth);
    float pulse = pow(0.5 + 0.5 * sin(vAngle * 2.0 - uTime * 1.15 + uPhaseOffset), 4.0);
    float alpha = (0.045 + pulse * 0.24) * (0.35 + 0.65 * depthFade);
    vec3 col = mix(uColor, vec3(1.0, 0.96, 0.86), pulse * 0.65);
    gl_FragColor = vec4(col, alpha);
  }
`;

const ARC_VERTEX_SHADER = /* glsl */ `
  attribute float aProgress;
  attribute float aPhase;
  varying float vProgress;
  varying float vPhase;
  varying float vDepth;

  void main() {
    vProgress = aProgress;
    vPhase = aPhase;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vDepth = -mvPos.z;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const ARC_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  varying float vProgress;
  varying float vPhase;
  varying float vDepth;

  void main() {
    float depthFade = smoothstep(10.5, 4.6, vDepth);
    float wave = pow(0.5 + 0.5 * sin(vProgress * 6.28318 - uTime * 1.65 + vPhase), 6.0);
    float archMask = sin(vProgress * 3.14159265);
    vec3 slate = vec3(0.52, 0.66, 0.86);
    vec3 gold = vec3(0.98, 0.82, 0.26);
    vec3 col = mix(slate, gold, wave);
    float alpha = archMask * (0.06 + wave * 0.42) * (0.32 + 0.68 * depthFade);
    gl_FragColor = vec4(col, alpha);
  }
`;

const NODE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;

  attribute float aPhase;
  attribute float aSize;

  varying float vPulse;
  varying float vWarm;
  varying float vDepthFade;

  void main() {
    float selfPulse = 0.55 + 0.45 * sin(uTime * 1.9 + aPhase);
    vPulse = clamp(selfPulse, 0.22, 1.0);
    vWarm = fract(aPhase * 0.43);

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vDepthFade = smoothstep(10.8, 4.4, -mvPosition.z);

    gl_PointSize = aSize * uPixelRatio * (0.85 + vPulse * 0.35) * (15.5 / max(-mvPosition.z, 1.0));
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const NODE_FRAGMENT_SHADER = /* glsl */ `
  varying float vPulse;
  varying float vWarm;
  varying float vDepthFade;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;

    float core = smoothstep(0.18, 0.0, dist);
    float halo = pow(clamp(1.0 - dist * 2.0, 0.0, 1.0), 3.4);

    vec3 coolSilver = vec3(0.74, 0.86, 1.0);
    vec3 warmGold = vec3(0.99, 0.82, 0.28);
    vec3 baseCol = mix(coolSilver, warmGold, step(0.62, vWarm));
    vec3 col = mix(baseCol, vec3(1.0), core * 0.85);

    float alpha = (halo * 0.45 + core * 0.92) * vPulse * (0.28 + 0.72 * vDepthFade);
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
    vec3 col = mix(vec3(0.45, 0.48, 0.55), vHeadColor, pow(vTrail, 1.5));
    gl_FragColor = vec4(col, tailAlpha * vAlpha * 0.9);
  }
`;

function latLonToVec3(latDeg: number, lonDeg: number, radius: number): THREE.Vector3 {
  const phi = (90 - latDeg) * (Math.PI / 180);
  const theta = (lonDeg + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

function createOrbitRing(
  radius: number,
  tiltX: number,
  tiltZ: number,
  color: THREE.Color,
  phaseOffset: number
) {
  const segments = 144;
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
      uPhaseOffset: { value: phaseOffset },
      uColor: { value: color },
    },
    vertexShader: ORBIT_RING_VERTEX,
    fragmentShader: ORBIT_RING_FRAGMENT,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const line = new THREE.Line(geo, mat);
  line.rotation.set(tiltX, 0, tiltZ);
  return { line, geo, mat };
}

// Major global engineering connectivity arcs (lat, lon)
const NETWORK_HUBS: Array<[number, number]> = [
  [31.52, 74.35],   // Lahore
  [25.20, 55.27],   // Dubai
  [51.51, -0.13],   // London
  [40.71, -74.01],  // New York
  [37.77, -122.42], // San Francisco
  [35.69, 139.69],  // Tokyo
  [1.35, 103.82],   // Singapore
  [-33.87, 151.21], // Sydney
  [-23.55, -46.63], // Sao Paulo
  [30.04, 31.24],   // Cairo
  [-26.20, 28.04],  // Johannesburg
  [50.11, 8.68],    // Frankfurt
];

const HUB_PAIRS: Array<[number, number]> = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6],
  [6, 0], [6, 7], [2, 11], [11, 9], [9, 1], [9, 10],
  [3, 8], [8, 2],
];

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
    // Tilt planet cleanly on Earth's orbital obliquity (~21 deg) so northern continents & oceans sweep gracefully
    globeGroup.rotation.z = -0.22;
    globeGroup.rotation.x = 0.24;
    // Start facing Europe / Mediterranean / Middle East / Indus / Arabian Sea crescent
    spinPivot.rotation.y = 4.05;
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

    // 1. Photorealistic Real-Earth Sphere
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
        // Fallback blue-space globe stays visible gracefully
      });

    // 2. Natural Rayleigh Atmospheric Halo
    const atmoGeo = new THREE.SphereGeometry(earthRadius * 1.078, 48, 48);
    const atmoMat = new THREE.ShaderMaterial({
      vertexShader: ATMOSPHERE_VERTEX_SHADER,
      fragmentShader: ATMOSPHERE_FRAGMENT_SHADER,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    });
    globeGroup.add(new THREE.Mesh(atmoGeo, atmoMat));

    // 3. Three Sleek Circular Orbital Telemetry Tracks (Smooth high-segment circles)
    const orbitRings = [
      createOrbitRing(earthRadius * 1.12, 0.38, 0.28, new THREE.Color('#60a5fa'), 0.0),
      createOrbitRing(earthRadius * 1.15, -0.45, -0.35, new THREE.Color('#facc15'), 2.1),
      createOrbitRing(earthRadius * 1.18, 0.72, -0.18, new THREE.Color('#94a3b8'), 4.2),
    ];
    orbitRings.forEach((r) => globeGroup.add(r.line));

    // 4. Curved Spherical Global Network Arcs between Tech Cities (on spinPivot so arcs match continents!)
    const arcRadius = earthRadius * 1.015;
    const segmentsPerArc = 42;
    const arcTotalVerts = HUB_PAIRS.length * segmentsPerArc * 2;
    const arcPositions = new Float32Array(arcTotalVerts * 3);
    const arcProgress = new Float32Array(arcTotalVerts);
    const arcPhases = new Float32Array(arcTotalVerts);

    const arcCurves: Array<{ points: THREE.Vector3[]; speed: number; progress: number }> = [];
    let aPtr = 0;

    HUB_PAIRS.forEach(([idxA, idxB], pairIdx) => {
      const [latA, lonA] = NETWORK_HUBS[idxA];
      const [latB, lonB] = NETWORK_HUBS[idxB];
      const vA = latLonToVec3(latA, lonA, arcRadius);
      const vB = latLonToVec3(latB, lonB, arcRadius);
      const chordDist = vA.distanceTo(vB);
      const lift = arcRadius + Math.min(0.42, chordDist * 0.14);

      const samplePts: THREE.Vector3[] = [];
      for (let i = 0; i <= segmentsPerArc; i++) {
        const t = i / segmentsPerArc;
        const p = new THREE.Vector3().lerpVectors(vA, vB, t).normalize();
        const arch = Math.sin(t * Math.PI);
        p.multiplyScalar(arcRadius + (lift - arcRadius) * arch);
        samplePts.push(p);
      }

      arcCurves.push({
        points: samplePts,
        progress: (pairIdx * 0.21) % 1,
        speed: 0.18 + (pairIdx % 4) * 0.055,
      });

      const phase = pairIdx * 0.85;
      for (let i = 0; i < segmentsPerArc; i++) {
        const p0 = samplePts[i];
        const p1 = samplePts[i + 1];
        arcPositions[aPtr * 3] = p0.x;
        arcPositions[aPtr * 3 + 1] = p0.y;
        arcPositions[aPtr * 3 + 2] = p0.z;
        arcProgress[aPtr] = i / segmentsPerArc;
        arcPhases[aPtr] = phase;
        aPtr++;

        arcPositions[aPtr * 3] = p1.x;
        arcPositions[aPtr * 3 + 1] = p1.y;
        arcPositions[aPtr * 3 + 2] = p1.z;
        arcProgress[aPtr] = (i + 1) / segmentsPerArc;
        arcPhases[aPtr] = phase;
        aPtr++;
      }
    });

    const arcsGeo = new THREE.BufferGeometry();
    arcsGeo.setAttribute('position', new THREE.BufferAttribute(arcPositions, 3));
    arcsGeo.setAttribute('aProgress', new THREE.BufferAttribute(arcProgress, 1));
    arcsGeo.setAttribute('aPhase', new THREE.BufferAttribute(arcPhases, 1));
    const arcsMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: ARC_VERTEX_SHADER,
      fragmentShader: ARC_FRAGMENT_SHADER,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    spinPivot.add(new THREE.LineSegments(arcsGeo, arcsMat));

    // 5. Shared Pinpoint Nodes for Hubs + Optical Packets Gliding Along Network Arcs
    const sharedNodeMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: initialDpr },
      },
      vertexShader: NODE_VERTEX_SHADER,
      fragmentShader: NODE_FRAGMENT_SHADER,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const hubPos = new Float32Array(NETWORK_HUBS.length * 3);
    const hubPhase = new Float32Array(NETWORK_HUBS.length);
    const hubSize = new Float32Array(NETWORK_HUBS.length);
    NETWORK_HUBS.forEach(([lat, lon], idx) => {
      const v = latLonToVec3(lat, lon, earthRadius * 1.016);
      hubPos[idx * 3] = v.x;
      hubPos[idx * 3 + 1] = v.y;
      hubPos[idx * 3 + 2] = v.z;
      hubPhase[idx] = idx * 0.9;
      hubSize[idx] = 2.6 + (idx % 3) * 0.6;
    });
    const hubsGeo = new THREE.BufferGeometry();
    hubsGeo.setAttribute('position', new THREE.BufferAttribute(hubPos, 3));
    hubsGeo.setAttribute('aPhase', new THREE.BufferAttribute(hubPhase, 1));
    hubsGeo.setAttribute('aSize', new THREE.BufferAttribute(hubSize, 1));
    spinPivot.add(new THREE.Points(hubsGeo, sharedNodeMat));

    const packetPos = new Float32Array(arcCurves.length * 3);
    const packetPhase = new Float32Array(arcCurves.length);
    const packetSize = new Float32Array(arcCurves.length);
    arcCurves.forEach((_, idx) => {
      packetPhase[idx] = idx * 1.3;
      packetSize[idx] = 2.8;
    });
    const packetGeo = new THREE.BufferGeometry();
    packetGeo.setAttribute('position', new THREE.BufferAttribute(packetPos, 3));
    packetGeo.setAttribute('aPhase', new THREE.BufferAttribute(packetPhase, 1));
    packetGeo.setAttribute('aSize', new THREE.BufferAttribute(packetSize, 1));
    spinPivot.add(new THREE.Points(packetGeo, sharedNodeMat));

    // 6. Real-Time 3D Shooting Stars Crossing Deep Space Around Earth
    const meteorCount = 4;
    const starTrailPositions = new Float32Array(meteorCount * 6);
    const starTrailEnds = new Float32Array(meteorCount * 2);
    const starTrailAlphas = new Float32Array(meteorCount * 2);
    const starTrailColors = new Float32Array(meteorCount * 6);

    const shootingStars = Array.from({ length: meteorCount }, (_, idx) => {
      const col = idx % 2 === 0 ? new THREE.Color('#fef08a') : new THREE.Color('#ffffff');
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
          -6.2 + idx * 2.2,
          isLower ? -1.4 - (idx % 3) * 0.55 : 1.5 + (idx % 3) * 0.45,
          -2.2 - (idx % 3) * 1.2
        ),
        dir: new THREE.Vector3(1.0, isLower ? -0.22 : -0.32, 0.14).normalize(),
        length: 1.15 + (idx % 3) * 0.45,
        speed: 4.4 + (idx % 3) * 1.2,
        life: 0,
        delay: idx * 1.6,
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
    let targetScale = 0.78;
    let lastFocusMode = focusCenterRef.current;
    let focusTransitionFrames = 0;

    const computeResponsiveLayout = () => {
      const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
      const visH = 2 * camera.position.z * tanHalfFov;
      const visW = visH * (width / Math.max(height, 1));

      if (focusCenterRef.current) {
        targetPos.set(0, 0, 0);
        const minSide = Math.min(width, height);
        const targetRadPx = minSide * (isMobile ? 0.36 : 0.4);
        targetScale = Math.min(
          Math.max(((targetRadPx / Math.max(height, 1)) * visH) / earthRadius, 0.16),
          1.1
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
          const fitRatio = width < 768 ? 0.34 : width < 1024 ? 0.35 : 0.44;
          const worldRad = ((minDim * fitRatio) / contRect.height) * visH;
          targetPos.set(worldX, worldY, 0);
          targetScale = Math.min(Math.max(worldRad / earthRadius, 0.16), 1.05);
          return;
        }
      }

      if (width < 768) {
        targetPos.set(0, -0.78, 0);
        targetScale = 0.32;
      } else if (width < 1024) {
        targetPos.set(0, -0.58, 0);
        targetScale = 0.42;
      } else {
        targetPos.set(1.42, -0.02, 0.1);
        targetScale = 0.78;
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
        sharedNodeMat.uniforms.uPixelRatio.value = nextDpr;
      }

      if (focusCenterRef.current !== lastFocusMode) {
        lastFocusMode = focusCenterRef.current;
        focusTransitionFrames = 36;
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
        globeGroup.position.lerp(targetPos, 0.16);
        const nextS = globeGroup.scale.x + (targetScale - globeGroup.scale.x) * 0.16;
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
      arcsMat.uniforms.uTime.value = elapsed;
      sharedNodeMat.uniforms.uTime.value = elapsed;
      for (let i = 0; i < orbitRings.length; i++) {
        orbitRings[i].mat.uniforms.uTime.value = elapsed;
      }

      if (!prefersReducedMotion) {
        spinPivot.rotation.y = 4.05 + elapsed * 0.036;
        orbitRings[0].line.rotation.y = elapsed * 0.03;
        orbitRings[1].line.rotation.y = -elapsed * 0.025;
        orbitRings[2].line.rotation.y = elapsed * 0.02;

        globeGroup.rotation.y += (pointerX - globeGroup.rotation.y) * 0.035;
        globeGroup.rotation.x += (0.24 - pointerY - globeGroup.rotation.x) * 0.035;

        // Animate optical telemetry packets smoothly along real great-circle curves
        const pAttr = packetGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < arcCurves.length; i++) {
          const arc = arcCurves[i];
          arc.progress += arc.speed * dt;
          if (arc.progress >= 1) arc.progress -= 1;

          const fIdx = arc.progress * (arc.points.length - 1);
          const idx0 = Math.floor(fIdx);
          const idx1 = Math.min(idx0 + 1, arc.points.length - 1);
          tempVec.lerpVectors(arc.points[idx0], arc.points[idx1], fIdx - idx0);
          pAttr.setXYZ(i, tempVec.x, tempVec.y, tempVec.z);
        }
        pAttr.needsUpdate = true;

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
      orbitRings.forEach((r) => {
        r.geo.dispose();
        r.mat.dispose();
      });
      arcsGeo.dispose();
      arcsMat.dispose();
      hubsGeo.dispose();
      packetGeo.dispose();
      sharedNodeMat.dispose();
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

import { RefObject, useEffect, useRef } from 'react';
import * as THREE from 'three';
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
 * Physically Inspired Sculpted Technology Earth Shader:
 * - Deep charcoal-obsidian oceans with broad metallic/GGX studio specular falloff
 * - Sculpted silver-white & graphite mineral continental relief with micro-crystalline facets
 * - Luminous warm amber/gold city clusters + intricate sparkling golden coastal shorelines
 * - Subtle continental micro-dot infrastructure lattice and crisp platinum Fresnel horizon
 */
const EARTH_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uTexMix;
  uniform sampler2D uDayTex;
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

    // 3-point celestial studio lighting rig (top-left key + front-right silver fill sculpting Africa/Europe)
    vec3 keyDir = normalize(vec3(-0.56, 0.58, 0.58));
    vec3 fillDir = normalize(vec3(0.84, 0.34, 0.42));

    vec3 dayTex = texture2D(uDayTex, vUv).rgb;
    vec3 maskTex = texture2D(uMaskTex, vUv).rgb;
    float cityLights = texture2D(uLightsTex, vUv).r;

    float oceanMask = smoothstep(0.40, 0.84, maskTex.r);
    float landMask = 1.0 - oceanMask;

    // Multi-texel topographic finite-difference + crystalline mountain facets for sculpted 3D relief
    float epsU = 0.0011;
    float epsV = 0.0022;
    vec3 maskR = texture2D(uMaskTex, vec2(fract(vUv.x + epsU), vUv.y)).rgb;
    vec3 maskU = texture2D(uMaskTex, vec2(vUv.x, clamp(vUv.y + epsV, 0.001, 0.999))).rgb;

    float elev = clamp((maskTex.g - 0.40) / 0.42, 0.0, 1.0);
    float crystalA = sin(pObj.x * 165.0 + pObj.z * 145.0) * cos(pObj.y * 170.0 - pObj.x * 110.0);
    float crystalB = sin(pObj.y * 215.0 - pObj.z * 195.0) * cos(pObj.x * 135.0 + pObj.y * 150.0);

    float dHdu = ((maskR.g - maskTex.g) * 7.2 + crystalA * (0.058 + elev * 0.105)) * landMask;
    float dHdv = ((maskU.g - maskTex.g) * 7.2 + crystalB * (0.058 + elev * 0.105)) * landMask;

    vec3 upRef = abs(nWorld.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
    vec3 tangent = normalize(cross(upRef, nWorld));
    vec3 bitangent = normalize(cross(nWorld, tangent));
    vec3 bumpedNormal = normalize(nWorld - tangent * dHdu - bitangent * dHdv);

    float ndotlSmooth = dot(nWorld, keyDir);
    float ndotlKey = max(dot(bumpedNormal, keyDir), 0.0);
    float ndotlFill = max(dot(bumpedNormal, fillDir), 0.0);

    // 1. Sleek Charcoal-Obsidian Oceans with GGX-inspired Satin Studio Specular Reflection
    vec3 oceanDark = vec3(0.020, 0.024, 0.032);
    vec3 oceanMid = vec3(0.068, 0.080, 0.102);
    float basinGrad = clamp(0.18 + 0.82 * smoothstep(-0.35, 0.85, ndotlSmooth), 0.0, 1.0);
    vec3 oceanCol = mix(oceanDark, oceanMid, basinGrad);

    vec3 halfVec = normalize(keyDir + vDir);
    float ndoth = max(dot(nWorld, halfVec), 0.0);
    float oceanBroadSheen = pow(ndoth, 16.0) * 0.14;
    float oceanTightSpec = pow(ndoth, 78.0) * 0.19;
    oceanCol += vec3(0.76, 0.82, 0.90) * (oceanBroadSheen + oceanTightSpec);

    // Subtle deep orbital bathymetry grid shimmer on lit oceans
    float oceanLattice =
      smoothstep(0.92, 1.0, sin(pObj.y * 92.0) * cos(atan(pObj.x, pObj.z) * 140.0));
    oceanCol += vec3(0.18, 0.22, 0.28) * oceanLattice * basinGrad * 0.18;

    // 2. Sculptural Silver-White & Graphite Continents (high contrast mineral terrain)
    float texLuma = dot(dayTex, vec3(0.299, 0.587, 0.114));
    float highLatFrost = smoothstep(0.32, 0.86, abs(pObj.y));
    float mineralAlbedo = clamp(0.24 + texLuma * 0.58 + elev * 0.42 + highLatFrost * 0.28, 0.14, 1.0);

    float ridgeLit = smoothstep(0.02, 0.88, ndotlKey * 0.92 + ndotlFill * 0.38 + elev * 0.30);
    float cavityAO = mix(0.56, 1.08, smoothstep(0.05, 0.65, elev + abs(crystalA) * 0.24));
    vec3 landShadow = vec3(0.085, 0.098, 0.118);
    vec3 landMid = vec3(0.46, 0.51, 0.58);
    vec3 landHighlight = vec3(0.97, 0.98, 1.0);

    vec3 landCol = mix(landShadow, landMid, smoothstep(0.0, 0.48, ridgeLit));
    landCol = mix(landCol, landHighlight, smoothstep(0.40, 0.95, ridgeLit * mineralAlbedo));
    landCol += vec3(0.68, 0.74, 0.82) * pow(ndotlFill, 1.2) * 0.42 * mineralAlbedo;
    landCol *= cavityAO;

    // Delicate silver-white technology micro-dot matrix embedded across landmass surfaces
    float dotU = fract(vUv.x * 520.0) - 0.5;
    float dotV = fract(vUv.y * 260.0) - 0.5;
    float landDot = smoothstep(0.24, 0.06, length(vec2(dotU, dotV)));
    landCol = mix(landCol, vec3(0.96, 0.98, 1.0), landDot * 0.18 * (0.35 + 0.65 * ridgeLit));

    vec3 rawSurface = mix(landCol, oceanCol, oceanMask);
    vec3 surface = mix(oceanDark, rawSurface, uTexMix);

    // 3. Illuminated Warm Golden-Amber Coastlines & Concentrated Urban Light Hubs
    float edgeDelta =
      (abs(smoothstep(0.40, 0.84, maskR.r) - oceanMask) +
       abs(smoothstep(0.40, 0.84, maskU.r) - oceanMask)) * 2.2;
    float coastGlow = clamp(edgeDelta + smoothstep(0.22, 0.65, maskTex.b) * landMask * 0.42, 0.0, 1.0);
    float sparkleMask = smoothstep(0.15, 0.92, sin(pObj.x * 74.0 + pObj.z * 62.0) * cos(pObj.y * 82.0));
    float twilightBoost = 0.42 + 0.78 * smoothstep(0.42, -0.35, ndotlSmooth);

    float cityIntensity = pow(cityLights, 0.74) * landMask * (0.58 + 0.68 * twilightBoost) * uTexMix;
    float coastSpark = coastGlow * (0.28 + 0.72 * sparkleMask) * (0.35 + 0.65 * twilightBoost) * uTexMix;
    float twinkle = 0.90 + 0.10 * sin(uTime * 1.55 + pObj.x * 26.0 + pObj.z * 21.0);

    vec3 deepAmber = vec3(1.0, 0.52, 0.12);
    vec3 warmGold = vec3(1.0, 0.79, 0.34);
    vec3 whiteCore = vec3(1.0, 0.96, 0.85);
    vec3 cityCol = mix(deepAmber, mix(warmGold, whiteCore, smoothstep(0.52, 0.95, cityLights)), smoothstep(0.18, 0.62, cityLights));

    surface += cityCol * cityIntensity * twinkle * 2.55;
    surface += mix(deepAmber, warmGold, sparkleMask) * coastSpark * 0.88;

    // 4. Photographic Cool Silver-Platinum Fresnel Atmospheric Horizon Rim (non-cartoon)
    float ndotv = clamp(dot(nWorld, vDir), 0.0, 1.0);
    float rimSoft = pow(1.0 - ndotv, 3.0);
    float rimRazor = pow(1.0 - ndotv, 6.8);
    float keyWeight = smoothstep(-0.45, 0.65, ndotlSmooth);

    vec3 slateRim = vec3(0.42, 0.49, 0.60);
    vec3 platinumRim = vec3(0.86, 0.91, 0.98);
    vec3 limbTint = mix(slateRim, platinumRim, smoothstep(0.25, 0.82, keyWeight));
    limbTint = mix(limbTint, vec3(1.0, 0.88, 0.64), smoothstep(0.55, 0.98, rimRazor) * keyWeight * 0.22);

    surface += limbTint * (rimSoft * 0.52 + rimRazor * 0.78) * (0.28 + 0.72 * keyWeight);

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
  uniform sampler2D uCloudTex;

  varying vec3 vNormalWorld;
  varying vec3 vViewDir;
  varying vec2 vUv;

  void main() {
    vec3 nWorld = normalize(vNormalWorld);
    vec3 vDir = normalize(vViewDir);
    vec3 keyDir = normalize(vec3(-0.56, 0.58, 0.58));

    float density = texture2D(uCloudTex, vUv).r;
    float ndotl = dot(nWorld, keyDir);
    float light = 0.14 + 0.86 * smoothstep(-0.35, 0.75, ndotl);
    float ndotv = clamp(dot(nWorld, vDir), 0.0, 1.0);
    float limbFade = smoothstep(0.02, 0.36, ndotv);

    float wispAlpha = smoothstep(0.32, 0.88, density) * 0.20 * light * limbFade * uTexMix;
    vec3 wispCol = mix(vec3(0.42, 0.48, 0.58), vec3(0.90, 0.94, 0.98), light);

    gl_FragColor = vec4(wispCol, wispAlpha);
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
    float corona = pow(clamp(0.62 - ndotv, 0.0, 1.0), 4.2);
    float keyArc = smoothstep(-0.42, 0.65, dot(nWorld, keyDir));

    vec3 slateGlow = vec3(0.36, 0.42, 0.54);
    vec3 silverGlow = vec3(0.84, 0.88, 0.96);
    vec3 col = mix(slateGlow, silverGlow, clamp(corona * 1.4, 0.0, 1.0));

    float alpha = corona * (0.14 + 0.58 * keyArc);
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.58));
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
    gl_FragColor = vec4(col, tailAlpha * vAlpha * 0.82);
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
    const initialDpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.85);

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

    // 1. Sculpted PBR-Inspired Dark Charcoal Ocean + Silver Continent + Gold Coastlines Sphere
    const earthRadius = 2.72;
    const sphereSegs = isMobile ? 54 : 72;
    const earthGeo = new THREE.SphereGeometry(earthRadius, sphereSegs, sphereSegs);
    const earthMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uTexMix: { value: 0 },
        uDayTex: { value: fallbackTex },
        uMaskTex: { value: fallbackTex },
        uLightsTex: { value: fallbackTex },
      },
      vertexShader: EARTH_VERTEX_SHADER,
      fragmentShader: EARTH_FRAGMENT_SHADER,
    });
    spinPivot.add(new THREE.Mesh(earthGeo, earthMat));

    // 2. Subtle Independent Rotating Silver-Wisp Cloud Sphere (Parallax Over Oceans)
    const cloudGeo = new THREE.SphereGeometry(earthRadius * 1.012, sphereSegs, sphereSegs);
    const cloudMat = new THREE.ShaderMaterial({
      uniforms: {
        uTexMix: { value: 0 },
        uCloudTex: { value: fallbackTex },
      },
      vertexShader: CLOUD_VERTEX_SHADER,
      fragmentShader: CLOUD_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
    });
    cloudPivot.add(new THREE.Mesh(cloudGeo, cloudMat));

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
        cloudMat.uniforms.uCloudTex.value = cloudTex;
        texReadyAt = performance.now();
      })
      .catch(() => {
        // Fallback sculpted charcoal sphere remains visible cleanly
      });

    // 3. Soft Volumetric Silver-Slate Atmospheric Halo
    const atmoGeo = new THREE.SphereGeometry(earthRadius * 1.084, 52, 52);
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

    // 6. Subtle Companion Shooting Stars Across Deep Black Space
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
        const nextDpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.85);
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
        const mixVal = Math.min(1, (now - texReadyAt) / 380);
        earthMat.uniforms.uTexMix.value = mixVal;
        cloudMat.uniforms.uTexMix.value = mixVal;
      }

      const elapsed = clock.getElapsedTime();
      const dt = Math.min(elapsed - prevElapsed, 0.05);
      prevElapsed = elapsed;

      earthMat.uniforms.uTime.value = elapsed;
      geoNetwork.arcMat.uniforms.uTime.value = elapsed;
      geoNetwork.packetMat.uniforms.uTime.value = elapsed;
      geoNetwork.hubMat.uniforms.uTime.value = elapsed;
      innerFiligree.lineMat.uniforms.uTime.value = elapsed;
      innerFiligree.nodeMat.uniforms.uTime.value = elapsed;
      outerFiligree.lineMat.uniforms.uTime.value = elapsed;
      outerFiligree.nodeMat.uniforms.uTime.value = elapsed;

      if (!prefersReducedMotion) {
        // Multi-speed rotational parallax: planet + drifting cloud shell + outer filigree shells
        spinPivot.rotation.y = 5.04 + elapsed * 0.015;
        cloudPivot.rotation.y = 5.04 + elapsed * 0.0195;
        shellPivotA.rotation.y = -elapsed * 0.009;
        shellPivotB.rotation.y = elapsed * 0.007;

        globeGroup.rotation.y += (pointerX - globeGroup.rotation.y) * 0.035;
        globeGroup.rotation.x += (0.24 - pointerY - globeGroup.rotation.x) * 0.035;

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
          sPosAttr.setXYZ(
            i * 2,
            headX - st.dir.x * st.length,
            headY - st.dir.y * st.length,
            headZ - st.dir.z * st.length
          );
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

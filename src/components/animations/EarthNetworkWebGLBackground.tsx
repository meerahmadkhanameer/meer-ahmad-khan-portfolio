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
 * Clean Cinematic Realistic 3D Earth Shader (Grid-Free / Wireframe-Free):
 * - Detailed real continents, mountain relief shadows, dark deep-sapphire oceans,
 *   drifting wispy clouds across the sunlit upper horizon, vivid golden city lights
 *   (USA, Canada, UK, Europe & global hubs), and natural sapphire-blue atmospheric glow.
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

    // Sun positioned above northern horizon for cinematic sunrise-to-night sweep
    vec3 sunDir = normalize(vec3(-0.18, 0.80, -0.57));

    vec3 dayTex = texture2D(uDayTex, vUv).rgb;
    vec3 maskTex = texture2D(uMaskTex, vUv).rgb;
    float cityLights = texture2D(uLightsTex, vUv).r;

    vec2 cloudUv = vec2(fract(vUv.x + uTime * 0.0014), vUv.y);
    float cloudDensity = texture2D(uCloudTex, cloudUv).r;
    float cloudShadow = texture2D(
      uCloudTex,
      vec2(fract(cloudUv.x - 0.0020), clamp(cloudUv.y + 0.0014, 0.01, 0.99))
    ).r;

    float oceanMask = smoothstep(0.35, 0.85, maskTex.r);
    float landMask = 1.0 - oceanMask;

    // Terrain relief normals from packed mask (G = dH/du, B = dH/dv centered at 0.5)
    float dHdu = (maskTex.g - 0.5) * 2.0 * landMask * 1.45;
    float dHdv = (maskTex.b - 0.5) * 2.0 * landMask * 1.45;
    vec3 upRef = abs(nWorld.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
    vec3 tangent = normalize(cross(upRef, nWorld));
    vec3 bitangent = normalize(cross(nWorld, tangent));
    vec3 bumpedNormal = normalize(nWorld - tangent * dHdu - bitangent * dHdv);

    float ndotl = dot(nWorld, sunDir);
    float ndotlBump = max(dot(bumpedNormal, sunDir), 0.0);
    float dayFactor = smoothstep(-0.28, 0.36, ndotl);
    float twilightBand = exp(-pow((ndotl + 0.04) * 5.2, 2.0));

    // Detailed real continents in deep cinematic orbital tones & rich dark sapphire oceans
    vec3 nightLandCol = vec3(0.014, 0.024, 0.048);
    vec3 sunlitLandCol = dayTex * vec3(0.76, 0.90, 1.10);
    vec3 landSurface = mix(nightLandCol, sunlitLandCol * (0.14 + 1.12 * pow(ndotlBump, 0.88)), dayFactor);

    vec3 deepNightOcean = vec3(0.008, 0.020, 0.056);
    vec3 sunlitOcean = mix(vec3(0.022, 0.088, 0.21), dayTex * vec3(0.65, 0.94, 1.25), 0.45);
    vec3 oceanSurface = mix(deepNightOcean, sunlitOcean, dayFactor * 0.92);

    vec3 fallbackEarth = mix(vec3(0.015, 0.030, 0.065), vec3(0.010, 0.028, 0.075), oceanMask);
    vec3 surface = mix(fallbackEarth, mix(landSurface, oceanSurface, oceanMask), uTexMix);

    // Subtle twilight blue refraction near terminator
    surface += vec3(0.14, 0.38, 0.82) * twilightBand * 0.14 * uTexMix;

    // Subtle delicate oceanic-shoreline luminescence (clean & grid-free subtle tech feel)
    float shorelineLuminance = smoothstep(0.22, 0.50, maskTex.r) * (1.0 - smoothstep(0.50, 0.82, maskTex.r));
    surface += vec3(0.20, 0.68, 0.98) * shorelineLuminance * (0.14 + 0.16 * dayFactor) * uTexMix;

    // Realistic ocean specular reflection along upper sunlit seas
    vec3 halfVec = normalize(sunDir + vDir);
    float spec = pow(max(dot(nWorld, halfVec), 0.0), 46.0);
    surface += vec3(0.55, 0.82, 1.0) * spec * oceanMask * (1.0 - cloudDensity * 0.8) * 0.44 * uTexMix;

    // Translucent orbital clouds catching northern sunlight
    surface *= 1.0 - cloudShadow * dayFactor * 0.26 * uTexMix;
    float cloudAlpha = smoothstep(0.24, 0.88, cloudDensity) * (0.14 + 0.86 * smoothstep(-0.24, 0.42, ndotl)) * 0.72 * uTexMix;
    vec3 cloudColor = mix(vec3(0.08, 0.18, 0.34), vec3(0.86, 0.94, 1.0), smoothstep(-0.18, 0.45, ndotl));
    vec3 composite = mix(surface, cloudColor, cloudAlpha);

    // Crisp warm golden-white city lights across USA, Canada, UK, Europe & global night zones
    float nightMask = smoothstep(0.42, -0.16, ndotl);
    float cityGlow = pow(cityLights, 0.86) * landMask * nightMask * (1.0 - cloudAlpha * 0.56) * uTexMix;
    float shimmer = 0.92 + 0.08 * sin(uTime * 1.4 + pObj.x * 24.0 + pObj.z * 18.0);
    vec3 warmAmber = vec3(1.0, 0.66, 0.24);
    vec3 whiteCore = vec3(1.0, 0.95, 0.76);
    vec3 cityCol = mix(warmAmber, whiteCore, smoothstep(0.28, 0.82, cityLights));
    composite += cityCol * cityGlow * shimmer * 1.95;

    // Natural Sapphire-Cyan Atmospheric Horizon Scattering
    float ndotv = clamp(dot(nWorld, vDir), 0.0, 1.0);
    float limb = pow(1.0 - ndotv, 3.3);
    float razorLimb = pow(1.0 - ndotv, 7.0);
    float topSunWeight = smoothstep(-0.42, 0.74, nWorld.y) * smoothstep(-0.48, 0.48, ndotl);

    vec3 deepSapphire = vec3(0.10, 0.40, 0.90);
    vec3 skyCyan = vec3(0.50, 0.84, 1.0);
    vec3 atmosCol = mix(deepSapphire, skyCyan, smoothstep(0.18, 0.78, limb));
    atmosCol = mix(atmosCol, vec3(0.92, 0.98, 1.0), smoothstep(0.42, 0.92, razorLimb) * topSunWeight);

    composite += atmosCol * (limb * 0.74 + razorLimb * 0.86) * (0.14 + 0.90 * topSunWeight);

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
    vec3 sunDir = normalize(vec3(-0.18, 0.80, -0.57));

    float ndotv = dot(nWorld, vDir);
    float corona = pow(clamp(0.64 - ndotv, 0.0, 1.0), 4.2);
    float topArc = smoothstep(-0.36, 0.76, nWorld.y) * smoothstep(-0.52, 0.52, dot(nWorld, sunDir));

    vec3 outerBlue = vec3(0.12, 0.46, 0.94);
    vec3 brightCyan = vec3(0.54, 0.88, 1.0);
    vec3 col = mix(outerBlue, brightCyan, clamp(corona * 1.32, 0.0, 1.0));

    float alpha = corona * (0.12 + 0.84 * topArc);
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.78));
  }
`;

// Subtle Glowing Location Markers (no lines/grids) for Nextcollab Clients (USA, Canada, UK & Europe)
const CLIENT_BEACON_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;

  attribute float aPhase;
  attribute float aSize;
  attribute float aHero;

  varying float vPulse;
  varying float vHero;
  varying float vVisible;

  void main() {
    vPulse = clamp(0.65 + 0.35 * sin(uTime * 1.8 + aPhase), 0.35, 1.0);
    vHero = aHero;

    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vec3 worldNorm = normalize(mat3(modelMatrix) * normalize(position));
    vec3 viewDir = normalize(cameraPosition - worldPos.xyz);
    // Show markers smoothly only on viewer-facing side of the globe
    vVisible = smoothstep(-0.08, 0.28, dot(worldNorm, viewDir));

    vec4 mvPosition = viewMatrix * worldPos;
    gl_PointSize = aSize * uPixelRatio * (0.9 + vPulse * 0.28) * (16.2 / max(-mvPosition.z, 1.0));
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const CLIENT_BEACON_FRAGMENT = /* glsl */ `
  varying float vPulse;
  varying float vHero;
  varying float vVisible;

  void main() {
    if (vVisible <= 0.01) discard;
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    float core = smoothstep(0.14, 0.0, dist);
    float halo = exp(-dist * 7.8) * (1.0 - smoothstep(0.32, 0.5, dist));

    // Delicate optional horizontal optical flare on featured hub (matching second reference image glow)
    float anamorphicFlare = exp(-abs(uv.y) * 26.0) * exp(-abs(uv.x) * 3.8) * smoothstep(0.5, 0.04, dist) * vHero;
    float vertSpike = exp(-abs(uv.x) * 24.0) * exp(-abs(uv.y) * 5.2) * smoothstep(0.5, 0.05, dist) * vHero;

    vec3 glowGold = vec3(1.0, 0.84, 0.32);
    vec3 skyCyan = vec3(0.45, 0.86, 1.0);
    vec3 baseCol = mix(glowGold, skyCyan, 0.35);
    vec3 col = mix(baseCol, vec3(1.0, 0.99, 0.95), clamp(core + anamorphicFlare * 0.75, 0.0, 1.0));

    float alpha = (core * 0.96 + halo * 0.48 + (anamorphicFlare * 0.72 + vertSpike * 0.45)) * vPulse * vVisible;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
  }
`;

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

const BOLIDE_HEAD_VERTEX = /* glsl */ `
  uniform float uPixelRatio;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = 18.0 * uPixelRatio * (16.0 / max(-mvPosition.z, 1.0));
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const BOLIDE_HEAD_FRAGMENT = /* glsl */ `
  uniform float uFade;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    float core = smoothstep(0.16, 0.0, dist);
    float halo = exp(-dist * 7.2) * (1.0 - smoothstep(0.32, 0.5, dist));
    float flareH = exp(-abs(uv.y) * 22.0) * exp(-abs(uv.x) * 4.2);
    float flareV = exp(-abs(uv.x) * 22.0) * exp(-abs(uv.y) * 4.2);
    float spikes = (flareH + flareV) * smoothstep(0.5, 0.06, dist);

    vec3 col = mix(vec3(0.42, 0.88, 1.0), vec3(1.0, 0.99, 0.95), clamp(core + spikes * 0.75, 0.0, 1.0));
    float alpha = (core * 0.98 + halo * 0.85 + spikes * 0.78) * uFade;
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

function latLonToVec3(latDeg: number, lonDeg: number, radius: number): THREE.Vector3 {
  const phi = (90 - latDeg) * (Math.PI / 180);
  const theta = (lonDeg + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

// Nextcollab client presence locations (USA, Canada, UK, European hubs — no connecting lines)
const CLIENT_LOCATIONS: Array<{ lat: number; lon: number; size: number; hero: number }> = [
  // USA
  { lat: 40.71, lon: -74.01, size: 7.8, hero: 1 },   // New York (hero flare)
  { lat: 37.77, lon: -122.42, size: 5.2, hero: 0 },  // San Francisco
  { lat: 41.88, lon: -87.63, size: 4.6, hero: 0 },   // Chicago
  { lat: 30.27, lon: -97.74, size: 4.4, hero: 0 },   // Austin
  { lat: 34.05, lon: -118.24, size: 4.8, hero: 0 },  // Los Angeles
  // Canada
  { lat: 43.65, lon: -79.38, size: 5.6, hero: 0 },   // Toronto
  { lat: 49.28, lon: -123.12, size: 4.8, hero: 0 },  // Vancouver
  { lat: 45.50, lon: -73.57, size: 4.5, hero: 0 },   // Montreal
  // United Kingdom
  { lat: 51.51, lon: -0.13, size: 7.6, hero: 1 },    // London (hero flare)
  { lat: 53.48, lon: -2.24, size: 4.5, hero: 0 },    // Manchester
  // Germany, France, Netherlands & Europe
  { lat: 52.52, lon: 13.40, size: 5.8, hero: 0 },    // Berlin
  { lat: 48.14, lon: 11.58, size: 4.6, hero: 0 },    // Munich
  { lat: 50.11, lon: 8.68, size: 4.6, hero: 0 },     // Frankfurt
  { lat: 48.86, lon: 2.35, size: 5.6, hero: 0 },     // Paris
  { lat: 52.37, lon: 4.90, size: 5.4, hero: 0 },     // Amsterdam
  { lat: 47.37, lon: 8.54, size: 4.8, hero: 0 },     // Zurich
  { lat: 59.33, lon: 18.07, size: 4.6, hero: 0 },    // Stockholm
  { lat: 53.35, lon: -6.26, size: 4.5, hero: 0 },    // Dublin
  { lat: 40.42, lon: -3.70, size: 4.6, hero: 0 },    // Madrid
  { lat: 45.46, lon: 9.19, size: 4.6, hero: 0 },     // Milan
];

function createFallbackTexture(): THREE.DataTexture {
  const data = new Uint8Array([8, 20, 44, 255]);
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
    // Tilt northern hemisphere smoothly so North America, UK, and Europe shine across the front horizon
    globeGroup.rotation.z = -0.07;
    globeGroup.rotation.x = 0.28;
    spinPivot.rotation.y = 5.42;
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

    // 1. Clean Photorealistic 3D Earth Sphere (zero grid lines, zero wireframes)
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
        // Fallback deep-space globe stays visible cleanly
      });

    // 2. Natural Sapphire-Cyan Outer Atmospheric Limb Corona
    const atmoGeo = new THREE.SphereGeometry(earthRadius * 1.095, 56, 56);
    const atmoMat = new THREE.ShaderMaterial({
      vertexShader: ATMOSPHERE_VERTEX_SHADER,
      fragmentShader: ATMOSPHERE_FRAGMENT_SHADER,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    });
    globeGroup.add(new THREE.Mesh(atmoGeo, atmoMat));

    // 3. Subtle Glowing Location Indicators (USA, Canada, UK & Europe — no lines or grids)
    const beaconPos = new Float32Array(CLIENT_LOCATIONS.length * 3);
    const beaconPhase = new Float32Array(CLIENT_LOCATIONS.length);
    const beaconSize = new Float32Array(CLIENT_LOCATIONS.length);
    const beaconHero = new Float32Array(CLIENT_LOCATIONS.length);

    CLIENT_LOCATIONS.forEach((loc, idx) => {
      const p = latLonToVec3(loc.lat, loc.lon, earthRadius * 1.008);
      beaconPos[idx * 3] = p.x;
      beaconPos[idx * 3 + 1] = p.y;
      beaconPos[idx * 3 + 2] = p.z;
      beaconPhase[idx] = idx * 0.85;
      beaconSize[idx] = loc.size;
      beaconHero[idx] = loc.hero;
    });

    const beaconsGeo = new THREE.BufferGeometry();
    beaconsGeo.setAttribute('position', new THREE.BufferAttribute(beaconPos, 3));
    beaconsGeo.setAttribute('aPhase', new THREE.BufferAttribute(beaconPhase, 1));
    beaconsGeo.setAttribute('aSize', new THREE.BufferAttribute(beaconSize, 1));
    beaconsGeo.setAttribute('aHero', new THREE.BufferAttribute(beaconHero, 1));

    const beaconsMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: initialDpr },
      },
      vertexShader: CLIENT_BEACON_VERTEX,
      fragmentShader: CLIENT_BEACON_FRAGMENT,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    spinPivot.add(new THREE.Points(beaconsGeo, beaconsMat));

    // 4. Signature ONE BIG Grazing Near-Earth Shooting Star + Head Starburst Flare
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

    const bolideHeadGeo = new THREE.BufferGeometry();
    bolideHeadGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3), 3));
    const bolideHeadMat = new THREE.ShaderMaterial({
      uniforms: {
        uFade: { value: 0 },
        uPixelRatio: { value: initialDpr },
      },
      vertexShader: BOLIDE_HEAD_VERTEX,
      fragmentShader: BOLIDE_HEAD_FRAGMENT,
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

    // 5. Three Normal-Speed Near-Space Companion Shooting Stars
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
          const fitRatio = width < 768 ? 0.405 : width < 1024 ? 0.43 : 0.468;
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
        beaconsMat.uniforms.uPixelRatio.value = nextDpr;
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
      beaconsMat.uniforms.uTime.value = elapsed;

      if (!prefersReducedMotion) {
        spinPivot.rotation.y = 5.42 + elapsed * 0.024;
        globeGroup.rotation.y += (pointerX - globeGroup.rotation.y) * 0.035;
        globeGroup.rotation.x += (0.28 - pointerY - globeGroup.rotation.x) * 0.035;

        // Animate BIG Grazing Near-Earth Shooting Star at calm natural pace (~2.9s arc)
        if (bolideDelay > 0) {
          bolideDelay -= dt;
          bolideMat.uniforms.uFade.value = 0;
          bolideHeadMat.uniforms.uFade.value = 0;
          bolideHeadPoints.visible = false;
        } else {
          bolideLife += dt * 0.34;
          if (bolideLife >= 1) {
            bolideLife = 0;
            bolideDelay = 2.4;
            bolidePassIndex += 1;
            bolideMat.uniforms.uFade.value = 0;
            bolideHeadMat.uniforms.uFade.value = 0;
            bolideHeadPoints.visible = false;
          } else {
            bolideHeadPoints.visible = true;
            const curve = bolidePassIndex % 2 === 0 ? bolideCurve : bolideCurveAlt;
            const fade = Math.pow(Math.sin(bolideLife * Math.PI), 0.72);
            bolideMat.uniforms.uFade.value = fade;
            bolideHeadMat.uniforms.uFade.value = fade;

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

        // Normal-speed companion shooting stars across deep space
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
      beaconsGeo.dispose();
      beaconsMat.dispose();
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

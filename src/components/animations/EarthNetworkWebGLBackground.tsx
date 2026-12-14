import { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface EarthNetworkWebGLBackgroundProps {
  className?: string;
  interactive?: boolean;
}

const EARTH_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vPositionObj;
  varying vec3 vViewDir;

  void main() {
    vPositionObj = normalize(position);
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

/**
 * Lightweight GPU Earth Fragment Shader:
 * Reads pre-computed chunked RGBA DataTexture (continents, relief, city lights, clouds)
 * using zero runtime procedural noise functions for silky 60fps mobile & desktop performance.
 */
const EARTH_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform sampler2D uEarthMap;

  varying vec3 vNormalWorld;
  varying vec3 vPositionObj;
  varying vec3 vViewDir;

  void main() {
    vec3 p = normalize(vPositionObj);
    vec3 nWorld = normalize(vNormalWorld);
    vec3 vDir = normalize(vViewDir);
    vec3 sunDir = normalize(vec3(0.28, 0.78, 0.56));

    float u = atan(p.z, p.x) * 0.15915494309 + 0.5;
    float v = asin(clamp(p.y, -1.0, 1.0)) * 0.31830988618 + 0.5;

    vec4 baked = texture2D(uEarthMap, vec2(u, v));
    float landMask = baked.r;
    float landElevation = baked.g;
    float staticLights = baked.b;
    float coastShelf = smoothstep(0.55, 0.0, abs(landMask - 0.35)) * (1.0 - smoothstep(0.6, 0.95, landMask));

    vec3 deepOcean = vec3(0.009, 0.016, 0.034);
    vec3 coastalOcean = vec3(0.016, 0.034, 0.068);
    vec3 oceanCol = mix(deepOcean, coastalOcean, coastShelf * 0.8);

    vec3 lowLand = vec3(0.022, 0.028, 0.042);
    vec3 mountainLand = vec3(0.048, 0.056, 0.075);
    vec3 landCol = mix(lowLand, mountainLand, landElevation);

    vec3 baseSurface = mix(oceanCol, landCol, landMask);

    // Sunlit orbital terminator grazing light + ocean specular glint
    float diffuse = max(dot(nWorld, sunDir), 0.0);
    baseSurface += vec3(0.04, 0.09, 0.18) * pow(diffuse, 1.4) * 0.65;

    vec3 halfVec = normalize(sunDir + vDir);
    float oceanSpec = pow(max(dot(nWorld, halfVec), 0.0), 64.0) * (1.0 - landMask);
    baseSurface += vec3(0.65, 0.82, 0.98) * oceanSpec * 0.24;

    // Dual-layer drifting atmospheric clouds via cheap texture offsets
    float cloudMacro = texture2D(uEarthMap, vec2(u + uTime * 0.004, v)).a;
    float cloudMicro = texture2D(
      uEarthMap,
      vec2(u * 1.8 - uTime * 0.006, clamp(v * 1.15 - 0.07, 0.02, 0.98))
    ).a;
    float cloudDensity = smoothstep(0.36, 0.78, cloudMacro * 0.65 + cloudMicro * 0.38) * (0.08 + 0.19 * diffuse);
    baseSurface = mix(baseSurface, vec3(0.58, 0.70, 0.84), cloudDensity);

    // Subtle animated nocturnal urban lights
    float subtleTwinkle = 0.86 + 0.14 * sin(uTime * 1.7 + p.x * 26.0 + p.y * 19.0);
    vec3 incandescentWarm = vec3(0.98, 0.86, 0.58);
    vec3 crispSilverLight = vec3(0.99, 0.97, 0.90);
    vec3 cityCol = mix(incandescentWarm, crispSilverLight, smoothstep(0.35, 0.9, staticLights));
    baseSurface += cityCol * staticLights * subtleTwinkle * 1.45;

    // Subtle planetary telemetry wave
    float waveBand = smoothstep(0.91, 1.0, sin(p.x * 4.0 + p.y * 2.6 - uTime * 1.05));
    baseSurface += vec3(0.85, 0.88, 0.95) * waveBand * 0.045;

    // Physical Rayleigh atmosphere limb scattering
    float ndotv = clamp(dot(nWorld, vDir), 0.0, 1.0);
    float outerFresnel = pow(1.0 - ndotv, 4.0);
    float razorRim = pow(1.0 - ndotv, 8.2);
    float rimPulse = 0.94 + 0.06 * sin(uTime * 0.95 + p.x * 1.6);
    vec3 airScatter = mix(vec3(0.16, 0.44, 0.82), vec3(0.56, 0.82, 0.98), outerFresnel);
    airScatter = mix(airScatter, vec3(0.94, 0.97, 1.0), razorRim * 0.8);
    baseSurface += airScatter * (outerFresnel * 0.85 + razorRim * 0.65) * rimPulse;

    gl_FragColor = vec4(baseSurface, 1.0);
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
  uniform float uTime;

  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  void main() {
    float ndotv = dot(normalize(vNormalWorld), normalize(vViewDir));
    float corona = pow(clamp(0.61 - ndotv, 0.0, 1.0), 4.4);
    float crest = smoothstep(-0.22, 0.92, vNormalWorld.y * 0.72 + vNormalWorld.z * 0.28);
    float shimmer = 0.93 + 0.07 * sin(uTime * 0.9 + vNormalWorld.x * 2.4);

    vec3 deepAir = vec3(0.14, 0.40, 0.80);
    vec3 highAir = vec3(0.54, 0.80, 0.96);
    vec3 softWhite = vec3(0.94, 0.96, 1.0);

    vec3 color = mix(deepAir, highAir, clamp(corona * 1.2, 0.0, 1.0));
    color = mix(color, softWhite, pow(corona, 2.3) * 0.68);

    float alpha = corona * (0.30 + 0.60 * crest) * shimmer;
    gl_FragColor = vec4(color, clamp(alpha, 0.0, 0.78));
  }
`;

const NETWORK_LINE_VERTEX = /* glsl */ `
  varying vec3 vLocalPos;
  varying float vViewDepth;

  void main() {
    vLocalPos = normalize(position);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewDepth = -mvPos.z;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const NETWORK_LINE_FRAGMENT = /* glsl */ `
  uniform float uTime;
  varying vec3 vLocalPos;
  varying float vViewDepth;

  void main() {
    float depthFade = smoothstep(10.8, 4.4, vViewDepth);

    float wave1 = smoothstep(0.76, 1.0, sin(vLocalPos.x * 3.4 + vLocalPos.y * 2.5 - uTime * 1.15));
    float wave2 = smoothstep(0.78, 1.0, sin(vLocalPos.z * 3.5 - vLocalPos.y * 2.6 + uTime * 0.9));

    vec3 subtleSilver = vec3(0.68, 0.74, 0.84);
    vec3 subtleYellow = vec3(0.98, 0.82, 0.24);
    vec3 cleanWhite = vec3(0.96, 0.97, 0.99);

    vec3 col = mix(subtleSilver, cleanWhite, wave1 * 0.75);
    col = mix(col, subtleYellow, wave2 * 0.55);

    float alpha = (0.09 + wave1 * 0.24 + wave2 * 0.18) * (0.32 + 0.68 * depthFade);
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
    vec3 normPos = normalize(position);
    float wave = smoothstep(0.62, 1.0, sin(normPos.x * 3.4 + normPos.y * 2.5 - uTime * 1.15));
    float selfPulse = 0.55 + 0.45 * sin(uTime * 1.8 + aPhase);
    vPulse = clamp(selfPulse * 0.55 + wave * 0.75, 0.18, 1.12);
    vWarm = fract(aPhase * 0.43);

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vDepthFade = smoothstep(11.2, 4.2, -mvPosition.z);

    gl_PointSize = aSize * uPixelRatio * (0.85 + vPulse * 0.42) * (16.0 / max(-mvPosition.z, 1.0));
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

    float core = smoothstep(0.16, 0.0, dist);
    float halo = pow(clamp(1.0 - dist * 2.0, 0.0, 1.0), 3.2);

    vec3 silverNode = vec3(0.86, 0.90, 0.96);
    vec3 accentYellow = vec3(0.98, 0.80, 0.18);
    vec3 nodeCol = mix(silverNode, accentYellow, step(0.74, vWarm));
    vec3 finalCol = mix(nodeCol, vec3(1.0), core * 0.88);

    float alpha = (halo * 0.48 + core * 0.92) * vPulse * (0.35 + 0.65 * vDepthFade);
    gl_FragColor = vec4(finalCol, clamp(alpha, 0.0, 1.0));
  }
`;

const WAVE_RIBBON_VERTEX = /* glsl */ `
  uniform float uTime;
  attribute float aProgress;
  attribute float aPhaseShift;
  attribute float aOpacity;
  attribute vec3 aColorA;
  attribute vec3 aColorB;

  varying float vProgress;
  varying float vWaveIntensity;
  varying float vOpacity;
  varying vec3 vColorA;
  varying vec3 vColorB;

  void main() {
    vProgress = aProgress;
    vOpacity = aOpacity;
    vColorA = aColorA;
    vColorB = aColorB;

    float t = uTime + aPhaseShift;
    vec3 p = position;
    float verticalRipple = sin(aProgress * 12.566 - t * 1.15) * 0.12
      + cos(aProgress * 6.283 + t * 0.75) * 0.07;
    p.y += verticalRipple;
    p.z += cos(aProgress * 9.42 - t * 0.95) * 0.1;
    vWaveIntensity = 0.5 + 0.5 * sin(aProgress * 12.566 - t * 1.8);

    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const WAVE_RIBBON_FRAGMENT = /* glsl */ `
  varying float vProgress;
  varying float vWaveIntensity;
  varying float vOpacity;
  varying vec3 vColorA;
  varying vec3 vColorB;

  void main() {
    float edgeFade = sin(vProgress * 3.14159265);
    vec3 col = mix(vColorA, vColorB, vWaveIntensity);
    gl_FragColor = vec4(col, edgeFade * vOpacity * (0.4 + 0.6 * vWaveIntensity));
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
    gl_FragColor = vec4(col, tailAlpha * vAlpha * 0.92);
  }
`;

// Fast deterministic integer hash + 3D value noise for chunked CPU Earth DataTexture generation
function hash3Int(ix: number, iy: number, iz: number): number {
  let n =
    (Math.imul(ix, 374761393) +
      Math.imul(iy, 668265263) +
      Math.imul(iz, 1274126177)) |
    0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function vnoise3(x: number, y: number, z: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fy = y - iy;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const uz = fz * fz * (3 - 2 * fz);

  const n000 = hash3Int(ix, iy, iz);
  const n100 = hash3Int(ix + 1, iy, iz);
  const n010 = hash3Int(ix, iy + 1, iz);
  const n110 = hash3Int(ix + 1, iy + 1, iz);
  const n001 = hash3Int(ix, iy, iz + 1);
  const n101 = hash3Int(ix + 1, iy, iz + 1);
  const n011 = hash3Int(ix, iy + 1, iz + 1);
  const n111 = hash3Int(ix + 1, iy + 1, iz + 1);

  const nx00 = n000 + (n100 - n000) * ux;
  const nx10 = n010 + (n110 - n010) * ux;
  const nx01 = n001 + (n101 - n001) * ux;
  const nx11 = n011 + (n111 - n011) * ux;

  const nxy0 = nx00 + (nx10 - nx00) * uy;
  const nxy1 = nx01 + (nx11 - nx01) * uy;

  return (nxy0 + (nxy1 - nxy0) * uz) * 2 - 1;
}

function fbm3(x: number, y: number, z: number, octaves: number): number {
  let val = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    val += amp * vnoise3(x * freq, y * freq, z * freq);
    freq *= 2.05;
    amp *= 0.5;
  }
  return val;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function buildCombinedRibbonsGeometry(
  specs: Array<{
    radiusX: number;
    yOffset: number;
    zOffset: number;
    colorA: THREE.Color;
    colorB: THREE.Color;
    opacity: number;
    phaseShift: number;
  }>
) {
  const segmentsPerRibbon = 72;
  const totalVerts = specs.length * segmentsPerRibbon * 2;
  const positions = new Float32Array(totalVerts * 3);
  const progress = new Float32Array(totalVerts);
  const phases = new Float32Array(totalVerts);
  const opacities = new Float32Array(totalVerts);
  const colA = new Float32Array(totalVerts * 3);
  const colB = new Float32Array(totalVerts * 3);

  let ptr = 0;
  for (const s of specs) {
    for (let i = 0; i < segmentsPerRibbon; i++) {
      for (let end = 0; end < 2; end++) {
        const t = (i + end) / segmentsPerRibbon;
        const angle = (t - 0.5) * Math.PI * 1.15;
        positions[ptr * 3] = Math.sin(angle) * s.radiusX;
        positions[ptr * 3 + 1] = s.yOffset + Math.cos(angle) * 0.36;
        positions[ptr * 3 + 2] = s.zOffset - Math.cos(angle) * 0.55;
        progress[ptr] = t;
        phases[ptr] = s.phaseShift;
        opacities[ptr] = s.opacity;
        colA[ptr * 3] = s.colorA.r;
        colA[ptr * 3 + 1] = s.colorA.g;
        colA[ptr * 3 + 2] = s.colorA.b;
        colB[ptr * 3] = s.colorB.r;
        colB[ptr * 3 + 1] = s.colorB.g;
        colB[ptr * 3 + 2] = s.colorB.b;
        ptr++;
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aProgress', new THREE.BufferAttribute(progress, 1));
  geo.setAttribute('aPhaseShift', new THREE.BufferAttribute(phases, 1));
  geo.setAttribute('aOpacity', new THREE.BufferAttribute(opacities, 1));
  geo.setAttribute('aColorA', new THREE.BufferAttribute(colA, 3));
  geo.setAttribute('aColorB', new THREE.BufferAttribute(colB, 3));
  return geo;
}

export function EarthNetworkWebGLBackground({
  className = '',
  interactive = true,
}: EarthNetworkWebGLBackgroundProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const isMobileInit = width < 768;
    const dpr = isMobileInit ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);

    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    // Chunked procedural Earth DataTexture generation (8 rows on mobile / 16 desktop -> <10ms/frame)
    const texW = 256;
    const texH = 128;
    const texData = new Uint8Array(texW * texH * 4);
    for (let i = 0; i < texW * texH; i++) {
      texData[i * 4 + 3] = 90;
    }
    const earthMap = new THREE.DataTexture(texData, texW, texH, THREE.RGBAFormat);
    earthMap.generateMipmaps = false;
    earthMap.minFilter = THREE.LinearFilter;
    earthMap.magFilter = THREE.LinearFilter;
    earthMap.wrapS = THREE.RepeatWrapping;
    earthMap.wrapT = THREE.ClampToEdgeWrapping;
    earthMap.needsUpdate = true;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 120);
    camera.position.set(0, 0.15, 7.6);

    const globeGroup = new THREE.Group();
    const applyResponsiveGlobeTransform = (w: number) => {
      if (w < 768) {
        globeGroup.position.set(0, -0.24, -0.35);
        globeGroup.scale.setScalar(0.62);
      } else if (w < 1024) {
        globeGroup.position.set(0.75, -0.2, 0);
        globeGroup.scale.setScalar(0.68);
      } else {
        globeGroup.position.set(1.28, -0.16, 0.15);
        globeGroup.scale.setScalar(0.76);
      }
    };
    applyResponsiveGlobeTransform(width);
    globeGroup.rotation.z = -0.14;
    globeGroup.rotation.x = 0.18;
    scene.add(globeGroup);

    // 1. Lightweight Earth Sphere
    const earthGeo = new THREE.SphereGeometry(2.65, 44, 44);
    const earthMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uEarthMap: { value: earthMap },
      },
      vertexShader: EARTH_VERTEX_SHADER,
      fragmentShader: EARTH_FRAGMENT_SHADER,
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    globeGroup.add(earthMesh);

    // 2. Natural Rayleigh Atmospheric Halo
    const atmoGeo = new THREE.SphereGeometry(2.87, 40, 40);
    const atmoMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: ATMOSPHERE_VERTEX_SHADER,
      fragmentShader: ATMOSPHERE_FRAGMENT_SHADER,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    });
    const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
    globeGroup.add(atmoMesh);

    // 3. Orbital Geodesic Network Lattice
    const icoBase = new THREE.IcosahedronGeometry(3.04, 2);
    const edgesGeo = new THREE.EdgesGeometry(icoBase, 1);
    const networkLineMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: NETWORK_LINE_VERTEX,
      fragmentShader: NETWORK_LINE_FRAGMENT,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const networkLines = new THREE.LineSegments(edgesGeo, networkLineMat);
    globeGroup.add(networkLines);

    const innerIco = new THREE.IcosahedronGeometry(2.86, 3);
    const innerEdgesGeo = new THREE.EdgesGeometry(innerIco, 1);
    const innerLatticeMat = new THREE.LineBasicMaterial({
      color: 0xd4d4d8,
      transparent: true,
      opacity: 0.055,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const innerLattice = new THREE.LineSegments(innerEdgesGeo, innerLatticeMat);
    globeGroup.add(innerLattice);

    // 4. Shared Particle ShaderMaterial across Nodes, Packets & Depth Particles (3 draw calls -> 1 GLSL program!)
    const sharedNodeMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: dpr },
      },
      vertexShader: NODE_VERTEX_SHADER,
      fragmentShader: NODE_FRAGMENT_SHADER,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const rawPos = icoBase.attributes.position;
    const uniqueVerts: THREE.Vector3[] = [];
    const seen = new Set<string>();
    for (let i = 0; i < rawPos.count; i++) {
      const vx = rawPos.getX(i);
      const vy = rawPos.getY(i);
      const vz = rawPos.getZ(i);
      const key = `${vx.toFixed(3)},${vy.toFixed(3)},${vz.toFixed(3)}`;
      if (!seen.has(key)) {
        seen.add(key);
        uniqueVerts.push(new THREE.Vector3(vx, vy, vz));
      }
    }

    const nodePositions = new Float32Array(uniqueVerts.length * 3);
    const nodePhases = new Float32Array(uniqueVerts.length);
    const nodeSizes = new Float32Array(uniqueVerts.length);
    uniqueVerts.forEach((v, idx) => {
      nodePositions[idx * 3] = v.x;
      nodePositions[idx * 3 + 1] = v.y;
      nodePositions[idx * 3 + 2] = v.z;
      nodePhases[idx] = idx * 0.73;
      nodeSizes[idx] = 2.2 + (idx % 3) * 0.65;
    });

    const nodesGeo = new THREE.BufferGeometry();
    nodesGeo.setAttribute('position', new THREE.BufferAttribute(nodePositions, 3));
    nodesGeo.setAttribute('aPhase', new THREE.BufferAttribute(nodePhases, 1));
    nodesGeo.setAttribute('aSize', new THREE.BufferAttribute(nodeSizes, 1));
    const nodePoints = new THREE.Points(nodesGeo, sharedNodeMat);
    globeGroup.add(nodePoints);

    // 5. Traveling Data Packets
    const edgePosAttr = edgesGeo.attributes.position;
    const edgeSegments: { a: THREE.Vector3; b: THREE.Vector3 }[] = [];
    for (let i = 0; i < edgePosAttr.count; i += 2) {
      edgeSegments.push({
        a: new THREE.Vector3(
          edgePosAttr.getX(i),
          edgePosAttr.getY(i),
          edgePosAttr.getZ(i)
        ),
        b: new THREE.Vector3(
          edgePosAttr.getX(i + 1),
          edgePosAttr.getY(i + 1),
          edgePosAttr.getZ(i + 1)
        ),
      });
    }

    const packetCount = Math.min(56, edgeSegments.length);
    const packetPositions = new Float32Array(packetCount * 3);
    const packetPhases = new Float32Array(packetCount);
    const packetSizes = new Float32Array(packetCount);
    const packets = Array.from({ length: packetCount }, (_, idx) => ({
      edgeIdx: Math.floor((idx * edgeSegments.length) / packetCount),
      progress: (idx * 0.137) % 1,
      speed: 0.18 + (idx % 5) * 0.065,
    }));
    packets.forEach((_, idx) => {
      packetPhases[idx] = idx * 1.1;
      packetSizes[idx] = 1.9 + (idx % 3) * 0.55;
    });

    const packetGeo = new THREE.BufferGeometry();
    packetGeo.setAttribute('position', new THREE.BufferAttribute(packetPositions, 3));
    packetGeo.setAttribute('aPhase', new THREE.BufferAttribute(packetPhases, 1));
    packetGeo.setAttribute('aSize', new THREE.BufferAttribute(packetSizes, 1));
    const packetPoints = new THREE.Points(packetGeo, sharedNodeMat);
    globeGroup.add(packetPoints);

    // 6. Batched Orbital Light Waves (4 ribbons -> 1 LineSegments + 1 GLSL Shader!)
    const ribbonsGeo = buildCombinedRibbonsGeometry([
      { radiusX: 6.6, yOffset: 1.94, zOffset: -0.8, colorA: new THREE.Color('#3f3f46'), colorB: new THREE.Color('#facc15'), opacity: 0.22, phaseShift: 0 },
      { radiusX: 6.0, yOffset: 2.24, zOffset: -1.3, colorA: new THREE.Color('#71717a'), colorB: new THREE.Color('#f4f4f5'), opacity: 0.16, phaseShift: 0.9 },
      { radiusX: 6.8, yOffset: -2.08, zOffset: 0.8, colorA: new THREE.Color('#3f3f46'), colorB: new THREE.Color('#facc15'), opacity: 0.24, phaseShift: 1.8 },
      { radiusX: 6.1, yOffset: -2.34, zOffset: 1.2, colorA: new THREE.Color('#a1a1aa'), colorB: new THREE.Color('#ffffff'), opacity: 0.18, phaseShift: 2.7 },
    ]);
    const ribbonsMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: WAVE_RIBBON_VERTEX,
      fragmentShader: WAVE_RIBBON_FRAGMENT,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    scene.add(new THREE.LineSegments(ribbonsGeo, ribbonsMat));

    // 7. Batched 3D Shooting Stars (5 stars -> 1 LineSegments + 1 GLSL Shader!)
    const meteorCount = 5;
    const starTrailPositions = new Float32Array(meteorCount * 6);
    const starTrailEnds = new Float32Array(meteorCount * 2);
    const starTrailAlphas = new Float32Array(meteorCount * 2);
    const starTrailColors = new Float32Array(meteorCount * 6);

    const shootingStars = Array.from({ length: meteorCount }, (_, idx) => {
      const col = idx % 3 === 0 ? new THREE.Color('#fef08a') : new THREE.Color('#ffffff');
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
          -6 + idx * 1.9,
          isLower ? -1.4 - (idx % 3) * 0.55 : 1.5 + (idx % 3) * 0.45,
          -1.5 - (idx % 3) * 1.4
        ),
        dir: new THREE.Vector3(1.0, isLower ? -0.24 : -0.32, 0.15).normalize(),
        length: 1.2 + (idx % 3) * 0.55,
        speed: 4.5 + (idx % 4) * 1.2,
        life: 0,
        delay: idx * 1.25,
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

    // 8. Upper/Lower Depth Particles (shares sharedNodeMat!)
    const depthParticleCount = 72;
    const depthPos = new Float32Array(depthParticleCount * 3);
    const depthPhase = new Float32Array(depthParticleCount);
    const depthSize = new Float32Array(depthParticleCount);
    const depthVelocities = new Float32Array(depthParticleCount);
    for (let i = 0; i < depthParticleCount; i++) {
      const isUpperBand = i % 2 === 0;
      depthPos[i * 3] = (Math.random() - 0.5) * 14;
      depthPos[i * 3 + 1] = isUpperBand ? 1.1 + Math.random() * 2.2 : -1.1 - Math.random() * 2.2;
      depthPos[i * 3 + 2] = 0.6 + Math.random() * 3.0;
      depthPhase[i] = Math.random() * Math.PI * 2;
      depthSize[i] = 1.3 + Math.random() * 1.4;
      depthVelocities[i] = (isUpperBand ? 1 : -1) * (0.12 + Math.random() * 0.22);
    }

    const depthGeo = new THREE.BufferGeometry();
    depthGeo.setAttribute('position', new THREE.BufferAttribute(depthPos, 3));
    depthGeo.setAttribute('aPhase', new THREE.BufferAttribute(depthPhase, 1));
    depthGeo.setAttribute('aSize', new THREE.BufferAttribute(depthSize, 1));
    scene.add(new THREE.Points(depthGeo, sharedNodeMat));

    // Chunked procedural Earth DataTexture generation (8 rows mobile / 16 desktop = ~4-8ms/frame)
    let nextRow = 0;
    const rowsPerSlice = isMobileInit ? 8 : 16;
    let bakeRaf = 0;
    let disposed = false;

    const processTextureChunk = () => {
      if (disposed || nextRow >= texH) return;
      const endRow = Math.min(nextRow + rowsPerSlice, texH);
      for (let y = nextRow; y < endRow; y++) {
        const v = (y + 0.5) / texH;
        const lat = (v - 0.5) * Math.PI;
        const cosLat = Math.cos(lat);
        const py = Math.sin(lat);
        const latWeight = 1 - smoothstep(0.54, 0.9, Math.abs(py));

        for (let x = 0; x < texW; x++) {
          const u = (x + 0.5) / texW;
          const lon = (u - 0.5) * Math.PI * 2;
          const px = cosLat * Math.cos(lon);
          const pz = cosLat * Math.sin(lon);

          const wx = fbm3(px * 1.45 + 1.7, py * 1.45 + 9.2, pz * 1.45 + 3.1, 3);
          const wy = fbm3(px * 1.45 + 8.3, py * 1.45 + 2.8, pz * 1.45 + 5.4, 3);
          const wz = fbm3(px * 1.45 + 4.1, py * 1.45 + 6.7, pz * 1.45 + 1.9, 3);

          const cont = fbm3(px * 2.1 + wx * 0.45, py * 2.1 + wy * 0.45, pz * 2.1 + wz * 0.45, 4);
          const landMask = smoothstep(-0.02, 0.055, cont);
          const relief = fbm3(px * 8.5 + wx * 0.6, py * 8.5 + wy * 0.6, pz * 8.5 + wz * 0.6, 3);
          const elevation = Math.max(0, Math.min(1, cont * 1.9 + relief * 0.35));

          const metro = smoothstep(0.15, 0.66, vnoise3(px * 8 + wx * 0.8, py * 8 + wy * 0.8, pz * 8 + wz * 0.8)) * latWeight * landMask;
          const cityCore = smoothstep(0.35, 0.85, vnoise3(px * 32, py * 32, pz * 32));
          const finePts = smoothstep(0.42, 0.9, vnoise3(px * 64, py * 64, pz * 64));
          const coast = smoothstep(0.08, 0, Math.abs(cont + 0.01)) * smoothstep(0.3, 0.82, vnoise3(px * 36, py * 36, pz * 36)) * 0.45;
          const lights = Math.min(1, metro * (cityCore * 0.5 + finePts * 0.9) + coast);

          const clouds = Math.max(0, Math.min(1, 0.5 + 0.6 * fbm3(px * 3.1, py * 3.1, pz * 3.1, 3)));

          const idx = (y * texW + x) * 4;
          texData[idx] = Math.round(landMask * 255);
          texData[idx + 1] = Math.round(elevation * 255);
          texData[idx + 2] = Math.round(lights * 255);
          texData[idx + 3] = Math.round(clouds * 255);
        }
      }
      nextRow = endRow;
      earthMap.needsUpdate = true;
      if (nextRow < texH && !disposed) {
        bakeRaf = requestAnimationFrame(processTextureChunk);
      }
    };
    bakeRaf = requestAnimationFrame(processTextureChunk);

    let pointerX = 0;
    let pointerY = 0;
    let isHeroVisible = true;
    let isTabVisible = !document.hidden;
    let viewW = width;
    let viewH = height;
    let mobileViewport = isMobileInit;

    const handlePointerMove = (e: PointerEvent) => {
      if (!interactive || !isHeroVisible) return;
      pointerX = (e.clientX / viewW - 0.5) * 0.22;
      pointerY = (e.clientY / viewH - 0.5) * 0.14;
    };

    if (interactive) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
    }

    const handleResize = () => {
      if (!container) return;
      viewW = container.clientWidth || window.innerWidth;
      viewH = container.clientHeight || window.innerHeight;
      mobileViewport = viewW < 768;
      const nextDpr = mobileViewport ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);

      camera.aspect = viewW / viewH;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(viewW, viewH, false);
      sharedNodeMat.uniforms.uPixelRatio.value = nextDpr;
      applyResponsiveGlobeTransform(viewW);
    };

    window.addEventListener('resize', handleResize);

    let rafId = 0;
    const clock = new THREE.Clock();
    const tempVec = new THREE.Vector3();
    let prevElapsed = 0;
    let lastDrawTime = 0;

    const animate = (now = performance.now()) => {
      rafId = 0;
      if (!isHeroVisible || !isTabVisible || disposed) return;

      if (mobileViewport && lastDrawTime !== 0 && now - lastDrawTime < 32) {
        rafId = requestAnimationFrame(animate);
        return;
      }
      lastDrawTime = now;

      const elapsed = clock.getElapsedTime();
      const dt = Math.min(elapsed - prevElapsed, 0.05);
      prevElapsed = elapsed;

      earthMat.uniforms.uTime.value = elapsed;
      atmoMat.uniforms.uTime.value = elapsed;
      networkLineMat.uniforms.uTime.value = elapsed;
      sharedNodeMat.uniforms.uTime.value = elapsed;
      ribbonsMat.uniforms.uTime.value = elapsed;

      if (!prefersReducedMotion) {
        earthMesh.rotation.y = elapsed * 0.04;
        networkLines.rotation.y = elapsed * 0.055;
        nodePoints.rotation.y = elapsed * 0.055;
        packetPoints.rotation.y = elapsed * 0.055;
        innerLattice.rotation.y = -elapsed * 0.025;

        globeGroup.rotation.y += (pointerX - globeGroup.rotation.y) * 0.03;
        globeGroup.rotation.x += (0.18 - pointerY - globeGroup.rotation.x) * 0.03;

        const posAttr = packetGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < packets.length; i++) {
          const pkt = packets[i];
          pkt.progress += pkt.speed * dt;
          if (pkt.progress >= 1) {
            pkt.progress -= 1;
            pkt.edgeIdx = (pkt.edgeIdx + 7) % edgeSegments.length;
          }
          const seg = edgeSegments[pkt.edgeIdx];
          tempVec.lerpVectors(seg.a, seg.b, pkt.progress);
          posAttr.setXYZ(i, tempVec.x, tempVec.y, tempVec.z);
        }
        posAttr.needsUpdate = true;

        const dPosAttr = depthGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < depthParticleCount; i++) {
          let x = dPosAttr.getX(i) + depthVelocities[i] * dt;
          if (x > 7.2) x = -7.2;
          if (x < -7.2) x = 7.2;
          dPosAttr.setX(i, x);
        }
        dPosAttr.needsUpdate = true;

        const mPosAttr = meteorsGeo.attributes.position as THREE.BufferAttribute;
        const mAlphaAttr = meteorsGeo.attributes.aAlpha as THREE.BufferAttribute;
        for (let i = 0; i < shootingStars.length; i++) {
          const st = shootingStars[i];
          if (st.delay > 0) {
            st.delay -= dt;
            mAlphaAttr.setX(i * 2, 0);
            mAlphaAttr.setX(i * 2 + 1, 0);
            continue;
          }
          st.life += dt * 0.72;
          if (st.life >= 1) {
            st.life = 0;
            st.delay = 1.6 + Math.random() * 3.8;
            const upper = i % 2 === 0;
            st.start.set(
              -7 + Math.random() * 9,
              upper ? 1.4 + Math.random() * 1.4 : -1.3 - Math.random() * 1.3,
              -1.2 - Math.random() * 3.5
            );
            st.dir
              .set(0.85 + Math.random() * 0.4, -0.22 - Math.random() * 0.25, 0.12)
              .normalize();
            mAlphaAttr.setX(i * 2, 0);
            mAlphaAttr.setX(i * 2 + 1, 0);
            continue;
          }

          const fade = Math.sin(st.life * Math.PI);
          mAlphaAttr.setX(i * 2, fade);
          mAlphaAttr.setX(i * 2 + 1, fade);
          const travel = st.life * st.speed;
          const headX = st.start.x + st.dir.x * travel;
          const headY = st.start.y + st.dir.y * travel;
          const headZ = st.start.z + st.dir.z * travel;
          mPosAttr.setXYZ(i * 2, headX - st.dir.x * st.length, headY - st.dir.y * st.length, headZ - st.dir.z * st.length);
          mPosAttr.setXYZ(i * 2 + 1, headX, headY, headZ);
        }
        mPosAttr.needsUpdate = true;
        mAlphaAttr.needsUpdate = true;
      } else {
        const posAttr = packetGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < packets.length; i++) {
          const seg = edgeSegments[packets[i].edgeIdx];
          tempVec.lerpVectors(seg.a, seg.b, packets[i].progress);
          posAttr.setXYZ(i, tempVec.x, tempVec.y, tempVec.z);
        }
        posAttr.needsUpdate = true;
      }

      renderer.render(scene, camera);

      if (!prefersReducedMotion && isHeroVisible && isTabVisible && !disposed) {
        rafId = requestAnimationFrame(animate);
      }
    };

    const scheduleAnimate = () => {
      if (prefersReducedMotion || rafId !== 0 || !isHeroVisible || !isTabVisible || disposed) return;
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

    const setupAndStart = async () => {
      if (typeof renderer.compileAsync === 'function') {
        try {
          await renderer.compileAsync(scene, camera);
        } catch {
          // Ignore if extension unavailable
        }
      }
      if (!disposed) {
        animate();
      }
    };
    void setupAndStart();

    return () => {
      disposed = true;
      if (bakeRaf !== 0) cancelAnimationFrame(bakeRaf);
      if (rafId !== 0) cancelAnimationFrame(rafId);
      visibilityObserver.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('resize', handleResize);
      if (interactive) {
        window.removeEventListener('pointermove', handlePointerMove);
      }

      earthMap.dispose();
      earthGeo.dispose();
      earthMat.dispose();
      atmoGeo.dispose();
      atmoMat.dispose();
      icoBase.dispose();
      edgesGeo.dispose();
      networkLineMat.dispose();
      innerIco.dispose();
      innerEdgesGeo.dispose();
      innerLatticeMat.dispose();
      nodesGeo.dispose();
      packetGeo.dispose();
      depthGeo.dispose();
      sharedNodeMat.dispose();
      ribbonsGeo.dispose();
      ribbonsMat.dispose();
      meteorsGeo.dispose();
      meteorsMat.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [interactive]);

  return (
    <div
      ref={containerRef}
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    />
  );
}

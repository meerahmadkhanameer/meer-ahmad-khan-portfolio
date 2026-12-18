import * as THREE from 'three';

export interface GeoHub {
  name: string;
  lat: number;
  lon: number;
  weight: number;
}

/**
 * Real-world global connectivity hubs pinned directly to geographic coordinates
 * so orbital arcs and glowing nodes stay locked to continents during planetary spin.
 */
export const GLOBAL_HUBS: GeoHub[] = [
  // North America
  { name: 'New York', lat: 40.71, lon: -74.01, weight: 1.0 },
  { name: 'Washington DC', lat: 38.9, lon: -77.03, weight: 0.9 },
  { name: 'Chicago', lat: 41.88, lon: -87.63, weight: 0.85 },
  { name: 'Toronto', lat: 43.65, lon: -79.38, weight: 0.85 },
  { name: 'Miami', lat: 25.76, lon: -80.19, weight: 0.95 },
  { name: 'Houston', lat: 29.76, lon: -95.37, weight: 0.82 },
  { name: 'San Francisco', lat: 37.77, lon: -122.42, weight: 0.95 },
  { name: 'Los Angeles', lat: 34.05, lon: -118.24, weight: 0.9 },
  { name: 'Mexico City', lat: 19.43, lon: -99.13, weight: 0.88 },
  { name: 'Montreal', lat: 45.5, lon: -73.57, weight: 0.78 },
  // Caribbean & South America
  { name: 'Havana', lat: 23.11, lon: -82.36, weight: 0.72 },
  { name: 'Panama City', lat: 8.98, lon: -79.52, weight: 0.76 },
  { name: 'Bogota', lat: 4.71, lon: -74.07, weight: 0.84 },
  { name: 'Caracas', lat: 10.48, lon: -66.9, weight: 0.76 },
  { name: 'Lima', lat: -12.05, lon: -77.04, weight: 0.82 },
  { name: 'Sao Paulo', lat: -23.55, lon: -46.63, weight: 1.0 },
  { name: 'Rio de Janeiro', lat: -22.91, lon: -43.17, weight: 0.9 },
  { name: 'Buenos Aires', lat: -34.6, lon: -58.38, weight: 0.92 },
  { name: 'Santiago', lat: -33.45, lon: -70.67, weight: 0.8 },
  { name: 'Patagonia', lat: -48.5, lon: -67.8, weight: 0.74 },
  // Europe & Atlantic
  { name: 'London', lat: 51.51, lon: -0.13, weight: 1.0 },
  { name: 'Paris', lat: 48.86, lon: 2.35, weight: 0.94 },
  { name: 'Amsterdam', lat: 52.37, lon: 4.9, weight: 0.9 },
  { name: 'Frankfurt', lat: 50.11, lon: 8.68, weight: 0.95 },
  { name: 'Madrid', lat: 40.42, lon: -3.7, weight: 0.88 },
  { name: 'Lisbon', lat: 38.72, lon: -9.14, weight: 0.84 },
  { name: 'Rome', lat: 41.9, lon: 12.5, weight: 0.85 },
  { name: 'Stockholm', lat: 59.33, lon: 18.07, weight: 0.8 },
  { name: 'Reykjavik', lat: 64.15, lon: -21.94, weight: 0.72 },
  { name: 'Nuuk', lat: 64.18, lon: -51.72, weight: 0.68 },
  // Africa & Middle East
  { name: 'Casablanca', lat: 33.57, lon: -7.59, weight: 0.82 },
  { name: 'Dakar', lat: 14.72, lon: -17.47, weight: 0.78 },
  { name: 'Lagos', lat: 6.52, lon: 3.38, weight: 0.88 },
  { name: 'Cairo', lat: 30.04, lon: 31.24, weight: 0.9 },
  { name: 'Nairobi', lat: -1.29, lon: 36.82, weight: 0.8 },
  { name: 'Cape Town', lat: -33.92, lon: 18.42, weight: 0.86 },
  { name: 'Dubai', lat: 25.2, lon: 55.27, weight: 0.96 },
  { name: 'Riyadh', lat: 24.71, lon: 46.68, weight: 0.84 },
  // Asia & Oceania
  { name: 'Lahore', lat: 31.52, lon: 74.36, weight: 0.96 },
  { name: 'Karachi', lat: 24.86, lon: 67.0, weight: 0.86 },
  { name: 'Mumbai', lat: 19.08, lon: 72.88, weight: 0.92 },
  { name: 'Singapore', lat: 1.35, lon: 103.82, weight: 1.0 },
  { name: 'Tokyo', lat: 35.68, lon: 139.65, weight: 1.0 },
  { name: 'Seoul', lat: 37.57, lon: 126.98, weight: 0.9 },
  { name: 'Sydney', lat: -33.87, lon: 151.21, weight: 0.88 },
];

// Curated intercontinental + regional corridor pairs matching global digital backbone
const HUB_PAIRS: Array<[number, number, number]> = [
  // Transatlantic primary mesh (New York/Miami/Toronto <-> London/Madrid/Lisbon/Casablanca)
  [0, 20, 1], [0, 21, 0], [0, 22, 0], [0, 24, 1], [0, 25, 1], [1, 20, 0],
  [3, 20, 1], [4, 24, 1], [4, 25, 1], [4, 30, 1], [4, 31, 0],
  [9, 28, 0], [28, 20, 0], [29, 28, 0], [3, 29, 0], [0, 30, 0],
  // Americas N-S backbone & coastal triangulation
  [0, 1, 0], [0, 2, 0], [0, 3, 1], [0, 4, 1], [1, 4, 0], [2, 5, 0],
  [4, 5, 0], [4, 8, 1], [4, 10, 1], [4, 11, 1], [4, 12, 1], [4, 13, 0],
  [5, 6, 0], [5, 7, 1], [5, 8, 1], [6, 7, 1], [7, 8, 0], [8, 11, 1],
  [10, 11, 0], [10, 13, 0], [11, 12, 1], [11, 14, 0], [12, 13, 0], [12, 14, 1],
  [12, 15, 1], [13, 16, 0], [14, 17, 1], [14, 18, 0], [15, 16, 1], [15, 17, 1],
  [16, 17, 0], [17, 18, 1], [17, 19, 1], [18, 19, 0],
  // South America <-> Africa / Europe equatorial bridges
  [15, 25, 1], [15, 30, 0], [15, 31, 1], [15, 32, 1], [16, 31, 1], [16, 35, 1],
  [17, 35, 1], [13, 24, 0], [13, 30, 0],
  // Europe / Africa / Middle East mesh
  [20, 21, 1], [20, 22, 1], [20, 23, 0], [20, 24, 0], [20, 27, 0], [21, 23, 1],
  [21, 24, 0], [21, 26, 0], [22, 23, 1], [23, 26, 1], [23, 27, 0], [24, 25, 1],
  [24, 30, 1], [25, 30, 1], [25, 31, 0], [26, 33, 1], [30, 31, 0], [30, 32, 0],
  [30, 33, 1], [31, 32, 1], [32, 34, 0], [32, 35, 1], [33, 34, 0], [33, 36, 1],
  [33, 37, 0], [34, 35, 1], [34, 36, 0], [36, 37, 1],
  // MENA -> South/East Asia -> Oceania & Pacific bridge
  [36, 38, 1], [36, 39, 1], [36, 40, 1], [37, 39, 0], [38, 39, 0], [38, 40, 1],
  [38, 41, 1], [39, 40, 1], [40, 41, 1], [41, 42, 1], [41, 43, 0], [41, 44, 1],
  [42, 43, 1], [42, 44, 0],
  // Transpacific / polar relays
  [6, 42, 1], [7, 42, 0], [6, 43, 0], [7, 44, 1], [2, 27, 0], [3, 21, 0],
  [27, 38, 1], [23, 36, 1], [1, 15, 1], [19, 35, 0],
];

// Geographic corridors [minLat, maxLat, minLon, maxLon] for surface dot-lattice accents
const CONTINENT_CORRIDORS: Array<[number, number, number, number, number]> = [
  // North America
  [26, 48, -123, -72, 28],
  [49, 68, -140, -64, 16],
  // Central America & Caribbean
  [12, 25, -104, -76, 10],
  // South America
  [-22, 10, -78, -37, 26],
  [-48, -23, -72, -55, 12],
  // Europe
  [37, 59, -9, 28, 22],
  // Africa & Arabian Peninsula
  [4, 34, -15, 38, 24],
  [-32, 3, 12, 40, 18],
  [16, 32, 36, 56, 10],
  // Asia & Australia
  [10, 46, 68, 138, 24],
  [-36, -16, 118, 151, 10],
];

export function hash01(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * Exact spherical projection aligned to Three.js SphereGeometry equirectangular UVs.
 */
export function latLonToSphereVec(latDeg: number, lonDeg: number, radius: number): THREE.Vector3 {
  const u = (lonDeg + 180) / 360;
  const phi = u * Math.PI * 2;
  const theta = ((90 - latDeg) * Math.PI) / 180;
  return new THREE.Vector3(
    -radius * Math.cos(phi) * Math.sin(theta),
    radius * Math.cos(theta),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

const ARC_VERTEX_SHADER = /* glsl */ `
  attribute float aProgress;
  attribute float aSeed;
  attribute float aIsGold;

  varying float vProgress;
  varying float vSeed;
  varying float vIsGold;
  varying float vDepthFade;

  void main() {
    vProgress = aProgress;
    vSeed = aSeed;
    vIsGold = aIsGold;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vDepthFade = smoothstep(10.8, 4.0, -mvPos.z);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const ARC_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uBaseOpacity;

  varying float vProgress;
  varying float vSeed;
  varying float vIsGold;
  varying float vDepthFade;

  void main() {
    float wavePos = fract(uTime * (0.14 + vSeed * 0.14) + vSeed * 3.7);
    float distA = abs(vProgress - wavePos);
    float pulse = exp(-pow(min(distA, 1.0 - distA) * 9.0, 2.0));

    vec3 silver = vec3(0.76, 0.82, 0.90);
    vec3 warmGold = vec3(1.0, 0.78, 0.34);
    vec3 coreWhite = vec3(1.0, 0.98, 0.92);

    vec3 baseCol = mix(silver, warmGold, vIsGold * 0.65);
    vec3 col = mix(baseCol, coreWhite, pulse * 0.55);

    float archFade = 0.55 + 0.45 * sin(vProgress * 3.14159265);
    float alpha = (uBaseOpacity * archFade + pulse * 0.28) * (0.12 + 0.88 * vDepthFade);
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.72));
  }
`;

const PACKET_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;

  attribute vec3 aP0;
  attribute vec3 aP1;
  attribute vec3 aP2;
  attribute float aSpeed;
  attribute float aPhase;
  attribute float aSize;
  attribute float aGold;

  varying float vGold;
  varying float vAlpha;
  varying float vDepthFade;

  void main() {
    float t = fract(uTime * aSpeed + aPhase);
    float inv = 1.0 - t;
    vec3 pos = (inv * inv) * aP0 + (2.0 * inv * t) * aP1 + (t * t) * aP2;

    vGold = aGold;
    vAlpha = sin(t * 3.14159265);
    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vDepthFade = smoothstep(10.6, 4.1, -mvPos.z);

    gl_PointSize = aSize * uPixelRatio * (0.65 + 0.55 * vAlpha) * (15.5 / max(-mvPos.z, 1.0));
    gl_Position = projectionMatrix * mvPos;
  }
`;

const PACKET_FRAGMENT_SHADER = /* glsl */ `
  varying float vGold;
  varying float vAlpha;
  varying float vDepthFade;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    float core = smoothstep(0.22, 0.0, dist);
    float halo = exp(-dist * 7.2) * (1.0 - smoothstep(0.32, 0.5, dist));
    vec3 silverGlow = vec3(0.84, 0.90, 0.98);
    vec3 goldGlow = vec3(1.0, 0.78, 0.28);
    vec3 col = mix(mix(silverGlow, goldGlow, vGold), vec3(1.0, 0.97, 0.88), core * 0.78);

    float alpha = (core + halo * 0.65) * vAlpha * (0.14 + 0.86 * vDepthFade);
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
  }
`;

const HUB_POINT_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;

  attribute float aPhase;
  attribute float aSize;
  attribute float aGold;

  varying float vPulse;
  varying float vGold;
  varying float vDepthFade;

  void main() {
    vPulse = 0.62 + 0.38 * sin(uTime * 1.45 + aPhase);
    vGold = aGold;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vDepthFade = smoothstep(10.8, 3.8, -mvPos.z);

    gl_PointSize = aSize * uPixelRatio * (0.85 + 0.22 * vPulse) * (15.0 / max(-mvPos.z, 1.0));
    gl_Position = projectionMatrix * mvPos;
  }
`;

const HUB_POINT_FRAGMENT = /* glsl */ `
  varying float vPulse;
  varying float vGold;
  varying float vDepthFade;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    float core = smoothstep(0.16, 0.0, dist);
    float halo = exp(-dist * 6.8) * (1.0 - smoothstep(0.32, 0.5, dist));
    vec3 col = mix(
      mix(vec3(0.84, 0.88, 0.96), vec3(1.0, 0.74, 0.24), vGold),
      vec3(1.0, 0.98, 0.92),
      core * 0.85
    );

    float alpha = (core * 0.96 + halo * 0.62) * vPulse * (0.14 + 0.86 * vDepthFade);
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
  }
`;

/**
 * Builds curved intercontinental 3D arcs locked to real hubs + GPU-driven flying packets + continental nodes.
 */
export function buildGlobalCurvedNetwork(
  earthRadius: number,
  isMobile: boolean,
  pixelRatio: number
) {
  const activePairs = isMobile ? HUB_PAIRS.slice(0, 64) : HUB_PAIRS;
  const arcSegments = isMobile ? 22 : 30;

  const arcPos = new Float32Array(activePairs.length * arcSegments * 6);
  const arcProg = new Float32Array(activePairs.length * arcSegments * 2);
  const arcSeed = new Float32Array(activePairs.length * arcSegments * 2);
  const arcGold = new Float32Array(activePairs.length * arcSegments * 2);

  const packetCount = activePairs.length * (isMobile ? 1 : 2);
  const pOrigin = new Float32Array(packetCount * 3);
  const pA0 = new Float32Array(packetCount * 3);
  const pA1 = new Float32Array(packetCount * 3);
  const pA2 = new Float32Array(packetCount * 3);
  const pSpeed = new Float32Array(packetCount);
  const pPhase = new Float32Array(packetCount);
  const pSize = new Float32Array(packetCount);
  const pGold = new Float32Array(packetCount);

  let segOffset = 0;
  let pktOffset = 0;

  activePairs.forEach(([idxA, idxB, isGoldFlag], pairIdx) => {
    const hubA = GLOBAL_HUBS[idxA];
    const hubB = GLOBAL_HUBS[idxB];
    const seed = hash01(pairIdx * 17.3 + 5.1);

    const p0 = latLonToSphereVec(hubA.lat, hubA.lon, earthRadius * 1.006);
    const p2 = latLonToSphereVec(hubB.lat, hubB.lon, earthRadius * 1.006);
    const chordDist = p0.distanceTo(p2);
    const archPeak = earthRadius * (1.038 + Math.min(chordDist / (earthRadius * 2.0), 1.0) * 0.24);
    const midDir = p0.clone().add(p2);
    if (midDir.lengthSq() < 0.001) {
      midDir.set(0, 1, 0);
    }
    const p1 = midDir.normalize().multiplyScalar(archPeak);
    const curve = new THREE.QuadraticBezierCurve3(p0, p1, p2);
    const pts = curve.getPoints(arcSegments);

    for (let s = 0; s < arcSegments; s++) {
      const a = pts[s];
      const b = pts[s + 1];
      arcPos[segOffset * 6] = a.x;
      arcPos[segOffset * 6 + 1] = a.y;
      arcPos[segOffset * 6 + 2] = a.z;
      arcPos[segOffset * 6 + 3] = b.x;
      arcPos[segOffset * 6 + 4] = b.y;
      arcPos[segOffset * 6 + 5] = b.z;

      arcProg[segOffset * 2] = s / arcSegments;
      arcProg[segOffset * 2 + 1] = (s + 1) / arcSegments;
      arcSeed[segOffset * 2] = seed;
      arcSeed[segOffset * 2 + 1] = seed;
      arcGold[segOffset * 2] = isGoldFlag;
      arcGold[segOffset * 2 + 1] = isGoldFlag;
      segOffset++;
    }

    const perArcPackets = isMobile ? 1 : 2;
    for (let k = 0; k < perArcPackets; k++) {
      const h = hash01(pairIdx * 31.7 + k * 9.3);
      pA0[pktOffset * 3] = p0.x;
      pA0[pktOffset * 3 + 1] = p0.y;
      pA0[pktOffset * 3 + 2] = p0.z;
      pA1[pktOffset * 3] = p1.x;
      pA1[pktOffset * 3 + 1] = p1.y;
      pA1[pktOffset * 3 + 2] = p1.z;
      pA2[pktOffset * 3] = p2.x;
      pA2[pktOffset * 3 + 1] = p2.y;
      pA2[pktOffset * 3 + 2] = p2.z;
      pSpeed[pktOffset] = 0.08 + h * 0.14;
      pPhase[pktOffset] = hash01(pairIdx * 13.1 + k * 0.48);
      pSize[pktOffset] = 3.1 + h * 2.5;
      pGold[pktOffset] = k === 0 ? 1.0 : isGoldFlag;
      pktOffset++;
    }
  });

  const arcGeo = new THREE.BufferGeometry();
  arcGeo.setAttribute('position', new THREE.BufferAttribute(arcPos, 3));
  arcGeo.setAttribute('aProgress', new THREE.BufferAttribute(arcProg, 1));
  arcGeo.setAttribute('aSeed', new THREE.BufferAttribute(arcSeed, 1));
  arcGeo.setAttribute('aIsGold', new THREE.BufferAttribute(arcGold, 1));

  const arcMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uBaseOpacity: { value: 0.34 },
    },
    vertexShader: ARC_VERTEX_SHADER,
    fragmentShader: ARC_FRAGMENT_SHADER,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const arcs = new THREE.LineSegments(arcGeo, arcMat);

  const packetGeo = new THREE.BufferGeometry();
  packetGeo.setAttribute('position', new THREE.BufferAttribute(pOrigin, 3));
  packetGeo.setAttribute('aP0', new THREE.BufferAttribute(pA0, 3));
  packetGeo.setAttribute('aP1', new THREE.BufferAttribute(pA1, 3));
  packetGeo.setAttribute('aP2', new THREE.BufferAttribute(pA2, 3));
  packetGeo.setAttribute('aSpeed', new THREE.BufferAttribute(pSpeed, 1));
  packetGeo.setAttribute('aPhase', new THREE.BufferAttribute(pPhase, 1));
  packetGeo.setAttribute('aSize', new THREE.BufferAttribute(pSize, 1));
  packetGeo.setAttribute('aGold', new THREE.BufferAttribute(pGold, 1));

  const packetMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
    },
    vertexShader: PACKET_VERTEX_SHADER,
    fragmentShader: PACKET_FRAGMENT_SHADER,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const packets = new THREE.Points(packetGeo, packetMat);

  // Geographically locked hub beacons + continental scatter pinpoints
  const scatterVectors: Array<{ pos: THREE.Vector3; size: number; gold: number; phase: number }> = [];
  GLOBAL_HUBS.forEach((hub, idx) => {
    const elevated = earthRadius * (1.007 + (idx % 3) * 0.014);
    scatterVectors.push({
      pos: latLonToSphereVec(hub.lat, hub.lon, elevated),
      size: 3.4 + hub.weight * 2.8,
      gold: idx % 3 === 0 ? 1.0 : 0.45,
      phase: idx * 0.61,
    });
  });

  CONTINENT_CORRIDORS.forEach(([minLat, maxLat, minLon, maxLon, baseCount], cIdx) => {
    const count = isMobile ? Math.ceil(baseCount * 0.5) : baseCount;
    for (let i = 0; i < count; i++) {
      const h1 = hash01(cIdx * 101.3 + i * 7.1);
      const h2 = hash01(cIdx * 57.7 + i * 19.3);
      const h3 = hash01(cIdx * 13.9 + i * 31.7);
      const lat = minLat + h1 * (maxLat - minLat);
      const lon = minLon + h2 * (maxLon - minLon);
      scatterVectors.push({
        pos: latLonToSphereVec(lat, lon, earthRadius * (1.004 + h3 * 0.018)),
        size: 1.6 + h3 * 2.2,
        gold: h3 > 0.52 ? 1.0 : 0.15,
        phase: h1 * 18.0 + i,
      });
    }
  });

  const nodePos = new Float32Array(scatterVectors.length * 3);
  const nodePhase = new Float32Array(scatterVectors.length);
  const nodeSize = new Float32Array(scatterVectors.length);
  const nodeGold = new Float32Array(scatterVectors.length);

  scatterVectors.forEach((item, idx) => {
    nodePos[idx * 3] = item.pos.x;
    nodePos[idx * 3 + 1] = item.pos.y;
    nodePos[idx * 3 + 2] = item.pos.z;
    nodePhase[idx] = item.phase;
    nodeSize[idx] = item.size;
    nodeGold[idx] = item.gold;
  });

  const hubGeo = new THREE.BufferGeometry();
  hubGeo.setAttribute('position', new THREE.BufferAttribute(nodePos, 3));
  hubGeo.setAttribute('aPhase', new THREE.BufferAttribute(nodePhase, 1));
  hubGeo.setAttribute('aSize', new THREE.BufferAttribute(nodeSize, 1));
  hubGeo.setAttribute('aGold', new THREE.BufferAttribute(nodeGold, 1));

  const hubMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
    },
    vertexShader: HUB_POINT_VERTEX,
    fragmentShader: HUB_POINT_FRAGMENT,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const hubNodes = new THREE.Points(hubGeo, hubMat);

  return {
    arcs,
    arcGeo,
    arcMat,
    packets,
    packetGeo,
    packetMat,
    hubNodes,
    hubGeo,
    hubMat,
  };
}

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
    vDepthFade = smoothstep(11.6, 3.8, -mvPos.z);
    vLimbBoost = 0.42 + 0.58 * pow(clamp(1.0 - abs(dot(worldNorm, viewDir)), 0.0, 1.0), 0.72);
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
    float shimmer = 0.72 + 0.28 * sin(uTime * 1.15 + vSeed * 24.0);
    vec3 silverEdge = vec3(0.76, 0.81, 0.88);
    vec3 warmGoldEdge = vec3(0.98, 0.84, 0.52);
    vec3 col = mix(silverEdge, warmGoldEdge, step(0.74, vSeed) * 0.42);

    float alpha = uBaseOpacity * vLimbBoost * shimmer * vDepthFade;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.52));
  }
`;

/**
 * Builds concentric gossamer faceted polyhedral orbital lattices + scattered outer golden & white bokeh particles.
 */
export function buildOrbitalFiligreeShell(
  baseRadius: number,
  detail: number,
  seedOffset: number,
  radialVariance: number,
  baseOpacity: number,
  pixelRatio: number,
  nodeSize: number,
  goldRatio = 0.42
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
    const eSeed = hash01(lo * 11.3 + hi * 5.7 + seedOffset);
    // Prune ~22% of facets for an organic, asymmetrical architectural tech web
    if (eSeed < 0.22) return;
    edges.push([lo, hi, eSeed]);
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

  // Vertex pinpoints + scattered warm gold / silver outer orbital bokeh spheres
  const extraOuterCount = Math.floor(uniqueVerts.length * 0.65);
  const totalPts = uniqueVerts.length + extraOuterCount;
  const nPos = new Float32Array(totalPts * 3);
  const nPhase = new Float32Array(totalPts);
  const nSize = new Float32Array(totalPts);
  const nGold = new Float32Array(totalPts);

  for (let i = 0; i < uniqueVerts.length; i++) {
    const p = uniqueVerts[i];
    const h = vertSeeds[i];
    nPos[i * 3] = p.x;
    nPos[i * 3 + 1] = p.y;
    nPos[i * 3 + 2] = p.z;
    nPhase[i] = h * 16.0 + i * 0.35;
    nSize[i] = nodeSize + (h > 0.72 ? 2.1 : 0.0);
    nGold[i] = h < goldRatio ? 1.0 : 0.12;
  }

  for (let i = 0; i < extraOuterCount; i++) {
    const idx = uniqueVerts.length + i;
    const base = uniqueVerts[(i * 7) % uniqueVerts.length];
    const h = hash01(i * 29.3 + seedOffset * 13.7);
    const scaleOut = 1.03 + h * 0.11;
    nPos[idx * 3] = base.x * scaleOut;
    nPos[idx * 3 + 1] = base.y * scaleOut;
    nPos[idx * 3 + 2] = base.z * scaleOut;
    nPhase[idx] = h * 22.0;
    nSize[idx] = nodeSize * (0.85 + h * 1.65);
    nGold[idx] = hash01(i * 11.7 + seedOffset) > 0.34 ? 1.0 : 0.15;
  }

  const nodeGeo = new THREE.BufferGeometry();
  nodeGeo.setAttribute('position', new THREE.BufferAttribute(nPos, 3));
  nodeGeo.setAttribute('aPhase', new THREE.BufferAttribute(nPhase, 1));
  nodeGeo.setAttribute('aSize', new THREE.BufferAttribute(nSize, 1));
  nodeGeo.setAttribute('aGold', new THREE.BufferAttribute(nGold, 1));

  const nodeMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
    },
    vertexShader: HUB_POINT_VERTEX,
    fragmentShader: HUB_POINT_FRAGMENT,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const nodes = new THREE.Points(nodeGeo, nodeMat);

  return { lines, lineGeo, lineMat, nodes, nodeGeo, nodeMat };
}

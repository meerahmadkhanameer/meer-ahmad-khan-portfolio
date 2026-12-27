import { useEffect, useRef } from 'react';

interface Star {
  x: number;
  baseY: number;
  zDepth: number;
  speed: number;
  phase: number;
  size: number;
  spriteIdx: number;
}

interface GalaxyInstance {
  canvas: HTMLCanvasElement;
  baseX: number;
  baseY: number;
  parallax: number;
  angle: number;
  spin: number;
  size: number;
}

interface NebulaInstance {
  canvas: HTMLCanvasElement;
  baseX: number;
  baseY: number;
  parallax: number;
  driftX: number;
  driftPhase: number;
  width: number;
  height: number;
  alpha: number;
}

function createStarSprite(color: string, radius: number, withSpikes: boolean): HTMLCanvasElement {
  const size = Math.ceil(radius * 2 + 4);
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) return c;

  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, radius);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.28, color);
  grad.addColorStop(1, 'rgba(0,0,0,0)');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(half, half, radius, 0, Math.PI * 2);
  ctx.fill();

  if (withSpikes) {
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(0.5, half);
    ctx.lineTo(size - 0.5, half);
    ctx.moveTo(half, 0.5);
    ctx.lineTo(half, size - 0.5);
    ctx.stroke();
  }
  return c;
}

function createDeepStarLayer(
  width: number,
  height: number,
  count: number,
  minRadius: number,
  maxRadius: number
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = Math.max(width, 1);
  c.height = Math.max(height, 1);
  const ctx = c.getContext('2d');
  if (!ctx) return c;

  const palette = [
    '255, 255, 255',
    '244, 244, 245',
    '228, 228, 231',
    '254, 244, 150',
    '245, 237, 0',
  ];

  for (let i = 0; i < count; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const r = minRadius + Math.pow(Math.random(), 2.2) * (maxRadius - minRadius);
    const alpha = 0.22 + Math.random() * 0.72;
    const col = palette[i % 10 === 0 ? 4 : i % 6 === 0 ? 3 : i % 3 === 0 ? 1 : 0];

    if (r > 0.95) {
      const glow = ctx.createRadialGradient(x, y, 0, x, y, r * 2.4);
      glow.addColorStop(0, `rgba(${col}, ${alpha})`);
      glow.addColorStop(0.35, `rgba(${col}, ${alpha * 0.35})`);
      glow.addColorStop(1, `rgba(${col}, 0)`);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, r * 2.4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = `rgba(${col}, ${alpha})`;
      ctx.fillRect(x, y, r * 1.35, r * 1.35);
    }
  }
  return c;
}

function createNebulaCloudStamp(
  w: number,
  h: number,
  primaryRgb: string,
  accentRgb: string
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) return c;

  for (let i = 0; i < 12; i++) {
    const cx = w * (0.22 + Math.random() * 0.56);
    const cy = h * (0.24 + Math.random() * 0.52);
    const r = Math.min(w, h) * (0.18 + Math.random() * 0.24);
    const isAccent = i % 3 === 0;
    const col = isAccent ? accentRgb : primaryRgb;
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    grad.addColorStop(0, `rgba(${col}, ${isAccent ? 0.11 : 0.16})`);
    grad.addColorStop(0.45, `rgba(${col}, ${isAccent ? 0.04 : 0.06})`);
    grad.addColorStop(1, `rgba(${col}, 0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, r * 1.22, r * 0.78, Math.random() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  return c;
}

function createGalaxyStamp(
  stars: number,
  radius: number,
  arms: number,
  coreColor: string,
  armColor: string
): HTMLCanvasElement {
  const dim = Math.ceil(radius * 2 + 12);
  const c = document.createElement('canvas');
  c.width = dim;
  c.height = dim;
  const ctx = c.getContext('2d');
  if (!ctx) return c;

  const cx = dim / 2;
  const cy = dim / 2;

  const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 0.35);
  coreGrad.addColorStop(0, coreColor);
  coreGrad.addColorStop(0.45, armColor);
  coreGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = coreGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.35, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < stars; i++) {
    const rNorm = Math.pow(Math.random(), 1.6);
    const r = rNorm * radius;
    const armAngle = ((i % arms) / arms) * Math.PI * 2;
    const angle = armAngle + r * 0.13 + (Math.random() - 0.5) * (0.38 + rNorm * 0.62);
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r * 0.54;
    ctx.globalAlpha = (1 - rNorm * 0.72) * (0.26 + Math.random() * 0.42);
    ctx.fillStyle = rNorm < 0.26 ? coreColor : armColor;
    ctx.beginPath();
    ctx.arc(x, y, rNorm < 0.16 ? 1.2 : 0.75, 0, Math.PI * 2);
    ctx.fill();
  }
  return c;
}

/**
 * Unified Deep-Space Obsidian Backdrop (single rAF loop):
 * Consolidates the former dual-canvas starfield + shooting-star loops into
 * one GPU-efficient render pass — preserving the exact outer-space identity
 * while cutting main-thread & GPU fill-rate overhead sharply (especially on 4K & mobile).
 */
export function GlobalAnimatedBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let isMobile = width < 768;
    const computeDpr = (w: number) => (w < 768 ? 1 : w >= 2560 ? 1.25 : Math.min(window.devicePixelRatio || 1, 1.5));
    let dpr = computeDpr(width);
    let maxScroll = Math.max(document.documentElement.scrollHeight - height, 1);
    let cachedScrollY = window.scrollY;
    let lastScrollY = cachedScrollY;
    let scrollVelocity = 0;

    let farStarLayer = createDeepStarLayer(width, height, isMobile ? 360 : 980, 0.42, 0.92);
    let midStarLayer = createDeepStarLayer(width, height, isMobile ? 160 : 420, 0.64, 1.2);

    const syncSize = () => {
      const nextW = window.innerWidth;
      const nextH = window.innerHeight;
      const sizeChanged = Math.abs(nextW - width) > 36 || Math.abs(nextH - height) > 36;
      width = nextW;
      height = nextH;
      isMobile = width < 768;
      dpr = computeDpr(width);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      maxScroll = Math.max(document.documentElement.scrollHeight - height, 1);

      if (sizeChanged) {
        farStarLayer = createDeepStarLayer(width, height, isMobile ? 360 : 980, 0.42, 0.92);
        midStarLayer = createDeepStarLayer(width, height, isMobile ? 160 : 420, 0.64, 1.2);
      }
    };
    syncSize();

    const starSprites = [
      createStarSprite('rgba(255,255,255,0.9)', 2.8, false),
      createStarSprite('rgba(228,228,231,0.86)', 3.0, false),
      createStarSprite('rgba(251,245,112,0.86)', 3.0, false),
      createStarSprite('rgba(255,255,255,0.95)', 5.8, true),
      createStarSprite('rgba(245,237,0,0.9)', 5.4, true),
    ];

    const nebulae: NebulaInstance[] = [
      {
        canvas: createNebulaCloudStamp(460, 320, '20, 20, 25', '245, 237, 0'),
        baseX: 0.78,
        baseY: 0.16,
        parallax: 0.14,
        driftX: 14,
        driftPhase: 0.2,
        width: 560,
        height: 390,
        alpha: 0.18,
      },
      {
        canvas: createNebulaCloudStamp(440, 300, '16, 16, 20', '228, 228, 231'),
        baseX: 0.18,
        baseY: 0.46,
        parallax: 0.2,
        driftX: -12,
        driftPhase: 1.8,
        width: 520,
        height: 360,
        alpha: 0.16,
      },
      {
        canvas: createNebulaCloudStamp(460, 320, '20, 20, 24', '245, 237, 0'),
        baseX: 0.74,
        baseY: 0.78,
        parallax: 0.24,
        driftX: 15,
        driftPhase: 3.1,
        width: 540,
        height: 380,
        alpha: 0.16,
      },
    ];

    const galaxies: GalaxyInstance[] = [
      {
        canvas: createGalaxyStamp(72, 64, 2, 'rgba(251,245,112,0.88)', 'rgba(212,212,216,0.78)'),
        baseX: 0.13,
        baseY: 0.2,
        parallax: 0.18,
        angle: -0.35,
        spin: 0.00022,
        size: 162,
      },
      {
        canvas: createGalaxyStamp(64, 56, 2, 'rgba(255,255,255,0.9)', 'rgba(245,237,0,0.78)'),
        baseX: 0.87,
        baseY: 0.52,
        parallax: 0.28,
        angle: 0.42,
        spin: -0.00018,
        size: 138,
      },
      {
        canvas: createGalaxyStamp(62, 54, 2, 'rgba(244,244,245,0.88)', 'rgba(161,161,170,0.76)'),
        baseX: 0.21,
        baseY: 0.8,
        parallax: 0.22,
        angle: 0.18,
        spin: 0.00016,
        size: 146,
      },
    ];

    const activeStarCount = isMobile ? 76 : 210;
    const stars: Star[] = Array.from({ length: activeStarCount }, (_, i) => {
      const layer = i % 9 === 0 ? 2 : i % 3 === 0 ? 1 : 0;
      const spike = layer === 2 && i % 2 === 0;
      const spriteIdx = spike
        ? i % 4 === 0 ? 4 : 3
        : i % 6 === 0 ? 2 : i % 3 === 0 ? 1 : 0;
      return {
        x: Math.random() * width,
        baseY: Math.random() * height,
        zDepth: layer === 2 ? 0.58 : layer === 1 ? 0.32 : 0.16,
        speed: 0.72 + Math.random() * 1.45,
        phase: Math.random() * Math.PI * 2,
        size: layer === 2 ? 8.2 + Math.random() * 4.4 : layer === 1 ? 3.8 + Math.random() * 2.2 : 2.1 + Math.random() * 1.5,
        spriteIdx,
      };
    });

    // Time-based cinematic shooting star scheduler (~once every 5.0 seconds, independent of frame rate)
    interface ShootingStarState {
      active: boolean;
      startTime: number;
      duration: number;
      startX: number;
      startY: number;
      dx: number;
      dy: number;
      tailLen: number;
      warmGold: boolean;
      scale: number;
    }

    const createShootingStar = (nowMs: number, deepScrollBoost: boolean, isSecondary = false): ShootingStarState => {
      // Natural diagonal sweep across the upper-to-lower sky (varied left-to-right & right-to-left arcs)
      const leftToRight = Math.random() > 0.25;
      const startX = leftToRight
        ? width * (0.04 + Math.random() * 0.56)
        : width * (0.42 + Math.random() * 0.54);
      const startY = height * (0.05 + Math.random() * (deepScrollBoost ? 0.52 : 0.34));
      const travelDist = Math.min(width * (isSecondary ? 0.34 : 0.44), isMobile ? 340 : 620) * (0.85 + Math.random() * 0.3);
      const angleDeg = leftToRight ? 18 + Math.random() * 14 : 148 + Math.random() * 14;
      const rad = (angleDeg * Math.PI) / 180;

      return {
        active: true,
        startTime: nowMs,
        duration: isSecondary ? 1350 + Math.random() * 250 : 1550 + Math.random() * 350,
        startX,
        startY,
        dx: Math.cos(rad) * travelDist,
        dy: Math.sin(rad) * travelDist,
        tailLen: (isMobile ? 145 : 225) * (isSecondary ? 0.72 : 1.0 + (deepScrollBoost ? 0.16 : 0)),
        warmGold: isSecondary ? Math.random() > 0.5 : Math.random() > 0.38,
        scale: isSecondary ? 0.65 : 1.0,
      };
    };

    const primaryMeteor: ShootingStarState = {
      active: false,
      startTime: 0,
      duration: 1650,
      startX: 0,
      startY: 0,
      dx: 0,
      dy: 0,
      tailLen: 220,
      warmGold: true,
      scale: 1,
    };
    const secondaryMeteor: ShootingStarState = {
      active: false,
      startTime: 0,
      duration: 1400,
      startX: 0,
      startY: 0,
      dx: 0,
      dy: 0,
      tailLen: 160,
      warmGold: false,
      scale: 0.65,
    };

    let nextMeteorAt = performance.now() + 1800; // First graceful appearance ~1.8s after backdrop mounts
    let nextSecondaryAt = 0;

    const drawShootingStar = (st: ShootingStarState, nowMs: number, scrollBoost: number) => {
      if (!st.active) return;
      const t = (nowMs - st.startTime) / st.duration;
      if (t >= 1) {
        st.active = false;
        return;
      }

      // Smooth natural ease-out trajectory & atmospheric ablation fade envelope
      const eased = 1 - Math.pow(1 - t, 1.35);
      const x = st.startX + st.dx * eased;
      const y = st.startY + st.dy * eased - scrollVelocity * 0.25;
      const mag = Math.hypot(st.dx, st.dy) || 1;
      const ux = st.dx / mag;
      const uy = st.dy / mag;

      const fade = Math.pow(Math.sin(t * Math.PI), 0.72) * scrollBoost * st.scale;
      const tailLen = st.tailLen * (0.42 + 0.58 * Math.min(t * 2.2, 1));
      const tx = x - ux * tailLen;
      const ty = y - uy * tailLen;

      // 1. Wide soft plasma ionization glow sheath
      const auraGrad = ctx.createLinearGradient(tx, ty, x, y);
      auraGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      auraGrad.addColorStop(
        0.58,
        st.warmGold
          ? `rgba(245, 237, 0, ${0.09 * fade})`
          : `rgba(220, 230, 245, ${0.08 * fade})`
      );
      auraGrad.addColorStop(
        0.88,
        st.warmGold
          ? `rgba(251, 245, 112, ${0.24 * fade})`
          : `rgba(235, 242, 252, ${0.22 * fade})`
      );
      auraGrad.addColorStop(1, `rgba(255, 255, 255, ${0.46 * fade})`);
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(x, y);
      ctx.strokeStyle = auraGrad;
      ctx.lineWidth = isMobile ? 4.2 : 5.6;
      ctx.lineCap = 'round';
      ctx.stroke();

      // 2. Crisp razor incandescent core streak
      const coreGrad = ctx.createLinearGradient(tx + ux * tailLen * 0.14, ty + uy * tailLen * 0.14, x, y);
      coreGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      coreGrad.addColorStop(
        0.65,
        st.warmGold
          ? `rgba(254, 246, 150, ${0.48 * fade})`
          : `rgba(241, 245, 249, ${0.45 * fade})`
      );
      coreGrad.addColorStop(1, `rgba(255, 255, 255, ${0.98 * fade})`);
      ctx.beginPath();
      ctx.moveTo(tx + ux * tailLen * 0.14, ty + uy * tailLen * 0.14);
      ctx.lineTo(x, y);
      ctx.strokeStyle = coreGrad;
      ctx.lineWidth = isMobile ? 1.45 : 1.85;
      ctx.stroke();

      // 3. Tiny shedding micro-spark embers trailing behind head
      for (let k = 1; k <= 4; k++) {
        const lag = k * (isMobile ? 12 : 16);
        const jitter = Math.sin(t * 24 + k * 2.1) * (2.2 + k * 0.7);
        const sx = x - ux * lag - uy * jitter;
        const sy = y - uy * lag + ux * jitter;
        ctx.fillStyle = st.warmGold
          ? `rgba(251, 245, 112, ${(0.55 - k * 0.1) * fade})`
          : `rgba(244, 244, 245, ${(0.5 - k * 0.1) * fade})`;
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(0.6, 1.35 - k * 0.2), 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Pinpoint luminous meteor head flare + subtle horizontal diffraction spike
      const headRad = isMobile ? 7.5 : 10.5;
      const headGlow = ctx.createRadialGradient(x, y, 0, x, y, headRad);
      headGlow.addColorStop(0, `rgba(255, 255, 255, ${0.98 * fade})`);
      headGlow.addColorStop(
        0.28,
        st.warmGold
          ? `rgba(251, 245, 112, ${0.65 * fade})`
          : `rgba(226, 232, 240, ${0.58 * fade})`
      );
      headGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = headGlow;
      ctx.beginPath();
      ctx.arc(x, y, headRad, 0, Math.PI * 2);
      ctx.fill();

      // Subtle delicate diffraction glint at meteor head
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.42 * fade})`;
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(x - headRad * 0.9, y);
      ctx.lineTo(x + headRad * 0.9, y);
      ctx.moveTo(x, y - headRad * 0.55);
      ctx.lineTo(x, y + headRad * 0.55);
      ctx.stroke();
    };

    let pointerX = 0;
    let pointerY = 0;
    let smoothPX = 0;
    let smoothPY = 0;
    let isTabVisible = !document.hidden;

    const onScrollPassive = () => {
      cachedScrollY = window.scrollY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (isMobile) return;
      pointerX = (e.clientX / width - 0.5) * 18;
      pointerY = (e.clientY / height - 0.5) * 12;
    };

    const docResizeObserver = new ResizeObserver(() => {
      maxScroll = Math.max(document.documentElement.scrollHeight - height, 1);
    });
    docResizeObserver.observe(document.documentElement);

    window.addEventListener('scroll', onScrollPassive, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', syncSize, { passive: true });

    let rafId = 0;
    let tick = 0;
    let lastDraw = 0;

    const drawWrappedLayer = (layerCanvas: HTMLCanvasElement, yOffset: number, alpha: number) => {
      const wrappedY = ((yOffset % height) + height) % height;
      ctx.globalAlpha = alpha;
      ctx.drawImage(layerCanvas, 0, wrappedY - height);
      ctx.drawImage(layerCanvas, 0, wrappedY);
    };

    const render = (now = performance.now()) => {
      rafId = 0;
      if (!isTabVisible) return;

      // Throttle cleanly: ~30fps on mobile & 4K idle, ~45-60fps crisp on desktop
      const minStep = isMobile ? 33 : width >= 2560 ? 24 : 20;
      if (lastDraw !== 0 && now - lastDraw < minStep) {
        rafId = requestAnimationFrame(render);
        return;
      }
      lastDraw = now;
      tick += isMobile ? 0.028 : 0.018;

      const deltaScroll = cachedScrollY - lastScrollY;
      lastScrollY = cachedScrollY;
      scrollVelocity = scrollVelocity * 0.86 + deltaScroll * 0.14;
      const scrollNorm = cachedScrollY / maxScroll;

      smoothPX += (pointerX - smoothPX) * 0.05;
      smoothPY += (pointerY - smoothPY) * 0.05;

      ctx.clearRect(0, 0, width, height);

      // 1. Deep Far & Mid Starfield Layers
      drawWrappedLayer(farStarLayer, -(cachedScrollY * 0.06 + tick * 1.1), 0.84);
      drawWrappedLayer(midStarLayer, -(cachedScrollY * 0.14 + tick * 2.5), 0.88);

      // 2. Subtle Obsidian-Gold Cosmic Nebulae
      for (let i = 0; i < nebulae.length; i++) {
        const n = nebulae[i];
        const nx = n.baseX * width + Math.sin(tick * 0.22 + n.driftPhase) * n.driftX - smoothPX * 0.26;
        const ny = n.baseY * height - scrollNorm * height * n.parallax - smoothPY * 0.26;
        if (ny < -n.height || ny > height + n.height) continue;
        ctx.globalAlpha = n.alpha;
        ctx.drawImage(n.canvas, nx - n.width * 0.5, ny - n.height * 0.5, n.width, n.height);
      }

      // 3. Distant Rotating Galaxies
      for (let i = 0; i < galaxies.length; i++) {
        const g = galaxies[i];
        if (!prefersReduced) g.angle += g.spin;
        const gx = g.baseX * width - smoothPX * 0.36;
        const gy = g.baseY * height - scrollNorm * height * g.parallax - smoothPY * 0.36;
        if (gy < -g.size || gy > height + g.size) continue;
        ctx.globalAlpha = 0.72;
        if (isMobile) {
          ctx.drawImage(g.canvas, gx - g.size / 2, gy - g.size / 2, g.size, g.size);
        } else {
          ctx.save();
          ctx.translate(gx, gy);
          ctx.rotate(g.angle);
          ctx.drawImage(g.canvas, -g.size / 2, -g.size / 2, g.size, g.size);
          ctx.restore();
        }
      }

      // 4. Twinkling Foreground Stars
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const twinkle = prefersReduced
          ? 0.78
          : 0.36 + 0.64 * Math.sin(tick * s.speed + s.phase);
        const sx = ((s.x - smoothPX * s.zDepth) % width + width) % width;
        const sy =
          ((s.baseY - cachedScrollY * s.zDepth * 0.34 - tick * (2.2 + s.zDepth * 5.2) - smoothPY * s.zDepth) %
            height +
            height) %
          height;
        ctx.globalAlpha = twinkle;
        const half = s.size / 2;
        ctx.drawImage(starSprites[s.spriteIdx], sx - half, sy - half, s.size, s.size);
      }

      // 5. Realistic Cinematic Shooting Star (~once every 5 seconds, heightened when scrolled down)
      ctx.globalAlpha = 1;
      if (!prefersReduced) {
        const scrollRatio = Math.min(Math.max(cachedScrollY / 680, 0), 1);
        const scrollBoost = 0.68 + scrollRatio * 0.44; // Tasteful in Hero, richer & brighter while scrolling down
        const deepScroll = scrollRatio > 0.35;

        if (!primaryMeteor.active && now >= nextMeteorAt) {
          Object.assign(primaryMeteor, createShootingStar(now, deepScroll, false));
          nextMeteorAt = now + 4700 + Math.random() * 750; // ~5 seconds cadence
          if (deepScroll && !isMobile && Math.random() > 0.42) {
            nextSecondaryAt = now + 620 + Math.random() * 680;
          }
        }
        if (nextSecondaryAt > 0 && now >= nextSecondaryAt && !secondaryMeteor.active) {
          Object.assign(secondaryMeteor, createShootingStar(now, true, true));
          nextSecondaryAt = 0;
        }

        drawShootingStar(secondaryMeteor, now, scrollBoost);
        drawShootingStar(primaryMeteor, now, scrollBoost);
      }

      if (!prefersReduced && isTabVisible) {
        rafId = requestAnimationFrame(render);
      }
    };

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible && !prefersReduced && rafId === 0) {
        rafId = requestAnimationFrame(render);
      } else if (!isTabVisible && rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    render();

    return () => {
      if (rafId !== 0) cancelAnimationFrame(rafId);
      docResizeObserver.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('scroll', onScrollPassive);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', syncSize);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#010103] select-none"
      style={{
        backgroundImage:
          'radial-gradient(circle at 18% 22%, rgba(245, 237, 0, 0.042), transparent 42%), radial-gradient(circle at 78% 46%, rgba(255, 255, 255, 0.018), transparent 46%), radial-gradient(circle at 82% 84%, rgba(245, 237, 0, 0.036), transparent 44%)',
      }}
      aria-hidden="true"
    >
      {/* Subtle Architectural Hairline Grid Overlay (Masked Cleanly at Edges) */}
      <div
        className="pointer-events-none absolute inset-0 opacity-65 sm:opacity-80"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255, 255, 255, 0.028) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.028) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
          maskImage:
            'radial-gradient(ellipse 86% 78% at 50% 45%, rgba(0,0,0,0.85) 22%, transparent 92%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 86% 78% at 50% 45%, rgba(0,0,0,0.85) 22%, transparent 92%)',
        }}
      />

      {/* Unified Deep-Space Canvas: Baked Starfield + Nebulae + Galaxies + Shooting Stars */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}

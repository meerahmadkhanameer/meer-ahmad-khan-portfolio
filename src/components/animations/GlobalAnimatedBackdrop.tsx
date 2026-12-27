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
    // Cap background starfield DPR to 1.25 max (visually soft/crisp, cuts GPU fill-rate up to 55%)
    const computeDpr = (w: number) => (w < 768 ? 1 : Math.min(window.devicePixelRatio || 1, 1.25));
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

    // Pre-baked shooting star head halos eliminate per-frame createRadialGradient allocations
    const meteorHaloWarm = createStarSprite('rgba(251,245,112,0.52)', 5.0, false);
    const meteorHaloCool = createStarSprite('rgba(226,232,240,0.48)', 5.0, false);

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

    // Enhanced small realistic shooting stars:
    // original compact head size (1.9px) & slender streak, with longer, smoother, more luminous fading trails
    const meteorCount = isMobile ? 2 : 4;
    const meteors = Array.from({ length: meteorCount }, (_, idx) => {
      const speedScale = 0.86 + (idx % 3) * 0.14;
      const baseLen = isMobile ? 150 + (idx % 2) * 55 : 230 + (idx % 3) * 58;
      const baseVx = (3.85 + (idx % 2) * 0.75) * speedScale;
      const baseVy = (1.05 + (idx % 3) * 0.28) * speedScale;
      return {
        x: width * (0.06 + ((idx * 0.24) % 0.62)),
        y: height * (0.08 + ((idx * 0.21) % 0.58)),
        len: baseLen,
        vx: baseVx,
        vy: baseVy,
        progress: 0,
        rate: 0.0068 + (idx % 3) * 0.001,
        cooldown: idx === 0 ? 16 : idx * 95 + 36,
        warmYellow: idx % 2 === 0,
      };
    });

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

    let resizeRaf = 0;
    const docResizeObserver = new ResizeObserver(() => {
      if (resizeRaf) return;
      resizeRaf = window.requestAnimationFrame(() => {
        resizeRaf = 0;
        maxScroll = Math.max(document.documentElement.scrollHeight - height, 1);
      });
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

      // Mobile runs cleanly at ~30fps; desktop runs phase-locked to display rAF with delta scaling
      // (eliminates beat-frequency judder against 60Hz/120Hz/144Hz monitors).
      if (isMobile && lastDraw !== 0 && now - lastDraw < 32) {
        rafId = requestAnimationFrame(render);
        return;
      }
      const dt = lastDraw === 0 ? 1 : Math.min(2.5, Math.max(0.25, (now - lastDraw) / 16.6667));
      lastDraw = now;
      tick += (isMobile ? 0.022 : 0.016) * dt;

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

      // 5. Small realistic shooting stars with longer, smoother, more luminous glowing trails
      ctx.globalAlpha = 1;
      if (!prefersReduced) {
        for (let m = 0; m < meteors.length; m++) {
          const st = meteors[m];
          if (st.cooldown > 0) {
            st.cooldown -= dt;
            continue;
          }

          // Subtle natural deceleration normalized by frame delta for silky motion at any Hz
          const velFactor = 1.0 - st.progress * 0.22;
          st.x += st.vx * velFactor * dt;
          st.y += st.vy * velFactor * dt - scrollVelocity * 0.09;
          st.progress += st.rate * dt;

          if (st.progress >= 1 || st.x > width + st.len || st.y > height + 140) {
            st.x = width * (0.04 + Math.random() * 0.58);
            st.y = height * (0.05 + Math.random() * 0.62);
            st.progress = 0;
            st.cooldown = 120 + Math.floor(Math.random() * 190);
            continue;
          }

          // Elegant fade-in, smooth bright cruise, long delicate fade-out
          const fade = Math.pow(Math.sin(st.progress * Math.PI), 0.68);
          const mag = Math.hypot(st.vx, st.vy) || 1;
          const ux = st.vx / mag;
          const uy = st.vy / mag;
          // Trail lengthens gracefully along trajectory while staying slender & realistic
          const tailLen = st.len * (0.48 + 0.52 * Math.pow(st.progress, 0.45));
          const tx = st.x - ux * tailLen;
          const ty = st.y - uy * tailLen;

          // Layer 1: delicate feathered atmospheric glow sheath (slender 2.8px — keeps small size)
          const auraGrad = ctx.createLinearGradient(tx, ty, st.x, st.y);
          auraGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
          auraGrad.addColorStop(
            0.35,
            st.warmYellow
              ? `rgba(245, 237, 0, ${0.06 * fade})`
              : `rgba(226, 232, 240, ${0.055 * fade})`
          );
          auraGrad.addColorStop(
            0.78,
            st.warmYellow
              ? `rgba(245, 237, 0, ${0.19 * fade})`
              : `rgba(226, 232, 240, ${0.17 * fade})`
          );
          auraGrad.addColorStop(1, `rgba(255, 255, 255, ${0.36 * fade})`);
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(st.x, st.y);
          ctx.strokeStyle = auraGrad;
          ctx.lineWidth = 2.8;
          ctx.lineCap = 'round';
          ctx.stroke();

          // Layer 2: crisp slender glowing core streak (original 1.1px width, multi-stop smooth fade)
          const coreGrad = ctx.createLinearGradient(tx, ty, st.x, st.y);
          coreGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
          coreGrad.addColorStop(
            0.32,
            st.warmYellow
              ? `rgba(251, 245, 112, ${0.14 * fade})`
              : `rgba(226, 232, 240, ${0.12 * fade})`
          );
          coreGrad.addColorStop(
            0.7,
            st.warmYellow
              ? `rgba(251, 245, 112, ${0.52 * fade})`
              : `rgba(241, 245, 249, ${0.48 * fade})`
          );
          coreGrad.addColorStop(1, `rgba(255, 255, 255, ${0.98 * fade})`);
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(st.x, st.y);
          ctx.strokeStyle = coreGrad;
          ctx.lineWidth = 1.1;
          ctx.lineCap = 'round';
          ctx.stroke();

          // Layer 3: pinpoint small luminous star head using pre-baked halo sprite (zero allocation)
          ctx.globalAlpha = fade;
          ctx.drawImage(
            st.warmYellow ? meteorHaloWarm : meteorHaloCool,
            st.x - 5.5,
            st.y - 5.5,
            11,
            11
          );
          ctx.globalAlpha = 1;

          ctx.fillStyle = st.warmYellow
            ? `rgba(254, 248, 175, ${0.96 * fade})`
            : `rgba(255, 255, 255, ${0.98 * fade})`;
          ctx.beginPath();
          ctx.arc(st.x, st.y, 1.9, 0, Math.PI * 2);
          ctx.fill();
        }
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
      if (resizeRaf !== 0) cancelAnimationFrame(resizeRaf);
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
        contain: 'strict',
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

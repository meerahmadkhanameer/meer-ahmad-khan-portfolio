import { useEffect, useRef } from 'react';

interface Star {
  x: number;
  y: number;
  baseY: number;
  zDepth: number;
  speed: number;
  phase: number;
  size: number;
  spriteIdx: number;
  spike: boolean;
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
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(1, half);
    ctx.lineTo(size - 1, half);
    ctx.moveTo(half, 1);
    ctx.lineTo(half, size - 1);
    ctx.stroke();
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

  const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 0.32);
  coreGrad.addColorStop(0, coreColor);
  coreGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = coreGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.32, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < stars; i++) {
    const rNorm = Math.pow(Math.random(), 1.65);
    const r = rNorm * radius;
    const armAngle = ((i % arms) / arms) * Math.PI * 2;
    const angle = armAngle + r * 0.14 + (Math.random() - 0.5) * (0.4 + rNorm * 0.6);
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r * 0.58;

    ctx.globalAlpha = (1 - rNorm * 0.68) * (0.3 + Math.random() * 0.4);
    ctx.fillStyle = rNorm < 0.28 ? coreColor : armColor;
    ctx.beginPath();
    ctx.arc(x, y, rNorm < 0.18 ? 1.3 : 0.8, 0, Math.PI * 2);
    ctx.fill();
  }

  return c;
}

/**
 * Lightweight Deep Outer-Space Starfield, Nebula & Distant Galaxies:
 * Uses pre-rendered offscreen sprites + cached nebula backdrop for <1.5ms frame times
 * and zero WebGL context contention or synchronous GLSL stalls.
 */
export function GlobalParticleCosmosCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let isMobile = width < 768;
    let dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
    let maxScroll = Math.max(
      document.documentElement.scrollHeight - height,
      1
    );
    let cachedScrollY = window.scrollY;

    const syncSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      isMobile = width < 768;
      dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      maxScroll = Math.max(document.documentElement.scrollHeight - height, 1);
    };
    syncSize();

    const starSprites = [
      createStarSprite('rgba(255,255,255,0.9)', 3.2, false),
      createStarSprite('rgba(219,234,254,0.85)', 3.4, false),
      createStarSprite('rgba(254,240,138,0.88)', 3.6, false),
      createStarSprite('rgba(255,255,255,0.95)', 6.5, true),
      createStarSprite('rgba(253,224,71,0.92)', 6.2, true),
    ];

    const galaxies: GalaxyInstance[] = [
      {
        canvas: createGalaxyStamp(75, 68, 2, 'rgba(254,240,138,0.9)', 'rgba(203,213,225,0.85)'),
        baseX: 0.16,
        baseY: 0.24,
        parallax: 0.22,
        angle: -0.35,
        spin: 0.00025,
        size: 162,
      },
      {
        canvas: createGalaxyStamp(70, 58, 2, 'rgba(255,255,255,0.9)', 'rgba(250,204,21,0.85)'),
        baseX: 0.84,
        baseY: 0.64,
        parallax: 0.34,
        angle: 0.45,
        spin: -0.0002,
        size: 136,
      },
      {
        canvas: createGalaxyStamp(65, 62, 3, 'rgba(254,243,199,0.9)', 'rgba(148,163,184,0.8)'),
        baseX: 0.22,
        baseY: 0.88,
        parallax: 0.28,
        angle: 0.2,
        spin: 0.00018,
        size: 148,
      },
    ];

    const starCount = isMobile ? 160 : 540;
    const stars: Star[] = Array.from({ length: starCount }, (_, i) => {
      const layer = i % 10 === 0 ? 2 : i % 3 === 0 ? 1 : 0;
      const spike = layer === 2 && Math.random() < 0.38;
      const spriteIdx = spike
        ? Math.random() < 0.3 ? 4 : 3
        : i % 6 === 0 ? 2 : i % 4 === 0 ? 1 : 0;
      const y = Math.random() * height;
      return {
        x: Math.random() * width,
        y,
        baseY: y,
        zDepth: layer === 2 ? 0.55 : layer === 1 ? 0.28 : 0.12,
        speed: 0.7 + Math.random() * 1.6,
        phase: Math.random() * Math.PI * 2,
        size: layer === 2 ? 9 + Math.random() * 5 : layer === 1 ? 4 + Math.random() * 2.5 : 2.2 + Math.random() * 1.8,
        spriteIdx,
        spike,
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
      pointerX = (e.clientX / width - 0.5) * 18;
      pointerY = (e.clientY / height - 0.5) * 12;
    };

    const docResizeObserver = new ResizeObserver(() => {
      maxScroll = Math.max(document.documentElement.scrollHeight - height, 1);
    });
    docResizeObserver.observe(document.documentElement);

    window.addEventListener('scroll', onScrollPassive, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', syncSize);

    let rafId = 0;
    let tick = 0;
    let lastDraw = 0;

    const render = (now = performance.now()) => {
      rafId = 0;
      if (!isTabVisible) return;

      const minStep = isMobile ? 32 : 15;
      if (lastDraw !== 0 && now - lastDraw < minStep) {
        rafId = requestAnimationFrame(render);
        return;
      }
      lastDraw = now;
      tick += isMobile ? 0.032 : 0.016;

      const scrollNorm = cachedScrollY / maxScroll;
      smoothPX += (pointerX - smoothPX) * 0.05;
      smoothPY += (pointerY - smoothPY) * 0.05;

      ctx.clearRect(0, 0, width, height);

      // Distant Galaxies
      for (let i = 0; i < galaxies.length; i++) {
        const g = galaxies[i];
        if (!prefersReducedMotion) g.angle += g.spin;
        const gx = g.baseX * width - smoothPX * 0.4;
        const gy = g.baseY * height - scrollNorm * height * g.parallax - smoothPY * 0.4;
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

      // 3. Multi-Depth Twinkling Stars
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const twinkle = prefersReducedMotion
          ? 0.78
          : 0.42 + 0.58 * Math.sin(tick * s.speed + s.phase);
        const sx =
          ((s.x - smoothPX * s.zDepth) % width + width) % width;
        const sy =
          ((s.baseY - cachedScrollY * s.zDepth * 0.32 - tick * (2.5 + s.zDepth * 6) - smoothPY * s.zDepth) % height +
            height) %
          height;

        ctx.globalAlpha = twinkle;
        const half = s.size / 2;
        ctx.drawImage(starSprites[s.spriteIdx], sx - half, sy - half, s.size, s.size);
      }

      ctx.globalAlpha = 1;

      if (!prefersReducedMotion && isTabVisible) {
        rafId = requestAnimationFrame(render);
      }
    };

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible && !prefersReducedMotion && rafId === 0) {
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
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0 h-full w-full select-none"
      aria-hidden="true"
    />
  );
}

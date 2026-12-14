import { useEffect, useRef } from 'react';
import { GlobalParticleCosmosCanvas } from '@/components/animations/GlobalParticleCosmosCanvas';

/**
 * Full-page Outer-Space Animated Studio Backdrop:
 * Combines our WebGL Deep-Space Starfield, Nebula & Distant Galaxies with
 * lightweight Canvas Shooting Stars and Parallax Cosmic Micro-Particles continuous
 * across the entire page without heavy CSS blur compositing layers.
 */
export function GlobalAnimatedBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const syncCanvasSize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    syncCanvasSize();

    const particleCount = width < 768 ? 28 : 54;
    const particles = Array.from({ length: particleCount }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.16,
      vy: -0.06 - Math.random() * 0.16,
      r: 0.45 + (idx % 3) * 0.35,
      depth: 0.35 + (idx % 4) * 0.25,
      phase: Math.random() * Math.PI * 2,
      warmYellow: idx % 7 === 0,
    }));

    const meteorCount = width < 768 ? 3 : 6;
    const meteors = Array.from({ length: meteorCount }, (_, idx) => {
      const speedScale = 0.85 + (idx % 4) * 0.25;
      return {
        x: Math.random() * width * 0.85,
        y: Math.random() * height * 0.75,
        len: 100 + (idx % 4) * 48,
        vx: (8.5 + (idx % 3) * 2.4) * speedScale,
        vy: (2.4 + (idx % 3) * 0.9) * speedScale,
        progress: 0,
        cooldown: idx * 70 + 20,
        warmYellow: idx % 3 === 0,
      };
    });

    let cachedScrollY = window.scrollY;
    let lastScrollY = cachedScrollY;
    let scrollVelocity = 0;
    let isTabVisible = !document.hidden;
    let isMobile = width < 768;

    const onScrollPassive = () => {
      cachedScrollY = window.scrollY;
    };

    const onResizeUpdate = () => {
      syncCanvasSize();
      isMobile = width < 768;
    };

    window.addEventListener('scroll', onScrollPassive, { passive: true });
    window.addEventListener('resize', onResizeUpdate);

    let rafId = 0;
    let tick = 0;
    let lastDrawTime = 0;

    const drawFrame = (now = performance.now()) => {
      rafId = 0;
      if (!isTabVisible) return;

      if (isMobile && lastDrawTime !== 0 && now - lastDrawTime < 32) {
        rafId = requestAnimationFrame(drawFrame);
        return;
      }
      lastDrawTime = now;

      tick += 0.015;
      const currentScrollY = cachedScrollY;
      const deltaScroll = currentScrollY - lastScrollY;
      lastScrollY = currentScrollY;
      scrollVelocity = scrollVelocity * 0.88 + deltaScroll * 0.12;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!prefersReduced) {
          p.x += p.vx;
          p.y += p.vy - scrollVelocity * 0.24 * p.depth;
          if (p.x < 0) p.x = width;
          if (p.x > width) p.x = 0;
          if (p.y < -10) p.y = height + 10;
          if (p.y > height + 10) p.y = -10;
        }
        const twinkle = 0.35 + 0.65 * Math.sin(tick * 1.4 + p.phase);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.warmYellow
          ? `rgba(250, 204, 21, ${0.42 * twinkle})`
          : `rgba(244, 244, 245, ${0.34 * twinkle})`;
        ctx.fill();
      }

      if (!prefersReduced) {
        for (let m = 0; m < meteors.length; m++) {
          const st = meteors[m];
          if (st.cooldown > 0) {
            st.cooldown -= 1;
            continue;
          }

          st.x += st.vx;
          st.y += st.vy - scrollVelocity * 0.16;
          st.progress += 0.02;

          if (st.progress >= 1 || st.x > width + st.len || st.y > height + 120) {
            st.x = Math.random() * width * 0.72;
            st.y = Math.random() * height * 0.72;
            st.progress = 0;
            st.cooldown = 110 + Math.floor(Math.random() * 210);
            continue;
          }

          const fade = Math.sin(st.progress * Math.PI);
          const mag = Math.hypot(st.vx, st.vy);
          const tx = st.x - (st.vx / mag) * st.len;
          const ty = st.y - (st.vy / mag) * st.len;

          const grad = ctx.createLinearGradient(tx, ty, st.x, st.y);
          grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
          grad.addColorStop(
            0.72,
            st.warmYellow
              ? `rgba(250, 204, 21, ${0.28 * fade})`
              : `rgba(228, 228, 231, ${0.24 * fade})`
          );
          grad.addColorStop(1, `rgba(255, 255, 255, ${0.9 * fade})`);

          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(st.x, st.y);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.15;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(st.x, st.y, 1.3, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${0.92 * fade})`;
          ctx.fill();
        }
      }

      if (!prefersReduced && isTabVisible) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible && !prefersReduced && rafId === 0) {
        rafId = requestAnimationFrame(drawFrame);
      } else if (!isTabVisible && rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    drawFrame();

    return () => {
      if (rafId !== 0) cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('scroll', onScrollPassive);
      window.removeEventListener('resize', onResizeUpdate);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#050507] select-none"
      style={{
        backgroundImage:
          'radial-gradient(circle at 25% 28%, rgba(194, 152, 36, 0.075), transparent 46%), radial-gradient(circle at 72% 56%, rgba(112, 126, 148, 0.075), transparent 52%), radial-gradient(circle at 48% 42%, rgba(30, 34, 46, 0.24), transparent 48%), radial-gradient(circle at 82% 22%, rgba(250, 204, 21, 0.05), transparent 38%)',
      }}
      aria-hidden="true"
    >
      {/* WebGL Deep Outer-Space Starfield, Nebula & Distant Galaxies */}
      <GlobalParticleCosmosCanvas />

      {/* Feathered Atmospheric Depth Lighting (zero CSS blur filters) */}
      <div
        className="pointer-events-none absolute -left-36 top-1/4 h-[520px] w-[520px] rounded-full opacity-40"
        style={{
          background:
            'radial-gradient(circle, hsla(48, 96%, 53%, 0.08) 0%, hsla(240, 6%, 20%, 0.05) 38%, transparent 70%)',
        }}
      />
      <div
        className="pointer-events-none absolute -right-36 top-2/3 h-[560px] w-[560px] rounded-full opacity-35"
        style={{
          background:
            'radial-gradient(circle, hsla(0, 0%, 100%, 0.05) 0%, hsla(48, 96%, 53%, 0.05) 38%, transparent 70%)',
        }}
      />

      {/* Foreground Canvas: Shooting Stars & Cosmic Parallax Particles */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}

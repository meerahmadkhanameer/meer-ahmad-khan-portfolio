import { useEffect, useRef } from 'react';
import { GlobalParticleCosmosCanvas } from '@/components/animations/GlobalParticleCosmosCanvas';

/**
 * Full-page Deep Outer-Space Studio Backdrop:
 * - Rich obsidian darkness (#010205) amplifying starfield, galaxy, and 3D Earth contrast
 * - Natural normal-speed shooting stars with tapered ionization trails & head flares
 * - Scroll-parallax micro-particles continuous above and below every section.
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

    const particleCount = width < 768 ? 40 : 84;
    const particles = Array.from({ length: particleCount }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.18,
      vy: -0.05 - Math.random() * 0.18,
      r: 0.45 + (idx % 4) * 0.32,
      depth: 0.35 + (idx % 5) * 0.24,
      phase: Math.random() * Math.PI * 2,
      warmYellow: idx % 5 === 0,
    }));

    // Realistic normal-speed shooting stars (~1.9s-2.5s smooth arc with tapered ionized plasma plume)
    const meteorCount = width < 768 ? 3 : 6;
    const meteors = Array.from({ length: meteorCount }, (_, idx) => {
      const speedScale = 0.86 + (idx % 4) * 0.16;
      return {
        x: width * (0.1 + ((idx * 0.23) % 0.65)),
        y: height * (0.08 + ((idx * 0.19) % 0.68)),
        len: 120 + (idx % 4) * 44,
        vx: (4.2 + (idx % 3) * 0.85) * speedScale,
        vy: (1.15 + (idx % 3) * 0.36) * speedScale,
        progress: 0,
        rate: 0.0078 + (idx % 3) * 0.0014,
        cooldown: idx === 0 ? 18 : idx * 95 + 35,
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
          ? `rgba(250, 204, 21, ${0.44 * twinkle})`
          : `rgba(226, 232, 240, ${0.32 * twinkle})`;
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
          st.y += st.vy - scrollVelocity * 0.14;
          st.progress += st.rate;

          if (st.progress >= 1 || st.x > width + st.len || st.y > height + 140) {
            st.x = Math.random() * width * 0.68;
            st.y = Math.random() * height * 0.72;
            st.progress = 0;
            st.cooldown = 140 + Math.floor(Math.random() * 240);
            continue;
          }

          // Natural parabolic ablation flare peaking softly near mid-arc
          const fade = Math.pow(Math.sin(st.progress * Math.PI), 0.78);
          const mag = Math.hypot(st.vx, st.vy);
          const tailLen = st.len * (0.55 + 0.45 * fade);
          const tx = st.x - (st.vx / mag) * tailLen;
          const ty = st.y - (st.vy / mag) * tailLen;

          // 1. Soft atmospheric plasma sheath around trail
          const auraGrad = ctx.createLinearGradient(tx, ty, st.x, st.y);
          auraGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
          auraGrad.addColorStop(
            0.7,
            st.warmYellow
              ? `rgba(250, 204, 21, ${0.14 * fade})`
              : `rgba(56, 189, 248, ${0.16 * fade})`
          );
          auraGrad.addColorStop(1, `rgba(255, 255, 255, ${0.38 * fade})`);
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(st.x, st.y);
          ctx.strokeStyle = auraGrad;
          ctx.lineWidth = 3.1;
          ctx.stroke();

          // 2. Crisp core streak
          const coreGrad = ctx.createLinearGradient(tx, ty, st.x, st.y);
          coreGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
          coreGrad.addColorStop(
            0.68,
            st.warmYellow
              ? `rgba(254, 240, 138, ${0.42 * fade})`
              : `rgba(186, 230, 253, ${0.42 * fade})`
          );
          coreGrad.addColorStop(1, `rgba(255, 255, 255, ${0.95 * fade})`);
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(st.x, st.y);
          ctx.strokeStyle = coreGrad;
          ctx.lineWidth = 1.05;
          ctx.stroke();

          // 3. Pinpoint incandescent flare head
          const headGlow = ctx.createRadialGradient(st.x, st.y, 0, st.x, st.y, 5.2);
          headGlow.addColorStop(0, `rgba(255, 255, 255, ${0.98 * fade})`);
          headGlow.addColorStop(
            0.35,
            st.warmYellow
              ? `rgba(250, 204, 21, ${0.45 * fade})`
              : `rgba(125, 211, 252, ${0.45 * fade})`
          );
          headGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = headGlow;
          ctx.beginPath();
          ctx.arc(st.x, st.y, 5.2, 0, Math.PI * 2);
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
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#010205] select-none"
      style={{
        backgroundImage:
          'radial-gradient(circle at 22% 24%, rgba(250, 204, 21, 0.048), transparent 44%), radial-gradient(circle at 76% 48%, rgba(56, 189, 248, 0.038), transparent 48%), radial-gradient(circle at 48% 55%, rgba(14, 18, 28, 0.14), transparent 52%), radial-gradient(circle at 82% 84%, rgba(250, 204, 21, 0.045), transparent 42%)',
      }}
      aria-hidden="true"
    >
      {/* Multi-Depth Outer-Space Starfield, Nebula Clouds & Distant Galaxies */}
      <GlobalParticleCosmosCanvas />

      {/* Feathered Atmospheric Depth Lighting (restrained so space stays genuinely dark) */}
      <div
        className="pointer-events-none absolute -left-36 top-1/4 h-[520px] w-[520px] rounded-full opacity-28"
        style={{
          background:
            'radial-gradient(circle, hsla(48, 96%, 53%, 0.065) 0%, hsla(240, 6%, 14%, 0.04) 38%, transparent 70%)',
        }}
      />
      <div
        className="pointer-events-none absolute -right-36 top-2/3 h-[560px] w-[560px] rounded-full opacity-25"
        style={{
          background:
            'radial-gradient(circle, hsla(0, 0%, 100%, 0.04) 0%, hsla(48, 96%, 53%, 0.04) 38%, transparent 70%)',
        }}
      />

      {/* Foreground Canvas: Normal-Speed Shooting Stars & Cosmic Parallax Particles */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}

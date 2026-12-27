import { useEffect, useRef, useState } from 'react';
import {
  Activity,
  Box,
  CheckCircle2,
  Cloud,
  Code2,
  Compass,
  Database,
  Figma,
  FileText,
  GitBranch,
  Globe,
  Layers,
  Network,
  Palette,
  Server,
  ShieldCheck,
  Sparkles,
  Target,
  Terminal,
  TrendingUp,
  Workflow,
  type LucideIcon,
} from 'lucide-react';
import { PROCESS_STAGES } from '@/data/profile';
import { Reveal } from '@/components/ui/Reveal';

interface StageVisualMeta {
  accentClass: string;
  pillIcons: readonly [LucideIcon, LucideIcon, LucideIcon];
}

const STAGE_META: Record<string, StageVisualMeta> = {
  '01': { accentClass: 'text-amber-400', pillIcons: [FileText, Compass, Target] },
  '02': { accentClass: 'text-sky-400', pillIcons: [Database, Network, GitBranch] },
  '03': { accentClass: 'text-violet-400', pillIcons: [Figma, Sparkles, Palette] },
  '04': { accentClass: 'text-emerald-400', pillIcons: [Code2, Server, Terminal] },
  '05': { accentClass: 'text-teal-400', pillIcons: [CheckCircle2, ShieldCheck, Layers] },
  '06': { accentClass: 'text-blue-400', pillIcons: [Box, Workflow, Cloud] },
  '07': { accentClass: 'text-yellow-400', pillIcons: [Activity, Globe, TrendingUp] },
};

interface ParticlePoint {
  x: number;
  y: number;
  z: number;
  r: number;
  gold: boolean;
}

/**
 * Centered stippled ringed-planet hologram above the process cards,
 * rendered on a viewport-aware canvas so off-screen sections add zero CPU overhead.
 */
function OrbitalPlanetBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    if (!canvas || !host) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 500;
    const height = 240;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const spherePoints: ParticlePoint[] = [];
    const sphereCount = 980;
    const radius = 84;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < sphereCount; i++) {
      const y = 1 - (i / (sphereCount - 1)) * 2;
      const rSlice = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      spherePoints.push({
        x: Math.cos(theta) * rSlice * radius,
        y: y * radius,
        z: Math.sin(theta) * rSlice * radius,
        r: i % 4 === 0 ? 1.45 : 1.0,
        gold: i % 3 === 0,
      });
    }

    const ringPoints: ParticlePoint[] = [];
    const ringCount = 1280;
    const tilt = 0.23;
    const yawTilt = -0.11;
    for (let i = 0; i < ringCount; i++) {
      const a = (i / ringCount) * Math.PI * 2 + (i % 9) * 0.014;
      const band = 114 + ((i * 37) % 66);
      const rx = Math.cos(a) * band;
      const rz = Math.sin(a) * band;
      const ry = rz * Math.sin(tilt) + rx * Math.sin(yawTilt) * 0.3;
      ringPoints.push({
        x: rx,
        y: ry,
        z: rz * Math.cos(tilt),
        r: i % 5 === 0 ? 1.55 : 1.0,
        gold: i % 5 !== 0,
      });
    }

    const renderFrame = (angle: number) => {
      ctx.clearRect(0, 0, width, height);
      const cx = width * 0.5;
      const cy = height * 0.52;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);

      const drawList: { x: number; y: number; z: number; r: number; alpha: number; gold: boolean }[] = [];

      for (const p of spherePoints) {
        const rx = p.x * cosA - p.z * sinA;
        const rz = p.x * sinA + p.z * cosA;
        if (rz < -radius * 0.28) continue;
        const depth = (rz + radius) / (radius * 2);
        drawList.push({
          x: cx + rx,
          y: cy + p.y,
          z: rz,
          r: p.r,
          alpha: Math.max(0.14, Math.min(0.88, 0.24 + depth * 0.64)),
          gold: p.gold,
        });
      }

      for (const p of ringPoints) {
        const rx = p.x * cosA - p.z * sinA;
        const rz = p.x * sinA + p.z * cosA;
        // Occlude ring dots passing directly behind the planetary core
        if (rz < 0 && Math.hypot(rx, p.y) < radius * 0.94) continue;
        const depth = (rz + 180) / 360;
        drawList.push({
          x: cx + rx,
          y: cy + p.y,
          z: rz,
          r: p.r,
          alpha: Math.max(0.18, Math.min(0.92, 0.28 + depth * 0.64)),
          gold: p.gold,
        });
      }

      for (const dot of drawList) {
        ctx.fillStyle = dot.gold
          ? `rgba(253, 224, 71, ${dot.alpha.toFixed(2)})`
          : `rgba(244, 244, 245, ${dot.alpha.toFixed(2)})`;
        ctx.fillRect(dot.x - dot.r * 0.5, dot.y - dot.r * 0.5, dot.r, dot.r);
      }
    };

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let angle = 0.25;
    renderFrame(angle);

    if (reduceMotion) return;

    let rafId = 0;
    let lastTime = performance.now();
    let visible = false;

    const tick = (now: number) => {
      if (!visible) {
        rafId = 0;
        return;
      }
      if (now - lastTime >= 34 && document.visibilityState === 'visible') {
        const dt = Math.min(0.08, (now - lastTime) / 1000);
        lastTime = now;
        angle += dt * 0.16;
        renderFrame(angle);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        visible = Boolean(entries[0]?.isIntersecting);
        if (visible && !rafId) {
          lastTime = performance.now();
          rafId = window.requestAnimationFrame(tick);
        }
      },
      { rootMargin: '140px 0px', threshold: 0 }
    );

    observer.observe(host);

    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 top-5 -translate-x-1/2 select-none sm:top-4 lg:top-6"
      style={{
        WebkitMaskImage:
          'radial-gradient(ellipse 78% 82% at 50% 48%, rgba(0,0,0,0.98) 32%, rgba(0,0,0,0.6) 72%, transparent 100%)',
        maskImage:
          'radial-gradient(ellipse 78% 82% at 50% 48%, rgba(0,0,0,0.98) 32%, rgba(0,0,0,0.6) 72%, transparent 100%)',
      }}
    >
      <canvas
        ref={canvasRef}
        className="h-[168px] w-[350px] opacity-95 sm:h-[225px] sm:w-[470px] lg:h-[240px] lg:w-[500px]"
      />
    </div>
  );
}

export function ProcessSection() {
  const [activeStage, setActiveStage] = useState<number | null>(null);

  return (
    <section
      id="process"
      className="section-energy-seam relative overflow-hidden bg-transparent py-12 text-white sm:py-16 lg:py-20"
    >
      {/* Subtle Top Rim Horizon Light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-72 w-[620px] -translate-x-1/2 rounded-full opacity-20"
        style={{
          background:
            'radial-gradient(circle, hsla(48, 96%, 53%, 0.1) 0%, hsla(0, 0%, 100%, 0.04) 44%, transparent 72%)',
        }}
      />

      {/* Centered Dotted Ringed-Planet Graphic behind Header */}
      <OrbitalPlanetBackdrop />

      <div className="container-studio relative">
        <Reveal>
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end lg:gap-8">
            <div className="max-w-2xl lg:max-w-[700px]">
              <span className="section-eyebrow">08 · Engineering Process</span>
              <h2 className="mt-3 font-display text-[1.65rem] font-extrabold leading-[1.08] tracking-tight text-white sm:text-[2.05rem] lg:text-[2.4rem]">
                <span className="block">From raw concept</span>
                <span className="mt-0.5 block">
                  to <span className="text-gradient-brand">observable production.</span>
                </span>
              </h2>
            </div>

            <p className="max-w-sm text-[13.5px] leading-relaxed text-zinc-400 lg:pb-1">
              A seven-stage lifecycle balancing human-centered UX discovery with
              automated CI/CD and post-launch reliability.
            </p>
          </div>
        </Reveal>

        {/* Equal-Height Obsidian Bento Card Grid (4 cards row 1, 3 full-width cards row 2 on lg) */}
        <div className="mt-9 grid grid-cols-1 gap-3.5 sm:mt-10 sm:grid-cols-2 sm:gap-4 lg:grid-cols-12">
          {PROCESS_STAGES.map((stage, idx) => {
            const isLast = idx === PROCESS_STAGES.length - 1;
            const spanClass =
              idx < 4
                ? 'lg:col-span-3'
                : isLast
                  ? 'sm:col-span-2 lg:col-span-4'
                  : 'lg:col-span-4';

            const meta = STAGE_META[stage.step] ?? STAGE_META['01'];
            const isActive = activeStage === idx;

            return (
              <Reveal key={stage.step} delay={idx * 0.04} className={`h-full min-w-0 ${spanClass}`}>
                <article
                  onMouseEnter={() => setActiveStage(idx)}
                  onMouseLeave={() => setActiveStage(null)}
                  className={`group relative flex h-full min-h-[238px] flex-col justify-between overflow-hidden rounded-[20px] border p-5 transition-all duration-300 sm:min-h-[262px] sm:p-5 lg:p-6 ${
                    isActive
                      ? '-translate-y-0.5 border-yellow-400/35 border-t-yellow-300/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_26px_54px_-22px_rgba(0,0,0,0.95)]'
                      : 'border-white/[0.075] border-t-white/[0.11] shadow-[inset_0_1px_0_rgba(255,255,255,0.045),0_22px_48px_-24px_rgba(0,0,0,0.92)] hover:-translate-y-0.5 hover:border-yellow-400/30'
                  }`}
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(16, 16, 20, 0.965) 0%, rgba(9, 9, 13, 0.98) 56%, rgba(5, 5, 8, 0.99) 100%)',
                  }}
                >
                  {/* Subtle Top-Edge Ambient Sheen */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 top-0 h-28 bg-[radial-gradient(ellipse_at_top,hsla(48,96%,53%,0.11),transparent_72%)] transition-opacity duration-300 ${
                      isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                    }`}
                  />

                  {/* Top Content Block */}
                  <div className="relative">
                    <div className="flex items-center justify-between">
                      <span
                        className={`font-mono text-xs font-medium tracking-widest transition-colors duration-300 ${
                          isActive ? 'text-yellow-400' : 'text-zinc-500 group-hover:text-yellow-400'
                        }`}
                      >
                        {stage.step}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 rounded-full transition-all duration-300 ${
                          isActive
                            ? 'scale-100 bg-yellow-400 shadow-[0_0_8px_hsla(48,96%,53%,0.8)]'
                            : 'scale-75 bg-white/10 group-hover:scale-100 group-hover:bg-yellow-400/75'
                        }`}
                      />
                    </div>

                    <h3 className="mt-3 font-display text-[16.5px] font-bold tracking-tight text-white">
                      {stage.title}
                    </h3>

                    <p className="mt-2 text-[13px] leading-relaxed text-zinc-400">
                      {stage.description}
                    </p>
                  </div>

                  {/* Bottom Aligned Pill Chips (Matched to Reference Card Footer) */}
                  <div className="relative mt-5 flex flex-wrap gap-1.5 pt-1">
                    {stage.outputs.map((label, pillIdx) => {
                      const PillIcon = meta.pillIcons[pillIdx % meta.pillIcons.length];
                      return (
                        <span
                          key={label}
                          className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#16171d]/95 px-2.5 py-1 text-[11px] font-medium text-zinc-200 transition-colors duration-200 group-hover:border-white/[0.15] group-hover:bg-[#1a1b22]"
                        >
                          <PillIcon className={`h-3 w-3 shrink-0 ${meta.accentClass}`} aria-hidden="true" />
                          <span>{label}</span>
                        </span>
                      );
                    })}
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

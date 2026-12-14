import { Suspense, lazy, useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  Code2,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Globe2,
  Layers,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { PROFILE } from '@/data/profile';
import { scrollToSection } from '@/hooks/useLenisScroll';
import { MagneticButton } from '@/components/ui/MagneticButton';

const EarthNetworkWebGLBackground = lazy(() =>
  import('@/components/animations/EarthNetworkWebGLBackground').then((mod) => ({
    default: mod.EarthNetworkWebGLBackground,
  }))
);

const ORBIT_LANGUAGES = [
  { name: 'Python', pos: 'left-4 top-20', anim: 'animate-float-y' },
  { name: 'TypeScript', pos: 'right-4 top-16', anim: 'animate-float-y-delayed' },
  { name: 'React & Native', pos: 'left-3 bottom-32', anim: 'animate-float-diagonal' },
  { name: 'Node · Django', pos: 'right-4 bottom-24', anim: 'animate-float-y' },
];

export function HeroSection() {
  const [specialtyIdx, setSpecialtyIdx] = useState(0);
  const [pureBackdropView, setPureBackdropView] = useState(false);
  const [mountWebGL, setMountWebGL] = useState(false);

  useEffect(() => {
    let activated = false;
    const activate = () => {
      if (activated) return;
      activated = true;
      setMountWebGL(true);
    };

    type IdleWindow = Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const w = window as IdleWindow;
    let idleId = 0;
    let timerId = 0;

    if (w.requestIdleCallback) {
      idleId = w.requestIdleCallback(activate, { timeout: 2200 });
    } else {
      timerId = window.setTimeout(activate, 1200);
    }

    const wakeNow = () => activate();
    window.addEventListener('pointerdown', wakeNow, { once: true, passive: true });
    window.addEventListener('wheel', wakeNow, { once: true, passive: true });
    window.addEventListener('touchstart', wakeNow, { once: true, passive: true });
    window.addEventListener('keydown', wakeNow, { once: true, passive: true });

    return () => {
      if (idleId && w.cancelIdleCallback) w.cancelIdleCallback(idleId);
      if (timerId) window.clearTimeout(timerId);
      window.removeEventListener('pointerdown', wakeNow);
      window.removeEventListener('wheel', wakeNow);
      window.removeEventListener('touchstart', wakeNow);
      window.removeEventListener('keydown', wakeNow);
    };
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced) return;

    const interval = window.setInterval(() => {
      setSpecialtyIdx((prev) => (prev + 1) % PROFILE.specialties.length);
    }, 2800);

    return () => window.clearInterval(interval);
  }, []);

  return (
    <section
      id="home"
      className="relative min-h-[94vh] overflow-hidden bg-transparent pt-28 pb-16 text-white sm:pt-32 lg:pb-24"
    >
      {/* Real-Time Cinematic 4K WebGL Earth, Clouds, Shooting Stars, Waves & Network */}
      {mountWebGL && (
        <Suspense fallback={null}>
          <EarthNetworkWebGLBackground className="absolute inset-0 h-full w-full" />
        </Suspense>
      )}

      {/* Subtle Atmospheric Lighting ABOVE & BELOW Earth */}
      <div
        className="pointer-events-none absolute -top-20 left-0 right-0 h-72 opacity-80"
        style={{
          background:
            'radial-gradient(ellipse 68% 48% at 64% 18%, hsla(48, 96%, 53%, 0.06), hsla(0, 0%, 100%, 0.04) 40%, transparent 72%)',
        }}
      />

      <div
        className="pointer-events-none absolute -bottom-16 left-0 right-0 h-72 opacity-85"
        style={{
          background:
            'radial-gradient(ellipse 72% 50% at 60% 85%, hsla(48, 96%, 53%, 0.07), hsla(240, 6%, 18%, 0.16) 45%, transparent 74%)',
        }}
      />

      {/* Contrast Scrims */}
      <div
        className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
          pureBackdropView ? 'opacity-5' : 'opacity-100'
        }`}
        style={{
          background:
            'linear-gradient(96deg, hsla(240, 9%, 3%, 0.72) 0%, hsla(240, 9%, 3%, 0.36) 44%, transparent 100%)',
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, hsla(240, 9%, 3%, 0.28) 0%, transparent 22%, transparent 78%, hsla(240, 9%, 3%, 0.48) 100%)',
        }}
      />

      {/* Toggle to View Unobstructed 4K WebGL Earth & Shooting Stars */}
      <div className="absolute bottom-5 right-4 z-30 sm:right-8">
        <button
          type="button"
          onClick={() => setPureBackdropView((prev) => !prev)}
          aria-pressed={pureBackdropView}
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#09090b]/92 px-3.5 py-1.5 font-mono text-[11px] font-semibold text-gray-200 shadow-soft transition-all hover:border-yellow-400/60 hover:text-white"
        >
          {pureBackdropView ? (
            <>
              <Eye className="h-3.5 w-3.5 text-yellow-400" />
              <span>Show Portfolio Hero</span>
            </>
          ) : (
            <>
              <EyeOff className="h-3.5 w-3.5 text-yellow-400" />
              <span>4K WebGL Earth View</span>
            </>
          )}
        </button>
      </div>

      <div
        className={`relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 transition-all duration-500 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8 ${
          pureBackdropView
            ? 'pointer-events-none scale-[0.98] opacity-0'
            : 'opacity-100'
        }`}
      >
        {/* Left Editorial Column */}
        <div className="min-w-0 lg:col-span-7">
          <div className="inline-flex flex-wrap items-center gap-2.5 rounded-full border border-white/10 bg-[#101114]/92 px-4 py-1.5 text-xs font-medium text-gray-200 shadow-soft">
            <span className="h-2 w-2 rounded-full bg-yellow-400 shadow-accent-glow" />
            <span className="font-semibold text-white">{PROFILE.roleTitle}</span>
            <span className="text-white/20">|</span>
            <span className="inline-flex items-center gap-1 text-gray-300">
              <MapPin className="h-3.5 w-3.5 text-yellow-400" />
              {PROFILE.location}
            </span>
          </div>

          <p className="mt-6 font-mono text-xs font-semibold tracking-[0.2em] text-yellow-400 uppercase">
            Hello, I&apos;m {PROFILE.fullName}
          </p>

          <h1 className="mt-3 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
            Engineering{' '}
            <span className="text-gradient-brand">full-stack &amp; mobile</span>{' '}
            <span className="text-gray-400">products built for global scale.</span>
          </h1>

          {/* Animated Verified Specialty Strip */}
          <div className="mt-5 flex flex-wrap items-center gap-3 text-sm sm:text-base">
            <span className="font-medium text-gray-400">Focused on:</span>
            <div className="relative grid min-h-[42px] min-w-0 max-w-full items-center overflow-hidden rounded-xl border border-white/10 bg-[#101114]/92 px-3.5 py-2 sm:min-w-[270px]">
              <span
                key={specialtyIdx}
                className="animate-specialty-fade col-start-1 row-start-1 inline-flex items-center font-display text-sm font-bold leading-tight text-yellow-300 sm:text-base"
              >
                {PROFILE.specialties[specialtyIdx]}
              </span>
            </div>
          </div>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-gray-300 sm:text-lg">
            {PROFILE.shortIntro}
          </p>

          {/* CTA Action Row */}
          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <MagneticButton>
              <button
                type="button"
                onClick={() => scrollToSection('projects')}
                className="btn-primary-pill text-sm"
              >
                <span>View My Projects</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-950 text-white">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </button>
            </MagneticButton>

            <MagneticButton>
              <a
                href={PROFILE.social.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-dark-pill text-sm"
              >
                <MessageCircle className="h-4 w-4 text-yellow-400" />
                <span>WhatsApp Me</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-gray-950">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </a>
            </MagneticButton>

            <a
              href="/api/resume?download=1"
              className="btn-outline-pill text-sm"
            >
              <Download className="h-4 w-4 text-yellow-400" />
              <span>Download Resume</span>
            </a>
          </div>

          {/* Verified Profile & Direct Contact Links */}
          <div className="mt-9 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/10 pt-6 text-xs font-medium text-gray-300">
            <a
              href={PROFILE.social.credly}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-gray-200 transition-colors hover:bg-white/5 hover:text-yellow-400"
            >
              <Award className="h-3.5 w-3.5 text-yellow-400" />
              <span>Credly · 34 Badges</span>
              <ExternalLink className="h-3 w-3" />
            </a>

            <a
              href={PROFILE.social.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-gray-200 transition-colors hover:bg-white/5 hover:text-yellow-400"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-yellow-400" />
              <span>LinkedIn</span>
              <ExternalLink className="h-3 w-3" />
            </a>

            <a
              href={`tel:${PROFILE.social.phone}`}
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-gray-200 transition-colors hover:bg-white/5 hover:text-yellow-400"
            >
              <Phone className="h-3.5 w-3.5 text-yellow-400" />
              <span>{PROFILE.social.phone}</span>
            </a>

            <a
              href={`mailto:${PROFILE.social.email}`}
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-gray-200 transition-colors hover:bg-white/5 hover:text-yellow-400"
            >
              <Mail className="h-3.5 w-3.5 text-yellow-400" />
              <span>{PROFILE.social.email}</span>
            </a>
          </div>
        </div>

        {/* Right Holographic HUD Framing Live 4K WebGL Earth */}
        <div className="relative min-w-0 lg:col-span-5">
          <div className="relative mx-auto aspect-[4/4.2] w-full max-w-[490px] overflow-hidden rounded-3xl border border-white/10 bg-[#070709]/30 p-3 shadow-cosmic-glow">
            <div className="relative h-full w-full overflow-hidden rounded-2xl border border-white/[0.08]">
              {/* Subtle Spinning Orbital Rings */}
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="animate-spin-slow h-72 w-72 rounded-full border border-dashed border-white/20" />
                <div className="animate-spin-reverse-slow absolute h-56 w-56 rounded-full border border-yellow-400/20" />
                <div className="animate-pulse-ring absolute h-40 w-40 rounded-full border border-white/10" />
              </div>

              {/* Top Floating HUD Telemetry */}
              <div className="glass-panel-dark absolute left-3 right-3 top-3 z-20 flex items-center justify-between gap-2 rounded-2xl px-3 py-2.5 shadow-soft sm:left-3.5 sm:right-3.5 sm:top-3.5 sm:px-4">
                <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-yellow-400 text-gray-950">
                    <Globe2 className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-mono text-[10px] font-semibold text-white sm:text-[11px]">
                      nextcollab.deploy(&apos;global&apos;)
                    </p>
                    <p className="truncate text-[10px] text-gray-400 sm:text-[11px]">
                      Real-Time WebGL · Mesh Active
                    </p>
                  </div>
                </div>
                <span className="shrink-0 whitespace-nowrap rounded-full border border-yellow-400/30 bg-yellow-400/10 px-2.5 py-1 font-mono text-[10px] font-bold text-yellow-300">
                  4K LIVE
                </span>
              </div>

              {/* Floating Language Orbit Pills */}
              {ORBIT_LANGUAGES.map((lang) => (
                <div
                  key={lang.name}
                  className={`${lang.pos} ${lang.anim} glass-panel-dark absolute z-20 hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold text-white shadow-soft sm:inline-flex`}
                >
                  <Code2 className="h-3 w-3 text-yellow-400" />
                  <span className="font-mono">{lang.name}</span>
                </div>
              ))}

              {/* Bottom HUD Row */}
              <div className="absolute bottom-3 left-3 right-3 z-20 flex flex-wrap items-end justify-between gap-2.5">
                <div className="glass-panel-dark max-w-[205px] rounded-2xl p-2.5 text-white shadow-elevated sm:max-w-[235px] sm:p-3">
                  <div className="mb-1 flex items-center gap-1.5">
                    <Terminal className="h-3 w-3 text-yellow-400" />
                    <span className="font-mono text-[9px] text-gray-400 sm:text-[10px]">
                      languages.config.ts
                    </span>
                  </div>
                  <pre className="font-mono text-[9px] leading-relaxed text-gray-200 sm:text-[10px]">
                    <code>
                      <span className="text-yellow-400">export</span> stack = [<br />
                      {'  '}&apos;Python&apos;, &apos;JS/TS&apos;, &apos;SQL&apos;,<br />
                      {'  '}&apos;React&apos;, &apos;Flutter&apos;, &apos;K8s&apos;<br />
                      ];
                    </code>
                  </pre>
                </div>

                <div className="glass-panel-dark flex items-center gap-2 rounded-2xl px-3 py-2 shadow-soft sm:gap-2.5 sm:px-3.5 sm:py-2.5">
                  <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-yellow-400 text-gray-950 sm:h-8 sm:w-8">
                    <Layers className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </div>
                  <div>
                    <p className="font-display text-[11px] font-bold text-white sm:text-xs">
                      34 Badges
                    </p>
                    <p className="text-[9px] text-gray-400 sm:text-[10px]">
                      Credly Verified
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

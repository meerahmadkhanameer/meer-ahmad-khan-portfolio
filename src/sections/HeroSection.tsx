import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Globe2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { PROFILE } from '@/data/profile';
import { scrollToSection } from '@/hooks/useLenisScroll';
import { MagneticButton } from '@/components/ui/MagneticButton';

const EarthNetworkWebGLBackground = lazy(() =>
  import('@/components/animations/EarthNetworkWebGLBackground').then((mod) => ({
    default: mod.EarthNetworkWebGLBackground,
  }))
);

const GLOBAL_CLIENT_COUNTRIES = [
  { name: 'Canada', desktopClass: 'left-3 top-[14%]', anim: 'animate-float-y', accent: 'bg-sky-400' },
  { name: 'USA', desktopClass: 'left-2 top-[34%]', anim: 'animate-float-y-delayed', accent: 'bg-yellow-400' },
  { name: 'United Kingdom', desktopClass: 'right-2 top-[34%]', anim: 'animate-float-diagonal', accent: 'bg-yellow-400' },
  { name: 'Netherlands', desktopClass: 'right-2 top-[56%]', anim: 'animate-float-y', accent: 'bg-sky-400' },
  { name: 'Germany', desktopClass: 'left-3 bottom-[20%]', anim: 'animate-float-diagonal', accent: 'bg-yellow-400' },
  { name: 'France', desktopClass: 'left-8 bottom-[7%]', anim: 'animate-float-y', accent: 'bg-sky-400' },
  { name: 'European Hubs', desktopClass: 'right-4 bottom-[8%]', anim: 'animate-float-y-delayed', accent: 'bg-yellow-400' },
];

export function HeroSection() {
  const [specialtyIdx, setSpecialtyIdx] = useState(0);
  const [pureBackdropView, setPureBackdropView] = useState(false);
  const [mountWebGL, setMountWebGL] = useState(false);
  const earthFrameRef = useRef<HTMLDivElement | null>(null);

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
      className="relative overflow-hidden bg-transparent pt-24 pb-16 text-white sm:pt-28 lg:min-h-[92vh] lg:pt-32 lg:pb-20"
    >
      {/* Real-Time Space-Grade WebGL Earth, Clouds, City Lights, Shooting Stars & Global Network */}
      {mountWebGL && (
        <Suspense fallback={null}>
          <EarthNetworkWebGLBackground
            frameRef={earthFrameRef}
            focusCenter={pureBackdropView}
            className="absolute inset-0 h-full w-full"
          />
        </Suspense>
      )}

      {/* Subtle Atmospheric Scrims Preserving Crisp Planet & Outer-Space Depth */}
      <div
        className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
          pureBackdropView ? 'opacity-0' : 'opacity-100'
        }`}
        style={{
          background:
            'linear-gradient(96deg, hsla(240, 14%, 1.5%, 0.88) 0%, hsla(240, 12%, 2%, 0.48) 44%, transparent 74%)',
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, hsla(240, 14%, 1.5%, 0.36) 0%, transparent 18%, transparent 82%, hsla(240, 14%, 1.5%, 0.62) 100%)',
        }}
      />

      {/* Toggle to View Full Unobstructed 3D Real-Space Earth (desktop corner / inline bar on mobile-tablet) */}
      <div className="relative z-30 mx-auto flex max-w-7xl justify-end px-4 pt-4 sm:px-6 lg:pointer-events-none lg:absolute lg:bottom-5 lg:left-0 lg:right-0 lg:px-8 lg:pt-0">
        <button
          type="button"
          onClick={() => setPureBackdropView((prev) => !prev)}
          aria-pressed={pureBackdropView}
          className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#09090b]/92 px-3.5 py-1.5 font-mono text-[11px] font-semibold text-gray-200 shadow-soft transition-all hover:border-yellow-400/60 hover:text-white"
        >
          {pureBackdropView ? (
            <>
              <Eye className="h-3.5 w-3.5 text-yellow-400" />
              <span>Show Portfolio Hero</span>
            </>
          ) : (
            <>
              <EyeOff className="h-3.5 w-3.5 text-yellow-400" />
              <span>Real-Space Earth View</span>
            </>
          )}
        </button>
      </div>

      <div
        className={`relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 transition-all duration-500 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8 ${
          pureBackdropView
            ? 'pointer-events-none scale-[0.98] opacity-0'
            : 'opacity-100'
        }`}
      >
        {/* Left Editorial Column */}
        <div className="min-w-0 lg:col-span-6">
          <div className="inline-flex flex-wrap items-center gap-2.5 rounded-full border border-white/10 bg-[#101114]/92 px-3.5 py-1.5 text-xs font-medium text-gray-200 shadow-soft sm:px-4">
            <span className="h-2 w-2 rounded-full bg-yellow-400 shadow-accent-glow" />
            <span className="font-semibold text-white">{PROFILE.roleTitle}</span>
            <span className="text-white/20">|</span>
            <span className="inline-flex items-center gap-1 text-gray-300">
              <MapPin className="h-3.5 w-3.5 text-yellow-400" />
              {PROFILE.location}
            </span>
          </div>

          <p className="mt-5 font-mono text-xs font-semibold tracking-[0.2em] text-yellow-400 uppercase sm:mt-6">
            Hello, I&apos;m {PROFILE.fullName}
          </p>

          <h1 className="mt-2.5 font-display text-[2rem] font-extrabold leading-[1.06] tracking-tight text-white sm:mt-3 sm:text-5xl xl:text-[3.35rem]">
            Engineering{' '}
            <span className="text-gradient-brand">full-stack &amp; mobile</span>{' '}
            <span className="text-gray-400">products built for global scale.</span>
          </h1>

          {/* Animated Verified Specialty Strip */}
          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm sm:mt-5 sm:text-base">
            <span className="font-medium text-gray-400">Focused on:</span>
            <div className="relative grid min-h-[40px] min-w-0 max-w-full items-center overflow-hidden rounded-xl border border-white/10 bg-[#101114]/92 px-3.5 py-2 sm:min-h-[42px] sm:min-w-[270px]">
              <span
                key={specialtyIdx}
                className="animate-specialty-fade col-start-1 row-start-1 inline-flex items-center font-display text-sm font-bold leading-tight text-yellow-300 sm:text-base"
              >
                {PROFILE.specialties[specialtyIdx]}
              </span>
            </div>
          </div>

          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-gray-300 sm:mt-6 sm:text-lg">
            {PROFILE.shortIntro}
          </p>

          {/* CTA Action Row */}
          <div className="mt-7 flex flex-wrap items-center gap-3 sm:mt-8 sm:gap-3.5">
            <MagneticButton>
              <button
                type="button"
                onClick={() => scrollToSection('projects')}
                className="btn-primary-pill text-xs sm:text-sm"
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
                className="btn-dark-pill text-xs sm:text-sm"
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
              className="btn-outline-pill text-xs sm:text-sm"
            >
              <Download className="h-4 w-4 text-yellow-400" />
              <span>Download Resume</span>
            </a>
          </div>

          {/* Verified Profile & Direct Contact Links */}
          <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-white/10 pt-5 text-xs font-medium text-gray-300 sm:mt-9 sm:gap-x-4 sm:pt-6">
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
              className="inline-flex max-w-full items-center gap-1.5 rounded-lg px-2 py-1 text-gray-200 transition-colors hover:bg-white/5 hover:text-yellow-400"
            >
              <Mail className="h-3.5 w-3.5 shrink-0 text-yellow-400" />
              <span className="truncate">{PROFILE.social.email}</span>
            </a>
          </div>
        </div>

        {/* Right Open Orbital Aperture Framing Large 3D Technological Earth */}
        <div className="relative min-w-0 lg:col-span-6">
          <div
            ref={earthFrameRef}
            id="hero-earth-frame"
            className="relative mx-auto aspect-[4/3.8] w-full max-w-[366px] sm:aspect-[4/3.5] sm:max-w-[540px] lg:aspect-square lg:max-w-[588px]"
          >
            {/* Compact Nextcollab Square-Style Glassmorphic HUD Card */}
            <div className="glass-panel-dark pointer-events-auto absolute left-1/2 top-2 z-20 inline-flex w-max max-w-[calc(100%-1rem)] -translate-x-1/2 items-center justify-between gap-2 rounded-2xl border border-white/12 px-2.5 py-1.5 shadow-elevated sm:left-auto sm:right-3 sm:top-3 sm:translate-x-0 sm:gap-2.5 sm:px-3 sm:py-2">
              <div className="flex min-w-0 items-center gap-2">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-yellow-400 text-gray-950 sm:h-7 sm:w-7">
                  <Globe2 className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0">
                  <p className="whitespace-nowrap font-mono text-[9.5px] font-semibold text-white sm:text-[11px]">
                    nextcollab.deploy(&apos;global&apos;)
                  </p>
                  <p className="whitespace-nowrap text-[8.5px] text-gray-400 sm:text-[10px]">
                    Global Client Reach · Active
                  </p>
                </div>
              </div>
              <span className="shrink-0 whitespace-nowrap rounded-full border border-yellow-400/30 bg-yellow-400/10 px-1.5 py-0.5 font-mono text-[8px] font-bold text-yellow-300 sm:px-2 sm:text-[8.5px]">
                ORBIT LIVE
              </span>
            </div>

            {/* Subtle Floating Global Client Country Indicators Around the Globe (Desktop & Tablet) */}
            {GLOBAL_CLIENT_COUNTRIES.map((country) => (
              <div
                key={country.name}
                className={`${country.desktopClass} ${country.anim} glass-panel-dark absolute z-20 hidden items-center gap-1.5 rounded-full border border-white/10 px-2.5 py-1 text-[10px] font-medium tracking-wide text-gray-100 shadow-soft sm:inline-flex`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${country.accent} shadow-[0_0_8px_currentColor]`} />
                <span>{country.name}</span>
              </div>
            ))}

            {/* Clean Compact Global Country Strip (Mobile Only, Non-Overlapping Bottom Band) */}
            <div className="pointer-events-none absolute bottom-1.5 left-1.5 right-1.5 z-20 flex flex-wrap justify-center gap-1.5 sm:hidden">
              {GLOBAL_CLIENT_COUNTRIES.map((country) => (
                <span
                  key={country.name}
                  className="glass-panel-dark inline-flex items-center gap-1 rounded-full border border-white/10 px-2 py-0.5 text-[9px] font-medium text-gray-100"
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${country.accent}`} />
                  <span>{country.name}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

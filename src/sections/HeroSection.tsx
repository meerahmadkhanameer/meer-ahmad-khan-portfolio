import { Suspense, lazy, useEffect, useRef, useState } from 'react';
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
  { name: 'Python', pos: 'left-3 top-[22%]', anim: 'animate-float-y' },
  { name: 'TypeScript', pos: 'right-3 top-[20%]', anim: 'animate-float-y-delayed' },
  { name: 'React & Native', pos: 'left-3 top-[48%]', anim: 'animate-float-diagonal' },
  { name: 'Node · Django', pos: 'right-3 top-[45%]', anim: 'animate-float-y' },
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
      idleId = w.requestIdleCallback(activate, { timeout: 2850 });
    } else {
      timerId = window.setTimeout(activate, 1750);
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
      className="relative overflow-hidden bg-transparent pb-12 pt-20 text-white sm:pb-16 sm:pt-28 lg:min-h-[92vh] lg:pb-20 lg:pt-32"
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
            'linear-gradient(96deg, hsla(240, 14%, 1.5%, 0.88) 0%, hsla(240, 12%, 2%, 0.44) 44%, transparent 74%)',
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, hsla(240, 14%, 1.5%, 0.34) 0%, transparent 18%, transparent 82%, hsla(240, 14%, 1.5%, 0.56) 100%)',
        }}
      />

      {/* Toggle to View Full Unobstructed 3D Real-Space Earth (desktop bottom-right corner; inline on mobile/tablet hero) */}
      <div className="relative z-30 mx-auto flex max-w-7xl justify-end px-4 pt-2 sm:px-6 lg:pointer-events-none lg:absolute lg:bottom-5 lg:left-auto lg:right-8 lg:w-auto lg:px-0 lg:pt-0">
        <button
          type="button"
          onClick={() => {
            setPureBackdropView((prev) => {
              const next = !prev;
              if (next) {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
              return next;
            });
          }}
          aria-pressed={pureBackdropView}
          className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#09090b]/92 px-3 py-1.5 font-mono text-[10.5px] font-semibold text-gray-200 shadow-soft transition-all hover:border-yellow-400/60 hover:text-white sm:px-3.5 sm:text-[11px]"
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
        className={`relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-start gap-10 px-4 transition-all duration-500 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8 ${
          pureBackdropView
            ? 'pointer-events-none scale-[0.98] opacity-0'
            : 'opacity-100'
        }`}
      >
        {/* Left Editorial Column */}
        <div className="min-w-0 lg:col-span-6 lg:min-h-[604px] lg:pt-4">
          <div className="inline-flex min-h-[30px] flex-wrap items-center gap-2.5 rounded-full border border-white/10 bg-[#101114]/92 px-3.5 py-1.5 text-xs font-medium text-gray-200 shadow-soft sm:px-4">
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

          <h1 className="mt-2.5 min-h-[146px] font-display text-[2rem] font-extrabold leading-[1.06] tracking-tight text-white min-[400px]:min-h-[112px] sm:mt-3 sm:min-h-[146px] sm:text-5xl xl:min-h-[164px] xl:text-[3.35rem]">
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

          <p className="mt-5 min-h-[94px] max-w-2xl text-sm leading-relaxed text-gray-300 sm:mt-6 sm:min-h-[84px] sm:text-lg">
            {PROFILE.shortIntro}
          </p>

          {/* CTA Action Row */}
          <div className="mt-6 grid grid-cols-1 gap-2.5 min-[375px]:grid-cols-2 sm:mt-8 sm:flex sm:flex-wrap sm:items-center sm:gap-3.5">
            <MagneticButton className="w-full sm:w-auto">
              <button
                type="button"
                onClick={() => scrollToSection('projects')}
                className="btn-primary-pill h-full w-full justify-between whitespace-nowrap !gap-2 !py-2 !pl-3.5 !pr-2 text-xs sm:w-auto sm:justify-start sm:!gap-3 sm:!py-[0.68rem] sm:!pl-[1.35rem] sm:!pr-[0.68rem] sm:text-sm"
              >
                <span>View My Projects</span>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gray-950 text-white">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </button>
            </MagneticButton>

            <MagneticButton className="w-full sm:w-auto">
              <a
                href={PROFILE.social.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-dark-pill h-full w-full justify-between whitespace-nowrap !gap-2 !py-2 !pl-3.5 !pr-2 text-xs sm:w-auto sm:justify-start sm:!gap-3 sm:!py-[0.68rem] sm:!pl-[1.35rem] sm:!pr-[0.68rem] sm:text-sm"
              >
                <span className="inline-flex items-center gap-1.5 sm:gap-2">
                  <MessageCircle className="h-3.5 w-3.5 shrink-0 text-yellow-400 sm:h-4 sm:w-4" />
                  <span>WhatsApp Me</span>
                </span>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-gray-950">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </a>
            </MagneticButton>

            <a
              href="/api/resume?download=1"
              className="btn-outline-pill justify-center whitespace-nowrap text-xs min-[375px]:col-span-2 sm:col-span-1 sm:w-auto sm:text-sm"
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

        {/* Right Dark-Glass Secure Box Framing Large 3D Technological Earth & Golden Antigravity Network */}
        <div className="relative min-w-0 lg:col-span-6">
          <div
            ref={earthFrameRef}
            id="hero-earth-frame"
            className="relative mx-auto aspect-[4/3.8] w-full max-w-[366px] sm:aspect-[4/3.5] sm:max-w-[540px] lg:aspect-square lg:max-w-[588px]"
          >
            {/* Main Secure Box Border + Glowing Curved Golden Corner Accents */}
            <div className="pointer-events-none absolute inset-0 z-10 rounded-3xl border border-[#FFD700]/25 bg-[#050811]/25 shadow-[0_0_46px_-14px_rgba(255,215,0,0.22),inset_0_1px_0_rgba(255,230,128,0.12)] transition-shadow duration-500">
              <span className="absolute -left-px -top-px h-6 w-6 rounded-tl-3xl border-l-2 border-t-2 border-[#FFD700] drop-shadow-[0_0_6px_rgba(255,215,0,0.55)]" />
              <span className="absolute -right-px -top-px h-6 w-6 rounded-tr-3xl border-r-2 border-t-2 border-[#FFD700] drop-shadow-[0_0_6px_rgba(255,215,0,0.55)]" />
              <span className="absolute -bottom-px -left-px h-6 w-6 rounded-bl-3xl border-b-2 border-l-2 border-[#FFD700] drop-shadow-[0_0_6px_rgba(255,215,0,0.55)]" />
              <span className="absolute -bottom-px -right-px h-6 w-6 rounded-br-3xl border-b-2 border-r-2 border-[#FFD700] drop-shadow-[0_0_6px_rgba(255,215,0,0.55)]" />
            </div>

            {/* Secure Box Top Header Bar */}
            <div className="glass-panel-dark pointer-events-auto absolute left-2.5 right-2.5 top-2.5 z-20 flex items-center justify-between gap-2 rounded-2xl border border-[#FFD700]/28 bg-[#070a14]/92 px-2.5 py-1.5 shadow-[0_10px_28px_-12px_rgba(255,193,7,0.24)] sm:left-3.5 sm:right-3.5 sm:top-3.5 sm:px-3.5 sm:py-2.5">
              <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-xl bg-[#FFD700] text-gray-950 shadow-[0_0_16px_rgba(255,215,0,0.38)] sm:h-8 sm:w-8">
                  <Globe2 className="h-3 w-3 sm:h-4 sm:w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-mono text-[9.5px] font-semibold text-white sm:text-[11px]">
                    nextcollab.deploy(&apos;global&apos;)
                  </p>
                  <p className="truncate text-[8.5px] text-gray-300 sm:text-[11px]">
                    Real-Space Earth · Network Active
                  </p>
                </div>
              </div>
              <span className="shrink-0 whitespace-nowrap rounded-full border border-[#FFD700]/45 bg-[#FFD700]/12 px-1.5 py-0.5 font-mono text-[8px] font-bold text-[#FFE680] shadow-[0_0_12px_rgba(255,193,7,0.18)] sm:px-2.5 sm:py-1 sm:text-[10px]">
                ORBIT LIVE
              </span>
            </div>

            {/* Restored Floating Stack Pills Along Outer Corners (Golden-Yellow Accent Theme) */}
            {ORBIT_LANGUAGES.map((lang) => (
              <div
                key={lang.name}
                className={`${lang.pos} ${lang.anim} glass-panel-dark pointer-events-auto absolute z-20 hidden items-center gap-1.5 rounded-full border border-[#FFD700]/25 bg-[#070a14]/90 px-2.5 py-1 text-[10px] font-semibold text-white shadow-[0_8px_24px_-8px_rgba(255,193,7,0.22)] transition-colors hover:border-[#FFD700]/60 md:inline-flex`}
              >
                <Code2 className="h-3 w-3 text-[#FFD700]" />
                <span className="font-mono">{lang.name}</span>
              </div>
            ))}

            {/* Restored Bottom HUD Row: Code Config Box + Verified Badges Panel */}
            <div className="pointer-events-none absolute bottom-2.5 left-2.5 right-2.5 z-20 flex flex-wrap items-end justify-between gap-2 sm:bottom-3.5 sm:left-3.5 sm:right-3.5">
              <div className="glass-panel-dark pointer-events-auto max-w-[164px] rounded-2xl border border-[#FFD700]/25 bg-[#070a14]/92 p-2 text-white shadow-[0_14px_34px_-12px_rgba(0,0,0,0.9),0_0_18px_-6px_rgba(255,193,7,0.18)] transition-colors hover:border-[#FFD700]/50 sm:max-w-[232px] sm:p-2.5">
                <div className="mb-1 flex items-center gap-1.5">
                  <Terminal className="h-3 w-3 text-[#FFD700]" />
                  <span className="font-mono text-[8.5px] text-gray-300 sm:text-[10px]">
                    languages.config.ts
                  </span>
                </div>
                <pre className="font-mono text-[8px] leading-relaxed text-gray-100 sm:text-[10px]">
                  <code>
                    <span className="text-[#FFD700]">export</span> stack = [<br />
                    {'  '}&apos;Python&apos;, &apos;JS/TS&apos;, &apos;SQL&apos;,<br />
                    {'  '}&apos;React&apos;, &apos;Flutter&apos;, &apos;K8s&apos;<br />
                    ];
                  </code>
                </pre>
              </div>

              <div className="glass-panel-dark pointer-events-auto flex items-center gap-2 rounded-2xl border border-[#FFD700]/28 bg-[#070a14]/92 px-2.5 py-1.5 shadow-[0_12px_28px_-10px_rgba(255,193,7,0.22)] transition-colors hover:border-[#FFD700]/55 sm:gap-2.5 sm:px-3.5 sm:py-2">
                <div className="flex h-6 w-6 items-center justify-center rounded-xl bg-[#FFD700] text-gray-950 shadow-[0_0_14px_rgba(255,215,0,0.34)] sm:h-8 sm:w-8">
                  <Layers className="h-3 w-3 sm:h-4 sm:w-4" />
                </div>
                <div>
                  <p className="font-display text-[9.5px] font-bold text-white sm:text-xs">
                    34 Badges
                  </p>
                  <p className="text-[8.5px] text-gray-300 sm:text-[10px]">
                    Credly Verified
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

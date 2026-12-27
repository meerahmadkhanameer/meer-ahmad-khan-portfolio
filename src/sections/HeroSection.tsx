import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Code2,
  Download,
  Eye,
  EyeOff,
  Globe2,
  Layers,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Terminal,
} from 'lucide-react';
import { PROFILE } from '@/data/profile';
import { scrollToSection } from '@/hooks/useLenisScroll';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { SocialLinksBar } from '@/components/ui/SocialLinksBar';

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
      idleId = w.requestIdleCallback(activate, { timeout: 1400 });
    } else {
      timerId = window.setTimeout(activate, 950);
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
      className="relative overflow-hidden bg-transparent pb-12 pt-24 text-white sm:pb-16 sm:pt-28 lg:min-h-[92vh] lg:pb-16 lg:pt-32"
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
            'linear-gradient(96deg, rgba(2, 2, 5, 0.86) 0%, rgba(3, 3, 7, 0.44) 46%, transparent 76%)',
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(2, 2, 5, 0.36) 0%, transparent 18%, transparent 80%, rgba(2, 2, 5, 0.62) 100%)',
        }}
      />

      {/* Toggle to View Full Unobstructed 3D Real-Space Earth (desktop bottom-right corner; inline on mobile/tablet hero) */}
      <div className="relative z-30 mx-auto flex max-w-7xl justify-end px-4 pt-2 sm:px-6 lg:pointer-events-none lg:absolute lg:bottom-6 lg:left-auto lg:right-8 lg:w-auto lg:px-0 lg:pt-0">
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
          className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-white/[0.16] bg-[#050509]/70 px-3 py-1.5 font-mono text-[10.5px] font-semibold text-gray-100 shadow-soft backdrop-blur-xl transition-all hover:border-yellow-400/65 hover:bg-[#0c0c13]/85 hover:text-white sm:px-3.5 sm:text-[11px]"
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
        className={`container-studio relative z-10 grid grid-cols-1 items-start gap-10 transition-all duration-500 lg:grid-cols-12 lg:gap-10 ${
          pureBackdropView
            ? 'pointer-events-none scale-[0.98] opacity-0'
            : 'opacity-100'
        }`}
      >
        {/* Left Editorial Column */}
        <div className="min-w-0 lg:col-span-6 lg:min-h-[690px] lg:pt-3">
          {/* Nexvora Co-Founder 2027 Identity Pill (Smoked Frosted Glass) */}
          <div className="animate-hero-rise inline-flex min-h-[34px] flex-wrap items-center gap-2.5 rounded-full border border-white/[0.14] border-t-white/[0.22] bg-[#06060a]/68 px-3.5 py-1.5 text-xs font-medium text-gray-100 shadow-soft backdrop-blur-xl sm:px-4">
            <span className="relative flex h-2 w-2 items-center justify-center">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-yellow-400 opacity-60" />
              <span className="relative h-2 w-2 rounded-full bg-yellow-400 shadow-accent-glow" />
            </span>
            <a
              href={PROFILE.social.nexvora}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 font-semibold text-white transition-colors hover:text-yellow-300"
            >
              <span>{PROFILE.roleBadge}</span>
              <img
                src={PROFILE.nexvoraLogoUrl}
                alt=""
                aria-hidden="true"
                width={65}
                height={12}
                className="h-3 w-auto object-contain opacity-95"
              />
            </a>
            <span className="text-white/25">|</span>
            <span className="inline-flex items-center gap-1 text-gray-300">
              <MapPin className="h-3.5 w-3.5 text-yellow-400" />
              {PROFILE.location}
            </span>
          </div>

          <p className="animate-hero-rise animate-hero-delay-1 mt-5 font-mono text-xs font-semibold tracking-[0.2em] text-yellow-400 uppercase sm:mt-6">
            {PROFILE.fullName} · {PROFILE.secondaryCompany} CEO
          </p>

          <h1
            className="mt-3 font-display font-extrabold leading-[1.02] tracking-[-0.038em] text-white"
            style={{ fontSize: 'clamp(2.2rem, 4.15vw, 3.85rem)' }}
          >
            Building{' '}
            <span className="text-gradient-brand">software &amp; AI</span>{' '}
            <span className="text-gray-400">ventures built for global growth.</span>
          </h1>

          {/* Animated Verified Specialty Strip */}
          <div className="animate-hero-rise animate-hero-delay-2 mt-5 flex flex-wrap items-center gap-3 text-sm sm:text-base">
            <span className="font-medium text-gray-400">Focused on:</span>
            <div className="relative grid min-h-[40px] min-w-0 max-w-full items-center overflow-hidden rounded-xl border border-white/[0.13] border-t-white/[0.2] bg-[#07070b]/68 px-3.5 py-2 backdrop-blur-lg sm:min-h-[42px] sm:min-w-[285px]">
              <span
                key={specialtyIdx}
                className="animate-specialty-fade col-start-1 row-start-1 inline-flex items-center font-display text-sm font-bold leading-tight text-yellow-300 sm:text-base"
              >
                {PROFILE.specialties[specialtyIdx]}
              </span>
            </div>
          </div>

          <p className="animate-hero-rise animate-hero-delay-2 mt-5 max-w-2xl text-sm leading-relaxed text-gray-300 sm:mt-6 sm:text-[1.05rem]">
            {PROFILE.shortIntro}
          </p>

          {/* CTA Action Row */}
          <div className="animate-hero-rise animate-hero-delay-3 mt-7 grid grid-cols-1 gap-2.5 min-[375px]:grid-cols-2 sm:mt-8 sm:flex sm:flex-wrap sm:items-center sm:gap-3.5">
            <MagneticButton className="w-full sm:w-auto">
              <button
                type="button"
                onClick={() => scrollToSection('projects')}
                className="btn-primary-pill h-full w-full justify-between whitespace-nowrap !gap-2 !py-2 !pl-4 !pr-2 text-xs sm:w-auto sm:justify-start sm:!gap-3 sm:!py-[0.62rem] sm:!pl-[1.45rem] sm:!pr-[0.58rem] sm:text-sm"
              >
                <span>View My Work</span>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0a0a0a] text-white">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </button>
            </MagneticButton>

            <MagneticButton className="w-full sm:w-auto">
              <a
                href={PROFILE.social.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-dark-pill h-full w-full justify-between whitespace-nowrap !gap-2 !py-2 !pl-4 !pr-2 text-xs sm:w-auto sm:justify-start sm:!gap-3 sm:!py-[0.62rem] sm:!pl-[1.45rem] sm:!pr-[0.58rem] sm:text-sm"
              >
                <span className="inline-flex items-center gap-1.5 sm:gap-2">
                  <MessageCircle className="h-3.5 w-3.5 shrink-0 text-yellow-400 sm:h-4 sm:w-4" />
                  <span>WhatsApp Me</span>
                </span>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-[#0a0a0a]">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </a>
            </MagneticButton>

            <a
              href={PROFILE.resumePdfUrl}
              download="Meer-Ahmad-Khan-CV.pdf"
              className="btn-outline-pill justify-center whitespace-nowrap text-xs min-[375px]:col-span-2 sm:col-span-1 sm:w-auto sm:text-sm"
            >
              <Download className="h-4 w-4 text-yellow-400" />
              <span>Download CV (PDF)</span>
            </a>
          </div>

          {/* Verified Social & Direct Contact Links */}
          <div className="mt-8 space-y-3 border-t border-white/[0.09] pt-5 sm:mt-9 sm:pt-6">
            <SocialLinksBar compact />
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-gray-300">
              <a
                href={`tel:${PROFILE.social.phone}`}
                className="inline-flex items-center gap-1.5 rounded-lg py-0.5 text-gray-200 transition-colors hover:text-yellow-300"
              >
                <Phone className="h-3.5 w-3.5 text-yellow-400" />
                <span>{PROFILE.social.phone}</span>
              </a>
              <a
                href={`mailto:${PROFILE.social.email}`}
                className="inline-flex max-w-full items-center gap-1.5 rounded-lg py-0.5 text-gray-200 transition-colors hover:text-yellow-300"
              >
                <Mail className="h-3.5 w-3.5 shrink-0 text-yellow-400" />
                <span className="truncate">{PROFILE.social.email}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Right Dark-Glass Secure Box Framing Large 3D Technological Earth & Golden Antigravity Network */}
        <div className="relative min-w-0 lg:col-span-6">
          <div
            ref={earthFrameRef}
            id="hero-earth-frame"
            className="relative mx-auto aspect-[4/3.8] w-full max-w-[366px] sm:aspect-[4/3.5] sm:max-w-[540px] lg:aspect-square lg:max-w-[588px]"
          >
            {/* Main Smoked-Glass Secure Box Border + Subtle Orbital Ring + Precision Golden Corners */}
            <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-3xl border border-[#f5ed00]/26 bg-[#020205]/18 shadow-[0_0_58px_-18px_rgba(245,237,0,0.22),inset_0_1px_0_rgba(255,248,160,0.16)] transition-all duration-500">
              <div
                aria-hidden="true"
                className="animate-spin-slow absolute inset-[8%] rounded-full border border-dashed border-[#f5ed00]/15"
              />
              <div
                aria-hidden="true"
                className="animate-spin-reverse-slow absolute inset-[16%] rounded-full border border-white/[0.06]"
              />
              <span className="absolute -left-px -top-px h-7 w-7 rounded-tl-3xl border-l-2 border-t-2 border-[#f5ed00] drop-shadow-[0_0_8px_rgba(245,237,0,0.55)]" />
              <span className="absolute -right-px -top-px h-7 w-7 rounded-tr-3xl border-r-2 border-t-2 border-[#f5ed00] drop-shadow-[0_0_8px_rgba(245,237,0,0.55)]" />
              <span className="absolute -bottom-px -left-px h-7 w-7 rounded-bl-3xl border-b-2 border-l-2 border-[#f5ed00] drop-shadow-[0_0_8px_rgba(245,237,0,0.55)]" />
              <span className="absolute -bottom-px -right-px h-7 w-7 rounded-br-3xl border-b-2 border-r-2 border-[#f5ed00] drop-shadow-[0_0_8px_rgba(245,237,0,0.55)]" />
            </div>

            {/* Secure Box Top Header Bar */}
            <div className="glass-panel-dark pointer-events-auto absolute left-2.5 right-2.5 top-2.5 z-20 flex items-center justify-between gap-2 rounded-2xl border border-[#f5ed00]/26 px-2.5 py-1.5 sm:left-3.5 sm:right-3.5 sm:top-3.5 sm:px-3.5 sm:py-2.5">
              <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-xl bg-[#f5ed00] text-[#0a0a0a] shadow-[0_0_16px_rgba(245,237,0,0.34)] sm:h-8 sm:w-8">
                  <Globe2 className="h-3 w-3 sm:h-4 sm:w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-mono text-[9.5px] font-semibold text-white sm:text-[11px]">
                    nexvora.deploy(&apos;global&apos;)
                  </p>
                  <p className="truncate text-[8.5px] text-gray-300 sm:text-[11px]">
                    Real-Space Earth · Network Active
                  </p>
                </div>
              </div>
              <span className="shrink-0 whitespace-nowrap rounded-full border border-[#f5ed00]/45 bg-[#f5ed00]/12 px-1.5 py-0.5 font-mono text-[8px] font-bold text-[#fbf570] sm:px-2.5 sm:py-1 sm:text-[10px]">
                ORBIT LIVE
              </span>
            </div>

            {/* Restored Floating Stack Pills Along Outer Corners (Golden-Yellow Accent Theme) */}
            {ORBIT_LANGUAGES.map((lang) => (
              <div
                key={lang.name}
                className={`${lang.pos} ${lang.anim} glass-panel-dark pointer-events-auto absolute z-20 hidden items-center gap-1.5 rounded-full border border-[#f5ed00]/26 px-2.5 py-1 text-[10px] font-semibold text-white transition-colors hover:border-[#f5ed00]/65 md:inline-flex`}
              >
                <Code2 className="h-3 w-3 text-[#f5ed00]" />
                <span className="font-mono">{lang.name}</span>
              </div>
            ))}

            {/* Restored Bottom HUD Row: Code Config Box + Verified Badges Panel */}
            <div className="pointer-events-none absolute bottom-2.5 left-2.5 right-2.5 z-20 flex flex-wrap items-end justify-between gap-2 sm:bottom-3.5 sm:left-3.5 sm:right-3.5">
              <div className="glass-panel-dark pointer-events-auto max-w-[164px] rounded-2xl border border-[#f5ed00]/26 p-2 text-white transition-colors hover:border-[#f5ed00]/55 sm:max-w-[232px] sm:p-2.5">
                <div className="mb-1 flex items-center gap-1.5">
                  <Terminal className="h-3 w-3 text-[#f5ed00]" />
                  <span className="font-mono text-[8.5px] text-gray-300 sm:text-[10px]">
                    languages.config.ts
                  </span>
                </div>
                <pre className="font-mono text-[8px] leading-relaxed text-gray-100 sm:text-[10px]">
                  <code>
                    <span className="text-[#f5ed00]">export</span> stack = [<br />
                    {'  '}&apos;Python&apos;, &apos;JS/TS&apos;, &apos;SQL&apos;,<br />
                    {'  '}&apos;React&apos;, &apos;Flutter&apos;, &apos;K8s&apos;<br />
                    ];
                  </code>
                </pre>
              </div>

              <div className="glass-panel-dark pointer-events-auto flex items-center gap-2 rounded-2xl border border-[#f5ed00]/28 px-2.5 py-1.5 transition-colors hover:border-[#f5ed00]/55 sm:gap-2.5 sm:px-3.5 sm:py-2">
                <div className="flex h-6 w-6 items-center justify-center rounded-xl bg-[#f5ed00] text-[#0a0a0a] shadow-[0_0_14px_rgba(245,237,0,0.3)] sm:h-8 sm:w-8">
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

      {/* Subtle Animated Scroll-Down Cue */}
      <button
        type="button"
        onClick={() => scrollToSection('about')}
        aria-label="Scroll to About section"
        className={`group relative z-20 mx-auto mt-8 hidden flex-col items-center gap-1.5 font-mono text-[10px] tracking-[0.2em] text-gray-400 uppercase transition-opacity duration-300 hover:text-yellow-300 lg:mt-6 lg:flex ${
          pureBackdropView ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        <span>Scroll</span>
        <span className="relative h-7 w-px overflow-hidden bg-white/15">
          <span className="animate-scroll-cue absolute inset-x-0 top-0 h-3 bg-gradient-to-b from-transparent via-[#f5ed00] to-white" />
        </span>
      </button>
    </section>
  );
}

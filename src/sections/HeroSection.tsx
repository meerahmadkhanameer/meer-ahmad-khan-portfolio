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
            'linear-gradient(96deg, rgba(2, 2, 4, 0.94) 0%, rgba(3, 3, 6, 0.62) 45%, transparent 76%)',
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(2, 2, 4, 0.45) 0%, transparent 18%, transparent 82%, rgba(2, 2, 4, 0.72) 100%)',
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
        className={`container-studio relative z-10 grid grid-cols-1 items-start gap-10 transition-all duration-500 lg:grid-cols-12 lg:gap-10 ${
          pureBackdropView
            ? 'pointer-events-none scale-[0.98] opacity-0'
            : 'opacity-100'
        }`}
      >
        {/* Left Editorial Column */}
        <div className="min-w-0 lg:col-span-6 lg:min-h-[690px] lg:pt-3">
          {/* Nexvora Co-Founder 2027 Identity Pill */}
          <div className="animate-hero-rise inline-flex min-h-[34px] flex-wrap items-center gap-2.5 rounded-full border border-white/[0.12] bg-[#08080b]/96 px-3.5 py-1.5 text-xs font-medium text-gray-200 shadow-soft transition-colors duration-300 hover:border-yellow-400/40 sm:px-4">
            <span className="h-2 w-2 rounded-full bg-yellow-400 shadow-accent-glow" />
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
            <span className="text-white/20">|</span>
            <span className="inline-flex items-center gap-1 text-gray-300">
              <MapPin className="h-3.5 w-3.5 text-yellow-400" />
              {PROFILE.location}
            </span>
          </div>

          <p className="animate-hero-rise animate-hero-delay-1 mt-4 font-mono text-[11px] font-semibold tracking-[0.18em] text-yellow-400 uppercase sm:mt-5">
            {PROFILE.fullName} · {PROFILE.secondaryCompany} CEO
          </p>

          <h1
            className="mt-2.5 font-display font-extrabold leading-[1.04] tracking-[-0.034em] text-white"
            style={{ fontSize: 'clamp(1.95rem, 3.45vw, 3.2rem)' }}
          >
            Building{' '}
            <span className="text-gradient-brand">software &amp; AI</span>{' '}
            <span className="text-gray-400">ventures built for global growth.</span>
          </h1>

          {/* Animated Verified Specialty Strip */}
          <div className="animate-hero-rise animate-hero-delay-2 mt-4 flex flex-wrap items-center gap-2.5 text-xs sm:mt-5 sm:text-[14px]">
            <span className="font-medium text-gray-400">Focused on:</span>
            <div className="relative grid min-h-[36px] min-w-0 max-w-full items-center overflow-hidden rounded-xl border border-white/[0.11] bg-[#0a0a0e]/96 px-3 py-1.5 sm:min-h-[38px] sm:min-w-[265px]">
              <span
                key={specialtyIdx}
                className="animate-specialty-fade col-start-1 row-start-1 inline-flex items-center font-display text-[13px] font-bold leading-tight text-yellow-300 sm:text-[14.5px]"
              >
                {PROFILE.specialties[specialtyIdx]}
              </span>
            </div>
          </div>

          <p className="animate-hero-rise animate-hero-delay-2 mt-4 max-w-xl text-[13.5px] leading-relaxed text-gray-300 sm:mt-5 sm:text-[0.96rem]">
            {PROFILE.shortIntro}
          </p>

          {/* CTA Action Row */}
          <div className="animate-hero-rise animate-hero-delay-3 mt-6 grid grid-cols-1 gap-2.5 min-[375px]:grid-cols-2 sm:mt-7 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
            <MagneticButton className="w-full sm:w-auto">
              <button
                type="button"
                onClick={() => scrollToSection('projects')}
                className="btn-primary-pill h-full w-full justify-between whitespace-nowrap !gap-2 !py-2 !pl-4 !pr-2 text-xs sm:w-auto sm:justify-start sm:!gap-2.5 sm:!py-[0.55rem] sm:!pl-[1.32rem] sm:!pr-[0.52rem] sm:text-[13px]"
              >
                <span>View My Work</span>
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0a0a0a] text-white sm:h-7 sm:w-7">
                  <ArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </span>
              </button>
            </MagneticButton>

            <MagneticButton className="w-full sm:w-auto">
              <a
                href={PROFILE.social.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-dark-pill h-full w-full justify-between whitespace-nowrap !gap-2 !py-2 !pl-4 !pr-2 text-xs sm:w-auto sm:justify-start sm:!gap-2.5 sm:!py-[0.55rem] sm:!pl-[1.32rem] sm:!pr-[0.52rem] sm:text-[13px]"
              >
                <span className="inline-flex items-center gap-1.5 sm:gap-2">
                  <MessageCircle className="h-3.5 w-3.5 shrink-0 text-yellow-400" />
                  <span>WhatsApp Me</span>
                </span>
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-[#0a0a0a] sm:h-7 sm:w-7">
                  <ArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </span>
              </a>
            </MagneticButton>

            <a
              href={PROFILE.resumePdfUrl}
              download="Meer-Ahmad-Khan-CV.pdf"
              className="btn-outline-pill justify-center whitespace-nowrap text-xs min-[375px]:col-span-2 sm:col-span-1 sm:w-auto sm:text-[13px]"
            >
              <Download className="h-3.5 w-3.5 text-yellow-400 sm:h-4 sm:w-4" />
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
            {/* Main Secure Box Border + Glowing Curved Golden Corner Accents */}
            <div className="pointer-events-none absolute inset-0 z-10 rounded-3xl border border-[#f5ed00]/26 bg-[#030306]/42 shadow-[0_0_52px_-16px_rgba(245,237,0,0.2),inset_0_1px_0_rgba(255,248,160,0.12)] transition-shadow duration-500">
              <span className="absolute -left-px -top-px h-6 w-6 rounded-tl-3xl border-l-2 border-t-2 border-[#f5ed00] drop-shadow-[0_0_6px_rgba(245,237,0,0.5)]" />
              <span className="absolute -right-px -top-px h-6 w-6 rounded-tr-3xl border-r-2 border-t-2 border-[#f5ed00] drop-shadow-[0_0_6px_rgba(245,237,0,0.5)]" />
              <span className="absolute -bottom-px -left-px h-6 w-6 rounded-bl-3xl border-b-2 border-l-2 border-[#f5ed00] drop-shadow-[0_0_6px_rgba(245,237,0,0.5)]" />
              <span className="absolute -bottom-px -right-px h-6 w-6 rounded-br-3xl border-b-2 border-r-2 border-[#f5ed00] drop-shadow-[0_0_6px_rgba(245,237,0,0.5)]" />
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
    </section>
  );
}

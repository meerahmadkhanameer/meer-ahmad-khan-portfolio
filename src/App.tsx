import { ComponentType, LazyExoticComponent, Suspense, lazy, startTransition, useEffect, useRef, useState } from 'react';
import { useLenisScroll } from '@/hooks/useLenisScroll';
import { Preloader } from '@/components/animations/Preloader';
import { ScrollProgress } from '@/components/animations/ScrollProgress';
import { LanguageMarquee } from '@/components/ui/LanguageMarquee';
import { Navbar } from '@/components/layout/Navbar';
import { HeroSection } from '@/sections/HeroSection';

const GlobalAnimatedBackdrop = lazy(() =>
  import('@/components/animations/GlobalAnimatedBackdrop').then((m) => ({
    default: m.GlobalAnimatedBackdrop,
  }))
);
const CustomCursor = lazy(() =>
  import('@/components/animations/CustomCursor').then((m) => ({
    default: m.CustomCursor,
  }))
);
const VercelAnalytics = lazy(() =>
  import('@vercel/analytics/react').then((m) => ({ default: m.Analytics }))
);
const VercelSpeedInsights = lazy(() =>
  import('@vercel/speed-insights/react').then((m) => ({
    default: m.SpeedInsights,
  }))
);
const AboutSection = lazy(() =>
  import('@/sections/AboutSection').then((m) => ({ default: m.AboutSection }))
);
const ServicesSection = lazy(() =>
  import('@/sections/ServicesSection').then((m) => ({ default: m.ServicesSection }))
);
const SkillsSection = lazy(() =>
  import('@/sections/SkillsSection').then((m) => ({ default: m.SkillsSection }))
);
const ExperienceSection = lazy(() =>
  import('@/sections/ExperienceSection').then((m) => ({ default: m.ExperienceSection }))
);
const ProjectsSection = lazy(() =>
  import('@/sections/ProjectsSection').then((m) => ({ default: m.ProjectsSection }))
);
const CertificationsSection = lazy(() =>
  import('@/sections/CertificationsSection').then((m) => ({
    default: m.CertificationsSection,
  }))
);
const FreelanceSection = lazy(() =>
  import('@/sections/FreelanceSection').then((m) => ({
    default: m.FreelanceSection,
  }))
);
const ProcessSection = lazy(() =>
  import('@/sections/ProcessSection').then((m) => ({ default: m.ProcessSection }))
);
const TechShowcaseSection = lazy(() =>
  import('@/sections/TechShowcaseSection').then((m) => ({
    default: m.TechShowcaseSection,
  }))
);
const ContactSection = lazy(() =>
  import('@/sections/ContactSection').then((m) => ({ default: m.ContactSection }))
);
const FaqSection = lazy(() =>
  import('@/sections/FaqSection').then((m) => ({ default: m.FaqSection }))
);
const Footer = lazy(() =>
  import('@/components/layout/Footer').then((m) => ({ default: m.Footer }))
);

function DeferredSection({
  id,
  Component,
  minHeightClass = 'min-h-[640px]',
}: {
  id: string;
  Component: LazyExoticComponent<ComponentType<Record<string, never>>>;
  minHeightClass?: string;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (mounted) return;
    const el = hostRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          startTransition(() => {
            setMounted(true);
          });
          io.disconnect();
        }
      },
      { rootMargin: '650px 0px', threshold: 0 }
    );
    io.observe(el);

    const onWake = () => {
      startTransition(() => {
        setMounted(true);
      });
    };
    window.addEventListener('portfolio:anchor-navigate', onWake, { once: true });

    return () => {
      io.disconnect();
      window.removeEventListener('portfolio:anchor-navigate', onWake);
    };
  }, [mounted]);

  if (!mounted) {
    return (
      <div ref={hostRef} className="cv-section">
        <section id={id} className={minHeightClass} />
      </div>
    );
  }

  return (
    <div ref={hostRef} className="cv-section">
      <Suspense fallback={<section id={id} className={minHeightClass} />}>
        <Component />
      </Suspense>
    </div>
  );
}

const isProductionHost =
  typeof window !== 'undefined' &&
  window.location.hostname !== 'localhost' &&
  window.location.hostname !== '127.0.0.1';

export function App() {
  useLenisScroll();
  const [mountBackdrop, setMountBackdrop] = useState(false);
  const [mountCursor, setMountCursor] = useState(false);
  const [mountFooter, setMountFooter] = useState(false);
  const [mountTelemetry, setMountTelemetry] = useState(false);

  useEffect(() => {
    // Stagger non-critical chunks across separate idle windows so scrolling never freezes
    // from parsing Backdrop + Earth + Cursor + Footer + Analytics in one simultaneous burst.
    type IdleWindow = Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const w = window as IdleWindow;
    const timers: number[] = [];
    const idleIds: number[] = [];

    const scheduleIdle = (cb: () => void, timeout: number, fallbackMs: number) => {
      if (w.requestIdleCallback) {
        idleIds.push(w.requestIdleCallback(cb, { timeout }));
      } else {
        timers.push(window.setTimeout(cb, fallbackMs));
      }
    };

    scheduleIdle(() => startTransition(() => setMountBackdrop(true)), 700, 320);
    scheduleIdle(() => startTransition(() => setMountFooter(true)), 1200, 750);
    if (window.matchMedia('(pointer: fine)').matches && window.innerWidth >= 1024) {
      scheduleIdle(() => startTransition(() => setMountCursor(true)), 1500, 1000);
    }
    if (isProductionHost) {
      scheduleIdle(() => startTransition(() => setMountTelemetry(true)), 2400, 1800);
    }

    return () => {
      idleIds.forEach((id) => w.cancelIdleCallback?.(id));
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  return (
    <div className="relative min-h-screen bg-background text-foreground antialiased">
      {mountBackdrop && (
        <Suspense fallback={null}>
          <GlobalAnimatedBackdrop />
          {mountCursor && <CustomCursor />}
        </Suspense>
      )}
      <Preloader />
      <ScrollProgress />
      <Navbar />

      <main className="relative z-10 overflow-x-clip">
        <HeroSection />
        <LanguageMarquee />

        <DeferredSection id="about" Component={AboutSection} />
        <DeferredSection id="services" Component={ServicesSection} />
        <DeferredSection id="skills" Component={SkillsSection} />
        <DeferredSection id="experience" Component={ExperienceSection} />
        <DeferredSection id="projects" Component={ProjectsSection} />
        <DeferredSection id="certifications" Component={CertificationsSection} />
        <DeferredSection id="freelance" Component={FreelanceSection} />
        <DeferredSection id="process" Component={ProcessSection} />
        <DeferredSection id="ecosystem" Component={TechShowcaseSection} />
        <DeferredSection id="contact" Component={ContactSection} />
        <DeferredSection id="faq" Component={FaqSection} />
      </main>

      <div className="relative z-10">
        {mountFooter && (
          <Suspense fallback={null}>
            <Footer />
          </Suspense>
        )}
      </div>

      {mountTelemetry && (
        <Suspense fallback={null}>
          <VercelAnalytics />
          <VercelSpeedInsights />
        </Suspense>
      )}
    </div>
  );
}

export default App;

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Download, Menu, X } from 'lucide-react';
import { PROFILE } from '@/data/profile';
import { scrollToSection } from '@/hooks/useLenisScroll';
import { useActiveSection } from '@/hooks/useActiveSection';
import { LogoProfilePopover } from '@/components/ui/LogoProfilePopover';

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'certifications', label: 'Certificates' },
  { id: 'freelance', label: 'Freelance' },
  { id: 'contact', label: 'Contact' },
];

const NAV_IDS = NAV_ITEMS.map((item) => item.id);

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const activeId = useActiveSection(NAV_IDS);

  useEffect(() => {
    let rafId = 0;
    let resizeRaf = 0;
    let maxScroll = Math.max(
      document.documentElement.scrollHeight - window.innerHeight,
      1
    );

    const updateBar = () => {
      rafId = 0;
      const y = window.scrollY || 0;
      const nextScrolled = y > 32;
      setScrolled((prev) => (prev === nextScrolled ? prev : nextScrolled));
      if (progressBarRef.current) {
        const ratio = Math.min(1, Math.max(0, y / maxScroll));
        progressBarRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
        progressBarRef.current.style.opacity = nextScrolled ? '0.9' : '0';
      }
    };

    const scheduleMaxScroll = () => {
      if (resizeRaf) return;
      resizeRaf = window.requestAnimationFrame(() => {
        resizeRaf = 0;
        maxScroll = Math.max(
          document.documentElement.scrollHeight - window.innerHeight,
          1
        );
        if (!rafId) rafId = window.requestAnimationFrame(updateBar);
      });
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateBar);
    };

    const ro = new ResizeObserver(scheduleMaxScroll);
    ro.observe(document.documentElement);

    updateBar();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', scheduleMaxScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (resizeRaf) window.cancelAnimationFrame(resizeRaf);
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', scheduleMaxScroll);
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const handleNavClick = (id: string) => {
    setMobileOpen(false);
    scrollToSection(id);
  };

  return (
    <header
      className={`fixed left-0 right-0 top-0 z-50 transform-gpu backdrop-blur-[4px] transition-colors duration-300 ${
        scrolled || mobileOpen
          ? 'border-b border-white/[0.12] bg-[#060609]/[0.96] py-2 text-white shadow-[0_14px_36px_-18px_rgba(0,0,0,0.96)] sm:py-2.5'
          : 'border-b border-white/[0.08] bg-[#060609]/[0.91] py-2.5 text-white shadow-[0_10px_28px_-20px_rgba(0,0,0,0.9)] sm:py-3'
      }`}
    >
      {/* Zero-rerender GPU-composited scroll progress hairline along navbar bottom edge */}
      <div
        ref={progressBarRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left bg-gradient-to-r from-yellow-400/70 via-yellow-300 to-white/85 transition-opacity duration-200 will-change-transform"
        style={{ transform: 'scaleX(0)', opacity: 0 }}
      />

      <div className="container-studio flex items-center justify-between gap-2">
        {/* Interactive Logo Face Avatar & Profile Popover Trigger */}
        <LogoProfilePopover placement="bottom" variant="header" />

        {/* Desktop Nav — Original Structure with Crisp Contrast & Sliding Active Pill */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-0.5 rounded-full border border-white/[0.1] bg-[#0a0a0f]/[0.78] p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] xl:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                data-active={isActive}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.id);
                }}
                className={`nav-link-underline relative whitespace-nowrap rounded-full px-2.5 py-1.5 text-[11px] font-medium tracking-[0.005em] transition-colors ${
                  isActive
                    ? 'font-semibold text-white'
                    : 'text-gray-300 hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-full border border-white/[0.08] bg-white/[0.11] shadow-soft"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </a>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="hidden items-center gap-2 md:flex">
          <a
            href={PROFILE.resumePdfUrl}
            download="Meer-Ahmad-Khan-CV.pdf"
            className="group inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0d0d12] px-3.5 py-1.5 text-[11.5px] font-semibold text-gray-100 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-yellow-400/55 hover:bg-[#15151c] hover:text-white active:translate-y-0 active:scale-[0.97]"
          >
            <Download className="h-3.5 w-3.5 text-yellow-400 transition-transform duration-300 group-hover:translate-y-0.5" />
            CV / Resume
          </a>

          <button
            type="button"
            onClick={() => handleNavClick('contact')}
            className="group inline-flex items-center gap-2 rounded-full bg-yellow-400 py-1 pl-3.5 pr-1 text-[11.5px] font-bold text-[#0a0a0a] shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:bg-white active:translate-y-0 active:scale-[0.97]"
          >
            <span>Start a Project</span>
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0a0a0a] text-white transition-transform duration-300 group-hover:translate-x-[1px] group-hover:rotate-12">
              <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </button>
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/14 bg-[#111216] text-white shadow-sm transition-all duration-200 hover:border-yellow-400/55 active:scale-95 xl:hidden"
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Smooth Animated Mobile Drawer (solid dark background with subtle navbar blur continuity) */}
      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="max-h-[calc(100dvh-3.75rem)] overflow-y-auto overflow-x-hidden border-t border-white/12 bg-[#050609]/[0.98] text-white shadow-elevated backdrop-blur-[4px] xl:hidden"
          >
            <nav
              aria-label="Mobile Navigation"
              className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-3.5 sm:px-6"
            >
              {NAV_ITEMS.map((item, idx) => {
                const isActive = activeId === item.id;
                return (
                  <motion.a
                    key={item.id}
                    href={`#${item.id}`}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.22, delay: idx * 0.025, ease: [0.22, 1, 0.36, 1] }}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(item.id);
                    }}
                    className={`flex min-h-[42px] items-center justify-between rounded-xl px-4 py-2 text-[13.5px] font-medium transition-colors ${
                      isActive
                        ? 'bg-yellow-400/12 font-semibold text-yellow-400'
                        : 'text-gray-200 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && <span className="h-2 w-2 rounded-full bg-yellow-400" />}
                  </motion.a>
                );
              })}

              <div className="mt-3 grid grid-cols-1 gap-2.5 border-t border-white/10 pt-3.5 sm:grid-cols-2">
                <a
                  href={PROFILE.resumePdfUrl}
                  download="Meer-Ahmad-Khan-CV.pdf"
                  className="btn-outline-pill justify-center text-[13px]"
                >
                  <Download className="h-4 w-4 text-yellow-400" />
                  Download CV (PDF)
                </a>
                <button
                  type="button"
                  onClick={() => handleNavClick('contact')}
                  className="btn-primary-pill justify-center text-[13px]"
                >
                  <span>Contact Me</span>
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-950 text-white">
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </button>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

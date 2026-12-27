import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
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
  const activeId = useActiveSection(NAV_IDS);

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 36;
      setScrolled((prev) => (prev === next ? prev : next));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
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
    <header className="fixed left-0 right-0 top-0 z-50 px-2.5 pt-2.5 transition-all duration-300 sm:px-4 sm:pt-3">
      <div
        className={`mx-auto flex w-full max-w-[88rem] items-center justify-between gap-2 rounded-2xl border px-3 transition-all duration-300 sm:rounded-full sm:px-4 lg:px-5 ${
          scrolled || mobileOpen
            ? 'border-white/[0.14] border-t-white/[0.22] bg-[#040407]/78 py-2 text-white shadow-[0_22px_54px_-18px_rgba(0,0,0,0.96),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-2xl'
            : 'border-white/[0.08] border-t-white/[0.14] bg-[#040407]/56 py-2.5 text-white shadow-[0_14px_38px_-18px_rgba(0,0,0,0.75)] backdrop-blur-xl'
        }`}
      >
        {/* Interactive Logo Face Avatar & Profile Popover Trigger */}
        <LogoProfilePopover placement="bottom" variant="header" />

        {/* Desktop Floating Frosted Pill Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-0.5 rounded-full border border-white/[0.09] bg-black/40 p-1 backdrop-blur-md xl:flex"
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
                className={`relative whitespace-nowrap rounded-full px-3 py-1.5 text-[11.5px] font-medium transition-colors ${
                  isActive
                    ? 'font-semibold text-white'
                    : 'text-gray-300 hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-active-capsule"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-full border border-white/[0.14] bg-white/[0.11] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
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
            className="inline-flex items-center gap-2 rounded-full border border-white/[0.14] bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-gray-100 backdrop-blur-md transition-all hover:border-yellow-400/55 hover:bg-white/[0.09] hover:text-white"
          >
            <Download className="h-3.5 w-3.5 text-yellow-400" />
            CV / Resume
          </a>

          <button
            type="button"
            onClick={() => handleNavClick('contact')}
            className="group inline-flex items-center gap-2.5 rounded-full bg-yellow-400 py-1.5 pl-4 pr-1.5 text-xs font-bold text-[#0a0a0a] shadow-accent-glow transition-all duration-300 hover:-translate-y-0.5 hover:bg-white"
          >
            <span>Start a Project</span>
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0a0a0a] text-white transition-transform duration-300 group-hover:rotate-12">
              <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </button>
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/14 bg-white/[0.05] text-white backdrop-blur-md transition-colors hover:border-yellow-400/50 xl:hidden"
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Frosted Drawer */}
      {mobileOpen && (
        <div className="mx-auto mt-2 max-h-[calc(100dvh-5rem)] max-w-[88rem] overflow-y-auto rounded-2xl border border-white/[0.14] bg-[#040407]/90 text-white shadow-elevated backdrop-blur-2xl xl:hidden">
          <nav
            aria-label="Mobile Navigation"
            className="flex flex-col gap-1 px-4 py-4 sm:px-6"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.id);
                  }}
                  className={`flex min-h-[44px] items-center justify-between rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-yellow-400/14 font-semibold text-yellow-300'
                      : 'text-gray-300 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && <span className="h-2 w-2 rounded-full bg-yellow-400 shadow-accent-glow" />}
                </a>
              );
            })}

            <div className="mt-3 grid grid-cols-1 gap-2.5 border-t border-white/10 pt-4 sm:grid-cols-2">
              <a
                href={PROFILE.resumePdfUrl}
                download="Meer-Ahmad-Khan-CV.pdf"
                className="btn-outline-pill justify-center text-sm"
              >
                <Download className="h-4 w-4 text-yellow-400" />
                Download CV (PDF)
              </a>
              <button
                type="button"
                onClick={() => handleNavClick('contact')}
                className="btn-primary-pill justify-center text-sm"
              >
                <span>Contact Me</span>
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-950 text-white">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

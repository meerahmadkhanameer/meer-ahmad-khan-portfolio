import { useEffect, useState } from 'react';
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
    <header
      className={`fixed left-0 right-0 top-0 z-50 transition-all duration-300 ${
        scrolled || mobileOpen
          ? 'border-b border-white/[0.1] bg-[#040406]/96 py-2.5 text-white shadow-[0_18px_48px_-20px_rgba(0,0,0,0.98)] backdrop-blur-xl sm:py-3'
          : 'border-b border-white/[0.06] bg-[#040406]/82 py-3 text-white backdrop-blur-md sm:py-4'
      }`}
    >
      <div className="container-studio flex items-center justify-between gap-2">
        {/* Interactive Logo Face Avatar & Profile Popover Trigger */}
        <LogoProfilePopover placement="bottom" variant="header" />

        {/* Desktop Nav */}
        <nav aria-label="Primary Navigation" className="hidden items-center gap-0.5 rounded-full border border-white/[0.07] bg-white/[0.025] p-1 xl:flex">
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
                className={`nav-link-underline whitespace-nowrap rounded-full px-2.5 py-1.5 text-[11.5px] font-medium transition-all ${
                  isActive
                    ? 'bg-white/[0.09] font-semibold text-white shadow-soft'
                    : 'text-gray-400 hover:bg-white/[0.04] hover:text-white'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="hidden items-center gap-2.5 md:flex">
          <a
            href={PROFILE.resumePdfUrl}
            download="Meer-Ahmad-Khan-CV.pdf"
            className="inline-flex items-center gap-2 rounded-full border border-white/14 bg-[#0b0b0f]/95 px-4 py-2 text-xs font-semibold text-gray-200 shadow-sm transition-all hover:border-yellow-400/55 hover:bg-[#14141a] hover:text-white"
          >
            <Download className="h-3.5 w-3.5 text-yellow-400" />
            CV / Resume
          </a>

          <button
            type="button"
            onClick={() => handleNavClick('contact')}
            className="inline-flex items-center gap-2.5 rounded-full bg-yellow-400 py-1.5 pl-4 pr-1.5 text-xs font-bold text-[#0a0a0a] shadow-soft transition-all hover:-translate-y-0.5 hover:bg-white"
          >
            <span>Start a Project</span>
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0a0a0a] text-white">
              <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </button>
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/12 bg-[#111216] text-white shadow-sm xl:hidden"
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="max-h-[calc(100dvh-3.75rem)] overflow-y-auto border-t border-white/10 bg-[#050609]/98 text-white shadow-elevated backdrop-blur-xl transition-all duration-200 xl:hidden">
          <nav
            aria-label="Mobile Navigation"
            className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6"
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
                      ? 'bg-yellow-400/12 font-semibold text-yellow-400'
                      : 'text-gray-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && <span className="h-2 w-2 rounded-full bg-yellow-400" />}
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

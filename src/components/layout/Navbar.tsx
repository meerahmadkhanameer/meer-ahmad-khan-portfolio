import { useEffect, useState } from 'react';
import { ArrowUpRight, Download, Menu, X } from 'lucide-react';
import { PROFILE } from '@/data/profile';
import { scrollToSection } from '@/hooks/useLenisScroll';
import { useActiveSection } from '@/hooks/useActiveSection';

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'certifications', label: 'Certifications' },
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

  const handleNavClick = (id: string) => {
    setMobileOpen(false);
    scrollToSection(id);
  };

  return (
    <header
      className={`fixed left-0 right-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'border-b border-white/[0.08] bg-[#070709]/95 py-3 text-white shadow-soft'
          : 'border-b border-white/[0.05] bg-[#060709]/70 py-4 text-white'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Monogram */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('home');
          }}
          className="group flex items-center gap-3 focus-visible:rounded-xl"
        >
          <div
            aria-hidden="true"
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#111216] text-white shadow-soft transition-transform duration-300 group-hover:scale-105 group-hover:border-yellow-400/40"
          >
            <span className="font-display text-sm font-extrabold tracking-tight text-white">
              {PROFILE.initials}
            </span>
            <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-yellow-400 ring-2 ring-[#070709]" />
          </div>
          <div>
            <span className="sr-only font-display text-sm font-bold leading-tight text-white sm:not-sr-only sm:block">
              {PROFILE.fullName}
            </span>
            <span aria-hidden="true" className="hidden font-mono text-[11px] text-gray-400 sm:block">
              @{PROFILE.handle}
            </span>
          </div>
        </a>

        {/* Desktop Nav */}
        <nav aria-label="Primary Navigation" className="hidden items-center gap-1.5 rounded-full border border-white/[0.07] bg-white/[0.025] p-1 xl:flex">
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
                className={`nav-link-underline rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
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
        <div className="hidden items-center gap-3 md:flex">
          <a
            href="/api/resume?download=1"
            className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-gray-200 shadow-sm transition-all hover:border-yellow-400/50 hover:bg-white/[0.08] hover:text-white"
          >
            <Download className="h-3.5 w-3.5 text-yellow-400" />
            Resume
          </a>

          <button
            type="button"
            onClick={() => handleNavClick('contact')}
            className="inline-flex items-center gap-2.5 rounded-full bg-yellow-400 py-2 pl-4 pr-2 text-xs font-bold text-gray-950 shadow-soft transition-all hover:-translate-y-0.5 hover:bg-yellow-300"
          >
            <span>Start a Project</span>
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-950 text-white">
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
        <div className="max-h-[calc(100vh-4.25rem)] overflow-y-auto border-t border-white/10 bg-[#07080b] text-white shadow-elevated transition-all duration-200 xl:hidden">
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
                  className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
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

            <div className="mt-3 flex flex-wrap gap-3 border-t border-white/10 pt-4">
              <a
                href="/api/resume?download=1"
                className="btn-outline-pill flex-1 justify-center text-sm"
              >
                <Download className="h-4 w-4 text-yellow-400" />
                Download Resume
              </a>
              <button
                type="button"
                onClick={() => handleNavClick('contact')}
                className="btn-primary-pill flex-1 justify-center text-sm"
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

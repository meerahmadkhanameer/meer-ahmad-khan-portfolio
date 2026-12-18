import {
  ArrowUp,
  ArrowUpRight,
  Award,
  ExternalLink,
  Mail,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { PROFILE } from '@/data/profile';
import { scrollToSection } from '@/hooks/useLenisScroll';

const QUICK_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'contact', label: 'Contact' },
];

export function Footer() {
  const scrollToTop = () => {
    const lenis = (window as Window & { __lenis?: { scrollTo: (t: number) => void } })
      .__lenis;
    if (lenis) {
      lenis.scrollTo(0);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer className="section-energy-seam relative overflow-hidden bg-transparent pb-10 pt-14 text-gray-300">
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-white/[0.085] bg-[#07080b]/94 p-7 shadow-elevated sm:p-10 lg:p-12">
          {/* Subtle Ambient Corner Light */}
          <div
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-25"
            style={{
              background:
                'radial-gradient(circle, hsla(48, 96%, 53%, 0.14) 0%, hsla(0, 0%, 100%, 0.04) 42%, transparent 70%)',
            }}
          />

          {/* Top Editorial CTA Row */}
          <div className="relative flex flex-col justify-between gap-6 border-b border-white/[0.08] pb-9 lg:flex-row lg:items-center">
            <div>
              <span className="font-mono text-[11px] font-semibold tracking-[0.2em] text-yellow-400 uppercase">
                Nextcollab · Available for Select Builds
              </span>
              <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                Have a project in mind?{' '}
                <span className="text-gray-400">Let&apos;s build it right.</span>
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={PROFILE.social.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline-pill text-sm"
              >
                <MessageCircle className="h-4 w-4 text-yellow-400" />
                <span>WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={() => scrollToSection('contact')}
                className="btn-primary-pill text-sm"
              >
                <span>Start a Conversation</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-950 text-white">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </button>
            </div>
          </div>

          {/* Main Footer Grid */}
          <div className="relative mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-12 lg:gap-10">
            {/* Identity */}
            <div className="md:col-span-2 lg:col-span-5">
              <div className="flex items-center gap-3">
                <div className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-[#121318]">
                  <span className="font-display text-base font-extrabold text-white">
                    {PROFILE.initials}
                  </span>
                  <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-yellow-400" />
                </div>
                <div>
                  <p className="font-display text-base font-bold text-white">
                    {PROFILE.fullName}
                  </p>
                  <p className="font-mono text-xs text-gray-400">
                    {PROFILE.roleTitle} · @{PROFILE.handle}
                  </p>
                </div>
              </div>

              <p className="mt-5 max-w-md text-sm leading-relaxed text-gray-400">
                {PROFILE.shortIntro}
              </p>
            </div>

            {/* Quick Navigation */}
            <div className="lg:col-span-3">
              <p className="font-mono text-xs font-semibold tracking-wider text-yellow-400 uppercase">
                Navigation
              </p>
              <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
                {QUICK_LINKS.map((link) => (
                  <li key={link.id}>
                    <a
                      href={`#${link.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToSection(link.id);
                      }}
                      className="text-gray-400 transition-colors hover:text-white"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Direct Contact & Verified Profiles */}
            <div className="lg:col-span-4">
              <p className="font-mono text-xs font-semibold tracking-wider text-yellow-400 uppercase">
                Direct Contact &amp; Profiles
              </p>
              <div className="mt-4 flex flex-col gap-3 text-sm">
                <a
                  href={`mailto:${PROFILE.social.email}`}
                  className="inline-flex items-center gap-2 text-gray-300 transition-colors hover:text-yellow-400"
                >
                  <Mail className="h-4 w-4 shrink-0 text-yellow-400" />
                  <span className="truncate">{PROFILE.social.email}</span>
                </a>
                <a
                  href={`tel:${PROFILE.social.phone}`}
                  className="inline-flex items-center gap-2 text-gray-300 transition-colors hover:text-yellow-400"
                >
                  <Phone className="h-4 w-4 shrink-0 text-yellow-400" />
                  <span>{PROFILE.social.phone}</span>
                </a>
                <a
                  href={PROFILE.social.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-gray-300 transition-colors hover:text-yellow-400"
                >
                  <MessageCircle className="h-4 w-4 shrink-0 text-yellow-400" />
                  <span>WhatsApp ({PROFILE.social.whatsapp})</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
                <div className="flex flex-wrap gap-4 pt-1">
                  <a
                    href={PROFILE.social.credly}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-gray-300 transition-colors hover:text-yellow-400"
                  >
                    <Award className="h-4 w-4 text-yellow-400" />
                    <span>Credly (34)</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <a
                    href={PROFILE.social.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-gray-300 transition-colors hover:text-yellow-400"
                  >
                    <span>LinkedIn</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="relative mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/[0.08] pt-7 text-xs text-gray-400 sm:flex-row">
            <p>
              © {new Date().getFullYear()} {PROFILE.fullName}. All rights reserved.
            </p>

            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-[#121318] px-4 py-2 font-semibold text-gray-200 transition-colors hover:border-yellow-400/60 hover:text-white"
            >
              <span>Back to Top</span>
              <ArrowUp className="h-3.5 w-3.5 text-yellow-400" />
            </button>
          </div>

          {/* Architectural Low-Contrast Footer Signature (decorative SVG preserves 100/100 text contrast compliance) */}
          <div
            aria-hidden="true"
            className="pointer-events-none mt-8 overflow-hidden border-t border-white/[0.04] pt-6 select-none"
          >
            <svg
              viewBox="0 0 1160 88"
              className="mx-auto h-auto w-full max-w-[960px]"
              role="presentation"
              focusable="false"
            >
              <text
                x="50%"
                y="68"
                textAnchor="middle"
                fill="rgba(255, 255, 255, 0.055)"
                fontFamily="'Plus Jakarta Sans', 'Inter', system-ui, sans-serif"
                fontWeight="900"
                fontSize="74"
                letterSpacing="4"
              >
                {PROFILE.fullName.toUpperCase()}
                <tspan fill="rgba(250, 204, 21, 0.35)">.</tspan>
              </text>
            </svg>
          </div>
        </div>
      </div>
    </footer>
  );
}

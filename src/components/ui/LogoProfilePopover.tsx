import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { PROFILE } from '@/data/profile';
import { scrollToSection } from '@/hooks/useLenisScroll';

interface LogoProfilePopoverProps {
  /** 'bottom' opens below the header navbar logo; 'top' opens above the footer logo */
  placement?: 'bottom' | 'top';
  /** Compact sizes match the existing header logo; footer variant matches the 44px footer logo */
  variant?: 'header' | 'footer';
}

export function LogoProfilePopover({
  placement = 'bottom',
  variant = 'header',
}: LogoProfilePopoverProps) {
  const [open, setOpen] = useState(false);
  const [resolvedPlacement, setResolvedPlacement] = useState<'bottom' | 'top'>(placement);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const dialogId = useId();

  const handleToggle = () => {
    setOpen((prev) => {
      const next = !prev;
      if (next && triggerRef.current) {
        const rect = triggerRef.current.getBoundingClientRect();
        const spaceAbove = rect.top;
        const spaceBelow = window.innerHeight - rect.bottom;
        if (placement === 'top' && spaceAbove < 430 && spaceBelow > spaceAbove) {
          setResolvedPlacement('bottom');
        } else if (placement === 'bottom' && spaceBelow < 430 && spaceAbove > spaceBelow) {
          setResolvedPlacement('top');
        } else {
          setResolvedPlacement(placement);
        }
      }
      return next;
    });
  };

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (rootRef.current && target && !rootRef.current.contains(target)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown, { passive: true });
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const handleConnectClick = () => {
    setOpen(false);
    scrollToSection('contact');
  };

  const isHeader = variant === 'header';

  return (
    <div ref={rootRef} className="relative min-w-0">
      {/* Existing Logo Lockup Trigger (face photograph inside existing rounded-xl container, NO green permanent online dot) */}
      <button
        ref={triggerRef}
        type="button"
        onClick={handleToggle}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls={open ? dialogId : undefined}
        className="group flex min-w-0 items-center gap-2.5 text-left focus-visible:rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400/70 sm:gap-3"
      >
        {/* Existing Logo Lockup Trigger (formal dark-studio avatar inside rounded-xl container) */}
        <div
          aria-hidden="true"
          className={`relative shrink-0 rounded-xl border border-white/14 bg-[#0a0a0d] shadow-soft transition-transform duration-300 group-hover:scale-105 group-hover:border-yellow-400/55 ${
            isHeader ? 'h-9 w-9 sm:h-10 sm:w-10' : 'h-11 w-11'
          }`}
        >
          <img
            src={PROFILE.avatarUrl}
            alt=""
            width={44}
            height={44}
            className="h-full w-full rounded-[11px] object-cover object-top"
          />
          <span
            className={`absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-yellow-400 ${
              isHeader ? 'ring-2 ring-[#050507]' : ''
            }`}
          />
        </div>

        <div className="min-w-0">
          {isHeader ? (
            <>
              <span className="block truncate font-display text-[13px] font-bold leading-tight text-white transition-colors group-hover:text-yellow-100 sm:text-sm">
                {PROFILE.fullName}
              </span>
              <span
                aria-hidden="true"
                className="hidden font-mono text-[11px] text-gray-400 sm:block"
              >
                @{PROFILE.handle}
              </span>
            </>
          ) : (
            <>
              <p className="font-display text-base font-bold text-white transition-colors group-hover:text-yellow-100">
                {PROFILE.fullName}
              </p>
              <p aria-hidden="true" className="font-mono text-xs text-gray-400">
                {PROFILE.roleTitle} · @{PROFILE.handle}
              </p>
            </>
          )}
        </div>
        <span className="sr-only">profile preview</span>
      </button>

      {/* Interactive Compact Personal Profile Popover */}
      <AnimatePresence>
        {open && (
          <motion.div
            id={dialogId}
            role="dialog"
            aria-label={`${PROFILE.fullName} personal profile card`}
            initial={{
              opacity: 0,
              scale: 0.96,
              y: resolvedPlacement === 'bottom' ? -8 : 8,
            }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{
              opacity: 0,
              scale: 0.96,
              y: resolvedPlacement === 'bottom' ? -6 : 6,
            }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className={`absolute left-0 z-[70] w-[min(392px,calc(100vw-2rem))] rounded-2xl border border-white/[0.14] border-t-white/[0.24] bg-[#060609]/[0.985] p-5 text-white shadow-[0_32px_78px_-12px_rgba(0,0,0,0.99)] backdrop-blur-xl ${
              resolvedPlacement === 'bottom' ? 'top-full mt-3' : 'bottom-full mb-3'
            }`}
          >
            {/* Top Status Label */}
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-semibold tracking-[0.16em] text-gray-400 uppercase">
                Personal Profile Preview
              </span>
              <span className="inline-flex items-center rounded-full border border-emerald-500/35 bg-emerald-500/12 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-400">
                Available
              </span>
            </div>

            {/* Identity Row with Circular Photograph + Animated Green Online Dot ONLY Inside Popup */}
            <div className="mt-4 flex items-center gap-3.5">
              <div className="relative h-14 w-14 shrink-0">
                <div className="h-full w-full overflow-hidden rounded-full border border-white/15 bg-[#12141a] shadow-soft">
                  <img
                    src={PROFILE.avatarUrl}
                    alt={`${PROFILE.fullName} portrait`}
                    width={56}
                    height={56}
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                {/* Animated green online dot visible strictly inside the opened popup */}
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 right-0 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#090a0f]"
                >
                  <span className="absolute inline-flex h-2.5 w-2.5 animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
                </span>
              </div>

              <div className="min-w-0">
                <p className="truncate font-display text-base font-bold text-white">
                  {PROFILE.fullName}
                </p>
                <p className="mt-0.5 text-xs font-medium text-gray-300">
                  Co-Founder, Nexvora (2027) · CEO, Nextcollab
                </p>
                <p className="mt-1 inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <span>Online · Open for Collaborations</span>
                </p>
              </div>
            </div>

            <div className="my-4 h-px bg-white/[0.08]" />

            <p className="text-[13px] leading-relaxed text-gray-300">
              Leading Nexvora Solutions &amp; Nextcollab across custom software,
              full-stack web &amp; mobile engineering, AI automation, and B2B
              growth—taking ambitious ideas from planning to launch day.
            </p>

            {/* Skill Highlights */}
            <div className="mt-3.5 flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-[11px] font-semibold text-gray-200">
                Web &amp; Mobile
              </span>
              <span className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-[11px] font-semibold text-gray-200">
                AI &amp; B2B Growth
              </span>
              <a
                href={PROFILE.social.nexvora}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center rounded-full border border-yellow-400/30 bg-[#0d0d12] px-2.5 py-1 transition-colors hover:border-yellow-400"
                aria-label="Visit Nexvora Solutions (opens in a new tab)"
              >
                <img
                  src={PROFILE.nexvoraLogoUrl}
                  alt=""
                  aria-hidden="true"
                  width={65}
                  height={12}
                  className="h-3 w-auto object-contain"
                />
              </a>
            </div>

            {/* Action CTA */}
            <button
              type="button"
              onClick={handleConnectClick}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-bold text-gray-950 shadow-soft transition-all hover:bg-yellow-400"
            >
              <span>Let&apos;s Connect</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>

            <p className="mt-2.5 text-center text-[10.5px] text-gray-400">
              Available for professional opportunities and collaborations
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

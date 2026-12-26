import { useEffect, useState } from 'react';
import { PROFILE } from '@/data/profile';

interface PreloaderProps {
  onComplete?: () => void;
}

/**
 * Lightweight CSS-only non-occluding reveal pill:
 * preserves the branded MK entrance animation without delaying Hero FCP/LCP.
 */
export function Preloader({ onComplete }: PreloaderProps) {
  const [rendered, setRendered] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (!rendered) {
      onComplete?.();
      return;
    }

    const exitTimer = window.setTimeout(() => {
      setExiting(true);
    }, 440);

    const unmountTimer = window.setTimeout(() => {
      setRendered(false);
      onComplete?.();
    }, 740);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(unmountTimer);
    };
  }, [rendered, onComplete]);

  if (!rendered) return null;

  return (
    <div
      className={`pointer-events-none fixed left-1/2 top-20 z-[95] -translate-x-1/2 select-none transition-all duration-300 ease-out ${
        exiting ? '-translate-y-3 opacity-0' : 'translate-y-0 opacity-100'
      }`}
      aria-hidden="true"
    >
      <div className="flex items-center gap-3 rounded-full border border-white/14 bg-[#07070a]/98 px-4 py-2 text-white shadow-elevated">
        <div className="relative flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-[#121318]">
          <span className="font-display text-xs font-extrabold text-white">
            {PROFILE.initials}
          </span>
          <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-yellow-400" />
        </div>
        <div className="pr-1">
          <p className="font-display text-xs font-bold tracking-wide text-white">
            {PROFILE.fullName}
          </p>
          <div className="mt-1 h-0.5 w-28 overflow-hidden rounded-full bg-gray-800">
            <div className="animate-preloader-sweep h-full w-full bg-yellow-400" />
          </div>
        </div>
      </div>
    </div>
  );
}

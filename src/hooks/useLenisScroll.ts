import { useEffect } from 'react';
import type Lenis from 'lenis';

export function useLenisScroll() {
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) {
      return;
    }

    let cancelled = false;
    let lenisInstance: Lenis | null = null;

    const timer = window.setTimeout(async () => {
      if (cancelled) return;
      const { default: LenisCtor } = await import('lenis');
      if (cancelled) return;

      const lenis = new LenisCtor({
        duration: 0.85,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 1.0,
        touchMultiplier: 1.4,
        autoRaf: true,
      });

      lenisInstance = lenis;
      (window as Window & { __lenis?: Lenis }).__lenis = lenis;
    }, 280);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      lenisInstance?.destroy();
      delete (window as Window & { __lenis?: Lenis }).__lenis;
    };
  }, []);
}

export function scrollToSection(id: string) {
  const scrollTarget = () => {
    const target = document.getElementById(id);
    if (!target) return false;

    window.dispatchEvent(new CustomEvent('portfolio:anchor-navigate', { detail: id }));

    const lenis = (window as Window & { __lenis?: Lenis }).__lenis;
    const performJump = (dur: number) => {
      const current = document.getElementById(id);
      if (!current) return;
      if (lenis) {
        lenis.scrollTo(current, {
          offset: -84,
          duration: dur,
          onComplete: () => {
            window.dispatchEvent(new CustomEvent('portfolio:anchor-navigate', { detail: id }));
          },
        });
      } else {
        const top = current.getBoundingClientRect().top + window.scrollY - 84;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    };

    performJump(0.75);

    // Keep tracking target position cleanly while lazy below-the-fold sections mount on cold load
    let userInterrupted = false;
    const cancelTrack = () => {
      userInterrupted = true;
    };
    window.addEventListener('wheel', cancelTrack, { once: true, passive: true });
    window.addEventListener('touchstart', cancelTrack, { once: true, passive: true });

    let settleTimer = 0;
    const mainEl = document.querySelector('main');
    const resizeObserver =
      mainEl && typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            if (userInterrupted) return;
            window.clearTimeout(settleTimer);
            settleTimer = window.setTimeout(() => {
              const current = document.getElementById(id);
              if (!userInterrupted && current && Math.abs(current.getBoundingClientRect().top - 84) > 32) {
                performJump(0.42);
              }
            }, 90);
          })
        : null;

    if (resizeObserver && mainEl) {
      resizeObserver.observe(mainEl);
    }

    window.setTimeout(() => {
      resizeObserver?.disconnect();
      window.clearTimeout(settleTimer);
      window.removeEventListener('wheel', cancelTrack);
      window.removeEventListener('touchstart', cancelTrack);
    }, 1500);

    return true;
  };

  if (!scrollTarget()) {
    window.setTimeout(() => {
      scrollTarget();
    }, 220);
  }
}

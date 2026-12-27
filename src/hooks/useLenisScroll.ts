import { useEffect } from 'react';
import type Lenis from 'lenis';

type ScrollSyncCallback = () => void;

const scrollSyncListeners = new Set<ScrollSyncCallback>();

/**
 * Allows ScrollTrigger or other scroll-linked visual modules to stay
 * phase-locked to Lenis without importing heavy libraries into the main chunk.
 */
export function subscribeLenisScroll(cb: ScrollSyncCallback): () => void {
  scrollSyncListeners.add(cb);
  return () => {
    scrollSyncListeners.delete(cb);
  };
}

function getHeaderOffset(): number {
  return window.innerWidth >= 1024 ? -96 : -80;
}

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
        lerp: 0.088,
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        syncTouch: false,
        wheelMultiplier: 0.94,
        touchMultiplier: 1.2,
        autoRaf: true,
      });

      lenis.on('scroll', () => {
        scrollSyncListeners.forEach((cb) => cb());
      });

      lenisInstance = lenis;
      (window as Window & { __lenis?: Lenis }).__lenis = lenis;
    }, 180);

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

    const offset = getHeaderOffset();
    const lenis = (window as Window & { __lenis?: Lenis }).__lenis;
    const performJump = (dur: number) => {
      const current = document.getElementById(id);
      if (!current) return;
      if (lenis) {
        lenis.scrollTo(current, {
          offset,
          duration: dur,
          easing: (t) => 1 - Math.pow(1 - t, 3.2),
          onComplete: () => {
            window.dispatchEvent(new CustomEvent('portfolio:anchor-navigate', { detail: id }));
          },
        });
      } else {
        const top = current.getBoundingClientRect().top + window.scrollY + offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    };

    performJump(0.95);

    // Track target gently while lazy below-the-fold sections finish mounting on cold jump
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
              const desired = -offset;
              if (!userInterrupted && current && Math.abs(current.getBoundingClientRect().top - desired) > 36) {
                performJump(0.45);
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
    }, 1600);

    return true;
  };

  if (!scrollTarget()) {
    window.setTimeout(() => {
      scrollTarget();
    }, 200);
  }
}

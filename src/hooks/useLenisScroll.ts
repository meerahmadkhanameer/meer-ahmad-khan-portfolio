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
    if (lenis) {
      lenis.scrollTo(target, {
        offset: -84,
        duration: 0.78,
        onComplete: () => {
          window.dispatchEvent(new CustomEvent('portfolio:anchor-navigate', { detail: id }));
        },
      });
      // Adjust target once deferred sections finish expanding into full height
      window.setTimeout(() => {
        const current = document.getElementById(id);
        if (current && Math.abs(current.getBoundingClientRect().top - 84) > 36) {
          lenis.scrollTo(current, { offset: -84, duration: 0.45 });
        }
      }, 240);
    } else {
      const top = target.getBoundingClientRect().top + window.scrollY - 84;
      window.scrollTo({ top, behavior: 'smooth' });
      window.setTimeout(() => {
        const current = document.getElementById(id);
        if (current && Math.abs(current.getBoundingClientRect().top - 84) > 36) {
          const settledTop = current.getBoundingClientRect().top + window.scrollY - 84;
          window.scrollTo({ top: settledTop, behavior: 'smooth' });
        }
      }, 240);
    }
    return true;
  };

  if (!scrollTarget()) {
    window.setTimeout(() => {
      scrollTarget();
    }, 220);
  }
}

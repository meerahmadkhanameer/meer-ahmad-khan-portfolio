import { useEffect, useRef } from 'react';

/**
 * Lightweight GPU-composited Custom Cursor:
 * Uses direct transform3d interpolation with a sleeping rAF loop so zero CPU
 * cycles are consumed when the mouse is idle (replacing Framer Motion springs).
 */
export function CustomCursor() {
  const ringRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;

    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!ring || !dot) return;

    let tx = -100;
    let ty = -100;
    let rx = -100;
    let ry = -100;
    let scale = 1;
    let targetScale = 1;
    let dotScale = 1;
    let rafId = 0;
    let lastTarget: EventTarget | null = null;
    let isHover = false;

    const tick = () => {
      rafId = 0;
      rx += (tx - rx) * 0.22;
      ry += (ty - ry) * 0.22;
      scale += (targetScale - scale) * 0.2;
      const dScale = isHover ? 0.65 : 1;
      dotScale += (dScale - dotScale) * 0.25;

      dot.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${dotScale.toFixed(3)})`;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) scale(${scale.toFixed(3)})`;

      if (
        Math.abs(tx - rx) > 0.15 ||
        Math.abs(ty - ry) > 0.15 ||
        Math.abs(targetScale - scale) > 0.005
      ) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const onMove = (e: MouseEvent) => {
      tx = e.clientX;
      ty = e.clientY;

      if (e.target !== lastTarget) {
        lastTarget = e.target;
        const el = e.target as HTMLElement | null;
        const interactive = Boolean(
          el?.closest('a, button, input, textarea, select, [role="button"]')
        );
        if (interactive !== isHover) {
          isHover = interactive;
          targetScale = interactive ? 1.52 : 1;
          ring.style.borderColor = interactive
            ? 'rgba(245, 237, 0, 0.78)'
            : 'rgba(255, 255, 255, 0.24)';
        }
      }
      wake();
    };

    const onLeave = () => {
      tx = -100;
      ty = -100;
      wake();
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-[90] hidden lg:block" aria-hidden="true">
      <div
        ref={ringRef}
        style={{
          transform: 'translate3d(-100px, -100px, 0)',
          borderColor: 'rgba(255, 255, 255, 0.24)',
        }}
        className="absolute -ml-4 -mt-4 h-8 w-8 rounded-full border transition-colors duration-150 will-change-transform"
      />
      <div
        ref={dotRef}
        style={{ transform: 'translate3d(-100px, -100px, 0)' }}
        className="absolute -ml-1 -mt-1 h-2 w-2 rounded-full bg-yellow-400 will-change-transform"
      />
    </div>
  );
}

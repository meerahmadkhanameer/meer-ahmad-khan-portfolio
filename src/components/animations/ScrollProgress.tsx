import { useEffect, useRef } from 'react';

export function ScrollProgress() {
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    let maxScroll = Math.max(
      document.documentElement.scrollHeight - window.innerHeight,
      1
    );
    let rafId = 0;
    let resizeRaf = 0;

    const updateMax = () => {
      maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
    };

    const syncBar = () => {
      rafId = 0;
      const ratio = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(syncBar);
    };

    const onResizeMeasure = () => {
      if (resizeRaf) return;
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0;
        updateMax();
        onScroll();
      });
    };

    const ro = new ResizeObserver(onResizeMeasure);
    ro.observe(document.documentElement);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResizeMeasure, { passive: true });
    syncBar();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResizeMeasure);
    };
  }, []);

  return (
    <div
      ref={barRef}
      style={{ transform: 'scaleX(0)' }}
      className="fixed left-0 right-0 top-0 z-[70] h-[3px] origin-left bg-gradient-brand will-change-transform"
      aria-hidden="true"
    />
  );
}

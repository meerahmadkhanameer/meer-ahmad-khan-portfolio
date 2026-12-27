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

    const ro = new ResizeObserver(() => {
      updateMax();
      onScroll();
    });
    ro.observe(document.documentElement);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', updateMax, { passive: true });
    syncBar();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', updateMax);
    };
  }, []);

  return (
    <div
      ref={barRef}
      style={{ transform: 'scaleX(0)' }}
      className="fixed left-0 right-0 top-0 z-[70] h-[2.5px] origin-left bg-gradient-brand shadow-[0_0_12px_rgba(245,237,0,0.55)] will-change-transform"
      aria-hidden="true"
    />
  );
}

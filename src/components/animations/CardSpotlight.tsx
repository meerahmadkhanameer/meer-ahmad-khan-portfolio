import { useEffect } from 'react';

/**
 * Single delegated pointer-spotlight controller for `.card-premium` surfaces.
 * Updates `--mx` and `--my` CSS variables only on the actively hovered card
 * (rAF-throttled, desktop fine-pointer only, zero idle CPU usage).
 */
export function CardSpotlight() {
  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;

    let rafId = 0;
    let pendingEvent: PointerEvent | null = null;
    let lastCard: HTMLElement | null = null;

    const flush = () => {
      rafId = 0;
      const e = pendingEvent;
      pendingEvent = null;
      if (!e) return;

      const target = e.target as HTMLElement | null;
      const card = target?.closest('.card-premium') as HTMLElement | null;

      if (lastCard && lastCard !== card) {
        lastCard.removeAttribute('data-spotlight');
      }

      if (card) {
        const rect = card.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const x = ((e.clientX - rect.left) / rect.width) * 100;
          const y = ((e.clientY - rect.top) / rect.height) * 100;
          card.style.setProperty('--mx', `${x.toFixed(1)}%`);
          card.style.setProperty('--my', `${y.toFixed(1)}%`);
          card.setAttribute('data-spotlight', 'true');
        }
      }

      lastCard = card;
    };

    const onPointerMove = (e: PointerEvent) => {
      pendingEvent = e;
      if (!rafId) {
        rafId = requestAnimationFrame(flush);
      }
    };

    const onPointerLeave = () => {
      if (lastCard) {
        lastCard.removeAttribute('data-spotlight');
        lastCard = null;
      }
    };

    document.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
      if (lastCard) lastCard.removeAttribute('data-spotlight');
    };
  }, []);

  return null;
}

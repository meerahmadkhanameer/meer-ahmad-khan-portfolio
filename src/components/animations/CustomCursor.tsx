import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const lastTargetRef = useRef<EventTarget | null>(null);
  const isHoverRef = useRef(false);

  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);
  const ringScale = useSpring(1, { stiffness: 300, damping: 24 });
  const dotScale = useSpring(1, { stiffness: 300, damping: 24 });
  const ringRef = useRef<HTMLDivElement | null>(null);

  const ringX = useSpring(cursorX, { stiffness: 320, damping: 28, mass: 0.5 });
  const ringY = useSpring(cursorY, { stiffness: 320, damping: 28, mass: 0.5 });

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;

    setEnabled(true);

    const onMove = (e: MouseEvent) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);

      if (e.target !== lastTargetRef.current) {
        lastTargetRef.current = e.target;
        const target = e.target as HTMLElement | null;
        const interactive = Boolean(
          target?.closest('a, button, input, textarea, select, [role="button"]')
        );
        if (interactive !== isHoverRef.current) {
          isHoverRef.current = interactive;
          ringScale.set(interactive ? 1.55 : 1);
          dotScale.set(interactive ? 0.65 : 1);
          if (ringRef.current) {
            ringRef.current.style.borderColor = interactive
              ? 'hsla(48, 96%, 53%, 0.72)'
              : 'hsla(0, 0%, 100%, 0.24)';
          }
        }
      }
    };

    const onLeave = () => {
      cursorX.set(-100);
      cursorY.set(-100);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [cursorX, cursorY, ringScale, dotScale]);

  if (!enabled) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[90] hidden lg:block" aria-hidden="true">
      <motion.div
        ref={ringRef}
        style={{
          x: ringX,
          y: ringY,
          scale: ringScale,
          borderColor: 'hsla(0, 0%, 100%, 0.24)',
        }}
        className="-ml-4 -mt-4 h-8 w-8 rounded-full border transition-colors duration-150"
      />
      <motion.div
        style={{ x: cursorX, y: cursorY, scale: dotScale }}
        className="-ml-1 -mt-1 h-2 w-2 rounded-full bg-yellow-400"
      />
    </div>
  );
}

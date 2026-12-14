import { ReactNode, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  y?: number;
}

export function Reveal({ children, delay = 0, className = '', y = 14 }: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [revealed, setRevealed] = useState(() => {
    if (typeof window === 'undefined') return true;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (revealed) return;
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      {
        rootMargin: '160px 0px 160px 0px',
        threshold: 0,
      }
    );

    observer.observe(el);

    const onAnchorNavigate = () => {
      // Rely cleanly on async IntersectionObserver re-evaluation without forced mount reflows
      observer.disconnect();
      observer.observe(el);
    };

    window.addEventListener('portfolio:anchor-navigate', onAnchorNavigate);

    return () => {
      observer.disconnect();
      window.removeEventListener('portfolio:anchor-navigate', onAnchorNavigate);
    };
  }, [revealed]);

  return (
    <motion.div
      ref={ref}
      initial={false}
      animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      transition={{
        duration: 0.42,
        delay: revealed ? delay : 0,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

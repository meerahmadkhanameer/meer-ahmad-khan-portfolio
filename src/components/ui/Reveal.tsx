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

    const isNearViewport = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      return rect.top < vh * 1.15 && rect.bottom > -120;
    };

    if (isNearViewport()) {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting) || isNearViewport()) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      {
        rootMargin: '220px 0px 220px 0px',
        threshold: 0,
      }
    );

    observer.observe(el);

    const onScrollOrNav = () => {
      if (isNearViewport()) {
        setRevealed(true);
        observer.disconnect();
      } else {
        observer.disconnect();
        observer.observe(el);
      }
    };

    window.addEventListener('portfolio:anchor-navigate', onScrollOrNav);
    window.addEventListener('scroll', onScrollOrNav, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('portfolio:anchor-navigate', onScrollOrNav);
      window.removeEventListener('scroll', onScrollOrNav);
    };
  }, [revealed]);

  return (
    <motion.div
      ref={ref}
      initial={false}
      animate={revealed ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: Math.max(y, 16), scale: 0.986 }}
      transition={{
        duration: 0.58,
        delay: revealed ? delay : 0,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

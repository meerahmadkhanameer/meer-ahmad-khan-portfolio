import { ReactNode, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  y?: number;
}

type RevealCallback = () => void;

// Shared singleton IntersectionObserver across all Reveal instances:
// eliminates 40-60+ per-card scroll listeners and repeated getBoundingClientRect() thrashing.
let sharedObserver: IntersectionObserver | null = null;
const revealCallbacks = new WeakMap<Element, RevealCallback>();
const anchorWakeCallbacks = new Set<RevealCallback>();
let anchorListenerBound = false;

function getSharedObserver(): IntersectionObserver | null {
  if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
    return null;
  }
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (let i = 0; i < entries.length; i++) {
          const entry = entries[i];
          if (entry.isIntersecting) {
            const cb = revealCallbacks.get(entry.target);
            if (cb) {
              revealCallbacks.delete(entry.target);
              sharedObserver?.unobserve(entry.target);
              cb();
            }
          }
        }
      },
      {
        rootMargin: '240px 0px 240px 0px',
        threshold: 0,
      }
    );
  }
  return sharedObserver;
}

function subscribeAnchorWake(cb: RevealCallback): () => void {
  anchorWakeCallbacks.add(cb);
  if (!anchorListenerBound && typeof window !== 'undefined') {
    anchorListenerBound = true;
    window.addEventListener('portfolio:anchor-navigate', () => {
      window.requestAnimationFrame(() => {
        anchorWakeCallbacks.forEach((fn) => fn());
      });
    });
  }
  return () => {
    anchorWakeCallbacks.delete(cb);
  };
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

    const triggerReveal = () => {
      setRevealed(true);
    };

    const rect = el.getBoundingClientRect();
    const vh = window.innerHeight || 900;
    if (rect.top < vh * 1.18 && rect.bottom > -120) {
      triggerReveal();
      return;
    }

    const observer = getSharedObserver();
    if (!observer) {
      triggerReveal();
      return;
    }

    revealCallbacks.set(el, triggerReveal);
    observer.observe(el);

    const unsubscribeAnchor = subscribeAnchorWake(() => {
      const nextRect = el.getBoundingClientRect();
      const nextVh = window.innerHeight || 900;
      if (nextRect.top < nextVh * 1.25 && nextRect.bottom > -160) {
        revealCallbacks.delete(el);
        observer.unobserve(el);
        triggerReveal();
      }
    });

    return () => {
      revealCallbacks.delete(el);
      observer.unobserve(el);
      unsubscribeAnchor();
    };
  }, [revealed]);

  return (
    <motion.div
      ref={ref}
      initial={false}
      animate={
        revealed
          ? { opacity: 1, y: 0, scale: 1 }
          : { opacity: 0, y: Math.max(y, 12), scale: 0.992 }
      }
      transition={{
        duration: 0.48,
        delay: revealed ? Math.min(delay, 0.14) : 0,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from '../../design-system/hooks/useReducedMotion';

interface ScrollProgressProps {
  enabled?: boolean;
}

/**
 * Architectural hairline scroll progress indicator.
 * Caches document height on resize to avoid layout thrashing during scroll.
 */
export const ScrollProgress: React.FC<ScrollProgressProps> = ({ enabled = true }) => {
  const barRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const bar = barRef.current;
    if (!bar || !enabled) return;

    let maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    let rafId = 0;

    const recalcBounds = () => {
      maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    };

    const updateProgress = () => {
      rafId = 0;
      const progress = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
      bar.style.transform = `scaleX(${progress})`;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateProgress);
      }
    };

    const resizeObserver = new ResizeObserver(recalcBounds);
    resizeObserver.observe(document.body);

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', recalcBounds, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', recalcBounds);
    };
  }, [enabled, prefersReducedMotion]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 right-0 z-[60] h-0.5 bg-transparent"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left bg-foreground/80 will-change-transform"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  );
};

export default ScrollProgress;

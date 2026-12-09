import React, { useEffect, useRef } from 'react';
import { animate } from 'animejs';
import { useReducedMotion } from '../../design-system/hooks/useReducedMotion';

interface ScrollProgressProps {
  enabled?: boolean;
}

/**
 * Architectural hairline scroll progress indicator powered by Anime.js.
 * Renders a GPU-composited scaleX bar pinned to the top of the viewport.
 */
export const ScrollProgress: React.FC<ScrollProgressProps> = ({ enabled = true }) => {
  const barRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const bar = barRef.current;
    if (!bar || !enabled) return;

    let rafPending = false;

    const updateProgress = () => {
      rafPending = false;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(Math.max(window.scrollY / docHeight, 0), 1) : 0;

      if (prefersReducedMotion) {
        bar.style.transform = `scaleX(${progress})`;
        return;
      }

      animate(bar, {
        scaleX: progress,
        duration: 220,
        ease: 'outQuad',
      });
    };

    const onScroll = () => {
      if (!rafPending) {
        rafPending = true;
        requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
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

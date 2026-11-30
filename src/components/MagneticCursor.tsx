import React, { useEffect, useRef } from 'react';

export const MagneticCursor: React.FC = () => {
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;

    const ring = ringRef.current;
    if (!ring) return;

    let mouseX = -100;
    let mouseY = -100;
    let curX = -100;
    let curY = -100;
    let isInteractive = false;
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      const target = e.target as HTMLElement | null;
      isInteractive = Boolean(target?.closest('a, button, [role="button"], input, select, textarea'));
    };

    const tick = () => {
      curX += (mouseX - curX) * 0.22;
      curY += (mouseY - curY) * 0.22;
      const scale = isInteractive ? 1.55 : 1;
      ring.style.transform = `translate3d(${curX - 14}px, ${curY - 14}px, 0) scale(${scale})`;
      ring.style.borderColor = isInteractive ? '#FF3038' : 'rgba(197, 197, 197, 0.45)';
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      className="hidden lg:block fixed top-0 left-0 w-7 h-7 rounded-full border pointer-events-none z-50 transition-[border-color] duration-150 will-change-transform"
      style={{ transform: 'translate3d(-100px, -100px, 0)' }}
    />
  );
};

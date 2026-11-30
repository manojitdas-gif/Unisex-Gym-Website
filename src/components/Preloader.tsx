import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BottleRevealScene } from './three/BottleRevealScene';

interface PreloaderProps {
  onRevealHero: () => void;
  onComplete: () => void;
}

export const Preloader: React.FC<PreloaderProps> = ({ onRevealHero, onComplete }) => {
  const [phase, setPhase] = useState<'reveal' | 'opening' | 'done'>('reveal');
  const [stageLabel, setStageLabel] = useState('WELCOME TO MAXX FITNESS');
  const [progress, setProgress] = useState(0);
  const bottleProgressRef = useRef(0);
  const onRevealHeroRef = useRef(onRevealHero);
  const onCompleteRef = useRef(onComplete);
  onRevealHeroRef.current = onRevealHero;
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      bottleProgressRef.current = 1;
      setProgress(100);
      setPhase('done');
      onRevealHeroRef.current();
      onCompleteRef.current();
      return;
    }

    const start = performance.now();
    // Genuine ~3.6s mechanical reveal + 0.85s split shutter transition so customers feel every beat clearly
    const bottleDuration = 3600;
    let raf = 0;
    let lastPct = -1;
    let lastLabel = '';

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / bottleDuration);
      // Smooth sine ease-in-out so nothing rushes through the beginning
      const smooth = -(Math.cos(Math.PI * p) - 1) / 2;
      bottleProgressRef.current = smooth;
      const pct = Math.round(smooth * 100);
      if (pct !== lastPct) {
        lastPct = pct;
        setProgress(pct);
      }

      const nextLabel =
        p < 0.3
          ? 'WELCOME TO MAXX FITNESS'
          : p < 0.6
            ? 'UNLOCKING YOUR STRENGTH'
            : p < 0.88
              ? 'UNLEASHING THE ENERGY'
              : 'STEP ONTO THE FLOOR';

      if (nextLabel !== lastLabel) {
        lastLabel = nextLabel;
        setStageLabel(nextLabel);
      }

      if (p < 1) {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);

    const openTimer = window.setTimeout(() => {
      setPhase('opening');
      onRevealHeroRef.current();
    }, 3650);

    const doneTimer = window.setTimeout(() => {
      setPhase('done');
      onCompleteRef.current();
    }, 4520);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(openTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  const handleSkip = () => {
    bottleProgressRef.current = 1;
    setPhase('done');
    onRevealHeroRef.current();
    onCompleteRef.current();
  };

  return (
    <AnimatePresence>
      {phase !== 'done' && (
        <div
          aria-live="polite"
          className="fixed inset-0 z-50 pointer-events-auto overflow-hidden"
        >
          {/* Top & Bottom Split Curtain Shutters */}
          <motion.div
            initial={{ y: '0%' }}
            animate={{ y: phase === 'opening' ? '-100%' : '0%' }}
            transition={{ duration: 0.85, ease: [0.77, 0, 0.175, 1] }}
            className="absolute top-0 left-0 right-0 h-1/2 bg-[#070708] border-b border-white/10 will-change-transform"
          />
          <motion.div
            initial={{ y: '0%' }}
            animate={{ y: phase === 'opening' ? '100%' : '0%' }}
            transition={{ duration: 0.85, ease: [0.77, 0, 0.175, 1] }}
            className="absolute bottom-0 left-0 right-0 h-1/2 bg-[#070708] border-t border-white/10 will-change-transform"
          />

          {/* Center Crimson Seam Flash during Curtain Split */}
          <motion.div
            initial={{ scaleX: 0, opacity: 0.9 }}
            animate={
              phase === 'opening'
                ? { scaleX: 1, opacity: 0 }
                : { scaleX: 1, opacity: 0.85 }
            }
            transition={{ duration: phase === 'opening' ? 0.65 : 1.4, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: 'center' }}
            className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[2px] bg-[#FF3038] shadow-[0_0_24px_rgba(255,48,56,0.9)] will-change-transform z-[5]"
          />

          {/* Real-time 3D Gym Shaker Bottle Opening Sequence */}
          <motion.div
            animate={
              phase === 'opening'
                ? { opacity: 0, scale: 1.2 }
                : { opacity: 1, scale: 1 }
            }
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 z-10 pointer-events-none will-change-transform"
          >
            <BottleRevealScene progressRef={bottleProgressRef} />
          </motion.div>

          {/* Bottom HUD Brand Lockup & Bottle Progress */}
          <motion.div
            animate={
              phase === 'opening'
                ? { opacity: 0, y: 20 }
                : { opacity: 1, y: 0 }
            }
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-20 h-full w-full flex flex-col items-center justify-end pb-10 sm:pb-14 px-6 pointer-events-none"
          >
            <div className="overflow-hidden">
              <motion.p
                initial={{ y: '105%' }}
                animate={{ y: '0%' }}
                transition={{ duration: 0.75, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
                className="font-display text-3xl sm:text-5xl font-bold tracking-[0.16em] text-white uppercase text-center"
              >
                MAXX FITNESS
              </motion.p>
            </div>

            <div className="mt-2 flex items-center gap-3 font-mono-tabular text-[11px] sm:text-xs tracking-[0.22em] text-[#C5C5C5] uppercase">
              <span className="text-[#FF3038] transition-all duration-300">{stageLabel}</span>
              <span aria-hidden="true" className="text-white/30">
                ·
              </span>
              <span className="text-white w-9 text-right">
                {String(progress).padStart(2, '0')}%
              </span>
            </div>

            <div className="w-56 sm:w-72 h-[2px] bg-white/10 mt-3 overflow-hidden rounded-full">
              <div
                className="h-full bg-[#FF3038] transition-[width] duration-75 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>

            <button
              type="button"
              onClick={handleSkip}
              className="pointer-events-auto mt-5 text-[11px] font-mono-tabular uppercase tracking-widest text-[#888] hover:text-white transition-colors"
            >
              Skip Intro
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

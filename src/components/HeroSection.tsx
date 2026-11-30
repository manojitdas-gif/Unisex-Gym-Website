import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDown, ArrowUpRight, Sparkles } from 'lucide-react';
import { GYM_IMAGES } from '../data/defaultGymData';
import type { SiteContent } from '../types/gym';
import { KineticMarquee } from './CinematicMotion';

interface HeroSectionProps {
  siteContent: SiteContent;
  introReady: boolean;
  onStartJourney: () => void;
  onExploreGym: () => void;
}

function useAnimatedCounter(
  target: number,
  active: boolean,
  decimals = 0,
  durationMs = 1500
): string {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!active) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setValue(target);
      return;
    }

    let raf = 0;
    const start = performance.now();
    const step = (now: number) => {
      const progress = Math.min((now - start) / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(target * eased);
      if (progress < 1) {
        raf = requestAnimationFrame(step);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, active, durationMs]);

  return decimals > 0 ? value.toFixed(decimals) : Math.round(value).toString();
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  siteContent,
  introReady,
  onStartJourney,
  onExploreGym,
}) => {
  const ratingNumber = parseFloat(siteContent.googleRating) || 5.0;
  const animatedRating = useAnimatedCounter(ratingNumber, introReady, 1, 1450);
  const animatedReviews = useAnimatedCounter(siteContent.googleReviewCount || 472, introReady, 0, 1650);
  const heroBgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      if (!heroBgRef.current) return;
      const y = Math.min(window.scrollY, 900);
      heroBgRef.current.style.transform = `translate3d(0, ${y * 0.16}px, 0) scale(${1.05 + y * 0.0001})`;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const headlineLines = siteContent.heroHeadline.split('.').filter((s) => s.trim().length > 0);

  return (
    <section
      id="hero"
      className="relative min-h-screen flex flex-col justify-between pt-24 overflow-hidden bg-transparent"
    >
      {/* Background High-Contrast Athletic Photography + Parallax */}
      <div
        ref={heroBgRef}
        className="absolute inset-0 will-change-transform"
        style={{ transform: 'translate3d(0, 0, 0) scale(1.05)' }}
      >
        <motion.img
          initial={{ scale: 1.12, opacity: 0.2 }}
          animate={{ scale: 1, opacity: 0.38 }}
          transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
          src={GYM_IMAGES.hero}
          alt="Athlete preparing at the Olympic lifting rack inside MAXX FITNESS UNISEX GYM"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center"
        />
      </div>

      {/* Measured contrast scrim + atmospheric crimson sweeps */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#090909]/88 via-[#090909]/56 to-transparent"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#090909]/80 via-transparent to-[#090909]/50"
      />
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
        className="absolute -left-24 top-1/4 w-[420px] h-[420px] rounded-full bg-[#FF3038]/18 blur-[110px] pointer-events-none"
      />

      {/* Main Hero Copy Content */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-6 lg:px-10 my-auto py-12">
        <div className="max-w-2xl">
          {/* Sweeping crimson accent line */}
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: introReady ? 1 : 0 }}
            transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: 'left' }}
            className="w-20 h-[3px] bg-[#FF3038] mb-5"
          />

          <div className="overflow-hidden mb-4">
            <motion.div
              initial={{ y: '100%', opacity: 0 }}
              animate={introReady ? { y: '0%', opacity: 1 } : { y: '100%', opacity: 0 }}
              transition={{ duration: 0.75, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-wrap items-center gap-3 text-xs font-mono-tabular uppercase tracking-[0.2em] text-[#C5C5C5]"
            >
              <span>Rajendranagar Mandal · Hyderabad</span>
              <span aria-hidden="true" className="text-[#FF3038]">
                ·
              </span>
              <span>Women-Owned · LGBTQ+ Friendly</span>
            </motion.div>
          </div>

          <h1
            className="font-display font-bold uppercase tracking-tight text-white leading-[0.95] text-balance-head"
            style={{ fontSize: 'clamp(3rem, 6.2vw, 5.4rem)' }}
          >
            {headlineLines.length >= 2 ? (
              <>
                <span className="block overflow-hidden">
                  <motion.span
                    initial={{ y: '105%' }}
                    animate={{ y: introReady ? '0%' : '105%' }}
                    transition={{ duration: 0.9, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="block will-change-transform"
                  >
                    {headlineLines[0].trim()}.
                  </motion.span>
                </span>
                <span className="block overflow-hidden mt-1">
                  <motion.span
                    initial={{ y: '105%' }}
                    animate={{ y: introReady ? '0%' : '105%' }}
                    transition={{ duration: 0.9, delay: 0.48, ease: [0.16, 1, 0.3, 1] }}
                    className="block text-[#FF3038] will-change-transform"
                  >
                    {headlineLines[1].trim()}.
                  </motion.span>
                </span>
              </>
            ) : (
              <span className="block overflow-hidden">
                <motion.span
                  initial={{ y: '105%' }}
                  animate={{ y: introReady ? '0%' : '105%' }}
                  transition={{ duration: 0.9, delay: 0.38, ease: [0.16, 1, 0.3, 1] }}
                  className="block will-change-transform"
                >
                  {siteContent.heroHeadline}
                </motion.span>
              </span>
            )}
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={introReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
            transition={{ duration: 0.8, delay: 0.62, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 text-base sm:text-lg text-[#C5C5C5] leading-relaxed max-w-xl"
          >
            {siteContent.heroSubheadline}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={introReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.8, delay: 0.74, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8 flex flex-wrap items-center gap-4"
          >
            <button
              type="button"
              onClick={onStartJourney}
              className="cta-sheen inline-flex items-center gap-2.5 px-7 py-4 bg-[#FF3038] text-white text-xs sm:text-sm font-semibold uppercase tracking-wider rounded hover:bg-[#e0242b] transition-all duration-200 whitespace-nowrap"
            >
              START YOUR FITNESS JOURNEY
              <ArrowUpRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onExploreGym}
              className="inline-flex items-center gap-2 px-7 py-4 bg-[#171717]/90 border border-white/20 text-white text-xs sm:text-sm font-semibold uppercase tracking-wider rounded hover:border-[#FF3038] transition-colors whitespace-nowrap"
            >
              EXPLORE THE GYM
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={introReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
            transition={{ duration: 0.75, delay: 0.88 }}
            className="mt-8 inline-flex items-center gap-3 px-4 py-2.5 rounded-lg bg-[#141416]/90 border border-white/10 text-xs text-[#C5C5C5]"
          >
            <Sparkles className="w-4 h-4 text-[#FF3038] shrink-0" />
            <span>
              {siteContent.freeTrialEnabled && siteContent.freeTrialLabel
                ? `${siteContent.freeTrialLabel} · `
                : ''}
              Flexible Membership Enquiries · Ask at Reception or WhatsApp
            </span>
          </motion.div>
        </div>
      </div>

      {/* Bottom 4-Column Floating Statistics Strip */}
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        animate={introReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
        transition={{ duration: 0.9, delay: 0.82, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 max-w-7xl mx-auto w-full px-6 lg:px-10 mb-8"
      >
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-white/10 border border-white/10 rounded-xl overflow-hidden">
          <div className="bg-[#0e0e10]/90 p-5 sm:p-6 transition-colors duration-200 hover:bg-[#151519]">
            <p className="font-mono-tabular text-2xl sm:text-3xl font-bold text-white">
              {animatedRating} / 5.0<span className="text-[#FF3038]">*</span>
            </p>
            <p className="text-xs text-[#A5A5A5] mt-1">Google Rating (Editable)</p>
          </div>
          <div className="bg-[#0e0e10]/90 p-5 sm:p-6 transition-colors duration-200 hover:bg-[#151519]">
            <p className="font-mono-tabular text-2xl sm:text-3xl font-bold text-white">
              {animatedReviews}<span className="text-[#FF3038]">*</span>
            </p>
            <p className="text-xs text-[#A5A5A5] mt-1">Google Reviews (Supplied)</p>
          </div>
          <div className="bg-[#0e0e10]/90 p-5 sm:p-6 transition-colors duration-200 hover:bg-[#151519]">
            <p className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-wide text-white">
              Unisex Fitness
            </p>
            <p className="text-xs text-[#A5A5A5] mt-1">Inclusive · Women-Owned</p>
          </div>
          <div className="bg-[#0e0e10]/90 p-5 sm:p-6 transition-colors duration-200 hover:bg-[#151519] flex items-center justify-between gap-4">
            <div>
              <p className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-wide text-white">
                {siteContent.closingTimeLabel}
              </p>
              <p className="text-xs text-[#A5A5A5] mt-1">Rajendranagar Mandal</p>
            </div>
            <button
              type="button"
              onClick={onExploreGym}
              aria-label="Scroll to next section"
              className="hidden sm:flex w-9 h-9 rounded-full border border-white/15 items-center justify-center text-[#C5C5C5] hover:border-[#FF3038] hover:text-white transition-colors shrink-0"
            >
              <ArrowDown className="w-4 h-4 animate-bounce" />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Kinetic Athletic Marquee Strip */}
      <div className="relative z-10 w-full">
        <KineticMarquee
          items={[
            'STRENGTH TRAINING',
            'DISCIPLINE',
            'UNISEX FITNESS',
            'OPEN UNTIL 11:00 PM',
            'WOMEN-OWNED',
            'CLEAN & SANITIZED',
            'RAJENDRANAGAR',
          ]}
        />
      </div>
    </section>
  );
};

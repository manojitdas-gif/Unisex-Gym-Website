import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export type TextRevealVariant =
  | 'flip-up'
  | 'lateral-left'
  | 'lateral-right'
  | 'skew-athletic'
  | 'aperture-zoom'
  | 'curtain-split';

interface CinematicTextRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  variant?: TextRevealVariant;
}

/**
 * Masked architectural 3D perspective text reveal with bespoke per-section entry styles.
 * Uses GPU compositor transforms only and honors prefers-reduced-motion.
 */
export const CinematicTextReveal: React.FC<CinematicTextRevealProps> = ({
  children,
  className = '',
  delay = 0,
  variant = 'flip-up',
}) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const inner = innerRef.current;
    const wrap = wrapRef.current;
    if (!inner || !wrap) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const fromVarsByVariant: Record<TextRevealVariant, gsap.TweenVars> = {
      'flip-up': {
        yPercent: 112,
        rotateX: 28,
        scale: 0.96,
        opacity: 0,
        transformOrigin: '50% 100%',
        transformPerspective: 900,
      },
      'lateral-left': {
        xPercent: -24,
        rotateY: -18,
        opacity: 0,
        transformOrigin: '0% 50%',
        transformPerspective: 900,
      },
      'lateral-right': {
        xPercent: 24,
        rotateY: 18,
        opacity: 0,
        transformOrigin: '100% 50%',
        transformPerspective: 900,
      },
      'skew-athletic': {
        yPercent: 105,
        skewX: -12,
        opacity: 0,
        transformOrigin: '0% 100%',
      },
      'aperture-zoom': {
        scale: 1.18,
        opacity: 0,
        transformOrigin: '50% 50%',
      },
      'curtain-split': {
        yPercent: 85,
        scaleY: 1.25,
        opacity: 0,
        transformOrigin: '50% 0%',
      },
    };

    const ctx = gsap.context(() => {
      gsap.fromTo(inner, fromVarsByVariant[variant], {
        yPercent: 0,
        xPercent: 0,
        rotateX: 0,
        rotateY: 0,
        skewX: 0,
        scale: 1,
        scaleY: 1,
        opacity: 1,
        duration: 0.95,
        delay,
        ease: 'power4.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: wrap,
          start: 'top 90%',
          once: true,
        },
      });
    }, wrap);

    return () => ctx.revert();
  }, [delay, variant]);

  return (
    <div ref={wrapRef} className={`overflow-hidden ${className}`}>
      <div ref={innerRef} className="will-change-transform">
        {children}
      </div>
    </div>
  );
};

interface CinematicImageCurtainProps {
  children: React.ReactNode;
  className?: string;
  direction?: 'left' | 'right' | 'bottom';
  parallax?: boolean;
}

/**
 * Editorial shutter-wipe + scale settle + optional scroll-scrubbed parallax.
 */
export const CinematicImageCurtain: React.FC<CinematicImageCurtainProps> = ({
  children,
  className = '',
  direction = 'left',
  parallax = true,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const shutterRef = useRef<HTMLDivElement>(null);
  const crimsonEdgeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const media = mediaRef.current;
    const shutter = shutterRef.current;
    const crimsonEdge = crimsonEdgeRef.current;
    if (!root || !media || !shutter || !crimsonEdge) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      shutter.style.display = 'none';
      crimsonEdge.style.display = 'none';
      return;
    }

    const ctx = gsap.context(() => {
      const exitX = direction === 'left' ? 105 : direction === 'right' ? -105 : 0;
      const exitY = direction === 'bottom' ? -105 : 0;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: 'top 86%',
          once: true,
        },
      });

      tl.fromTo(
        media,
        { scale: 1.12, opacity: 0.75 },
        { scale: 1, opacity: 1, duration: 1.15, ease: 'power3.out' },
        0
      )
        .to(
          crimsonEdge,
          {
            xPercent: exitX,
            yPercent: exitY,
            duration: 0.85,
            ease: 'power4.inOut',
          },
          0.06
        )
        .to(
          shutter,
          {
            xPercent: exitX,
            yPercent: exitY,
            duration: 0.95,
            ease: 'power4.inOut',
          },
          0.12
        );

      if (parallax) {
        gsap.fromTo(
          media,
          { yPercent: -4 },
          {
            yPercent: 4,
            ease: 'none',
            scrollTrigger: {
              trigger: root,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6,
            },
          }
        );
      }
    }, root);

    return () => ctx.revert();
  }, [direction, parallax]);

  return (
    <div ref={rootRef} className={`relative overflow-hidden ${className}`}>
      <div ref={mediaRef} className="w-full h-full will-change-transform">
        {children}
      </div>
      <div
        ref={crimsonEdgeRef}
        aria-hidden="true"
        className="absolute inset-0 bg-[#FF3038] pointer-events-none z-20 will-change-transform"
      />
      <div
        ref={shutterRef}
        aria-hidden="true"
        className="absolute inset-0 bg-[#0d0d0f] pointer-events-none z-20 will-change-transform"
      />
    </div>
  );
};

export type StaggerVariant =
  | 'depth-rise'
  | 'fan-out'
  | 'skew-sprint'
  | 'vault-pop'
  | 'cascade-drop';

interface CinematicStaggerGridProps {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
  variant?: StaggerVariant;
}

/**
 * Staggered 3D depth card emergence choreography with distinct per-section entrance patterns.
 */
export const CinematicStaggerGrid: React.FC<CinematicStaggerGridProps> = ({
  children,
  className = '',
  stagger = 0.08,
  variant = 'depth-rise',
}) => {
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const items = Array.from(grid.children);
    if (items.length === 0) return;

    const ctx = gsap.context(() => {
      if (variant === 'fan-out') {
        items.forEach((el, idx) => {
          const dir = idx % 2 === 0 ? -1 : 1;
          gsap.fromTo(
            el,
            {
              x: dir * 42,
              y: 44,
              rotateY: dir * 16,
              scale: 0.9,
              opacity: 0,
              transformPerspective: 1000,
            },
            {
              x: 0,
              y: 0,
              rotateY: 0,
              scale: 1,
              opacity: 1,
              duration: 0.88,
              delay: idx * stagger,
              ease: 'power3.out',
              clearProps: 'transform',
              scrollTrigger: {
                trigger: grid,
                start: 'top 88%',
                once: true,
              },
            }
          );
        });
        return;
      }

      const fromByVariant: Record<Exclude<StaggerVariant, 'fan-out'>, gsap.TweenVars> = {
        'depth-rise': {
          y: 56,
          rotateX: 14,
          opacity: 0,
          scale: 0.92,
          transformOrigin: '50% 100%',
          transformPerspective: 1000,
        },
        'skew-sprint': {
          x: -44,
          y: 34,
          skewY: 4,
          opacity: 0,
          scale: 0.94,
        },
        'vault-pop': {
          y: 46,
          scale: 0.8,
          opacity: 0,
          transformOrigin: '50% 100%',
        },
        'cascade-drop': {
          y: -44,
          rotateX: -16,
          scale: 0.94,
          opacity: 0,
          transformOrigin: '50% 0%',
          transformPerspective: 1000,
        },
      };

      gsap.fromTo(items, fromByVariant[variant], {
        x: 0,
        y: 0,
        rotateX: 0,
        skewY: 0,
        opacity: 1,
        scale: 1,
        duration: 0.85,
        stagger,
        ease: variant === 'vault-pop' ? 'back.out(1.25)' : 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: grid,
          start: 'top 88%',
          once: true,
        },
      });
    }, grid);

    return () => ctx.revert();
  }, [stagger, variant]);

  return (
    <div ref={gridRef} className={className}>
      {children}
    </div>
  );
};

interface KineticSpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  onClick?: () => void;
  role?: string;
  tabIndex?: number;
  onKeyDown?: (e: React.KeyboardEvent) => void;
}

/**
 * Interactive 3D tilt + dual crimson/metallic cursor spotlight card using GPU transforms only.
 */
export const KineticSpotlightCard: React.FC<KineticSpotlightCardProps> = ({
  children,
  className = '',
  maxTilt = 8.5,
  onClick,
  role,
  tabIndex,
  onKeyDown,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rect = card.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;
    const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -(maxTilt * 2);
    const ry = ((e.clientX - rect.left) / rect.width - 0.5) * (maxTilt * 2);

    card.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-5px) scale(1.012)`;
    setSpot({ x: px, y: py, active: true });
  };

  const handleMouseLeave = () => {
    const card = cardRef.current;
    if (card) {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px) scale(1)';
    }
    setSpot((s) => ({ ...s, active: false }));
  };

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      role={role}
      tabIndex={tabIndex}
      onKeyDown={onKeyDown}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative transition-[transform,border-color,box-shadow] duration-200 ease-out will-change-transform ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(360px circle at ${spot.x}% ${spot.y}%, rgba(255,48,56,0.2), rgba(255,255,255,0.06) 35%, transparent 68%)`,
        }}
      />
      {children}
    </div>
  );
};

interface KineticMarqueeProps {
  items: string[];
}

export const KineticMarquee: React.FC<KineticMarqueeProps> = ({ items }) => {
  const repeated = [...items, ...items, ...items, ...items];
  return (
    <div className="relative overflow-hidden border-y border-white/10 bg-[#0d0d0f] py-4 select-none">
      <div className="flex w-max animate-marquee hover:[animation-play-state:paused]">
        {repeated.map((label, idx) => (
          <div
            key={`${label}-${idx}`}
            className="flex items-center gap-6 px-6 shrink-0"
          >
            <span className="font-display text-lg sm:text-xl font-bold uppercase tracking-[0.14em] text-[#E4E4E7]">
              {label}
            </span>
            <span aria-hidden="true" className="text-[#FF3038] text-sm font-bold">
              /
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export type StageRevealVariant =
  | 'split-horizon'
  | 'horizon-pitch'
  | 'iris-aperture'
  | 'diagonal-whip'
  | 'curtain-part'
  | 'vault-rise'
  | 'orbit-left'
  | 'orbit-right'
  | 'filmstrip-unfold'
  | 'radar-lock'
  | 'portal-threshold'
  | 'finale-convergence';

interface ScrollSectionStageProps {
  children: React.ReactNode;
  className?: string;
  chapterNumber?: string;
  chapterLabel?: string;
  revealVariant?: StageRevealVariant;
}

/**
 * Bidirectional scroll-scrubbed 3D stage wrapper with 12 bespoke per-section cinematic reveals.
 * Each section enters and exits through its own distinct GPU-composited choreography.
 */
export const ScrollSectionStage: React.FC<ScrollSectionStageProps> = ({
  children,
  className = '',
  chapterNumber,
  chapterLabel,
  revealVariant = 'horizon-pitch',
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const curtainLeftRef = useRef<HTMLDivElement>(null);
  const curtainRightRef = useRef<HTMLDivElement>(null);
  const reticleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const content = contentRef.current;
    const bar = progressBarRef.current;
    if (!root || !content) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (bar) bar.style.transform = 'scaleX(1)';
      if (curtainLeftRef.current) curtainLeftRef.current.style.display = 'none';
      if (curtainRightRef.current) curtainRightRef.current.style.display = 'none';
      return;
    }

    const presets: Record<
      StageRevealVariant,
      { from: gsap.TweenVars; focus: gsap.TweenVars; exit: gsap.TweenVars }
    > = {
      'split-horizon': {
        from: {
          x: -54,
          rotateY: -7.5,
          scale: 0.93,
          opacity: 0.7,
          transformPerspective: 1400,
          transformOrigin: '25% 50%',
        },
        focus: { x: 0, rotateY: 0, scale: 1, opacity: 1 },
        exit: {
          x: 36,
          rotateY: 5,
          scale: 0.95,
          opacity: 0.84,
          transformPerspective: 1400,
        },
      },
      'horizon-pitch': {
        from: {
          y: 84,
          rotateX: 12,
          scale: 0.89,
          opacity: 0.68,
          transformPerspective: 1400,
          transformOrigin: '50% 0%',
        },
        focus: { y: 0, rotateX: 0, scale: 1, opacity: 1 },
        exit: {
          y: -44,
          rotateX: -6,
          scale: 0.95,
          opacity: 0.84,
          transformPerspective: 1400,
          transformOrigin: '50% 100%',
        },
      },
      'iris-aperture': {
        from: {
          clipPath: 'inset(7% 6% 7% 6% round 28px)',
          scale: 0.88,
          opacity: 0.72,
        },
        focus: {
          clipPath: 'inset(0% 0% 0% 0% round 0px)',
          scale: 1,
          opacity: 1,
        },
        exit: {
          clipPath: 'inset(0% 0% 0% 0% round 0px)',
          scale: 0.96,
          y: -28,
          opacity: 0.86,
        },
      },
      'diagonal-whip': {
        from: {
          x: -48,
          y: 52,
          skewY: 3,
          scale: 0.92,
          opacity: 0.7,
          transformOrigin: '0% 50%',
        },
        focus: { x: 0, y: 0, skewY: 0, scale: 1, opacity: 1 },
        exit: { x: 32, y: -32, skewY: -2, scale: 0.96, opacity: 0.85 },
      },
      'curtain-part': {
        from: {
          scale: 0.9,
          rotateY: -5,
          opacity: 0.7,
          transformPerspective: 1300,
        },
        focus: { scale: 1, rotateY: 0, opacity: 1 },
        exit: {
          scale: 0.95,
          rotateY: 3.5,
          y: -28,
          opacity: 0.85,
          transformPerspective: 1300,
        },
      },
      'vault-rise': {
        from: {
          y: 96,
          scale: 0.84,
          rotateX: 9,
          opacity: 0.68,
          transformPerspective: 1400,
          transformOrigin: '50% 0%',
        },
        focus: { y: 0, scale: 1.01, rotateX: 0, opacity: 1 },
        exit: {
          y: -40,
          scale: 0.95,
          rotateX: -4.5,
          opacity: 0.85,
          transformPerspective: 1400,
        },
      },
      'orbit-left': {
        from: {
          x: -60,
          rotateY: -11,
          scale: 0.92,
          opacity: 0.7,
          transformPerspective: 1500,
          transformOrigin: '0% 50%',
        },
        focus: { x: 0, rotateY: 0, scale: 1, opacity: 1 },
        exit: {
          x: 34,
          rotateY: 5,
          scale: 0.96,
          opacity: 0.86,
          transformPerspective: 1500,
        },
      },
      'orbit-right': {
        from: {
          x: 60,
          rotateY: 11,
          scale: 0.92,
          opacity: 0.7,
          transformPerspective: 1500,
          transformOrigin: '100% 50%',
        },
        focus: { x: 0, rotateY: 0, scale: 1, opacity: 1 },
        exit: {
          x: -34,
          rotateY: -5,
          scale: 0.96,
          opacity: 0.86,
          transformPerspective: 1500,
        },
      },
      'filmstrip-unfold': {
        from: {
          clipPath: 'inset(0% 0% 16% 0%)',
          y: 54,
          scale: 0.91,
          opacity: 0.72,
        },
        focus: {
          clipPath: 'inset(0% 0% 0% 0%)',
          y: 0,
          scale: 1,
          opacity: 1,
        },
        exit: {
          clipPath: 'inset(0% 0% 0% 0%)',
          y: -32,
          scale: 0.96,
          opacity: 0.85,
        },
      },
      'radar-lock': {
        from: {
          scale: 1.07,
          rotateX: -7,
          y: 44,
          opacity: 0.7,
          transformPerspective: 1400,
        },
        focus: { scale: 1, rotateX: 0, y: 0, opacity: 1 },
        exit: {
          scale: 0.96,
          rotateX: 4,
          y: -30,
          opacity: 0.86,
          transformPerspective: 1400,
        },
      },
      'portal-threshold': {
        from: {
          clipPath: 'inset(5% 5% 5% 5% round 22px)',
          y: 72,
          rotateX: 8,
          scale: 0.93,
          opacity: 0.7,
          transformPerspective: 1400,
        },
        focus: {
          clipPath: 'inset(0% 0% 0% 0% round 0px)',
          y: 0,
          rotateX: 0,
          scale: 1,
          opacity: 1,
        },
        exit: {
          clipPath: 'inset(0% 0% 0% 0% round 0px)',
          y: -34,
          rotateX: -4,
          scale: 0.96,
          opacity: 0.86,
          transformPerspective: 1400,
        },
      },
      'finale-convergence': {
        from: {
          scale: 0.8,
          rotateX: 11,
          y: 55,
          opacity: 0.7,
          transformPerspective: 1400,
          transformOrigin: '50% 50%',
        },
        focus: { scale: 1.02, rotateX: 0, y: 0, opacity: 1 },
        exit: { scale: 1, rotateX: 0, y: -12, opacity: 1 },
      },
    };

    const preset = presets[revealVariant];

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: 'top 95%',
          end: 'bottom 8%',
          scrub: 0.65,
        },
      });

      tl.fromTo(content, preset.from, {
        ...preset.focus,
        duration: 0.44,
        ease: 'power2.out',
      }).to(content, {
        ...preset.exit,
        duration: 0.56,
        ease: 'power2.in',
      });

      if (revealVariant === 'curtain-part' && curtainLeftRef.current && curtainRightRef.current) {
        gsap.fromTo(
          curtainLeftRef.current,
          { xPercent: 0 },
          {
            xPercent: -105,
            duration: 1.05,
            ease: 'power4.inOut',
            scrollTrigger: { trigger: root, start: 'top 82%', once: true },
          }
        );
        gsap.fromTo(
          curtainRightRef.current,
          { xPercent: 0 },
          {
            xPercent: 105,
            duration: 1.05,
            ease: 'power4.inOut',
            scrollTrigger: { trigger: root, start: 'top 82%', once: true },
          }
        );
      }

      if (revealVariant === 'radar-lock' && reticleRef.current) {
        gsap.fromTo(
          reticleRef.current,
          { scale: 1.12, opacity: 0.15 },
          {
            scale: 1,
            opacity: 0.85,
            ease: 'none',
            scrollTrigger: {
              trigger: root,
              start: 'top 88%',
              end: 'center center',
              scrub: 0.5,
            },
          }
        );
      }

      if (bar) {
        gsap.fromTo(
          bar,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: root,
              start: 'top 85%',
              end: 'bottom 20%',
              scrub: 0.45,
            },
          }
        );
      }
    }, root);

    return () => ctx.revert();
  }, [revealVariant]);

  return (
    <div ref={rootRef} className={`relative z-10 ${className}`}>
      {/* Section-local Scroll-Scrubbed Crimson Laser Line */}
      <div
        aria-hidden="true"
        className="max-w-7xl mx-auto mb-8 flex items-center justify-between gap-4"
      >
        <div className="flex-1 h-[1px] bg-white/10 overflow-hidden">
          <div
            ref={progressBarRef}
            className="h-full bg-[#FF3038] origin-left will-change-transform"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
        {chapterNumber && chapterLabel && (
          <span className="text-[11px] font-mono-tabular uppercase tracking-[0.22em] text-[#8E8E98] shrink-0">
            <span className="text-[#FF3038]">{chapterNumber}.</span>{' '}
            {chapterLabel}
          </span>
        )}
      </div>

      <div ref={contentRef} className="relative will-change-transform">
        {/* Twin Shutter Parting Overlay for Curtain-Part Reveal */}
        {revealVariant === 'curtain-part' && (
          <>
            <div
              ref={curtainLeftRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-[#09090b] border-r-2 border-[#FF3038] z-30 will-change-transform"
            />
            <div
              ref={curtainRightRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-1/2 bg-[#09090b] border-l-2 border-[#FF3038] z-30 will-change-transform"
            />
          </>
        )}

        {/* Corner Coordinate Brackets for Radar-Lock Reveal */}
        {revealVariant === 'radar-lock' && (
          <div
            ref={reticleRef}
            aria-hidden="true"
            className="pointer-events-none absolute -inset-3 max-w-7xl mx-auto z-20 will-change-transform hidden lg:block"
          >
            <span className="absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 border-[#FF3038]" />
            <span className="absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 border-[#FF3038]" />
            <span className="absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 border-[#FF3038]" />
            <span className="absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 border-[#FF3038]" />
          </div>
        )}

        {children}
      </div>
    </div>
  );
};

interface JourneyActDividerProps {
  actNumber: string;
  actTitle: string;
  subtitle: string;
}

/**
 * Full-width 3D perspective scroll-scrubbed motion-graphics act transition between major chapters.
 */
export const JourneyActDivider: React.FC<JourneyActDividerProps> = ({
  actNumber,
  actTitle,
  subtitle,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackTextRef = useRef<HTMLDivElement>(null);
  const sweepLineRef = useRef<HTMLDivElement>(null);
  const diamondRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const trackText = trackTextRef.current;
    const sweepLine = sweepLineRef.current;
    const diamond = diamondRef.current;
    if (!root || !trackText || !sweepLine || !diamond) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      sweepLine.style.transform = 'scaleX(1)';
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        trackText,
        {
          xPercent: 10,
          rotateX: 16,
          scale: 0.94,
          opacity: 0.35,
          transformPerspective: 1000,
        },
        {
          xPercent: -8,
          rotateX: -6,
          scale: 1.03,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top 92%',
            end: 'bottom 10%',
            scrub: 0.7,
          },
        }
      );

      gsap.fromTo(
        sweepLine,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top 88%',
            end: 'bottom 25%',
            scrub: 0.5,
          },
        }
      );

      gsap.fromTo(
        diamond,
        { rotate: 0, scale: 0.8 },
        {
          rotate: 180,
          scale: 1.25,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top 90%',
            end: 'bottom 15%',
            scrub: 0.6,
          },
        }
      );
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="relative z-10 overflow-hidden border-y border-white/10 bg-[#090909]/30 py-10 sm:py-12 select-none"
    >
      {/* Precision SVG Vector Ruler Ticks */}
      <svg
        className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
        preserveAspectRatio="none"
      >
        <defs>
          <pattern
            id={`act-grid-${actNumber.replace(/\s+/g, '-')}`}
            width="48"
            height="48"
            patternUnits="userSpaceOnUse"
          >
            <path d="M 48 0 L 0 0 0 48" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="0.6" />
          </pattern>
        </defs>
        <rect
          width="100%"
          height="100%"
          fill={`url(#act-grid-${actNumber.replace(/\s+/g, '-')})`}
        />
      </svg>

      <div className="relative max-w-7xl mx-auto px-6 lg:px-10">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div
              ref={diamondRef}
              className="w-2.5 h-2.5 bg-[#FF3038] rotate-45 will-change-transform"
            />
            <span className="text-[11px] font-mono-tabular uppercase tracking-[0.26em] text-[#FF3038]">
              {actNumber}
            </span>
          </div>
          <span className="text-[11px] font-mono-tabular uppercase tracking-[0.2em] text-[#8E8E98]">
            {subtitle}
          </span>
        </div>

        <div className="overflow-hidden">
          <div ref={trackTextRef} className="will-change-transform">
            <p className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-[0.08em] text-white/95 whitespace-nowrap">
              {actTitle}
            </p>
          </div>
        </div>

        <div className="mt-4 h-[1px] w-full bg-white/10 overflow-hidden">
          <div
            ref={sweepLineRef}
            className="h-full bg-gradient-to-r from-[#FF3038] via-[#FF3038] to-white/60 origin-left will-change-transform"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      </div>
    </div>
  );
};

export interface JourneyChapter {
  id: string;
  num: string;
  label: string;
}

export const JOURNEY_CHAPTERS: JourneyChapter[] = [
  { id: 'hero', num: '01', label: 'Start' },
  { id: 'about', num: '02', label: 'Brand' },
  { id: 'why', num: '03', label: 'Standard' },
  { id: 'facility', num: '04', label: 'Floor' },
  { id: 'programs', num: '05', label: 'Programs' },
  { id: 'trainers', num: '06', label: 'Coaches' },
  { id: 'plans', num: '07', label: 'Plans' },
  { id: 'goals', num: '08', label: 'Goals' },
  { id: 'community', num: '09', label: 'Stories' },
  { id: 'reviews', num: '10', label: 'Reviews' },
  { id: 'location', num: '11', label: 'Location' },
  { id: 'visit', num: '12', label: 'Visit' },
  { id: 'cta', num: '13', label: 'Transform' },
];

interface JourneyProgressRailProps {
  activeSection: string;
}

/**
 * Clean Start-to-End desktop chapter navigation rail synchronized with section IDs
 * and a continuous vertical crimson scroll progress spine.
 */
export const JourneyProgressRail: React.FC<JourneyProgressRailProps> = ({
  activeSection,
}) => {
  const spineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateSpine = () => {
      if (!spineRef.current) return;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      spineRef.current.style.transform = `scaleY(${pct})`;
    };

    window.addEventListener('scroll', updateSpine, { passive: true });
    updateSpine();
    return () => window.removeEventListener('scroll', updateSpine);
  }, []);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <aside
      aria-label="Journey chapters"
      className="hidden xl:flex fixed right-4 top-1/2 -translate-y-1/2 z-30 items-stretch gap-3 select-none"
    >
      <div className="flex flex-col items-end gap-2">
        {JOURNEY_CHAPTERS.map((chap) => {
          const isActive = activeSection === chap.id;
          return (
            <button
              key={chap.id}
              type="button"
              onClick={() => scrollTo(chap.id)}
              className="group flex items-center gap-2.5 py-0.5 text-right focus:outline-none"
            >
              <span
                className={`text-[10px] font-mono-tabular uppercase tracking-[0.18em] transition-all duration-200 ${
                  isActive
                    ? 'text-white opacity-100 translate-x-0'
                    : 'text-[#888890] opacity-0 group-hover:opacity-100 translate-x-1 group-hover:translate-x-0'
                }`}
              >
                {chap.num} {chap.label}
              </span>
              <span
                className={`block h-[2px] rounded-full transition-all duration-300 ${
                  isActive
                    ? 'w-7 bg-[#FF3038]'
                    : 'w-3 bg-white/25 group-hover:w-5 group-hover:bg-white/70'
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Continuous Vertical Journey Spine */}
      <div
        aria-hidden="true"
        className="w-[2px] my-1.5 bg-white/10 rounded-full overflow-hidden relative"
      >
        <div
          ref={spineRef}
          className="w-full h-full bg-[#FF3038] origin-top will-change-transform"
          style={{ transform: 'scaleY(0)' }}
        />
      </div>
    </aside>
  );
};


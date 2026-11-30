import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Award, Dumbbell, HeartHandshake, Maximize2, ShieldCheck, Users } from 'lucide-react';
import { GYM_IMAGES } from '../data/defaultGymData';
import type { SiteContent } from '../types/gym';
import {
  CinematicImageCurtain,
  CinematicStaggerGrid,
  CinematicTextReveal,
  KineticSpotlightCard,
  ScrollSectionStage,
} from './CinematicMotion';

gsap.registerPlugin(ScrollTrigger);

interface BrandAndWhySectionsProps {
  siteContent: SiteContent;
}

const WHY_CARDS = [
  {
    title: 'Experienced Trainers',
    description:
      'Supportive floor coaching to help you learn safe form, stay consistent, and progress steadily.',
    icon: Award,
  },
  {
    title: 'Clean & Hygienic Environment',
    description:
      'Sanitized training equipment alongside spotless locker rooms and showers maintained daily.',
    icon: ShieldCheck,
  },
  {
    title: 'Modern Workout Equipment',
    description:
      'Well-maintained free weights, resistance stations, and conditioning equipment ready for every session.',
    icon: Dumbbell,
  },
  {
    title: 'Spacious Workout Area',
    description:
      'Uncluttered training lanes giving members generous room to lift, stretch, and move comfortably.',
    icon: Maximize2,
  },
  {
    title: 'Unisex Fitness Environment',
    description:
      'A welcoming, respectful training space proud to be women-owned and LGBTQ+ friendly.',
    icon: HeartHandshake,
  },
  {
    title: 'Supportive Fitness Community',
    description:
      'A motivating everyday atmosphere where members encourage one another toward lasting habits.',
    icon: Users,
  },
];

export const BrandAndWhySections: React.FC<BrandAndWhySectionsProps> = ({ siteContent }) => {
  const accentLineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const line = accentLineRef.current;
    if (!line) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        line,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 0.9,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: line,
            start: 'top 90%',
            once: true,
          },
        }
      );
    }, line);
    return () => ctx.revert();
  }, []);

  return (
    <>
      {/* SECTION 2: BRAND INTRODUCTION */}
      <section id="about" className="relative py-24 px-6 lg:px-10 bg-[#090909]/26 border-t border-white/10">
        <ScrollSectionStage chapterNumber="02" chapterLabel="Our Philosophy" revealVariant="split-horizon">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          {/* Left: Large Cinematic Photograph with Shutter Curtain Reveal & Parallax */}
          <CinematicImageCurtain
            direction="left"
            parallax
            className="lg:col-span-6 rounded-xl border border-white/10 min-h-[380px]"
          >
            <div className="relative w-full h-full">
              <img
                src={GYM_IMAGES.brandSplit}
                alt="Unisex training floor at MAXX FITNESS UNISEX GYM"
                referrerPolicy="no-referrer"
                loading="lazy"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#090909]/85 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between text-xs font-mono-tabular text-[#C5C5C5]">
                <span>Demonstration Imagery · Unisex Training Floor</span>
                <span>Opp Nird Arch</span>
              </div>
            </div>
          </CinematicImageCurtain>

          {/* Right: Editorial Story & Three Pillars */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <div
              ref={accentLineRef}
              style={{ transformOrigin: 'left' }}
              className="w-20 h-[3px] bg-[#FF3038] mb-6 will-change-transform"
            />
            <p className="text-xs font-mono-tabular uppercase tracking-[0.22em] text-[#A5A5A5]">
              Our Philosophy
            </p>
            <CinematicTextReveal variant="lateral-right">
              <h2 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-white mt-2 text-balance-head">
                {siteContent.brandStoryHeading}
              </h2>
            </CinematicTextReveal>
            <p className="text-base text-[#A5A5A5] leading-relaxed mt-5">
              {siteContent.brandStoryBody}
            </p>

            {/* Three Value Propositions */}
            <CinematicStaggerGrid
              stagger={0.12}
              variant="fan-out"
              className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-10 pt-8 border-t border-white/10"
            >
              <KineticSpotlightCard
                maxTilt={6}
                className="rounded-lg bg-[#141416]/90 border border-white/10 p-4 hover:border-[#FF3038]/50"
              >
                <p className="relative z-10 font-display text-2xl font-bold uppercase text-white tracking-wide">
                  Strength.
                </p>
                <p className="relative z-10 text-xs text-[#A5A5A5] mt-1.5 leading-relaxed">
                  Build functional power and resilient confidence session by session.
                </p>
              </KineticSpotlightCard>
              <KineticSpotlightCard
                maxTilt={6}
                className="rounded-lg bg-[#141416]/90 border border-white/10 p-4 hover:border-[#FF3038]/50"
              >
                <p className="relative z-10 font-display text-2xl font-bold uppercase text-white tracking-wide">
                  Discipline.
                </p>
                <p className="relative z-10 text-xs text-[#A5A5A5] mt-1.5 leading-relaxed">
                  Structured consistency open late until 11 PM for busy schedules.
                </p>
              </KineticSpotlightCard>
              <KineticSpotlightCard
                maxTilt={6}
                className="rounded-lg bg-[#141416]/90 border border-white/10 p-4 hover:border-[#FF3038]/50"
              >
                <p className="relative z-10 font-display text-2xl font-bold uppercase text-white tracking-wide">
                  Community.
                </p>
                <p className="relative z-10 text-xs text-[#A5A5A5] mt-1.5 leading-relaxed">
                  An encouraging, respectful unisex culture built for everyone.
                </p>
              </KineticSpotlightCard>
            </CinematicStaggerGrid>
          </div>
          </div>
        </ScrollSectionStage>
      </section>

      {/* SECTION 3: WHY CHOOSE MAXX FITNESS */}
      <section id="why" className="relative py-24 px-6 lg:px-10 bg-[#0c0c0e]/30 border-t border-white/10">
        <ScrollSectionStage chapterNumber="03" chapterLabel="The MAXX Standard" revealVariant="horizon-pitch">
          <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div className="max-w-2xl">
              <p className="text-xs font-mono-tabular uppercase tracking-[0.22em] text-[#FF3038]">
                The MAXX Standard
              </p>
              <CinematicTextReveal variant="flip-up">
                <h2 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-white mt-2 text-balance-head">
                  WHY RAJENDRANAGAR TRAINS HERE.
                </h2>
              </CinematicTextReveal>
            </div>
            <p className="text-sm text-[#A5A5A5] max-w-md">
              Every corner of our gym floor is maintained for cleanliness, breathing room, and serious daily progress.
            </p>
          </div>

          <CinematicStaggerGrid
            stagger={0.07}
            variant="depth-rise"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {WHY_CARDS.map((card, idx) => {
              const Icon = card.icon;
              return (
                <KineticSpotlightCard
                  key={card.title}
                  className="group bg-[#141416] border border-white/10 rounded-xl p-7 hover:border-[#FF3038]/60 hover:shadow-[0_0_36px_-10px_rgba(255,48,56,0.45)]"
                >
                  <div className="relative z-10 flex items-center justify-between mb-6">
                    <div className="w-11 h-11 rounded-lg bg-[#1d1d21] border border-white/10 flex items-center justify-center text-[#C5C5C5] group-hover:text-[#FF3038] group-hover:border-[#FF3038]/40 transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="font-mono-tabular text-xs text-[#66666E]">
                      0{idx + 1}
                    </span>
                  </div>
                  <h3 className="relative z-10 font-display text-2xl font-bold uppercase tracking-wide text-white">
                    {card.title}
                  </h3>
                  <p className="relative z-10 text-sm text-[#A5A5A5] leading-relaxed mt-3">
                    {card.description}
                  </p>
                </KineticSpotlightCard>
              );
            })}
          </CinematicStaggerGrid>
          </div>
        </ScrollSectionStage>
      </section>
    </>
  );
};

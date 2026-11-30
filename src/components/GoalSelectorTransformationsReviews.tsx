import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  MessageCircle,
  Quote,
  Sparkles,
  Star,
} from 'lucide-react';
import { buildWhatsAppUrl } from '../lib/maps';
import type { CustomerReview, SiteContent, TransformationStory } from '../types/gym';
import {
  CinematicImageCurtain,
  CinematicStaggerGrid,
  CinematicTextReveal,
  KineticSpotlightCard,
  ScrollSectionStage,
} from './CinematicMotion';

interface GoalRecommendation {
  goal: string;
  programCategory: string;
  focusSummary: string;
  nextStep: string;
}

const GOAL_RECOMMENDATIONS: GoalRecommendation[] = [
  {
    goal: 'Build Muscle',
    programCategory: 'Muscle Building · Strength Training',
    focusSummary:
      'Focus on compound progressive overload, free-weight hypertrophy splits, and consistent weekly recovery.',
    nextStep: 'Visit our free-weight floor and ask about structured hypertrophy splits.',
  },
  {
    goal: 'Lose Weight',
    programCategory: 'Weight Management · Cardio Training',
    focusSummary:
      'Combine full-body resistance circuits with steady conditioning sessions to maintain energy expenditure.',
    nextStep: 'Book a gym walkthrough to tour our conditioning & strength stations.',
  },
  {
    goal: 'Improve Strength',
    programCategory: 'Strength Training',
    focusSummary:
      'Prioritize barbell squats, presses, rows, and safe progressive form with floor trainer feedback.',
    nextStep: 'Schedule an evening or morning visit to inspect the Olympic racks.',
  },
  {
    goal: 'Improve Endurance',
    programCategory: 'Cardio Training · General Fitness',
    focusSummary:
      'Build aerobic capacity and muscular stamina through structured intervals and progressive pacing.',
    nextStep: 'Ask our desk about peak-free endurance hours open until 11:00 PM.',
  },
  {
    goal: 'Stay Fit',
    programCategory: 'General Fitness',
    focusSummary:
      'Maintain balanced posture, core strength, mobility, and daily vitality at a sustainable pace.',
    nextStep: 'Explore flexible monthly or quarterly plans with gym management.',
  },
  {
    goal: 'Start My Fitness Journey',
    programCategory: 'General Fitness · Personal Training',
    focusSummary:
      'Begin with friendly equipment orientation, foundational movement habits, and comfortable pacing.',
    nextStep: 'Book a visit so our supportive team can introduce you to the floor.',
  },
];

interface GoalSelectorTransformationsReviewsProps {
  siteContent: SiteContent;
  reviews: CustomerReview[];
  transformations: TransformationStory[];
  onBookGoalConsultation: (goal: string) => void;
  onGoalSelectionChange?: (goal: string) => void;
}

export const GoalSelectorTransformationsReviews: React.FC<
  GoalSelectorTransformationsReviewsProps
> = ({
  siteContent,
  reviews,
  transformations,
  onBookGoalConsultation,
  onGoalSelectionChange,
}) => {
  const [selectedGoal, setSelectedGoal] = useState<string>('Build Muscle');
  const [storyIndex, setStoryIndex] = useState(0);
  const [showBeforePhoto, setShowBeforePhoto] = useState(false);

  const activeRecommendation = useMemo(
    () =>
      GOAL_RECOMMENDATIONS.find((g) => g.goal === selectedGoal) ||
      GOAL_RECOMMENDATIONS[0],
    [selectedGoal]
  );

  const approvedStories = useMemo(
    () => transformations.filter((t) => t.isApproved === true),
    [transformations]
  );

  const activeStory =
    approvedStories.length > 0
      ? approvedStories[storyIndex % approvedStories.length]
      : null;

  return (
    <>
      {/* SECTION 8: INTERACTIVE FITNESS GOAL SELECTOR */}
      <section id="goals" className="relative py-24 px-6 lg:px-10 bg-[#090909]/26 border-t border-white/10">
        <ScrollSectionStage chapterNumber="08" chapterLabel="Goal Planner" revealVariant="orbit-left">
          <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-mono-tabular uppercase tracking-[0.22em] text-[#FF3038]">
                Interactive Goal Planner
              </p>
              <CinematicTextReveal variant="lateral-left">
                <h2 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-white mt-2 text-balance-head">
                  WHAT&apos;S YOUR FITNESS GOAL?
                </h2>
              </CinematicTextReveal>
              <p className="text-sm sm:text-base text-[#A5A5A5] mt-4 leading-relaxed">
                Select what matters most to you right now to see a suggested training category before visiting MAXX FITNESS.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-8">
                {GOAL_RECOMMENDATIONS.map((item) => {
                  const active = selectedGoal === item.goal;
                  return (
                    <button
                      key={item.goal}
                      type="button"
                      onClick={() => {
                        setSelectedGoal(item.goal);
                        onGoalSelectionChange?.(item.goal);
                      }}
                      className={`text-left px-4 py-3.5 rounded-lg border text-sm font-semibold transition-all duration-200 ${
                        active
                          ? 'bg-[#FF3038] border-[#FF3038] text-white shadow-[0_0_24px_-6px_rgba(255,48,56,0.6)]'
                          : 'bg-[#141416] border-white/10 text-[#C5C5C5] hover:border-white/30 hover:text-white'
                      }`}
                    >
                      {item.goal}
                    </button>
                  );
                })}
              </div>
            </div>

            <KineticSpotlightCard
              maxTilt={3.5}
              className="lg:col-span-7 bg-[#141416]/94 border border-white/10 rounded-xl p-7 sm:p-9 overflow-hidden hover:border-[#FF3038]/50"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeRecommendation.goal}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="relative z-10"
                >
                  <div className="flex items-center gap-2 text-xs font-mono-tabular uppercase tracking-wider text-[#FF3038]">
                    <Sparkles className="w-4 h-4" />
                    Suggested Training Direction
                  </div>
                  <h3 className="font-display text-3xl sm:text-4xl font-bold uppercase text-white mt-2">
                    {activeRecommendation.goal}
                  </h3>
                  <p className="text-xs font-mono-tabular uppercase tracking-wider text-[#C5C5C5] mt-2">
                    Suggested Category: {activeRecommendation.programCategory}
                  </p>

                  <p className="text-base text-[#A5A5A5] leading-relaxed mt-5">
                    {activeRecommendation.focusSummary}
                  </p>

                  <div className="mt-6 p-4 rounded-lg bg-[#0d0d0f] border border-white/10">
                    <p className="text-xs font-semibold uppercase tracking-wider text-white">
                      Recommended Next Step
                    </p>
                    <p className="text-sm text-[#C5C5C5] mt-1">{activeRecommendation.nextStep}</p>
                  </div>

                  <div className="mt-7 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => onBookGoalConsultation(activeRecommendation.goal)}
                      className="cta-sheen inline-flex items-center gap-2 px-6 py-3.5 bg-[#FF3038] text-white text-xs font-semibold uppercase tracking-wider rounded hover:bg-[#e0242b] transition-colors"
                    >
                      Book a Consultation
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <a
                      href={buildWhatsAppUrl(
                        siteContent.whatsappNumber,
                        `Hello MAXX FITNESS, my primary goal is ${activeRecommendation.goal}. I would like to discuss training options.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-3.5 bg-[#1c1c20] border border-white/15 text-white text-xs font-semibold uppercase tracking-wider rounded hover:border-[#25D366]/60 transition-colors"
                    >
                      <MessageCircle className="w-4 h-4 text-[#25D366]" />
                      Ask on WhatsApp
                    </a>
                  </div>

                  <p className="text-[11px] text-[#7A7A82] mt-6 leading-relaxed">
                    Informational guidance only—not medical advice or a guaranteed outcome. Speak with gym trainers and consult a qualified professional for personalized fitness programming.
                  </p>
                </motion.div>
              </AnimatePresence>
            </KineticSpotlightCard>
          </div>
          </div>
        </ScrollSectionStage>
      </section>

      {/* SECTION 9: TRANSFORMATIONS & COMMUNITY STORIES */}
      <section id="community" className="relative py-24 px-6 lg:px-10 bg-[#0c0c0e]/30 border-t border-white/10">
        <ScrollSectionStage chapterNumber="09" chapterLabel="Member Community" revealVariant="orbit-right">
          <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-mono-tabular uppercase tracking-[0.22em] text-[#FF3038]">
                Member Community
              </p>
              <CinematicTextReveal variant="lateral-right">
                <h2 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-white mt-2 text-balance-head">
                  REAL DEDICATION. REAL COMMUNITY.
                </h2>
              </CinematicTextReveal>
            </div>
            {approvedStories.length > 1 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setStoryIndex(
                      (prev) => (prev - 1 + approvedStories.length) % approvedStories.length
                    )
                  }
                  aria-label="Previous transformation"
                  className="p-2.5 rounded border border-white/15 text-white hover:border-[#FF3038]"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setStoryIndex((prev) => (prev + 1) % approvedStories.length)}
                  aria-label="Next transformation"
                  className="p-2.5 rounded border border-white/15 text-white hover:border-[#FF3038]"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {activeStory ? (
            <KineticSpotlightCard
              maxTilt={3.5}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-[#141416]/94 border border-white/10 rounded-xl p-6 sm:p-8 items-center hover:border-[#FF3038]/50"
            >
              {(activeStory.beforeImageUrl || activeStory.afterImageUrl) && (
                <div className="relative z-10 lg:col-span-5">
                  <CinematicImageCurtain
                    direction="right"
                    parallax={false}
                    className="aspect-[4/3] rounded-lg bg-black border border-white/10"
                  >
                    <img
                      src={
                        showBeforePhoto && activeStory.beforeImageUrl
                          ? activeStory.beforeImageUrl
                          : activeStory.afterImageUrl || activeStory.beforeImageUrl
                      }
                      alt={`${activeStory.memberName} progress`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    {activeStory.beforeImageUrl && activeStory.afterImageUrl && (
                      <div className="absolute bottom-3 left-3 z-10 flex gap-1.5 bg-[#090909]/90 p-1 rounded border border-white/15">
                        <button
                          type="button"
                          onClick={() => setShowBeforePhoto(true)}
                          className={`px-2.5 py-1 text-xs rounded ${
                            showBeforePhoto ? 'bg-[#FF3038] text-white' : 'text-[#A5A5A5]'
                          }`}
                        >
                          Before
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowBeforePhoto(false)}
                          className={`px-2.5 py-1 text-xs rounded ${
                            !showBeforePhoto ? 'bg-[#FF3038] text-white' : 'text-[#A5A5A5]'
                          }`}
                        >
                          Progress
                        </button>
                      </div>
                    )}
                  </CinematicImageCurtain>
                </div>
              )}
              <div
                className={`relative z-10 ${
                  activeStory.beforeImageUrl || activeStory.afterImageUrl
                    ? 'lg:col-span-7'
                    : 'lg:col-span-12'
                }`}
              >
                <p className="text-xs font-mono-tabular uppercase tracking-wider text-[#FF3038]">
                  {activeStory.goal} · {activeStory.timeframe}
                </p>
                <h3 className="font-display text-3xl font-bold uppercase text-white mt-2">
                  {activeStory.memberName}
                </h3>
                <p className="text-base text-[#C5C5C5] leading-relaxed mt-4">
                  &ldquo;{activeStory.story}&rdquo;
                </p>
              </div>
            </KineticSpotlightCard>
          ) : (
            <KineticSpotlightCard
              maxTilt={4}
              className="bg-[#141416]/94 border border-white/10 rounded-xl p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-[#FF3038]/50"
            >
              <div className="relative z-10 max-w-2xl">
                <p className="font-display text-2xl sm:text-3xl font-bold uppercase text-white">
                  Share Your Progress With MAXX FITNESS
                </p>
                <p className="text-sm text-[#A5A5A5] leading-relaxed mt-2">
                  We never display fabricated testimonials or stock before/after claims. Approved member stories and fitness milestones are published only with explicit member consent through our Admin Dashboard.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onBookGoalConsultation('Start My Fitness Journey')}
                className="relative z-10 cta-sheen px-6 py-3.5 bg-[#FF3038] text-white text-xs font-semibold uppercase tracking-wider rounded hover:bg-[#e0242b] transition-colors shrink-0 self-start md:self-auto"
              >
                Start Your Story
              </button>
            </KineticSpotlightCard>
          )}
          </div>
        </ScrollSectionStage>
      </section>

      {/* SECTION 10: CUSTOMER REVIEWS */}
      <section id="reviews" className="relative py-24 px-6 lg:px-10 bg-[#090909]/26 border-t border-white/10">
        <ScrollSectionStage chapterNumber="10" chapterLabel="Community Reviews" revealVariant="filmstrip-unfold">
          <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-xs font-mono-tabular uppercase tracking-[0.22em] text-[#FF3038]">
                Community Feedback
              </p>
              <CinematicTextReveal variant="curtain-split">
                <h2 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-white mt-2 text-balance-head">
                  TRUSTED BY RAJENDRANAGAR.
                </h2>
              </CinematicTextReveal>
            </div>

            <KineticSpotlightCard
              maxTilt={4}
              className="flex flex-wrap items-center gap-5 bg-[#141416]/94 border border-white/10 rounded-xl px-6 py-4 hover:border-[#FF3038]/50"
            >
              <div>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className="w-4 h-4 text-[#FF3038] fill-[#FF3038]"
                    />
                  ))}
                </div>
                <p className="font-mono-tabular text-2xl font-bold text-white mt-1">
                  {siteContent.googleRating} / 5.0
                </p>
              </div>
              <div className="h-10 w-px bg-white/10" />
              <div>
                <p className="font-mono-tabular text-2xl font-bold text-white">
                  {siteContent.googleReviewCount}
                </p>
                <p className="text-xs text-[#A5A5A5]">Supplied Google Reviews</p>
              </div>
              <a
                href={siteContent.googleReviewsUrl || siteContent.mapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#1d1d22] border border-white/15 rounded text-xs font-semibold uppercase tracking-wider text-white hover:border-[#FF3038] transition-colors"
              >
                Read Google Reviews
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </KineticSpotlightCard>
          </div>

          <CinematicStaggerGrid
            stagger={0.09}
            variant="fan-out"
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {reviews.map((rev) => (
              <KineticSpotlightCard
                key={rev.id}
                className="bg-[#141416] border border-white/10 rounded-xl p-7 flex flex-col justify-between hover:border-[#FF3038]/50"
              >
                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: Math.min(5, Math.max(1, rev.rating)) }).map(
                        (_, i) => (
                          <Star
                            key={i}
                            className="w-3.5 h-3.5 text-[#FF3038] fill-[#FF3038]"
                          />
                        )
                      )}
                    </div>
                    <Quote className="w-4 h-4 text-white/20" />
                  </div>
                  <p className="text-xs font-mono-tabular uppercase tracking-wider text-[#C5C5C5]">
                    {rev.theme}
                  </p>
                  <p className="text-base text-white leading-relaxed mt-3">
                    &ldquo;{rev.snippet}&rdquo;
                  </p>
                </div>

                <div className="relative z-10 mt-6 pt-4 border-t border-white/5 flex items-center justify-between text-xs text-[#A5A5A5]">
                  <span>{rev.authorLabel}</span>
                  <span className="font-mono-tabular">{rev.source}</span>
                </div>
              </KineticSpotlightCard>
            ))}
          </CinematicStaggerGrid>
          </div>
        </ScrollSectionStage>
      </section>
    </>
  );
};


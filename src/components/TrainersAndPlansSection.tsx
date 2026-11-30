import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  Check,
  Columns3,
  MessageCircle,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { buildWhatsAppUrl } from '../lib/maps';
import type { MembershipPlan, SiteContent, TrainerProfile } from '../types/gym';
import {
  CinematicStaggerGrid,
  CinematicTextReveal,
  KineticSpotlightCard,
  ScrollSectionStage,
} from './CinematicMotion';

interface TrainersAndPlansSectionProps {
  trainers: TrainerProfile[];
  plans: MembershipPlan[];
  siteContent: SiteContent;
  onSelectPlanForEnquiry: (planName: string) => void;
  onRequestCoachingEnquiry: () => void;
}

export const TrainersAndPlansSection: React.FC<TrainersAndPlansSectionProps> = ({
  trainers,
  plans,
  siteContent,
  onSelectPlanForEnquiry,
  onRequestCoachingEnquiry,
}) => {
  const [selectedTrainer, setSelectedTrainer] = useState<TrainerProfile | null>(null);
  const [compareOpen, setCompareOpen] = useState(false);

  const approvedTrainers = useMemo(
    () => trainers.filter((t) => t.isApproved === true),
    [trainers]
  );

  const activePlans = useMemo(
    () => plans.filter((p) => p.active !== false),
    [plans]
  );

  const allUniqueFeatures = useMemo(() => {
    const set = new Set<string>();
    activePlans.forEach((p) => p.features.forEach((f) => set.add(f)));
    return Array.from(set);
  }, [activePlans]);

  return (
    <>
      {/* SECTION 6: MEET OUR TRAINERS (STRICT MANAGEMENT-APPROVED PUBLISHING) */}
      <section id="trainers" className="relative py-24 px-6 lg:px-10 bg-[#090909]/26 border-t border-white/10">
        <ScrollSectionStage chapterNumber="06" chapterLabel="Coaching Team" revealVariant="curtain-part">
          <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-xs font-mono-tabular uppercase tracking-[0.22em] text-[#FF3038]">
                Coaching Team
              </p>
              <CinematicTextReveal variant="curtain-split">
                <h2 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-white mt-2 text-balance-head">
                  SUPPORTIVE COACHING & GUIDANCE.
                </h2>
              </CinematicTextReveal>
            </div>
            <p className="text-sm text-[#A5A5A5] max-w-md">
              Member guidance is anchored by supportive floor trainers. Verified individual coach profiles are published only upon management approval.
            </p>
          </div>

          {approvedTrainers.length > 0 ? (
            <CinematicStaggerGrid
              stagger={0.08}
              variant="cascade-drop"
              className="flex gap-6 overflow-x-auto pb-4 snap-x snap-mandatory"
            >
              {approvedTrainers.map((trainer) => (
                <KineticSpotlightCard
                  key={trainer.id}
                  onClick={() => setSelectedTrainer(trainer)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedTrainer(trainer);
                    }
                  }}
                  className="snap-start shrink-0 w-72 sm:w-80 bg-[#141416] border border-white/10 rounded-xl overflow-hidden hover:border-[#FF3038]/60 cursor-pointer group"
                >
                  <div className="relative h-64 bg-[#1a1a1f] overflow-hidden">
                    {trainer.photoUrl ? (
                      <img
                        src={trainer.photoUrl}
                        alt={trainer.name}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-[#A5A5A5] p-6 text-center">
                        <UserCheck className="w-10 h-10 text-[#FF3038] mb-2" />
                        <span className="text-xs font-mono-tabular uppercase">
                          Coach Portrait Pending Upload
                        </span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#141416] via-transparent to-transparent" />
                  </div>
                  <div className="relative z-10 p-6">
                    <p className="text-xs font-mono-tabular uppercase tracking-wider text-[#FF3038]">
                      {trainer.role}
                    </p>
                    <h3 className="font-display text-2xl font-bold uppercase tracking-wide text-white mt-1">
                      {trainer.name}
                    </h3>
                    <p className="text-xs text-[#C5C5C5] mt-2">{trainer.specialization}</p>
                    <p className="text-xs font-mono-tabular text-[#A5A5A5] mt-1">
                      {trainer.experience}
                    </p>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-white mt-4 group-hover:text-[#FF3038] transition-colors">
                      View Profile <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </KineticSpotlightCard>
              ))}
            </CinematicStaggerGrid>
          ) : (
            <KineticSpotlightCard
              maxTilt={4.5}
              className="rounded-xl bg-[#131315]/94 border border-white/10 p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 hover:border-[#FF3038]/50"
            >
              <div className="relative z-10 max-w-2xl">
                <div className="inline-flex items-center gap-2 text-xs font-mono-tabular uppercase tracking-wider text-[#C5C5C5] mb-3">
                  <ShieldCheck className="w-4 h-4 text-[#FF3038]" />
                  Management-Verified Profiles
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-wide text-white">
                  Coaching Profiles Published Upon Management Confirmation
                </h3>
                <p className="text-sm text-[#A5A5A5] leading-relaxed mt-2">
                  To keep trainer names, specialties, and photographs accurate and authorized, individual profiles are added directly by MAXX FITNESS management via the Admin Dashboard. Connect with our team in person or on WhatsApp to ask about floor coaching timings.
                </p>
              </div>
              <div className="relative z-10 flex flex-wrap gap-3 shrink-0">
                <button
                  type="button"
                  onClick={onRequestCoachingEnquiry}
                  className="cta-sheen px-5 py-3 bg-[#FF3038] text-white text-xs font-semibold uppercase tracking-wider rounded hover:bg-[#e0242b] transition-colors whitespace-nowrap"
                >
                  Ask About Coaching
                </button>
                <a
                  href={buildWhatsAppUrl(
                    siteContent.whatsappNumber,
                    'Hello MAXX FITNESS, I would like to ask about trainer availability and coaching hours.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 bg-[#1c1c20] border border-white/15 text-white text-xs font-semibold uppercase tracking-wider rounded hover:border-[#25D366]/60 transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 text-[#25D366]" />
                  WhatsApp Desk
                </a>
              </div>
            </KineticSpotlightCard>
          )}
          </div>
        </ScrollSectionStage>
      </section>

      {/* SECTION 7: MEMBERSHIP PLANS */}
      <section id="plans" className="relative py-24 px-6 lg:px-10 bg-[#0c0c0e]/30 border-t border-white/10">
        <ScrollSectionStage chapterNumber="07" chapterLabel="Membership Options" revealVariant="vault-rise">
          <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-xs font-mono-tabular uppercase tracking-[0.22em] text-[#FF3038]">
                Membership Options
              </p>
              <CinematicTextReveal variant="flip-up">
                <h2 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-white mt-2 text-balance-head">
                  PLANS BUILT FOR CONSISTENCY.
                </h2>
              </CinematicTextReveal>
              <p className="text-sm text-[#A5A5A5] mt-3">
                Explore membership durations tailored to your schedule. Contact reception or enquire below for current approved pricing.
              </p>
            </div>

            {activePlans.length > 1 && (
              <button
                type="button"
                onClick={() => setCompareOpen((v) => !v)}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#16161a] border border-white/15 text-white text-xs font-semibold uppercase tracking-wider rounded hover:border-[#FF3038] transition-colors self-start md:self-auto whitespace-nowrap"
              >
                <Columns3 className="w-4 h-4 text-[#FF3038]" />
                {compareOpen ? 'Hide Comparison' : 'Compare Plans'}
              </button>
            )}
          </div>

          <CinematicStaggerGrid
            stagger={0.08}
            variant="vault-pop"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {activePlans.map((plan) => (
              <KineticSpotlightCard
                key={plan.id}
                className={`rounded-xl p-7 flex flex-col justify-between ${
                  plan.isPopular
                    ? 'bg-[#171416] border border-[#FF3038] shadow-[0_0_40px_-14px_rgba(255,48,56,0.5)]'
                    : 'bg-[#141416] border border-white/10 hover:border-white/30'
                }`}
              >
                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono-tabular uppercase tracking-wider text-[#A5A5A5]">
                      {plan.duration}
                    </span>
                    {plan.isPopular && (
                      <span className="text-[11px] font-mono-tabular uppercase tracking-wider text-[#FF3038] font-semibold">
                        Most Popular
                      </span>
                    )}
                  </div>

                  <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-wide text-white mt-2">
                    {plan.name}
                  </h3>

                  <p className="font-mono-tabular text-xl font-bold text-white mt-4 pb-5 border-b border-white/10">
                    {plan.priceLabel || 'Contact for Pricing'}
                  </p>

                  <ul className="mt-5 space-y-2.5">
                    {plan.features.map((feat, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-[#C5C5C5]">
                        <Check className="w-4 h-4 text-[#FF3038] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  {plan.conditions && (
                    <p className="text-xs text-[#A5A5A5] mt-5 pt-4 border-t border-white/5 leading-relaxed">
                      {plan.conditions}
                    </p>
                  )}
                </div>

                <div className="relative z-10 mt-7 flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => onSelectPlanForEnquiry(plan.name)}
                    className={`cta-sheen w-full py-3 px-4 text-xs font-semibold uppercase tracking-wider rounded transition-colors ${
                      plan.isPopular
                        ? 'bg-[#FF3038] text-white hover:bg-[#e0242b]'
                        : 'bg-[#1e1e23] text-white border border-white/15 hover:bg-[#FF3038] hover:border-[#FF3038]'
                    }`}
                  >
                    Join Now / Enquire
                  </button>
                  <a
                    href={buildWhatsAppUrl(
                      siteContent.whatsappNumber,
                      `Hello MAXX FITNESS, I would like pricing and joining details for the ${plan.name} (${plan.duration}) plan.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 px-4 text-center text-xs font-semibold uppercase tracking-wider text-[#C5C5C5] hover:text-white transition-colors"
                  >
                    Ask via WhatsApp
                  </a>
                </div>
              </KineticSpotlightCard>
            ))}
          </CinematicStaggerGrid>

          {/* Interactive Comparison Matrix Drawer */}
          <AnimatePresence>
            {compareOpen && activePlans.length > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden mt-8"
              >
                <div className="rounded-xl bg-[#131315] border border-white/10 p-6 overflow-x-auto">
                  <h3 className="font-display text-xl font-bold uppercase tracking-wide text-white mb-4">
                    Membership Feature Comparison
                  </h3>
                  <table className="w-full text-left border-collapse min-w-[680px]">
                    <thead>
                      <tr className="border-b border-white/10 text-xs font-mono-tabular uppercase text-[#A5A5A5]">
                        <th className="py-3 pr-4">Included Feature</th>
                        {activePlans.map((p) => (
                          <th key={p.id} className="py-3 px-4 text-white">
                            {p.name}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="text-xs text-[#C5C5C5]">
                      <tr className="border-b border-white/5">
                        <td className="py-3 pr-4 text-[#A5A5A5]">Duration</td>
                        {activePlans.map((p) => (
                          <td key={p.id} className="py-3 px-4 font-mono-tabular">
                            {p.duration}
                          </td>
                        ))}
                      </tr>
                      <tr className="border-b border-white/5">
                        <td className="py-3 pr-4 text-[#A5A5A5]">Rate Status</td>
                        {activePlans.map((p) => (
                          <td key={p.id} className="py-3 px-4 font-mono-tabular text-white">
                            {p.priceLabel}
                          </td>
                        ))}
                      </tr>
                      {allUniqueFeatures.map((feat) => (
                        <tr key={feat} className="border-b border-white/5 last:border-b-0">
                          <td className="py-3 pr-4">{feat}</td>
                          {activePlans.map((p) => (
                            <td key={p.id} className="py-3 px-4">
                              {p.features.includes(feat) ? (
                                <Check className="w-4 h-4 text-[#FF3038]" />
                              ) : (
                                <span className="text-[#555]">—</span>
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          </div>
        </ScrollSectionStage>
      </section>

      {/* TRAINER PROFILE MODAL */}
      <AnimatePresence>
        {selectedTrainer && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
            onClick={() => setSelectedTrainer(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-lg w-full bg-[#131316] border border-white/15 rounded-xl overflow-hidden"
            >
              {selectedTrainer.photoUrl && (
                <div className="h-64 bg-black">
                  <img
                    src={selectedTrainer.photoUrl}
                    alt={selectedTrainer.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-mono-tabular uppercase tracking-wider text-[#FF3038]">
                      {selectedTrainer.role}
                    </p>
                    <h3 className="font-display text-3xl font-bold uppercase text-white mt-1">
                      {selectedTrainer.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedTrainer(null)}
                    aria-label="Close trainer profile"
                    className="p-2 rounded text-[#A5A5A5] hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <p className="text-xs font-mono-tabular text-[#C5C5C5] mt-3">
                  Focus: {selectedTrainer.specialization} · {selectedTrainer.experience}
                </p>
                <p className="text-sm text-[#A5A5A5] leading-relaxed mt-4">
                  {selectedTrainer.bio}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTrainer(null);
                    onRequestCoachingEnquiry();
                  }}
                  className="w-full mt-6 py-3 bg-[#FF3038] text-white text-xs font-semibold uppercase tracking-wider rounded hover:bg-[#e0242b] transition-colors"
                >
                  Request Coaching Consultation
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

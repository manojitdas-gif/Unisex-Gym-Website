import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUp,
  CheckCircle2,
  Facebook,
  Instagram,
  Loader2,
  Lock,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  X,
} from 'lucide-react';
import { GYM_IMAGES } from '../data/defaultGymData';
import { buildWhatsAppUrl, GYM_CONTACT } from '../lib/maps';
import { submitVisitEnquiry } from '../services/gymFirestore';
import type { EnquirySource, SiteContent } from '../types/gym';
import {
  CinematicTextReveal,
  KineticSpotlightCard,
  ScrollSectionStage,
} from './CinematicMotion';

gsap.registerPlugin(ScrollTrigger);

interface VisitBookingAndFooterProps {
  siteContent: SiteContent;
  prefilledGoal: string;
  prefilledSource: EnquirySource;
  onOpenAdmin: () => void;
  onOpenLiftGame: () => void;
}

const GOAL_OPTIONS = [
  'Build Muscle',
  'Lose Weight',
  'Improve Strength',
  'Improve Endurance',
  'Stay Fit',
  'Start My Fitness Journey',
  'Monthly Membership',
  'Quarterly Membership',
  'Half-Yearly Membership',
  'Annual Membership',
  'Personal Training',
];

const TIME_SLOTS = [
  'Morning (6:00 AM – 10:00 AM)',
  'Midday (10:00 AM – 4:00 PM)',
  'Evening (4:00 PM – 8:00 PM)',
  'Late Evening (8:00 PM – 11:00 PM)',
];

export const VisitBookingAndFooter: React.FC<VisitBookingAndFooterProps> = ({
  siteContent,
  prefilledGoal,
  prefilledSource,
  onOpenAdmin,
  onOpenLiftGame,
}) => {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [goal, setGoal] = useState(prefilledGoal || 'Start My Fitness Journey');
  const [preferredDate, setPreferredDate] = useState(() => {
    const tomorrow = new Date(Date.now() + 86400000);
    return tomorrow.toISOString().split('T')[0];
  });
  const [preferredTime, setPreferredTime] = useState(TIME_SLOTS[2]);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const [waMenuOpen, setWaMenuOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const ctaSectionRef = useRef<HTMLElement>(null);
  const ctaImgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (prefilledGoal) {
      setGoal(prefilledGoal);
    }
  }, [prefilledGoal]);

  useEffect(() => {
    const sec = ctaSectionRef.current;
    const img = ctaImgRef.current;
    if (!sec || !img) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        img,
        { scale: 1.14, yPercent: -6 },
        {
          scale: 1,
          yPercent: 6,
          ease: 'none',
          scrollTrigger: {
            trigger: sec,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.7,
          },
        }
      );
    }, sec);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    let lastPct = -1;
    const onScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct =
        docHeight <= 0
          ? 0
          : Math.round(Math.min(1, Math.max(0, window.scrollY / docHeight)) * 100) / 100;
      if (pct !== lastPct) {
        lastPct = pct;
        setScrollPct(pct);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitting(true);
    try {
      const id = await submitVisitEnquiry({
        fullName,
        phone,
        email: email || undefined,
        goal,
        preferredDate,
        preferredTime,
        message: message || undefined,
        source: prefilledSource || 'visit_form',
      });
      setSubmittedRef(id);
      setFullName('');
      setPhone('');
      setEmail('');
      setMessage('');
    } catch (err) {
      const raw = err instanceof Error ? err.message : 'Unable to submit enquiry right now.';
      try {
        const parsed = JSON.parse(raw);
        setSubmitError(parsed.error || raw);
      } catch {
        setSubmitError(raw);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const ringRadius = 18;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - scrollPct);

  return (
    <>
      {/* SECTION 12: VISIT BOOKING & MEMBERSHIP ENQUIRY FORM */}
      <section id="visit" className="relative py-24 px-6 lg:px-10 bg-[#090909]/26 border-t border-white/10">
        <ScrollSectionStage chapterNumber="12" chapterLabel="Book Your Visit" revealVariant="portal-threshold">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs font-mono-tabular uppercase tracking-[0.22em] text-[#FF3038]">
                {siteContent.freeTrialEnabled && siteContent.freeTrialLabel
                  ? siteContent.freeTrialLabel
                  : 'Gym Visit & Membership Enquiry'}
              </p>
              <CinematicTextReveal variant="lateral-left">
                <h2 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-white mt-2 text-balance-head">
                  YOUR FIRST STEP STARTS HERE.
                </h2>
              </CinematicTextReveal>
              <p className="text-base text-[#A5A5A5] leading-relaxed mt-4">
                Reserve a guided floor walkthrough, check current membership rates, or ask our team about training schedules in Rajendranagar Mandal.
              </p>
            </div>

            <KineticSpotlightCard
              maxTilt={4.5}
              className="bg-[#141416]/94 border border-white/10 rounded-xl p-6 space-y-4 hover:border-[#FF3038]/50"
            >
              <div className="relative z-10 flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#FF3038] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-white">
                    Gym Address
                  </p>
                  <p className="text-sm text-[#A5A5A5] mt-1">{siteContent.address}</p>
                </div>
              </div>
              <div className="relative z-10 flex items-start gap-3 pt-4 border-t border-white/10">
                <Phone className="w-5 h-5 text-[#FF3038] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-white">
                    Direct Front Desk
                  </p>
                  <a
                    href={`tel:${siteContent.phone.replace(/\s+/g, '')}`}
                    className="text-sm font-mono-tabular text-[#C5C5C5] hover:text-white mt-1 inline-block"
                  >
                    {siteContent.phone}
                  </a>
                </div>
              </div>
            </KineticSpotlightCard>
          </div>

          <KineticSpotlightCard
            maxTilt={2.2}
            className="lg:col-span-7 bg-[#141416]/94 border border-white/10 rounded-xl p-6 sm:p-8 hover:border-[#FF3038]/40"
          >
            <div className="relative z-10">
            {submittedRef ? (
              <div className="py-10 text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                <h3 className="font-display text-3xl font-bold uppercase text-white">
                  Visit Enquiry Received
                </h3>
                <p className="text-sm text-[#C5C5C5] max-w-md mx-auto leading-relaxed">
                  Thank you! Your request has been logged with MAXX FITNESS management. Our desk will reach out shortly.
                </p>
                <p className="text-xs font-mono-tabular text-[#A5A5A5]">
                  Reference ID: {submittedRef}
                </p>
                <div className="pt-4 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSubmittedRef(null)}
                    className="px-5 py-2.5 bg-[#1e1e24] border border-white/15 text-white text-xs font-semibold uppercase tracking-wider rounded hover:border-[#FF3038]"
                  >
                    Submit Another Enquiry
                  </button>
                  <a
                    href={buildWhatsAppUrl(
                      siteContent.whatsappNumber,
                      `Hello MAXX FITNESS, I just submitted a visit enquiry (Ref: ${submittedRef}) for ${goal}.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#FF3038] text-white text-xs font-semibold uppercase tracking-wider rounded hover:bg-[#e0242b]"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Message on WhatsApp
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="enquiry-name"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#C5C5C5] mb-2"
                    >
                      Full Name *
                    </label>
                    <input
                      id="enquiry-name"
                      type="text"
                      required
                      minLength={2}
                      maxLength={100}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full px-4 py-3 rounded-lg bg-[#0b0b0d] border border-white/15 text-sm text-white placeholder:text-[#666] focus:outline-none focus:border-[#FF3038]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="enquiry-phone"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#C5C5C5] mb-2"
                    >
                      Phone / WhatsApp Number *
                    </label>
                    <input
                      id="enquiry-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98XXX XXXXX"
                      className="w-full px-4 py-3 rounded-lg bg-[#0b0b0d] border border-white/15 text-sm text-white placeholder:text-[#666] focus:outline-none focus:border-[#FF3038]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="enquiry-email"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#C5C5C5] mb-2"
                    >
                      Email Address (Optional)
                    </label>
                    <input
                      id="enquiry-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-4 py-3 rounded-lg bg-[#0b0b0d] border border-white/15 text-sm text-white placeholder:text-[#666] focus:outline-none focus:border-[#FF3038]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="enquiry-goal"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#C5C5C5] mb-2"
                    >
                      Fitness Goal / Interest *
                    </label>
                    <select
                      id="enquiry-goal"
                      value={goal}
                      onChange={(e) => setGoal(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg bg-[#0b0b0d] border border-white/15 text-sm text-white focus:outline-none focus:border-[#FF3038]"
                    >
                      {GOAL_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                      {!GOAL_OPTIONS.includes(goal) && <option value={goal}>{goal}</option>}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="enquiry-date"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#C5C5C5] mb-2"
                    >
                      Preferred Visit Date *
                    </label>
                    <input
                      id="enquiry-date"
                      type="date"
                      required
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg bg-[#0b0b0d] border border-white/15 text-sm text-white focus:outline-none focus:border-[#FF3038]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="enquiry-time"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#C5C5C5] mb-2"
                    >
                      Preferred Time Window *
                    </label>
                    <select
                      id="enquiry-time"
                      value={preferredTime}
                      onChange={(e) => setPreferredTime(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg bg-[#0b0b0d] border border-white/15 text-sm text-white focus:outline-none focus:border-[#FF3038]"
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="enquiry-msg"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#C5C5C5] mb-2"
                  >
                    Questions or Notes (Optional)
                  </label>
                  <textarea
                    id="enquiry-msg"
                    rows={3}
                    maxLength={1000}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your training background, preferred workout hours, or questions about memberships."
                    className="w-full px-4 py-3 rounded-lg bg-[#0b0b0d] border border-white/15 text-sm text-white placeholder:text-[#666] focus:outline-none focus:border-[#FF3038]"
                  />
                </div>

                {submitError && (
                  <p className="text-xs text-[#FF3038] bg-[#FF3038]/10 border border-[#FF3038]/30 px-4 py-2.5 rounded">
                    {submitError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="cta-sheen w-full py-4 px-6 bg-[#FF3038] text-white text-xs sm:text-sm font-semibold uppercase tracking-wider rounded hover:bg-[#e0242b] disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Submitting Enquiry...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      BOOK MY GYM VISIT
                    </>
                  )}
                </button>
              </form>
            )}
            </div>
          </KineticSpotlightCard>
          </div>
        </ScrollSectionStage>
      </section>

      {/* SECTION 13: HIGH-IMPACT CONVERSION CTA */}
      <section
        id="cta"
        ref={ctaSectionRef}
        className="relative py-28 px-6 lg:px-10 overflow-hidden bg-[#090909]/28 border-t border-white/10"
      >
        <img
          ref={ctaImgRef}
          src={GYM_IMAGES.ctaFocus}
          alt="Focused athlete training inside MAXX FITNESS UNISEX GYM"
          referrerPolicy="no-referrer"
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover opacity-22 will-change-transform"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#090909]/80 via-[#090909]/45 to-[#090909]/80"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-1/2 -translate-y-1/2 mx-auto w-[480px] h-[260px] rounded-full bg-[#FF3038]/18 blur-[120px] pointer-events-none"
        />

        <ScrollSectionStage chapterNumber="13" chapterLabel="Start Transforming" revealVariant="finale-convergence">
          <div className="max-w-4xl mx-auto text-center rounded-2xl py-8 px-4 bg-[radial-gradient(ellipse_at_center,rgba(9,9,9,0.72)_0%,transparent_75%)]">
            <p className="text-xs font-mono-tabular uppercase tracking-[0.24em] text-[#FF3038]">
              Rajendranagar Mandal · Open Until 11:00 PM
            </p>
            <CinematicTextReveal variant="aperture-zoom">
              <h2 className="font-display text-4xl sm:text-6xl font-bold uppercase tracking-tight text-white mt-3 text-balance-head">
                STOP WAITING. START TRANSFORMING.
              </h2>
            </CinematicTextReveal>
            <p className="text-base sm:text-lg text-[#C5C5C5] max-w-2xl mx-auto mt-4 leading-relaxed">
              Step onto a clean, spacious, welcoming unisex training floor designed to keep you consistent every week.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => scrollToSection('visit')}
                className="cta-sheen px-7 py-4 bg-[#FF3038] text-white text-xs sm:text-sm font-semibold uppercase tracking-wider rounded hover:bg-[#e0242b] transition-colors"
              >
                JOIN MAXX FITNESS
              </button>
              <button
                type="button"
                onClick={onOpenLiftGame}
                className="px-7 py-4 bg-[#171717]/90 border border-white/20 text-white text-xs sm:text-sm font-semibold uppercase tracking-wider rounded hover:border-[#FF3038] transition-colors"
              >
                PLAY 3D LIFT CHALLENGE
              </button>
            </div>
          </div>
        </ScrollSectionStage>
      </section>

      {/* SECTION 14: PREMIUM FOOTER */}
      <footer className="relative z-10 bg-[#060607] border-t border-white/10 pt-16 pb-20 sm:pb-12 px-6 lg:px-10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          <div>
            <p className="font-display text-2xl font-bold tracking-[0.08em] uppercase text-white">
              MAXX FITNESS
            </p>
            <p className="text-xs font-mono-tabular uppercase tracking-wider text-[#FF3038] mt-1">
              Unisex Gym · Women-Owned · LGBTQ+ Friendly
            </p>
            <p className="text-sm text-[#A5A5A5] leading-relaxed mt-4">
              Clean, spacious, well-maintained training environment in Rajendranagar Mandal, Hyderabad.
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
              Quick Navigation
            </p>
            <ul className="space-y-2.5 text-sm text-[#A5A5A5]">
              {[
                { id: 'about', label: 'About Us' },
                { id: 'facility', label: 'Facility & 3D Studio' },
                { id: 'programs', label: 'Fitness Programs' },
                { id: 'plans', label: 'Membership Plans' },
                { id: 'location', label: 'Location & Hours' },
                { id: 'visit', label: 'Book a Visit' },
              ].map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => scrollToSection(link.id)}
                    className="hover:text-white transition-colors"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
              Training Focus
            </p>
            <ul className="space-y-2.5 text-sm text-[#A5A5A5]">
              <li>Strength Training</li>
              <li>Weight Management</li>
              <li>Muscle Building</li>
              <li>General Fitness</li>
              <li>Cardio Conditioning</li>
              <li>Personal Training Inquiries</li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
              Visit & Connect
            </p>
            <p className="text-sm text-[#A5A5A5] leading-relaxed">{siteContent.address}</p>
            <p className="text-xs font-mono-tabular text-[#C5C5C5] mt-2">
              Plus Code: {siteContent.plusCode}
            </p>
            <p className="text-sm font-mono-tabular text-white mt-3">{siteContent.phone}</p>
            <p className="text-xs text-[#A5A5A5] mt-1">{siteContent.closingTimeLabel}</p>

            <div className="flex items-center gap-3 mt-5">
              {siteContent.instagramUrl && (
                <a
                  href={siteContent.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="p-2 rounded bg-[#141416] border border-white/10 text-[#C5C5C5] hover:text-white hover:border-[#FF3038]"
                >
                  <Instagram className="w-4 h-4" />
                </a>
              )}
              {siteContent.facebookUrl && (
                <a
                  href={siteContent.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="p-2 rounded bg-[#141416] border border-white/10 text-[#C5C5C5] hover:text-white hover:border-[#FF3038]"
                >
                  <Facebook className="w-4 h-4" />
                </a>
              )}
              <a
                href={buildWhatsAppUrl(
                  siteContent.whatsappNumber,
                  'Hello MAXX FITNESS, I would like to know more about joining the gym.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="p-2 rounded bg-[#141416] border border-white/10 text-[#25D366] hover:border-[#25D366]"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
              <a
                href={siteContent.mapsDirectionsUrl || GYM_CONTACT.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Google Maps"
                className="p-2 rounded bg-[#141416] border border-white/10 text-[#C5C5C5] hover:text-white hover:border-[#FF3038]"
              >
                <MapPin className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#7A7A82]">
          <p>
            &copy; {new Date().getFullYear()} {siteContent.businessName}. All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setPrivacyOpen(true)}
              className="hover:text-white transition-colors"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 text-[#A5A5A5] hover:text-white transition-colors"
            >
              <Lock className="w-3.5 h-3.5" />
              Admin Portal
            </button>
          </div>
        </div>
      </footer>

      {/* FLOATING DESKTOP WHATSAPP WIDGET & BACK-TO-TOP PROGRESS RING */}
      <div className="hidden sm:flex fixed bottom-6 right-6 z-40 flex-col items-end gap-3">
        <AnimatePresence>
          {waMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              className="w-64 bg-[#141416] border border-white/15 rounded-xl p-4 shadow-2xl space-y-2"
            >
              <div className="flex items-center justify-between pb-2 border-b border-white/10">
                <span className="text-xs font-semibold uppercase tracking-wider text-white">
                  WhatsApp Concierge
                </span>
                <button
                  type="button"
                  onClick={() => setWaMenuOpen(false)}
                  aria-label="Close WhatsApp menu"
                  className="text-[#A5A5A5] hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {[
                {
                  label: 'Membership Pricing Enquiry',
                  msg: 'Hello MAXX FITNESS, I would like to know about current membership options.',
                },
                {
                  label: 'Schedule a Gym Visit',
                  msg: 'Hello MAXX FITNESS, I would like to schedule a visit to see the gym floor.',
                },
                {
                  label: 'Personal Training Info',
                  msg: 'Hello MAXX FITNESS, please share details on personal training availability.',
                },
              ].map((opt) => (
                <a
                  key={opt.label}
                  href={buildWhatsAppUrl(siteContent.whatsappNumber, opt.msg)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block px-3 py-2 rounded bg-[#1b1b1f] hover:bg-[#25D366]/15 border border-white/5 hover:border-[#25D366]/40 text-xs text-[#C5C5C5] hover:text-white transition-colors"
                >
                  {opt.label}
                </a>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center gap-3">
          {scrollPct > 0.12 && (
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label="Back to top"
              className="relative w-11 h-11 rounded-full bg-[#141416] border border-white/15 flex items-center justify-center text-white hover:border-[#FF3038] transition-colors"
            >
              <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 44 44">
                <circle
                  cx="22"
                  cy="22"
                  r={ringRadius}
                  fill="none"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="2"
                />
                <circle
                  cx="22"
                  cy="22"
                  r={ringRadius}
                  fill="none"
                  stroke="#FF3038"
                  strokeWidth="2"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                />
              </svg>
              <ArrowUp className="w-4 h-4 relative z-10" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setWaMenuOpen((v) => !v)}
            aria-label="WhatsApp enquiry options"
            className="h-12 px-4 rounded-full bg-[#25D366] text-[#090909] font-semibold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg hover:brightness-105 transition-all"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp</span>
          </button>
        </div>
      </div>

      {/* COMPACT MOBILE BOTTOM ACTION BAR (h-12 so sticky total stays <= 15% mobile height) */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 h-12 bg-[#0e0e10]/95 border-t border-white/10 grid grid-cols-2">
        <a
          href={`tel:${siteContent.phone.replace(/\s+/g, '')}`}
          className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-wider text-white border-r border-white/10"
        >
          <Phone className="w-3.5 h-3.5 text-[#FF3038]" />
          Call Gym
        </a>
        <a
          href={buildWhatsAppUrl(
            siteContent.whatsappNumber,
            'Hello MAXX FITNESS, I would like to enquire about gym memberships.'
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-wider text-white"
        >
          <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
          WhatsApp
        </a>
      </div>

      {/* PRIVACY POLICY MODAL */}
      <AnimatePresence>
        {privacyOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
            onClick={() => setPrivacyOpen(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-lg w-full bg-[#131316] border border-white/15 rounded-xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-2xl font-bold uppercase text-white">
                  Privacy Policy
                </h3>
                <button
                  type="button"
                  onClick={() => setPrivacyOpen(false)}
                  aria-label="Close privacy policy"
                  className="p-1.5 text-[#A5A5A5] hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-sm text-[#A5A5A5] leading-relaxed">
                {siteContent.businessName} collects visit and membership enquiry details (name, phone number, optional email, fitness goal, and preferred visit time) solely to respond to your request and coordinate your gym tour or membership onboarding.
              </p>
              <p className="text-sm text-[#A5A5A5] leading-relaxed">
                Submitted enquiry records are restricted to authorized gym management and are never sold or shared with unrelated third-party marketers. To update or remove your enquiry details, contact {siteContent.phone}.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { BrandAndWhySections } from './components/BrandAndWhySections';
import { JourneyActDivider, JourneyProgressRail } from './components/CinematicMotion';
import { FacilityAndProgramsSection } from './components/FacilityAndProgramsSection';
import { GoalSelectorTransformationsReviews } from './components/GoalSelectorTransformationsReviews';
import { HeroSection } from './components/HeroSection';
import { LocationMapSection } from './components/LocationMapSection';
import { MagneticCursor } from './components/MagneticCursor';
import { Navbar } from './components/Navbar';
import { Preloader } from './components/Preloader';
import { SectionAtmosphereBackdrop } from './components/SectionAtmosphereBackdrop';
import { ScrollJourney3DCanvas } from './components/three/ScrollJourney3DCanvas';
import { TrainersAndPlansSection } from './components/TrainersAndPlansSection';
import { VisitBookingAndFooter } from './components/VisitBookingAndFooter';
import type { SectionDetailState } from './lib/sectionAtmosphere';

const AdminDashboard = lazy(() =>
  import('./components/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);
const MaxxLiftGameModal = lazy(() =>
  import('./components/three/MaxxLiftGameModal').then((m) => ({ default: m.MaxxLiftGameModal }))
);
import {
  DEFAULT_GALLERY,
  DEFAULT_PLANS,
  DEFAULT_PROGRAMS,
  DEFAULT_REVIEWS,
  DEFAULT_SITE_CONTENT,
  DEFAULT_TRAINERS,
  DEFAULT_TRANSFORMATIONS,
} from './data/defaultGymData';
import {
  subscribeCollectionOrdered,
  subscribeSiteContent,
} from './services/gymFirestore';
import type {
  CustomerReview,
  EnquirySource,
  FitnessProgram,
  GalleryMedia,
  MembershipPlan,
  SiteContent,
  TrainerProfile,
  TransformationStory,
} from './types/gym';

gsap.registerPlugin(ScrollTrigger);

const TRACKED_SECTIONS = [
  'hero',
  'about',
  'why',
  'facility',
  'programs',
  'trainers',
  'plans',
  'goals',
  'community',
  'reviews',
  'location',
  'visit',
  'cta',
];

export default function App() {
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [heroIntroReady, setHeroIntroReady] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');
  const [adminOpen, setAdminOpen] = useState(() => window.location.hash === '#admin');
  const [liftGameOpen, setLiftGameOpen] = useState(false);
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  // Real-time Firestore state with verified fallback defaults
  const [siteContent, setSiteContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [hasDbContent, setHasDbContent] = useState(false);
  const [programs, setPrograms] = useState<FitnessProgram[]>(DEFAULT_PROGRAMS);
  const [plans, setPlans] = useState<MembershipPlan[]>(DEFAULT_PLANS);
  const [trainers, setTrainers] = useState<TrainerProfile[]>(DEFAULT_TRAINERS);
  const [gallery, setGallery] = useState<GalleryMedia[]>(DEFAULT_GALLERY);
  const [reviews, setReviews] = useState<CustomerReview[]>(DEFAULT_REVIEWS);
  const [transformations, setTransformations] = useState<TransformationStory[]>(
    DEFAULT_TRANSFORMATIONS
  );

  // Enquiry prefill context
  const [prefilledGoal, setPrefilledGoal] = useState('Start My Fitness Journey');
  const [prefilledSource, setPrefilledSource] = useState<EnquirySource>('visit_form');
  const [sectionDetails, setSectionDetails] = useState<SectionDetailState>({
    selectedGoal: 'Build Muscle',
    facilityTab: 'gallery',
    facilityCategory: 'All',
  });

  const scrollProgressRef = useRef(0);
  const topProgressRef = useRef<HTMLDivElement>(null);

  const handleRevealHero = useCallback(() => {
    setHeroIntroReady(true);
  }, []);

  const handlePreloaderComplete = useCallback(() => {
    setPreloaderDone(true);
  }, []);

  // Listen for Google Maps Demo Key Quota Exceeded event
  useEffect(() => {
    const onQuotaExceeded = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  // Hash route support for #admin
  useEffect(() => {
    const onHash = () => {
      if (window.location.hash === '#admin') {
        setAdminOpen(true);
      }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Real-time Firestore subscriptions
  useEffect(() => {
    const unsubs = [
      subscribeSiteContent((data, exists) => {
        setSiteContent(data);
        setHasDbContent(exists);
      }),
      subscribeCollectionOrdered<FitnessProgram>('programs', DEFAULT_PROGRAMS, (rows) =>
        setPrograms(rows)
      ),
      subscribeCollectionOrdered<MembershipPlan>('membershipPlans', DEFAULT_PLANS, (rows) =>
        setPlans(rows)
      ),
      subscribeCollectionOrdered<TrainerProfile>('trainers', DEFAULT_TRAINERS, (rows) =>
        setTrainers(rows)
      ),
      subscribeCollectionOrdered<GalleryMedia>('gallery', DEFAULT_GALLERY, (rows) =>
        setGallery(rows)
      ),
      subscribeCollectionOrdered<CustomerReview>('reviews', DEFAULT_REVIEWS, (rows) =>
        setReviews(rows)
      ),
      subscribeCollectionOrdered<TransformationStory>(
        'transformations',
        DEFAULT_TRANSFORMATIONS,
        (rows) => setTransformations(rows)
      ),
    ];
    return () => unsubs.forEach((u) => u());
  }, []);

  // Lenis smooth scrolling + GSAP ScrollTrigger + Scroll progress bar
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lenis: Lenis | null = null;
    let tickerCallback: ((time: number) => void) | null = null;

    let lastSection = 'hero';

    const detectActiveSection = () => {
      const anchorY = window.innerHeight * 0.42;
      let current = TRACKED_SECTIONS[0];
      let bestDist = Number.POSITIVE_INFINITY;

      for (const id of TRACKED_SECTIONS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= anchorY && rect.bottom >= anchorY) {
          current = id;
          break;
        }
        const dist = Math.abs((rect.top + rect.bottom) * 0.5 - anchorY);
        if (dist < bestDist) {
          bestDist = dist;
          current = id;
        }
      }

      if (current !== lastSection) {
        lastSection = current;
        setActiveSection(current);
      }
    };

    const updateProgress = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      scrollProgressRef.current = pct;
      if (topProgressRef.current) {
        topProgressRef.current.style.transform = `scaleX(${pct})`;
      }
      detectActiveSection();
    };

    if (!reducedMotion) {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });

      lenis.on('scroll', () => {
        ScrollTrigger.update();
        updateProgress();
      });

      tickerCallback = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(tickerCallback);
      gsap.ticker.lagSmoothing(0);
    }

    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    updateProgress();

    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
      if (tickerCallback) gsap.ticker.remove(tickerCallback);
      lenis?.destroy();
    };
  }, []);

  const handleFacilityStateChange = useCallback((tab: 'gallery' | '3d', category: string) => {
    setSectionDetails((prev) =>
      prev.facilityTab === tab && prev.facilityCategory === category
        ? prev
        : { ...prev, facilityTab: tab, facilityCategory: category }
    );
  }, []);

  const handleGoalSelectionChange = useCallback((goal: string) => {
    setSectionDetails((prev) =>
      prev.selectedGoal === goal ? prev : { ...prev, selectedGoal: goal }
    );
  }, []);

  const scrollToVisitForm = (goal?: string, source: EnquirySource = 'visit_form') => {
    if (goal) setPrefilledGoal(goal);
    setPrefilledSource(source);
    const el = document.getElementById('visit');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#090909] text-white selection:bg-[#FF3038] selection:text-white">
      {/* Top Scroll Progress Hairline */}
      <div
        ref={topProgressRef}
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[2px] bg-[#FF3038] z-50 origin-left pointer-events-none"
        style={{ transform: 'scaleX(0)' }}
      />

      {/* Google Maps Demo Key Quota Exceeded Banner */}
      {quotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {!preloaderDone && (
        <Preloader
          onRevealHero={handleRevealHero}
          onComplete={handlePreloaderComplete}
        />
      )}
      <MagneticCursor />
      <SectionAtmosphereBackdrop
        activeSection={activeSection}
        sectionDetails={sectionDetails}
      />
      <ScrollJourney3DCanvas
        scrollProgressRef={scrollProgressRef}
        activeSection={activeSection}
        sectionDetails={sectionDetails}
      />
      <JourneyProgressRail activeSection={activeSection} />

      <Navbar
        activeSection={activeSection}
        onBookVisitClick={() => scrollToVisitForm('Start My Fitness Journey', 'visit_form')}
      />

      <main>
        <HeroSection
          siteContent={siteContent}
          introReady={heroIntroReady}
          onStartJourney={() => scrollToVisitForm('Start My Fitness Journey', 'visit_form')}
          onExploreGym={() => {
            const el = document.getElementById('facility');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        <BrandAndWhySections siteContent={siteContent} />

        <JourneyActDivider
          actNumber="ACT I -> II"
          actTitle="STEP ONTO THE TRAINING FLOOR"
          subtitle="FACILITY · PROGRAMS · ARENA"
        />

        <FacilityAndProgramsSection
          gallery={gallery}
          programs={programs}
          siteContent={siteContent}
          onSelectProgramForEnquiry={(progTitle) => scrollToVisitForm(progTitle, 'program')}
          onOpenLiftGame={() => setLiftGameOpen(true)}
          onFacilityStateChange={handleFacilityStateChange}
        />

        <TrainersAndPlansSection
          trainers={trainers}
          plans={plans}
          siteContent={siteContent}
          onSelectPlanForEnquiry={(planName) => scrollToVisitForm(planName, 'membership')}
          onRequestCoachingEnquiry={() => scrollToVisitForm('Personal Training', 'visit_form')}
        />

        <JourneyActDivider
          actNumber="ACT II -> III"
          actTitle="DISCIPLINE TURNS INTO PROOF"
          subtitle="GOALS · TRANSFORMATIONS · REVIEWS"
        />

        <GoalSelectorTransformationsReviews
          siteContent={siteContent}
          reviews={reviews}
          transformations={transformations}
          onBookGoalConsultation={(goal) => scrollToVisitForm(goal, 'goal_selector')}
          onGoalSelectionChange={handleGoalSelectionChange}
        />

        <JourneyActDivider
          actNumber="ACT III -> IV"
          actTitle="RAJENDRANAGAR · YOUR CHAPTER STARTS"
          subtitle="LOCATION · VISIT · FINAL STEP"
        />

        <LocationMapSection siteContent={siteContent} />

        <VisitBookingAndFooter
          siteContent={siteContent}
          prefilledGoal={prefilledGoal}
          prefilledSource={prefilledSource}
          onOpenAdmin={() => setAdminOpen(true)}
          onOpenLiftGame={() => setLiftGameOpen(true)}
        />
      </main>

      {liftGameOpen && (
        <Suspense fallback={null}>
          <MaxxLiftGameModal isOpen={liftGameOpen} onClose={() => setLiftGameOpen(false)} />
        </Suspense>
      )}

      {adminOpen && (
        <Suspense fallback={null}>
          <AdminDashboard
            isOpen={adminOpen}
            onClose={() => {
              setAdminOpen(false);
              if (window.location.hash === '#admin') {
                window.history.replaceState(
                  null,
                  '',
                  window.location.pathname + window.location.search
                );
              }
            }}
            siteContent={siteContent}
            hasDbContent={hasDbContent}
            programs={programs}
            plans={plans}
            trainers={trainers}
            gallery={gallery}
            reviews={reviews}
            transformations={transformations}
          />
        </Suspense>
      )}
    </div>
  );
}

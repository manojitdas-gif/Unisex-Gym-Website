import React, { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  Box,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Gamepad2,
  Images,
  Maximize2,
  MessageCircle,
  Play,
  X,
} from 'lucide-react';
import { buildWhatsAppUrl } from '../lib/maps';
import type { FitnessProgram, GalleryMedia, SiteContent } from '../types/gym';
import {
  CinematicStaggerGrid,
  CinematicTextReveal,
  KineticSpotlightCard,
  ScrollSectionStage,
} from './CinematicMotion';

const ZoneShowcase3D = lazy(() =>
  import('./three/ZoneShowcase3D').then((m) => ({ default: m.ZoneShowcase3D }))
);

interface FacilityAndProgramsSectionProps {
  gallery: GalleryMedia[];
  programs: FitnessProgram[];
  siteContent: SiteContent;
  onSelectProgramForEnquiry: (programTitle: string) => void;
  onOpenLiftGame: () => void;
  onFacilityStateChange?: (tab: 'gallery' | '3d', category: string) => void;
}

const GALLERY_CATEGORIES = [
  'All',
  'Strength Training',
  'Free Weights',
  'Cardio Workout',
  'Workout Atmosphere',
  'Training Sessions',
  'Gym Interiors',
];

export const FacilityAndProgramsSection: React.FC<FacilityAndProgramsSectionProps> = ({
  gallery,
  programs,
  siteContent,
  onSelectProgramForEnquiry,
  onOpenLiftGame,
  onFacilityStateChange,
}) => {
  const [facilityTab, setFacilityTab] = useState<'gallery' | '3d'>('gallery');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [activeProgram, setActiveProgram] = useState<FitnessProgram | null>(null);

  const handleTabChange = (tab: 'gallery' | '3d') => {
    setFacilityTab(tab);
    onFacilityStateChange?.(tab, selectedCategory);
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    setLightboxIndex(null);
    onFacilityStateChange?.(facilityTab, category);
  };

  const filteredGallery = useMemo(() => {
    if (selectedCategory === 'All') return gallery;
    return gallery.filter((item) => item.category === selectedCategory);
  }, [gallery, selectedCategory]);

  const activePrograms = useMemo(
    () => programs.filter((p) => p.active !== false),
    [programs]
  );

  // Keyboard controls for Lightbox & Program Modal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
        setActiveProgram(null);
      } else if (lightboxIndex !== null && filteredGallery.length > 0) {
        if (e.key === 'ArrowRight') {
          setLightboxIndex((prev) =>
            prev === null ? null : (prev + 1) % filteredGallery.length
          );
        } else if (e.key === 'ArrowLeft') {
          setLightboxIndex((prev) =>
            prev === null
              ? null
              : (prev - 1 + filteredGallery.length) % filteredGallery.length
          );
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, filteredGallery.length]);

  const currentLightboxItem =
    lightboxIndex !== null ? filteredGallery[lightboxIndex] ?? null : null;

  return (
    <>
      {/* SECTION 4: EXPLORE THE GYM (GALLERY + INTERACTIVE 3D STUDIO) */}
      <section id="facility" className="relative py-24 px-6 lg:px-10 bg-[#090909]/26 border-t border-white/10">
        <ScrollSectionStage chapterNumber="04" chapterLabel="Training Floor" revealVariant="iris-aperture">
          <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-mono-tabular uppercase tracking-[0.22em] text-[#FF3038]">
                Facility & Equipment Showcase
              </p>
              <CinematicTextReveal variant="aperture-zoom">
                <h2 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-white mt-2 text-balance-head">
                  EXPLORE THE TRAINING FLOOR.
                </h2>
              </CinematicTextReveal>
              <p className="text-sm sm:text-base text-[#A5A5A5] mt-3 leading-relaxed">
                Clean, spacious zones dedicated to compound lifting, free weights, cardio endurance, and guided sessions. Inspect equipment in real-time 3D or browse our floor showcase.
              </p>
            </div>

            {/* Mode Switch: Facility Gallery vs 3D Equipment Studio vs 3D Lift Arena */}
            <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#141416] border border-white/10 self-start lg:self-auto">
              <button
                type="button"
                onClick={() => handleTabChange('gallery')}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-wider rounded transition-colors whitespace-nowrap ${
                  facilityTab === 'gallery'
                    ? 'bg-[#FF3038] text-white'
                    : 'text-[#A5A5A5] hover:text-white'
                }`}
              >
                <Images className="w-4 h-4" />
                Facility Gallery
              </button>
              <button
                type="button"
                onClick={() => handleTabChange('3d')}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-wider rounded transition-colors whitespace-nowrap ${
                  facilityTab === '3d'
                    ? 'bg-[#FF3038] text-white'
                    : 'text-[#A5A5A5] hover:text-white'
                }`}
              >
                <Box className="w-4 h-4" />
                3D Equipment Studio
              </button>
              <button
                type="button"
                onClick={onOpenLiftGame}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-wider rounded text-white bg-[#1e1e24] border border-white/15 hover:border-[#FF3038] hover:bg-[#FF3038] transition-colors whitespace-nowrap"
              >
                <Gamepad2 className="w-4 h-4" />
                3D Lift Game
              </button>
            </div>
          </div>

          {facilityTab === '3d' ? (
            <div className="space-y-4">
              <Suspense
                fallback={
                  <div className="w-full h-[520px] rounded-xl bg-[#111114] border border-white/10 flex items-center justify-center text-xs font-mono-tabular uppercase tracking-widest text-[#A5A5A5]">
                    Initializing 3D Equipment Studio...
                  </div>
                }
              >
                <ZoneShowcase3D />
              </Suspense>
              <p className="text-xs text-[#A5A5A5] font-mono-tabular">
                Interactive 3D Equipment Visualization · Switch apparatus, studio lighting, or steel finish above.
              </p>
            </div>
          ) : (
            <div>
              {/* Category Filters */}
              <div className="flex flex-wrap items-center gap-2 mb-8">
                {GALLERY_CATEGORIES.map((category) => {
                  const active = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => handleCategoryChange(category)}
                      className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-wider rounded border transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#FF3038] border-[#FF3038] text-white'
                          : 'bg-[#131315] border-white/10 text-[#A5A5A5] hover:text-white hover:border-white/30'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>

              {/* Gallery Grid */}
              {filteredGallery.length === 0 ? (
                <div className="rounded-xl bg-[#131315] border border-white/10 p-12 text-center">
                  <p className="text-sm text-[#A5A5A5]">
                    No media items found in this category yet. Upload or assign media from the Admin Dashboard.
                  </p>
                </div>
              ) : (
                <CinematicStaggerGrid
                  stagger={0.07}
                  variant="vault-pop"
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                >
                  {filteredGallery.map((item, index) => (
                    <KineticSpotlightCard
                      key={item.id}
                      onClick={() => setLightboxIndex(index)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setLightboxIndex(index);
                        }
                      }}
                      className="group rounded-xl overflow-hidden bg-[#141416] border border-white/10 hover:border-[#FF3038]/60 cursor-pointer"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden bg-[#0e0e10]">
                        {item.mediaType === 'video' ? (
                          <div className="relative w-full h-full">
                            <video
                              src={item.mediaUrl}
                              muted
                              playsInline
                              loop
                              preload="metadata"
                              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                              <span className="w-12 h-12 rounded-full bg-[#FF3038] text-white flex items-center justify-center">
                                <Play className="w-5 h-5 ml-0.5" />
                              </span>
                            </div>
                          </div>
                        ) : (
                          <img
                            src={item.mediaUrl}
                            alt={item.title}
                            referrerPolicy="no-referrer"
                            loading="lazy"
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#090909] via-[#090909]/25 to-transparent" />

                        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                          <span className="px-2.5 py-1 rounded bg-[#090909]/85 border border-white/15 text-[11px] font-mono-tabular uppercase tracking-wider text-[#C5C5C5]">
                            {item.category}
                          </span>
                          <span className="w-8 h-8 rounded bg-[#090909]/85 border border-white/15 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                            <Maximize2 className="w-3.5 h-3.5" />
                          </span>
                        </div>

                        <div className="absolute bottom-4 left-4 right-4">
                          <h3 className="font-display text-xl font-bold uppercase tracking-wide text-white">
                            {item.title}
                          </h3>
                          <p className="text-xs text-[#C5C5C5] mt-1 line-clamp-2">{item.caption}</p>
                          {item.isDemoMedia && (
                            <p className="text-[11px] font-mono-tabular text-[#A5A5A5] mt-1.5">
                              Demonstration Imagery
                            </p>
                          )}
                        </div>
                      </div>
                    </KineticSpotlightCard>
                  ))}
                </CinematicStaggerGrid>
              )}
            </div>
          )}
          </div>
        </ScrollSectionStage>
      </section>

      {/* SECTION 5: FITNESS PROGRAMS */}
      <section id="programs" className="relative py-24 px-6 lg:px-10 bg-[#0c0c0e]/30 border-t border-white/10">
        <ScrollSectionStage chapterNumber="05" chapterLabel="Training Disciplines" revealVariant="diagonal-whip">
          <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-xs font-mono-tabular uppercase tracking-[0.22em] text-[#FF3038]">
                Training Disciplines
              </p>
              <CinematicTextReveal variant="skew-athletic">
                <h2 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-white mt-2 text-balance-head">
                  FITNESS PROGRAMS FOR EVERY GOAL.
                </h2>
              </CinematicTextReveal>
            </div>
            <p className="text-sm text-[#A5A5A5] max-w-md">
              Explore structured training focus areas. Program schedules and coaching availability are confirmed directly with gym management.
            </p>
          </div>

          <CinematicStaggerGrid
            stagger={0.07}
            variant="skew-sprint"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {activePrograms.map((prog) => (
              <KineticSpotlightCard
                key={prog.id}
                className="group bg-[#141416] border border-white/10 rounded-xl overflow-hidden flex flex-col justify-between hover:border-[#FF3038]/60"
              >
                <div className="relative z-10">
                  {prog.imageUrl && (
                    <div className="relative h-48 overflow-hidden bg-[#0b0b0c]">
                      <img
                        src={prog.imageUrl}
                        alt={prog.title}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#141416] via-transparent to-transparent" />
                      <span className="absolute bottom-3 left-4 text-[11px] font-mono-tabular uppercase tracking-wider text-[#C5C5C5]">
                        {prog.isConfirmed ? 'Confirmed Program' : 'Proposed Program Category'}
                      </span>
                    </div>
                  )}

                  <div className="p-6">
                    <div className="flex items-center justify-between gap-2 text-xs font-mono-tabular text-[#A5A5A5]">
                      <span>{prog.category}</span>
                      {!prog.imageUrl && (
                        <span>
                          {prog.isConfirmed ? 'Confirmed Program' : 'Proposed Program Category'}
                        </span>
                      )}
                    </div>
                    <h3 className="font-display text-2xl font-bold uppercase tracking-wide text-white mt-1.5">
                      {prog.title}
                    </h3>
                    <p className="text-sm text-[#A5A5A5] leading-relaxed mt-3">
                      {prog.description}
                    </p>
                    <p className="text-xs font-mono-tabular text-[#C5C5C5] mt-4">
                      Goals: {prog.suitableGoals}
                    </p>
                  </div>
                </div>

                <div className="relative z-10 px-6 pb-6 pt-3 border-t border-white/5 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveProgram(prog)}
                    className="text-xs font-semibold uppercase tracking-wider text-white hover:text-[#FF3038] transition-colors inline-flex items-center gap-1.5"
                  >
                    Program Details
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectProgramForEnquiry(prog.title)}
                    className="px-3.5 py-2 rounded bg-[#1d1d22] border border-white/15 text-xs font-semibold uppercase tracking-wider text-white hover:border-[#FF3038] hover:bg-[#FF3038] transition-colors"
                  >
                    Enquire Now
                  </button>
                </div>
              </KineticSpotlightCard>
            ))}
          </CinematicStaggerGrid>
          </div>
        </ScrollSectionStage>
      </section>

      {/* FULLSCREEN GALLERY LIGHTBOX MODAL */}
      <AnimatePresence>
        {currentLightboxItem && lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/92 flex items-center justify-center p-4 sm:p-8"
            onClick={() => setLightboxIndex(null)}
          >
            <div
              className="relative max-w-5xl w-full bg-[#111113] border border-white/15 rounded-xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
                <div>
                  <p className="font-display text-lg uppercase tracking-wide text-white">
                    {currentLightboxItem.title}
                  </p>
                  <p className="text-xs font-mono-tabular text-[#A5A5A5]">
                    {currentLightboxItem.category}
                    {currentLightboxItem.isDemoMedia ? ' · Demonstration Imagery' : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(null)}
                  aria-label="Close lightbox"
                  className="p-2 rounded text-[#A5A5A5] hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="relative bg-black flex items-center justify-center max-h-[68vh] overflow-hidden">
                {currentLightboxItem.mediaType === 'video' ? (
                  <video
                    src={currentLightboxItem.mediaUrl}
                    controls
                    autoPlay
                    playsInline
                    className="max-h-[68vh] w-auto object-contain"
                  />
                ) : (
                  <img
                    src={currentLightboxItem.mediaUrl}
                    alt={currentLightboxItem.title}
                    referrerPolicy="no-referrer"
                    className="max-h-[68vh] w-full object-contain"
                  />
                )}

                {filteredGallery.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIndex(
                          (lightboxIndex - 1 + filteredGallery.length) % filteredGallery.length
                        )
                      }
                      aria-label="Previous image"
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/75 border border-white/20 text-white flex items-center justify-center hover:border-[#FF3038]"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIndex((lightboxIndex + 1) % filteredGallery.length)
                      }
                      aria-label="Next image"
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/75 border border-white/20 text-white flex items-center justify-center hover:border-[#FF3038]"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>

              <div className="px-5 py-3.5 flex items-center justify-between text-xs text-[#C5C5C5] border-t border-white/10">
                <span>{currentLightboxItem.caption}</span>
                <span className="font-mono-tabular shrink-0 ml-4">
                  {lightboxIndex + 1} / {filteredGallery.length}
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PROGRAM DETAIL MODAL */}
      <AnimatePresence>
        {activeProgram && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
            onClick={() => setActiveProgram(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-xl w-full bg-[#131316] border border-white/15 rounded-xl overflow-hidden"
            >
              {activeProgram.imageUrl && (
                <div className="relative h-52 bg-black">
                  <img
                    src={activeProgram.imageUrl}
                    alt={activeProgram.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#131316] via-transparent to-transparent" />
                </div>
              )}

              <div className="p-6 sm:p-7">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-mono-tabular uppercase tracking-wider text-[#FF3038]">
                      {activeProgram.isConfirmed
                        ? 'Confirmed Program'
                        : 'Proposed Program Category'}{' '}
                      · {activeProgram.category}
                    </p>
                    <h3 className="font-display text-3xl font-bold uppercase tracking-wide text-white mt-1">
                      {activeProgram.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveProgram(null)}
                    aria-label="Close modal"
                    className="p-2 rounded text-[#A5A5A5] hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <p className="text-sm text-[#A5A5A5] leading-relaxed mt-4">
                  {activeProgram.description}
                </p>

                <div className="mt-5 space-y-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-white">
                    Focus & Benefits
                  </p>
                  {activeProgram.benefits.map((benefit, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-sm text-[#C5C5C5]">
                      <CheckCircle2 className="w-4 h-4 text-[#FF3038] shrink-0 mt-0.5" />
                      <span>{benefit}</span>
                    </div>
                  ))}
                </div>

                <p className="text-xs font-mono-tabular text-[#A5A5A5] mt-5 pt-4 border-t border-white/10">
                  Suitable for: {activeProgram.suitableGoals}
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      const title = activeProgram.title;
                      setActiveProgram(null);
                      onSelectProgramForEnquiry(title);
                    }}
                    className="flex-1 py-3 px-5 bg-[#FF3038] text-white text-xs font-semibold uppercase tracking-wider rounded hover:bg-[#e0242b] transition-colors"
                  >
                    Book Visit for This Program
                  </button>
                  <a
                    href={buildWhatsAppUrl(
                      siteContent.whatsappNumber,
                      `Hello MAXX FITNESS, I would like to enquire about ${activeProgram.title} sessions and schedule.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 py-3 px-5 bg-[#1d1d22] border border-white/15 text-white text-xs font-semibold uppercase tracking-wider rounded hover:border-[#25D366]/60 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-[#25D366]" />
                    WhatsApp
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

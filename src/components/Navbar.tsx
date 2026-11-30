import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface NavbarProps {
  activeSection: string;
  onBookVisitClick: () => void;
}

const NAV_LINKS = [
  { id: 'about', label: 'About' },
  { id: 'facility', label: 'Facility' },
  { id: 'programs', label: 'Programs' },
  { id: 'plans', label: 'Plans' },
  { id: 'location', label: 'Location' },
];

export const Navbar: React.FC<NavbarProps> = ({ activeSection, onBookVisitClick }) => {
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToSection = (id: string) => {
    setDrawerOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-300 ${
          scrolled
            ? 'bg-[#090909]/95 border-b border-white/10'
            : 'bg-transparent border-b border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('hero');
            }}
            className="font-display text-xl sm:text-2xl font-bold tracking-[0.08em] uppercase text-white whitespace-nowrap shrink-0"
          >
            MAXX FITNESS
          </a>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-7">
            {NAV_LINKS.map((link) => {
              const active = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(link.id);
                  }}
                  className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active ? 'text-white' : 'text-[#A5A5A5] hover:text-white'
                  }`}
                >
                  {link.label}
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#FF3038] origin-left transition-transform duration-300 ${
                      active ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </a>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary CTA Action (+ mobile menu trigger) */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onBookVisitClick}
              className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 bg-[#FF3038] text-white text-xs font-semibold uppercase tracking-wider rounded hover:bg-[#e0242b] transition-colors whitespace-nowrap shrink-0"
            >
              Book a Visit
            </button>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="md:hidden p-2 rounded border border-white/15 text-white hover:border-white/35 transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 md:hidden flex justify-end"
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="w-72 bg-[#111113] border-l border-white/10 h-full p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between pb-6 border-b border-white/10">
                  <span className="font-display text-xl font-bold tracking-wider text-white uppercase">
                    MAXX FITNESS
                  </span>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Close navigation menu"
                    className="p-2 rounded text-[#A5A5A5] hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav className="mt-6 flex flex-col gap-3">
                  {NAV_LINKS.map((link) => (
                    <button
                      key={link.id}
                      type="button"
                      onClick={() => scrollToSection(link.id)}
                      className={`text-left py-2.5 px-3 rounded text-base font-medium transition-colors ${
                        activeSection === link.id
                          ? 'bg-[#FF3038]/15 text-white'
                          : 'text-[#A5A5A5] hover:text-white'
                      }`}
                    >
                      {link.label}
                    </button>
                  ))}
                </nav>
              </div>

              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onBookVisitClick();
                }}
                className="w-full py-3 bg-[#FF3038] text-white text-xs font-semibold uppercase tracking-wider rounded hover:bg-[#e0242b] transition-colors"
              >
                Book My Gym Visit
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

import React, { useMemo } from 'react';
import {
  resolveSectionAtmosphere,
  type SectionDetailState,
} from '../lib/sectionAtmosphere';

interface SectionAtmosphereBackdropProps {
  activeSection: string;
  sectionDetails: SectionDetailState;
}

/**
 * Full-viewport GPU-composited architectural & chromatic backdrop (z-[2]).
 * Shifts ambient gradient wash, rotating light beam, perspective grid floor,
 * velocity streaks, studio pillars, radar rings, and starburst rays per section and user choice.
 */
export const SectionAtmosphereBackdrop: React.FC<SectionAtmosphereBackdropProps> = ({
  activeSection,
  sectionDetails,
}) => {
  const preset = useMemo(
    () => resolveSectionAtmosphere(activeSection, sectionDetails),
    [activeSection, sectionDetails]
  );

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[2] overflow-hidden"
    >
      {/* Dynamic Chromatic Section Wash */}
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{ background: preset.backdropWash }}
      />

      {/* Left Chromatic Glow Field */}
      <div
        className="absolute -left-24 top-1/6 w-[54vw] max-w-[660px] aspect-square rounded-full blur-[110px] transition-[background,transform] duration-700 ease-out will-change-transform"
        style={{
          background: `radial-gradient(circle, ${preset.ambientGlowLeft} 0%, transparent 68%)`,
          transform: `translate3d(0, ${preset.beamAngleDeg * 1.1}px, 0) scale(${
            activeSection === 'cta' ? 1.18 : 1
          })`,
        }}
      />

      {/* Right Counter-Tone Glow Field */}
      <div
        className="absolute -right-24 bottom-1/6 w-[50vw] max-w-[620px] aspect-square rounded-full blur-[110px] transition-[background,transform] duration-700 ease-out will-change-transform"
        style={{
          background: `radial-gradient(circle, ${preset.ambientGlowRight} 0%, transparent 68%)`,
          transform: `translate3d(0, ${-preset.beamAngleDeg * 1.0}px, 0)`,
        }}
      />

      {/* Sweeping Rotating Light Beam */}
      <div
        className="absolute inset-x-[-20%] top-1/2 -translate-y-1/2 h-[300px] transition-[transform,opacity,background] duration-700 ease-out will-change-transform"
        style={{
          opacity: activeSection === 'hero' ? 0.65 : 0.85,
          transform: `rotate(${preset.beamAngleDeg}deg)`,
          background: `linear-gradient(90deg, transparent 4%, ${preset.ambientGlowLeft} 36%, ${preset.ambientGlowRight} 64%, transparent 96%)`,
          filter: 'blur(56px)',
        }}
      />

      {/* Animated Perspective Blueprint Floor Grid (Why, Facility, Plans, Location) */}
      <div
        className={`absolute inset-x-0 bottom-0 h-[55vh] overflow-hidden transition-opacity duration-700 ${
          preset.showFloorGrid ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          maskImage: 'linear-gradient(to top, rgba(0,0,0,0.95) 0%, transparent 92%)',
          WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.95) 0%, transparent 92%)',
        }}
      >
        <div
          className="w-[140%] -ml-[20%] h-[160%] animate-grid-scroll"
          style={{
            transform: 'perspective(620px) rotateX(68deg)',
            transformOrigin: '50% 100%',
            backgroundSize: '56px 56px',
            backgroundImage: `linear-gradient(to right, ${
              preset.gridColor || 'rgba(56,189,248,0.28)'
            } 1px, transparent 1px), linear-gradient(to bottom, ${
              preset.gridColor || 'rgba(56,189,248,0.28)'
            } 1px, transparent 1px)`,
          }}
        />
      </div>

      {/* Vertical Illuminated Studio Pillars (Trainers, Plans, Visit) */}
      <div
        className={`absolute inset-0 flex justify-around px-8 transition-opacity duration-700 ${
          preset.showStudioPillars ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="w-16 sm:w-24 h-full"
            style={{
              background: `linear-gradient(180deg, transparent 0%, ${
                idx % 2 === 0 ? preset.ambientGlowLeft : preset.ambientGlowRight
              } 48%, transparent 100%)`,
              opacity: 0.45,
            }}
          />
        ))}
      </div>

      {/* Geospatial Radar Concentric Rings & Sweep (Location, Stay Fit, 3D Studio) */}
      <div
        className={`absolute inset-0 flex items-center justify-center transition-opacity duration-700 ${
          preset.showRadarRings ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="relative w-[min(78vw,660px)] aspect-square">
          <div className="absolute inset-0 rounded-full border border-[#14B8A6]/28" />
          <div className="absolute inset-[16%] rounded-full border border-[#38BDF8]/24" />
          <div className="absolute inset-[34%] rounded-full border border-[#FF3038]/28" />
          <div
            className="absolute inset-0 rounded-full animate-[spin_14s_linear_infinite]"
            style={{
              background:
                'conic-gradient(from 0deg, rgba(20,184,166,0.24) 0deg, transparent 62deg, transparent 360deg)',
            }}
          />
        </div>
      </div>

      {/* High-Velocity Diagonal Kinetic Streaks (Programs, Weight Loss, Endurance, Finale) */}
      <div
        className={`absolute inset-0 overflow-hidden transition-opacity duration-700 ${
          preset.showSpeedStreaks ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div
          className="absolute -inset-32"
          style={{
            transform: `rotate(${preset.beamAngleDeg || -26}deg)`,
          }}
        >
          <div
            className="w-[140%] h-[140%] animate-streak-pan"
            style={{
              backgroundImage: `repeating-linear-gradient(90deg, transparent 0px, transparent 96px, ${preset.ambientGlowLeft} 97px, transparent 100px)`,
              opacity: 0.42,
            }}
          />
        </div>
      </div>

      {/* Championship Radial Starburst (Reviews 5.0 & Finale CTA) */}
      <div
        className={`absolute inset-0 flex items-center justify-center transition-opacity duration-700 ${
          preset.showStarburst ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div
          className="w-[min(95vw,920px)] aspect-square rounded-full animate-[spin_28s_linear_infinite]"
          style={{
            opacity: 0.28,
            background: `repeating-conic-gradient(from 0deg, ${preset.ambientGlowLeft} 0deg 8deg, transparent 8deg 30deg)`,
            maskImage: 'radial-gradient(circle, rgba(0,0,0,0.9) 0%, transparent 70%)',
            WebkitMaskImage: 'radial-gradient(circle, rgba(0,0,0,0.9) 0%, transparent 70%)',
          }}
        />
      </div>
    </div>
  );
};

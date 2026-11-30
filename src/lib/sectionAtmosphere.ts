export type MoteFlowMode =
  | 'drift'
  | 'diagonal-sprint'
  | 'ascend'
  | 'vortex'
  | 'radar-orbit';

export type FeaturedSceneRig =
  | 'hero-barbell'
  | 'exploded-plates'
  | 'precision-kettlebell'
  | 'power-rack'
  | 'sprint-tunnel'
  | 'studio-halo'
  | 'iron-dumbbell'
  | 'goal-reactor'
  | 'community-helix'
  | 'gold-trophy'
  | 'geo-beacon'
  | 'portal-gate'
  | 'finale-convergence';

export interface SectionAtmospherePreset {
  id: string;
  featuredRig: FeaturedSceneRig;
  rimHex: string;
  counterHex: string;
  skyHex: string;
  fogHex: string;
  moteTintHex: string;
  fogDensity: number;
  rimIntensity: number;
  counterIntensity: number;
  tunnelSpeed: number;
  gateSpin: number;
  moteFlow: MoteFlowMode;
  moteSpeedMult: number;
  backdropWash: string;
  ambientGlowLeft: string;
  ambientGlowRight: string;
  beamAngleDeg: number;
  camOffsetX: number;
  camOffsetY: number;
  camFovDelta: number;
  showFloorGrid?: boolean;
  gridColor?: string;
  showRadarRings?: boolean;
  showSpeedStreaks?: boolean;
  showStudioPillars?: boolean;
  showStarburst?: boolean;
}

const SECTION_PRESETS: Record<string, SectionAtmospherePreset> = {
  hero: {
    id: 'hero',
    featuredRig: 'hero-barbell',
    rimHex: '#FF3038',
    counterHex: '#D8DCE6',
    skyHex: '#DCE6F5',
    fogHex: '#0A0809',
    moteTintHex: '#FFFFFF',
    fogDensity: 0.036,
    rimIntensity: 24,
    counterIntensity: 12,
    tunnelSpeed: 0.85,
    gateSpin: 0.75,
    moteFlow: 'drift',
    moteSpeedMult: 0.95,
    backdropWash:
      'radial-gradient(ellipse 90% 65% at 72% 45%, rgba(255,48,56,0.22) 0%, rgba(12,10,12,0.5) 55%, rgba(9,9,9,0) 100%)',
    ambientGlowLeft: 'rgba(255, 48, 56, 0.36)',
    ambientGlowRight: 'rgba(197, 197, 197, 0.18)',
    beamAngleDeg: -20,
    camOffsetX: 0,
    camOffsetY: 0,
    camFovDelta: 0,
  },
  about: {
    id: 'about',
    featuredRig: 'exploded-plates',
    rimHex: '#FF5733',
    counterHex: '#FDBA74',
    skyHex: '#FFE4D6',
    fogHex: '#130B08',
    moteTintHex: '#FDBA74',
    fogDensity: 0.032,
    rimIntensity: 28,
    counterIntensity: 15,
    tunnelSpeed: 1.0,
    gateSpin: 0.85,
    moteFlow: 'drift',
    moteSpeedMult: 1.05,
    backdropWash:
      'radial-gradient(ellipse 85% 70% at 25% 50%, rgba(255,87,51,0.26) 0%, rgba(253,186,116,0.12) 45%, transparent 80%)',
    ambientGlowLeft: 'rgba(255, 87, 51, 0.38)',
    ambientGlowRight: 'rgba(253, 186, 116, 0.24)',
    beamAngleDeg: 18,
    camOffsetX: -0.45,
    camOffsetY: 0.15,
    camFovDelta: 1.5,
  },
  why: {
    id: 'why',
    featuredRig: 'precision-kettlebell',
    rimHex: '#FF3038',
    counterHex: '#60A5FA',
    skyHex: '#BFDBFE',
    fogHex: '#090F1A',
    moteTintHex: '#93C5FD',
    fogDensity: 0.031,
    rimIntensity: 26,
    counterIntensity: 18,
    tunnelSpeed: 1.25,
    gateSpin: 1.35,
    moteFlow: 'ascend',
    moteSpeedMult: 1.2,
    backdropWash:
      'radial-gradient(ellipse 85% 70% at 65% 40%, rgba(96,165,250,0.24) 0%, rgba(255,48,56,0.14) 52%, transparent 82%)',
    ambientGlowLeft: 'rgba(96, 165, 250, 0.34)',
    ambientGlowRight: 'rgba(255, 48, 56, 0.3)',
    beamAngleDeg: -34,
    camOffsetX: 0.4,
    camOffsetY: 0.25,
    camFovDelta: 2,
    showFloorGrid: true,
    gridColor: 'rgba(96, 165, 250, 0.28)',
  },
  facility: {
    id: 'facility',
    featuredRig: 'power-rack',
    rimHex: '#FF3038',
    counterHex: '#38BDF8',
    skyHex: '#BAE6FD',
    fogHex: '#07121C',
    moteTintHex: '#38BDF8',
    fogDensity: 0.029,
    rimIntensity: 30,
    counterIntensity: 20,
    tunnelSpeed: 1.45,
    gateSpin: 1.4,
    moteFlow: 'drift',
    moteSpeedMult: 1.3,
    backdropWash:
      'radial-gradient(ellipse 90% 70% at 50% 42%, rgba(56,189,248,0.26) 0%, rgba(255,48,56,0.16) 55%, transparent 85%)',
    ambientGlowLeft: 'rgba(56, 189, 248, 0.38)',
    ambientGlowRight: 'rgba(255, 48, 56, 0.34)',
    beamAngleDeg: 26,
    camOffsetX: -0.35,
    camOffsetY: 0.1,
    camFovDelta: 2.8,
    showFloorGrid: true,
    gridColor: 'rgba(56, 189, 248, 0.3)',
  },
  programs: {
    id: 'programs',
    featuredRig: 'sprint-tunnel',
    rimHex: '#FF4522',
    counterHex: '#F97316',
    skyHex: '#FED7AA',
    fogHex: '#160906',
    moteTintHex: '#FB923C',
    fogDensity: 0.032,
    rimIntensity: 32,
    counterIntensity: 18,
    tunnelSpeed: 2.35,
    gateSpin: 1.9,
    moteFlow: 'diagonal-sprint',
    moteSpeedMult: 1.85,
    backdropWash:
      'radial-gradient(ellipse 90% 70% at 75% 50%, rgba(255,69,34,0.3) 0%, rgba(249,115,22,0.16) 50%, transparent 82%)',
    ambientGlowLeft: 'rgba(255, 69, 34, 0.42)',
    ambientGlowRight: 'rgba(249, 115, 22, 0.3)',
    beamAngleDeg: -38,
    camOffsetX: 0.3,
    camOffsetY: -0.1,
    camFovDelta: 4.5,
    showSpeedStreaks: true,
  },
  trainers: {
    id: 'trainers',
    featuredRig: 'studio-halo',
    rimHex: '#E11D48',
    counterHex: '#FBBF24',
    skyHex: '#FEF3C7',
    fogHex: '#150B0A',
    moteTintHex: '#FCD34D',
    fogDensity: 0.033,
    rimIntensity: 26,
    counterIntensity: 18,
    tunnelSpeed: 0.65,
    gateSpin: 0.6,
    moteFlow: 'ascend',
    moteSpeedMult: 0.9,
    backdropWash:
      'radial-gradient(ellipse 80% 65% at 50% 45%, rgba(251,191,36,0.22) 0%, rgba(225,29,72,0.18) 52%, transparent 84%)',
    ambientGlowLeft: 'rgba(251, 191, 36, 0.32)',
    ambientGlowRight: 'rgba(225, 29, 72, 0.34)',
    beamAngleDeg: 10,
    camOffsetX: 0,
    camOffsetY: 0.3,
    camFovDelta: -1.5,
    showStudioPillars: true,
  },
  plans: {
    id: 'plans',
    featuredRig: 'iron-dumbbell',
    rimHex: '#FF3038',
    counterHex: '#E2E8F0',
    skyHex: '#E2E8F0',
    fogHex: '#0D0D14',
    moteTintHex: '#E2E8F0',
    fogDensity: 0.031,
    rimIntensity: 28,
    counterIntensity: 18,
    tunnelSpeed: 1.15,
    gateSpin: 1.15,
    moteFlow: 'ascend',
    moteSpeedMult: 1.25,
    backdropWash:
      'radial-gradient(ellipse 85% 65% at 50% 35%, rgba(226,232,240,0.16) 0%, rgba(255,48,56,0.2) 55%, transparent 85%)',
    ambientGlowLeft: 'rgba(226, 232, 240, 0.24)',
    ambientGlowRight: 'rgba(255, 48, 56, 0.36)',
    beamAngleDeg: 0,
    camOffsetX: 0.45,
    camOffsetY: 0.05,
    camFovDelta: 1.0,
    showStudioPillars: true,
    showFloorGrid: true,
    gridColor: 'rgba(255, 48, 56, 0.24)',
  },
  goals: {
    id: 'goals',
    featuredRig: 'goal-reactor',
    rimHex: '#FF3038',
    counterHex: '#38BDF8',
    skyHex: '#E0F2FE',
    fogHex: '#0B0B18',
    moteTintHex: '#38BDF8',
    fogDensity: 0.03,
    rimIntensity: 32,
    counterIntensity: 20,
    tunnelSpeed: 1.6,
    gateSpin: 1.5,
    moteFlow: 'vortex',
    moteSpeedMult: 1.5,
    backdropWash:
      'radial-gradient(ellipse 85% 65% at 62% 50%, rgba(255,48,56,0.28) 0%, rgba(56,189,248,0.18) 52%, transparent 84%)',
    ambientGlowLeft: 'rgba(255, 48, 56, 0.4)',
    ambientGlowRight: 'rgba(56, 189, 248, 0.32)',
    beamAngleDeg: -26,
    camOffsetX: -0.35,
    camOffsetY: 0.15,
    camFovDelta: 2.5,
    showSpeedStreaks: true,
  },
  community: {
    id: 'community',
    featuredRig: 'community-helix',
    rimHex: '#FB7185',
    counterHex: '#FF3038',
    skyHex: '#FFE4E6',
    fogHex: '#150910',
    moteTintHex: '#FDA4AF',
    fogDensity: 0.032,
    rimIntensity: 28,
    counterIntensity: 16,
    tunnelSpeed: 1.05,
    gateSpin: 1.0,
    moteFlow: 'ascend',
    moteSpeedMult: 1.15,
    backdropWash:
      'radial-gradient(ellipse 85% 65% at 38% 50%, rgba(251,113,133,0.26) 0%, rgba(255,48,56,0.16) 55%, transparent 85%)',
    ambientGlowLeft: 'rgba(251, 113, 133, 0.36)',
    ambientGlowRight: 'rgba(255, 48, 56, 0.3)',
    beamAngleDeg: 22,
    camOffsetX: 0.25,
    camOffsetY: 0.2,
    camFovDelta: 1.0,
  },
  reviews: {
    id: 'reviews',
    featuredRig: 'gold-trophy',
    rimHex: '#F59E0B',
    counterHex: '#FF3038',
    skyHex: '#FEF3C7',
    fogHex: '#141007',
    moteTintHex: '#FBBF24',
    fogDensity: 0.03,
    rimIntensity: 30,
    counterIntensity: 18,
    tunnelSpeed: 1.25,
    gateSpin: 1.2,
    moteFlow: 'vortex',
    moteSpeedMult: 1.35,
    backdropWash:
      'radial-gradient(ellipse 85% 65% at 50% 42%, rgba(245,158,11,0.28) 0%, rgba(255,48,56,0.15) 55%, transparent 85%)',
    ambientGlowLeft: 'rgba(245, 158, 11, 0.38)',
    ambientGlowRight: 'rgba(255, 48, 56, 0.3)',
    beamAngleDeg: -14,
    camOffsetX: 0,
    camOffsetY: 0.25,
    camFovDelta: 1.5,
    showStarburst: true,
  },
  location: {
    id: 'location',
    featuredRig: 'geo-beacon',
    rimHex: '#14B8A6',
    counterHex: '#38BDF8',
    skyHex: '#CCFBF1',
    fogHex: '#061315',
    moteTintHex: '#2DD4BF',
    fogDensity: 0.031,
    rimIntensity: 28,
    counterIntensity: 18,
    tunnelSpeed: 0.7,
    gateSpin: 0.55,
    moteFlow: 'radar-orbit',
    moteSpeedMult: 1.0,
    backdropWash:
      'radial-gradient(ellipse 85% 65% at 64% 50%, rgba(20,184,166,0.28) 0%, rgba(56,189,248,0.14) 55%, transparent 85%)',
    ambientGlowLeft: 'rgba(20, 184, 166, 0.36)',
    ambientGlowRight: 'rgba(56, 189, 248, 0.28)',
    beamAngleDeg: 32,
    camOffsetX: -0.4,
    camOffsetY: 0.35,
    camFovDelta: 2.0,
    showRadarRings: true,
    showFloorGrid: true,
    gridColor: 'rgba(20, 184, 166, 0.32)',
  },
  visit: {
    id: 'visit',
    featuredRig: 'portal-gate',
    rimHex: '#FF3038',
    counterHex: '#818CF8',
    skyHex: '#E0E7FF',
    fogHex: '#0A0918',
    moteTintHex: '#A5B4FC',
    fogDensity: 0.031,
    rimIntensity: 28,
    counterIntensity: 18,
    tunnelSpeed: 1.4,
    gateSpin: 1.25,
    moteFlow: 'ascend',
    moteSpeedMult: 1.25,
    backdropWash:
      'radial-gradient(ellipse 85% 65% at 55% 48%, rgba(129,140,248,0.24) 0%, rgba(255,48,56,0.22) 55%, transparent 85%)',
    ambientGlowLeft: 'rgba(129, 140, 248, 0.34)',
    ambientGlowRight: 'rgba(255, 48, 56, 0.38)',
    beamAngleDeg: -10,
    camOffsetX: 0.2,
    camOffsetY: 0.0,
    camFovDelta: -1.0,
    showStudioPillars: true,
  },
  cta: {
    id: 'cta',
    featuredRig: 'finale-convergence',
    rimHex: '#FF3038',
    counterHex: '#FFFFFF',
    skyHex: '#FFFFFF',
    fogHex: '#130709',
    moteTintHex: '#FF3038',
    fogDensity: 0.026,
    rimIntensity: 36,
    counterIntensity: 22,
    tunnelSpeed: 2.4,
    gateSpin: 2.0,
    moteFlow: 'vortex',
    moteSpeedMult: 1.9,
    backdropWash:
      'radial-gradient(ellipse 90% 70% at 50% 50%, rgba(255,48,56,0.34) 0%, rgba(255,255,255,0.08) 48%, transparent 82%)',
    ambientGlowLeft: 'rgba(255, 48, 56, 0.48)',
    ambientGlowRight: 'rgba(255, 255, 255, 0.22)',
    beamAngleDeg: 0,
    camOffsetX: 0,
    camOffsetY: 0,
    camFovDelta: 3.5,
    showSpeedStreaks: true,
    showStarburst: true,
  },
};

export interface SectionDetailState {
  selectedGoal?: string;
  facilityTab?: 'gallery' | '3d';
  facilityCategory?: string;
}

/**
 * Computes the active section's 3D & atmospheric background preset,
 * modulated live by user interactions inside Facility Studio & Goal Selector.
 */
export function resolveSectionAtmosphere(
  activeSection: string,
  details?: SectionDetailState
): SectionAtmospherePreset {
  const base = SECTION_PRESETS[activeSection] || SECTION_PRESETS.hero;

  if (activeSection === 'facility' && details) {
    if (details.facilityTab === '3d') {
      return {
        ...base,
        rimHex: '#38BDF8',
        counterHex: '#FF3038',
        moteTintHex: '#7DD3FC',
        rimIntensity: 32,
        counterIntensity: 22,
        moteFlow: 'radar-orbit',
        backdropWash:
          'radial-gradient(ellipse 90% 70% at 50% 45%, rgba(56,189,248,0.32) 0%, rgba(255,48,56,0.16) 55%, transparent 85%)',
        ambientGlowLeft: 'rgba(56, 189, 248, 0.42)',
        ambientGlowRight: 'rgba(255, 48, 56, 0.34)',
        showRadarRings: true,
        showFloorGrid: true,
        gridColor: 'rgba(56, 189, 248, 0.36)',
      };
    }
    if (details.facilityCategory === 'Cardio Workout') {
      return {
        ...base,
        rimHex: '#FF4522',
        counterHex: '#22D3EE',
        moteTintHex: '#22D3EE',
        tunnelSpeed: 2.4,
        moteFlow: 'diagonal-sprint',
        moteSpeedMult: 1.9,
        backdropWash:
          'radial-gradient(ellipse 90% 70% at 55% 45%, rgba(34,211,238,0.26) 0%, rgba(255,69,34,0.22) 55%, transparent 85%)',
        showSpeedStreaks: true,
      };
    }
    if (details.facilityCategory === 'Strength Training' || details.facilityCategory === 'Free Weights') {
      return {
        ...base,
        rimHex: '#FF3038',
        counterHex: '#E5E7EB',
        moteTintHex: '#FCA5A5',
        tunnelSpeed: 1.15,
        rimIntensity: 32,
        moteFlow: 'ascend',
        backdropWash:
          'radial-gradient(ellipse 90% 70% at 45% 45%, rgba(255,48,56,0.3) 0%, rgba(229,231,235,0.12) 55%, transparent 85%)',
      };
    }
  }

  if (activeSection === 'goals' && details?.selectedGoal) {
    switch (details.selectedGoal) {
      case 'Build Muscle':
        return {
          ...base,
          rimHex: '#FF3038',
          counterHex: '#F87171',
          fogHex: '#15080A',
          moteTintHex: '#FCA5A5',
          tunnelSpeed: 1.35,
          moteFlow: 'ascend',
          moteSpeedMult: 1.35,
          backdropWash:
            'radial-gradient(ellipse 85% 65% at 62% 50%, rgba(255,48,56,0.32) 0%, rgba(248,113,113,0.16) 55%, transparent 85%)',
          ambientGlowLeft: 'rgba(255, 48, 56, 0.44)',
          ambientGlowRight: 'rgba(248, 113, 113, 0.28)',
        };
      case 'Lose Weight':
        return {
          ...base,
          rimHex: '#F97316',
          counterHex: '#FF3038',
          fogHex: '#170B06',
          moteTintHex: '#FDBA74',
          tunnelSpeed: 2.25,
          moteFlow: 'diagonal-sprint',
          moteSpeedMult: 1.95,
          backdropWash:
            'radial-gradient(ellipse 85% 65% at 62% 50%, rgba(249,115,22,0.32) 0%, rgba(255,48,56,0.2) 55%, transparent 85%)',
          ambientGlowLeft: 'rgba(249, 115, 22, 0.44)',
          ambientGlowRight: 'rgba(255, 48, 56, 0.34)',
          showSpeedStreaks: true,
        };
      case 'Improve Strength':
        return {
          ...base,
          rimHex: '#DC2626',
          counterHex: '#E5E7EB',
          fogHex: '#11090B',
          moteTintHex: '#E5E7EB',
          tunnelSpeed: 1.05,
          gateSpin: 1.1,
          moteFlow: 'drift',
          moteSpeedMult: 1.15,
          backdropWash:
            'radial-gradient(ellipse 85% 65% at 62% 50%, rgba(220,38,38,0.3) 0%, rgba(229,231,235,0.16) 55%, transparent 85%)',
          ambientGlowLeft: 'rgba(220, 38, 38, 0.42)',
          ambientGlowRight: 'rgba(229, 231, 235, 0.28)',
          showFloorGrid: true,
          gridColor: 'rgba(220, 38, 38, 0.32)',
        };
      case 'Improve Endurance':
        return {
          ...base,
          rimHex: '#06B6D4',
          counterHex: '#FF3038',
          fogHex: '#061318',
          moteTintHex: '#22D3EE',
          tunnelSpeed: 2.45,
          gateSpin: 2.0,
          moteFlow: 'diagonal-sprint',
          moteSpeedMult: 2.0,
          backdropWash:
            'radial-gradient(ellipse 85% 65% at 62% 50%, rgba(6,182,212,0.32) 0%, rgba(255,48,56,0.16) 55%, transparent 85%)',
          ambientGlowLeft: 'rgba(6, 182, 212, 0.44)',
          ambientGlowRight: 'rgba(255, 48, 56, 0.28)',
          showSpeedStreaks: true,
        };
      case 'Stay Fit':
        return {
          ...base,
          rimHex: '#10B981',
          counterHex: '#C5C5C5',
          fogHex: '#06140F',
          moteTintHex: '#34D399',
          tunnelSpeed: 1.2,
          moteFlow: 'radar-orbit',
          moteSpeedMult: 1.1,
          backdropWash:
            'radial-gradient(ellipse 85% 65% at 62% 50%, rgba(16,185,129,0.3) 0%, rgba(197,197,197,0.14) 55%, transparent 85%)',
          ambientGlowLeft: 'rgba(16, 185, 129, 0.4)',
          ambientGlowRight: 'rgba(197, 197, 197, 0.24)',
          showRadarRings: true,
        };
      default:
        return {
          ...base,
          rimHex: '#FB7185',
          counterHex: '#FF3038',
          fogHex: '#14090E',
          moteTintHex: '#FDA4AF',
          tunnelSpeed: 1.5,
          moteFlow: 'vortex',
          moteSpeedMult: 1.4,
          backdropWash:
            'radial-gradient(ellipse 85% 65% at 62% 50%, rgba(251,113,133,0.3) 0%, rgba(255,48,56,0.2) 55%, transparent 85%)',
          ambientGlowLeft: 'rgba(251, 113, 133, 0.4)',
          ambientGlowRight: 'rgba(255, 48, 56, 0.34)',
        };
    }
  }

  return base;
}

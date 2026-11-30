import React, { useEffect, useState } from 'react';
import {
  APIProvider,
  APILoadingStatus,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { Check, Clock, Copy, MapPin, MessageCircle, Navigation, Phone } from 'lucide-react';
import { buildWhatsAppUrl, GOOGLE_MAPS_API_KEY, GYM_CONTACT } from '../lib/maps';
import type { SiteContent } from '../types/gym';
import {
  CinematicImageCurtain,
  CinematicTextReveal,
  KineticSpotlightCard,
  ScrollSectionStage,
} from './CinematicMotion';

// Initial Rajendranagar Mandal, Hyderabad viewport centered near NIRD Arch / 8CC2+VR
const RAJENDRANAGAR_DEFAULT_CENTER = { lat: 17.3215, lng: 78.4017 };
const GMP_ATTRIBUTION_IDS = ['gmp_mcp_codeassist_v1_aistudio'];

interface MapInnerProps {
  siteContent: SiteContent;
}

const GymMapInner: React.FC<MapInnerProps> = ({ siteContent }) => {
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const status = useApiLoadingStatus();
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(true);
  const [resolvedPos, setResolvedPos] = useState<{ lat: number; lng: number }>(
    RAJENDRANAGAR_DEFAULT_CENTER
  );
  const [resolvedTitle, setResolvedTitle] = useState(siteContent.businessName);
  const [resolvedAddr, setResolvedAddr] = useState(siteContent.address);

  useEffect(() => {
    if (!placesLib || !map) return;
    let cancelled = false;

    const locateGym = async () => {
      try {
        const { places } = await placesLib.Place.searchByText({
          textQuery: `${siteContent.businessName}, ${siteContent.plusCode}, Hyderabad`,
          fields: ['location', 'displayName', 'formattedAddress'],
          maxResultCount: 1,
        });
        if (cancelled || !places || places.length === 0) return;
        const first = places[0];
        if (first.location) {
          const coords = { lat: first.location.lat(), lng: first.location.lng() };
          setResolvedPos(coords);
          map.panTo(coords);
          map.setZoom(16);
        }
        if (first.displayName) setResolvedTitle(first.displayName);
        if (first.formattedAddress) setResolvedAddr(first.formattedAddress);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (
          msg.includes('RESOURCE_EXHAUSTED') ||
          msg.includes('OVER_QUERY_LIMIT') ||
          msg.includes('429') ||
          msg.includes('Quota')
        ) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        console.warn('Places lookup fallback:', err);
      }
    };

    void locateGym();
    return () => {
      cancelled = true;
    };
  }, [placesLib, map, siteContent.businessName, siteContent.plusCode]);

  if (status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[#121214] p-6 text-center">
        <MapPin className="w-8 h-8 text-[#FF3038] mb-3" />
        <p className="font-display text-xl uppercase tracking-wide text-white">
          {siteContent.businessName}
        </p>
        <p className="text-sm text-[#A5A5A5] max-w-sm mt-2">{siteContent.address}</p>
        <p className="text-xs font-mono-tabular text-[#C5C5C5] mt-2">
          Plus Code: {siteContent.plusCode}
        </p>
        <a
          href={siteContent.mapsDirectionsUrl || GYM_CONTACT.directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 bg-[#FF3038] text-white text-xs font-semibold uppercase tracking-wider rounded hover:bg-[#e0242b] transition-colors"
        >
          <Navigation className="w-4 h-4" />
          Open in Google Maps
        </a>
      </div>
    );
  }

  return (
    <GoogleMap
      defaultCenter={RAJENDRANAGAR_DEFAULT_CENTER}
      defaultZoom={15}
      mapId="DEMO_MAP_ID"
      gestureHandling="greedy"
      internalUsageAttributionIds={GMP_ATTRIBUTION_IDS}
      className="w-full h-full"
    >
      <AdvancedMarker
        ref={markerRef}
        position={resolvedPos}
        title={resolvedTitle}
        onClick={() => setInfoOpen(true)}
      >
        <Pin background="#FF3038" borderColor="#FFFFFF" glyphColor="#FFFFFF" scale={1.15} />
      </AdvancedMarker>
      {infoOpen && marker && (
        <InfoWindow anchor={marker} onCloseClick={() => setInfoOpen(false)} maxWidth={260}>
          <div className="text-neutral-900 p-1">
            <p className="font-bold text-sm">{resolvedTitle}</p>
            <p className="text-xs text-neutral-600 mt-1">{resolvedAddr}</p>
            <p className="text-xs font-medium text-red-600 mt-1">{siteContent.closingTimeLabel}</p>
          </div>
        </InfoWindow>
      )}
    </GoogleMap>
  );
};

interface LocationMapSectionProps {
  siteContent: SiteContent;
}

export const LocationMapSection: React.FC<LocationMapSectionProps> = ({ siteContent }) => {
  const [copied, setCopied] = useState(false);

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(`${siteContent.businessName}, ${siteContent.address}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const whatsappUrl = buildWhatsAppUrl(
    siteContent.whatsappNumber,
    'Hello MAXX FITNESS, I am interested in visiting your gym. Please share the available timings.'
  );

  return (
    <section id="location" className="relative py-24 px-6 lg:px-10 bg-[#0c0c0e]/28 border-t border-white/10">
      <ScrollSectionStage chapterNumber="11" chapterLabel="Location & Hours" revealVariant="radar-lock">
        <div className="max-w-7xl mx-auto">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-mono-tabular uppercase tracking-[0.22em] text-[#FF3038]">
            Rajendranagar Mandal · Hyderabad
          </p>
          <CinematicTextReveal variant="aperture-zoom">
            <h2 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-white mt-2 text-balance-head">
              FIND YOUR FITNESS DESTINATION.
            </h2>
          </CinematicTextReveal>
          <p className="text-[#A5A5A5] mt-3 text-base leading-relaxed">
            Conveniently located opposite NIRD Arch in Rajendranagar Mandal. Visit us in person or message our team before dropping by.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: Verified Address, Actions & Schedule */}
          <KineticSpotlightCard
            maxTilt={3.5}
            className="lg:col-span-5 bg-[#131315]/94 border border-white/10 rounded-xl p-6 sm:p-8 flex flex-col justify-between gap-8 hover:border-[#FF3038]/50"
          >
            <div className="relative z-10 space-y-6">
              <div>
                <h3 className="font-display text-2xl font-bold uppercase tracking-wide text-white">
                  {siteContent.businessName}
                </h3>
                <p className="text-sm text-[#A5A5A5] mt-2 leading-relaxed">{siteContent.address}</p>
                <p className="text-xs font-mono-tabular text-[#C5C5C5] mt-2">
                  Google Plus Code: {siteContent.plusCode}
                </p>
              </div>

              <div className="pt-4 border-t border-white/10 flex flex-wrap gap-3">
                <a
                  href={siteContent.mapsDirectionsUrl || GYM_CONTACT.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#FF3038] text-white text-xs font-semibold uppercase tracking-wider rounded hover:bg-[#e0242b] transition-colors whitespace-nowrap"
                >
                  <Navigation className="w-4 h-4" />
                  Get Directions
                </a>
                <a
                  href={`tel:${siteContent.phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1c1c20] border border-white/15 text-white text-xs font-semibold uppercase tracking-wider rounded hover:border-white/35 transition-colors whitespace-nowrap"
                >
                  <Phone className="w-4 h-4" />
                  Call Now
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1c1c20] border border-white/15 text-white text-xs font-semibold uppercase tracking-wider rounded hover:border-[#25D366]/60 transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 text-[#25D366]" />
                  WhatsApp
                </a>
                <button
                  type="button"
                  onClick={handleCopyAddress}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-transparent border border-white/15 text-[#C5C5C5] text-xs font-semibold uppercase tracking-wider rounded hover:text-white hover:border-white/35 transition-colors whitespace-nowrap"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      Address Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      Copy Address
                    </>
                  )}
                </button>
              </div>

              {/* Weekly Schedule */}
              <div className="pt-4 border-t border-white/10">
                <div className="flex items-center justify-between mb-3">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white">
                    <Clock className="w-4 h-4 text-[#FF3038]" />
                    Operating Hours
                  </span>
                  <span className="text-xs font-mono-tabular text-[#C5C5C5]">
                    {siteContent.closingTimeLabel}
                  </span>
                </div>
                <ul className="space-y-1.5 text-xs text-[#A5A5A5] font-mono-tabular">
                  {siteContent.openingHours.map((line, i) => (
                    <li key={i} className="flex items-start justify-between gap-3 py-1 border-b border-white/5 last:border-b-0">
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="relative z-10 text-xs text-[#A5A5A5]">
              Direct Phone:{' '}
              <a
                href={`tel:${siteContent.phone.replace(/\s+/g, '')}`}
                className="text-white font-mono-tabular hover:text-[#FF3038] transition-colors"
              >
                {siteContent.phone}
              </a>
            </div>
          </KineticSpotlightCard>

          {/* Right: Interactive Google Map with Cinematic Shutter Wipe */}
          <CinematicImageCurtain
            direction="right"
            parallax={false}
            className="lg:col-span-7 min-h-[420px] lg:min-h-[520px] rounded-xl border border-white/10 bg-[#131315]"
          >
            {GOOGLE_MAPS_API_KEY ? (
              <APIProvider apiKey={GOOGLE_MAPS_API_KEY} language="en" region="IN">
                <div className="w-full h-[420px] lg:h-[520px]">
                  <GymMapInner siteContent={siteContent} />
                </div>
              </APIProvider>
            ) : (
              <div className="w-full h-[420px] lg:h-[520px] flex flex-col items-center justify-center p-8 text-center bg-[#121214]">
                <MapPin className="w-10 h-10 text-[#FF3038] mb-3" />
                <h3 className="font-display text-2xl uppercase tracking-wide text-white">
                  {siteContent.businessName}
                </h3>
                <p className="text-sm text-[#A5A5A5] max-w-md mt-2">{siteContent.address}</p>
                <p className="text-xs font-mono-tabular text-[#C5C5C5] mt-2">
                  Plus Code: {siteContent.plusCode}
                </p>
                <a
                  href={siteContent.mapsDirectionsUrl || GYM_CONTACT.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex items-center gap-2 px-6 py-3 bg-[#FF3038] text-white text-xs font-semibold uppercase tracking-wider rounded hover:bg-[#e0242b] transition-colors"
                >
                  <Navigation className="w-4 h-4" />
                  Launch Google Maps Directions
                </a>
              </div>
            )}
          </CinematicImageCurtain>
        </div>
        </div>
      </ScrollSectionStage>
    </section>
  );
};

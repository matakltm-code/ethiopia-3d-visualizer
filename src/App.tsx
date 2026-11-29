import { useCallback, useEffect, useMemo, useState } from 'react';
import { MapCanvas } from './atlas/MapCanvas';
import { AtlasHud } from './components/AtlasHud';
import {
  AtlasDepth,
  GUIDED_TOUR_STOP_IDS,
  getPlaceById,
  getRegionById,
  getZoneById,
} from './data/ethiopiaAtlas';

export default function App() {
  const [depth, setDepth] = useState<AtlasDepth>('country');
  const [selectedRegionId, setSelectedRegionId] = useState<string | null>(null);
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(null);
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const [reliefBoost, setReliefBoost] = useState(false);
  const [showRift, setShowRift] = useState(true);
  const [showLandmarks, setShowLandmarks] = useState(true);
  const [tourActive, setTourActive] = useState(false);
  const [tourPaused, setTourPaused] = useState(false);
  const [tourIndex, setTourIndex] = useState(0);
  const [bearingDeg, setBearingDeg] = useState(0);
  const [resetSignal, setResetSignal] = useState(0);
  const [sheetOpen, setSheetOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 960 : false
  );

  const selectedRegion = useMemo(() => getRegionById(selectedRegionId), [selectedRegionId]);

  const selectedZone = useMemo(() => {
    if (!selectedRegion) return null;
    return getZoneById(selectedZoneId) ?? selectedRegion.zones[0] ?? null;
  }, [selectedRegion, selectedZoneId]);

  const selectedPlace = useMemo(() => {
    if (!selectedRegion) return null;
    return getPlaceById(selectedPlaceId) ?? selectedRegion.places[0] ?? null;
  }, [selectedRegion, selectedPlaceId]);

  const focusTourStop = useCallback((idx: number) => {
    const safeIdx = ((idx % GUIDED_TOUR_STOP_IDS.length) + GUIDED_TOUR_STOP_IDS.length) % GUIDED_TOUR_STOP_IDS.length;
    const stopId = GUIDED_TOUR_STOP_IDS[safeIdx];
    const place = getPlaceById(stopId);
    if (!place) return;
    setTourIndex(safeIdx);
    setSelectedRegionId(place.regionId);
    setSelectedZoneId(place.zoneId);
    setSelectedPlaceId(place.id);
    setDepth('place');
    if (typeof window !== 'undefined' && window.innerWidth >= 960) {
      setSheetOpen(true);
    } else {
      setSheetOpen(false);
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    const baseTitle = 'Ethiopia 3D Visualizer – Interactive 3D Regional Atlas';
    if (depth === 'place' && selectedPlace && selectedRegion) {
      document.title = `${selectedPlace.name}, ${selectedRegion.shortName} · Ethiopia 3D Visualizer`;
    } else if (depth === 'territory' && selectedZone && selectedRegion) {
      document.title = `${selectedZone.displayName}, ${selectedRegion.shortName} · Ethiopia 3D Visualizer`;
    } else if (depth === 'region' && selectedRegion) {
      document.title = `${selectedRegion.name} · Ethiopia 3D Visualizer`;
    } else {
      document.title = baseTitle;
    }

    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;
    let canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.rel = 'canonical';
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.href = canonicalUrl;

    let ogUrlMeta = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (!ogUrlMeta) {
      ogUrlMeta = document.createElement('meta');
      ogUrlMeta.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrlMeta);
    }
    ogUrlMeta.content = canonicalUrl;
  }, [depth, selectedPlace, selectedRegion, selectedZone]);

  useEffect(() => {
    if (!tourActive || tourPaused) return;
    const timer = window.setTimeout(() => {
      focusTourStop(tourIndex + 1);
    }, 5200);
    return () => window.clearTimeout(timer);
  }, [focusTourStop, tourActive, tourIndex, tourPaused]);

  const handleToggleTour = useCallback(() => {
    setTourActive((prev) => {
      if (prev) {
        setTourPaused(false);
        return false;
      }
      setShowLandmarks(true);
      setTourPaused(false);
      focusTourStop(0);
      return true;
    });
  }, [focusTourStop]);

  const handleTourTogglePause = useCallback(() => {
    setTourPaused((p) => !p);
  }, []);

  const handleTourStep = useCallback(
    (delta: -1 | 1) => {
      focusTourStop(tourIndex + delta);
    },
    [focusTourStop, tourIndex]
  );

  const handleSelectCountry = useCallback(() => {
    setTourActive(false);
    setTourPaused(false);
    setDepth('country');
    setSelectedRegionId(null);
    setSelectedZoneId(null);
    setSelectedPlaceId(null);
    if (typeof window !== 'undefined' && window.innerWidth < 960) {
      setSheetOpen(false);
    }
    setResetSignal((s) => s + 1);
  }, []);

  const handleSelectRegion = useCallback((regionId: string) => {
    const region = getRegionById(regionId);
    if (!region) return;
    setTourActive(false);
    setTourPaused(false);
    setSelectedRegionId(region.id);
    setSelectedZoneId(null);
    setSelectedPlaceId(null);
    setDepth('region');
    setSheetOpen(true);
  }, []);

  const handleSelectZone = useCallback((regionId: string, zoneId: string) => {
    const region = getRegionById(regionId);
    if (!region) return;
    setTourActive(false);
    setTourPaused(false);
    setSelectedRegionId(region.id);
    setSelectedZoneId(zoneId);
    setSelectedPlaceId(null);
    setDepth('territory');
    setSheetOpen(true);
  }, []);

  const handleSelectPlace = useCallback((regionId: string, placeId: string) => {
    const region = getRegionById(regionId);
    const place = getPlaceById(placeId);
    if (!region || !place) return;
    setTourActive(false);
    setTourPaused(false);
    setSelectedRegionId(region.id);
    setSelectedZoneId(place.zoneId);
    setSelectedPlaceId(place.id);
    setDepth('place');
    setSheetOpen(true);
  }, []);

  const handleBack = useCallback(() => {
    setTourActive(false);
    setTourPaused(false);
    if (depth === 'place') {
      setSelectedPlaceId(null);
      setDepth(selectedZoneId ? 'territory' : 'region');
      return;
    }
    if (depth === 'territory') {
      setSelectedZoneId(null);
      setDepth('region');
      return;
    }
    if (depth === 'region') {
      handleSelectCountry();
    }
  }, [depth, handleSelectCountry, selectedZoneId]);

  const handleSetDepth = useCallback(
    (nextDepth: AtlasDepth) => {
      setTourActive(false);
      setTourPaused(false);
      if (nextDepth === 'country') {
        handleSelectCountry();
        return;
      }
      if (!selectedRegion) return;
      if (nextDepth === 'region') {
        setSelectedZoneId(null);
        setSelectedPlaceId(null);
        setDepth('region');
      } else if (nextDepth === 'territory') {
        const zId = selectedZoneId ?? selectedRegion.zones[0]?.id ?? null;
        if (!zId) return;
        setSelectedZoneId(zId);
        setSelectedPlaceId(null);
        setDepth('territory');
      } else if (nextDepth === 'place') {
        const p = getPlaceById(selectedPlaceId) ?? selectedRegion.places[0] ?? null;
        if (!p) return;
        setSelectedZoneId(p.zoneId);
        setSelectedPlaceId(p.id);
        setDepth('place');
      }
      setSheetOpen(true);
    },
    [handleSelectCountry, selectedPlaceId, selectedRegion, selectedZoneId]
  );

  const handleResetView = useCallback(() => {
    setResetSignal((s) => s + 1);
  }, []);

  const handleToggleSheet = useCallback((open?: boolean) => {
    setSheetOpen((prev) => (typeof open === 'boolean' ? open : !prev));
  }, []);

  return (
    <main className="relative w-full h-full overflow-hidden bg-[#0c100e] text-[#f3ecdf]">
      <MapCanvas
        depth={depth}
        selectedRegionId={selectedRegionId}
        selectedTerritoryId={selectedZoneId}
        selectedPlaceId={selectedPlaceId}
        reliefBoost={reliefBoost}
        showRift={showRift}
        showLandmarks={showLandmarks}
        tourActive={tourActive}
        resetSignal={resetSignal}
        onSelectRegion={handleSelectRegion}
        onSelectTerritory={handleSelectZone}
        onSelectPlace={handleSelectPlace}
        onBearingChange={setBearingDeg}
      />

      <AtlasHud
        depth={depth}
        selectedRegion={selectedRegion}
        selectedZone={selectedZone}
        selectedPlace={selectedPlace}
        reliefBoost={reliefBoost}
        showRift={showRift}
        showLandmarks={showLandmarks}
        tourActive={tourActive}
        tourPaused={tourPaused}
        tourIndex={tourIndex}
        tourTotal={GUIDED_TOUR_STOP_IDS.length}
        bearingDeg={bearingDeg}
        sheetOpen={sheetOpen}
        onToggleSheet={handleToggleSheet}
        onToggleRelief={() => setReliefBoost((v) => !v)}
        onToggleRift={() => setShowRift((v) => !v)}
        onToggleLandmarks={() => setShowLandmarks((v) => !v)}
        onToggleTour={handleToggleTour}
        onTourTogglePause={handleTourTogglePause}
        onTourStep={handleTourStep}
        onResetView={handleResetView}
        onBack={handleBack}
        onSelectCountry={handleSelectCountry}
        onSelectRegion={handleSelectRegion}
        onSelectZone={handleSelectZone}
        onSelectPlace={handleSelectPlace}
        onSetDepth={handleSetDepth}
      />
    </main>
  );
}

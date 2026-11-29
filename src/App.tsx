import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import type { CameraActionKind, CameraCommand, MapColorMode } from './atlas/MapCanvas';
import { AtlasHud } from './components/AtlasHud';
import {
  AtlasDepth,
  AtlasZone,
  GUIDED_TOUR_STOP_IDS,
  getPlaceById,
  getRegionById,
} from './data/ethiopiaAtlas';
import { getCachedZoneById, loadRegionZones } from './data/zoneDetails';

const MapCanvas = lazy(() =>
  import('./atlas/MapCanvas').then((m) => ({ default: m.MapCanvas }))
);

interface InitialUrlState {
  depth: AtlasDepth;
  regionId: string | null;
  zoneId: string | null;
  placeId: string | null;
  mapMode: MapColorMode;
}

function readInitialUrlState(): InitialUrlState {
  const fallback: InitialUrlState = {
    depth: 'country',
    regionId: null,
    zoneId: null,
    placeId: null,
    mapMode: 'regions',
  };
  if (typeof window === 'undefined') return fallback;

  const params = new URLSearchParams(window.location.search);
  const mapMode: MapColorMode = params.get('mode') === 'elevation' ? 'elevation' : 'regions';

  const placeParam = params.get('place');
  if (placeParam) {
    const place = getPlaceById(placeParam);
    if (place) {
      return {
        depth: 'place',
        regionId: place.regionId,
        zoneId: place.zoneId,
        placeId: place.id,
        mapMode,
      };
    }
  }

  const zoneParam = params.get('zone');
  if (zoneParam) {
    const region = getRegionById(zoneParam.slice(0, 4));
    if (region) {
      return {
        depth: 'territory',
        regionId: region.id,
        zoneId: zoneParam,
        placeId: null,
        mapMode,
      };
    }
  }

  const regionParam = params.get('region');
  if (regionParam) {
    const region = getRegionById(regionParam);
    if (region) {
      return {
        depth: 'region',
        regionId: region.id,
        zoneId: null,
        placeId: null,
        mapMode,
      };
    }
  }

  return { ...fallback, mapMode };
}

export default function App() {
  const [initialUrl] = useState<InitialUrlState>(readInitialUrlState);
  const [depth, setDepth] = useState<AtlasDepth>(initialUrl.depth);
  const [selectedRegionId, setSelectedRegionId] = useState<string | null>(initialUrl.regionId);
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(initialUrl.zoneId);
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(initialUrl.placeId);
  const [reliefBoost, setReliefBoost] = useState(false);
  const [showRift, setShowRift] = useState(true);
  const [showLandmarks, setShowLandmarks] = useState(true);
  const [mapMode, setMapMode] = useState<MapColorMode>(initialUrl.mapMode);
  const [autoOrbit, setAutoOrbit] = useState(false);
  const [isTopDown, setIsTopDown] = useState(false);
  const [cameraCommand, setCameraCommand] = useState<CameraCommand | null>(null);
  const [tourActive, setTourActive] = useState(false);
  const [tourPaused, setTourPaused] = useState(false);
  const [tourIndex, setTourIndex] = useState(0);
  const [bearingDeg, setBearingDeg] = useState(0);
  const [resetSignal, setResetSignal] = useState(0);
  const [sceneReady, setSceneReady] = useState(false);
  const [loadedZonesByRegion, setLoadedZonesByRegion] = useState<Record<string, AtlasZone[]>>({});
  const [sheetOpen, setSheetOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth >= 960 || initialUrl.depth !== 'country';
  });

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  // Failsafe so slow devices or throttled WebGL never stay behind the splash
  useEffect(() => {
    if (sceneReady) return;
    const timer = window.setTimeout(() => {
      setSceneReady(true);
    }, 2800);
    return () => window.clearTimeout(timer);
  }, [sceneReady]);

  // Lazy-load detailed zone boundaries & narratives only for the selected region
  useEffect(() => {
    if (!selectedRegionId || loadedZonesByRegion[selectedRegionId]) return;
    let cancelled = false;
    void loadRegionZones(selectedRegionId)
      .then((zones) => {
        if (cancelled) return;
        setLoadedZonesByRegion((prev) =>
          prev[selectedRegionId] ? prev : { ...prev, [selectedRegionId]: zones }
        );
      })
      .catch(() => {
        // Keep graceful empty state if chunk fails offline
      });
    return () => {
      cancelled = true;
    };
  }, [loadedZonesByRegion, selectedRegionId]);

  const selectedRegion = useMemo(() => getRegionById(selectedRegionId), [selectedRegionId]);

  const selectedRegionZones = useMemo(
    () => (selectedRegionId ? loadedZonesByRegion[selectedRegionId] ?? [] : []),
    [loadedZonesByRegion, selectedRegionId]
  );

  const zonesLoading = Boolean(
    selectedRegion && selectedRegion.zoneCount > 0 && !loadedZonesByRegion[selectedRegion.id]
  );

  const selectedZone = useMemo(() => {
    if (!selectedRegion) return null;
    if (selectedZoneId) {
      return (
        selectedRegionZones.find((z) => z.id === selectedZoneId) ??
        getCachedZoneById(selectedZoneId) ??
        null
      );
    }
    return selectedRegionZones[0] ?? null;
  }, [selectedRegion, selectedRegionZones, selectedZoneId]);

  const selectedPlace = useMemo(() => {
    if (!selectedRegion) return null;
    return getPlaceById(selectedPlaceId) ?? selectedRegion.places[0] ?? null;
  }, [selectedRegion, selectedPlaceId]);

  const focusTourStop = useCallback((idx: number) => {
    const safeIdx =
      ((idx % GUIDED_TOUR_STOP_IDS.length) + GUIDED_TOUR_STOP_IDS.length) %
      GUIDED_TOUR_STOP_IDS.length;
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

  // Sync URL query params + document metadata for shareable links & SEO
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const params = new URLSearchParams(window.location.search);
    if (selectedRegionId && depth !== 'country') {
      params.set('region', selectedRegionId);
    } else {
      params.delete('region');
    }

    if (selectedZoneId && (depth === 'territory' || depth === 'place')) {
      params.set('zone', selectedZoneId);
    } else {
      params.delete('zone');
    }

    if (selectedPlaceId && depth === 'place') {
      params.set('place', selectedPlaceId);
    } else {
      params.delete('place');
    }

    if (mapMode === 'elevation') {
      params.set('mode', 'elevation');
    } else {
      params.delete('mode');
    }

    const search = params.toString();
    const nextUrl = `${window.location.pathname}${search ? `?${search}` : ''}${window.location.hash}`;
    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (nextUrl !== currentUrl) {
      window.history.replaceState(null, '', nextUrl);
    }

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

    const canonicalUrl = `${window.location.origin}${window.location.pathname}${search ? `?${search}` : ''}`;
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
  }, [
    depth,
    mapMode,
    selectedPlace,
    selectedPlaceId,
    selectedRegion,
    selectedRegionId,
    selectedZone,
    selectedZoneId,
  ]);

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
        if (selectedRegion.zoneCount === 0) return;
        const zId = selectedZoneId ?? selectedRegionZones[0]?.id ?? null;
        if (zId) {
          setSelectedZoneId(zId);
          setSelectedPlaceId(null);
          setDepth('territory');
        } else {
          void loadRegionZones(selectedRegion.id)
            .then((zones) => {
              setLoadedZonesByRegion((prev) =>
                prev[selectedRegion.id] ? prev : { ...prev, [selectedRegion.id]: zones }
              );
              if (!zones[0]) return;
              setSelectedZoneId(zones[0].id);
              setSelectedPlaceId(null);
              setDepth('territory');
            })
            .catch(() => {});
        }
      } else if (nextDepth === 'place') {
        const p = getPlaceById(selectedPlaceId) ?? selectedRegion.places[0] ?? null;
        if (!p) return;
        setSelectedZoneId(p.zoneId);
        setSelectedPlaceId(p.id);
        setDepth('place');
      }
      setSheetOpen(true);
    },
    [handleSelectCountry, selectedPlaceId, selectedRegion, selectedRegionZones, selectedZoneId]
  );

  const handlePrefetchRegion = useCallback(
    (regionId: string) => {
      if (loadedZonesByRegion[regionId]) return;
      void loadRegionZones(regionId)
        .then((zones) => {
          setLoadedZonesByRegion((prev) =>
            prev[regionId] ? prev : { ...prev, [regionId]: zones }
          );
        })
        .catch(() => {});
    },
    [loadedZonesByRegion]
  );

  const handleResetView = useCallback(() => {
    setAutoOrbit(false);
    setResetSignal((s) => s + 1);
  }, []);

  const handleToggleSheet = useCallback((open?: boolean) => {
    setSheetOpen((prev) => (typeof open === 'boolean' ? open : !prev));
  }, []);

  const handleToggleMapMode = useCallback(() => {
    setMapMode((prev) => (prev === 'regions' ? 'elevation' : 'regions'));
  }, []);

  const handleToggleAutoOrbit = useCallback(() => {
    setTourActive(false);
    setTourPaused(false);
    setAutoOrbit((prev) => !prev);
  }, []);

  const handleCameraAction = useCallback((kind: CameraActionKind) => {
    setCameraCommand((prev) => ({
      kind,
      seq: (prev?.seq ?? 0) + 1,
    }));
  }, []);

  return (
    <main className="relative w-full h-full overflow-hidden bg-[#0c100e] text-[#f3ecdf]">
      <Suspense fallback={null}>
        <MapCanvas
          depth={depth}
          selectedRegionId={selectedRegionId}
          selectedTerritoryId={selectedZoneId}
          selectedPlaceId={selectedPlaceId}
          reliefBoost={reliefBoost}
          showRift={showRift}
          showLandmarks={showLandmarks}
          mapMode={mapMode}
          autoOrbit={autoOrbit}
          cameraCommand={cameraCommand}
          tourActive={tourActive}
          resetSignal={resetSignal}
          onSelectRegion={handleSelectRegion}
          onSelectTerritory={handleSelectZone}
          onSelectPlace={handleSelectPlace}
          onBearingChange={setBearingDeg}
          onViewModeChange={setIsTopDown}
          onReady={handleSceneReady}
        />
      </Suspense>

      <AtlasHud
        depth={depth}
        selectedRegion={selectedRegion}
        selectedRegionZones={selectedRegionZones}
        zonesLoading={zonesLoading}
        selectedZone={selectedZone}
        selectedPlace={selectedPlace}
        reliefBoost={reliefBoost}
        showRift={showRift}
        showLandmarks={showLandmarks}
        mapMode={mapMode}
        autoOrbit={autoOrbit}
        isTopDown={isTopDown}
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
        onToggleMapMode={handleToggleMapMode}
        onToggleAutoOrbit={handleToggleAutoOrbit}
        onCameraAction={handleCameraAction}
        onToggleTour={handleToggleTour}
        onTourTogglePause={handleTourTogglePause}
        onTourStep={handleTourStep}
        onResetView={handleResetView}
        onBack={handleBack}
        onSelectCountry={handleSelectCountry}
        onSelectRegion={handleSelectRegion}
        onPrefetchRegion={handlePrefetchRegion}
        onSelectZone={handleSelectZone}
        onSelectPlace={handleSelectPlace}
        onSetDepth={handleSetDepth}
      />

      {/* Seamless First-Paint Boot Curtain until WebGL Scene Renders Frame 1 */}
      <div
        aria-hidden={sceneReady}
        className={`fixed inset-0 z-40 flex flex-col items-center justify-center px-6 text-center transition-opacity duration-300 ${
          sceneReady ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
        style={{
          background: 'radial-gradient(circle at 50% 42%, #141c17 0%, #0c100e 68%)',
        }}
      >
        <div
          className="w-[68px] h-[68px] rounded-full border border-[#e2b15a]/35 flex items-center justify-center mb-5"
          style={{ animation: 'et-pulse-ring 2s ease-in-out infinite' }}
        >
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 2.5L19.5 7.5L21 15L14.5 21L7.5 19.5L3 12.5L6 5.5L12 2.5Z"
              stroke="#e2b15a"
              strokeWidth="1.5"
              strokeLinejoin="round"
              fill="rgba(31,106,69,0.28)"
            />
            <circle cx="11.5" cy="11.5" r="2.2" fill="#e2b15a" />
          </svg>
        </div>
        <div className="display text-2xl font-semibold tracking-tight text-[#f3ecdf]">
          Ethiopia 3D Visualizer
        </div>
        <div className="mt-1.5 text-[13px] text-[#a39886]">
          Setting the highlands and 3D terrain…
        </div>
        <div className="mt-5 w-[170px] h-0.5 bg-[#222a24] rounded-full overflow-hidden">
          <div
            className="w-1/2 h-full"
            style={{
              background: 'linear-gradient(90deg, transparent, #e2b15a, transparent)',
              animation: 'et-load-slide 1.25s ease-in-out infinite',
            }}
          />
        </div>
      </div>
    </main>
  );
}

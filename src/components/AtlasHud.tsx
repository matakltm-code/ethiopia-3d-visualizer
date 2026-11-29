import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  ExternalLink,
  Info,
  Landmark,
  Layers,
  Minus,
  Mountain,
  Orbit,
  Pause,
  Play,
  Plus,
  RotateCcw,
  RotateCw,
  Route,
  Search,
  Share2,
  SkipBack,
  SkipForward,
  Square,
  X,
} from 'lucide-react';
import type { CameraActionKind, MapColorMode } from '../atlas/MapCanvas';
import {
  AtlasDepth,
  AtlasPlace,
  AtlasRegion,
  AtlasZone,
  ETHIOPIA_OVERVIEW,
  ETHIOPIA_REGIONS,
  formatArea,
  getPlaceById,
} from '../data/ethiopiaAtlas';
import { LandmarkIcon } from './LandmarkIcon';

const SearchModal = lazy(() =>
  import('./SearchModal').then((m) => ({ default: m.SearchModal }))
);

const FEATURED_HIGHLIGHT_IDS = [
  'axum',
  'lalibela',
  'gondar',
  'harar',
  'konso',
  'hadar',
  'tiya',
  'melka-kunture',
  'erta-ale',
] as const;

export interface AtlasHudProps {
  depth: AtlasDepth;
  selectedRegion: AtlasRegion | null;
  selectedRegionZones: AtlasZone[];
  zonesLoading: boolean;
  selectedZone: AtlasZone | null;
  selectedPlace: AtlasPlace | null;
  reliefBoost: boolean;
  showRift: boolean;
  showLandmarks: boolean;
  mapMode: MapColorMode;
  autoOrbit: boolean;
  isTopDown: boolean;
  tourActive: boolean;
  tourPaused: boolean;
  tourIndex: number;
  tourTotal: number;
  bearingDeg: number;
  sheetOpen: boolean;
  onToggleSheet: (open?: boolean) => void;
  onToggleRelief: () => void;
  onToggleRift: () => void;
  onToggleLandmarks: () => void;
  onToggleMapMode: () => void;
  onToggleAutoOrbit: () => void;
  onCameraAction: (kind: CameraActionKind) => void;
  onToggleTour: () => void;
  onTourTogglePause: () => void;
  onTourStep: (delta: -1 | 1) => void;
  onResetView: () => void;
  onBack: () => void;
  onSelectCountry: () => void;
  onSelectRegion: (regionId: string) => void;
  onPrefetchRegion?: (regionId: string) => void;
  onSelectZone: (regionId: string, zoneId: string) => void;
  onSelectPlace: (regionId: string, placeId: string) => void;
  onSetDepth: (depth: AtlasDepth) => void;
}

export function AtlasHud({
  depth,
  selectedRegion,
  selectedRegionZones,
  zonesLoading,
  selectedZone,
  selectedPlace,
  reliefBoost,
  showRift,
  showLandmarks,
  mapMode,
  autoOrbit,
  isTopDown,
  tourActive,
  tourPaused,
  tourIndex,
  tourTotal,
  bearingDeg,
  sheetOpen,
  onToggleSheet,
  onToggleRelief,
  onToggleRift,
  onToggleLandmarks,
  onToggleMapMode,
  onToggleAutoOrbit,
  onCameraAction,
  onToggleTour,
  onTourTogglePause,
  onTourStep,
  onResetView,
  onBack,
  onSelectCountry,
  onSelectRegion,
  onPrefetchRegion,
  onSelectZone,
  onSelectPlace,
  onSetDepth,
}: AtlasHudProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const holdTimerRef = useRef<number | null>(null);

  const featuredHighlights = useMemo(
    () =>
      FEATURED_HIGHLIGHT_IDS.map((id) => getPlaceById(id)).filter(
        (p): p is AtlasPlace => Boolean(p)
      ),
    []
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = document.activeElement?.tagName;
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA';
      if (e.key === '/' && !searchOpen && !isTyping) {
        e.preventDefault();
        setSearchOpen(true);
      } else if (!searchOpen && !isTyping && (e.key === '+' || e.key === '=')) {
        e.preventDefault();
        onCameraAction('zoom-in');
      } else if (!searchOpen && !isTyping && (e.key === '-' || e.key === '_')) {
        e.preventDefault();
        onCameraAction('zoom-out');
      } else if (!searchOpen && !isTyping && e.key === 'ArrowLeft') {
        e.preventDefault();
        onCameraAction('rotate-left');
      } else if (!searchOpen && !isTyping && e.key === 'ArrowRight') {
        e.preventDefault();
        onCameraAction('rotate-right');
      } else if (e.key === 'Escape') {
        if (searchOpen) {
          setSearchOpen(false);
        } else if (tourActive) {
          onToggleTour();
        } else if (depth !== 'country') {
          onBack();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [depth, onBack, onCameraAction, onToggleTour, searchOpen, tourActive]);

  const stopHoldAction = () => {
    if (holdTimerRef.current !== null) {
      window.clearInterval(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  const startHoldAction = (kind: CameraActionKind) => {
    stopHoldAction();
    onCameraAction(kind);
    holdTimerRef.current = window.setInterval(() => {
      onCameraAction(kind);
    }, 200);
  };

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      if (holdTimerRef.current !== null) {
        window.clearInterval(holdTimerRef.current);
      }
    };
  }, []);

  const handleCopyShareLink = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(window.location.href);
      }
      setCopiedShare(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopiedShare(false), 1800);
    } catch {
      // Clipboard blocked on insecure context
    }
  };

  const depthSteps: { key: AtlasDepth; label: string; enabled: boolean }[] = [
    { key: 'country', label: 'Country', enabled: true },
    { key: 'region', label: 'Region', enabled: Boolean(selectedRegion) },
    {
      key: 'territory',
      label: 'Territory',
      enabled: Boolean(selectedRegion && (selectedZone || selectedRegion.zoneCount > 0)),
    },
    {
      key: 'place',
      label: 'Place',
      enabled: Boolean(selectedRegion && (selectedPlace || selectedRegion.places.length > 0)),
    },
  ];

  const activeTitle =
    depth === 'place' && selectedPlace
      ? selectedPlace.name
      : depth === 'territory' && selectedZone
        ? selectedZone.displayName
        : selectedRegion
          ? selectedRegion.name
          : ETHIOPIA_OVERVIEW.title;

  const activeMetaLine =
    depth === 'place' && selectedPlace && selectedRegion
      ? `${selectedPlace.kind} · ${selectedRegion.shortName} · ${selectedPlace.elevationM.toLocaleString()}m`
      : depth === 'territory' && selectedZone && selectedRegion
        ? `${selectedRegion.shortName} · ${formatArea(selectedZone.areaKm2)} · ${selectedZone.elevationM.toLocaleString()}m`
        : selectedRegion
          ? `${selectedRegion.kind === 'disputed' ? 'Contested Boundary' : selectedRegion.capital} · ${formatArea(selectedRegion.areaKm2)}`
          : `${ETHIOPIA_OVERVIEW.subtitle} · ${ETHIOPIA_OVERVIEW.elevationRange}`;

  const placesInZone = useMemo(() => {
    if (!selectedRegion) return [];
    if (!selectedZone) return selectedRegion.places;
    const matching = selectedRegion.places.filter((p) => p.zoneId === selectedZone.id);
    return matching.length > 0 ? matching : selectedRegion.places;
  }, [selectedRegion, selectedZone]);

  const adjacentPlaceNav = useMemo(() => {
    if (!selectedPlace || !selectedRegion) return null;
    const list = selectedRegion.places.length > 1 ? selectedRegion.places : featuredHighlights;
    const idx = list.findIndex((p) => p.id === selectedPlace.id);
    if (idx === -1 || list.length < 2) return null;
    const prev = list[(idx - 1 + list.length) % list.length];
    const next = list[(idx + 1) % list.length];
    return {
      prev,
      next,
      scopeLabel: selectedRegion.places.length > 1 ? selectedRegion.shortName : 'Highlights',
    };
  }, [featuredHighlights, selectedPlace, selectedRegion]);

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between">
      {/* Top Header & Controls */}
      <header className="pointer-events-auto safe-top px-3 sm:px-5 pt-2 sm:pt-2.5 pb-2 flex items-center justify-between gap-2 bg-gradient-to-b from-[#0c100e]/95 via-[#0c100e]/75 to-transparent">
        <div className="flex items-center gap-2 md:gap-4 min-w-0">
          <button
            type="button"
            onClick={onSelectCountry}
            className="flex items-center md:items-baseline gap-1.5 min-h-[36px] sm:min-h-[44px] px-0.5 sm:px-1 text-left shrink-0 group"
            title="Reset to Ethiopia overview"
          >
            <span className="display text-[15px] sm:text-xl font-semibold tracking-tight leading-none text-[#f3ecdf] group-hover:text-[#e2b15a] transition-colors whitespace-nowrap">
              Ethiopia 3D
            </span>
            <span className="hidden md:inline text-xs text-[#a39886] whitespace-nowrap">
              Visualizer
            </span>
          </button>

          {/* Interactive Breadcrumb Trail on Desktop */}
          <nav
            aria-label="Atlas breadcrumb"
            className="hidden md:flex items-center gap-1 text-xs overflow-x-auto no-scrollbar"
          >
            <button
              type="button"
              onClick={onSelectCountry}
              className={`min-h-[36px] px-2 whitespace-nowrap shrink-0 transition-colors ${
                depth === 'country'
                  ? 'text-[#e2b15a] font-medium'
                  : 'text-[#a39886] hover:text-[#f3ecdf]'
              }`}
            >
              Ethiopia
            </button>
            {selectedRegion && (
              <>
                <span className="text-[#a39886]/50">/</span>
                <button
                  type="button"
                  onClick={() => onSelectRegion(selectedRegion.id)}
                  className={`min-h-[36px] px-2 whitespace-nowrap shrink-0 transition-colors ${
                    depth === 'region'
                      ? 'text-[#e2b15a] font-medium'
                      : 'text-[#a39886] hover:text-[#f3ecdf]'
                  }`}
                >
                  {selectedRegion.shortName}
                </button>
              </>
            )}
            {selectedZone && (depth === 'territory' || depth === 'place') && (
              <>
                <span className="text-[#a39886]/50">/</span>
                <button
                  type="button"
                  onClick={() => onSelectZone(selectedZone.regionId, selectedZone.id)}
                  className={`min-h-[36px] px-2 whitespace-nowrap shrink-0 transition-colors ${
                    depth === 'territory'
                      ? 'text-[#e2b15a] font-medium'
                      : 'text-[#a39886] hover:text-[#f3ecdf]'
                  }`}
                >
                  {selectedZone.displayName}
                </button>
              </>
            )}
            {selectedPlace && depth === 'place' && (
              <>
                <span className="text-[#a39886]/50">/</span>
                <span className="px-2 text-[#e2b15a] font-medium whitespace-nowrap shrink-0">
                  {selectedPlace.name}
                </span>
              </>
            )}
          </nav>
        </div>

        <div className="flex items-center justify-end gap-1 sm:gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleLandmarks}
            aria-pressed={showLandmarks}
            title={showLandmarks ? 'Hide cultural & historical landmarks' : 'Show cultural & historical landmarks'}
            className={`h-[34px] w-[34px] sm:h-11 sm:w-auto sm:min-w-[44px] sm:px-2 lg:px-2.5 rounded-lg border flex items-center justify-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              showLandmarks
                ? 'bg-[#222a24] border-[#e2b15a]/70 text-[#e2b15a]'
                : 'bg-[#161c18]/90 border-[#2c352e] text-[#a39886] hover:text-[#f3ecdf]'
            }`}
          >
            <Landmark className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="hidden lg:inline">Landmarks</span>
          </button>

          <button
            type="button"
            onClick={onToggleMapMode}
            aria-pressed={mapMode === 'elevation'}
            title={mapMode === 'elevation' ? 'Switch to regional palette' : 'Color map by elevation terrain'}
            className={`h-[34px] w-[34px] sm:h-11 sm:w-auto sm:min-w-[44px] sm:px-2 lg:px-2.5 rounded-lg border flex items-center justify-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              mapMode === 'elevation'
                ? 'bg-[#222a24] border-[#e2b15a]/70 text-[#e2b15a]'
                : 'bg-[#161c18]/90 border-[#2c352e] text-[#a39886] hover:text-[#f3ecdf]'
            }`}
          >
            <Layers className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="hidden lg:inline">
              {mapMode === 'elevation' ? 'Elevation' : 'Regions'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleRelief}
            aria-pressed={reliefBoost}
            title={reliefBoost ? 'Standard relief height' : 'Boost 3D elevation relief'}
            className={`h-[34px] w-[34px] sm:h-11 sm:w-auto sm:min-w-[44px] sm:px-2 lg:px-2.5 rounded-lg border flex items-center justify-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              reliefBoost
                ? 'bg-[#222a24] border-[#e2b15a]/70 text-[#e2b15a]'
                : 'bg-[#161c18]/90 border-[#2c352e] text-[#a39886] hover:text-[#f3ecdf]'
            }`}
          >
            <Mountain className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="hidden lg:inline">Relief</span>
          </button>

          <button
            type="button"
            onClick={onToggleRift}
            aria-pressed={showRift}
            title={showRift ? 'Hide Great Rift Valley path' : 'Show Great Rift Valley path'}
            className={`h-[34px] w-[34px] sm:h-11 sm:w-auto sm:min-w-[44px] sm:px-2 lg:px-2.5 rounded-lg border flex items-center justify-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              showRift
                ? 'bg-[#222a24] border-[#e2b15a]/70 text-[#e2b15a]'
                : 'bg-[#161c18]/90 border-[#2c352e] text-[#a39886] hover:text-[#f3ecdf]'
            }`}
          >
            <Route className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="hidden lg:inline">Rift</span>
          </button>

          <button
            type="button"
            onClick={onToggleTour}
            aria-pressed={tourActive}
            title={tourActive ? 'Stop Guided Tour' : 'Start Guided Tour across Ethiopia highlights'}
            className={`h-[34px] w-[34px] sm:h-11 sm:w-auto sm:min-w-[44px] sm:px-2.5 lg:px-3 rounded-lg border flex items-center justify-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              tourActive
                ? 'bg-[#e2b15a] border-[#e2b15a] text-[#0c100e]'
                : 'bg-[#1f6a45] border-[#2c8a5b] text-[#f3ecdf] hover:bg-[#257d52]'
            }`}
          >
            {tourActive ? (
              <Square className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current shrink-0" />
            ) : (
              <Play className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current shrink-0" />
            )}
            <span className="hidden sm:inline">{tourActive ? 'Stop' : 'Guided Tour'}</span>
          </button>

          <button
            type="button"
            onClick={onResetView}
            title="Align North & Reset Camera"
            aria-label="Align North and Reset Camera"
            className="h-[34px] w-[34px] sm:h-11 sm:w-11 rounded-lg bg-[#161c18]/90 border border-[#2c352e] text-[#e2b15a] hover:border-[#e2b15a]/70 flex items-center justify-center shrink-0 transition-colors"
          >
            <Compass
              className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-150"
              style={{ transform: `rotate(${-bearingDeg}deg)` }}
            />
          </button>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            title="Search regions, zones, and landmarks (/)"
            aria-label="Search Ethiopia atlas"
            className="h-[34px] w-[34px] sm:h-11 sm:w-auto sm:min-w-[44px] sm:px-2 lg:px-2.5 rounded-lg bg-[#161c18]/90 border border-[#2c352e] text-[#f3ecdf] hover:border-[#e2b15a]/70 flex items-center justify-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
          >
            <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="hidden lg:inline">Search</span>
          </button>
        </div>
      </header>

      {/* Elevation Hypsometric Legend Strip */}
      {mapMode === 'elevation' && (
        <div
          aria-label="Elevation hypsometric scale"
          className="pointer-events-auto mx-3 md:fixed md:top-[4.5rem] md:right-5 md:mx-0 rounded-lg bg-[#161c18]/92 border border-[#2c352e] px-3 py-1.5 shadow-lg flex items-center gap-2.5 text-[11px] text-[#a39886] tabular-nums self-center md:self-auto"
        >
          <span className="text-[#f3ecdf]/90 font-medium whitespace-nowrap">−125m</span>
          <div
            className="h-2 w-28 sm:w-36 rounded-sm border border-[#2c352e]"
            style={{
              background:
                'linear-gradient(90deg, #9b3f2f 0%, #b85f36 16%, #cc8e49 34%, #678c4f 54%, #246b50 72%, #5f8b80 86%, #d8cfba 100%)',
            }}
          />
          <span className="text-[#f3ecdf]/90 font-medium whitespace-nowrap">4,550m</span>
        </div>
      )}

      {/* Thumb-Zone Floating Camera Controls (Zoom, Rotate, 360° Orbit, 2D/3D Tilt) */}
      <div
        aria-label="3D camera controls"
        className={`pointer-events-auto fixed right-2.5 bottom-[5.25rem] md:right-5 md:bottom-6 z-10 flex flex-col gap-2 transition-opacity duration-150 ${
          sheetOpen ? 'opacity-0 pointer-events-none md:opacity-100 md:pointer-events-auto' : 'opacity-100'
        }`}
      >
        <div className="rounded-xl bg-[#161c18]/92 border border-[#2c352e] shadow-2xl overflow-hidden divide-y divide-[#2c352e]/80">
          <button
            type="button"
            onPointerDown={(e) => {
              if (e.button !== 0 && e.pointerType === 'mouse') return;
              startHoldAction('zoom-in');
            }}
            onPointerUp={stopHoldAction}
            onPointerLeave={stopHoldAction}
            onPointerCancel={stopHoldAction}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onCameraAction('zoom-in');
              }
            }}
            title="Zoom in (+)"
            aria-label="Zoom in"
            className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center text-[#f3ecdf] hover:text-[#e2b15a] active:bg-[#222a24] transition-colors select-none"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onPointerDown={(e) => {
              if (e.button !== 0 && e.pointerType === 'mouse') return;
              startHoldAction('zoom-out');
            }}
            onPointerUp={stopHoldAction}
            onPointerLeave={stopHoldAction}
            onPointerCancel={stopHoldAction}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onCameraAction('zoom-out');
              }
            }}
            title="Zoom out (-)"
            aria-label="Zoom out"
            className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center text-[#f3ecdf] hover:text-[#e2b15a] active:bg-[#222a24] transition-colors select-none"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onPointerDown={(e) => {
              if (e.button !== 0 && e.pointerType === 'mouse') return;
              startHoldAction('rotate-left');
            }}
            onPointerUp={stopHoldAction}
            onPointerLeave={stopHoldAction}
            onPointerCancel={stopHoldAction}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onCameraAction('rotate-left');
              }
            }}
            title="Orbit rotate left (Left Arrow)"
            aria-label="Rotate map left"
            className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center text-[#f3ecdf] hover:text-[#e2b15a] active:bg-[#222a24] transition-colors select-none"
          >
            <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
          <button
            type="button"
            onPointerDown={(e) => {
              if (e.button !== 0 && e.pointerType === 'mouse') return;
              startHoldAction('rotate-right');
            }}
            onPointerUp={stopHoldAction}
            onPointerLeave={stopHoldAction}
            onPointerCancel={stopHoldAction}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onCameraAction('rotate-right');
              }
            }}
            title="Orbit rotate right (Right Arrow)"
            aria-label="Rotate map right"
            className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center text-[#f3ecdf] hover:text-[#e2b15a] active:bg-[#222a24] transition-colors select-none"
          >
            <RotateCw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        </div>

        <div className="rounded-xl bg-[#161c18]/92 border border-[#2c352e] shadow-2xl overflow-hidden divide-y divide-[#2c352e]/80">
          <button
            type="button"
            onClick={onToggleAutoOrbit}
            aria-pressed={autoOrbit}
            title={autoOrbit ? 'Stop 360° orbit spin' : 'Spin Ethiopia 360° continuously'}
            aria-label={autoOrbit ? 'Stop 360 degree orbit' : 'Start 360 degree orbit'}
            className={`w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center transition-colors ${
              autoOrbit
                ? 'bg-[#222a24] text-[#e2b15a]'
                : 'text-[#a39886] hover:text-[#f3ecdf] active:bg-[#222a24]'
            }`}
          >
            <Orbit className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onCameraAction('toggle-tilt')}
            aria-pressed={isTopDown}
            title={isTopDown ? 'Tilt to 3D terrain angle' : 'Flatten to top-down 2D view'}
            aria-label={isTopDown ? 'Switch to 3D tilt view' : 'Switch to top-down 2D view'}
            className={`w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center text-[11px] font-semibold tracking-tight tabular-nums transition-colors ${
              isTopDown
                ? 'bg-[#222a24] text-[#e2b15a]'
                : 'text-[#f3ecdf] hover:text-[#e2b15a] active:bg-[#222a24]'
            }`}
          >
            {isTopDown ? '3D' : '2D'}
          </button>
        </div>
      </div>

      {/* Guided Tour Playback Control Strip (compact floating pill-free bar) */}
      {tourActive && selectedPlace && (
        <div className="pointer-events-auto mx-3 mb-2 md:fixed md:top-[4.5rem] md:right-5 md:mx-0 md:mb-0 md:w-[21rem] rounded-xl bg-[#161c18]/95 border border-[#e2b15a]/50 shadow-2xl overflow-hidden self-stretch md:self-auto">
          <div className="flex items-center justify-between gap-2 px-3 py-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[#e2b15a] shrink-0">
                <LandmarkIcon symbol={selectedPlace.symbol} className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-[10px] uppercase tracking-wider text-[#e2b15a] tabular-nums">
                  Guided Tour · Stop {tourIndex + 1} / {tourTotal}
                </div>
                <div className="text-xs font-semibold text-[#f3ecdf] truncate">
                  {selectedPlace.name}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => onTourStep(-1)}
                aria-label="Previous tour stop"
                className="min-h-[38px] min-w-[38px] rounded-lg bg-[#222a24] text-[#f3ecdf] hover:text-[#e2b15a] flex items-center justify-center"
              >
                <SkipBack className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={onTourTogglePause}
                aria-label={tourPaused ? 'Resume tour' : 'Pause tour'}
                className="min-h-[38px] min-w-[38px] rounded-lg bg-[#222a24] text-[#e2b15a] flex items-center justify-center"
              >
                {tourPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => onTourStep(1)}
                aria-label="Next tour stop"
                className="min-h-[38px] min-w-[38px] rounded-lg bg-[#222a24] text-[#f3ecdf] hover:text-[#e2b15a] flex items-center justify-center"
              >
                <SkipForward className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={onToggleTour}
                aria-label="Exit tour"
                className="min-h-[38px] min-w-[38px] rounded-lg text-[#a39886] hover:text-[#f3ecdf] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="px-3 pb-2.5 pt-1.5 border-t border-[#2c352e]/80 space-y-1">
            <p className="text-[11px] text-[#f3ecdf]/90 leading-relaxed flex items-start gap-1.5">
              <Info className="w-3.5 h-3.5 text-[#e2b15a] shrink-0 mt-0.5" />
              <span>{selectedPlace.historicalFact.fact}</span>
            </p>
            <div className="pl-5 text-[10px] text-[#a39886] flex items-center justify-between gap-2">
              <span>Source: {selectedPlace.historicalFact.sourceOrg}</span>
              {selectedPlace.historicalFact.sourceUrl && (
                <a
                  href={selectedPlace.historicalFact.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 text-[#e2b15a] hover:underline shrink-0"
                >
                  <span>Verify</span>
                  <ExternalLink className="w-2.5 h-2.5" />
                </a>
              )}
            </div>
          </div>
          <div className="h-0.5 w-full bg-[#222a24]">
            <div
              className="h-full bg-[#e2b15a] transition-all duration-300"
              style={{ width: `${((tourIndex + 1) / Math.max(1, tourTotal)) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Floating Info Badge when a landmark is selected and the drawer is collapsed */}
      {!tourActive && depth === 'place' && selectedPlace && !sheetOpen && (
        <div
          role="region"
          aria-label="Landmark historical fact"
          className="pointer-events-auto mx-3 mb-2 md:fixed md:top-[9rem] md:left-4 md:mx-0 md:mb-0 md:w-[24rem] rounded-xl bg-[#161c18]/95 border border-[#e2b15a]/45 px-3.5 py-2.5 shadow-2xl space-y-1.5 self-stretch md:self-auto"
        >
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#e2b15a]">
              <Info className="w-3.5 h-3.5 shrink-0" />
              <span>Historical Fact · {selectedPlace.name}</span>
            </span>
            <button
              type="button"
              onClick={() => onToggleSheet(true)}
              className="text-[#e2b15a] hover:underline font-medium shrink-0"
            >
              Details
            </button>
          </div>
          <p className="text-xs text-[#f3ecdf]/90 leading-relaxed">
            {selectedPlace.historicalFact.fact}
          </p>
          <div className="text-[10px] text-[#a39886] flex items-center justify-between gap-2">
            <span className="truncate">Source: {selectedPlace.historicalFact.sourceOrg}</span>
            {selectedPlace.historicalFact.sourceUrl && (
              <a
                href={selectedPlace.historicalFact.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 text-[#e2b15a] hover:underline shrink-0"
              >
                <span>Reference</span>
                <ExternalLink className="w-2.5 h-2.5" />
              </a>
            )}
          </div>
        </div>
      )}

      {/* Mobile Compact Bottom Dock & Desktop Left Inspector */}
      <aside
        aria-label="Region details"
        className={`pointer-events-auto w-full md:w-[24rem] md:fixed md:top-[4.5rem] md:left-4 md:bottom-auto md:rounded-2xl bg-[#161c18]/95 border-t md:border border-[#2c352e] shadow-2xl transition-all duration-200 flex flex-col ${
          sheetOpen
            ? 'rounded-t-2xl max-h-[56dvh] md:max-h-[calc(100dvh-5.75rem)]'
            : 'rounded-t-xl max-h-[4.25rem] md:max-h-[4rem]'
        }`}
      >
        {/* Compact Always-Visible Header */}
        <div className="flex items-center justify-between gap-2 px-3.5 py-2 shrink-0 safe-bottom md:pb-2">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            {selectedRegion && (
              <button
                type="button"
                onClick={onBack}
                aria-label="Go back up one level"
                className="min-h-[44px] min-w-[40px] -ml-1.5 flex items-center justify-center rounded-lg text-[#a39886] hover:text-[#e2b15a] shrink-0"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={() => onToggleSheet()}
              className="min-h-[44px] flex-1 min-w-0 text-left flex flex-col justify-center"
            >
              <div className="flex items-center gap-2 min-w-0">
                {depth === 'place' && selectedPlace ? (
                  <span className="text-[#e2b15a] shrink-0">
                    <LandmarkIcon symbol={selectedPlace.symbol} className="w-4 h-4" />
                  </span>
                ) : (
                  selectedRegion && (
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: selectedRegion.color }}
                    />
                  )
                )}
                <span className="display text-base md:text-lg font-semibold text-[#f3ecdf] truncate">
                  {activeTitle}
                </span>
              </div>
              <span className="text-[11px] text-[#a39886] truncate tabular-nums">
                {activeMetaLine}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {selectedRegion && (
              <button
                type="button"
                onClick={handleCopyShareLink}
                title={copiedShare ? 'Link copied' : 'Copy shareable link to this view'}
                aria-label={copiedShare ? 'Link copied' : 'Copy shareable link'}
                className={`min-h-[44px] min-w-[44px] px-2 rounded-lg border flex items-center justify-center gap-1 text-xs font-medium shrink-0 transition-colors ${
                  copiedShare
                    ? 'bg-[#1f6a45] border-[#2c8a5b] text-[#f3ecdf]'
                    : 'bg-[#222a24]/70 border-[#2c352e] text-[#a39886] hover:text-[#e2b15a] hover:border-[#e2b15a]/70'
                }`}
              >
                {copiedShare ? (
                  <Check className="w-4 h-4 shrink-0" />
                ) : (
                  <Share2 className="w-4 h-4 shrink-0" />
                )}
                {copiedShare && <span className="hidden sm:inline">Copied</span>}
              </button>
            )}

            <button
              type="button"
              onClick={() => onToggleSheet()}
              aria-expanded={sheetOpen}
              aria-label={sheetOpen ? 'Collapse details panel' : 'Expand details panel'}
              className="min-h-[44px] min-w-[44px] rounded-lg border border-[#2c352e] bg-[#222a24]/70 text-[#f3ecdf] hover:border-[#e2b15a]/70 flex items-center justify-center shrink-0"
            >
              {sheetOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Expanded Body */}
        {sheetOpen && (
          <div className="overflow-y-auto px-4 pb-4 safe-bottom space-y-4 border-t border-[#2c352e]/80 pt-3">
            {/* 4-Depth Tabs */}
            <div className="flex items-center gap-1 border-b border-[#2c352e] pb-2 overflow-x-auto no-scrollbar">
              {depthSteps.map((step) => {
                const isActive = depth === step.key;
                return (
                  <button
                    key={step.key}
                    type="button"
                    disabled={!step.enabled}
                    onClick={() => onSetDepth(step.key)}
                    className={`min-h-[36px] px-2.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      isActive
                        ? 'bg-[#222a24] text-[#e2b15a] border border-[#e2b15a]/40'
                        : step.enabled
                          ? 'text-[#a39886] hover:text-[#f3ecdf]'
                          : 'text-[#a39886]/35 cursor-not-allowed'
                    }`}
                  >
                    {step.label}
                  </button>
                );
              })}
            </div>

            {/* Country Overview */}
            {!selectedRegion && (
              <>
                <p className="text-sm text-[#f3ecdf]/85 leading-relaxed">
                  {ETHIOPIA_OVERVIEW.summary}
                </p>

                <div className="grid grid-cols-3 gap-3 py-2.5 border-y border-[#2c352e] text-left">
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-[#a39886]">Area</div>
                    <div className="text-sm font-semibold text-[#f3ecdf] tabular-nums">
                      {ETHIOPIA_OVERVIEW.areaKm2.toLocaleString()} km²
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-[#a39886]">Population</div>
                    <div className="text-sm font-semibold text-[#f3ecdf] tabular-nums">
                      {ETHIOPIA_OVERVIEW.populationLabel}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-[#a39886]">Divisions</div>
                    <div className="text-sm font-semibold text-[#f3ecdf] tabular-nums">
                      12 + 2
                    </div>
                  </div>
                </div>

                <div>
                  <div className="text-[11px] uppercase tracking-wider text-[#a39886] mb-2">
                    Regions & Chartered Cities
                  </div>
                  <div className="flex flex-nowrap md:flex-wrap gap-1.5 overflow-x-auto no-scrollbar pb-1">
                    {ETHIOPIA_REGIONS.map((region) => (
                      <button
                        key={region.id}
                        type="button"
                        onMouseEnter={() => onPrefetchRegion?.(region.id)}
                        onFocus={() => onPrefetchRegion?.(region.id)}
                        onClick={() => onSelectRegion(region.id)}
                        className="min-h-[40px] px-2.5 rounded-lg bg-[#222a24] border border-[#2c352e] hover:border-[#e2b15a]/80 text-xs font-medium text-[#f3ecdf] flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
                      >
                        <span
                          className="w-2 h-2 rounded-sm shrink-0"
                          style={{ backgroundColor: region.color }}
                        />
                        <span>{region.shortName}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] uppercase tracking-wider text-[#a39886] mb-2">
                    UNESCO & Highlights
                  </div>
                  <div className="flex flex-nowrap md:flex-wrap gap-1.5 overflow-x-auto no-scrollbar pb-1">
                    {featuredHighlights.map((place) => (
                      <button
                        key={place.id}
                        type="button"
                        onClick={() => onSelectPlace(place.regionId, place.id)}
                        className="min-h-[40px] px-2.5 rounded-lg bg-[#222a24] border border-[#2c352e] hover:border-[#e2b15a]/80 text-xs font-medium text-[#f3ecdf] flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                      >
                        <LandmarkIcon
                          symbol={place.symbol}
                          className="w-3.5 h-3.5 text-[#e2b15a] shrink-0"
                        />
                        <span>{place.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-[#2c352e]/70 space-y-1.5 text-[11px] text-[#a39886]">
                  <p>
                    Drag to orbit. Pinch or scroll to zoom. Information compiled from open internet research and OCHA COD-AB 2025 boundaries—updates welcome via email.
                  </p>
                  <p className="text-[#f3ecdf]/80">
                    Built by <span className="text-[#e2b15a] font-medium">Micheal Ataklt</span> ·{' '}
                    <a href="mailto:matakltm.code@gmail.com" className="underline hover:text-[#e2b15a]">
                      matakltm.code@gmail.com
                    </a>{' '}
                    · <span className="tabular-nums">0913833334</span> ·{' '}
                    <a
                      href="https://github.com/matakltm-code/ethiopia-3d-visualizer"
                      target="_blank"
                      rel="noreferrer"
                      className="underline hover:text-[#e2b15a]"
                    >
                      GitHub
                    </a>
                  </p>
                </div>
              </>
            )}

            {/* Region Detail */}
            {selectedRegion && depth === 'region' && (
              <>
                <p className="text-sm text-[#f3ecdf]/85 leading-relaxed">
                  {selectedRegion.lede}
                </p>

                <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 py-2.5 border-y border-[#2c352e]">
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-[#a39886]">
                      {selectedRegion.kind === 'disputed' ? 'Status' : 'Capital'}
                    </div>
                    <div className="text-sm font-medium text-[#f3ecdf]">{selectedRegion.capital}</div>
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-[#a39886]">Area</div>
                    <div className="text-sm font-medium text-[#f3ecdf] tabular-nums">
                      {formatArea(selectedRegion.areaKm2)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-[#a39886]">Population</div>
                    <div className="text-sm font-medium text-[#f3ecdf] tabular-nums">
                      {selectedRegion.populationLabel}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-[#a39886]">High Point</div>
                    <div className="text-sm font-medium text-[#f3ecdf] tabular-nums truncate">
                      {selectedRegion.peakName} · {selectedRegion.elevationPeakM.toLocaleString()}m
                    </div>
                  </div>
                </div>

                {/* Regional Elevation Span Bar vs Ras Dashen (4,550m) */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] text-[#a39886] tabular-nums">
                    <span className="uppercase tracking-wider">Elevation Profile</span>
                    <span>
                      Avg {selectedRegion.elevationAvgM.toLocaleString()}m · Peak{' '}
                      {selectedRegion.elevationPeakM.toLocaleString()}m
                    </span>
                  </div>
                  <div className="relative h-2 w-full rounded-full bg-[#222a24] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.min(100, Math.max(8, (selectedRegion.elevationPeakM / 4550) * 100))}%`,
                        background: 'linear-gradient(90deg, #246b50 0%, #e2b15a 100%)',
                      }}
                    />
                    <div
                      title={`Mean altitude ${selectedRegion.elevationAvgM.toLocaleString()}m`}
                      className="absolute top-0 bottom-0 w-0.5 bg-[#f3ecdf]"
                      style={{
                        left: `${Math.min(98, Math.max(2, (selectedRegion.elevationAvgM / 4550) * 100))}%`,
                      }}
                    />
                  </div>
                </div>

                {selectedRegion.kind !== 'disputed' && (
                  <dl className="space-y-2.5">
                    <div>
                      <dt className="text-[11px] uppercase tracking-wider text-[#e2b15a]">People</dt>
                      <dd className="text-xs text-[#f3ecdf]/90 mt-0.5">{selectedRegion.peoples}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] uppercase tracking-wider text-[#e2b15a]">Languages</dt>
                      <dd className="text-xs text-[#f3ecdf]/90 mt-0.5">{selectedRegion.languages}</dd>
                    </div>
                  </dl>
                )}

                {selectedRegion.notes.length > 0 && (
                  <dl className="space-y-2.5 border-t border-[#2c352e]/70 pt-2.5">
                    {selectedRegion.notes.map((note) => (
                      <div key={note.k}>
                        <dt className="text-[11px] uppercase tracking-wider text-[#e2b15a]">
                          {note.k}
                        </dt>
                        <dd className="text-xs text-[#f3ecdf]/90 mt-0.5 leading-relaxed">{note.v}</dd>
                      </div>
                    ))}
                  </dl>
                )}

                {selectedRegion.places.length > 0 && (
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-[#a39886] mb-1.5">
                      Cities & Landmarks
                    </div>
                    <div className="divide-y divide-[#2c352e]/70">
                      {selectedRegion.places.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => onSelectPlace(selectedRegion.id, p.id)}
                          className="w-full min-h-[44px] py-2 text-left flex items-center justify-between gap-2 group"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <LandmarkIcon
                              symbol={p.symbol}
                              className="w-4 h-4 text-[#e2b15a] shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="text-sm font-medium text-[#f3ecdf] group-hover:text-[#e2b15a] transition-colors truncate">
                                {p.name}
                              </div>
                              <div className="text-xs text-[#a39886] truncate tabular-nums">
                                {p.kind} · {p.elevationM.toLocaleString()}m
                              </div>
                            </div>
                          </div>
                          <span className="text-xs text-[#e2b15a] shrink-0">Fly →</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {selectedRegion.zoneCount > 0 && (
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-[#a39886] mb-1.5">
                      Zones & Territories ({selectedRegion.zoneCount})
                    </div>
                    {zonesLoading && selectedRegionZones.length === 0 ? (
                      <div className="space-y-2 py-2">
                        <div className="h-9 rounded-lg bg-[#222a24]/70 animate-pulse" />
                        <div className="h-9 rounded-lg bg-[#222a24]/50 animate-pulse" />
                      </div>
                    ) : (
                      <div className="divide-y divide-[#2c352e]/70">
                        {selectedRegionZones.map((z) => (
                          <button
                            key={z.id}
                            type="button"
                            onClick={() => onSelectZone(selectedRegion.id, z.id)}
                            className="w-full min-h-[44px] py-2 text-left flex items-center justify-between gap-2 group"
                          >
                            <span className="text-sm font-medium text-[#f3ecdf] group-hover:text-[#e2b15a] transition-colors truncate">
                              {z.displayName}
                            </span>
                            <span className="text-xs text-[#a39886] tabular-nums shrink-0">
                              {formatArea(z.areaKm2)}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}

            {/* Territory / Zone Detail */}
            {selectedRegion && depth === 'territory' && selectedZone && (
              <>
                <p className="text-sm text-[#f3ecdf]/85 leading-relaxed">
                  {selectedZone.story}
                </p>

                <div className="grid grid-cols-2 gap-4 py-2.5 border-y border-[#2c352e]">
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-[#a39886]">Terrain</div>
                    <div className="text-sm font-medium text-[#f3ecdf]">{selectedZone.biome}</div>
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-[#a39886]">Area</div>
                    <div className="text-sm font-medium text-[#f3ecdf] tabular-nums">
                      {formatArea(selectedZone.areaKm2)}
                    </div>
                  </div>
                </div>

                {placesInZone.length > 0 && (
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-[#a39886] mb-1.5">
                      Places
                    </div>
                    <div className="divide-y divide-[#2c352e]/70">
                      {placesInZone.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => onSelectPlace(selectedRegion.id, p.id)}
                          className="w-full min-h-[44px] py-2 text-left flex items-center justify-between gap-2 group"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <LandmarkIcon
                              symbol={p.symbol}
                              className="w-4 h-4 text-[#e2b15a] shrink-0"
                            />
                            <span className="text-sm font-medium text-[#f3ecdf] group-hover:text-[#e2b15a] truncate">
                              {p.name}
                            </span>
                          </div>
                          <span className="text-xs text-[#a39886] tabular-nums shrink-0">
                            {p.elevationM.toLocaleString()}m
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => onSetDepth('region')}
                  className="w-full min-h-[44px] rounded-lg bg-[#222a24] border border-[#2c352e] hover:border-[#e2b15a]/70 text-xs font-medium text-[#f3ecdf]"
                >
                  All zones in {selectedRegion.shortName}
                </button>
              </>
            )}

            {/* Place Detail */}
            {selectedRegion && depth === 'place' && selectedPlace && (
              <>
                <p className="text-sm text-[#f3ecdf]/85 leading-relaxed">
                  {selectedPlace.lede}
                </p>

                {/* Verified Historical Fact Info Badge */}
                <div
                  role="region"
                  aria-label="Historical fact info badge"
                  className="rounded-xl bg-[#222a24]/85 border border-[#e2b15a]/35 px-3.5 py-2.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#e2b15a] shrink-0">
                      <Info className="w-3.5 h-3.5 shrink-0" />
                      <span>Historical Fact</span>
                    </span>
                    {selectedPlace.historicalFact.sourceUrl ? (
                      <a
                        href={selectedPlace.historicalFact.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#a39886] hover:text-[#e2b15a] transition-colors truncate"
                      >
                        <span className="truncate">{selectedPlace.historicalFact.sourceOrg}</span>
                        <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                    ) : (
                      <span className="text-[#a39886] truncate">
                        {selectedPlace.historicalFact.sourceOrg}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#f3ecdf]/95 leading-relaxed">
                    {selectedPlace.historicalFact.fact}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 py-2.5 border-y border-[#2c352e]">
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-[#a39886]">
                      Elevation
                    </div>
                    <div className="text-sm font-medium text-[#f3ecdf] tabular-nums">
                      {selectedPlace.elevationM.toLocaleString()} m
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-[#a39886]">
                      Coordinates
                    </div>
                    <div className="text-sm font-medium text-[#f3ecdf] tabular-nums">
                      {selectedPlace.coords[1].toFixed(2)}°N, {selectedPlace.coords[0].toFixed(2)}°E
                    </div>
                  </div>
                  {selectedPlace.population && (
                    <div>
                      <div className="text-[11px] uppercase tracking-wider text-[#a39886]">
                        Population
                      </div>
                      <div className="text-sm font-medium text-[#f3ecdf] tabular-nums">
                        {selectedPlace.population}
                      </div>
                    </div>
                  )}
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-[#a39886]">Region</div>
                    <div className="text-sm font-medium text-[#f3ecdf]">{selectedRegion.name}</div>
                  </div>
                </div>

                {selectedPlace.notes.length > 0 && (
                  <dl className="space-y-2.5">
                    {selectedPlace.notes.map((note) => (
                      <div key={note.k}>
                        <dt className="text-[11px] uppercase tracking-wider text-[#e2b15a]">
                          {note.k}
                        </dt>
                        <dd className="text-xs text-[#f3ecdf]/90 mt-0.5 leading-relaxed">{note.v}</dd>
                      </div>
                    ))}
                  </dl>
                )}

                {adjacentPlaceNav && (
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        onSelectPlace(adjacentPlaceNav.prev.regionId, adjacentPlaceNav.prev.id)
                      }
                      className="flex-1 min-h-[44px] px-2.5 rounded-lg bg-[#222a24] border border-[#2c352e] hover:border-[#e2b15a]/70 text-xs font-medium text-[#f3ecdf] flex items-center justify-start gap-1.5 min-w-0"
                    >
                      <ChevronLeft className="w-3.5 h-3.5 text-[#e2b15a] shrink-0" />
                      <span className="truncate">{adjacentPlaceNav.prev.name}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onSelectPlace(adjacentPlaceNav.next.regionId, adjacentPlaceNav.next.id)
                      }
                      className="flex-1 min-h-[44px] px-2.5 rounded-lg bg-[#222a24] border border-[#2c352e] hover:border-[#e2b15a]/70 text-xs font-medium text-[#f3ecdf] flex items-center justify-end gap-1.5 min-w-0"
                    >
                      <span className="truncate">{adjacentPlaceNav.next.name}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-[#e2b15a] shrink-0" />
                    </button>
                  </div>
                )}

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onSetDepth('region')}
                    className="flex-1 min-h-[44px] rounded-lg bg-[#222a24] border border-[#2c352e] hover:border-[#e2b15a]/70 text-xs font-medium text-[#f3ecdf]"
                  >
                    Back to {selectedRegion.shortName}
                  </button>
                  <button
                    type="button"
                    onClick={onSelectCountry}
                    className="flex-1 min-h-[44px] rounded-lg bg-[#1f6a45] hover:bg-[#257d52] text-xs font-medium text-[#f3ecdf]"
                  >
                    Full Country
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </aside>

      {/* Lazy Search Modal */}
      {searchOpen && (
        <Suspense fallback={null}>
          <SearchModal
            onClose={() => setSearchOpen(false)}
            onSelectRegion={onSelectRegion}
            onSelectZone={onSelectZone}
            onSelectPlace={onSelectPlace}
          />
        </Suspense>
      )}
    </div>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { searchAtlas } from '../data/atlasSearch';
import { getPlaceById } from '../data/ethiopiaAtlas';
import { LandmarkIcon } from './LandmarkIcon';

export interface SearchModalProps {
  onClose: () => void;
  onSelectRegion: (regionId: string) => void;
  onSelectZone: (regionId: string, zoneId: string) => void;
  onSelectPlace: (regionId: string, placeId: string) => void;
}

export function SearchModal({
  onClose,
  onSelectRegion,
  onSelectZone,
  onSelectPlace,
}: SearchModalProps) {
  const [query, setQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const filteredResults = useMemo(() => searchAtlas(query), [query]);

  useEffect(() => {
    const id = window.setTimeout(() => searchInputRef.current?.focus(), 40);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search Ethiopia regions, zones, and landmarks"
      className="pointer-events-auto fixed inset-0 z-30 bg-[#0c100e]/85 flex items-start justify-center p-4 pt-16 md:pt-24"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-2xl bg-[#161c18] border border-[#2c352e] shadow-2xl overflow-hidden">
        <div className="flex items-center gap-2 px-3.5 py-2.5 border-b border-[#2c352e]">
          <Search className="w-4 h-4 text-[#a39886] shrink-0" />
          <input
            ref={searchInputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Lalibela, Axum, Kaffa, Irreecha, Borena..."
            className="w-full min-h-[40px] bg-transparent text-sm text-[#f3ecdf] placeholder:text-[#a39886] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#a39886] hover:text-[#f3ecdf]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[60dvh] overflow-y-auto divide-y divide-[#2c352e]/60">
          {filteredResults.length === 0 ? (
            <div className="p-6 text-center text-sm text-[#a39886]">
              No matching regions, zones, or landmarks.
            </div>
          ) : (
            filteredResults.map((item) => {
              const placeObj = item.placeId ? getPlaceById(item.placeId) : null;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    if (item.placeId) {
                      onSelectPlace(item.regionId, item.placeId);
                    } else if (item.zoneId) {
                      onSelectZone(item.regionId, item.zoneId);
                    } else {
                      onSelectRegion(item.regionId);
                    }
                    onClose();
                  }}
                  className="w-full min-h-[48px] px-4 py-2.5 text-left flex items-center justify-between gap-3 hover:bg-[#222a24] transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {placeObj ? (
                      <LandmarkIcon
                        symbol={placeObj.symbol}
                        className="w-4 h-4 text-[#e2b15a] shrink-0"
                      />
                    ) : (
                      <span
                        className="w-2.5 h-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                    )}
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[#f3ecdf] truncate">
                        {item.title}
                      </div>
                      <div className="text-xs text-[#a39886] truncate tabular-nums">
                        {item.subtitle}
                      </div>
                    </div>
                  </div>
                  <span className="text-[11px] uppercase tracking-wider text-[#e2b15a] shrink-0">
                    {item.kind}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

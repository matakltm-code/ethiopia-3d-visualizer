import { LandmarkSymbol } from '../data/ethiopiaAtlas';

const PATH_MAP: Record<LandmarkSymbol, string> = {
  // Aksum tapered obelisk silhouette
  obelisk:
    '<path d="M12 2L14.5 5V20H9.5V5L12 2Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M7.5 20.5H16.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M12 8V16" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>',
  // Lalibela cruciform rock-hewn church (Biete Ghiorgis cross)
  cross:
    '<path d="M9.5 3H14.5V9.5H21V14.5H14.5V21H9.5V14.5H3V9.5H9.5V3Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 7.5V16.5M7.5 12H16.5" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>',
  // Gondar castellated Fasil Ghebbi tower
  castle:
    '<path d="M5 20V8H7.5V5H9.5V8H11V5H13V8H14.5V5H16.5V8H19V20H5Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M10 20V14.5C10 13.4 10.9 12.5 12 12.5C13.1 12.5 14 13.4 14 14.5V20" stroke="currentColor" stroke-width="1.5"/>',
  // Erta Ale shield volcano & lava plume
  volcano:
    '<path d="M3 20L8.5 9.5H15.5L21 20H3Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M9.5 6.5C9.5 4.8 11.2 4 12 2.5C12.8 4 14.5 4.8 14.5 6.5C14.5 7.6 13.4 8.5 12 8.5C10.6 8.5 9.5 7.6 9.5 6.5Z" stroke="currentColor" stroke-width="1.4"/>',
  // High peak summit (Ras Dashen / Bale)
  peak:
    '<path d="M2.5 19.5L9.5 6.5L13.5 13L16 9.5L21.5 19.5H2.5Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M7.6 10.2L9.5 11.2L11.3 10.1" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>',
  // Capital 8-point star crest
  capital:
    '<path d="M12 2.5L14.3 8.2L20.5 8.8L15.8 13L17.2 19L12 15.8L6.8 19L8.2 13L3.5 8.8L9.7 8.2L12 2.5Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
  // Konso stepped agricultural stone terraces
  terrace:
    '<path d="M3 19.5H21M4.5 15.5H19.5M6.5 11.5H17.5M9 7.5H15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M5 19.5V15.5M19 19.5V15.5M7 15.5V11.5M17 15.5V11.5" stroke="currentColor" stroke-width="1.3"/>',
  // Kaffa wild coffee bean & leaf
  coffee:
    '<ellipse cx="12" cy="12" rx="6.5" ry="8.5" transform="rotate(20 12 12)" stroke="currentColor" stroke-width="1.7"/><path d="M14.5 4.5C12 9 12 15 9.5 19.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  // Harar Jugol arched gate
  gate:
    '<path d="M4 20V8H8V5H16V8H20V20H4Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M9.5 20V13.5C9.5 12.1 10.6 11 12 11C13.4 11 14.5 12.1 14.5 13.5V20" stroke="currentColor" stroke-width="1.6"/>',
  // Lake Tana / Rift lakes waves
  lake:
    '<path d="M3 10C5 8.2 7 8.2 9 10C11 11.8 13 11.8 15 10C17 8.2 19 8.2 21 10" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M3 15.5C5 13.7 7 13.7 9 15.5C11 17.3 13 17.3 15 15.5C17 13.7 19 13.7 21 15.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
  // Gravity dam wall & water
  dam:
    '<path d="M4 6.5C8 9.5 16 9.5 20 6.5L18.5 18.5H5.5L4 6.5Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M8.5 12.5V18.5M12 13V18.5M15.5 12.5V18.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>',
  // Tiya engraved stele
  stele:
    '<path d="M9 20V6C9 4.3 10.3 3 12 3C13.7 3 15 4.3 15 6V20H9Z" stroke="currentColor" stroke-width="1.7"/><path d="M12 7.5V15.5M10.5 10.5H13.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
  // Historic mosque dome & minaret (Al-Nejashi / Dire Sheikh Hussein / Alkeso)
  mosque:
    '<path d="M6 20V13C6 9.7 8.7 7 12 7C15.3 7 18 9.7 18 13V20H6Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 3.5V7M4 20V11M20 20V11" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M10.5 20V15.5C10.5 14.7 11.2 14 12 14C12.8 14 13.5 14.7 13.5 15.5V20" stroke="currentColor" stroke-width="1.4"/>',
  // Archaeological / cave / paleoanthropological heritage arch (Hadar / Melka Kunture / Sof Omar)
  cave:
    '<path d="M3 20C3.5 11.5 6.8 5.5 12 5.5C17.2 5.5 20.5 11.5 21 20H3Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M8.5 20C8.8 15.5 10.1 12.5 12 12.5C13.9 12.5 15.2 15.5 15.5 20" stroke="currentColor" stroke-width="1.5"/>',
};

export function getLandmarkSvgString(symbol: LandmarkSymbol, size = 13): string {
  const inner = PATH_MAP[symbol] ?? PATH_MAP.capital;
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="flex-shrink:0">${inner}</svg>`;
}

export function LandmarkIcon({
  symbol,
  className = 'w-4 h-4',
}: {
  symbol: LandmarkSymbol;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {symbol === 'obelisk' && (
        <>
          <path d="M12 2L14.5 5V20H9.5V5L12 2Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M7.5 20.5H16.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M12 8V16" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        </>
      )}
      {symbol === 'cross' && (
        <>
          <path d="M9.5 3H14.5V9.5H21V14.5H14.5V21H9.5V14.5H3V9.5H9.5V3Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M12 7.5V16.5M7.5 12H16.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        </>
      )}
      {symbol === 'castle' && (
        <>
          <path d="M5 20V8H7.5V5H9.5V8H11V5H13V8H14.5V5H16.5V8H19V20H5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M10 20V14.5C10 13.4 10.9 12.5 12 12.5C13.1 12.5 14 13.4 14 14.5V20" stroke="currentColor" strokeWidth="1.5" />
        </>
      )}
      {symbol === 'volcano' && (
        <>
          <path d="M3 20L8.5 9.5H15.5L21 20H3Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M9.5 6.5C9.5 4.8 11.2 4 12 2.5C12.8 4 14.5 4.8 14.5 6.5C14.5 7.6 13.4 8.5 12 8.5C10.6 8.5 9.5 7.6 9.5 6.5Z" stroke="currentColor" strokeWidth="1.4" />
        </>
      )}
      {symbol === 'peak' && (
        <>
          <path d="M2.5 19.5L9.5 6.5L13.5 13L16 9.5L21.5 19.5H2.5Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M7.6 10.2L9.5 11.2L11.3 10.1" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        </>
      )}
      {symbol === 'capital' && (
        <path d="M12 2.5L14.3 8.2L20.5 8.8L15.8 13L17.2 19L12 15.8L6.8 19L8.2 13L3.5 8.8L9.7 8.2L12 2.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      )}
      {symbol === 'terrace' && (
        <>
          <path d="M3 19.5H21M4.5 15.5H19.5M6.5 11.5H17.5M9 7.5H15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M5 19.5V15.5M19 19.5V15.5M7 15.5V11.5M17 15.5V11.5" stroke="currentColor" strokeWidth="1.3" />
        </>
      )}
      {symbol === 'coffee' && (
        <>
          <ellipse cx="12" cy="12" rx="6.5" ry="8.5" transform="rotate(20 12 12)" stroke="currentColor" strokeWidth="1.7" />
          <path d="M14.5 4.5C12 9 12 15 9.5 19.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </>
      )}
      {symbol === 'gate' && (
        <>
          <path d="M4 20V8H8V5H16V8H20V20H4Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M9.5 20V13.5C9.5 12.1 10.6 11 12 11C13.4 11 14.5 12.1 14.5 13.5V20" stroke="currentColor" strokeWidth="1.6" />
        </>
      )}
      {symbol === 'lake' && (
        <>
          <path d="M3 10C5 8.2 7 8.2 9 10C11 11.8 13 11.8 15 10C17 8.2 19 8.2 21 10" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M3 15.5C5 13.7 7 13.7 9 15.5C11 17.3 13 17.3 15 15.5C17 13.7 19 13.7 21 15.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </>
      )}
      {symbol === 'dam' && (
        <>
          <path d="M4 6.5C8 9.5 16 9.5 20 6.5L18.5 18.5H5.5L4 6.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M8.5 12.5V18.5M12 13V18.5M15.5 12.5V18.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        </>
      )}
      {symbol === 'stele' && (
        <>
          <path d="M9 20V6C9 4.3 10.3 3 12 3C13.7 3 15 4.3 15 6V20H9Z" stroke="currentColor" strokeWidth="1.7" />
          <path d="M12 7.5V15.5M10.5 10.5H13.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </>
      )}
      {symbol === 'mosque' && (
        <>
          <path d="M6 20V13C6 9.7 8.7 7 12 7C15.3 7 18 9.7 18 13V20H6Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M12 3.5V7M4 20V11M20 20V11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M10.5 20V15.5C10.5 14.7 11.2 14 12 14C12.8 14 13.5 14.7 13.5 15.5V20" stroke="currentColor" strokeWidth="1.4" />
        </>
      )}
      {symbol === 'cave' && (
        <>
          <path d="M3 20C3.5 11.5 6.8 5.5 12 5.5C17.2 5.5 20.5 11.5 21 20H3Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M8.5 20C8.8 15.5 10.1 12.5 12 12.5C13.9 12.5 15.2 15.5 15.5 20" stroke="currentColor" strokeWidth="1.5" />
        </>
      )}
    </svg>
  );
}

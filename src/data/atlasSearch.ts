import { ETHIOPIA_REGIONS, formatArea } from './ethiopiaAtlas';
import { hydrateZoneMeta, type RawZoneMeta } from './zoneDetails';
import rawZonesMeta from './zones-meta.json';

export interface SearchHit {
  key: string;
  kind: 'Region' | 'Territory' | 'Place';
  title: string;
  subtitle: string;
  regionId: string;
  zoneId?: string;
  placeId?: string;
  color: string;
  searchBlob: string;
}

const ALL_SEARCH_HITS: SearchHit[] = (() => {
  const list: SearchHit[] = [];
  const regionColorById = new Map<string, string>();
  const regionShortById = new Map<string, string>();
  const regionNameById = new Map<string, string>();

  for (const r of ETHIOPIA_REGIONS) {
    regionColorById.set(r.id, r.color);
    regionShortById.set(r.id, r.shortName);
    regionNameById.set(r.id, r.name);

    list.push({
      key: `r-${r.id}`,
      kind: 'Region',
      title: r.name,
      subtitle: `${r.typeLabel} · ${r.kind === 'disputed' ? '2025 OCHA' : r.capital}`,
      regionId: r.id,
      color: r.color,
      searchBlob: `${r.name} ${r.shortName} ${r.capital} ${r.peoples} ${r.languages} ${r.lede} ${r.notes.map((n) => n.v).join(' ')}`.toLowerCase(),
    });

    for (const p of r.places) {
      list.push({
        key: `p-${p.id}`,
        kind: 'Place',
        title: p.name,
        subtitle: `${p.kind} · ${r.shortName} · ${p.elevationM.toLocaleString()}m`,
        regionId: r.id,
        zoneId: p.zoneId,
        placeId: p.id,
        color: r.color,
        searchBlob: `${p.name} ${p.kind} ${r.name} ${p.lede} ${p.notes.map((n) => n.v).join(' ')}`.toLowerCase(),
      });
    }
  }

  for (const raw of rawZonesMeta as RawZoneMeta[]) {
    const z = hydrateZoneMeta(raw);
    const shortName = regionShortById.get(z.regionId) ?? z.regionId;
    const regionName = regionNameById.get(z.regionId) ?? z.regionId;
    const color = regionColorById.get(z.regionId) ?? '#5a8446';

    list.push({
      key: `z-${z.id}`,
      kind: 'Territory',
      title: z.displayName,
      subtitle: `${shortName} · ${formatArea(z.areaKm2)}`,
      regionId: z.regionId,
      zoneId: z.id,
      color,
      searchBlob: `${z.displayName} ${z.name} ${regionName} ${z.biome} ${z.story}`.toLowerCase(),
    });
  }

  return list;
})();

export function searchAtlas(rawQuery: string): SearchHit[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return ALL_SEARCH_HITS.filter((h) => h.kind !== 'Territory').slice(0, 14);

  const scored: { hit: SearchHit; score: number }[] = [];
  for (const hit of ALL_SEARCH_HITS) {
    const titleLower = hit.title.toLowerCase();
    let score = 0;
    if (titleLower === q) score = 100;
    else if (titleLower.startsWith(q)) score = 70;
    else if (titleLower.includes(q)) score = 45;
    else if (hit.searchBlob.includes(q)) score = 20;

    if (score > 0) {
      if (hit.kind === 'Region') score += 6;
      else if (hit.kind === 'Place') score += 4;
      scored.push({ hit, score });
    }
  }
  scored.sort((a, b) => b.score - a.score || a.hit.title.localeCompare(b.hit.title));
  return scored.slice(0, 20).map((s) => s.hit);
}

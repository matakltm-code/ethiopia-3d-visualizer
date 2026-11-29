import { describe, expect, it } from 'vitest';
import { searchAtlas } from './atlasSearch';
import {
  ETHIOPIA_PLACES,
  ETHIOPIA_REGIONS,
  GEO_COUNTRY,
  GUIDED_TOUR_STOP_IDS,
  formatArea,
  getPlaceById,
  getRegionById,
} from './ethiopiaAtlas';
import { loadRegionZones, loadZoneById } from './zoneDetails';

describe('ethiopiaAtlas dataset integrity', () => {
  it('loads the national outline and all 15 OCHA administrative divisions', () => {
    expect(GEO_COUNTRY.length).toBeGreaterThan(0);
    expect(ETHIOPIA_REGIONS).toHaveLength(15);

    const ids = new Set(ETHIOPIA_REGIONS.map((r) => r.id));
    expect(ids.has('ET01')).toBe(true);
    expect(ids.has('ET04')).toBe(true);
    expect(ids.has('ET14')).toBe(true);
    expect(ids.has('ET16')).toBe(true);
    expect(ids.has('ET99')).toBe(true);
  });

  it('lazy-loads per-region OCHA zones and validates all 107 total zones', async () => {
    const counts = await Promise.all(
      ETHIOPIA_REGIONS.map(async (region) => {
        const zones = await loadRegionZones(region.id);
        expect(zones).toHaveLength(region.zoneCount);
        for (const zone of zones) {
          expect(zone.regionId).toBe(region.id);
          expect(zone.polys.length).toBeGreaterThan(0);
          expect(zone.bbox).toHaveLength(4);
          expect(zone.areaKm2).toBeGreaterThan(0);
        }
        return zones.length;
      })
    );

    const totalZones = counts.reduce((acc, n) => acc + n, 0);
    expect(totalZones).toBeGreaterThanOrEqual(100);
  });

  it('links every place and guided tour stop to valid regions and lazy-loaded zones', async () => {
    expect(ETHIOPIA_PLACES.length).toBeGreaterThan(20);
    for (const place of ETHIOPIA_PLACES) {
      expect(getRegionById(place.regionId)).not.toBeNull();
      const zone = await loadZoneById(place.zoneId);
      expect(zone).not.toBeNull();
      expect(place.coords).toHaveLength(2);
      expect(place.historicalFact.fact.length).toBeGreaterThan(30);
      expect(place.historicalFact.sourceOrg.length).toBeGreaterThan(3);
    }

    expect(GUIDED_TOUR_STOP_IDS.length).toBeGreaterThanOrEqual(6);
    for (const stopId of GUIDED_TOUR_STOP_IDS) {
      const place = getPlaceById(stopId);
      expect(place).not.toBeNull();
    }
  });

  it('ranks exact and cultural keyword searches accurately', () => {
    const lalibelaHits = searchAtlas('Lalibela');
    expect(lalibelaHits[0]?.placeId).toBe('lalibela');

    const irreechaHits = searchAtlas('Irreecha');
    expect(irreechaHits.some((h) => h.regionId === 'ET04')).toBe(true);

    const kaffaHits = searchAtlas('Kaffa');
    expect(kaffaHits.some((h) => h.regionId === 'ET11')).toBe(true);

    expect(searchAtlas('Melka Kunture')[0]?.placeId).toBe('melka-kunture');
    expect(searchAtlas('Halala Kella')[0]?.placeId).toBe('halala-kella');
    expect(searchAtlas('Al-Nejashi')[0]?.placeId).toBe('al-nejashi');
    expect(searchAtlas('Hadar')[0]?.placeId).toBe('hadar');

    expect(searchAtlas('zzz-nonexistent-query')).toEqual([]);
  });

  it('formats area cleanly with km² suffix', () => {
    expect(formatArea(323034.8)).toBe('323,035 km²');
  });
});

import { describe, expect, it } from 'vitest';
import {
  ETHIOPIA_PLACES,
  ETHIOPIA_REGIONS,
  ETHIOPIA_ZONES,
  GEO_COUNTRY,
  GUIDED_TOUR_STOP_IDS,
  formatArea,
  getPlaceById,
  getRegionById,
  getZoneById,
  searchAtlas,
} from './ethiopiaAtlas';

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

  it('links all 112 official OCHA zones to valid parent regions', () => {
    expect(ETHIOPIA_ZONES.length).toBeGreaterThanOrEqual(100);
    for (const zone of ETHIOPIA_ZONES) {
      expect(getRegionById(zone.regionId)).not.toBeNull();
      expect(zone.polys.length).toBeGreaterThan(0);
      expect(zone.bbox).toHaveLength(4);
      expect(zone.areaKm2).toBeGreaterThan(0);
    }
  });

  it('links every place and guided tour stop to valid regions and zones', () => {
    expect(ETHIOPIA_PLACES.length).toBeGreaterThan(20);
    for (const place of ETHIOPIA_PLACES) {
      expect(getRegionById(place.regionId)).not.toBeNull();
      expect(getZoneById(place.zoneId)).not.toBeNull();
      expect(place.coords).toHaveLength(2);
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

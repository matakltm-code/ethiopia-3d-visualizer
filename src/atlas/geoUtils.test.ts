import { describe, expect, it } from 'vitest';
import {
  COUNTRY_BBOX,
  COUNTRY_WORLD_SPAN,
  ETHIOPIA_CENTER_LAT,
  ETHIOPIA_CENTER_LON,
  computeBBoxOfPolys,
  elevationToColorHex,
  frameRadiusFromBBox,
  lonLatToShapeXY,
  lonLatToWorld,
  mixHex,
  shadeHex,
  worldSpanOfBBox,
} from './geoUtils';

describe('geoUtils spatial math', () => {
  it('computes a valid Ethiopia national bounding box and center', () => {
    const [minLon, minLat, maxLon, maxLat] = COUNTRY_BBOX;
    expect(minLon).toBeLessThan(35);
    expect(maxLon).toBeGreaterThan(46);
    expect(minLat).toBeLessThan(4);
    expect(maxLat).toBeGreaterThan(14);
    expect(COUNTRY_WORLD_SPAN.width).toBeGreaterThan(5);
    expect(COUNTRY_WORLD_SPAN.depth).toBeGreaterThan(5);
  });

  it('projects geographic center to world origin', () => {
    const [x, y] = lonLatToShapeXY(ETHIOPIA_CENTER_LON, ETHIOPIA_CENTER_LAT);
    expect(x).toBeCloseTo(0, 6);
    expect(y).toBeCloseTo(0, 6);

    const world = lonLatToWorld(ETHIOPIA_CENTER_LON, ETHIOPIA_CENTER_LAT, 0.42);
    expect(world.x).toBeCloseTo(0, 6);
    expect(world.y).toBeCloseTo(0.42, 6);
    expect(world.z).toBeCloseTo(0, 6);
  });

  it('maps north latitudes to negative Z and east longitudes to positive X', () => {
    const ne = lonLatToWorld(ETHIOPIA_CENTER_LON + 2, ETHIOPIA_CENTER_LAT + 2, 0);
    expect(ne.x).toBeGreaterThan(0);
    expect(ne.z).toBeLessThan(0);
  });

  it('computes proportional camera framing distances for small and large bboxes', () => {
    const addisRadius = frameRadiusFromBBox([38.64, 8.84, 38.91, 9.10], 36, 16 / 9);
    const oromiaRadius = frameRadiusFromBBox([34.12, 3.51, 42.98, 10.39], 36, 16 / 9);
    const mobileCountryRadius = frameRadiusFromBBox(COUNTRY_BBOX, 36, 390 / 844);
    const desktopCountryRadius = frameRadiusFromBBox(COUNTRY_BBOX, 36, 1440 / 900);

    expect(addisRadius).toBeLessThan(oromiaRadius);
    expect(mobileCountryRadius).toBeGreaterThan(desktopCountryRadius);
  });

  it('computes polygon bboxes and color shading helpers deterministically', () => {
    const bbox = computeBBoxOfPolys([
      {
        outer: [
          [38, 8],
          [40, 8],
          [40, 10],
          [38, 10],
        ],
        holes: [],
      },
    ]);
    expect(bbox).toEqual([38, 8, 40, 10]);
    expect(worldSpanOfBBox(bbox).width).toBeGreaterThan(0);

    expect(shadeHex('#ffffff', 0.5)).toBe('#808080');
    expect(mixHex('#000000', '#ffffff', 0.5)).toBe('#808080');
    expect(elevationToColorHex(-100)).toBe('#9b3f2f');
    expect(elevationToColorHex(2200)).toMatch(/^#[0-9a-f]{6}$/);
    expect(elevationToColorHex(4550)).toBe('#d8cfba');
  });
});

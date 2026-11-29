import * as THREE from 'three';
import { BBox, GEO_COUNTRY, GeoPolygon, LonLat } from '../data/ethiopiaAtlas';

export function computeBBoxOfPolys(polys: GeoPolygon[]): BBox {
  let minLon = Infinity;
  let minLat = Infinity;
  let maxLon = -Infinity;
  let maxLat = -Infinity;
  for (const poly of polys) {
    for (const [lon, lat] of poly.outer) {
      if (lon < minLon) minLon = lon;
      if (lon > maxLon) maxLon = lon;
      if (lat < minLat) minLat = lat;
      if (lat > maxLat) maxLat = lat;
    }
  }
  return [minLon, minLat, maxLon, maxLat];
}

export const COUNTRY_BBOX: BBox = computeBBoxOfPolys(GEO_COUNTRY);
export const ETHIOPIA_CENTER_LON = (COUNTRY_BBOX[0] + COUNTRY_BBOX[2]) * 0.5;
export const ETHIOPIA_CENTER_LAT = (COUNTRY_BBOX[1] + COUNTRY_BBOX[3]) * 0.5;
const COS_LAT = Math.cos(THREE.MathUtils.degToRad(ETHIOPIA_CENTER_LAT));
export const MAP_SCALE = 0.88;

export function lonLatToShapeXY(lon: number, lat: number): [number, number] {
  const x = (lon - ETHIOPIA_CENTER_LON) * COS_LAT * MAP_SCALE;
  const y = (lat - ETHIOPIA_CENTER_LAT) * MAP_SCALE;
  return [x, y];
}

export function lonLatToWorld(lon: number, lat: number, y = 0): THREE.Vector3 {
  const x = (lon - ETHIOPIA_CENTER_LON) * COS_LAT * MAP_SCALE;
  const z = -(lat - ETHIOPIA_CENTER_LAT) * MAP_SCALE;
  return new THREE.Vector3(x, y, z);
}

export function worldSpanOfBBox(bbox: BBox): {
  cx: number;
  cz: number;
  width: number;
  depth: number;
  half: number;
} {
  const [minLon, minLat, maxLon, maxLat] = bbox;
  const a = lonLatToWorld(minLon, minLat, 0);
  const b = lonLatToWorld(maxLon, maxLat, 0);
  const cx = (a.x + b.x) * 0.5;
  const cz = (a.z + b.z) * 0.5;
  const width = Math.abs(b.x - a.x);
  const depth = Math.abs(b.z - a.z);
  const half = Math.hypot(width, depth) * 0.5;
  return { cx, cz, width, depth, half };
}

export const COUNTRY_WORLD_SPAN = worldSpanOfBBox(COUNTRY_BBOX);

export function frameRadiusFromBBox(bbox: BBox, fovDeg: number, aspect: number): number {
  const { width, depth } = worldSpanOfBBox(bbox);
  const safeAspect = Math.max(0.42, aspect);
  const vFov = THREE.MathUtils.degToRad(fovDeg);
  const hFov = 2 * Math.atan(Math.tan(vFov * 0.5) * safeAspect);

  const distW = (width * 0.58) / Math.max(0.08, Math.tan(hFov * 0.5));
  const distH = (depth * 0.62) / Math.max(0.08, Math.tan(vFov * 0.5));
  return Math.max(distW, distH) * 1.18;
}

function signedArea(ring: LonLat[]): number {
  let area = 0;
  for (let i = 0; i < ring.length; i++) {
    const [x1, y1] = lonLatToShapeXY(ring[i][0], ring[i][1]);
    const next = ring[(i + 1) % ring.length];
    const [x2, y2] = lonLatToShapeXY(next[0], next[1]);
    area += x1 * y2 - x2 * y1;
  }
  return area * 0.5;
}

function buildShapePath(ring: LonLat[], clockwise: boolean): THREE.Path {
  const area = signedArea(ring);
  const needsReverse = clockwise ? area > 0 : area < 0;
  const ordered = needsReverse ? [...ring].reverse() : ring;
  const path = new THREE.Path();
  ordered.forEach(([lon, lat], idx) => {
    const [x, y] = lonLatToShapeXY(lon, lat);
    if (idx === 0) {
      path.moveTo(x, y);
    } else {
      path.lineTo(x, y);
    }
  });
  path.closePath();
  return path;
}

function geoPolyToShape(poly: GeoPolygon): THREE.Shape {
  const area = signedArea(poly.outer);
  const outer = area < 0 ? [...poly.outer].reverse() : poly.outer;

  const shape = new THREE.Shape();
  outer.forEach(([lon, lat], idx) => {
    const [x, y] = lonLatToShapeXY(lon, lat);
    if (idx === 0) {
      shape.moveTo(x, y);
    } else {
      shape.lineTo(x, y);
    }
  });
  shape.closePath();

  if (poly.holes && poly.holes.length > 0) {
    for (const holeRing of poly.holes) {
      if (holeRing.length >= 3) {
        shape.holes.push(buildShapePath(holeRing, true));
      }
    }
  }
  return shape;
}

export function createPolysExtrudeGeometry(
  polys: GeoPolygon[],
  extrudeHeight: number
): THREE.ExtrudeGeometry {
  const shapes = polys.map(geoPolyToShape);
  const geometry = new THREE.ExtrudeGeometry(shapes, {
    depth: extrudeHeight,
    bevelEnabled: false,
    curveSegments: 1,
  });

  // Rotate so shape +X -> +X (East), shape +Y -> -Z (North), extrude depth -> +Y (Up)
  geometry.rotateX(-Math.PI / 2);
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  return geometry;
}

export function createPolysOutlineGeometry(
  polys: GeoPolygon[],
  yOffset: number
): THREE.BufferGeometry {
  const positions: number[] = [];
  for (const poly of polys) {
    const ring = poly.outer;
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i];
      const b = ring[(i + 1) % ring.length];
      const [ax, az] = [
        (a[0] - ETHIOPIA_CENTER_LON) * COS_LAT * MAP_SCALE,
        -(a[1] - ETHIOPIA_CENTER_LAT) * MAP_SCALE,
      ];
      const [bx, bz] = [
        (b[0] - ETHIOPIA_CENTER_LON) * COS_LAT * MAP_SCALE,
        -(b[1] - ETHIOPIA_CENTER_LAT) * MAP_SCALE,
      ];
      positions.push(ax, yOffset, az, bx, yOffset, bz);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  return geo;
}

export function createWaterGeometry(polygon: LonLat[]): THREE.ShapeGeometry {
  const shape = geoPolyToShape({ outer: polygon, holes: [] });
  const geo = new THREE.ShapeGeometry(shape, 1);
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

export function shadeHex(hex: string, amount: number): string {
  const clean = hex.replace('#', '');
  const n = Number.parseInt(clean, 16);
  const f = 1 - amount;
  const r = Math.max(0, Math.min(255, Math.round(((n >> 16) & 255) * f)));
  const g = Math.max(0, Math.min(255, Math.round(((n >> 8) & 255) * f)));
  const b = Math.max(0, Math.min(255, Math.round((n & 255) * f)));
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

export function mixHex(hex: string, towardHex: string, t: number): string {
  const a = Number.parseInt(hex.replace('#', ''), 16);
  const b = Number.parseInt(towardHex.replace('#', ''), 16);
  const ch = (shift: number) => {
    const av = (a >> shift) & 255;
    const bv = (b >> shift) & 255;
    return Math.round(av + (bv - av) * t);
  };
  return `#${[ch(16), ch(8), ch(0)].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

export function elevationToColorHex(elevationM: number): string {
  if (elevationM < 0) {
    return '#9b3f2f';
  }
  if (elevationM < 650) {
    return mixHex('#b85f36', '#cc8e49', Math.min(1, elevationM / 650));
  }
  if (elevationM < 1500) {
    return mixHex('#cc8e49', '#678c4f', (elevationM - 650) / 850);
  }
  if (elevationM < 2350) {
    return mixHex('#678c4f', '#246b50', (elevationM - 1500) / 850);
  }
  if (elevationM < 3200) {
    return mixHex('#246b50', '#5f8b80', (elevationM - 2350) / 850);
  }
  return mixHex('#5f8b80', '#d8cfba', Math.min(1, (elevationM - 3200) / 1350));
}

export function createCartographicGrainTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#f5f2eb';
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = 'rgba(20, 26, 22, 0.05)';
    ctx.lineWidth = 1;
    for (let i = 0; i < size; i += 16) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.bezierCurveTo(size * 0.33, i + 4, size * 0.66, i - 4, size, i);
      ctx.stroke();
    }

    for (let i = 0; i < 1600; i++) {
      const x = (i * 73) % size;
      const y = (i * 137) % size;
      const alpha = (i % 5) * 0.011;
      ctx.fillStyle = i % 2 === 0 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(0.16, 0.16);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createRadialShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.08,
      size / 2,
      size / 2,
      size * 0.5
    );
    grad.addColorStop(0, 'rgba(3, 5, 4, 0.72)');
    grad.addColorStop(0.55, 'rgba(6, 10, 8, 0.32)');
    grad.addColorStop(1, 'rgba(12, 16, 14, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

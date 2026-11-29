import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  AtlasDepth,
  LandmarkSymbol,
  ETHIOPIA_REGIONS,
  GEO_COUNTRY,
  RIFT_VALLEY_PATH,
  WATER_FEATURES,
  getPlaceById,
  getRegionById,
} from '../data/ethiopiaAtlas';
import { getCachedZoneById, loadRegionZones } from '../data/zoneDetails';
import { getLandmarkSvgString } from '../components/LandmarkIcon';
import {
  COUNTRY_BBOX,
  COUNTRY_WORLD_SPAN,
  createCartographicGrainTexture,
  createPolysExtrudeGeometry,
  createPolysOutlineGeometry,
  createRadialShadowTexture,
  createWaterGeometry,
  elevationToColorHex,
  frameRadiusFromBBox,
  lonLatToWorld,
  mixHex,
  shadeHex,
} from './geoUtils';

export type MapColorMode = 'regions' | 'elevation';

export type CameraActionKind =
  | 'zoom-in'
  | 'zoom-out'
  | 'rotate-left'
  | 'rotate-right'
  | 'toggle-tilt';

export interface CameraCommand {
  kind: CameraActionKind;
  seq: number;
}

export interface MapCanvasProps {
  depth: AtlasDepth;
  selectedRegionId: string | null;
  selectedTerritoryId: string | null;
  selectedPlaceId: string | null;
  reliefBoost: boolean;
  showRift: boolean;
  showLandmarks: boolean;
  mapMode: MapColorMode;
  autoOrbit: boolean;
  cameraCommand: CameraCommand | null;
  tourActive: boolean;
  resetSignal: number;
  onSelectRegion: (regionId: string) => void;
  onSelectTerritory: (regionId: string, territoryId: string) => void;
  onSelectPlace: (regionId: string, placeId: string) => void;
  onHoverInfo?: (label: string | null) => void;
  onBearingChange?: (deg: number) => void;
  onViewModeChange?: (isTopDown: boolean) => void;
  onReady?: () => void;
}

interface RegionRig {
  id: string;
  name: string;
  elevationAvgM: number;
  group: THREE.Group;
  mesh: THREE.Mesh;
  topMat: THREE.MeshStandardMaterial;
  sideMat: THREE.MeshStandardMaterial;
  borderLine: THREE.LineSegments;
  borderMat: THREE.LineBasicMaterial;
  baseColor: THREE.Color;
  elevationColor: THREE.Color;
  culturalSideColor: THREE.Color;
  elevationSideColor: THREE.Color;
  dimColor: THREE.Color;
  baseExtrude: number;
  currentLift: number;
  currentScaleY: number;
  zoneGroup: THREE.Group;
  zoneRigs: ZoneRig[];
  zonesBuilt: boolean;
  zonesLoading: boolean;
  zoneReveal: number;
}

interface ZoneRig {
  id: string;
  regionId: string;
  name: string;
  areaKm2: number;
  index: number;
  mesh: THREE.Mesh;
  topMat: THREE.MeshStandardMaterial;
  sideMat: THREE.MeshStandardMaterial;
  borderLine: THREE.LineSegments;
  borderMat: THREE.LineBasicMaterial;
  baseColor: THREE.Color;
  elevationColor: THREE.Color;
  culturalSideColor: THREE.Color;
  elevationSideColor: THREE.Color;
  dimColor: THREE.Color;
}

interface PlaceRig {
  id: string;
  regionId: string;
  zoneId: string;
  name: string;
  kind: string;
  symbol: LandmarkSymbol;
  group: THREE.Group;
  steleMesh: THREE.Mesh;
  crownMesh: THREE.Mesh;
  pickMesh: THREE.Mesh;
  crownMat: THREE.MeshStandardMaterial;
  worldXZ: THREE.Vector3;
  baseHeight: number;
}

function detectSoftwareGl(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    if (!debugInfo) return false;
    const renderer = String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) ?? '').toLowerCase();
    return (
      renderer.includes('swiftshader') ||
      renderer.includes('llvmpipe') ||
      renderer.includes('software') ||
      renderer.includes('microsoft basic render')
    );
  } catch {
    return false;
  }
}

export function MapCanvas({
  depth,
  selectedRegionId,
  selectedTerritoryId,
  selectedPlaceId,
  reliefBoost,
  showRift,
  showLandmarks,
  mapMode,
  autoOrbit,
  cameraCommand,
  tourActive,
  resetSignal,
  onSelectRegion,
  onSelectTerritory,
  onSelectPlace,
  onHoverInfo,
  onBearingChange,
  onViewModeChange,
  onReady,
}: MapCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const labelLayerRef = useRef<HTMLDivElement | null>(null);
  const hoverTooltipRef = useRef<HTMLDivElement | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const propsRef = useRef({
    depth,
    selectedRegionId,
    selectedTerritoryId,
    selectedPlaceId,
    reliefBoost,
    showRift,
    showLandmarks,
    mapMode,
    autoOrbit,
    tourActive,
    onSelectRegion,
    onSelectTerritory,
    onSelectPlace,
    onHoverInfo,
    onBearingChange,
    onViewModeChange,
    onReady,
  });

  const triggerFlyRef = useRef<((signal: number) => void) | null>(null);
  const triggerCameraActionRef = useRef<((cmd: CameraCommand) => void) | null>(null);
  const requestRenderRef = useRef<(() => void) | null>(null);
  const prevCamKeyRef = useRef<string>('');
  const prevCmdSeqRef = useRef<number>(-1);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      queueMicrotask(() => {
        setWebglUnavailable(true);
        propsRef.current.onReady?.();
      });
      return;
    }

    const rawGl = renderer.getContext();
    const isSoftwareGl = detectSoftwareGl(rawGl);
    const maxDpr = isSoftwareGl ? 1 : 2;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.setSize(container.clientWidth, container.clientHeight, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.setClearColor(0x0c100e, 1);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.className = 'atlas-canvas w-full h-full';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0c100e);
    scene.fog = new THREE.FogExp2(0x0c100e, 0.0055);

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.08, 180);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.45;
    roomEnv.dispose();

    // Calibrated 3-point lighting: clear relief shadows, zero blow-out
    const hemiLight = new THREE.HemisphereLight(0xf3ecdf, 0x16221b, 0.54);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 1.24);
    keyLight.position.set(11, 16, 8);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 45;
      keyLight.shadow.camera.left = -12;
      keyLight.shadow.camera.right = 12;
      keyLight.shadow.camera.top = 12;
      keyLight.shadow.camera.bottom = -12;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.025;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x8bb5a1, 0.42);
    rimLight.position.set(-12, 9, -10);
    scene.add(rimLight);

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.rotateSpeed = 0.65;
    controls.panSpeed = 0.72;
    controls.zoomSpeed = 0.92;
    controls.minDistance = 0.9;
    controls.maxDistance = 85;
    controls.minPolarAngle = 0.14;
    controls.maxPolarAngle = Math.PI * 0.44;
    controls.autoRotateSpeed = 1.35;
    controls.screenSpacePanning = false;
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };

    const disposableGeos: THREE.BufferGeometry[] = [];
    const disposableMats: THREE.Material[] = [];

    // Ground radial shadow & plinth
    const shadowTex = createRadialShadowTexture();
    const shadowPlaneGeo = new THREE.PlaneGeometry(24, 24);
    shadowPlaneGeo.rotateX(-Math.PI / 2);
    const shadowPlaneMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.9,
    });
    const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    shadowPlane.position.set(COUNTRY_WORLD_SPAN.cx, -0.11, COUNTRY_WORLD_SPAN.cz);
    scene.add(shadowPlane);
    disposableGeos.push(shadowPlaneGeo);
    disposableMats.push(shadowPlaneMat);

    const plinthGeo = new THREE.PlaneGeometry(160, 160);
    plinthGeo.rotateX(-Math.PI / 2);
    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0x0c100e,
      roughness: 0.95,
      metalness: 0.0,
    });
    const plinth = new THREE.Mesh(plinthGeo, plinthMat);
    plinth.position.y = -0.12;
    plinth.receiveShadow = !isSoftwareGl;
    scene.add(plinth);
    disposableGeos.push(plinthGeo);
    disposableMats.push(plinthMat);

    // OCHA National Country Base Slab & Gold Perimeter Border
    const countryGeo = createPolysExtrudeGeometry(GEO_COUNTRY, 0.085);
    const countryTopMat = new THREE.MeshStandardMaterial({
      color: 0x17201b,
      roughness: 0.94,
      metalness: 0.02,
    });
    const countrySideMat = new THREE.MeshStandardMaterial({
      color: 0x0f1612,
      roughness: 0.96,
      metalness: 0.02,
    });
    const countryMesh = new THREE.Mesh(countryGeo, [countryTopMat, countrySideMat]);
    countryMesh.position.y = -0.095;
    countryMesh.receiveShadow = !isSoftwareGl;
    scene.add(countryMesh);

    const countryBorderGeo = createPolysOutlineGeometry(GEO_COUNTRY, 0.004);
    const countryBorderMat = new THREE.LineBasicMaterial({
      color: 0xe2b15a,
      transparent: true,
      opacity: 0.52,
    });
    const countryBorder = new THREE.LineSegments(countryBorderGeo, countryBorderMat);
    scene.add(countryBorder);
    disposableGeos.push(countryGeo, countryBorderGeo);
    disposableMats.push(countryTopMat, countrySideMat, countryBorderMat);

    // Compass Ring centered on Ethiopia's true OCHA bbox
    const compassGroup = new THREE.Group();
    compassGroup.position.set(COUNTRY_WORLD_SPAN.cx, -0.08, COUNTRY_WORLD_SPAN.cz);
    const ringRadius = COUNTRY_WORLD_SPAN.half + 0.55;
    const ringGeo = new THREE.RingGeometry(ringRadius, ringRadius + 0.055, 128);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xe2b15a,
      transparent: true,
      opacity: 0.3,
      side: THREE.DoubleSide,
    });
    compassGroup.add(new THREE.Mesh(ringGeo, ringMat));

    const innerRingGeo = new THREE.RingGeometry(ringRadius - 0.34, ringRadius - 0.315, 128);
    innerRingGeo.rotateX(-Math.PI / 2);
    const innerRingMat = new THREE.MeshBasicMaterial({
      color: 0xe2b15a,
      transparent: true,
      opacity: 0.11,
      side: THREE.DoubleSide,
    });
    compassGroup.add(new THREE.Mesh(innerRingGeo, innerRingMat));

    const tickPoints: THREE.Vector3[] = [];
    for (let deg = 0; deg < 360; deg += 15) {
      const rad = THREE.MathUtils.degToRad(deg);
      const r1 = deg % 90 === 0 ? ringRadius - 0.28 : ringRadius - 0.14;
      const r2 = ringRadius;
      tickPoints.push(
        new THREE.Vector3(Math.sin(rad) * r1, 0.002, -Math.cos(rad) * r1),
        new THREE.Vector3(Math.sin(rad) * r2, 0.002, -Math.cos(rad) * r2)
      );
    }
    const ticksGeo = new THREE.BufferGeometry().setFromPoints(tickPoints);
    const ticksMat = new THREE.LineBasicMaterial({
      color: 0xe2b15a,
      transparent: true,
      opacity: 0.32,
    });
    compassGroup.add(new THREE.LineSegments(ticksGeo, ticksMat));

    const northShape = new THREE.Shape();
    northShape.moveTo(0, 0.26);
    northShape.lineTo(-0.13, 0);
    northShape.lineTo(0.13, 0);
    northShape.closePath();
    const northGeo = new THREE.ShapeGeometry(northShape);
    northGeo.rotateX(-Math.PI / 2);
    const northMat = new THREE.MeshBasicMaterial({
      color: 0xe2b15a,
      transparent: true,
      opacity: 0.72,
    });
    const northMarker = new THREE.Mesh(northGeo, northMat);
    northMarker.position.set(0, 0.004, -(ringRadius + 0.18));
    compassGroup.add(northMarker);
    scene.add(compassGroup);
    disposableGeos.push(ringGeo, innerRingGeo, ticksGeo, northGeo);
    disposableMats.push(ringMat, innerRingMat, ticksMat, northMat);

    // Shared materials & geometries
    const grainTex = createCartographicGrainTexture();
    const regionRigs = new Map<string, RegionRig>();
    const placeRigs = new Map<string, PlaceRig>();
    const regionMeshes: THREE.Mesh[] = [];
    const markerPickMeshes: THREE.Mesh[] = [];

    const steleGeo = new THREE.CylinderGeometry(0.012, 0.024, 0.16, 5);
    steleGeo.translate(0, 0.08, 0);
    const crownGeo = new THREE.OctahedronGeometry(0.032, 0);
    const pickSphereGeo = new THREE.SphereGeometry(1, 6, 6);
    const pickSphereMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const steleStemMat = new THREE.MeshStandardMaterial({
      color: 0xe2b15a,
      emissive: 0x5c4214,
      emissiveIntensity: 0.35,
      roughness: 0.34,
      metalness: 0.65,
    });
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x1b5c6b,
      roughness: 0.22,
      metalness: 0.24,
      emissive: 0x09242b,
      emissiveIntensity: 0.35,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    disposableGeos.push(steleGeo, crownGeo, pickSphereGeo);
    disposableMats.push(pickSphereMat, steleStemMat, waterMat);

    // Build all OCHA Regions (ET01-ET16 + ET99)
    for (const region of ETHIOPIA_REGIONS) {
      const group = new THREE.Group();
      const geo = createPolysExtrudeGeometry(region.polys, region.extrudeHeight);
      disposableGeos.push(geo);

      const baseColor = new THREE.Color(region.color);
      const elevHex = elevationToColorHex(region.elevationAvgM);
      const elevationColor = new THREE.Color(elevHex);
      const culturalSideColor = new THREE.Color(shadeHex(region.color, 0.42));
      const elevationSideColor = new THREE.Color(shadeHex(elevHex, 0.42));
      const dimColor = new THREE.Color('#131915');

      const topMat = new THREE.MeshStandardMaterial({
        color: baseColor.clone(),
        map: grainTex,
        roughness: 0.82,
        metalness: 0.04,
        emissive: baseColor.clone(),
        emissiveIntensity: 0.04,
      });
      const sideMat = new THREE.MeshStandardMaterial({
        color: culturalSideColor.clone(),
        roughness: 0.92,
        metalness: 0.02,
      });
      disposableMats.push(topMat, sideMat);

      const mesh = new THREE.Mesh(geo, [topMat, sideMat]);
      mesh.castShadow = !isSoftwareGl;
      mesh.receiveShadow = !isSoftwareGl;
      mesh.userData = { kind: 'region', regionId: region.id, name: region.name };
      group.add(mesh);
      regionMeshes.push(mesh);

      const borderGeo = createPolysOutlineGeometry(region.polys, region.extrudeHeight + 0.004);
      disposableGeos.push(borderGeo);
      const borderMat = new THREE.LineBasicMaterial({
        color: 0xe2b15a,
        transparent: true,
        opacity: 0.26,
      });
      disposableMats.push(borderMat);
      const borderLine = new THREE.LineSegments(borderGeo, borderMat);
      group.add(borderLine);

      // Lakes attached to parent region so they move with relief & lift
      for (const lake of WATER_FEATURES) {
        if (lake.regionId !== region.id) continue;
        const lakeGeo = createWaterGeometry(lake.polygon);
        disposableGeos.push(lakeGeo);
        const lakeMesh = new THREE.Mesh(lakeGeo, waterMat);
        lakeMesh.position.y = region.extrudeHeight + 0.005;
        lakeMesh.userData = { kind: 'region', regionId: region.id, isLake: true };
        group.add(lakeMesh);
      }

      // Zone container (lazily built once when region is first selected)
      const zoneGroup = new THREE.Group();
      zoneGroup.visible = false;
      zoneGroup.position.y = region.extrudeHeight;
      group.add(zoneGroup);

      // Stele place markers inside this region
      for (const place of region.places) {
        const placeGroup = new THREE.Group();
        const worldXZ = lonLatToWorld(place.coords[0], place.coords[1], 0);
        placeGroup.position.set(worldXZ.x, region.extrudeHeight + 0.005, worldXZ.z);

        const userData = {
          kind: 'place',
          regionId: region.id,
          placeId: place.id,
          name: place.name,
        };

        const steleMesh = new THREE.Mesh(steleGeo, steleStemMat);
        steleMesh.userData = userData;

        const crownColor =
          place.kind === 'Capital'
            ? 0xf7d794
            : place.kind === 'Natural Wonder'
              ? 0x7bc9a4
              : 0xe2b15a;
        const crownMat = new THREE.MeshStandardMaterial({
          color: crownColor,
          emissive: crownColor,
          emissiveIntensity: 0.45,
          roughness: 0.3,
          metalness: 0.35,
        });
        disposableMats.push(crownMat);
        const crownMesh = new THREE.Mesh(crownGeo, crownMat);
        crownMesh.position.y = 0.195;
        crownMesh.userData = userData;

        const pickMesh = new THREE.Mesh(pickSphereGeo, pickSphereMat);
        pickMesh.position.y = 0.09;
        pickMesh.scale.setScalar(0.14);
        pickMesh.userData = userData;

        placeGroup.add(steleMesh, crownMesh, pickMesh);
        group.add(placeGroup);
        markerPickMeshes.push(pickMesh, steleMesh, crownMesh);

        placeRigs.set(place.id, {
          id: place.id,
          regionId: region.id,
          zoneId: place.zoneId,
          name: place.name,
          kind: place.kind,
          symbol: place.symbol,
          group: placeGroup,
          steleMesh,
          crownMesh,
          pickMesh,
          crownMat,
          worldXZ,
          baseHeight: region.extrudeHeight,
        });
      }

      scene.add(group);
      regionRigs.set(region.id, {
        id: region.id,
        name: region.name,
        elevationAvgM: region.elevationAvgM,
        group,
        mesh,
        topMat,
        sideMat,
        borderLine,
        borderMat,
        baseColor,
        elevationColor,
        culturalSideColor,
        elevationSideColor,
        dimColor,
        baseExtrude: region.extrudeHeight,
        currentLift: 0,
        currentScaleY: 1,
        zoneGroup,
        zoneRigs: [],
        zonesBuilt: false,
        zonesLoading: false,
        zoneReveal: 0,
      });
    }

    function ensureZonesForRegion(regionId: string): RegionRig | null {
      const rig = regionRigs.get(regionId);
      if (!rig) return null;
      if (rig.zonesBuilt || rig.zonesLoading) return rig;

      const region = getRegionById(regionId);
      if (!region) return rig;

      rig.zonesLoading = true;
      void loadRegionZones(regionId)
        .then((zones) => {
          rig.zonesLoading = false;
          if (disposed || rig.zonesBuilt) return;
          rig.zonesBuilt = true;

          zones.forEach((zone, index) => {
            const zGeo = createPolysExtrudeGeometry(zone.polys, 0.055);
            disposableGeos.push(zGeo);

            const toneHex = mixHex(
              region.color,
              index % 2 === 0 ? '#f3ecdf' : '#1a140c',
              index % 2 === 0 ? 0.18 : 0.16
            );
            const zElevHex = elevationToColorHex(zone.elevationM);
            const baseColor = new THREE.Color(toneHex);
            const elevationColor = new THREE.Color(zElevHex);
            const culturalSideColor = new THREE.Color(shadeHex(toneHex, 0.36));
            const elevationSideColor = new THREE.Color(shadeHex(zElevHex, 0.36));
            const dimColor = new THREE.Color('#1a211d');

            const topMat = new THREE.MeshStandardMaterial({
              color: baseColor.clone(),
              map: grainTex,
              roughness: 0.78,
              metalness: 0.04,
              emissive: baseColor.clone(),
              emissiveIntensity: 0.05,
            });
            const sideMat = new THREE.MeshStandardMaterial({
              color: culturalSideColor.clone(),
              roughness: 0.9,
              metalness: 0.02,
            });
            disposableMats.push(topMat, sideMat);

            const mesh = new THREE.Mesh(zGeo, [topMat, sideMat]);
            mesh.castShadow = false;
            mesh.receiveShadow = !isSoftwareGl;
            mesh.userData = {
              kind: 'zone',
              regionId: region.id,
              zoneId: zone.id,
              name: zone.displayName,
              areaKm2: zone.areaKm2,
            };

            const zBorderGeo = createPolysOutlineGeometry(zone.polys, 0.058);
            disposableGeos.push(zBorderGeo);
            const borderMat = new THREE.LineBasicMaterial({
              color: 0xe2b15a,
              transparent: true,
              opacity: 0.32,
            });
            disposableMats.push(borderMat);
            const borderLine = new THREE.LineSegments(zBorderGeo, borderMat);

            rig.zoneGroup.add(mesh, borderLine);
            rig.zoneRigs.push({
              id: zone.id,
              regionId: region.id,
              name: zone.displayName,
              areaKm2: zone.areaKm2,
              index,
              mesh,
              topMat,
              sideMat,
              borderLine,
              borderMat,
              baseColor,
              elevationColor,
              culturalSideColor,
              elevationSideColor,
              dimColor,
            });
          });

          if (
            propsRef.current.depth === 'territory' &&
            propsRef.current.selectedTerritoryId?.startsWith(regionId)
          ) {
            computeDesiredCamera(false);
          }
          requestRender();
        })
        .catch(() => {
          rig.zonesLoading = false;
        });

      return rig;
    }

    // Active place pulse beacon ring
    const beaconGeo = new THREE.RingGeometry(0.11, 0.16, 36);
    beaconGeo.rotateX(-Math.PI / 2);
    const beaconMat = new THREE.MeshBasicMaterial({
      color: 0xe2b15a,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const beaconMesh = new THREE.Mesh(beaconGeo, beaconMat);
    beaconMesh.visible = false;
    scene.add(beaconMesh);
    disposableGeos.push(beaconGeo);
    disposableMats.push(beaconMat);

    // Great Rift Valley overlay curve
    const riftCurve = new THREE.CatmullRomCurve3(
      RIFT_VALLEY_PATH.map(([lon, lat]) => lonLatToWorld(lon, lat, 0.58))
    );
    const riftGeo = new THREE.TubeGeometry(riftCurve, 64, 0.024, 6, false);
    const riftMat = new THREE.MeshBasicMaterial({
      color: 0xe2b15a,
      transparent: true,
      opacity: 0.62,
    });
    const riftMesh = new THREE.Mesh(riftGeo, riftMat);
    riftMesh.visible = propsRef.current.showRift;
    scene.add(riftMesh);
    disposableGeos.push(riftGeo);
    disposableMats.push(riftMat);

    // Camera fly-to state (preallocated zero-GC)
    const desiredCamPos = new THREE.Vector3();
    const desiredTarget = new THREE.Vector3();
    let isFlying = false;
    let hoveredKind: 'region' | 'zone' | 'place' | null = null;
    let hoveredId: string | null = null;
    let lastHoverEmit = 0;

    function computeDesiredCamera(immediate = false) {
      const {
        depth: d,
        selectedRegionId: rId,
        selectedTerritoryId: tId,
        selectedPlaceId: pId,
        reliefBoost: boost,
      } = propsRef.current;

      const vw = Math.max(container!.clientWidth, 1);
      const vh = Math.max(container!.clientHeight, 1);
      const aspect = Math.max(vw / vh, 0.42);
      const isNarrow = aspect < 0.85;
      const isDesktopPanel = vw >= 960;
      const yScale = boost ? 1.65 : 1.0;

      if (d === 'place' && pId && placeRigs.has(pId)) {
        const place = getPlaceById(pId);
        const pRig = placeRigs.get(pId)!;
        const rRig = regionRigs.get(pRig.regionId);
        const topY = (rRig ? rRig.baseExtrude * yScale + 0.08 : 0.45) + 0.14;
        const pos = place
          ? lonLatToWorld(place.coords[0], place.coords[1], topY)
          : pRig.worldXZ.clone().setY(topY);
        const radius = isNarrow ? (propsRef.current.tourActive ? 3.2 : 2.6) : propsRef.current.tourActive ? 2.5 : 2.1;
        const yawOffset = propsRef.current.tourActive ? Math.sin(pos.x * 1.4 + pos.z) * 0.48 : 0.18;
        desiredTarget.set(pos.x + (isDesktopPanel ? -0.34 : 0), pos.y, pos.z + (isNarrow ? 0.18 : 0));
        desiredCamPos.set(
          desiredTarget.x + radius * yawOffset,
          pos.y + radius * (propsRef.current.tourActive ? 0.66 : 0.72),
          desiredTarget.z + radius * 0.86
        );
      } else if (d === 'territory' && tId) {
        const zone = getCachedZoneById(tId);
        const region = getRegionById(zone ? zone.regionId : tId.slice(0, 4));
        if (zone && region) {
          const topY = region.extrudeHeight * yScale + 0.13;
          const pos = lonLatToWorld(zone.center[0], zone.center[1], topY);
          const rawR = frameRadiusFromBBox(zone.bbox, camera.fov, aspect);
          const radius = THREE.MathUtils.clamp(rawR, 1.35, 32);
          desiredTarget.set(
            pos.x + (isDesktopPanel ? -radius * 0.14 : 0),
            topY,
            pos.z + (isNarrow ? Math.min(radius * 0.05, 0.85) : 0)
          );
          desiredCamPos.set(
            desiredTarget.x,
            topY + radius * 0.68,
            desiredTarget.z + radius * 0.76
          );
        }
      } else if (rId) {
        const region = getRegionById(rId);
        if (region) {
          const topY = region.extrudeHeight * yScale + 0.08;
          const pos = lonLatToWorld(region.center[0], region.center[1], topY * 0.65);
          const rawR = frameRadiusFromBBox(region.bbox, camera.fov, aspect);
          const radius = THREE.MathUtils.clamp(rawR, 1.5, 45);
          desiredTarget.set(
            pos.x + (isDesktopPanel ? -radius * 0.15 : 0),
            topY * 0.55,
            pos.z + (isNarrow ? Math.min(radius * 0.05, 0.85) : 0)
          );
          desiredCamPos.set(
            desiredTarget.x,
            topY + radius * 0.72,
            desiredTarget.z + radius * 0.76
          );
        }
      } else {
        const rawR = frameRadiusFromBBox(COUNTRY_BBOX, camera.fov, aspect);
        const radius = THREE.MathUtils.clamp(rawR, 11.5, 68);
        const xShift = isDesktopPanel ? -radius * 0.14 : 0;
        const zShift = isNarrow ? 0.55 : 0.15;
        desiredTarget.set(COUNTRY_WORLD_SPAN.cx + xShift, 0.12, COUNTRY_WORLD_SPAN.cz + zShift);
        desiredCamPos.set(
          desiredTarget.x,
          radius * 0.72,
          desiredTarget.z + radius * 0.72
        );
      }

      if (immediate) {
        camera.position.copy(desiredCamPos);
        controls.target.copy(desiredTarget);
        controls.update();
        isFlying = false;
      } else {
        isFlying = true;
      }
    }

    const camSpherical = new THREE.Spherical();
    const camOffsetTemp = new THREE.Vector3();

    computeDesiredCamera(true);
    triggerFlyRef.current = (_signal: number) => {
      if (propsRef.current.selectedRegionId) {
        ensureZonesForRegion(propsRef.current.selectedRegionId);
      }
      computeDesiredCamera(false);
      requestRender();
    };
    triggerCameraActionRef.current = (cmd: CameraCommand) => {
      const baseTarget = isFlying ? desiredTarget : controls.target;
      const basePos = isFlying ? desiredCamPos : camera.position;
      camOffsetTemp.copy(basePos).sub(baseTarget);
      camSpherical.setFromVector3(camOffsetTemp);

      if (cmd.kind === 'zoom-in') {
        camSpherical.radius = THREE.MathUtils.clamp(
          camSpherical.radius * 0.78,
          controls.minDistance,
          controls.maxDistance
        );
      } else if (cmd.kind === 'zoom-out') {
        camSpherical.radius = THREE.MathUtils.clamp(
          camSpherical.radius * 1.28,
          controls.minDistance,
          controls.maxDistance
        );
      } else if (cmd.kind === 'rotate-left') {
        camSpherical.theta -= Math.PI / 4;
      } else if (cmd.kind === 'rotate-right') {
        camSpherical.theta += Math.PI / 4;
      } else if (cmd.kind === 'toggle-tilt') {
        camSpherical.phi = camSpherical.phi < 0.34 ? 0.82 : 0.16;
      }

      camSpherical.phi = THREE.MathUtils.clamp(
        camSpherical.phi,
        controls.minPolarAngle,
        controls.maxPolarAngle
      );
      desiredTarget.copy(baseTarget);
      desiredCamPos.setFromSpherical(camSpherical).add(desiredTarget);
      isFlying = true;
      requestRender();
    };
    requestRenderRef.current = requestRender;

    // Label DOM pool (distinctive landmark symbol badges with overlap culling)
    const projVec = new THREE.Vector3();
    const labelPool: HTMLButtonElement[] = [];
    if (labelLayerRef.current) {
      labelLayerRef.current.innerHTML = '';
      for (let i = 0; i < 9; i++) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className =
          'pointer-events-auto absolute top-0 left-0 inline-flex items-center gap-1.5 rounded-md bg-[#161c18]/92 px-2 py-1 text-[11px] font-medium text-[#f3ecdf] border border-[#2c352e] shadow-md whitespace-nowrap transition-opacity duration-150 hover:border-[#e2b15a] hover:text-[#e2b15a]';
        btn.style.display = 'none';
        labelLayerRef.current.appendChild(btn);
        labelPool.push(btn);
      }
    }

    const NATIONAL_HIGHLIGHT_PLACES = new Set([
      'addis-ababa-city',
      'axum',
      'lalibela',
      'gondar',
      'erta-ale',
      'hadar',
      'harar',
      'tiya',
      'bonga',
      'konso',
      'hawassa',
    ]);

    function syncProjectedLabels(vw: number, vh: number) {
      const {
        selectedRegionId: rId,
        selectedPlaceId: pId,
        showLandmarks: landmarksOn,
        tourActive: isTour,
      } = propsRef.current;

      if (!landmarksOn && !isTour) {
        for (const btn of labelPool) btn.style.display = 'none';
        return;
      }

      let candidates: PlaceRig[];
      if (isTour && pId && placeRigs.has(pId)) {
        candidates = [placeRigs.get(pId)!];
      } else if (rId) {
        candidates = Array.from(placeRigs.values()).filter((p) => p.regionId === rId);
      } else {
        candidates = Array.from(placeRigs.values()).filter((p) =>
          NATIONAL_HIGHLIGHT_PLACES.has(p.id)
        );
      }

      candidates.sort((a, b) => {
        if (a.id === pId) return -1;
        if (b.id === pId) return 1;
        return 0;
      });

      const placedBoxes: Array<{ x: number; y: number; w: number; h: number }> = [];
      let poolIdx = 0;

      for (const place of candidates) {
        if (poolIdx >= labelPool.length) break;
        const rig = regionRigs.get(place.regionId);
        const yScale = rig ? rig.currentScaleY : 1;
        const lift = rig ? rig.currentLift : 0;
        const zoneOffset = rig && rId === place.regionId ? 0.06 * rig.zoneReveal : 0;
        const pinTopY = place.baseHeight * yScale + lift + zoneOffset + 0.25;
        projVec.set(place.worldXZ.x, pinTopY, place.worldXZ.z).project(camera);

        if (projVec.z > 1 || projVec.z < -1) continue;
        const sx = (projVec.x * 0.5 + 0.5) * vw;
        const sy = (-projVec.y * 0.5 + 0.5) * vh;
        if (sx < 14 || sx > vw - 14 || sy < 56 || sy > vh - 82) continue;

        const estW = Math.max(76, place.name.length * 6.8 + 30);
        const renderSx = THREE.MathUtils.clamp(sx, estW * 0.5 + 8, vw - estW * 0.5 - 8);
        const estH = 26;
        const overlaps = placedBoxes.some(
          (b) => Math.abs(renderSx - b.x) < (estW + b.w) * 0.48 && Math.abs(sy - b.y) < estH
        );
        if (overlaps && place.id !== pId) continue;
        placedBoxes.push({ x: renderSx, y: sy, w: estW, h: estH });

        const btn = labelPool[poolIdx++];
        btn.style.display = 'inline-flex';
        btn.style.transform = `translate3d(${renderSx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
        const isActive = place.id === pId;
        btn.style.borderColor = isActive ? '#e2b15a' : '#2c352e';
        btn.style.color = isActive ? '#e2b15a' : '#f3ecdf';
        if (btn.dataset.placeId !== place.id) {
          btn.dataset.placeId = place.id;
          btn.innerHTML = `<span style="color:#e2b15a;display:inline-flex">${getLandmarkSvgString(place.symbol, 13)}</span><span>${place.name}</span>`;
        }
        btn.onclick = () => {
          propsRef.current.onSelectPlace(place.regionId, place.id);
        };
      }

      for (let i = poolIdx; i < labelPool.length; i++) {
        labelPool[i].style.display = 'none';
      }
    }

    // Coalesced on-demand render loop
    let rafId = 0;
    let disposed = false;
    let readyFired = false;
    let lastTime = performance.now();
    let lastBearing = 999;
    let lastTopDown: boolean | null = null;
    let needsRender = true;
    const camOffsetVec = new THREE.Vector3();
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    function colorDiff(a: THREE.Color, b: THREE.Color): number {
      return Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b);
    }

    function requestRender() {
      if (disposed || rafId !== 0) return;
      needsRender = true;
      rafId = requestAnimationFrame(tick);
    }

    const handleControlsStart = () => {
      isFlying = false;
      requestRender();
    };
    const handleControlsChange = () => {
      requestRender();
    };
    controls.addEventListener('start', handleControlsStart);
    controls.addEventListener('change', handleControlsChange);

    function tick(now: number) {
      rafId = 0;
      if (disposed) return;

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      let stillAnimating = false;

      // Smooth camera fly-to
      if (isFlying) {
        const lambda = isSoftwareGl ? 18 : propsRef.current.tourActive ? 4.2 : 7.0;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredCamPos.x, lambda, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredCamPos.y, lambda, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredCamPos.z, lambda, dt);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, desiredTarget.x, lambda, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, desiredTarget.y, lambda, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, desiredTarget.z, lambda, dt);

        if (
          camera.position.distanceToSquared(desiredCamPos) < 0.0004 &&
          controls.target.distanceToSquared(desiredTarget) < 0.0004
        ) {
          camera.position.copy(desiredCamPos);
          controls.target.copy(desiredTarget);
          isFlying = false;
        } else {
          stillAnimating = true;
        }
      }

      const {
        selectedRegionId: selRegionId,
        selectedTerritoryId: selZoneId,
        selectedPlaceId: selPlaceId,
        depth: curDepth,
        reliefBoost: boost,
        showRift: riftOn,
        showLandmarks: landmarksOn,
        mapMode: colorMode,
        tourActive: isTour,
      } = propsRef.current;

      riftMesh.visible = riftOn;
      const targetScaleY = boost ? 1.65 : 1.0;
      const colorAlpha = Math.min(dt * 10, 1);

      // Adaptive world pick radius for touch-friendly stele picking
      const camDist = camera.position.distanceTo(controls.target);
      const vFov = THREE.MathUtils.degToRad(camera.fov);
      const aspect = Math.max(container!.clientWidth / Math.max(container!.clientHeight, 1), 0.42);
      const hFov = 2 * Math.atan(Math.tan(vFov * 0.5) * aspect);
      const visibleW = 2 * camDist * Math.tan(hFov * 0.5);
      const pickRadius = THREE.MathUtils.clamp(
        (visibleW / Math.max(1, container!.clientWidth)) * 22,
        0.06,
        0.34
      );

      for (const rig of regionRigs.values()) {
        const isSelected = rig.id === selRegionId;
        const isHovered = hoveredKind === 'region' && hoveredId === rig.id;
        const isDimmed = selRegionId !== null && !isSelected;

        const targetLift = isSelected ? 0.09 : isHovered ? 0.035 : isDimmed ? -0.035 : 0;
        const targetReveal = isSelected ? 1 : 0;

        if (
          Math.abs(rig.currentLift - targetLift) > 0.0008 ||
          Math.abs(rig.currentScaleY - targetScaleY) > 0.0015 ||
          Math.abs(rig.zoneReveal - targetReveal) > 0.002
        ) {
          rig.currentLift = THREE.MathUtils.damp(rig.currentLift, targetLift, 9, dt);
          rig.currentScaleY = THREE.MathUtils.damp(rig.currentScaleY, targetScaleY, 9, dt);
          rig.zoneReveal = THREE.MathUtils.damp(rig.zoneReveal, targetReveal, 7, dt);
          stillAnimating = true;
        } else {
          rig.currentLift = targetLift;
          rig.currentScaleY = targetScaleY;
          rig.zoneReveal = targetReveal;
        }

        rig.group.position.y = rig.currentLift;
        rig.mesh.scale.y = rig.currentScaleY;
        const scaledTopY = rig.baseExtrude * rig.currentScaleY;
        rig.borderLine.position.y = scaledTopY - rig.baseExtrude;

        // Zone group reveals smoothly above the region plateau
        if (rig.zoneRigs.length > 0) {
          rig.zoneGroup.visible = rig.zoneReveal > 0.02;
          rig.zoneGroup.position.y = scaledTopY - 0.002;
          rig.zoneGroup.scale.y = Math.max(0.01, rig.zoneReveal);

          for (const zRig of rig.zoneRigs) {
            const zSelected =
              (curDepth === 'territory' || curDepth === 'place') && selZoneId === zRig.id;
            const zHovered = hoveredKind === 'zone' && hoveredId === zRig.id;
            const zDimmed = curDepth === 'territory' && selZoneId !== null && !zSelected;

            const zActiveTop = colorMode === 'elevation' ? zRig.elevationColor : zRig.baseColor;
            const zActiveSide =
              colorMode === 'elevation' ? zRig.elevationSideColor : zRig.culturalSideColor;
            const zTargetColor = zDimmed ? zRig.dimColor : zActiveTop;
            const zTargetSideColor = zDimmed ? zRig.dimColor : zActiveSide;

            if (colorDiff(zRig.topMat.color, zTargetColor) > 0.006) {
              zRig.topMat.color.lerp(zTargetColor, colorAlpha);
              zRig.topMat.emissive.lerp(zTargetColor, colorAlpha);
              zRig.sideMat.color.lerp(zTargetSideColor, colorAlpha);
              stillAnimating = true;
            } else {
              zRig.topMat.color.copy(zTargetColor);
              zRig.topMat.emissive.copy(zTargetColor);
              zRig.sideMat.color.copy(zTargetSideColor);
            }
            zRig.topMat.emissiveIntensity = zSelected ? 0.28 : zHovered ? 0.2 : 0.05;
            zRig.borderMat.opacity = zSelected ? 0.95 : zHovered ? 0.72 : 0.24;
          }
        }

        // Sync child lakes & place steles with relief & zone reveal
        for (const child of rig.group.children) {
          if (child === rig.mesh || child === rig.borderLine || child === rig.zoneGroup) continue;
          if (child.userData.isLake) {
            child.position.y = scaledTopY + (isSelected ? 0.06 * rig.zoneReveal : 0) + 0.005;
          }
        }

        const activeTopColor = colorMode === 'elevation' ? rig.elevationColor : rig.baseColor;
        const activeSideColor =
          colorMode === 'elevation' ? rig.elevationSideColor : rig.culturalSideColor;
        const targetColor = isDimmed ? rig.dimColor : activeTopColor;
        const targetSideColor = isDimmed ? rig.dimColor : activeSideColor;

        if (colorDiff(rig.topMat.color, targetColor) > 0.006) {
          rig.topMat.color.lerp(targetColor, colorAlpha);
          rig.topMat.emissive.lerp(targetColor, colorAlpha);
          rig.sideMat.color.lerp(targetSideColor, colorAlpha);
          stillAnimating = true;
        } else {
          rig.topMat.color.copy(targetColor);
          rig.topMat.emissive.copy(targetColor);
          rig.sideMat.color.copy(targetSideColor);
        }

        if (isSelected) {
          rig.topMat.emissiveIntensity = 0.14;
          rig.borderMat.opacity = 0.88;
        } else if (isHovered) {
          rig.topMat.emissiveIntensity = 0.2;
          rig.borderMat.opacity = 0.62;
        } else {
          rig.topMat.emissiveIntensity = isDimmed ? 0.01 : 0.04;
          rig.borderMat.opacity = selRegionId ? 0.14 : 0.28;
        }
      }

      // Sync stele visibility, scale, & elevation above region/zone plateau
      for (const pRig of placeRigs.values()) {
        const visiblePin = landmarksOn || (isTour && pRig.id === selPlaceId);
        pRig.group.visible = visiblePin;
        if (!visiblePin) continue;

        const rRig = regionRigs.get(pRig.regionId);
        if (!rRig) continue;
        const scaledTop = rRig.baseExtrude * rRig.currentScaleY;
        const zoneLift = rRig.id === selRegionId ? 0.056 * rRig.zoneReveal : 0;
        const isPlaceActive = pRig.id === selPlaceId;
        const inActiveRegion = !selRegionId || selRegionId === pRig.regionId;
        const inActiveZone = !selZoneId || curDepth !== 'territory' || selZoneId === pRig.zoneId;

        pRig.group.position.set(pRig.worldXZ.x, scaledTop + zoneLift + 0.004, pRig.worldXZ.z);
        const s = isPlaceActive ? 1.48 : inActiveRegion && inActiveZone ? 1.0 : 0.65;
        pRig.group.scale.setScalar(s);
        pRig.crownMat.emissiveIntensity = isPlaceActive ? 0.95 : inActiveRegion ? 0.45 : 0.14;
        pRig.pickMesh.scale.setScalar(pickRadius / Math.max(s, 0.5));
      }

      // Pulse beacon ring beneath the active focused landmark
      const activePRig =
        (curDepth === 'place' || isTour) && selPlaceId ? placeRigs.get(selPlaceId) : undefined;
      const activeRRig = activePRig ? regionRigs.get(activePRig.regionId) : undefined;
      if (activePRig && activeRRig && (landmarksOn || isTour)) {
        beaconMesh.visible = true;
        const scaledTop = activeRRig.baseExtrude * activeRRig.currentScaleY;
        const zoneLift = activeRRig.id === selRegionId ? 0.056 * activeRRig.zoneReveal : 0;
        beaconMesh.position.set(
          activePRig.worldXZ.x,
          scaledTop + zoneLift + 0.008,
          activePRig.worldXZ.z
        );
        if (!reducedMotion && !isSoftwareGl) {
          const pulse = (now * 0.0014) % 1;
          beaconMesh.scale.setScalar(0.85 + pulse * 1.15);
          beaconMat.opacity = (1 - pulse) * 0.72;
          stillAnimating = true;
        } else {
          beaconMesh.scale.setScalar(1.1);
          beaconMat.opacity = 0.65;
        }
      } else {
        beaconMesh.visible = false;
      }

      controls.autoRotate =
        propsRef.current.autoOrbit &&
        !isTour &&
        !isFlying &&
        !reducedMotion &&
        !isSoftwareGl;
      const controlsMoved = controls.update();
      if (controlsMoved || controls.autoRotate) stillAnimating = true;

      camOffsetVec.copy(camera.position).sub(controls.target);
      const bearingDeg = Math.round(THREE.MathUtils.radToDeg(Math.atan2(camOffsetVec.x, camOffsetVec.z)));
      if (bearingDeg !== lastBearing) {
        lastBearing = bearingDeg;
        propsRef.current.onBearingChange?.(bearingDeg);
      }
      const horizDist = Math.hypot(camOffsetVec.x, camOffsetVec.z);
      const isTopDown = Math.atan2(horizDist, Math.max(0.001, camOffsetVec.y)) < 0.34;
      if (isTopDown !== lastTopDown) {
        lastTopDown = isTopDown;
        propsRef.current.onViewModeChange?.(isTopDown);
      }

      if (needsRender || stillAnimating) {
        needsRender = false;
        renderer.render(scene, camera);
        syncProjectedLabels(container!.clientWidth, container!.clientHeight);

        if (!readyFired) {
          readyFired = true;
          propsRef.current.onReady?.();
        }

        if (isSoftwareGl && rawGl instanceof WebGL2RenderingContext) {
          const sync = rawGl.fenceSync(rawGl.SYNC_GPU_COMMANDS_COMPLETE, 0);
          if (sync) {
            rawGl.flush();
            rawGl.deleteSync(sync);
          }
        }
      }

      if (stillAnimating) {
        rafId = requestAnimationFrame(tick);
      }
    }

    // Raycasting: Place markers -> Active region Zones -> Regions
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let downX = 0;
    let downY = 0;
    let activePointerId: number | null = null;
    let lastHoverCheck = 0;

    function updateNdc(clientX: number, clientY: number) {
      const rect = canvas.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    }

    function pickTarget(clientX: number, clientY: number) {
      updateNdc(clientX, clientY);
      raycaster.setFromCamera(pointerNdc, camera);

      if (propsRef.current.showLandmarks || propsRef.current.tourActive) {
        const pinHits = raycaster.intersectObjects(markerPickMeshes, false);
        if (pinHits.length > 0) {
          const ud = pinHits[0].object.userData;
          if (ud.kind === 'place' && ud.regionId && ud.placeId) {
            return {
              kind: 'place' as const,
              regionId: ud.regionId as string,
              placeId: ud.placeId as string,
              label: `${ud.name}`,
            };
          }
        }
      }

      const activeRegionId = propsRef.current.selectedRegionId;
      if (activeRegionId) {
        const activeRig = regionRigs.get(activeRegionId);
        if (activeRig && activeRig.zoneGroup.visible && activeRig.zoneRigs.length > 0) {
          const zoneMeshes = activeRig.zoneRigs.map((z) => z.mesh);
          const zoneHits = raycaster.intersectObjects(zoneMeshes, false);
          if (zoneHits.length > 0) {
            const ud = zoneHits[0].object.userData;
            if (ud.kind === 'zone' && ud.regionId && ud.zoneId) {
              return {
                kind: 'zone' as const,
                regionId: ud.regionId as string,
                zoneId: ud.zoneId as string,
                label: `${ud.name} · ${Number(ud.areaKm2).toLocaleString()} km²`,
              };
            }
          }
        }
      }

      const regionHits = raycaster.intersectObjects(regionMeshes, false);
      if (regionHits.length > 0) {
        const ud = regionHits[0].object.userData;
        if (ud.kind === 'region' && ud.regionId) {
          const rig = regionRigs.get(ud.regionId as string);
          return {
            kind: 'region' as const,
            regionId: ud.regionId as string,
            label: rig ? `${rig.name} · ${rig.elevationAvgM.toLocaleString()}m avg` : `${ud.name}`,
          };
        }
      }
      return null;
    }

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      activePointerId = e.pointerId;
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (activePointerId !== e.pointerId) return;
      activePointerId = null;
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist > 7) return;

      const hit = pickTarget(e.clientX, e.clientY);
      if (!hit) return;
      if (hit.kind === 'place') {
        propsRef.current.onSelectPlace(hit.regionId, hit.placeId);
      } else if (hit.kind === 'zone') {
        propsRef.current.onSelectTerritory(hit.regionId, hit.zoneId);
      } else {
        propsRef.current.onSelectRegion(hit.regionId);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const now = performance.now();
      if (now - lastHoverCheck < 40) return;
      lastHoverCheck = now;

      const hit = pickTarget(e.clientX, e.clientY);
      const nextKind = hit?.kind ?? null;
      const nextId =
        hit?.kind === 'place'
          ? hit.placeId
          : hit?.kind === 'zone'
            ? hit.zoneId
            : hit?.kind === 'region'
              ? hit.regionId
              : null;

      if (nextKind !== hoveredKind || nextId !== hoveredId) {
        hoveredKind = nextKind;
        hoveredId = nextId;
        canvas.style.cursor = hit ? 'pointer' : 'grab';
        if (now - lastHoverEmit > 30) {
          lastHoverEmit = now;
          propsRef.current.onHoverInfo?.(hit ? hit.label : null);
        }
        requestRender();
      }

      if (hoverTooltipRef.current) {
        if (hit) {
          hoverTooltipRef.current.textContent = hit.label;
          hoverTooltipRef.current.style.opacity = '1';
          hoverTooltipRef.current.style.transform = `translate3d(${e.clientX + 14}px, ${e.clientY - 28}px, 0)`;
        } else {
          hoverTooltipRef.current.style.opacity = '0';
        }
      }
    };

    const onPointerLeave = () => {
      if (hoveredId !== null) {
        hoveredKind = null;
        hoveredId = null;
        propsRef.current.onHoverInfo?.(null);
        requestRender();
      }
      if (hoverTooltipRef.current) {
        hoverTooltipRef.current.style.opacity = '0';
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerleave', onPointerLeave);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };
    const onContextRestored = () => {
      requestRender();
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    const resizeObserver = new ResizeObserver(() => {
      if (disposed || !container) return;
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
      renderer.setSize(w, h, false);
      requestRender();
    });
    resizeObserver.observe(container);

    requestRender();

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', handleControlsStart);
      controls.removeEventListener('change', handleControlsChange);
      controls.dispose();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);

      disposableGeos.forEach((g) => g.dispose());
      disposableMats.forEach((m) => m.dispose());
      grainTex.dispose();
      shadowTex.dispose();
      envTarget.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  useEffect(() => {
    propsRef.current = {
      depth,
      selectedRegionId,
      selectedTerritoryId,
      selectedPlaceId,
      reliefBoost,
      showRift,
      showLandmarks,
      mapMode,
      autoOrbit,
      tourActive,
      onSelectRegion,
      onSelectTerritory,
      onSelectPlace,
      onHoverInfo,
      onBearingChange,
      onViewModeChange,
      onReady,
    };
    const camKey = `${depth}|${selectedRegionId ?? ''}|${selectedTerritoryId ?? ''}|${selectedPlaceId ?? ''}|${tourActive}|${resetSignal}`;
    if (camKey !== prevCamKeyRef.current) {
      prevCamKeyRef.current = camKey;
      triggerFlyRef.current?.(resetSignal);
    } else if (cameraCommand && cameraCommand.seq !== prevCmdSeqRef.current) {
      prevCmdSeqRef.current = cameraCommand.seq;
      triggerCameraActionRef.current?.(cameraCommand);
    } else {
      requestRenderRef.current?.();
    }
  }, [
    depth,
    selectedRegionId,
    selectedTerritoryId,
    selectedPlaceId,
    reliefBoost,
    showRift,
    showLandmarks,
    mapMode,
    autoOrbit,
    cameraCommand,
    tourActive,
    resetSignal,
    onSelectRegion,
    onSelectTerritory,
    onSelectPlace,
    onHoverInfo,
    onBearingChange,
    onViewModeChange,
    onReady,
  ]);

  if (webglUnavailable) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[#0c100e] p-6 text-center">
        <img
          src="/og-preview.jpg"
          alt="Ethiopia 3D Visualizer preview"
          className="w-64 rounded-xl border border-[#2c352e] mb-4"
        />
        <p className="display text-xl text-[#f3ecdf]">3D WebGL viewport unavailable</p>
        <p className="text-sm text-[#a39886] mt-1 max-w-sm">
          Explore Ethiopia’s 12 regions, chartered cities, zones, and landmarks using the atlas drawer below.
        </p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden">
      <div ref={containerRef} className="w-full h-full" />
      <div
        ref={labelLayerRef}
        className="pointer-events-none absolute inset-0 overflow-hidden z-[5]"
        aria-hidden="true"
      />
      <div
        ref={hoverTooltipRef}
        className="pointer-events-none fixed top-0 left-0 z-20 rounded-md bg-[#161c18]/95 border border-[#2c352e] px-2.5 py-1 text-xs text-[#f3ecdf] shadow-lg opacity-0 transition-opacity duration-100 whitespace-nowrap hidden md:block"
      />
    </div>
  );
}

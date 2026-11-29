import type { AtlasZone, BBox, LonLat, RawGeoZone } from './ethiopiaAtlas';
import { getRegionById } from './ethiopiaAtlas';

export interface RawZoneMeta {
  id: string;
  regionId: string;
  name: string;
  area: number;
  lon: number;
  lat: number;
  bbox: BBox;
}

export interface ZoneStoryMeta {
  displayName?: string;
  biome: string;
  elevationM: number;
  story: string;
}

export const ZONE_CUSTOM_NAMES: Record<string, ZoneStoryMeta> = {
  ET0101: { displayName: 'North Western Tigray', biome: 'Lowland Woodland & Tekeze Valley', elevationM: 1420, story: 'Crosses Shire plateau down toward the Tekeze river basin and western escarpments.' },
  ET0102: { displayName: 'Central Tigray', biome: 'Terraced Highland Plateau', elevationM: 2130, story: 'Heartland of Aksum, the 700 BCE Temple of Yeha, Debre Damo, and the 1896 Adwa battlefield.' },
  ET0103: { displayName: 'Eastern Tigray', biome: 'Sandstone Massif & Escarpment', elevationM: 2350, story: 'Encompasses 120+ Gheralta cliff-carved churches and historic Al-Nejashi Mosque near Wukro.' },
  ET0107: { displayName: 'Mekelle', biome: 'Limestone Highland Basin', elevationM: 2084, story: 'Regional capital hub set in a broad plateau basin anchored by Emperor Yohannes IV Palace.' },
  ET0201: { displayName: 'Awsi Rasu (Zone 1)', biome: 'Lower Awash Rift Basin', elevationM: 430, story: 'Home to Semera capital, Asayita Sultanate of Aussa ruins, and UNESCO Lower Awash (Hadar).' },
  ET0202: { displayName: 'Kilbet Rasu (Zone 2)', biome: 'Danakil Salt Pan & Volcanoes', elevationM: -85, story: 'Encompasses Dallol & Lake Afrera "Amole" salt flats and active Erta Ale shield volcano.' },
  ET0301: { displayName: 'North Gondar', biome: 'Afro-Alpine Simien Massif', elevationM: 3200, story: 'Home to the Simien Mountains National Park, sheer escarpments, and Ras Dashen.' },
  ET0303: { displayName: 'North Wollo', biome: 'Volcanic Tuff Highland', elevationM: 2550, story: 'Cradles Lalibela’s 11 monolithic 12th–13th century subterranean churches in the Lasta massif.' },
  ET0304: { displayName: 'South Wollo', biome: 'Highland Plateau & Cross Mountain', elevationM: 2480, story: 'Home to Gishen Mariam Monastery perched high on a natural cross-shaped mountain plateau.' },
  ET0305: { displayName: 'North Shewa (AM)', biome: 'Escarpment & Historic Royal Seat', elevationM: 2820, story: 'Anchors Ankober Palace, former 19th-century capital of the Kingdom of Shewa.' },
  ET0311: { displayName: 'Central Gondar', biome: 'Highland Lake & Castle Basin', elevationM: 2133, story: 'Spans UNESCO Fasil Ghebbi castles, Debre Berhan Selassie, and Fasilides’ Bath.' },
  ET0314: { displayName: 'Bahir Dar City', biome: 'Lakeside & Blue Nile Outlet', elevationM: 1800, story: 'Regional capital at Lake Tana’s outlet linking medieval island monasteries and Tis Abay falls.' },
  ET0402: { displayName: 'East Wollega', biome: 'Western Highland Plateau', elevationM: 2088, story: 'Centered on Nekemte and the 19th-century Kumsa Moroda wooden palace.' },
  ET0404: { displayName: 'Jimma', biome: 'Montane Coffee Rainforest', elevationM: 1780, story: 'Seat of the historical Kingdom of Jimma and Abba Jifar’s 19th-century timber palace.' },
  ET0407: { displayName: 'East Shewa', biome: 'Rift Acacia & Crater Lakes', elevationM: 1620, story: 'Links Adama, Oda Nabee Gadaa assembly grounds, and Bishoftu’s Lake Hora Arsadi Irreecha waters.' },
  ET0409: { displayName: 'West Hararge', biome: 'Eastern Highlands & Gadaa Seat', elevationM: 1920, story: 'Cradles Oda Bultum sacred sycamore tree grounds central to the UNESCO Gadaa system.' },
  ET0410: { displayName: 'East Hararge', biome: 'Eastern Limestone Escarpment', elevationM: 1950, story: 'Terraced coffee and sorghum hills surrounding Harar and Chelenko.' },
  ET0411: { displayName: 'Bale', biome: 'Afro-Alpine Sanetti Plateau', elevationM: 3450, story: 'High moorlands, Tullu Dimtu peak, and alpine Ethiopian wolf habitat.' },
  ET0412: { displayName: 'Borana', biome: 'Southern Acacia Savanna', elevationM: 1120, story: 'Pastoral heartland famed for deep hand-dug Tula Sallan singing wells and Gadaa assemblies.' },
  ET0413: { displayName: 'South West Shewa', biome: 'Highland Awash Valley', elevationM: 2040, story: 'Home to UNESCO Melka Kunture & Balchit 1.7-million-year-old obsidian tool sites.' },
  ET0420: { displayName: 'Sheger City', biome: 'Highland Metropolitan Ring', elevationM: 2320, story: 'Urban administrative ring encircling Addis Ababa across the central Shewa plateau.' },
  ET0421: { displayName: 'East Bale', biome: 'Karst Limestone & Weyib Basin', elevationM: 1480, story: 'Encompasses Sof Omar sacred limestone caves and Dire Sheikh Hussein pilgrimage shrine.' },
  ET0501: { displayName: 'Sitti Zone', biome: 'Semi-Arid Rift Escarpment', elevationM: 890, story: 'Preserves the UNESCO-inscribed Xeer Ciise oral customary law and governance system.' },
  ET0602: { displayName: 'Metekel', biome: 'Abay Gorge & Rock Art Territory', elevationM: 1180, story: 'Anchors the Grand Ethiopian Renaissance Dam and ancient Komuz-linked stone & rock art sites.' },
  ET0603: { displayName: 'Asosa', biome: 'Bamboo Woodland Plateau', elevationM: 1570, story: 'Regional capital home to Sheikh Khojale al-Hassan’s historic compound and Berta horn music.' },
  ET0701: { displayName: 'Gurage', biome: 'Enset Highland & Megalith Zone', elevationM: 2200, story: 'Anchors UNESCO Tiya’s 36 carved stelae, 13th-century Adadi Mariam, and Gojo Meskel culture.' },
  ET0702: { displayName: 'Hadiya', biome: 'Central Enset Terraced Uplands', elevationM: 2290, story: 'Surrounding Hosaina, administrative capital of Central Ethiopia Regional State.' },
  ET0714: { displayName: 'Halaba', biome: 'Painted Village Rift Plains', elevationM: 1780, story: 'Celebrated for mud-walled homes adorned with vibrant geometric exterior murals.' },
  ET0720: { displayName: 'Silte', biome: 'Highland & Islamic Heritage Zone', elevationM: 2050, story: 'Home to historic Alkeso Mosque and centers of Silte Islamic scholarship.' },
  ET0801: { displayName: 'Wolaita', biome: 'Volcanic Damota Uplands', elevationM: 2050, story: 'Centered on Wolaita Sodo, political capital of South Ethiopia and home of the Gifaataa festival.' },
  ET0802: { displayName: 'Gamo', biome: 'Rift Twin-Lakes & Dorze Ridge', elevationM: 1980, story: 'Links Arba Minch twin lakes to Chencha’s 12-meter elephant-shaped Dorze bamboo houses.' },
  ET0809: { displayName: 'Konso', biome: 'UNESCO Terraced Uplands', elevationM: 1650, story: '400-year-old dry-stone agricultural terraces, fortified hilltop Paletas, and Waka markers.' },
  ET0811: { displayName: 'Gedeo', biome: 'UNESCO Sacred Agroforestry', elevationM: 1920, story: 'Multi-layered coffee-enset agroforestry dotted with Tuto Fela and Chelba Tutiti megaliths.' },
  ET0812: { displayName: 'South Omo', biome: 'UNESCO Lower Omo Cultural Basin', elevationM: 580, story: 'Paleoanthropological basin and homeland of Hamer, Mursi, Karo, Dassanech, and Bodi peoples.' },
  ET1101: { displayName: 'Sheka', biome: 'Kobo Sacred Cloud Forest', elevationM: 1960, story: 'Indigenous clan-protected biosphere forests preserving ancient ecological and spiritual traditions.' },
  ET1102: { displayName: 'Kaffa', biome: 'Coffea Arabica Cloud Forest', elevationM: 1850, story: 'Encompasses Mankira Forest birthplace of Arabica coffee and Kaffa Tato royal burial grounds.' },
  ET1104: { displayName: 'Dawro', biome: 'Omo Escarpment & Stone Walls', elevationM: 1720, story: 'Home to King Halala Kella’s 175+ km 16th–18th century dry-stone defensive walls.' },
  ET1202: { displayName: 'Anywaa (Gambela)', biome: 'Baro & Gilo Riverine Floodplain', elevationM: 526, story: 'Anchors Gambela Cultural Museum, Baro river port, and beaded riverine craftsmanship.' },
  ET1203: { displayName: 'Majang', biome: 'Western Wild-Honey Forest', elevationM: 1150, story: 'Indigenous forest territory renowned for sustainable wild-honey harvesting traditions.' },
  ET1301: { displayName: 'Harari', biome: 'Walled Highland Oasis', elevationM: 1885, story: 'Encompasses UNESCO Harar Jugol’s 5 gates, 82 mosques, Gey Gar houses, and Shuwalid grounds.' },
  ET1401: { displayName: 'Addis Ababa (11 Sub-cities)', biome: 'Highland Capital Basin', elevationM: 2355, story: 'Spans Mount Entoto down across Arada’s museums and palaces, Kirkos, and Addis Ketema.' },
  ET1501: { displayName: 'Dire Dawa (Urban)', biome: 'Historic Kezira Railway Hub', elevationM: 1276, story: 'Centered on the 1902 Ethio-Djibouti Railway Station, Kezira colonial quarter, and Kefira Market.' },
  ET1502: { displayName: 'Dire Dawa (Gurgura Rural)', biome: 'Limestone Cave Escarpment', elevationM: 1410, story: 'Home to Porc-Epic Cave and Laga Oda prehistoric rock art shelters.' },
  ET1601: { displayName: 'Hawassa City', biome: 'Rift Caldera & Gudumale', elevationM: 1708, story: 'Lakeside capital hosting Amora Gedel and Gudumale Fichee-Chambalaalla ritual grounds.' },
  ET1603: { displayName: 'Central Sidama', biome: 'Yirgalem Coffee Agroforestry', elevationM: 1890, story: 'Heartland of Yirgalem & Aregash cultural villages and woven bamboo beehive dwellings.' },
};

export function cleanZoneDisplayName(zoneId: string, rawName: string): string {
  const custom = ZONE_CUSTOM_NAMES[zoneId];
  if (custom?.displayName) return custom.displayName;
  if (rawName === 'Region 14') return 'Addis Ababa';
  return rawName.replace(/\s*\((OR|AM)\)$/i, '').replace(/town Admin/i, 'City').trim();
}

export function hydrateZoneMeta(raw: RawZoneMeta): Omit<AtlasZone, 'polys'> {
  const region = getRegionById(raw.regionId);
  const custom = ZONE_CUSTOM_NAMES[raw.id];
  const displayName = cleanZoneDisplayName(raw.id, raw.name);
  const shortName = region?.shortName ?? raw.regionId;
  const regionName = region?.name ?? raw.regionId;
  const elevationAvgM = region?.elevationAvgM ?? 1500;
  const center: LonLat = [raw.lon, raw.lat];

  return {
    id: raw.id,
    regionId: raw.regionId,
    name: raw.name,
    displayName,
    areaKm2: Math.round(raw.area),
    center,
    bbox: raw.bbox,
    elevationM: custom?.elevationM ?? elevationAvgM,
    biome: custom?.biome ?? `${shortName} Highland & Valley`,
    story:
      custom?.story ??
      `${displayName} territory within ${regionName}, covering ${Math.round(raw.area).toLocaleString()} km² of regional terrain and communities.`,
  };
}

const ZONE_CHUNK_LOADERS = import.meta.glob('./zones/*.json') as Record<
  string,
  () => Promise<{ default: RawGeoZone[] }>
>;

const zoneCache = new Map<string, AtlasZone[]>();
const zoneInFlight = new Map<string, Promise<AtlasZone[]>>();

export function getCachedRegionZones(regionId: string | null): AtlasZone[] | null {
  if (!regionId) return null;
  return zoneCache.get(regionId) ?? null;
}

export function getCachedZoneById(zoneId: string | null): AtlasZone | null {
  if (!zoneId) return null;
  const regionId = zoneId.slice(0, 4);
  const zones = zoneCache.get(regionId);
  if (!zones) return null;
  return zones.find((z) => z.id === zoneId) ?? null;
}

export async function loadRegionZones(regionId: string): Promise<AtlasZone[]> {
  const cached = zoneCache.get(regionId);
  if (cached) return cached;

  const pending = zoneInFlight.get(regionId);
  if (pending) return pending;

  const loader = ZONE_CHUNK_LOADERS[`./zones/${regionId}.json`];
  if (!loader) {
    zoneCache.set(regionId, []);
    return [];
  }

  const promise = loader()
    .then((mod) => {
      const hydrated: AtlasZone[] = mod.default.map((z) => ({
        ...hydrateZoneMeta(z),
        polys: z.polys,
      }));
      zoneCache.set(regionId, hydrated);
      zoneInFlight.delete(regionId);
      return hydrated;
    })
    .catch((err) => {
      zoneInFlight.delete(regionId);
      throw err;
    });

  zoneInFlight.set(regionId, promise);
  return promise;
}

export async function loadZoneById(zoneId: string): Promise<AtlasZone | null> {
  if (!zoneId) return null;
  const regionId = zoneId.slice(0, 4);
  const zones = await loadRegionZones(regionId);
  return zones.find((z) => z.id === zoneId) ?? null;
}

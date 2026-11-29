import rawGeo from './geo.json';

export type AtlasDepth = 'country' | 'region' | 'territory' | 'place';

export type LonLat = [number, number];
export type BBox = [number, number, number, number]; // [minLon, minLat, maxLon, maxLat]

export interface GeoPolygon {
  outer: LonLat[];
  holes: LonLat[][];
}

export interface RawGeoRegion {
  id: string;
  name: string;
  area: number;
  lon: number;
  lat: number;
  bbox: BBox;
  polys: GeoPolygon[];
}

export interface RawGeoZone extends RawGeoRegion {
  regionId: string;
}

interface RawGeoDataset {
  source: string;
  country: GeoPolygon[];
  regions: RawGeoRegion[];
  zones: RawGeoZone[];
}

const geoData = rawGeo as unknown as RawGeoDataset;

export const GEO_SOURCE = geoData.source;
export const GEO_COUNTRY: GeoPolygon[] = geoData.country;

export interface CulturalNote {
  k: string;
  v: string;
}

export type LandmarkSymbol =
  | 'obelisk'
  | 'cross'
  | 'castle'
  | 'volcano'
  | 'peak'
  | 'capital'
  | 'terrace'
  | 'coffee'
  | 'gate'
  | 'lake'
  | 'dam'
  | 'stele';

export interface AtlasPlace {
  id: string;
  regionId: string;
  zoneId: string;
  name: string;
  kind: 'Capital' | 'Historic City' | 'Natural Wonder' | 'Landmark';
  symbol: LandmarkSymbol;
  coords: LonLat;
  elevationM: number;
  population?: string;
  lede: string;
  notes: CulturalNote[];
}

export interface AtlasZone {
  id: string;
  regionId: string;
  name: string;
  displayName: string;
  areaKm2: number;
  center: LonLat;
  bbox: BBox;
  polys: GeoPolygon[];
  elevationM: number;
  biome: string;
  story: string;
}

export interface AtlasRegion {
  id: string;
  name: string;
  shortName: string;
  kind: 'region' | 'city' | 'disputed';
  typeLabel: 'Region' | 'Chartered City' | 'Boundary Area';
  capital: string;
  areaKm2: number;
  populationLabel: string;
  elevationAvgM: number;
  elevationPeakM: number;
  peakName: string;
  color: string;
  extrudeHeight: number;
  center: LonLat;
  bbox: BBox;
  polys: GeoPolygon[];
  lede: string;
  peoples: string;
  languages: string;
  notes: CulturalNote[];
  zones: AtlasZone[];
  places: AtlasPlace[];
}

export interface WaterFeature {
  id: string;
  name: string;
  regionId: string;
  polygon: LonLat[];
}

interface RegionMeta {
  shortName: string;
  kind: 'region' | 'city' | 'disputed';
  typeLabel: 'Region' | 'Chartered City' | 'Boundary Area';
  capital: string;
  populationLabel: string;
  elevationAvgM: number;
  elevationPeakM: number;
  peakName: string;
  color: string;
  extrudeHeight: number;
  lede: string;
  peoples: string;
  languages: string;
  notes: CulturalNote[];
}

const REGION_META: Record<string, RegionMeta> = {
  ET01: {
    shortName: 'Tigray',
    kind: 'region',
    typeLabel: 'Region',
    capital: 'Mekelle',
    populationLabel: '5.8M',
    elevationAvgM: 2050,
    elevationPeakM: 3935,
    peakName: 'Tsibet',
    color: '#a84c42',
    extrudeHeight: 0.42,
    lede: 'Northern highland plateau home to ancient Aksumite stelae, Gheralta sandstone cliff churches, and the Tekeze gorge.',
    peoples: 'Tigrayan, Irob, Kunama',
    languages: 'Tigrigna, Saho, Kunama',
    notes: [
      { k: 'Heritage', v: 'Aksumite obelisks, Yeha temple, and rock-hewn sanctuaries carved into Gheralta cliffs.' },
      { k: 'Calendar & Table', v: 'Ashenda festival, Meskel bonfires, injera with shiro and tsebhi.' },
    ],
  },
  ET02: {
    shortName: 'Afar',
    kind: 'region',
    typeLabel: 'Region',
    capital: 'Semera',
    populationLabel: '2.1M',
    elevationAvgM: 420,
    elevationPeakM: 2425,
    peakName: 'Mount Ayelu',
    color: '#c07443',
    extrudeHeight: 0.16,
    lede: 'Tectonic cradle of the East African Rift—spanning the below-sea-level Danakil salt flats, Erta Ale lava lake, and Awash basin.',
    peoples: 'Afar, Argobba',
    languages: 'Afar (Qafaraf), Amharic',
    notes: [
      { k: 'Origins', v: 'Hadar in the Lower Awash yielded Dinkinesh (Lucy), 3.2-million-year-old Australopithecus.' },
      { k: 'Trade', v: 'Centuries-old salt caravans (amole) climbing from Lake Assale up to the Tigray highlands.' },
    ],
  },
  ET03: {
    shortName: 'Amhara',
    kind: 'region',
    typeLabel: 'Region',
    capital: 'Bahir Dar',
    populationLabel: '23.2M',
    elevationAvgM: 2200,
    elevationPeakM: 4550,
    peakName: 'Ras Dashen',
    color: '#245e47',
    extrudeHeight: 0.50,
    lede: 'Roof of the Horn—encompassing jagged Simien peaks, Lake Tana source of the Blue Nile, Gondar castles, and Lalibela.',
    peoples: 'Amhara, Agaw (Awi & Himra), Argobba, Oromo',
    languages: 'Amharic, Awngi, Xamtanga, Afaan Oromo',
    notes: [
      { k: 'Heritage', v: '11 subterranean rock-hewn churches of Lalibela and 17th-century Fasil Ghebbi castles.' },
      { k: 'Feasts', v: 'Timket (Epiphany) in Gondar and Bahir Dar; Tana island monastery manuscripts.' },
    ],
  },
  ET04: {
    shortName: 'Oromia',
    kind: 'region',
    typeLabel: 'Region',
    capital: 'Finfinne (Addis Ababa)',
    populationLabel: '41.0M',
    elevationAvgM: 1850,
    elevationPeakM: 4377,
    peakName: 'Tullu Dimtu',
    color: '#c5a15a',
    extrudeHeight: 0.38,
    lede: 'Ethiopia’s largest and most varied region, from Wollega and Jimma coffee forests to Bale alpine moorlands and Borena savannas.',
    peoples: 'Oromo (Borana, Guji, Arsi, Macha, Tulama, Hararghe)',
    languages: 'Afaan Oromo',
    notes: [
      { k: 'Civic Tradition', v: 'Gadaa democratic age-grade system inscribed by UNESCO; Irreecha thanksgiving at Hora Arsadi.' },
      { k: 'Ecology', v: 'Sanetti Plateau Ethiopian wolf sanctuary, Sof Omar karst caves, and Rift soda lakes.' },
    ],
  },
  ET05: {
    shortName: 'Somali',
    kind: 'region',
    typeLabel: 'Region',
    capital: 'Jigjiga',
    populationLabel: '6.7M',
    elevationAvgM: 580,
    elevationPeakM: 2100,
    peakName: 'Karamarda Range',
    color: '#b86b38',
    extrudeHeight: 0.20,
    lede: 'Vast eastern pastoral steppe and Ogaden basin crossed by the perennial Wabe Shebelle and Genale rivers.',
    peoples: 'Somali',
    languages: 'Somali (Af-Soomaali)',
    notes: [
      { k: 'Culture', v: 'Oral poetry (gabay), camel pastoralism, and historic trade links from Jigjiga toward the coast.' },
      { k: 'Landform', v: 'Rises from the Karamarda foothills onto sweeping red-earth savannas.' },
    ],
  },
  ET06: {
    shortName: 'Benishangul',
    kind: 'region',
    typeLabel: 'Region',
    capital: 'Asosa',
    populationLabel: '1.3M',
    elevationAvgM: 1120,
    elevationPeakM: 2731,
    peakName: 'Belaya Ridge',
    color: '#356859',
    extrudeHeight: 0.26,
    lede: 'Western bamboo woodlands and deep Abay (Blue Nile) gorge anchoring the Grand Ethiopian Renaissance Dam.',
    peoples: 'Berta, Gumuz, Shinasha, Mao, Komo',
    languages: 'Berta, Gumuz, Shinasha, Mao, Komo',
    notes: [
      { k: 'River Gorge', v: 'Guba canyon channels the Blue Nile westward into Sudan.' },
      { k: 'Craft', v: 'Dense lowland bamboo architecture and historic alluvial gold panning.' },
    ],
  },
  ET07: {
    shortName: 'Central Eth.',
    kind: 'region',
    typeLabel: 'Region',
    capital: 'Hosaena',
    populationLabel: '10.6M',
    elevationAvgM: 2150,
    elevationPeakM: 3721,
    peakName: 'Mount Gurage',
    color: '#6f8a52',
    extrudeHeight: 0.44,
    lede: 'Densely terraced highland corridor spanning Gurage, Hadiya, Silte, and Kembata—renowned for enset agroforestry and Tiya stelae.',
    peoples: 'Gurage, Hadiya, Siltie, Kembata, Yem, Halaba',
    languages: 'Guragigna, Hadiyyisa, Silt’e, Kambaatissa, Yem',
    notes: [
      { k: 'Table', v: 'Enset (kocho) and kitfo culinary heritage alongside vibrant Meskel celebrations.' },
      { k: 'Antiquity', v: 'Tiya prehistoric engraved funerary megaliths along the southern road.' },
    ],
  },
  ET08: {
    shortName: 'South Eth.',
    kind: 'region',
    typeLabel: 'Region',
    capital: 'Wolayta Sodo',
    populationLabel: '7.5M',
    elevationAvgM: 1450,
    elevationPeakM: 4207,
    peakName: 'Mount Gughe',
    color: '#3a7a78',
    extrudeHeight: 0.34,
    lede: 'Dramatic sweep from twin Rift lakes Abaya and Chamo across Konso stone terraces down into the Lower Omo cultural basin.',
    peoples: 'Wolayta, Gamo, Gedeo, Konso, Ari, Hamar, Mursi, Dassanech',
    languages: 'Wolayttattuwa, Gamo, Gedeo, Konso, Omotic & Cushitic tongues',
    notes: [
      { k: 'Landscapes', v: 'UNESCO Konso dry-stone terraces and Gedeo sacred agroforestry groves.' },
      { k: 'Festival', v: 'Gifata New Year in Wolayta and vibrant Dorze weaving highlands above Arba Minch.' },
    ],
  },
  ET11: {
    shortName: 'South West',
    kind: 'region',
    typeLabel: 'Region',
    capital: 'Bonga',
    populationLabel: '3.6M',
    elevationAvgM: 1750,
    elevationPeakM: 3340,
    peakName: 'Kaffa Highlands',
    color: '#1d6b56',
    extrudeHeight: 0.37,
    lede: 'Emerald cloud forests of Kaffa, Sheka, and Dawro—ancestral birthplace of wild Arabica coffee and the Chebera Churchura sanctuary.',
    peoples: 'Kafficho, Shekacho, Bench, Dawro, Konta, Me’en',
    languages: 'Kafi Noonoo, Shekkinoono, Dawrotsuwa, Bench',
    notes: [
      { k: 'Origins', v: 'Mankira forest near Bonga preserves wild Coffea arabica biodiversity.' },
      { k: 'Biosphere', v: 'UNESCO Kaffa and Sheka forest reserves shelter waterfalls and forest elephants.' },
    ],
  },
  ET12: {
    shortName: 'Gambella',
    kind: 'region',
    typeLabel: 'Region',
    capital: 'Gambella',
    populationLabel: '540k',
    elevationAvgM: 520,
    elevationPeakM: 2210,
    peakName: 'Godere Edge',
    color: '#1f594d',
    extrudeHeight: 0.18,
    lede: 'Tropical western floodplains along the Baro, Akobo, and Gilo rivers—home to Africa’s second-largest antelope migration.',
    peoples: 'Anuak (Anywaa), Nuer, Majang, Opo, Komo',
    languages: 'Anywaa, Nuer, Majang',
    notes: [
      { k: 'Wildlife', v: 'Gambella National Park hosts seasonal migrations of hundreds of thousands of white-eared kob.' },
      { k: 'Rivers', v: 'Navigable Baro river corridor linking Ethiopia’s western lowlands to the White Nile.' },
    ],
  },
  ET13: {
    shortName: 'Harari',
    kind: 'region',
    typeLabel: 'Region',
    capital: 'Harar',
    populationLabel: '285k',
    elevationAvgM: 1885,
    elevationPeakM: 2200,
    peakName: 'Hakim Hill',
    color: '#9a4e68',
    extrudeHeight: 0.56,
    lede: 'Compact historic city-state famed for the 16th-century walled town of Harar Jugol, 82 mosques, and centuries of coffee trade.',
    peoples: 'Harari (Adere), Oromo, Amhara',
    languages: 'Harari (Gey Sinan), Afaan Oromo, Amharic',
    notes: [
      { k: 'Jugol', v: 'UNESCO-protected labyrinth of whitewashed courtyard houses inside five ancient gates.' },
      { k: 'Living Craft', v: 'Handwoven Harari baskets (geymot) and the evening hyena feeding tradition.' },
    ],
  },
  ET14: {
    shortName: 'Addis Ababa',
    kind: 'city',
    typeLabel: 'Chartered City',
    capital: 'Addis Ababa',
    populationLabel: '5.5M',
    elevationAvgM: 2355,
    elevationPeakM: 3200,
    peakName: 'Mount Entoto',
    color: '#e2b15a',
    extrudeHeight: 0.68,
    lede: 'High-altitude diplomatic capital of Ethiopia and seat of the African Union, cradled beneath eucalyptus-clad Mount Entoto.',
    peoples: 'Cosmopolitan mix of all Ethiopian peoples',
    languages: 'Amharic, Afaan Oromo, and federal working languages',
    notes: [
      { k: 'Civic Seat', v: 'Headquarters of the African Union and UNECA; National Museum housing Dinkinesh.' },
      { k: 'Coffee & Jazz', v: 'Birthplace of Ethio-jazz and bustling Mercato open-air commerce.' },
    ],
  },
  ET15: {
    shortName: 'Dire Dawa',
    kind: 'city',
    typeLabel: 'Chartered City',
    capital: 'Dire Dawa',
    populationLabel: '550k',
    elevationAvgM: 1276,
    elevationPeakM: 2050,
    peakName: 'Dengego Ridge',
    color: '#b98448',
    extrudeHeight: 0.35,
    lede: 'Cosmopolitan railway city founded in 1902 at the foot of the Hararghe escarpment, bridging highlands and eastern plains.',
    peoples: 'Oromo, Somali, Amhara, Harari, Gurage',
    languages: 'Afaan Oromo, Somali, Amharic',
    notes: [
      { k: 'Railway', v: 'Grew around the Franco-Ethiopian rail station linking Addis Ababa to the port of Djibouti.' },
      { k: 'Prehistory', v: 'Laga Oda limestone rock shelters preserve millennia-old pastoral cave paintings.' },
    ],
  },
  ET16: {
    shortName: 'Sidama',
    kind: 'region',
    typeLabel: 'Region',
    capital: 'Hawassa',
    populationLabel: '4.6M',
    elevationAvgM: 1950,
    elevationPeakM: 3250,
    peakName: 'Mount Garamba',
    color: '#5a8446',
    extrudeHeight: 0.43,
    lede: 'Lush Rift-side highlands famous for shade-grown specialty coffee, Lake Hawassa’s birdlife, and Fichee-Chambalaalla heritage.',
    peoples: 'Sidama',
    languages: 'Sidaamu Afoo',
    notes: [
      { k: 'New Year', v: 'Fichee-Chambalaalla lunar calendar festival inscribed by UNESCO; collective buurisame feast.' },
      { k: 'Highlands', v: 'Rises rapidly from Lake Hawassa caldera (1,686m) to Yirgalem and Bensa coffee ridges.' },
    ],
  },
  ET99: {
    shortName: 'Contested',
    kind: 'disputed',
    typeLabel: 'Boundary Area',
    capital: 'Disputed / Administered',
    populationLabel: '—',
    elevationAvgM: 1450,
    elevationPeakM: 2900,
    peakName: 'Western & Southern Escarpment',
    color: '#6e655a',
    extrudeHeight: 0.30,
    lede: 'Boundary areas marked as contested or pending formal administrative delimitation in the 2025 OCHA COD-AB dataset.',
    peoples: 'Mixed northern highland & lowland communities',
    languages: 'Tigrigna, Amharic',
    notes: [
      { k: 'Cartographic Note', v: 'Not a constitutional kilil; reflects OCHA 2025 boundary status across northern Zones Area 1, 2, and 3.' },
    ],
  },
};

const ZONE_CUSTOM_NAMES: Record<string, { displayName?: string; biome: string; elevationM: number; story: string }> = {
  ET0101: { displayName: 'North Western Tigray', biome: 'Lowland Woodland & Tekeze Valley', elevationM: 1420, story: 'Crosses Shire plateau down toward the Tekeze river basin and western escarpments.' },
  ET0102: { displayName: 'Central Tigray', biome: 'Terraced Highland Plateau', elevationM: 2130, story: 'Heartland of ancient Aksum and Yeha, carpeted with terraced teff and granite monoliths.' },
  ET0103: { displayName: 'Eastern Tigray', biome: 'Sandstone Massif & Escarpment', elevationM: 2350, story: 'Spans Adigrat and the dramatic Gheralta sandstone spires housing cliff-face monasteries.' },
  ET0107: { displayName: 'Mekelle', biome: 'Limestone Highland Basin', elevationM: 2084, story: 'Regional capital hub set in a broad plateau basin framed by eastern ridges.' },
  ET0201: { displayName: 'Awsi (Zone 1)', biome: 'Lower Awash Rift Basin', elevationM: 430, story: 'Home to Semera capital and paleoanthropological sites along the Awash river.' },
  ET0202: { displayName: 'Kilbati (Zone 2)', biome: 'Danakil Salt Pan & Volcanoes', elevationM: -85, story: 'Encompasses Dallol sulfur springs, Lake Assale salt flats, and active Erta Ale.' },
  ET0301: { displayName: 'North Gondar', biome: 'Afro-Alpine Simien Massif', elevationM: 3200, story: 'Home to the Simien Mountains National Park, sheer escarpments, and Ras Dashen.' },
  ET0303: { displayName: 'North Wello', biome: 'Volcanic Tuff Highland', elevationM: 2550, story: 'Cradles Lalibela’s eleventh-century subterranean monolithic churches in the Lasta massif.' },
  ET0311: { displayName: 'Central Gondar', biome: 'Highland Lake & Castle Basin', elevationM: 2133, story: 'Spans historic Gondar and the northern shores of Lake Tana.' },
  ET0314: { displayName: 'Bahir Dar City', biome: 'Lakeside & Blue Nile Outlet', elevationM: 1800, story: 'Palm-lined capital at the southern tip of Lake Tana near Tis Abay falls.' },
  ET0404: { displayName: 'Jimma', biome: 'Montane Coffee Rainforest', elevationM: 1780, story: 'Historic kingdom center and wild forest coffee heartland.' },
  ET0407: { displayName: 'East Shewa', biome: 'Rift Acacia & Soda Lakes', elevationM: 1620, story: 'Links Adama, Bishoftu crater lakes, and Lake Ziway along the central Rift corridor.' },
  ET0410: { displayName: 'East Hararge', biome: 'Eastern Limestone Escarpment', elevationM: 1950, story: 'Terraced chat, sorghum, and coffee hills surrounding Harar and Chelenko.' },
  ET0411: { displayName: 'Bale', biome: 'Afro-Alpine Sanetti Plateau', elevationM: 3450, story: 'High moorlands, Tullu Dimtu peak, and Sof Omar limestone cavern system.' },
  ET0412: { displayName: 'Borena', biome: 'Southern Acacia Savanna', elevationM: 1120, story: 'Pastoral heartland famous for singing wells and traditional Gadaa assemblies.' },
  ET0420: { displayName: 'Shager City', biome: 'Highland Metropolitan Ring', elevationM: 2320, story: 'Rapidly growing urban ring encircling Addis Ababa across the Shewa plateau.' },
  ET0802: { displayName: 'Gamo', biome: 'Rift Twin-Lakes Escarpment', elevationM: 1980, story: 'Rises from Lake Abaya and Chamo through Arba Minch to Dorze bamboo weavers.' },
  ET0809: { displayName: 'Konso', biome: 'UNESCO Terraced Uplands', elevationM: 1650, story: 'Centuries-old dry-stone agricultural terraces and fortified hilltop mora settlements.' },
  ET0812: { displayName: 'South Omo', biome: 'Lower Omo River Savanna', elevationM: 580, story: 'Cultural mosaic along the Lower Omo and Mago valleys descending to Lake Turkana.' },
  ET1102: { displayName: 'Kefa', biome: 'Cloud Forest Biosphere', elevationM: 1850, story: 'Birthplace of Coffea arabica around Bonga and dense misty montane forests.' },
  ET1301: { displayName: 'Harari', biome: 'Walled Highland Oasis', elevationM: 1885, story: 'Historic walled Jugol quarters encircled by Hakim hill orchards.' },
  ET1401: { displayName: 'Addis Ababa (Region 14)', biome: 'Highland Capital Basin', elevationM: 2355, story: 'Spans from Entoto ridge down across Ethiopia’s diplomatic and cultural capital.' },
  ET1601: { displayName: 'Hawassa City', biome: 'Rift Caldera Lakeshore', elevationM: 1708, story: 'Lakeside capital anchored beside volcanic Lake Hawassa and Tabor hill.' },
};

function cleanZoneDisplayName(regionId: string, rawName: string): string {
  const custom = ZONE_CUSTOM_NAMES[regionId];
  if (custom?.displayName) return custom.displayName;
  if (rawName === 'Region 14') return 'Addis Ababa';
  return rawName.replace(/\s*\((OR|AM)\)$/i, '').replace(/town Admin/i, 'City').trim();
}

export const ETHIOPIA_PLACES: AtlasPlace[] = [
  // Tigray
  {
    id: 'mekelle',
    regionId: 'ET01',
    zoneId: 'ET0107',
    name: 'Mekelle',
    kind: 'Capital',
    symbol: 'capital',
    coords: [39.475, 13.496],
    elevationM: 2084,
    population: '580k',
    lede: 'Regional capital set in a broad limestone basin, anchored by Emperor Yohannes IV Palace.',
    notes: [
      { k: 'Landmark', v: '19th-century Yohannes IV stone palace and Martyrs Memorial.' },
      { k: 'Gateway', v: 'Starting point for Gheralta rock-hewn churches and Danakil expeditions.' },
    ],
  },
  {
    id: 'axum',
    regionId: 'ET01',
    zoneId: 'ET0102',
    name: 'Axum',
    kind: 'Historic City',
    symbol: 'obelisk',
    coords: [38.723, 14.129],
    elevationM: 2131,
    population: '85k',
    lede: 'UNESCO World Heritage capital of the Aksumite Empire, famed for towering carved granite stelae.',
    notes: [
      { k: 'Antiquity', v: 'Great Stele (33m), Tomb of King Kaleb, and Church of St. Mary of Zion.' },
      { k: 'Script', v: 'Bilingual Ge’ez, Sabaean, and Greek royal inscriptions from King Ezana.' },
    ],
  },
  {
    id: 'gheralta',
    regionId: 'ET01',
    zoneId: 'ET0103',
    name: 'Gheralta Cliffs',
    kind: 'Natural Wonder',
    symbol: 'cross',
    coords: [39.41, 13.86],
    elevationM: 2450,
    lede: 'Vertical red sandstone spires cradling medieval rock-cut chapels such as Abuna Yemata Guh.',
    notes: [
      { k: 'Architecture', v: 'Monolithic sanctuaries accessed via narrow footholds high above Hawzien plain.' },
    ],
  },
  // Afar
  {
    id: 'semera',
    regionId: 'ET02',
    zoneId: 'ET0201',
    name: 'Semera',
    kind: 'Capital',
    symbol: 'capital',
    coords: [41.008, 11.792],
    elevationM: 432,
    population: '45k',
    lede: 'Planned regional capital along the Awash corridor linking Addis Ababa to Red Sea trade.',
    notes: [{ k: 'Corridor', v: 'Modern administrative seat overlooking the central Afar rift plains.' }],
  },
  {
    id: 'erta-ale',
    regionId: 'ET02',
    zoneId: 'ET0202',
    name: 'Erta Ale',
    kind: 'Natural Wonder',
    symbol: 'volcano',
    coords: [40.662, 13.602],
    elevationM: 613,
    lede: 'Continuously active basaltic shield volcano in the Danakil Depression holding a glowing lava lake.',
    notes: [
      { k: 'Geology', v: 'Sits along the Afar triple junction where three tectonic plates pull apart.' },
      { k: 'Nearby', v: 'Dallol hydrothermal salt mounds drop to 125m below sea level.' },
    ],
  },
  // Amhara
  {
    id: 'bahir-dar',
    regionId: 'ET03',
    zoneId: 'ET0314',
    name: 'Bahir Dar',
    kind: 'Capital',
    symbol: 'lake',
    coords: [37.39, 11.59],
    elevationM: 1800,
    population: '455k',
    lede: 'Palm-lined lakeside capital at the outlet of Lake Tana, gateway to the Blue Nile Falls.',
    notes: [
      { k: 'Lake Tana', v: 'Papyrus tankwa boats link 14th-century island monasteries.' },
      { k: 'Tis Abay', v: 'Blue Nile Falls cascades 42m down basalt cliffs southeast of town.' },
    ],
  },
  {
    id: 'gondar',
    regionId: 'ET03',
    zoneId: 'ET0311',
    name: 'Gondar',
    kind: 'Historic City',
    symbol: 'castle',
    coords: [37.466, 12.603],
    elevationM: 2133,
    population: '485k',
    lede: '17th-century imperial capital celebrated for the walled stone castles of Fasil Ghebbi.',
    notes: [
      { k: 'UNESCO', v: 'Emperor Fasilides’ Bath fills each January for Ethiopia’s grandest Timket feast.' },
    ],
  },
  {
    id: 'lalibela',
    regionId: 'ET03',
    zoneId: 'ET0303',
    name: 'Lalibela',
    kind: 'Historic City',
    symbol: 'cross',
    coords: [39.047, 12.031],
    elevationM: 2500,
    population: '40k',
    lede: 'Eleven medieval monolithic churches chiseled downward from single blocks of red volcanic tuff.',
    notes: [
      { k: 'Masterwork', v: 'Cruciform Biete Ghiorgis carved 12 meters deep into living bedrock.' },
      { k: 'Pilgrimage', v: 'Draws hundreds of thousands of white-robed pilgrims for Genna (Christmas).' },
    ],
  },
  {
    id: 'ras-dashen',
    regionId: 'ET03',
    zoneId: 'ET0301',
    name: 'Ras Dashen',
    kind: 'Natural Wonder',
    symbol: 'peak',
    coords: [38.372, 13.237],
    elevationM: 4550,
    lede: 'Ethiopia’s highest summit crowning the jagged afro-alpine Simien massif.',
    notes: [{ k: 'Wildlife', v: 'Refuge for endemic Walia ibex, Gelada baboons, and Ethiopian wolves.' }],
  },
  // Oromia
  {
    id: 'adama',
    regionId: 'ET04',
    zoneId: 'ET0407',
    name: 'Adama',
    kind: 'Landmark',
    symbol: 'lake',
    coords: [39.268, 8.541],
    elevationM: 1712,
    population: '480k',
    lede: 'Vibrant Rift Valley hub along the highway and rail line linking Addis Ababa eastward.',
    notes: [{ k: 'Bishoftu', v: 'Nearby volcanic crater lakes host the annual Irreecha thanksgiving gathering.' }],
  },
  {
    id: 'tullu-dimtu',
    regionId: 'ET04',
    zoneId: 'ET0411',
    name: 'Bale (Tullu Dimtu)',
    kind: 'Natural Wonder',
    symbol: 'peak',
    coords: [39.818, 6.826],
    elevationM: 4377,
    lede: 'Ethiopia’s second-highest peak crowning the afro-alpine Sanetti Plateau above the Harenna Forest.',
    notes: [
      { k: 'Sof Omar', v: 'Adjacent limestone gorges carve one of Africa’s longest underground river caves.' },
    ],
  },
  {
    id: 'jimma',
    regionId: 'ET04',
    zoneId: 'ET0404',
    name: 'Jimma',
    kind: 'Historic City',
    symbol: 'coffee',
    coords: [36.834, 7.673],
    elevationM: 1780,
    population: '260k',
    lede: 'Historic seat of the 19th-century Kingdom of Jimma-Abba Jifar and forest coffee center.',
    notes: [{ k: 'Palace', v: 'Abba Jifar timber-and-stone palace overlooks the misty coffee valleys.' }],
  },
  // Somali
  {
    id: 'jigjiga',
    regionId: 'ET05',
    zoneId: 'ET0502',
    name: 'Jigjiga',
    kind: 'Capital',
    symbol: 'capital',
    coords: [42.796, 9.354],
    elevationM: 1609,
    population: '290k',
    lede: 'Commercial crossroads and regional capital nestled below the Karamarda mountain pass.',
    notes: [{ k: 'Trade', v: 'Historic caravan link between the Hararghe highlands and Berbera corridor.' }],
  },
  {
    id: 'gode',
    regionId: 'ET05',
    zoneId: 'ET0506',
    name: 'Gode',
    kind: 'Landmark',
    symbol: 'lake',
    coords: [43.551, 5.952],
    elevationM: 310,
    population: '85k',
    lede: 'Oasis town anchoring agriculture and pastoral markets along the Wabe Shebelle river.',
    notes: [{ k: 'River', v: 'Sustained by the perennial Wabe Shebelle flowing southeast from Bale.' }],
  },
  // Benishangul
  {
    id: 'asosa',
    regionId: 'ET06',
    zoneId: 'ET0603',
    name: 'Asosa',
    kind: 'Capital',
    symbol: 'capital',
    coords: [34.536, 10.062],
    elevationM: 1570,
    population: '75k',
    lede: 'Western plateau capital surrounded by dense lowland bamboo woodlands.',
    notes: [{ k: 'Culture', v: 'Heart of Berta musical heritage using traditional waza bamboo trumpets.' }],
  },
  {
    id: 'gerd',
    regionId: 'ET06',
    zoneId: 'ET0602',
    name: 'Renaissance Dam',
    kind: 'Landmark',
    symbol: 'dam',
    coords: [35.093, 11.215],
    elevationM: 620,
    lede: 'Africa’s largest hydroelectric gravity dam spanning the Abay (Blue Nile) gorge near Guba.',
    notes: [{ k: 'Basin', v: 'Forms a 1,874 km² reservoir nestled inside the deep western Nile valley.' }],
  },
  // Central Ethiopia
  {
    id: 'hosaena',
    regionId: 'ET07',
    zoneId: 'ET0702',
    name: 'Hosaena',
    kind: 'Capital',
    symbol: 'capital',
    coords: [37.853, 7.551],
    elevationM: 2290,
    population: '145k',
    lede: 'Highland capital in Hadiya overlooking fertile enset-terraced ridges.',
    notes: [{ k: 'Region', v: 'Became regional capital upon formation of Central Ethiopia in 2023.' }],
  },
  {
    id: 'tiya',
    regionId: 'ET07',
    zoneId: 'ET0701',
    name: 'Tiya Stelae',
    kind: 'Historic City',
    symbol: 'stele',
    coords: [38.612, 8.435],
    elevationM: 2140,
    lede: 'UNESCO prehistoric site featuring 36 engraved stone funerary stelae south of Addis Ababa.',
    notes: [{ k: 'Carvings', v: 'Swords and enigmatic relief symbols mark a 12th–14th century burial field.' }],
  },
  // South Ethiopia
  {
    id: 'wolayta-sodo',
    regionId: 'ET08',
    zoneId: 'ET0801',
    name: 'Wolayta Sodo',
    kind: 'Capital',
    symbol: 'capital',
    coords: [37.761, 6.861],
    elevationM: 2050,
    population: '230k',
    lede: 'Bustling market city at the foot of Mount Damota overlooking the southern Rift.',
    notes: [{ k: 'Feast', v: 'Center of the vibrant Gifata New Year harvest celebration.' }],
  },
  {
    id: 'arba-minch',
    regionId: 'ET08',
    zoneId: 'ET0802',
    name: 'Arba Minch',
    kind: 'Natural Wonder',
    symbol: 'lake',
    coords: [37.554, 6.034],
    elevationM: 1285,
    population: '195k',
    lede: 'City of Forty Springs perched on a ridge dividing rust-red Lake Abaya and sapphire Lake Chamo.',
    notes: [{ k: 'Nechisar', v: 'Home to the “Bridge of God” isthmus and Dorze weavers in the highlands above.' }],
  },
  {
    id: 'konso',
    regionId: 'ET08',
    zoneId: 'ET0809',
    name: 'Konso Terraces',
    kind: 'Historic City',
    symbol: 'terrace',
    coords: [37.439, 5.338],
    elevationM: 1650,
    lede: 'UNESCO cultural landscape of 400-year-old dry-stone terraces and walled hilltop villages.',
    notes: [{ k: 'Craft', v: 'Carved wooden waka memorial statues guard traditional communal plazas.' }],
  },
  // South West
  {
    id: 'bonga',
    regionId: 'ET11',
    zoneId: 'ET1102',
    name: 'Bonga',
    kind: 'Capital',
    symbol: 'coffee',
    coords: [36.242, 7.268],
    elevationM: 1714,
    population: '55k',
    lede: 'Misty highland capital of Kaffa, home to the National Coffee Museum and Mankira forest.',
    notes: [{ k: 'Coffee', v: 'Ancestral cradle of wild Coffea arabica beneath a dense rainforest canopy.' }],
  },
  // Gambela
  {
    id: 'gambela-city',
    regionId: 'ET12',
    zoneId: 'ET1202',
    name: 'Gambela',
    kind: 'Capital',
    symbol: 'capital',
    coords: [34.588, 8.249],
    elevationM: 526,
    population: '78k',
    lede: 'Historic river-port capital at the confluence of the Baro and Jajaba rivers.',
    notes: [{ k: 'History', v: 'Early 20th-century river steamboat port connecting western Ethiopia to Khartoum.' }],
  },
  // Harari
  {
    id: 'harar',
    regionId: 'ET13',
    zoneId: 'ET1301',
    name: 'Harar Jugol',
    kind: 'Historic City',
    symbol: 'gate',
    coords: [42.132, 9.311],
    elevationM: 1885,
    population: '165k',
    lede: 'Walled 16th-century city of 82 mosques, vibrant lime-washed alleys, and Rimbaud’s house.',
    notes: [{ k: 'UNESCO', v: 'Renowned center of Islamic scholarship, Harari weaving, and heirloom coffee.' }],
  },
  // Addis Ababa
  {
    id: 'addis-ababa-city',
    regionId: 'ET14',
    zoneId: 'ET1401',
    name: 'Addis Ababa',
    kind: 'Capital',
    symbol: 'capital',
    coords: [38.758, 9.011],
    elevationM: 2355,
    population: '5.5M',
    lede: 'Africa’s third-highest capital, founded in 1886 and home to the African Union & National Museum.',
    notes: [
      { k: 'Entoto', v: 'Eucalyptus-forested northern ridge rises to 3,200m overlooking the skyline.' },
      { k: 'Culture', v: 'Cradle of Ethio-jazz, St. George’s Cathedral, and sprawling Mercato.' },
    ],
  },
  // Dire Dawa
  {
    id: 'dire-dawa-city',
    regionId: 'ET15',
    zoneId: 'ET1501',
    name: 'Dire Dawa',
    kind: 'Capital',
    symbol: 'capital',
    coords: [41.866, 9.593],
    elevationM: 1276,
    population: '360k',
    lede: 'Historic railway city known for tree-lined boulevards, spice markets, and Laga Oda cave art.',
    notes: [{ k: 'Rail', v: 'Founded in 1902 along the Addis Ababa–Djibouti railway corridor.' }],
  },
  // Sidama
  {
    id: 'hawassa',
    regionId: 'ET16',
    zoneId: 'ET1601',
    name: 'Hawassa',
    kind: 'Capital',
    symbol: 'lake',
    coords: [38.476, 7.051],
    elevationM: 1708,
    population: '450k',
    lede: 'Lakeside capital nestled beside the volcanic caldera of Lake Hawassa.',
    notes: [{ k: 'Amora Gedel', v: 'Morning fish market frequented by marabou storks and colobus monkeys.' }],
  },
];

export const GUIDED_TOUR_STOP_IDS: string[] = [
  'addis-ababa-city',
  'lalibela',
  'gondar',
  'ras-dashen',
  'axum',
  'erta-ale',
  'harar',
  'bonga',
  'konso',
];

export const ETHIOPIA_REGIONS: AtlasRegion[] = geoData.regions.map((raw) => {
  const meta = REGION_META[raw.id] ?? {
    shortName: raw.name,
    kind: 'region' as const,
    typeLabel: 'Region' as const,
    capital: raw.name,
    populationLabel: '—',
    elevationAvgM: 1500,
    elevationPeakM: 2500,
    peakName: 'Regional Crest',
    color: '#5a8446',
    extrudeHeight: 0.3,
    lede: `${raw.name} administrative division in Ethiopia.`,
    peoples: 'Diverse local communities',
    languages: 'Regional languages',
    notes: [],
  };

  const zones: AtlasZone[] = geoData.zones
    .filter((z) => z.regionId === raw.id)
    .map((z) => {
      const custom = ZONE_CUSTOM_NAMES[z.id];
      const displayName = custom?.displayName ?? cleanZoneDisplayName(z.id, z.name);
      return {
        id: z.id,
        regionId: z.regionId,
        name: z.name,
        displayName,
        areaKm2: Math.round(z.area),
        center: [z.lon, z.lat],
        bbox: z.bbox,
        polys: z.polys,
        elevationM: custom?.elevationM ?? meta.elevationAvgM,
        biome: custom?.biome ?? `${meta.shortName} Highland & Valley`,
        story:
          custom?.story ??
          `${displayName} territory within ${raw.name}, covering ${Math.round(z.area).toLocaleString()} km² of regional terrain and communities.`,
      };
    });

  const places = ETHIOPIA_PLACES.filter((p) => p.regionId === raw.id);

  return {
    id: raw.id,
    name: raw.name,
    shortName: meta.shortName,
    kind: meta.kind,
    typeLabel: meta.typeLabel,
    capital: meta.capital,
    areaKm2: Math.round(raw.area),
    populationLabel: meta.populationLabel,
    elevationAvgM: meta.elevationAvgM,
    elevationPeakM: meta.elevationPeakM,
    peakName: meta.peakName,
    color: meta.color,
    extrudeHeight: meta.extrudeHeight,
    center: [raw.lon, raw.lat],
    bbox: raw.bbox,
    polys: raw.polys,
    lede: meta.lede,
    peoples: meta.peoples,
    languages: meta.languages,
    notes: meta.notes,
    zones,
    places,
  };
});

export const ETHIOPIA_ZONES: AtlasZone[] = ETHIOPIA_REGIONS.flatMap((r) => r.zones);

export function getRegionById(id: string | null): AtlasRegion | null {
  if (!id) return null;
  return ETHIOPIA_REGIONS.find((r) => r.id === id) ?? null;
}

export function getZoneById(id: string | null): AtlasZone | null {
  if (!id) return null;
  return ETHIOPIA_ZONES.find((z) => z.id === id) ?? null;
}

export function getPlaceById(id: string | null): AtlasPlace | null {
  if (!id) return null;
  return ETHIOPIA_PLACES.find((p) => p.id === id) ?? null;
}

export function formatArea(km2: number): string {
  return `${Math.round(km2).toLocaleString()} km²`;
}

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
  for (const r of ETHIOPIA_REGIONS) {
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
    for (const z of r.zones) {
      list.push({
        key: `z-${z.id}`,
        kind: 'Territory',
        title: z.displayName,
        subtitle: `${r.shortName} · ${formatArea(z.areaKm2)}`,
        regionId: r.id,
        zoneId: z.id,
        color: r.color,
        searchBlob: `${z.displayName} ${z.name} ${r.name} ${z.biome} ${z.story}`.toLowerCase(),
      });
    }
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

export const WATER_FEATURES: WaterFeature[] = [
  {
    id: 'lake-tana',
    name: 'Lake Tana',
    regionId: 'ET03',
    polygon: [
      [37.10, 12.14],
      [37.36, 12.27],
      [37.54, 12.06],
      [37.51, 11.74],
      [37.29, 11.59],
      [37.09, 11.83],
    ],
  },
  {
    id: 'lake-ziway',
    name: 'Lake Ziway',
    regionId: 'ET04',
    polygon: [
      [38.74, 8.07],
      [38.90, 8.05],
      [38.92, 7.89],
      [38.76, 7.88],
    ],
  },
  {
    id: 'lake-abaya',
    name: 'Lake Abaya',
    regionId: 'ET08',
    polygon: [
      [37.74, 6.56],
      [37.98, 6.46],
      [37.90, 6.08],
      [37.65, 6.06],
    ],
  },
  {
    id: 'lake-chamo',
    name: 'Lake Chamo',
    regionId: 'ET08',
    polygon: [
      [37.48, 5.95],
      [37.64, 5.93],
      [37.60, 5.71],
      [37.44, 5.74],
    ],
  },
];

export const RIFT_VALLEY_PATH: LonLat[] = [
  [40.66, 13.60],
  [40.55, 12.25],
  [40.15, 10.65],
  [39.65, 9.25],
  [39.00, 8.35],
  [38.68, 7.70],
  [38.45, 7.05],
  [37.85, 6.25],
  [37.45, 5.55],
  [36.90, 4.75],
];

export const ETHIOPIA_OVERVIEW = {
  title: 'Ethiopia',
  subtitle: '12 Regions · 2 Chartered Cities',
  summary:
    'Twelve regions, Addis Ababa, Dire Dawa, and areas left contested in the 2025 OCHA boundaries. Tap any highland or city, or search a place across four depths: Country, Region, Territory, Place.',
  areaKm2: 1104300,
  populationLabel: '128M',
  elevationRange: '-125m to 4,550m',
};

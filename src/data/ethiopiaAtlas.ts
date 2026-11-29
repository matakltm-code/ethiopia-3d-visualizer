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
  | 'stele'
  | 'mosque'
  | 'cave';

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
    lede: 'Northernmost highland state across 7 zones—cradle of Aksum, the 700 BCE Temple of Yeha, 120+ Gheralta cliff churches, and the 1896 Battle of Adwa.',
    peoples: 'Tigrayan, Irob, Kunama',
    languages: 'Tigrigna, Saho, Kunama',
    notes: [
      { k: 'Heritage', v: 'UNESCO Aksum stelae, Debre Damo cliff monastery, and Al-Nejashi Mosque—one of Africa’s oldest First Hijra sanctuaries.' },
      { k: 'Civic & Table', v: 'Ashenda festival, Adwa Pan-African victory ground, and Atse Yohannes IV stone palace in Mekelle.' },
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
    lede: 'Spans 5 zones and Argobba special woreda across the Afar Triangle—home to UNESCO Lower Awash (Hadar), Danakil salt flats, and Erta Ale.',
    peoples: 'Afar, Argobba',
    languages: 'Afar (Qafaraf), Amharic',
    notes: [
      { k: 'Origins', v: 'Hadar in the Lower Valley of the Awash yielded 3.2-million-year-old "Lucy" (Dinkinesh) hominid fossils.' },
      { k: 'Trade & Sultans', v: 'Dallol & Lake Afrera "Amole" salt camel caravans alongside historic mud-brick Sultanate of Aussa ruins in Asayita.' },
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
    lede: 'Highland region spanning historic Gondar, Gojjam, Wollo, and North Shewa—home to Lalibela, Fasil Ghebbi, Lake Tana monasteries, and Ras Dashen.',
    peoples: 'Amhara, Agaw (Awi & Himra), Argobba, Oromo',
    languages: 'Amharic, Awngi, Xamtanga, Afaan Oromo',
    notes: [
      { k: 'Heritage', v: '11 UNESCO rock-hewn churches of Lalibela, Fasil Ghebbi castles, Ankober Palace, and cross-shaped Gishen Mariam plateau.' },
      { k: 'Lake & Art', v: 'Medieval Tana island monasteries (Ura Kidane Mehret, Kebran Gabriel) and Debre Berhan Selassie’s painted angel ceiling.' },
    ],
  },
  ET04: {
    shortName: 'Oromia',
    kind: 'region',
    typeLabel: 'Region',
    capital: 'Finfinne / Adama (Admin)',
    populationLabel: '41.0M',
    elevationAvgM: 1850,
    elevationPeakM: 4377,
    peakName: 'Tullu Dimtu',
    color: '#c5a15a',
    extrudeHeight: 0.38,
    lede: 'Ethiopia’s largest region across 21 zones and Sheger City—from Melka Kunture obsidian sites and Nekemte/Jimma palaces to Bale caves and Borana.',
    peoples: 'Oromo (Borana, Guji, Arsi, Macha, Tulama, Hararghe)',
    languages: 'Afaan Oromo',
    notes: [
      { k: 'Civic & Faith', v: 'UNESCO Gadaa sacred sycamores (Oda Bultum, Oda Nabee), Irreecha at Lake Hora Arsadi, and Dire Sheikh Hussein shrine.' },
      { k: 'Antiquity', v: 'UNESCO Melka Kunture & Balchit (1.7M-yr tools), Sof Omar sacred caves, and Borana Tula Sallan singing wells.' },
    ],
  },
  ET05: {
    shortName: 'Somali',
    kind: 'region',
    typeLabel: 'Region',
    capital: 'Jijiga',
    populationLabel: '6.7M',
    elevationAvgM: 580,
    elevationPeakM: 2100,
    peakName: 'Karamarda Range',
    color: '#b86b38',
    extrudeHeight: 0.20,
    lede: 'Vast eastern pastoralist region across 11 zones—home to UNESCO Xeer Ciise customary law, Ogaden anti-colonial forts, and the Wabe Shabelle.',
    peoples: 'Somali',
    languages: 'Somali (Af-Soomaali)',
    notes: [
      { k: 'Customary Law', v: 'Sitti Zone preserves the UNESCO-inscribed Xeer Ciise oral governance tradition alongside nomadic Aqal encampments.' },
      { k: 'History & River', v: 'Anti-colonial fortifications across Korahe/Jarar and agro-pastoral towns along the Wabe Shabelle at Gode.' },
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
    lede: 'Northwestern lowland region across Asosa, Kamashi, Metekel, and Mao-Komo—famed for Sheikh Khojale’s palace, bamboo craft, and the Blue Nile dam.',
    peoples: 'Berta, Gumuz, Shinasha, Mao, Komo',
    languages: 'Berta, Gumuz, Shinasha, Mao, Komo',
    notes: [
      { k: 'Heritage', v: 'Early 20th-century Sheikh Khojale al-Hassan compound in Asosa and ancient stone & rock art sites in Metekel.' },
      { k: 'Music & Craft', v: 'Indigenous bamboo architecture, alluvial gold panning, and polyphonic Zumba/Berta bamboo wind horns.' },
    ],
  },
  ET07: {
    shortName: 'Central Eth.',
    kind: 'region',
    typeLabel: 'Region',
    capital: 'Hosaina / Wolkite',
    populationLabel: '10.6M',
    elevationAvgM: 2150,
    elevationPeakM: 3721,
    peakName: 'Mount Gurage',
    color: '#6f8a52',
    extrudeHeight: 0.44,
    lede: 'Formed in August 2023 across Gurage, Hadiya, Halaba, Kembata, Silte, and Yem—home to UNESCO Tiya stelae, Adadi Mariam, and Enset culture.',
    peoples: 'Gurage, Hadiya, Silte, Kembata, Yem, Halaba',
    languages: 'Guragigna, Hadiyyisa, Silt’e, Kambaatissa, Yem',
    notes: [
      { k: 'Sacred Sites', v: 'UNESCO Tiya 36 engraved megaliths, 13th-century Adadi Mariam rock church, and Silte’s historic Alkeso Mosque.' },
      { k: 'Living Craft', v: 'Gurage Gojo architecture & Meskel feasts, Halaba geometric painted houses, and Kembata Messa festival at Angacha.' },
    ],
  },
  ET08: {
    shortName: 'South Eth.',
    kind: 'region',
    typeLabel: 'Region',
    capital: 'Wolaita Sodo / Arba Minch',
    populationLabel: '7.5M',
    elevationAvgM: 1450,
    elevationPeakM: 4207,
    peakName: 'Mount Gughe',
    color: '#3a7a78',
    extrudeHeight: 0.34,
    lede: 'Formed in August 2023 across 12 zones—anchoring three UNESCO World Heritage Sites: Konso terraces, Gedeo megaliths, and the Lower Omo Valley.',
    peoples: 'Wolaita, Gamo, Gedeo, Konso, Ari, Hamer, Mursi, Karo, Dassanech',
    languages: 'Wolayttattuwa, Gamo, Gedeo, Konso, Omotic & Cushitic tongues',
    notes: [
      { k: 'UNESCO Trio', v: 'Konso stone Paletas & Waka markers, Gedeo Tuto Fela stelae groves, and the Lower Omo indigenous cultural basin.' },
      { k: 'Highland Life', v: '12m elephant-shaped Dorze bamboo houses in Chencha and UNESCO-recognized Wolaita Gifaataa New Year festival.' },
    ],
  },
  ET11: {
    shortName: 'South West',
    kind: 'region',
    typeLabel: 'Region',
    capital: 'Bonga / Tepi & Mizan Teferi',
    populationLabel: '3.6M',
    elevationAvgM: 1750,
    elevationPeakM: 3340,
    peakName: 'Kaffa Highlands',
    color: '#1d6b56',
    extrudeHeight: 0.37,
    lede: 'Formed in November 2021 across 6 forest-rich zones—birthplace of Coffea arabica, Dawro’s 175km Halala Kella walls, and Sheka sacred groves.',
    peoples: 'Kaffa, Sheka, Bench, Dawro, Konta, Suri / Me’en',
    languages: 'Kafi Noonoo, Shekkinoono, Dawrotsuwa, Bench, Suri',
    notes: [
      { k: 'Royal & Forest', v: 'Mankira wild coffee origin forest, Kaffa Tato royal tombs at Andracha, and Dawro’s 175km dry-stone Halala Kella walls.' },
      { k: 'Biosphere', v: 'Sheka clan-protected Kobo sacred forests and West Omo’s Suri/Me’en communities famed for ceremonial Donga.' },
    ],
  },
  ET12: {
    shortName: 'Gambella',
    kind: 'region',
    typeLabel: 'Region',
    capital: 'Gambela',
    populationLabel: '540k',
    elevationAvgM: 520,
    elevationPeakM: 2210,
    peakName: 'Godere Edge',
    color: '#1f594d',
    extrudeHeight: 0.18,
    lede: 'Western Nile-basin region across Anywaa, Nuer, Majang, and Itang—known for the Baro river port, riverine crafts, and Majang honey forests.',
    peoples: 'Anywaa (Anuak), Nuer, Majang, Opo, Komo',
    languages: 'Anywaa, Nuer, Majang',
    notes: [
      { k: 'River Heritage', v: 'Gambela Cultural Museum & early 20th-century Baro River trading port alongside Anywaa/Nuer beaded craft & dance.' },
      { k: 'Forests', v: 'Majang forest communities practicing sustainable wild-honey harvesting and white-eared kob migrations.' },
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
    lede: 'Historic eastern city-state famed for UNESCO Harar Jugol—16th-century walled town of 82 mosques, Gey Gar houses, and Shuwalid heritage.',
    peoples: 'Harari (Adere), Oromo, Amhara',
    languages: 'Harari (Gey Sinan), Afaan Oromo, Amharic',
    notes: [
      { k: 'Harar Jugol', v: 'Five historic gates enclosing the 10th-century Jami Mosque, 102 shrines, Rimbaud & Ras Tafari houses, and Gey Gar Nadaba interiors.' },
      { k: 'Living Tradition', v: 'UNESCO-recognized Shuwalid festival, handwoven basketry, and nocturnal hyena feeding outside the walls.' },
    ],
  },
  ET14: {
    shortName: 'Addis Ababa',
    kind: 'city',
    typeLabel: 'Chartered City',
    capital: 'Addis Ababa (11 Sub-cities)',
    populationLabel: '5.5M',
    elevationAvgM: 2355,
    elevationPeakM: 3200,
    peakName: 'Mount Entoto',
    color: '#e2b15a',
    extrudeHeight: 0.68,
    lede: 'Federal capital and Africa’s diplomatic hub—home to the National & Ethnological Museums, Unity Park, Holy Trinity, Meskel Square, and Mercato.',
    peoples: 'Cosmopolitan mix of all Ethiopian peoples',
    languages: 'Amharic, Afaan Oromo, and federal working languages',
    notes: [
      { k: 'Museums & Palaces', v: 'National Museum ("Lucy"/Dinknesh), Ethnological Museum (Guenete Leul Palace), Menelik Palace/Unity Park, and Entoto Maryam.' },
      { k: 'Civic & Sacred', v: 'Holy Trinity Cathedral, UNESCO Meskel celebrations at Meskel Square, and Grand Anwar Mosque beside Mercato.' },
    ],
  },
  ET15: {
    shortName: 'Dire Dawa',
    kind: 'city',
    typeLabel: 'Chartered City',
    capital: 'Dire Dawa (Urban & Gurgura)',
    populationLabel: '550k',
    elevationAvgM: 1276,
    elevationPeakM: 2050,
    peakName: 'Dengego Ridge',
    color: '#b98448',
    extrudeHeight: 0.35,
    lede: 'Cosmopolitan railway hub founded around the Franco-Ethiopian Kezira station—bridging Kefira Market, colonial quarters, and Laga Oda rock art.',
    peoples: 'Oromo, Somali, Amhara, Harari, Afar',
    languages: 'Afaan Oromo, Somali, Amharic',
    notes: [
      { k: 'Kezira & Rail', v: 'Early 1900s Ethio-Djibouti Railway Station, Dire Dawa Imperial Palace, and European-influenced colonial architecture.' },
      { k: 'Prehistory & Trade', v: 'Porc-Epic Cave & Laga Oda Mesolithic rock art sites alongside vibrant multicultural Kefira Market.' },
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
    lede: 'Formed in June 2020 across 4 zones & Hawassa City—celebrated for Gudumale Fichee-Chambalaalla rituals, Lake Hawassa, and Yirgalem coffee.',
    peoples: 'Sidama',
    languages: 'Sidaamu Afoo',
    notes: [
      { k: 'New Year', v: 'Sacred forested Gudumale ritual grounds host the UNESCO-inscribed Fichee-Chambalaalla lunar New Year.' },
      { k: 'Agroforestry', v: 'Yirgalem & Aregash cultural villages showcase shade-grown coffee and woven bamboo beehive houses.' },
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
    lede: 'Regional capital set in a broad limestone basin, anchored by Emperor Atse Yohannes IV Palace Museum.',
    notes: [
      { k: 'Palace Museum', v: '19th-century stone castle housing imperial crowns, thrones, and historical artifacts.' },
      { k: 'Gateway', v: 'Starting point for Gheralta rock-hewn churches and Danakil expeditions.' },
    ],
  },
  {
    id: 'axum',
    regionId: 'ET01',
    zoneId: 'ET0102',
    name: 'Aksum',
    kind: 'Historic City',
    symbol: 'obelisk',
    coords: [38.723, 14.129],
    elevationM: 2131,
    population: '85k',
    lede: 'UNESCO World Heritage capital of the Aksumite Empire, famed for carved granite obelisks and royal tombs.',
    notes: [
      { k: 'Antiquity', v: 'Monumental stelae, Ezana’s Inscription, and the historic Church of St. Mary of Zion.' },
      { k: 'Nearby History', v: 'Adwa Battlefield & Pan-African Memorial commemorates the 1896 anti-colonial victory.' },
    ],
  },
  {
    id: 'yeha',
    regionId: 'ET01',
    zoneId: 'ET0102',
    name: 'Temple of Yeha',
    kind: 'Landmark',
    symbol: 'stele',
    coords: [39.018, 14.286],
    elevationM: 2145,
    lede: 'Pre-Aksumite monumental stone temple dating to circa 700 BCE—Ethiopia’s oldest standing structure.',
    notes: [
      { k: 'Architecture', v: 'Precision dry-masonry limestone blocks built during the ancient D’mt kingdom.' },
      { k: 'Debre Damo', v: 'Nearby 6th-century mountain monastery accessible only by climbing a 15-meter leather rope.' },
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
    lede: 'Vertical red sandstone spires cradling over 120 cliff-carved churches dating from the 4th to 14th centuries.',
    notes: [
      { k: 'Sanctuaries', v: 'Includes Abuna Yemata Guh, Mariam Korkor, and Abreha wa Atsbeha rock-hewn chapels.' },
    ],
  },
  {
    id: 'al-nejashi',
    regionId: 'ET01',
    zoneId: 'ET0103',
    name: 'Al-Nejashi Mosque',
    kind: 'Historic City',
    symbol: 'mosque',
    coords: [39.599, 13.877],
    elevationM: 2040,
    lede: 'Revered near Wukro as one of Africa’s oldest mosques, commemorating the Aksumite sanctuary of the First Hijra.',
    notes: [
      { k: 'First Hijra', v: 'Honors the shelter granted by the Aksumite king to early companions of Prophet Muhammad.' },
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
    lede: 'Regional capital along the Awash corridor; nearby Asayita preserves the historic mud-brick Sultanate of Aussa ruins.',
    notes: [{ k: 'Aussa Heritage', v: 'Asayita in Awsi Rasu served as the historic seat and Islamic heritage center of the Afar sultans.' }],
  },
  {
    id: 'hadar',
    regionId: 'ET02',
    zoneId: 'ET0201',
    name: 'Hadar (Lower Awash)',
    kind: 'Landmark',
    symbol: 'cave',
    coords: [40.578, 11.106],
    elevationM: 520,
    lede: 'UNESCO World Heritage paleoanthropological site where 3.2-million-year-old "Lucy" (Dinknesh) was discovered.',
    notes: [{ k: 'Fossil Record', v: 'Lower Valley of the Awash sediments preserve key early hominid evolutionary milestones.' }],
  },
  {
    id: 'erta-ale',
    regionId: 'ET02',
    zoneId: 'ET0202',
    name: 'Erta Ale & Dallol',
    kind: 'Natural Wonder',
    symbol: 'volcano',
    coords: [40.662, 13.602],
    elevationM: 613,
    lede: 'Active basalt lava lake and Dallol/Lake Afrera salt flats—heartland of traditional "Amole" salt camel caravans.',
    notes: [
      { k: 'Salt Trade', v: 'Hand-cut Amole salt bars hauled by Afar camel caravans across the Danakil up to highland markets.' },
      { k: 'Geology', v: 'Dallol hydrothermal springs drop to 125m below sea level along the Afar triple junction.' },
    ],
  },
  // Amhara
  {
    id: 'bahir-dar',
    regionId: 'ET03',
    zoneId: 'ET0314',
    name: 'Bahir Dar & Lake Tana',
    kind: 'Capital',
    symbol: 'lake',
    coords: [37.39, 11.59],
    elevationM: 1800,
    population: '455k',
    lede: 'Lakeside capital at Lake Tana’s outlet—gateway to medieval island & peninsula monasteries and Blue Nile Falls.',
    notes: [
      { k: 'Monasteries', v: 'Ura Kidane Mehret, Narga Selassie, and Kebran Gabriel guard illuminated manuscripts and murals.' },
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
    lede: '17th-century imperial capital celebrated for UNESCO Fasil Ghebbi castles, Debre Berhan Selassie, and Fasilides’ Bath.',
    notes: [
      { k: 'Architecture', v: 'Debre Berhan Selassie’s ceiling of painted winged angels and Fasilides’ Bath annual Timket ceremony.' },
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
    lede: 'UNESCO site of 11 monolithic 12th–13th century underground churches chiseled under King Lalibela.',
    notes: [
      { k: 'Masterwork', v: 'Cruciform Biete Giyorgis carved downward into living red volcanic tuff.' },
      { k: 'Wollo Heritage', v: 'Nearby Gishen Mariam in South Wollo crowns a cross-shaped pilgrimage plateau.' },
    ],
  },
  {
    id: 'ankober',
    regionId: 'ET03',
    zoneId: 'ET0305',
    name: 'Ankober Palace',
    kind: 'Landmark',
    symbol: 'castle',
    coords: [39.732, 9.591],
    elevationM: 2940,
    lede: 'Former 19th-century capital of the Kingdom of Shewa perched along the dramatic eastern escarpment.',
    notes: [{ k: 'Heritage', v: 'Historic royal residence and churches overlooking the Rift escarpment toward Afar.' }],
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
    name: 'Adama & Bishoftu',
    kind: 'Landmark',
    symbol: 'lake',
    coords: [39.268, 8.541],
    elevationM: 1712,
    population: '480k',
    lede: 'Oromia’s administrative hub linking Bishoftu’s Lake Hora Arsadi Irreecha waters and Oda Nabee Gadaa assembly grounds.',
    notes: [{ k: 'Gadaa & Irreecha', v: 'Lake Hora Arsadi and sacred Oda sycamore groves anchor Oromo thanksgiving and civic heritage.' }],
  },
  {
    id: 'melka-kunture',
    regionId: 'ET04',
    zoneId: 'ET0413',
    name: 'Melka Kunture & Balchit',
    kind: 'Landmark',
    symbol: 'cave',
    coords: [38.598, 8.703],
    elevationM: 2020,
    lede: 'UNESCO World Heritage highland archaeological complex preserving 1.7-million-year-old obsidian tool workshops.',
    notes: [{ k: 'Antiquity', v: 'Early hominid remains and stratified volcanic ash layers along the upper Awash River.' }],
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
    lede: 'Ethiopia’s second-highest peak crowning the Sanetti Plateau above the Harenna cloud forest.',
    notes: [{ k: 'Ecology', v: 'Afro-alpine moorlands safeguarding rare Ethiopian wolves and mountain nyala.' }],
  },
  {
    id: 'sof-omar',
    regionId: 'ET04',
    zoneId: 'ET0421',
    name: 'Sof Omar & Dire Sheikh Hussein',
    kind: 'Natural Wonder',
    symbol: 'cave',
    coords: [40.845, 6.906],
    elevationM: 1320,
    lede: 'Sacred Weyib River limestone cavern system paired nearby with the 13th-century Dire Sheikh Hussein Islamic sanctuary.',
    notes: [{ k: 'Pilgrimage', v: 'Revered across Bale as both an extraordinary natural wonder and historic Islamic pilgrimage hub.' }],
  },
  {
    id: 'jimma',
    regionId: 'ET04',
    zoneId: 'ET0404',
    name: 'Jimma & Nekemte Palaces',
    kind: 'Historic City',
    symbol: 'coffee',
    coords: [36.834, 7.673],
    elevationM: 1780,
    population: '260k',
    lede: 'Home to King Abba Jifar’s 19th-century wooden palace—paired with Nekemte’s Kumsa Moroda Palace in Wollega.',
    notes: [{ k: 'Royal Timber Craft', v: 'Preserves 19th-century royal architecture of the historical Jimma and Wollega kingdoms.' }],
  },
  {
    id: 'borana-wells',
    regionId: 'ET04',
    zoneId: 'ET0412',
    name: 'Borana Singing Wells',
    kind: 'Landmark',
    symbol: 'stele',
    coords: [38.097, 4.889],
    elevationM: 1340,
    lede: 'Ancient deep hand-dug Tula Sallan wells maintained through communal songs and Gadaa pastoralist laws.',
    notes: [{ k: 'Pastoral System', v: 'Human chains pass water rhythmically up limestone shafts in harmony.' }],
  },
  // Somali
  {
    id: 'jigjiga',
    regionId: 'ET05',
    zoneId: 'ET0502',
    name: 'Jijiga',
    kind: 'Capital',
    symbol: 'capital',
    coords: [42.796, 9.354],
    elevationM: 1609,
    population: '290k',
    lede: 'Regional capital below the Karamarda pass; nearby Sitti Zone preserves the UNESCO-inscribed Xeer Ciise customary law.',
    notes: [
      { k: 'Xeer Ciise', v: 'Oral governance and social justice heritage practiced across Sitti pastoral territories.' },
      { k: 'Ogaden Forts', v: 'Sayyid Mohammed Abdullah Hassan stone fortifications stand across Korahe and Jarar zones.' },
    ],
  },
  {
    id: 'gode',
    regionId: 'ET05',
    zoneId: 'ET0506',
    name: 'Gode (Shabelle)',
    kind: 'Landmark',
    symbol: 'lake',
    coords: [43.551, 5.952],
    elevationM: 310,
    population: '85k',
    lede: 'Historic agro-pastoral river settlement along the perennial Wabe Shebelle amid nomadic Aqal poetry traditions.',
    notes: [{ k: 'Culture', v: 'Oral Somali poetry (gabay), woven-mat Aqal huts, and Wabe Shebelle river cultivation.' }],
  },
  // Benishangul-Gumuz
  {
    id: 'asosa',
    regionId: 'ET06',
    zoneId: 'ET0603',
    name: 'Asosa (Sheikh Khojale)',
    kind: 'Capital',
    symbol: 'capital',
    coords: [34.536, 10.062],
    elevationM: 1570,
    population: '75k',
    lede: 'Western capital home to Sheikh Khojale al-Hassan’s early 20th-century palace and Berta bamboo horn heritage.',
    notes: [{ k: 'Traditions', v: 'Indigenous bamboo architecture, alluvial gold panning, and polyphonic Zumba/Berta wind instruments.' }],
  },
  {
    id: 'gerd',
    regionId: 'ET06',
    zoneId: 'ET0602',
    name: 'Renaissance Dam & Metekel',
    kind: 'Landmark',
    symbol: 'dam',
    coords: [35.093, 11.215],
    elevationM: 620,
    lede: 'Africa’s largest hydroelectric dam spanning the Abay gorge alongside ancient Metekel stone & rock art sites.',
    notes: [{ k: 'Archaeology', v: 'Metekel preserves early stone settlement remains linked to Komuz-speaking peoples.' }],
  },
  // Central Ethiopia
  {
    id: 'hosaena',
    regionId: 'ET07',
    zoneId: 'ET0702',
    name: 'Hosaina & Halaba',
    kind: 'Capital',
    symbol: 'capital',
    coords: [37.853, 7.551],
    elevationM: 2290,
    population: '145k',
    lede: 'Administrative capital of Central Ethiopia alongside Wolkite, Kembata’s Angacha Messa grounds, and Halaba painted homes.',
    notes: [
      { k: 'Regional Mosaic', v: 'Halaba geometric painted mud houses and Silte’s historic Alkeso Mosque anchor regional identity.' },
    ],
  },
  {
    id: 'tiya',
    regionId: 'ET07',
    zoneId: 'ET0701',
    name: 'Tiya & Adadi Mariam',
    kind: 'Historic City',
    symbol: 'stele',
    coords: [38.612, 8.435],
    elevationM: 2140,
    lede: 'UNESCO prehistoric burial site of 36 sword-carved stelae near 13th-century Adadi Mariam church and Gurage Gojo villages.',
    notes: [
      { k: 'Megaliths', v: 'Thirty-six enigmatic carved funerary stelae in Gurage Zone.' },
      { k: 'Adadi Mariam', v: 'Semi-monolithic underground church attributed to King Lalibela alongside communal Meskel feasts.' },
    ],
  },
  // South Ethiopia
  {
    id: 'wolayta-sodo',
    regionId: 'ET08',
    zoneId: 'ET0801',
    name: 'Wolaita Sodo & Gedeo',
    kind: 'Capital',
    symbol: 'capital',
    coords: [37.761, 6.861],
    elevationM: 2050,
    population: '230k',
    lede: 'Political capital of South Ethiopia, famous for UNESCO Wolaita Gifaataa New Year and nearby Gedeo megalithic agroforestry.',
    notes: [{ k: 'Gedeo Landscape', v: 'UNESCO Gedeo groves shelter thousands of Tuto Fela and Chelba Tutiti anthropomorphic stelae.' }],
  },
  {
    id: 'arba-minch',
    regionId: 'ET08',
    zoneId: 'ET0802',
    name: 'Arba Minch & Dorze',
    kind: 'Natural Wonder',
    symbol: 'lake',
    coords: [37.554, 6.034],
    elevationM: 1285,
    population: '195k',
    lede: 'Tourism hub between Lakes Abaya and Chamo beneath Chencha’s towering 12-meter elephant-shaped Dorze bamboo houses.',
    notes: [{ k: 'Craft & Lakes', v: 'Master cotton-weaving guilds in the Dorze highlands overlooking the Bridge of God isthmus.' }],
  },
  {
    id: 'konso',
    regionId: 'ET08',
    zoneId: 'ET0809',
    name: 'Konso Terraces & Omo',
    kind: 'Historic City',
    symbol: 'terrace',
    coords: [37.439, 5.338],
    elevationM: 1650,
    lede: 'UNESCO 400-year-old dry-stone terraces, fortified Paleta hilltops, and Waka markers bordering the UNESCO Lower Omo Valley.',
    notes: [{ k: 'Lower Omo', v: 'South Omo preserves ancient fossils and living cultures of the Hamer, Mursi, Karo, and Dassanech.' }],
  },
  // South West Ethiopia Peoples
  {
    id: 'bonga',
    regionId: 'ET11',
    zoneId: 'ET1102',
    name: 'Bonga (Mankira Forest)',
    kind: 'Capital',
    symbol: 'coffee',
    coords: [36.242, 7.268],
    elevationM: 1714,
    population: '55k',
    lede: 'Political capital near Mankira Forest—genetic birthplace of wild Coffea arabica—and Andracha royal Kaffa Tato tombs.',
    notes: [
      { k: 'Biosphere', v: 'Sheka’s clan-protected Kobo sacred forests and Suri/Me’en Donga ceremonies in West Omo.' },
    ],
  },
  {
    id: 'halala-kella',
    regionId: 'ET11',
    zoneId: 'ET1104',
    name: 'Halala Kella Walls',
    kind: 'Historic City',
    symbol: 'gate',
    coords: [37.155, 7.012],
    elevationM: 1690,
    lede: 'Massive 16th–18th century dry-stone defensive fortifications stretching over 175 kilometers across the Kingdom of Dawro.',
    notes: [{ k: 'Engineering', v: 'Multi-tiered stone walls built along steep Dawro escarpments overlooking the Omo gorge.' }],
  },
  // Gambela
  {
    id: 'gambela-city',
    regionId: 'ET12',
    zoneId: 'ET1202',
    name: 'Gambela (Baro Port)',
    kind: 'Capital',
    symbol: 'capital',
    coords: [34.588, 8.249],
    elevationM: 526,
    population: '78k',
    lede: 'River-port capital home to Gambela Cultural Museum, Anywaa & Nuer riverine villages, and Majang honey forests.',
    notes: [{ k: 'River & Forest', v: 'Early 20th-century Baro River trading post, beaded Nilotic crafts, and Majang wild-honey traditions.' }],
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
    lede: 'UNESCO 16th-century walled town of 82 mosques, 102 shrines, 5 gates, Gey Gar houses, and Shuwalid celebrations.',
    notes: [
      { k: 'Landmarks', v: '10th-century Jami Mosque, Nadaba courtyard homes, Arthur Rimbaud House, and Ras Tafari’s House.' },
      { k: 'Traditions', v: 'Nocturnal hyena feeding outside the Jugol walls and the UNESCO-recognized Shuwalid festival.' },
    ],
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
    lede: 'Federal capital across 11 sub-cities—National Museum ("Lucy"), Unity Park, Ethnological Museum, Holy Trinity, and Meskel Square.',
    notes: [
      { k: 'Museums & Palaces', v: 'National Museum (Arada), Haile Selassie’s Guenete Leul Ethnological Museum, Menelik Palace, and Entoto Maryam.' },
      { k: 'Civic & Faith', v: 'Meskel Square UNESCO festival hub, Grand Anwar Mosque, and Mercato open-air market.' },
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
    lede: 'Railway hub famed for the 1902 Kezira Station, Imperial Palace, Kefira Market, and Porc-Epic / Laga Oda prehistoric caves.',
    notes: [
      { k: 'Kezira & Market', v: 'French-engineered Ethio-Djibouti station, colonial architecture, and multicultural Kefira Market.' },
      { k: 'Prehistory', v: 'Porc-Epic Cave and Laga Oda preserve Mesolithic rock paintings and Middle Stone Age artifacts.' },
    ],
  },
  // Sidama
  {
    id: 'hawassa',
    regionId: 'ET16',
    zoneId: 'ET1601',
    name: 'Hawassa & Gudumale',
    kind: 'Capital',
    symbol: 'lake',
    coords: [38.476, 7.051],
    elevationM: 1708,
    population: '450k',
    lede: 'Lakeside capital anchored by Lake Hawassa, Amora Gedel, and Gudumale grounds for UNESCO Fichee-Chambalaalla.',
    notes: [
      { k: 'Gudumale & Coffee', v: 'Sacred forested New Year gathering spaces alongside Yirgalem & Aregash woven bamboo coffee villages.' },
    ],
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
    'Explore Ethiopia’s 12 regional states (including Sidama 2020, South West 2021, South & Central Ethiopia 2023), 2 chartered cities, 112 zones, and UNESCO cultural heritage sites across Country, Region, Territory, and Place.',
  areaKm2: 1104300,
  populationLabel: '128M',
  elevationRange: '-125m to 4,550m',
};

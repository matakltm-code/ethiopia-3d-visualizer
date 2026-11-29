# Ethiopia 3D Visualizer

[![CI](https://github.com/matakltm-code/ethiopia-3d-visualizer/actions/workflows/ci.yml/badge.svg)](https://github.com/matakltm-code/ethiopia-3d-visualizer/actions/workflows/ci.yml)

An interactive, mobile-first 3D geographic, topographic, and cultural atlas of Ethiopia built as a portfolio prototype to make exploring Ethiopia's regions, zones, elevation relief, and historic landmarks intuitive and effortless for anyone.

## Purpose & Data Note

This project was developed as a fast interactive prototype so anyone—students, travelers, developers, or curious readers—can visually discover Ethiopia's 12 regions, 2 chartered cities, 112 administrative zones, and signature cultural and natural wonders in 3D.

> **Data Accuracy & Contributions:**  
> Regional descriptions, cultural notes, elevation highlights, and landmark summaries included on this map were compiled solely from open internet research and simplified [OCHA COD-AB 2025](https://data.humdata.org/) boundary datasets. If any boundary detail, name, elevation, or cultural fact needs updating or correction, I am very open to revising it—please reach out directly via email at **matakltm.code@gmail.com**.

## Key Features

- **Real OCHA 2025 Multi-Polygon 3D Geometry**: Country base slab, gold perimeter outline, all 12 federal regions, 2 chartered cities (`Addis Ababa`, `Dire Dawa`), contested boundary areas (`ET99`), and 112 clickable 3D administrative zones.
- **4-Depth Spatial Navigation**: Drill smoothly across **Country → Region → Territory (Zone) → Place** with interactive breadcrumbs, proportional bounding-box camera framing, and `Escape` / back navigation.
- **Landmarks Overlay & Symbolic Icons**: Toggle historical and natural markers with bespoke vector icons for signature sites (Axum obelisk, Lalibela rock-hewn cross, Gondar castle, Erta Ale caldera, Ras Dashen summit, Harar Jugol gate, Konso terraces, Kaffa coffee, and more) plus screen-space overlap culling on mobile.
- **Guided Tour**: Automated, sequential 3D fly-over tour across Ethiopia's major cultural and geographic highlights with `Prev`, `Pause/Resume`, `Next`, and progress controls.
- **Relief & Rift Valley Overlays**: Exaggerate 3D plateau elevation differences or highlight the Great East African Rift Valley corridor.
- **Instant `/` Search**: Client-side ranked search across regions, 112 zones, landmarks, peoples, and cultural keywords.
- **60fps Mobile-First WebGL & SEO**: On-demand coalesced rendering, software-GL detection, adaptive touch pick spheres, collapsible mobile bottom sheet, Schema.org JSON-LD, `robots.txt`, `sitemap.xml`, and `llms.txt`.

## Tech Stack

- **Frontend**: React 19, TypeScript 7 (`strict: true`), Tailwind CSS v4
- **3D Rendering**: Three.js (`OrbitControls`, `RoomEnvironment`, `ExtrudeGeometry`, custom raycasting & projected symbol badges)
- **Icons**: Lucide React + custom SVG landmark iconography
- **Build, CI & Quality**: Vite 8, Oxlint (`typescript` + `react` + `vitest` plugins), Vitest, GitHub Actions CI

## Getting Started

```bash
npm install
npm run dev
```

## Verification Scripts

```bash
npm run typecheck   # Strict TypeScript checking (tsc --noEmit)
npm run lint        # Typecheck + Oxlint rules across src/
npm run test        # Unit tests with Vitest
npm run build       # Production bundle via Vite
```

GitHub Actions automatically runs `npm run lint`, `npm test`, and `npm run build` on every `push` and `pull_request`.

## Author

**Micheal Ataklt**  
- Email: [matakltm.code@gmail.com](mailto:matakltm.code@gmail.com)  
- Phone: `+251 913 833 334` (`0913833334`)  
- GitHub: [github.com/matakltm-code/ethiopia-3d-visualizer](https://github.com/matakltm-code/ethiopia-3d-visualizer)

# Nexus 12

Bilingual (English / Albanian) website for the Nexus 12 building in Tirana, with an
interactive floor selector. Two pages: the building (`/`) and the offices, residences,
shops and parking inside it (`/urban-life`). Built with React, Vite, Tailwind CSS and Framer Motion.

Prices, areas, availability and contact details are placeholders.

## Run it

```
npm install
npm run dev
```

`npm run build` creates the production site in `dist`. `npm run check:i18n` checks
that both languages have the same texts. `npm run build:pages` builds for the site's
address on GitHub Pages.

## Where to change things

| What | File |
| --- | --- |
| Floors, prices, availability | `src/data/floorsData.js` |
| Areas, types and the source of every plan | `src/data/nexus12Manifest.js` |
| Colours and furniture of the 3D models | `src/components/viewer/style.js`, `furniture.js` |
| Pictures of a space | `src/assets/renders/<space>/<view>.webp` |
| Shop units | `src/data/shopUnits.js` |
| Contact details, map position | `src/data/contact.js` |
| Look of the map | `src/components/location/mapStyle.js` |
| All texts (EN / SQ) | `src/i18n/translations.js` |
| Pages and menu links | `src/data/navigation.js` |
| Photos of the Urban Life page | `src/data/urbanLifeMedia.js` |
| Photos | `src/assets/images` |
| Where form inquiries are sent | `.env` (see `.env.example`) |

## Plans in 2D and 3D

Every apartment, office, shop and the gym has a drawing with all its measurements, a table of
sizes and a furnished 3D model, all made from the measurements in `src/data/plans`. No code changes when a plan or a picture.

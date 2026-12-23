# Nexus 12

Bilingual (English / Albanian) website for the Nexus 12 building in Tirana, with an
interactive floor selector. Built with React, Vite, Tailwind CSS and Framer Motion.

Prices, areas, availability and contact details are placeholders.

## Run it

```
npm install
npm run dev
```

`npm run build` creates the production site in `dist`. `npm run check:i18n` checks
that both languages have the same texts.

## Where to change things

| What | File |
| --- | --- |
| Floors, prices, areas, availability | `src/data/floorsData.js` |
| Shop units | `src/data/shopUnits.js` |
| Contact details and map | `src/data/contact.js` |
| All texts (EN / SQ) | `src/i18n/translations.js` |
| Photos | `src/assets/images` |
| Where form inquiries are sent | `.env` (see `.env.example`) |

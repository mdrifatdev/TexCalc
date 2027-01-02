# TexCalc — Textile Engineering Calculator

## Overview
A production-ready bilingual (Bangla/English) textile engineering calculator built with Next.js App Router, React, and Tailwind CSS v4. It ships 71 calculators across 12 categories, a 249-term offline glossary, calculation history, favorites, installable PWA support and an offline service worker.

## Tech Stack
- **Next.js 16** + **React 19** (static export)
- **Capacitor 7** (offline Android app packaging)
- **Tailwind CSS v4** (configured via `src/index.css` `@theme` block)
- **Next.js App Router** (`app/`), static export to `out/`
- **Lucide React** (icons only)
- **Google Fonts — Sora**
- **Node test runner** for the regression suite

## Architecture

### Core / data
- `src/core/calculators.js` — authoritative registry of all 71 calculators + 12 categories, search, popular/related links, `tryCompute`.
- `src/core/formulas.js` — formula library ported from Flutter v1.0.33.
- `src/core/costing.js` — SMV, CM, FOB and fabric consumption engine.
- `src/core/aql.js` — AQL sampling tables (ISO 2859-1, G1/G2/G3).
- `src/core/validation.js` — field validation, integer/signed-number helpers.
- `src/core/kbTerms.js` + `src/core/kb-terms.js` — 249-term bilingual glossary.

### Contexts & utilities
- `src/context/ThemeContext.jsx` — dark/light mode, `localStorage` key `texcalc-theme`
- `src/context/LangContext.jsx` — Bangla/English i18n, `localStorage` key `texcalc-lang`, default `bn`
- `src/context/AppContext.jsx` — history (last 10) + favorites in `localStorage`
- `src/utils/lang.js` — all UI strings as `translations.bn` / `translations.en`
- `src/utils/seo.js` — canonical URL, Open Graph and Twitter metadata helpers
- `src/utils/feedback.js` — prefilled feedback mailto with English fallback

### Routes (`app/`)
- `/` — home: search, categories, popular, favorites, history
- `/calc/:id` — canonical calculator page (71 calculators)
- `/:category` and `/:category/:tab` — category and legacy calculator URLs
- `/category/:id` — legacy category deep link (canonical points to `/:category/`)
- `/cost-sheet`, `/smv-ops` — FOB cost sheet and SMV operation breakdown
- `/knowledge` — offline glossary
- `/intro` — 3-slide onboarding
- `/sitemap.xml`, `/robots.txt` — generated SEO routes

### PWA / offline
- `public/manifest.webmanifest` + `public/icons/*` + `public/og-image.png` (regenerate with `node scripts/generate-pwa-assets.mjs`)
- `scripts/generate-sw.mjs` — post-build service worker that precaches the whole export and mirrors `sw.js` into `.vercel/output/static` on Vercel
- `src/components/ServiceWorkerRegister.jsx` — registers the SW and checks for updates on every load

### Tests
- `tests/audit.test.mjs` — Node regression suite covering Flutter-pinned values, all 71 calculators, validation, costing, search, KB links, sitemap, robots and PWA assets.

## Development
- Dev server: `npm run dev` → port 5000
- Tests: `npm test`
- Lint: `npm run lint`
- Build: `npm run build` → `out/` (+ `sw.js`)
- Android sync: `npm run android:sync` / `npm run android:build`

## Extensibility
- **New calculator**: add formula to `src/core/formulas.js` (or inline compute), add an entry to `src/core/calculators.js`, then optionally add a search alias and cross-links. Add tests in `tests/audit.test.mjs`.
- **New knowledge term**: extend `src/core/kb-terms.js` and link `relatedCalcId` to an existing calculator id.
- **Rebrand icons / OG image**: edit `scripts/generate-pwa-assets.mjs`, then rerun it.

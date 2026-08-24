# saka.ke — AI-powered Kenyan business directory (clickable prototype)

**Find it. Saka it. Anywhere in Kenya.**

A production-polished frontend prototype for *Directory Nama Saka.ke*: businesses across the
counties are discoverable through an interactive, clustered Leaflet map and structured filters,
and every listing carries a WhatsApp deep link, photo gallery, live "open now" hours and a
light/dark-aware monogram logo. No backend — the whole thing runs on a typed seed dataset shaped
exactly like the future API response.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # vitest — 37 tests over phone/hours/colour libs + dataset contract
npm run build    # production build
node scripts/qa-shots.mjs   # headless visual QA screenshots → .cache/qa/
```

## The three screens

| Screen | Route | Highlights |
| --- | --- | --- |
| Landing | `/#/` | clustered Kenya map (CARTO tiles), preview card on marker tap, hero search + Category/County/Town filters (towns depend on county), Featured row, Browse-by-Category grid, county coverage band |
| Results | `/#/results?category=&county=&town=&q=` | filters persist in the URL, free-text relevance ranking ("Best match"), grid/list toggle, sort options, empty state |
| Listing detail | `/#/listing/:slug` | tone-aware logo header, verified/featured badges, photo lightbox, WhatsApp CTA (only when `whatsapp && phone`), `tel:` link, open-now hours computed in `Africa/Nairobi`, single-pin map + directions, similar listings |

## Data model (future-API shaped)

`src/data/listings.js` exports 55 listings over 10 counties / 12 categories. Each listing:
`id, slug, name, category, county, town, address, phone, whatsapp, description, hours[7],
rating, reviews, price, tags, gallery[4-5], logo{initials,color}, lat, lng, featured, verified`.

`featured` / `verified` are the extensible monetisation flags — nothing is paid for in this
phase; they only drive placement and badges. Swapping seed data for the real Google Places
import + claim-flow enrichment later is a one-file change.

## Component map

`MapView` (Leaflet + markercluster, custom cluster bubbles & category dots) · `FilterBar`
(shared, controlled) · `ListingCard` (grid/list) · `ListingDetail` page · `GallerySection`
(grid + keyboard lightbox) · `WhatsAppButton` (wa.me deep link w/ prefilled Swahili greeting) ·
`BrandMark` (SVG monogram; tone flips via `readableTone()` against the surface it sits on,
measured from the DOM when no surface is passed) · `ClaimContext` (Phase-2 "claim" stub).

Libs with tests: `lib/phone.js` (07xx/01xx/020 → `254…` MSISDN, `wa.me`, `tel:`),
`lib/time.js` (overnight + 24h ranges, Nairobi timezone), `lib/color.js` (WCAG luminance),
`lib/search.js` (tokenised relevance scoring + filters + sorts).

## Design

Mobile-first, warm-paper neutrals with a deep-pine ink, *shamba* green, *jua* amber and
*udongo* clay; Bricolage Grotesque display + Instrument Sans UI. No flags-as-decoration —
Kenyan identity lives in the palette, copy voice ("karibu", "hakuna results") and the towns,
businesses and hours in the data.

## Out of scope (by design)

Auth/claim flow (stubbed with a "Phase 2" dialog), payments, Google Places integration,
admin/moderation. Routing uses `HashRouter` so deep links survive any static host/proxy.

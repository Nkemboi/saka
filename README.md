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
npm test         # vitest — 47 tests over phone/hours/colour/claims libs + dataset contract
npm run build    # production build
node scripts/qa-shots.mjs   # headless visual QA screenshots → .cache/qa/
```

## The screens

| Screen | Route | Highlights |
| --- | --- | --- |
| Landing | `/#/` | clustered Kenya map (CARTO tiles), preview card on marker tap, hero search + Category/County/Town filters (towns depend on county), Featured row, Browse-by-Category grid, county coverage band |
| Results | `/#/results?category=&county=&town=&q=` | filters persist in the URL, free-text relevance ranking ("Best match"), grid/list toggle, sort options, empty state |
| Listing detail | `/#/listing/:slug` | tone-aware logo header, verified/featured badges, photo lightbox, WhatsApp CTA (only when `whatsapp && phone`), `tel:` link, open-now hours computed in `Africa/Nairobi`, single-pin map + directions, similar listings |
| Claim wizard | `/#/claim` · `/#/claim/:slug` | pick business → mock phone-OTP verify (demo SMS bubble) → enrich (description, hours editor, photo picker w/ client-side downscale, logo colour) → submit for review |
| Owner dashboard | `/#/owner` | mock session, claim status (pending → verified via simulated review, auto-approves after 15 s), edit profile, unclaim, analytics teaser |

Claims persist to `localStorage` and merge over the seed through `DirectoryContext` — the same
shape a real backend response will slot into.

## Data model (future-API shaped)

`src/data/listings.js` exports the seed (55 listings over 10 counties / 12 categories) merged
with whatever the Places importer has written to `src/data/imported.listings.json`. Each
listing: `id, slug, source, name, category, county, town, address, phone, whatsapp,
description, hours[7], rating, reviews, price, tags, gallery[3-6], logo{initials,color}, lat,
lng, featured, verified` (imports add `placeId`).

`featured` / `verified` are the extensible monetisation flags — nothing is paid for in this
phase; they only drive placement and badges. Places imports start **unverified** — the badge
is earned through the claim flow.

### Google Places seed import

```bash
npm run import:places                                   # dry-run on the captured fixture
GOOGLE_PLACES_API_KEY=… npm run import:places -- --live # real Text Search, county×category matrix
```

`scripts/import-places.mjs` walks query batches, `src/lib/placesAdapter.js` maps the Places
shape onto the Saka schema (Google `periods` → Mon–Sun hours incl. 24 h & overnight, types +
name keywords → category, `international_phone_number` → MSISDN with WhatsApp only for mobile
numbers, photos → Places photo URLs with a key or the stock pool without), and
`src/lib/validate.js` — the same contract the vitest suite runs — vets every record before it
is written. Dropped records are reported with reasons.

## Component map

`MapView` (Leaflet + markercluster, custom cluster bubbles & category dots) · `FilterBar`
(shared, controlled) · `ListingCard` (grid/list) · `ListingDetail` page · `GallerySection`
(grid + keyboard lightbox) · `WhatsAppButton` (wa.me deep link w/ prefilled Swahili greeting) ·
`BrandMark` (SVG monogram; tone flips via `readableTone()` against the surface it sits on,
measured from the DOM when no surface is passed) · claim kit: `OtpStep`, `HoursEditor`,
`PhotoPicker` · `store/DirectoryContext` (seed + overlays + claims, localStorage-persisted).

Libs with tests: `lib/phone.js` (07xx/01xx/020 → `254…` MSISDN, `wa.me`, `tel:`),
`lib/time.js` (overnight + 24h ranges, Nairobi timezone), `lib/color.js` (WCAG luminance),
`lib/search.js` (tokenised relevance scoring + filters + sorts), `lib/claims.js`
(merge/settle/validate for the claim lifecycle), `lib/placesAdapter.js` + `lib/validate.js`
(Places→Saka mapping and the shared dataset contract).

## Design

Mobile-first, warm-paper neutrals with a deep-pine ink, *shamba* green, *jua* amber and
*udongo* clay; Bricolage Grotesque display + Instrument Sans UI. No flags-as-decoration —
Kenyan identity lives in the palette, copy voice ("karibu", "hakuna results") and the towns,
businesses and hours in the data.

## Out of scope (by design)

Payments, admin/moderation (the demo review queue stands in), real SMS. Live Places calls need
an API key — the pipeline dry-runs against the captured fixture until then. Routing uses
`HashRouter` so deep links survive any static host/proxy.

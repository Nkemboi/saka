# Saka.ke — path to live

Gap analysis between the clickable prototype and a production service.
Sizes are rough t-shirt estimates for a small team; nothing here is legal advice.

## What carries over (already de-risked)

- Design system, all screens & components (`MapView`, `FilterBar`, `ListingCard`,
  `GallerySection`, `WhatsAppButton`, `BrandMark`, claim kit, owner dashboard).
- The data contract: `src/lib/validate.js` *is* the future API schema; seed/imported listings
  already flow through one store (`DirectoryContext`) that a real API client can replace.
- Business logic with tests: phone/`wa.me` normalisation, Nairobi-timezone hours engine,
  luminance/contrast, search scoring, claim lifecycle, Places adapter (58 vitest cases).
- The claim-flow UX and the Places import mapping — both need real services behind them,
  not redesigns.

## 1 · Backend & data — the core build

| Item | Why | Size |
| --- | --- | --- |
| API service (Node + Postgres/PostGIS) | Listings, claims, sessions, uploads; server-side filtering & geo queries. Client-side filtering dies at 47-county scale. | L |
| Search service (Postgres tsvector or Meilisearch) | The current scorer is client-side; production needs ranked search + typo tolerance server-side. | M |
| Places import as a backend job | `scripts/import-places.mjs` becomes a scheduled job; needs an API key, budget (Places is per-call priced), `place_id` dedupe and refresh cycle. | M |
| Object storage for photos (S3/Cloudinary) | Owner uploads: virus-scan, resize/AVIF pipeline (client downscale exists), CDN delivery. `public/media` stock retires as owners enrich. | M |
| Pagination + caching | Results/map endpoints; HTTP cache headers; map cluster tiles precomputed per zoom if needed. | M |

## 2 · Identity & trust

| Item | Why | Size |
| --- | --- | --- |
| Real SMS OTP (Africa's Talking or Twilio) | Replaces the demo bubble; rate-limit + brute-force protection on verify. | S–M |
| Real sessions/tokens | Replace localStorage session; refresh tokens, revocation. | S |
| Admin/moderation dashboard | The simulated review queue becomes human review: claim documents (certificate of registration / ID), photo review, reported listings, takedowns. Explicitly absent from the prototype. | L |
| Verification policy | What earns the badge (business registration match, phone verification), published criteria, appeal path. | S (policy) |

## 3 · Web production concerns

| Item | Why | Size |
| --- | --- | --- |
| BrowserRouter + SSR/SSG (or prerender) | A directory lives on SEO; `HashRouter` was the prototype's zero-config choice and must go. Real URLs, meta/OG per listing, sitemap.xml. | M |
| Map tile licensing | CARTO/OSM free tiers are for development; commercial production needs a paid plan (CARTO/Mapbox) or self-hosted tiles. | S (cost) |
| Image/asset CDN + perf budget | Most Kenyan users on mid/low-end Android: bundle-split Leaflet, AVIF, lazy routes; keep JS lean. | M |
| Accessibility + device QA | Screen-reader pass on map/filters/lightbox; real-device lab. | M |
| Swahili copy pass (optional) | `lang` toggling; voice matches the brand. | S |

## 4 · Legal & compliance (Kenya)

- **Data Protection Act, 2019** — ODPC registration as data controller/processor; privacy
  policy; lawful basis for publishing owner phone numbers; consent in the claim flow.
- **Terms of service + listing dispute/takedown process** (owners contesting data,
  including Places-sourced unclaimed listings).
- **Advertising disclosure** once featured placement is paid — label paid placement.
- Cookie/consent notice; records of processing.

## 5 · Money (when monetisation switches on)

- M-Pesa via Daraja API (+ card via Pesapal/Paystack) for featured placement; invoices/KRA.
- Featured-slot rules engine + analytics event pipeline feeding the owner dashboard teaser.

## 6 · Ops & launch

- Domain `saka.ke` via a KENIC-accredited registrar; SSL; email (transactional SMS/sender IDs).
- CI on PRs (vitest + build already pass), staging env, secrets management, Sentry/monitoring,
  backups + DB migrations, uptime alerts.
- Content ops: category taxonomy ownership, county rollout plan (seed curated data per county
  before switching imports on).

## Suggested MVP slice — "Nairobi live"

1. API + DB + search (schema = `validate.js`) · 2. real OTP + sessions · 3. admin review queue
+ verification policy · 4. SSR/prerender + BrowserRouter + SEO basics · 5. uploads to object
storage · 6. DPA/ToS/takedown basics · 7. Places job with key for Nairobi + curated seed for 3
more counties · 8. CI/monitoring/domain.

Monetisation (M-Pesa, featured engine, analytics) is a **second** go-live, not the first —
launch trusted and free first, then switch revenue on.

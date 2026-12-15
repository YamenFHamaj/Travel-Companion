# Travel Companion frontend architecture

## Layers

- **Presentation:** `index.html`, `app.js`, `auth.js` render views and bind UI events.
- **Domain/intelligence:** `js/intelligence/` contains pure itinerary analysis, scoring, replanning and history rules.
- **Geographic/visual:** `js/geographic/` owns demo coordinates and Maps embed URLs; `js/visual/` owns map presentation/export.
- **Data access:** `js/repositories/trip-repository.js` is the sole trip-state repository.
- **Infrastructure:** `js/infrastructure/storage/` wraps browser storage. It can be replaced by an authenticated API adapter.
- **Services:** `js/services/` contains UI-independent trip helpers and is the intended place for future API-facing workflow services.
- **Export boundary:** `js/export/trip-export-service.js` creates a versioned JSON backup, CSV views, and a print document without depending on the DOM. The UI only owns download, file-picker and confirmation behavior.
- **Offline shell:** `manifest.json` and `service-worker.js` cache the first-party application shell after an online visit. Third-party map embeds are intentionally not cached.
- **Budget domain:** `js/budget/budget-service.js` owns schema migration, category and expense calculations, daily allocations, reserve handling, manual currency conversion, forecasts, and deterministic alerts. Rendering code never computes budget figures itself.
- **Estimate boundary:** `js/budget/budget-estimator.js` builds a versioned, provider-neutral request from itinerary data. It uses `window.TRAVEL_COMPANION_BUDGET_ENDPOINT` only when a future backend supplies it; browser code contains no Google or AI credentials.
- **Organizer domain:** `js/organizer/organizer-service.js` migrates the legacy checklist into structured preparation tasks and calculates readiness plus non-duplicating suggestions from local trip, booking, document, traveler, and emergency-contact data.

## Current data flow

`UI event → app workflow → domain rule/manager → TripRepository.save → LocalStorageAdapter`

At startup, the repository loads compatible local state, then the migration block in `app.js` fills optional fields without deleting existing trip data.

For import, the UI reads a selected JSON file, validates its explicit schema version, and adds a new trip with a new local ID. It never overwrites the active trip. CSV and printable exports contain only the locally stored trip data.

The budget migration upgrades legacy `budget`, `spent`, and `expenses` fields in place into `trip.budgetData` while preserving the older `trip.expenses` compatibility view. Actual payments, planned items, and manual estimates remain distinct. The scoring engine consumes the budget summary and alerts, avoiding a separate duplicate budget calculation.

## Itinerary sync

`js/services/itinerary-sync-service.js` keeps `trip.stops` in step with `GET/PUT /api/v1/trips/{id}/itinerary` for trips that have a `serverId` while the user is signed in. Every `save()` schedules a debounced (800 ms) whole-itinerary upload when the itinerary fingerprint changed; the request carries `expectedVersion`, and a `409` opens a dialog to load the server copy or overwrite it. localStorage remains the first write, so offline edits stay on the device (`itineraryDirty`) and are retried on the next save or when the browser comes back online. Stops planned before sync existed are uploaded once, the first time the trip loads while the server copy is empty. Stop fields the API does not model travel in `extras` unchanged. Local-only trips and imported copies (their `serverId` is cleared) never sync.

## Smart starter plan

The planner's "Generate" button calls `GET /api/v1/places` for each destination (signed-in users only) and hands the results to `js/intelligence/smart-plan-generator.js`, a pure module. It gives each city consecutive days in route order, builds each day around one of the city's best unused places and fills it with nearby ones, makes arrival, transfer and departure days lighter, slows the pace for families, and adds lunch and dinner stops near the previous place without naming restaurants. Cities without place data, and signed-out users, get the generic suggestions. The previous itinerary is kept on the undo stack. Day tabs use the same day-to-city allocation.

Each stop's buttons (about the area, food, medical, kids, exchange) use its coordinates: they show restaurants, medical care, exchange offices or kids' places within 1.2 km from `GET /api/v1/places/nearby` (OpenStreetMap data stored by the API, with name, type, cuisine, opening hours, phone and website; no ratings), and fall back to Google Maps searches centred on the stop when the API has no data. Places the planner adds carry their Wikidata ID and, when found on the map, their OpenStreetMap element, shown as "verified" in About the area.

## Backend path

Replace `LocalStorageAdapter` with an HTTP-backed adapter and retain the `TripRepository.load/save` contract. Domain modules do not depend on DOM or storage, so feasibility, scoring and replanning can move unchanged to a backend service if needed.

## Prototype constraints

Map routes, local-guide chat, currency conversion and some recommendations are clearly marked demo data. No credentials, passwords, or live API claims are stored in localStorage.

Offline access is best-effort browser caching: the first visit and service-worker installation require a connection. Local edits continue to use localStorage while offline. Google Maps embeds and other external links remain online-only and are shown as unavailable rather than simulated when the browser is offline.

## Budget limitations in the prototype

- Currency conversion is only used when the traveler enters a manual rate; no live rates are claimed.
- Payer, participants, and split metadata are retained in the expense schema, but an automatic settlement screen is not yet included.
- Optimization alerts identify data-backed budget pressure. They do not invent discounted activities, external prices, or automatic itinerary changes.
- The itinerary estimate button creates clearly labelled deterministic **mock demo** figures until the backend endpoint is configured. Mock figures are for reviewing the UI only, never claim Google or market pricing, and never become actual payments.

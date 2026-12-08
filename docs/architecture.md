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

## Current data flow

`UI event → app workflow → domain rule/manager → TripRepository.save → LocalStorageAdapter`

At startup, the repository loads compatible local state, then the migration block in `app.js` fills optional fields without deleting existing trip data.

For import, the UI reads a selected JSON file, validates its explicit schema version, and adds a new trip with a new local ID. It never overwrites the active trip. CSV and printable exports contain only the locally stored trip data.

## Backend path

Replace `LocalStorageAdapter` with an HTTP-backed adapter and retain the `TripRepository.load/save` contract. Domain modules do not depend on DOM or storage, so feasibility, scoring and replanning can move unchanged to a backend service if needed.

## Prototype constraints

Map routes, local-guide chat, currency conversion and some recommendations are clearly marked demo data. No credentials, passwords, or live API claims are stored in localStorage.

Offline access is best-effort browser caching: the first visit and service-worker installation require a connection. Local edits continue to use localStorage while offline. Google Maps embeds and other external links remain online-only and are shown as unavailable rather than simulated when the browser is offline.

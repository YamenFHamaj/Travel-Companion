# Travel Companion frontend architecture

## Layers

- **Presentation:** `index.html`, `app.js`, `auth.js` render views and bind UI events.
- **Domain/intelligence:** `js/intelligence/` contains pure itinerary analysis, scoring, replanning and history rules.
- **Geographic/visual:** `js/geographic/` owns demo coordinates and Maps embed URLs; `js/visual/` owns map presentation/export.
- **Data access:** `js/repositories/trip-repository.js` is the sole trip-state repository.
- **Infrastructure:** `js/infrastructure/storage/` wraps browser storage. It can be replaced by an authenticated API adapter.
- **Services:** `js/services/` contains UI-independent trip helpers and is the intended place for future API-facing workflow services.

## Current data flow

`UI event → app workflow → domain rule/manager → TripRepository.save → LocalStorageAdapter`

At startup, the repository loads compatible local state, then the migration block in `app.js` fills optional fields without deleting existing trip data.

## Backend path

Replace `LocalStorageAdapter` with an HTTP-backed adapter and retain the `TripRepository.load/save` contract. Domain modules do not depend on DOM or storage, so feasibility, scoring and replanning can move unchanged to a backend service if needed.

## Prototype constraints

Map routes, local-guide chat, currency conversion and some recommendations are clearly marked demo data. No credentials, passwords, or live API claims are stored in localStorage.

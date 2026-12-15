const CACHE_NAME = 'travel-companion-v1.20.26';
const APP_SHELL = [
  './', './index.html', './app.js', './auth.js', './auth.css', './manifest.json', './assets/icons/app-icon.svg',
  './js/local-guide.js', './js/services/itinerary-sync-service.js', './js/geographic/demo-geographic-map-provider.js', './js/itinerary/itinerary-controller.js',
  './js/visual/treasure-map-exporter.js', './js/visual/antique-map-renderer.js', './js/shared/map-contracts.js',
  './js/intelligence/trip-scoring-engine.js', './js/intelligence/trip-analyzer.js', './js/intelligence/smart-replanning-engine.js',
  './js/intelligence/smart-plan-generator.js',
  './js/intelligence/itinerary-manager.js', './js/repositories/trip-repository.js', './js/infrastructure/storage/local-storage-adapter.js',
  './js/services/trip-service.js', './js/export/trip-export-service.js', './js/ui/icons.js',
  './js/budget/budget-service.js', './js/budget/budget-estimator.js', './js/organizer/organizer-service.js',
  './js/monetization/pricing-config.js', './js/monetization/trip-pass-service.js'
  , './js/i18n/i18n-core.js', './js/i18n/localization-api-client.js', './js/i18n/localization-cache.js', './js/i18n/bundled-resources.js', './js/i18n/language-manager.js', './js/i18n/locale-formatter.js'
];

self.addEventListener('install', event => event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('travel-companion-') && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim())));
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  const isAppCode = request.mode === 'navigate' || request.destination === 'script' || request.destination === 'style';
  if (isAppCode) {
    event.respondWith(fetch(request).then(response => {
      // Clone while the stream is still untouched. Deferring clone() until a
      // cache callback races with the browser consuming the response body.
      const cacheCopy = response.ok ? response.clone() : null;
      if (cacheCopy) caches.open(CACHE_NAME).then(cache => cache.put(request, cacheCopy));
      return response;
    }).catch(() => caches.match(request).then(cached => cached || (request.mode === 'navigate' ? caches.match('./index.html') : undefined))));
    return;
  }
  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
    const cacheCopy = response.ok && request.destination === 'image' ? response.clone() : null;
    if (cacheCopy) caches.open(CACHE_NAME).then(cache => cache.put(request, cacheCopy));
    return response;
  })));
});

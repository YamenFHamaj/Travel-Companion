const CACHE_NAME = 'travel-companion-v1.19.7';
const APP_SHELL = [
  './', './index.html', './app.js', './auth.js', './auth.css', './manifest.json', './assets/icons/app-icon.svg',
  './js/local-guide.js', './js/geographic/demo-geographic-map-provider.js', './js/itinerary/itinerary-controller.js',
  './js/visual/treasure-map-exporter.js', './js/visual/antique-map-renderer.js', './js/shared/map-contracts.js',
  './js/intelligence/trip-scoring-engine.js', './js/intelligence/trip-analyzer.js', './js/intelligence/smart-replanning-engine.js',
  './js/intelligence/itinerary-manager.js', './js/repositories/trip-repository.js', './js/infrastructure/storage/local-storage-adapter.js',
  './js/services/trip-service.js', './js/export/trip-export-service.js', './js/ui/icons.js',
  './js/budget/budget-service.js', './js/budget/budget-estimator.js', './js/organizer/organizer-service.js',
  './js/monetization/pricing-config.js', './js/monetization/trip-pass-service.js'
];

self.addEventListener('install', event => event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('travel-companion-') && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim())));
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
    if (response.ok && (request.destination === 'script' || request.destination === 'style' || request.destination === 'document' || request.destination === 'image')) caches.open(CACHE_NAME).then(cache => cache.put(request, response.clone()));
    return response;
  }).catch(() => request.mode === 'navigate' ? caches.match('./index.html') : cached)));
});

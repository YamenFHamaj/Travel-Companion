/**
 * Itinerary sync boundary: maps `trip.stops` ({dayIndex: Stop[]}) to the API itinerary model and keeps
 * the server copy in step with local edits. No DOM access; the network call and UI callbacks are injected.
 */

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
// Local stop field → API field. Everything else travels in `extras` and comes back unchanged.
const TEXT_FIELDS = {name:'name', detail:'detail', description:'description', length:'durationText', icon:'icon', mapQuery:'mapQuery', travelFromPrevious:'travelFromPrevious'};
const isPlainObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const finite = value => typeof value === 'number' && Number.isFinite(value);

export function stopToApi(stop = {}) {
  const extras = {};
  const result = {name:'', time:null, detail:null, description:null, durationText:null, icon:null, cost:null, latitude:null, longitude:null, mapQuery:null, travelFromPrevious:null, isOvernight:false, isLocked:false, extras:null};
  for (const [key, value] of Object.entries(stop)) {
    if (value === undefined) continue;
    if (key in TEXT_FIELDS && typeof value === 'string') result[TEXT_FIELDS[key]] = value;
    else if (key === 'time' && typeof value === 'string' && TIME_PATTERN.test(value)) result.time = value;
    else if (key === 'cost' && finite(value) && value >= 0) result.cost = value;
    else if (key === 'latitude' && finite(value) && value >= -90 && value <= 90) result.latitude = value;
    else if (key === 'longitude' && finite(value) && value >= -180 && value <= 180) result.longitude = value;
    else if (key === 'stay' && typeof value === 'boolean') result.isOvernight = value;
    else if (key === 'locked' && typeof value === 'boolean') result.isLocked = value;
    else extras[key] = value; // unknown fields, or known fields the API would reject (e.g. a non HH:mm time)
  }
  if (!result.name.trim()) { if ('name' in extras) delete extras.name; result.name = String(stop.name ?? '').trim() || '—'; }
  result.extras = Object.keys(extras).length ? extras : null;
  return result;
}

export function stopFromApi(model = {}) {
  const stop = isPlainObject(model.extras) ? {...model.extras} : {};
  stop.name = model.name;
  for (const [local, api] of Object.entries(TEXT_FIELDS)) if (local !== 'name' && model[api] != null) stop[local] = model[api];
  for (const key of ['time', 'cost', 'latitude', 'longitude']) if (model[key] != null) stop[key] = model[key];
  if (model.isOvernight) stop.stay = true;
  if (model.isLocked) stop.locked = true;
  return stop;
}

/** Days with at least one stop, ordered by day index. Non-numeric keys are ignored. */
export function stopsToApiDays(stops = {}) {
  return Object.entries(isPlainObject(stops) ? stops : {})
    .map(([key, list]) => [Number(key), list])
    .filter(([day, list]) => Number.isInteger(day) && day >= 0 && Array.isArray(list) && list.length)
    .sort(([a], [b]) => a - b)
    .map(([dayIndex, list]) => ({dayIndex, stops: list.map(stopToApi)}));
}

export function stopsFromApiDays(days = []) {
  return Object.fromEntries((days || []).filter(day => day?.stops?.length).map(day => [String(day.dayIndex), day.stops.map(stopFromApi)]));
}

/** Short, stable fingerprint of what would be sent to the API (empty days do not count as changes). */
export function itineraryFingerprint(stops) {
  const text = JSON.stringify(stopsToApiDays(stops));
  let hash = 5381;
  for (let index = 0; index < text.length; index += 1) hash = ((hash * 33) ^ text.charCodeAt(index)) >>> 0;
  return `${text.length}:${hash.toString(36)}`;
}

/**
 * Coordinates GET/PUT /trips/{id}/itinerary.
 * `request(path, {method, body})` must resolve to {status, body} and reject only on network failure.
 * `findTrip(serverId)` returns the trip object the app currently holds; the app may replace trip objects while a request is in flight.
 * `onChange(trip, {stopsReplaced})` fires after sync state changes; stopsReplaced means the server copy replaced local stops.
 * Sync state lives on the trip object so it survives reloads: itineraryVersion, itinerarySyncedFingerprint, itineraryDirty.
 */
export class ItinerarySyncService {
  constructor({request, findTrip = () => null, canSync = () => true, onConflict = () => {}, onStatus = () => {}, onChange = () => {}, debounceMs = 800, setTimer = (callback, ms) => setTimeout(callback, ms), clearTimer = id => clearTimeout(id)} = {}) {
    Object.assign(this, {request, findTrip, canSync, onConflict, onStatus, onChange, debounceMs, setTimer, clearTimer});
    this.timers = new Map();
    this.inFlight = new Map();
    this.unavailable = new Set(); // trips whose itinerary endpoint answered 404 this session
    this.loading = new Set();
  }

  syncable(trip) { return Boolean(trip?.serverId) && !this.unavailable.has(trip.serverId) && this.canSync(); }

  /** Loads the server itinerary for a trip, uploading local stops once when the server has none. */
  async load(trip) {
    if (!this.syncable(trip)) return 'skipped';
    return this.#exclusive(trip, async () => {
      let response;
      try { response = await this.request(`trips/${trip.serverId}/itinerary`, {method:'GET'}); }
      catch { this.onStatus('offline', trip); return 'offline'; }
      if (response.status === 404) { this.unavailable.add(trip.serverId); return 'unavailable'; }
      if (response.status !== 200) { this.onStatus('error', trip); return 'error'; }
      const server = response.body;
      const localFingerprint = itineraryFingerprint(trip.stops);
      const serverHasStops = (server.days || []).some(day => day.stops?.length);
      // Never synced: any local stops count as unsent edits, so they are not silently replaced.
      const localChanged = trip.itineraryDirty || (trip.itinerarySyncedFingerprint === undefined
        ? stopsToApiDays(trip.stops).length > 0
        : trip.itinerarySyncedFingerprint !== localFingerprint);
      if (!serverHasStops && stopsToApiDays(trip.stops).length) { // first upload of a trip planned before sync existed
        trip.itineraryVersion = server.version;
        return this.#put(trip);
      }
      if (localChanged && trip.itineraryVersion === server.version) return this.#put(trip); // offline edits, nobody else changed it
      if (localChanged && localFingerprint !== itineraryFingerprint(stopsFromApiDays(server.days))) {
        this.onConflict(trip, server.version);
        return 'conflict';
      }
      this.#applyServer(trip, server);
      return 'loaded';
    });
  }

  /** Called after every local save: schedules a debounced upload when the itinerary changed. */
  schedule(trip) {
    if (!this.syncable(trip)) return false;
    if (trip.itineraryVersion === undefined) {
      if (!this.loading.has(trip.serverId)) { this.loading.add(trip.serverId); void this.load(trip).finally(() => this.loading.delete(trip.serverId)); }
      return true;
    }
    if (!trip.itineraryDirty && trip.itinerarySyncedFingerprint === itineraryFingerprint(trip.stops)) return false;
    trip.itineraryDirty = true;
    this.clearTimer(this.timers.get(trip.serverId));
    this.timers.set(trip.serverId, this.setTimer(() => { this.timers.delete(trip.serverId); void this.push(trip); }, this.debounceMs));
    return true;
  }

  push(trip) {
    if (!this.syncable(trip)) return Promise.resolve('skipped');
    return this.#exclusive(trip, () => {
      const current = this.#current(trip);
      // Another request (e.g. the initial load) may already have sent this exact itinerary.
      if (!current.itineraryDirty && current.itinerarySyncedFingerprint === itineraryFingerprint(current.stops)) return 'unchanged';
      return this.#put(current);
    });
  }

  /** Retries every trip with unsent edits (e.g. when the browser comes back online). */
  flush(trips = []) { return Promise.all(trips.filter(trip => trip?.itineraryDirty).map(trip => this.push(trip))); }

  /** choice: 'server' discards local edits; 'mine' overwrites the server copy. */
  async resolveConflict(trip, choice, currentVersion) {
    if (choice === 'mine') { trip.itineraryVersion = currentVersion; trip.itineraryDirty = true; return this.push(trip); }
    trip.itineraryDirty = false;
    trip.itinerarySyncedFingerprint = undefined;
    trip.itineraryVersion = currentVersion;
    return this.#exclusive(trip, async () => {
      let response;
      try { response = await this.request(`trips/${trip.serverId}/itinerary`, {method:'GET'}); }
      catch { this.onStatus('offline', trip); return 'offline'; }
      if (response.status !== 200) { this.onStatus('error', trip); return 'error'; }
      this.#applyServer(trip, response.body);
      return 'loaded';
    });
  }

  async #put(trip) {
    const fingerprint = itineraryFingerprint(trip.stops);
    let response;
    try {
      response = await this.request(`trips/${trip.serverId}/itinerary`, {method:'PUT', body:{expectedVersion: trip.itineraryVersion ?? 0, days: stopsToApiDays(trip.stops)}});
    } catch { trip.itineraryDirty = true; this.onStatus('offline', trip); return 'offline'; }
    if (response.status === 200) {
      for (const target of this.#targets(trip)) {
        target.itineraryVersion = response.body.version;
        target.itinerarySyncedFingerprint = fingerprint;
        // Edits made while the request was in flight still need sending.
        target.itineraryDirty = itineraryFingerprint(target.stops) !== fingerprint;
      }
      const current = this.#current(trip);
      this.onChange(current, {stopsReplaced:false});
      this.onStatus('synced', current);
      if (current.itineraryDirty) this.schedule(current);
      return 'synced';
    }
    if (response.status === 409) { trip.itineraryDirty = true; this.onConflict(trip, response.body?.currentVersion); return 'conflict'; }
    if (response.status === 404) { this.unavailable.add(trip.serverId); return 'unavailable'; }
    trip.itineraryDirty = true;
    this.onStatus(response.status === 400 ? 'rejected' : 'error', trip);
    return response.status === 400 ? 'rejected' : 'error';
  }

  #applyServer(trip, server) {
    for (const target of this.#targets(trip)) {
      target.stops = stopsFromApiDays(server.days);
      target.itineraryVersion = server.version;
      target.itinerarySyncedFingerprint = itineraryFingerprint(target.stops);
      target.itineraryDirty = false;
    }
    this.onChange(this.#current(trip), {stopsReplaced:true});
  }

  #current(trip) { return this.findTrip(trip.serverId) || trip; }
  #targets(trip) { return [...new Set([trip, this.#current(trip)])]; }

  // One request per trip at a time, so a slow PUT cannot be overtaken by the next one.
  #exclusive(trip, work) {
    const previous = this.inFlight.get(trip.serverId) || Promise.resolve();
    const next = previous.catch(() => {}).then(work);
    this.inFlight.set(trip.serverId, next);
    return next.finally(() => { if (this.inFlight.get(trip.serverId) === next) this.inFlight.delete(trip.serverId); });
  }
}

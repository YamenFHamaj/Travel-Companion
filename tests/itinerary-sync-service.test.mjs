import test from 'node:test';
import assert from 'node:assert/strict';
import { ItinerarySyncService, itineraryFingerprint, stopFromApi, stopToApi, stopsFromApiDays, stopsToApiDays } from '../js/services/itinerary-sync-service.js';

const garni = {time:'09:30', name:'Garni Temple', detail:'Temple', length:'2 hours', icon:'🏛️', cost:12.5, latitude:40.112, longitude:44.73, mapQuery:'Garni Temple', travelFromPrevious:'45 min by car', stay:true, locked:true, foodGuide:'Try lavash', photo:'https://example.com/garni.jpg'};

test('stop round trip keeps every field, including ones the API does not model', () => {
  const api = stopToApi(garni);
  assert.equal(api.durationText, '2 hours');
  assert.equal(api.isOvernight, true);
  assert.equal(api.isLocked, true);
  assert.deepEqual(api.extras, {foodGuide:'Try lavash', photo:'https://example.com/garni.jpg'});
  assert.deepEqual(stopFromApi(api), garni);
});

test('values the API would reject travel in extras instead of failing the save', () => {
  const api = stopToApi({name:'Lunch', time:'١٢:٠٠', cost:-5, latitude:120});
  assert.equal(api.time, null);
  assert.equal(api.cost, null);
  assert.equal(api.latitude, null);
  assert.deepEqual(api.extras, {time:'١٢:٠٠', cost:-5, latitude:120});
  assert.deepEqual(stopFromApi(api), {name:'Lunch', time:'١٢:٠٠', cost:-5, latitude:120});
});

test('days map to ordered API days and back, ignoring empty days and bad keys', () => {
  const stops = {2:[{name:'Sevan'}], 0:[{name:'Republic Square'}], 1:[], notADay:[{name:'x'}]};
  const days = stopsToApiDays(stops);
  assert.deepEqual(days.map(day => day.dayIndex), [0, 2]);
  assert.deepEqual(stopsFromApiDays(days), {0:[{name:'Republic Square'}], 2:[{name:'Sevan'}]});
  assert.equal(itineraryFingerprint(stops), itineraryFingerprint({0:[{name:'Republic Square'}], 2:[{name:'Sevan'}]}));
  assert.notEqual(itineraryFingerprint(stops), itineraryFingerprint({0:[{name:'Sevan'}]}));
});

const fakeApi = (handlers) => {
  const calls = [];
  const request = async (path, options) => { calls.push({path, ...options}); return handlers[options.method](options); };
  return {calls, request};
};
const immediate = {setTimer: callback => { callback(); return 1; }, clearTimer: () => {}};

test('uploads local stops the first time when the server itinerary is empty', async () => {
  const api = fakeApi({GET: () => ({status:200, body:{version:0, days:[]}}), PUT: ({body}) => ({status:200, body:{version:body.expectedVersion + 1, days:body.days}})});
  const trip = {serverId:'t1', stops:{0:[{name:'Garni'}]}};
  const service = new ItinerarySyncService({request: api.request, ...immediate});
  assert.equal(await service.load(trip), 'synced');
  assert.equal(trip.itineraryVersion, 1);
  assert.equal(trip.itineraryDirty, false);
  assert.equal(api.calls[1].body.expectedVersion, 0);
});

test('loads the server copy when nothing changed locally', async () => {
  const api = fakeApi({GET: () => ({status:200, body:{version:4, days:[{dayIndex:1, stops:[stopToApi({name:'Sevan'})]}]}})});
  const trip = {serverId:'t1', stops:{}};
  await new ItinerarySyncService({request: api.request}).load(trip);
  assert.deepEqual(trip.stops, {1:[{name:'Sevan'}]});
  assert.equal(trip.itineraryVersion, 4);
});

test('never silently replaces unsynced local stops that differ from the server', async () => {
  const api = fakeApi({GET: () => ({status:200, body:{version:2, days:[{dayIndex:0, stops:[stopToApi({name:'Sevan'})]}]}})});
  const conflicts = [];
  const trip = {serverId:'t1', stops:{0:[{name:'Garni'}]}};
  const result = await new ItinerarySyncService({request: api.request, onConflict: (item, version) => conflicts.push(version)}).load(trip);
  assert.equal(result, 'conflict');
  assert.deepEqual(conflicts, [2]);
  assert.deepEqual(trip.stops, {0:[{name:'Garni'}]});
});

test('schedule sends only real changes, and a 409 raises a conflict', async () => {
  let putStatus = 200;
  const api = fakeApi({PUT: ({body}) => putStatus === 200 ? {status:200, body:{version:body.expectedVersion + 1}} : {status:409, body:{currentVersion:7}}});
  const conflicts = [];
  const trip = {serverId:'t1', stops:{0:[{name:'Garni'}]}, itineraryVersion:3};
  const service = new ItinerarySyncService({request: api.request, onConflict: (item, version) => conflicts.push(version), ...immediate});
  service.schedule(trip);
  await service.inFlight.get('t1');
  assert.equal(trip.itineraryVersion, 4);
  assert.equal(service.schedule(trip), false, 'unchanged itinerary is not re-sent');

  trip.stops[0].push({name:'Geghard'});
  putStatus = 409;
  service.schedule(trip);
  await service.inFlight.get('t1');
  assert.deepEqual(conflicts, [7]);
  assert.equal(trip.itineraryDirty, true);
  assert.equal(api.calls.length, 2);
});

test('network failures keep the edit dirty for a later flush; a 404 stops syncing that trip', async () => {
  let online = false;
  const api = fakeApi({PUT: ({body}) => { if (!online) throw new TypeError('Failed to fetch'); return {status:200, body:{version:body.expectedVersion + 1}}; }});
  const statuses = [];
  const trip = {serverId:'t1', stops:{0:[{name:'Garni'}]}, itineraryVersion:0};
  const service = new ItinerarySyncService({request: api.request, onStatus: status => statuses.push(status), ...immediate});
  assert.equal(await service.push(trip), 'offline');
  assert.equal(trip.itineraryDirty, true);
  online = true;
  await service.flush([trip, {serverId:'t2', itineraryDirty:false}]);
  assert.equal(trip.itineraryDirty, false);
  assert.deepEqual(statuses, ['offline', 'synced']);

  const missing = fakeApi({GET: () => ({status:404})});
  const gone = {serverId:'t9', stops:{}};
  const missingService = new ItinerarySyncService({request: missing.request});
  assert.equal(await missingService.load(gone), 'unavailable');
  assert.equal(missingService.schedule(gone), false);
});

test('trips without a server id or while signed out are never synced', async () => {
  const api = fakeApi({GET: () => { throw new Error('should not be called'); }});
  assert.equal(await new ItinerarySyncService({request: api.request}).load({stops:{0:[{name:'x'}]}}), 'skipped');
  assert.equal(await new ItinerarySyncService({request: api.request, canSync: () => false}).load({serverId:'t1', stops:{}}), 'skipped');
  assert.equal(api.calls.length, 0);
});

test('resolving a conflict with "mine" overwrites using the current version', async () => {
  const api = fakeApi({PUT: ({body}) => ({status:200, body:{version:body.expectedVersion + 1}})});
  const trip = {serverId:'t1', stops:{0:[{name:'Garni'}]}, itineraryVersion:1, itineraryDirty:true};
  await new ItinerarySyncService({request: api.request}).resolveConflict(trip, 'mine', 5);
  assert.equal(api.calls[0].body.expectedVersion, 5);
  assert.equal(trip.itineraryVersion, 6);
});

test('default timers work when called through the service (debounced upload)', async () => {
  const api = fakeApi({PUT: ({body}) => ({status:200, body:{version:body.expectedVersion + 1}})});
  const trip = {serverId:'t1', stops:{0:[{name:'Garni'}]}, itineraryVersion:0};
  const service = new ItinerarySyncService({request: api.request, debounceMs: 5});
  assert.equal(service.schedule(trip), true);
  assert.equal(service.schedule(trip), true, 'a second edit restarts the debounce');
  await new Promise(resolve => setTimeout(resolve, 40));
  await service.inFlight.get('t1');
  assert.equal(api.calls.length, 1);
  assert.equal(trip.itineraryVersion, 1);
});

test('a scheduled upload is skipped when another request already sent the same itinerary', async () => {
  const api = fakeApi({GET: () => ({status:200, body:{version:1, days:[]}}), PUT: ({body}) => ({status:200, body:{version:body.expectedVersion + 1}})});
  let fire;
  const trip = {serverId:'t1', stops:{0:[{name:'Garni'}]}, itineraryVersion:1, itinerarySyncedFingerprint:'stale'};
  const service = new ItinerarySyncService({request: api.request, setTimer: callback => { fire = callback; return 1; }, clearTimer: () => {}});
  service.schedule(trip);           // debounced upload pending
  await service.load(trip);         // initial load uploads first
  fire(); await service.inFlight.get('t1');
  assert.equal(api.calls.filter(call => call.method === 'PUT').length, 1);
});

test('sync results land on the trip object the app currently holds', async () => {
  const api = fakeApi({PUT: ({body}) => ({status:200, body:{version:body.expectedVersion + 1}})});
  const original = {serverId:'t1', stops:{0:[{name:'Garni'}]}, itineraryVersion:0, itineraryDirty:true};
  const state = {trips:[original]};
  const service = new ItinerarySyncService({request: async (...args) => { state.trips = [{...original}]; return api.request(...args); }, findTrip: id => state.trips.find(item => item.serverId === id)});
  await service.push(original);
  assert.equal(state.trips[0].itineraryVersion, 1);
  assert.equal(state.trips[0].itineraryDirty, false);
});

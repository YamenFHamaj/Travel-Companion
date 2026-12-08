import test from 'node:test';
import assert from 'node:assert/strict';
import { createTripExport, expensesCsv, itineraryCsv, validateTripImport } from '../js/export/trip-export-service.js';

const trip = { id:'demo', name:'Armenia', days:2, currency:'USD', stops:{0:[{time:'09:00',name:'Republic Square',detail:'Yerevan',travelFromPrevious:'Start'}],1:[{time:'10:00',name:'Garni, Temple',stay:true}]}, expenses:[{name:'Coffee, breakfast',amount:8}] };

test('trip JSON export validates and preserves a separate copy', () => {
  const exported = createTripExport(trip, '2026-01-01T00:00:00.000Z');
  const imported = validateTripImport(exported);
  assert.equal(exported.schemaVersion, '1.0.0');
  assert.equal(imported.name, 'Armenia');
  imported.name = 'Changed';
  assert.equal(trip.name, 'Armenia');
});

test('CSV exports escape commas and include itinerary rows', () => {
  const itinerary = itineraryCsv(trip);
  assert.match(itinerary, /"Garni, Temple"/);
  assert.match(itinerary, /"Republic Square"/);
  assert.match(expensesCsv(trip), /"Coffee, breakfast"/);
});

test('trip import rejects malformed or incompatible payloads', () => {
  assert.throws(() => validateTripImport({schemaVersion:'9.0.0',trip}), /UNSUPPORTED_SCHEMA/);
  assert.throws(() => validateTripImport({schemaVersion:'1.0.0',trip:{name:'',days:1,stops:{}}}), /INVALID_TRIP/);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { allocateDays, buildSmartPlan, distanceKm, formatDuration, minutesText, scorePlace, travelEstimate } from '../js/intelligence/smart-plan-generator.js';

const place = (externalId, category, popularity, latitude, longitude, arabicName = null) => ({externalId, source: 'wikidata', englishName: `Place ${externalId}`, arabicName, category, popularity, latitude, longitude});
// A compact city: places within a few kilometres of the centre (40.18, 44.51).
const yerevan = {latitude: 40.18, longitude: 44.51, places: [
  place('Q1', 'Museum', 48, 40.192, 44.521, 'ماتناداران'),
  place('Q2', 'Square', 39, 40.177, 44.512, 'ساحة الجمهورية'),
  place('Q3', 'Landmark', 38, 40.195, 44.524),
  place('Q4', 'Museum', 37, 40.178, 44.514),
  place('Q5', 'Religious', 27, 40.172, 44.519),
  place('Q6', 'Park', 19, 40.180, 44.503),
  place('Q7', 'Family', 25, 40.168, 44.585),
  place('Q8', 'Shopping', 12, 40.176, 44.517),
  place('Q9', 'Historic', 41, 40.141, 44.536),
  place('Q10', 'Religious', 20, 40.183, 44.507),
  place('Q11', 'Museum', 18, 40.186, 44.516),
  place('Q12', 'Park', 22, 40.175, 44.505)
]};
const tbilisi = {latitude: 41.694, longitude: 44.834, places: [
  place('T1', 'Religious', 36, 41.697, 44.817),
  place('T2', 'Historic', 29, 41.688, 44.809),
  place('T3', 'Museum', 26, 41.696, 44.801)
]};
const data = {Yerevan: yerevan, Tbilisi: tbilisi};
const placesFor = destination => data[destination.city] || null;
const fallback = destination => [{time: '09:00', name: `Explore central ${destination.city}`, icon: '📍'}];
const toMinutes = time => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));

test('days are split into contiguous city blocks in route order', () => {
  const plan = allocateDays(5, [{city: 'A'}, {city: 'B'}]);
  assert.deepEqual(plan.blocks.map(block => [block.destination.city, block.start, block.length]), [['A', 0, 3], ['B', 3, 2]]);
  const short = allocateDays(1, [{city: 'A'}, {city: 'B'}]);
  assert.equal(short.blocks.length, 1);
  assert.deepEqual(short.skipped.map(item => item.city), ['B']);
});

test('builds a paced plan with real places, no repeats and times that move forward', () => {
  const {stops, summary} = buildSmartPlan({days: 3, destinations: [{city: 'Yerevan'}], placesFor, fallback, language: 'ar'});
  assert.deepEqual(Object.keys(stops), ['0', '1', '2']);
  assert.match(stops[0][0].name, /الوصول إلى Yerevan/);
  assert.equal(stops[2].at(-1).icon, '🧳');

  const ids = Object.values(stops).flat().map(stop => stop.placeId).filter(Boolean);
  assert.equal(new Set(ids).size, ids.length, 'a place is used once per trip');
  assert.equal(summary.realPlaces, ids.length);
  assert.ok(ids.length >= 6);

  for (const day of Object.values(stops)) {
    const times = day.map(stop => toMinutes(stop.time));
    assert.deepEqual(times, [...times].sort((a, b) => a - b), 'stops are in time order');
    for (const stop of day) assert.equal(stop.cost, undefined, 'costs are never invented');
  }
  const full = stops[1];
  assert.ok(full.some(stop => stop.category === 'Meal' && /قرب/.test(stop.name)), 'full days get a lunch stop');
  assert.ok(full.filter(stop => stop.placeId).length >= 3);
});

test('a day stays in one area when the area has enough to do', () => {
  // Two neighbourhoods about 14 km apart; each could fill a day on its own.
  const near = ['Museum', 'Square', 'Religious', 'Park', 'Landmark', 'Historic'].map((category, index) => place(`A${index}`, category, 30 - index, 40.18 + index * 0.003, 44.51));
  const far = ['Museum', 'Square', 'Religious', 'Park', 'Landmark', 'Historic'].map((category, index) => place(`B${index}`, category, 45 - index, 40.27 + index * 0.003, 44.62));
  const city = {latitude: 40.18, longitude: 44.51, places: [...near, ...far]};
  const {stops} = buildSmartPlan({days: 3, destinations: [{city: 'Split'}], placesFor: () => city, fallback});
  for (const day of Object.values(stops)) {
    const areas = new Set(day.filter(stop => stop.placeId).map(stop => stop.placeId[0]));
    assert.ok(areas.size <= 1, `one area per day, got ${[...areas]}`);
  }
  assert.ok(stops[1].some(stop => stop.placeId?.startsWith('B')), 'the best area gets a full day');
});

test('a day around an isolated place is still filled', () => {
  const {stops} = buildSmartPlan({days: 3, destinations: [{city: 'Yerevan'}], placesFor, fallback});
  assert.ok(stops[1].filter(stop => stop.placeId).length >= 3);
});

test('uses Arabic names when known and English otherwise, with map queries and sources', () => {
  const {stops} = buildSmartPlan({days: 2, destinations: [{city: 'Yerevan'}], placesFor, fallback, language: 'ar'});
  const stop = Object.values(stops).flat().find(item => item.placeId === 'Q1');
  assert.equal(stop.name, 'ماتناداران');
  assert.equal(stop.mapQuery, 'Place Q1, Yerevan');
  assert.equal(stop.placeSource, 'wikidata');
  assert.equal(stop.googlePlaceId, undefined, 'no Google ID unless the server matched one');
  const withGoogle = buildSmartPlan({days: 1, destinations: [{city: 'G'}], placesFor: () => ({...yerevan, places: [{...yerevan.places[0], googlePlaceId: 'ChIJ1'}]}), fallback}).stops[0];
  assert.equal(withGoogle.find(item => item.placeId).googlePlaceId, 'ChIJ1');
  const english = buildSmartPlan({days: 2, destinations: [{city: 'Yerevan'}], placesFor, fallback, language: 'en'}).stops;
  assert.ok(Object.values(english).flat().some(item => item.name === 'Place Q1'));
});

test('interests and families change what is picked and how much', () => {
  const nature = scorePlace(place('P', 'Park', 20, 0, 0), {interests: ['nature']});
  const museum = scorePlace(place('M', 'Museum', 20, 0, 0), {interests: ['nature']});
  assert.ok(nature > museum);
  assert.ok(scorePlace(place('F', 'Family', 10, 0, 0), {family: true}) > scorePlace(place('F', 'Family', 10, 0, 0)));
  assert.ok(scorePlace(place('R', 'Religious', 30, 0, 0), {dayCategories: ['Religious']}) < scorePlace(place('R', 'Religious', 30, 0, 0)), 'repeats in a day are discouraged');

  const adults = buildSmartPlan({days: 3, destinations: [{city: 'Yerevan'}], placesFor, fallback}).stops[1];
  const family = buildSmartPlan({days: 3, destinations: [{city: 'Yerevan'}], placesFor, fallback, travelers: {children: 2}}).stops[1];
  assert.ok(family.filter(stop => stop.placeId).length <= adults.filter(stop => stop.placeId).length);
  assert.ok(toMinutes(family[0].time) >= toMinutes(adults[0].time), 'families start a little later');
});

test('adds a transfer day between cities and falls back for cities without data', () => {
  const {stops, summary} = buildSmartPlan({days: 5, destinations: [{city: 'Yerevan'}, {city: 'Tbilisi'}, {city: 'Nowhere'}], placesFor, fallback});
  assert.deepEqual(summary.cities.map(item => [item.city, item.days]), [['Yerevan', 2], ['Tbilisi', 2], ['Nowhere', 1]]);
  assert.match(stops[2][0].name, /Yerevan.*Tbilisi/);
  assert.match(stops[2][0].detail, /كم/);
  assert.ok(stops[2].some(stop => stop.placeId?.startsWith('T')));
  assert.match(stops[2].find(stop => stop.placeId).travelFromPrevious, /بعد الوصول إلى Tbilisi/);
  assert.deepEqual(summary.fallbackCities, ['Nowhere']);
  assert.equal(stops[4][0].name, 'Explore central Nowhere');
});

test('travel estimates and durations read naturally', () => {
  assert.deepEqual(travelEstimate(0.8), {mode: 'walk', minutes: 10, km: 0.8});
  assert.equal(travelEstimate(4).mode, 'car');
  assert.equal(travelEstimate(null), null);
  assert.equal(formatDuration(90, 'ar'), 'ساعة ونصف');
  assert.equal(formatDuration(45, 'en'), '45 min');
  assert.equal(formatDuration(120, 'en'), '2 hours');
  assert.equal(formatDuration(75, 'ar'), 'ساعة وربع');
  assert.equal(formatDuration(200, 'ar'), '3 ساعات و20 دقيقة');
  assert.equal(formatDuration(75, 'en'), '1 h 15 min');
  assert.equal(minutesText(5), '5 دقائق');
  assert.equal(minutesText(15), '15 دقيقة');
});

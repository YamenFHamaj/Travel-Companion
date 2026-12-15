/**
 * Smart starter plan: turns stored places (from GET /api/v1/places) into a paced, geographically
 * grouped itinerary. Pure: no DOM, network or storage, so every rule here is unit tested.
 *
 * Rules, in order of importance:
 * - Cities get contiguous blocks of days in route order (no bouncing between cities).
 * - Each day is built around one of the city's best unused places, then filled with nearby ones,
 *   so travel inside a day stays short; every place is used at most once per trip.
 * - Arrival, transfer and departure days are lighter; families get a slower pace.
 * - Interests and category variety steer the choice; popularity is how widely a place is documented.
 * - Meal breaks are real stops near the previous place, but no restaurant is invented.
 * - Durations and travel times are estimates and labelled as such; costs are left empty.
 */

const CATEGORY = {
  Museum: {minutes: 120, icon: '🏛️', ar: 'متحف', en: 'Museum', interests: ['culture']},
  Historic: {minutes: 90, icon: '🏰', ar: 'موقع تاريخي', en: 'Historic site', interests: ['culture']},
  Religious: {minutes: 45, icon: '🛐', ar: 'موقع ديني', en: 'Religious site', interests: ['culture']},
  Landmark: {minutes: 60, icon: '📍', ar: 'معلم', en: 'Landmark', interests: ['culture']},
  Square: {minutes: 30, icon: '🏙️', ar: 'ساحة', en: 'Square', interests: []},
  Park: {minutes: 75, icon: '🌳', ar: 'حديقة', en: 'Park', interests: ['nature', 'family']},
  Nature: {minutes: 150, icon: '🏞️', ar: 'طبيعة', en: 'Nature', interests: ['nature']},
  Family: {minutes: 150, icon: '🎡', ar: 'نشاط عائلي', en: 'Family outing', interests: ['family']},
  Shopping: {minutes: 90, icon: '🛍️', ar: 'تسوق', en: 'Shopping', interests: ['shopping']},
  Entertainment: {minutes: 60, icon: '🎭', ar: 'مسرح وفنون', en: 'Performing arts', interests: ['culture', 'nightlife']}
};
const DEFAULT_CATEGORY = CATEGORY.Landmark;

const DAY_START = 9 * 60;
const DAY_END = 18 * 60 + 30;
const LUNCH_AFTER = 12 * 60 + 30;
const CLUSTER_KM = 4;
const WALK_KM = 1.2;

export const categoryInfo = category => CATEGORY[category] || DEFAULT_CATEGORY;

export function distanceKm(from, to) {
  if (!hasPoint(from) || !hasPoint(to)) return null;
  const radians = degrees => degrees * Math.PI / 180;
  const latitudeDelta = radians(to.latitude - from.latitude);
  const longitudeDelta = radians(to.longitude - from.longitude);
  const a = Math.sin(latitudeDelta / 2) ** 2 + Math.cos(radians(from.latitude)) * Math.cos(radians(to.latitude)) * Math.sin(longitudeDelta / 2) ** 2;
  return 2 * 6371.0088 * Math.asin(Math.min(1, Math.sqrt(a)));
}

/** Minutes and mode between two points: walking for short hops, a car or taxi otherwise. */
export function travelEstimate(km) {
  if (km == null) return null;
  if (km <= WALK_KM) return {mode: 'walk', minutes: roundTo5(Math.max(5, km * 14)), km};
  return {mode: 'car', minutes: roundTo5(8 + km * 3), km};
}

export function formatClock(minutes) {
  const value = Math.max(0, Math.min(23 * 60 + 55, Math.round(minutes)));
  return `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`;
}

/** Arabic counts 3–10 take the plural noun (5 دقائق); other counts keep the singular (15 دقيقة). */
export function minutesText(minutes, language = 'ar') {
  if (language !== 'ar') return `${minutes} min`;
  return minutes >= 3 && minutes <= 10 ? `${minutes} دقائق` : `${minutes} دقيقة`;
}

export function formatDuration(minutes, language = 'ar') {
  const rounded = roundTo5(minutes);
  const hours = Math.floor(rounded / 60);
  const rest = rounded % 60;
  if (language !== 'ar') {
    if (!hours) return `${rest} min`;
    if (!rest) return hours === 1 ? '1 hour' : `${hours} hours`;
    if (rest === 30) return `${hours}.5 hours`;
    return `${hours} h ${rest} min`;
  }
  if (!hours) return minutesText(rest, language);
  const hourWord = hours === 1 ? 'ساعة' : hours === 2 ? 'ساعتان' : hours <= 10 ? `${hours} ساعات` : `${hours} ساعة`;
  if (!rest) return hourWord;
  if (rest === 30) return `${hourWord} ونصف`;
  if (rest === 15) return `${hourWord} وربع`;
  return `${hourWord} و${minutesText(rest, language)}`;
}

function travelText(estimate, language) {
  if (!estimate) return language === 'ar' ? 'تنقّل قابل للتعديل' : 'Editable transfer';
  const km = estimate.km.toFixed(1);
  if (language === 'ar') return estimate.mode === 'walk' ? `🚶 نحو ${minutesText(estimate.minutes)} مشيًا (${km} كم)` : `🚕 نحو ${minutesText(estimate.minutes)} بالسيارة (${km} كم)`;
  return estimate.mode === 'walk' ? `🚶 About ${estimate.minutes} min walk (${km} km)` : `🚕 About ${estimate.minutes} min by car (${km} km)`;
}

/**
 * Days per destination, contiguous and in route order. With fewer days than cities, the first cities
 * get one day each and the rest are reported as skipped.
 */
export function allocateDays(days, destinations) {
  const total = Math.max(1, Math.min(30, Math.floor(Number(days) || 1)));
  const route = destinations.length ? destinations : [{}];
  const used = route.slice(0, total);
  const base = Math.floor(total / used.length);
  let extra = total - base * used.length;
  const blocks = [];
  let start = 0;
  for (const destination of used) {
    const length = base + (extra-- > 0 ? 1 : 0);
    blocks.push({destination, start, length});
    start += length;
  }
  return {total, blocks, skipped: route.slice(total)};
}

/** How much a traveller would want this place, given interests, party and what the plan already holds. */
export function scorePlace(place, {interests = [], family = false, dayCategories = [], tripCategories = {}} = {}) {
  const info = categoryInfo(place.category);
  let score = Math.log2(1 + Math.max(0, Number(place.popularity) || 0)) * 10;
  for (const interest of info.interests) if (interests.includes(interest)) score += 15;
  if (family && place.category === 'Family') score += 25;
  if (family && place.category === 'Park') score += 8;
  score -= dayCategories.filter(category => category === place.category).length * 14;
  score -= (tripCategories[place.category] || 0) * 4;
  return score;
}

function dayKind(dayIndex, block, total) {
  if (total > 1 && dayIndex === total - 1) return 'departure';
  if (dayIndex === 0) return 'arrival';
  if (dayIndex === block.start) return 'transfer';
  return 'full';
}

/** Minutes of visiting a day can hold, and when visits may start. */
function dayBudget(kind, family) {
  const pace = family ? 0.8 : 1;
  const plans = {
    full: {start: DAY_START, minutes: 330},
    arrival: {start: 15 * 60, minutes: 180},
    transfer: {start: 13 * 60, minutes: 210},
    departure: {start: DAY_START, minutes: 150}
  };
  const plan = plans[kind];
  return {start: plan.start + (family && kind === 'full' ? 30 : 0), minutes: Math.round(plan.minutes * pace), maxStops: family ? 4 : 5};
}

/** Picks the day's places: the best unused anchor, then nearby places by score minus walking distance. */
function pickDayPlaces(pool, used, center, budget, context, kind) {
  const available = pool.filter(place => !used.has(place.externalId) && hasPoint(place));
  if (!available.length) return [];
  const withinCenter = kind === 'arrival' ? available.filter(place => (distanceKm(center, place) ?? Infinity) <= 3) : available;
  const anchorPool = withinCenter.length ? withinCenter : available;
  const dayCategories = [];
  const rank = place => scorePlace(place, {...context, dayCategories});
  const anchor = anchorPool.reduce((best, place) => rank(place) > rank(best) ? place : best);
  const chosen = [anchor];
  dayCategories.push(anchor.category);
  let minutes = categoryInfo(anchor.category).minutes;

  while (chosen.length < budget.maxStops) {
    const last = chosen[chosen.length - 1];
    const fits = place => !chosen.includes(place) && minutes + categoryInfo(place.category).minutes <= budget.minutes;
    let fitting = available.filter(place => fits(place) && (distanceKm(anchor, place) ?? Infinity) <= CLUSTER_KM);
    // An isolated anchor would leave the day half empty; reach further, still preferring the closest places.
    if (!fitting.length && minutes < budget.minutes * 0.6) fitting = available.filter(fits);
    if (!fitting.length) break;
    const next = fitting.reduce((best, place) => {
      const value = rank(place) - (distanceKm(last, place) ?? CLUSTER_KM) * 6;
      return !best || value > best.value ? {place, value} : best;
    }, null).place;
    chosen.push(next);
    dayCategories.push(next.category);
    minutes += categoryInfo(next.category).minutes;
  }
  return orderByProximity(chosen);
}

/** Nearest-neighbour order from the first place, so the day does not zig-zag. */
function orderByProximity(places) {
  if (places.length < 3) return places;
  const remaining = places.slice(1);
  const ordered = [places[0]];
  while (remaining.length) {
    const last = ordered[ordered.length - 1];
    let bestIndex = 0;
    remaining.forEach((place, index) => { if (distanceKm(last, place) < distanceKm(last, remaining[bestIndex])) bestIndex = index; });
    ordered.push(remaining.splice(bestIndex, 1)[0]);
  }
  return ordered;
}

function placeName(place, language) {
  return language === 'ar' ? (place.arabicName || place.englishName) : (place.englishName || place.arabicName);
}

function placeStop(place, {time, minutes, previous, cityName, language, afterArrival = false}) {
  const info = categoryInfo(place.category);
  const name = placeName(place, language);
  const estimate = previous ? travelEstimate(distanceKm(previous, place)) : null;
  return {
    time: formatClock(time),
    name,
    detail: `${language === 'ar' ? info.ar : info.en} · ${cityName}`,
    description: language === 'ar'
      ? `${info.ar} في ${cityName}، من أكثر الأماكن توثيقًا في المدينة على ويكي بيانات. تحقق من ساعات الفتح قبل الزيارة.`
      : `${info.en} in ${cityName}, one of the city's most documented places on Wikidata. Check opening hours before you go.`,
    length: formatDuration(minutes, language),
    icon: info.icon,
    latitude: place.latitude,
    longitude: place.longitude,
    mapQuery: `${place.englishName || name}, ${cityName}`,
    travelFromPrevious: previous ? travelText(estimate, language)
      : afterArrival ? (language === 'ar' ? `بعد الوصول إلى ${cityName}` : `After arriving in ${cityName}`)
      : (language === 'ar' ? 'بداية اليوم' : 'Start of day'),
    placeSource: place.source || 'wikidata',
    placeId: place.externalId,
    ...(place.googlePlaceId ? {googlePlaceId: place.googlePlaceId} : {}),
    category: place.category
  };
}

function mealStop(kind, near, {time, food, cityName, language}) {
  const nearName = near ? placeName(near, language) : cityName;
  const lunch = kind === 'lunch';
  const name = language === 'ar'
    ? `${lunch ? (food ? 'غداء محلي' : 'استراحة غداء') : (food ? 'عشاء محلي' : 'عشاء')} قرب ${nearName}`
    : `${lunch ? (food ? 'Local lunch' : 'Lunch break') : (food ? 'Local dinner' : 'Dinner')} near ${nearName}`;
  return {
    time: formatClock(time),
    name,
    detail: language === 'ar' ? 'اختر مطعمًا قريبًا من الخريطة' : 'Pick a nearby restaurant on the map',
    length: formatDuration(lunch ? (food ? 75 : 60) : 90, language),
    icon: '🍽️',
    ...(hasPoint(near) ? {latitude: near.latitude, longitude: near.longitude} : {}),
    mapQuery: `restaurants near ${near?.englishName || nearName}, ${cityName}`,
    travelFromPrevious: language === 'ar' ? '🚶 بالقرب من المحطة السابقة' : '🚶 Close to the previous stop',
    category: 'Meal'
  };
}

function genericStop(name, {time, minutes, icon, detail, travel, center, mapQuery}) {
  return {
    time: formatClock(time), name, detail, length: minutes, icon,
    ...(hasPoint(center) ? {latitude: center.latitude, longitude: center.longitude} : {}),
    ...(mapQuery ? {mapQuery} : {}),
    travelFromPrevious: travel
  };
}

/** Lays out one day's places on a clock, with travel time between them and a lunch break. */
function scheduleDay(places, {kind, budget, food, nightlife, cityName, language, center, transferFrom}) {
  const stops = [];
  let clock = budget.start;
  let previous = null;
  const ar = language === 'ar';

  if (kind === 'arrival') {
    stops.push(genericStop(ar ? `الوصول إلى ${cityName} وتسجيل الدخول` : `Arrive in ${cityName} and check in`, {
      time: 13 * 60 + 30, minutes: formatDuration(60, language), icon: '🛬', center,
      detail: ar ? 'عدّل الوقت حسب موعد رحلتك' : 'Adjust to your arrival time',
      travel: ar ? 'بداية اليوم' : 'Start of day'
    }));
  }
  if (kind === 'transfer' && transferFrom) {
    const km = distanceKm(transferFrom.center, center);
    const minutes = km == null ? 180 : Math.max(60, Math.round((km + 30) / 15) * 15);
    stops.push(genericStop(ar ? `الانتقال من ${transferFrom.cityName} إلى ${cityName}` : `Travel from ${transferFrom.cityName} to ${cityName}`, {
      time: DAY_START, minutes: formatDuration(minutes, language), icon: '🚌', center,
      detail: km == null
        ? (ar ? 'المدة تقديرية؛ تحقق من وسيلة النقل' : 'Estimated; check your transport')
        : (ar ? `نحو ${Math.round(km)} كم برًا؛ المدة تقديرية` : `About ${Math.round(km)} km by road; estimated time`),
      travel: ar ? 'بداية اليوم' : 'Start of day',
      mapQuery: `${transferFrom.cityName} to ${cityName}`
    }));
    clock = Math.max(budget.start, DAY_START + minutes + 45);
  }

  let lunchDone = kind === 'arrival' || kind === 'transfer';
  for (const place of places) {
    const minutes = categoryInfo(place.category).minutes;
    if (previous) clock += travelEstimate(distanceKm(previous, place))?.minutes ?? 15;
    if (!lunchDone && (clock >= LUNCH_AFTER || (clock >= 12 * 60 && clock + minutes > 14 * 60))) {
      stops.push(mealStop('lunch', previous, {time: clock, food, cityName, language}));
      clock += food ? 75 : 60;
      lunchDone = true;
    }
    if (clock + minutes > DAY_END + 30) break;
    stops.push(placeStop(place, {time: clock, minutes, previous, cityName, language, afterArrival: !previous && stops.length > 0}));
    clock += minutes;
    previous = place;
  }

  if (kind === 'departure') {
    stops.push(genericStop(ar ? 'الاستعداد للمغادرة' : 'Get ready to leave', {
      time: Math.max(clock + 30, 13 * 60), minutes: formatDuration(60, language), icon: '🧳', center,
      detail: ar ? 'عدّل الوقت حسب موعد رحلة العودة' : 'Adjust to your departure time',
      travel: ar ? 'نهاية البرنامج' : 'End of the trip'
    }));
  } else if (kind === 'full' && (food || nightlife) && previous) {
    stops.push(mealStop('dinner', previous, {time: Math.max(clock + 60, 19 * 60), food, cityName, language}));
  }
  return stops;
}

/**
 * Builds stops for every trip day.
 * @param {object} input
 * @param {number} input.days
 * @param {Array<{city?:string,country?:string,countryCode?:string}>} input.destinations route order
 * @param {(destination) => ({latitude, longitude, places: Array}|null)} input.placesFor stored places for a city, or null
 * @param {(destination, dayIndex) => Array} input.fallback generic stops for a city with no place data
 */
export function buildSmartPlan({days, destinations = [], placesFor, fallback, interests = [], travelers = {}, language = 'ar'}) {
  const {total, blocks, skipped} = allocateDays(days, destinations);
  const family = Number(travelers.children) > 0 || Number(travelers.infants) > 0 || interests.includes('family');
  const food = interests.includes('food');
  const nightlife = interests.includes('nightlife');
  const used = new Set();
  const tripCategories = {};
  const stops = {};
  const summary = {realPlaces: 0, fallbackCities: [], skippedCities: skipped.map(cityLabel), cities: []};
  let previousCity = null;

  for (const block of blocks) {
    const cityName = cityLabel(block.destination);
    const data = placesFor?.(block.destination) || null;
    const center = data && hasPoint(data) ? {latitude: data.latitude, longitude: data.longitude} : null;
    const pool = (data?.places || []).filter(hasPoint);
    summary.cities.push({city: cityName, days: block.length, places: pool.length});
    if (!pool.length) summary.fallbackCities.push(cityName);

    for (let offset = 0; offset < block.length; offset++) {
      const dayIndex = block.start + offset;
      const kind = dayKind(dayIndex, block, total);
      if (!pool.length) {
        stops[dayIndex] = (fallback?.(block.destination, dayIndex) || []).map(stop => ({...stop}));
        continue;
      }
      const budget = dayBudget(kind, family);
      const places = pickDayPlaces(pool, used, center, budget, {interests, family, tripCategories}, kind);
      places.forEach(place => { used.add(place.externalId); tripCategories[place.category] = (tripCategories[place.category] || 0) + 1; });
      const dayStops = scheduleDay(places, {kind, budget, food, nightlife, cityName, language, center, transferFrom: previousCity});
      summary.realPlaces += dayStops.filter(stop => stop.placeId).length;
      if (!dayStops.some(stop => stop.placeId) && kind === 'full') {
        // The city's notable places are used up; leave honest free time rather than repeating places.
        dayStops.push(genericStop(language === 'ar' ? `وقت حر في ${cityName}` : `Free time in ${cityName}`, {
          time: DAY_START + 60, minutes: formatDuration(180, language), icon: '🧭', center,
          detail: language === 'ar' ? 'استكشف على راحتك أو أضف محطة' : 'Explore at your pace or add a stop',
          travel: language === 'ar' ? 'بداية اليوم' : 'Start of day'
        }));
      }
      stops[dayIndex] = dayStops;
    }
    previousCity = {center, cityName};
  }
  return {stops, summary};
}

function cityLabel(destination = {}) {
  return destination.city || destination.country || '';
}

function hasPoint(value) {
  return Boolean(value) && Number.isFinite(Number(value.latitude)) && Number.isFinite(Number(value.longitude)) && value.latitude !== null && value.longitude !== null;
}

function roundTo5(minutes) {
  return Math.max(5, Math.round(minutes / 5) * 5);
}

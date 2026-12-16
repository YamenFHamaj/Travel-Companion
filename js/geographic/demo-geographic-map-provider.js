import { createMapLocation, isCoordinate } from '../shared/map-contracts.js';

const locations = {
  'يريفان': [40.1792, 44.4991], 'غارني': [40.1128, 44.7300], 'سيفان': [40.5489, 44.9542], 'ديليجان': [40.7417, 44.8639], 'غيومري': [40.7894, 43.8475],
  'ساحة الجمهورية': [40.1772, 44.5126], 'سوق فيرنيستاج': [40.1778, 44.5187], 'مجمع الكاسكيد': [40.1914, 44.5155], 'ماتناداران': [40.1918, 44.5219],
  'معبد غارني': [40.1123, 44.7307], 'دير غيغارد': [40.1401, 44.8187], 'بحيرة سيفان': [40.5490, 44.9542], 'دير سيفانافانك': [40.5618, 45.0065],
  'دير هاغارتسين': [40.7967, 44.8905], 'شارع ديليجان القديم': [40.7403, 44.8635], 'ساحة فاردانانتس': [40.7874, 43.8477], 'القلعة السوداء': [40.7812, 43.8265]
};

/** "lat,lng" of a stop with real coordinates (smart-plan stops carry them), else null. */
const stopPoint = stop => Number.isFinite(stop?.latitude) && Number.isFinite(stop?.longitude) && Math.abs(stop.latitude) <= 90 && Math.abs(stop.longitude) <= 180
  ? `${stop.latitude},${stop.longitude}` : null;

const findCoordinates = name => {
  const key = Object.keys(locations).find(item => name?.includes(item));
  return key ? locations[key] : null;
};

/** Geographic Layer: owns coordinate lookup, route geometry, bounds and Google embed URLs. */
export class DemoGeographicMapProvider {
  getDestinationCoordinates(destination) {
    if (isCoordinate(destination?.latitude) && isCoordinate(destination?.longitude)) return createMapLocation({id: destination?.id || String(destination?.name || destination), name: destination?.name || destination?.city || String(destination), latitude: destination.latitude, longitude: destination.longitude});
    const coordinates = findCoordinates(destination?.city || destination?.name || destination);
    return coordinates ? createMapLocation({id: destination?.id || String(destination), name: destination?.city || destination?.name || String(destination), latitude: coordinates[0], longitude: coordinates[1]}) : null;
  }

  getRouteGeometry(from, to, transportMode = 'driving') {
    const start = this.getDestinationCoordinates(from), end = this.getDestinationCoordinates(to);
    return { transportMode, coordinates: start && end ? [start, end] : [], isApproximate: true };
  }

  calculateBounds(locationsToBound) {
    const valid = locationsToBound.filter(location => isCoordinate(location?.latitude) && isCoordinate(location?.longitude));
    if (!valid.length) return null;
    return valid.reduce((bounds, location) => ({north:Math.max(bounds.north, location.latitude), south:Math.min(bounds.south, location.latitude), east:Math.max(bounds.east, location.longitude), west:Math.min(bounds.west, location.longitude)}), {north:-90,south:90,east:-180,west:180});
  }

  getMapData({destination, stops = [], selectedStop, previousStop, country = ''}) {
    const target = selectedStop?.mapQuery || selectedStop?.name || destination?.city || destination?.country || country;
    const route = previousStop && selectedStop ? this.getRouteGeometry(previousStop, selectedStop) : null;
    const stopLocations = stops.map((stop, index) => {
      const location = this.getDestinationCoordinates({...stop, id:`stop-${index}`});
      return location ? {...location, stopIndex:index, stop} : null;
    }).filter(Boolean);
    const destinationLocation = this.getDestinationCoordinates(destination);
    const allLocations = [...(destinationLocation ? [destinationLocation] : []), ...stopLocations];
    // The embed always shows one place. A route between two stops is not embedded: when Google finds no driving
    // route (or reads a name as a place elsewhere) the embed falls back to a whole-world view. Directions open in Google Maps instead.
    const selectedPoint = stopPoint(selectedStop), previousPoint = stopPoint(previousStop);
    const placeQuery = stop => stop?.mapQuery || `${stop?.name || target}${country ? `, ${country}` : ''}`;
    const embedUrl = selectedPoint
      ? `https://www.google.com/maps?q=${selectedPoint}&z=16&output=embed`
      : selectedStop
        ? `https://www.google.com/maps?q=${encodeURIComponent(placeQuery(selectedStop))}&z=15&output=embed`
        : `https://www.google.com/maps?q=${encodeURIComponent(`${target}${country && target !== country ? `, ${country}` : ''}`)}&z=12&output=embed`;
    const directionsUrl = previousStop && selectedStop
      ? `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(previousPoint || placeQuery(previousStop))}&destination=${encodeURIComponent(selectedPoint || placeQuery(selectedStop))}`
      : null;
    return {embedUrl, directionsUrl, target, route, destination:destinationLocation, selectedLocation:this.getDestinationCoordinates(selectedStop), stopLocations, routeGeometry:{coordinates:stopLocations}, bounds:this.calculateBounds(allLocations)};
  }
}

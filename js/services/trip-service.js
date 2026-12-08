/** Pure workflow helpers shared by UI today and backend adapters later. */
export const activeTrip = state => state.trips?.[state.activeTrip] || null;
export const travelerCount = trip => (trip?.travelers?.adults || 0) + (trip?.travelers?.children || 0) + (trip?.travelers?.infants || 0);
export const destinationLabel = trip => (trip?.destinations || []).map(destination=>destination.city || destination.country).filter(Boolean).join(' → ');

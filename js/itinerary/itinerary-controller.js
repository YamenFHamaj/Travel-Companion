/** Interactive Itinerary Layer: owns selection and itinerary state, never map geometry or SVG drawing. */
export class ItineraryController {
  constructor(initialState = {}) { this.state = {selectedDay:0, selectedStopIndex:null, selectedDestinationIndex:0, ...initialState}; }
  loadItinerary(trip) { this.trip = trip; return trip; }
  selectDay(dayIndex, destinationIndex = this.state.selectedDestinationIndex) { this.state.selectedDay = Math.max(0, Number(dayIndex) || 0); this.state.selectedDestinationIndex = Math.max(0, Number(destinationIndex) || 0); this.state.selectedStopIndex = null; return this.state; }
  selectDestination(stopIndex) { this.state.selectedStopIndex = stopIndex === null ? null : Math.max(0, Number(stopIndex)); return this.state; }
  selectMapDestination(destinationIndex) { this.state.selectedDestinationIndex = Math.max(0, Number(destinationIndex) || 0); return this.state; }
  getDestinationDetails(trip) { const stops = trip?.stops?.[this.state.selectedDay] || []; return stops[this.state.selectedStopIndex] || null; }
  updateMapSelection() { return {...this.state}; }
}

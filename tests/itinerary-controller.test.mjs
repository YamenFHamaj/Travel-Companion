import test from 'node:test';
import assert from 'node:assert/strict';
import { ItineraryController } from '../js/itinerary/itinerary-controller.js';

test('itinerary controller changes day without geographic dependencies', () => {
  const controller = new ItineraryController();
  controller.selectDay(3, 2);
  assert.deepEqual(controller.state, {selectedDay:3, selectedStopIndex:null, selectedDestinationIndex:2});
  controller.selectDestination(1);
  assert.equal(controller.state.selectedStopIndex, 1);
});

test('itinerary controller exposes selected destination details', () => {
  const controller = new ItineraryController();
  const trip = {stops:{0:[{name:'Test stop'}]}};
  controller.loadItinerary(trip); controller.selectDestination(0);
  assert.equal(controller.getDestinationDetails(trip).name, 'Test stop');
});

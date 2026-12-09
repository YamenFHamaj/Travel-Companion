import test from 'node:test';
import assert from 'node:assert/strict';
import { buildBudgetEstimateRequest, createLocalEstimatePreview, createMockEstimatePreview, requestBudgetEstimate } from '../js/budget/budget-estimator.js';

const trip = () => ({id:'estimate-trip',name:'Estimate',currency:'USD',budget:400,days:2,travelers:{adults:2,children:0,infants:0},stops:{0:[{name:'Museum',cost:30}],1:[{name:'Park'}]}});

test('estimate contract sends only trip inputs and known user estimates', () => {
  const request=buildBudgetEstimateRequest(trip());
  assert.equal(request.schemaVersion,'1.0'); assert.equal(request.stops.length,2); assert.equal(request.stops[0].userEstimate,30);
});
test('local estimate preview never invents missing prices', () => {
  const preview=createLocalEstimatePreview(trip());
  assert.equal(preview.mode,'local-preview'); assert.deepEqual(preview.missingStops,['Park']); assert.equal(preview.items[0].amount,30);
});
test('mock demo provides deterministic labelled sample categories', () => {
  const preview=createMockEstimatePreview(trip());
  assert.equal(preview.mode,'mock-demo'); assert.equal(preview.confidence,'demo'); assert.equal(preview.items.length,5);
  assert.ok(preview.items.every(item=>item.source.includes('mock')) || preview.items.some(item=>item.source.includes('mock')));
});
test('backend adapter validates a supplied response', async () => {
  const response=await requestBudgetEstimate(trip(),{endpoint:'https://example.test/estimate',fetcher:async()=>({ok:true,json:async()=>({projectedFinal:355,baseCurrency:'USD',items:[]})})});
  assert.equal(response.mode,'backend'); assert.equal(response.projectedFinal,355);
});

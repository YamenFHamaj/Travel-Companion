import { getBudgetSummary, migrateBudget } from './budget-service.js';

const n = value => Number.isFinite(Number(value)) ? Number(value) : 0;

/** A stable, backend-facing contract. No provider credentials belong in the browser. */
export function buildBudgetEstimateRequest(trip) {
  migrateBudget(trip);
  const stops=Object.entries(trip.stops || {}).flatMap(([day,items]) => (items || []).filter(stop=>!stop.stay).map((stop,index)=>({
    stopId:stop.id || `${day}-${index}`, dayId:Number(day), name:stop.name || '', city:stop.city || stop.detail || '',
    mapQuery:stop.mapQuery || '', coordinates:Number.isFinite(Number(stop.latitude))&&Number.isFinite(Number(stop.longitude)) ? {latitude:Number(stop.latitude),longitude:Number(stop.longitude)} : null,
    userEstimate:n(stop.cost) || null
  })));
  return {schemaVersion:'1.0',tripId:trip.id,baseCurrency:trip.budgetData.baseCurrency,travelers:trip.travelers || {},days:n(trip.days),destinations:trip.destinations || [],stops,existingBudget:{total:trip.budgetData.totalBudget,categories:trip.budgetData.categories.map(category=>({id:category.id,planned:category.planned}))}};
}

/** Honest fallback: it only reports entered data and missing inputs, never invents market prices. */
export function createLocalEstimatePreview(trip) {
  const request=buildBudgetEstimateRequest(trip), summary=getBudgetSummary(trip);
  const priced=request.stops.filter(stop=>stop.userEstimate!==null), missing=request.stops.filter(stop=>stop.userEstimate===null);
  return {mode:'local-preview',generatedAt:new Date().toISOString(),baseCurrency:request.baseCurrency,projectedFinal:summary.projectedFinal,confidence:priced.length===request.stops.length?'medium':'low',items:priced.map(stop=>({category:'activities',amount:stop.userEstimate,source:'user_stop_estimate',confidence:'high',stopId:stop.stopId})),missingStops:missing.map(stop=>stop.name),assumptions:['No external prices were requested. Add estimates manually or connect a backend provider.']};
}

/** Demo-only numbers for UI review. They are deterministic and explicitly never represent market or Google prices. */
export function createMockEstimatePreview(trip) {
  const request=buildBudgetEstimateRequest(trip), summary=getBudgetSummary(trip), travelers=request.travelers || {};
  const travelerUnits=Math.max(1,n(travelers.adults)+n(travelers.children)*.6+n(travelers.infants)*.2);
  const days=Math.max(1,request.days), cityHops=Math.max(0,request.destinations.length-1), knownActivities=request.stops.reduce((sum,stop)=>sum+n(stop.userEstimate),0), missing=request.stops.filter(stop=>stop.userEstimate===null);
  const items=[
    {category:'accommodation',amount:days*75,source:'mock_demo_rule',confidence:'demo'},
    {category:'transportation',amount:Math.max(20,cityHops*35+request.stops.length*7),source:'mock_demo_rule',confidence:'demo'},
    {category:'food',amount:Math.round(travelerUnits*days*22),source:'mock_demo_rule',confidence:'demo'},
    {category:'activities',amount:knownActivities+missing.length*12,source:knownActivities?'mixed_user_and_mock_demo':'mock_demo_rule',confidence:'demo'},
    {category:'other',amount:days*10,source:'mock_demo_rule',confidence:'demo'}
  ];
  const estimatedFuture=items.reduce((sum,item)=>sum+item.amount,0);
  return {mode:'mock-demo',generatedAt:new Date().toISOString(),baseCurrency:request.baseCurrency,projectedFinal:summary.actual+estimatedFuture,confidence:'demo',items,missingStops:missing.map(stop=>stop.name),assumptions:['Demo-only formula: accommodation/day, transport/stops, food/traveler-day, activities/stop, and other/day. Not Google data or market prices.']};
}

export async function requestBudgetEstimate(trip, {endpoint = globalThis.TRAVEL_COMPANION_BUDGET_ENDPOINT, fetcher = globalThis.fetch} = {}) {
  const payload=buildBudgetEstimateRequest(trip);
  if (!endpoint || typeof fetcher !== 'function') return createMockEstimatePreview(trip);
  const response=await fetcher(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
  if (!response.ok) throw new Error(`ESTIMATE_REQUEST_FAILED_${response.status}`);
  const result=await response.json();
  if (!result || typeof result !== 'object' || !Number.isFinite(Number(result.projectedFinal))) throw new Error('INVALID_ESTIMATE_RESPONSE');
  return {...result,mode:'backend',generatedAt:result.generatedAt || new Date().toISOString()};
}

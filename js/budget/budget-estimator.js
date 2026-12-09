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

export async function requestBudgetEstimate(trip, {endpoint = globalThis.TRAVEL_COMPANION_BUDGET_ENDPOINT, fetcher = globalThis.fetch} = {}) {
  const payload=buildBudgetEstimateRequest(trip);
  if (!endpoint || typeof fetcher !== 'function') return createLocalEstimatePreview(trip);
  const response=await fetcher(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
  if (!response.ok) throw new Error(`ESTIMATE_REQUEST_FAILED_${response.status}`);
  const result=await response.json();
  if (!result || typeof result !== 'object' || !Number.isFinite(Number(result.projectedFinal))) throw new Error('INVALID_ESTIMATE_RESPONSE');
  return {...result,mode:'backend',generatedAt:result.generatedAt || new Date().toISOString()};
}

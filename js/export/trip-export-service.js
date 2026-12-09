import { getBudgetSummary } from '../budget/budget-service.js';

export const TRIP_EXPORT_SCHEMA_VERSION = '1.0.0';

const text = value => String(value ?? '');
const csvCell = value => `"${text(value).replaceAll('"', '""')}"`;
const escapeHtml = value => text(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

export function createTripExport(trip, exportedAt = new Date().toISOString()) {
  return { schemaVersion: TRIP_EXPORT_SCHEMA_VERSION, exportedAt, trip: structuredClone(trip) };
}

export function validateTripImport(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw new Error('INVALID_FILE');
  if (payload.schemaVersion !== TRIP_EXPORT_SCHEMA_VERSION) throw new Error('UNSUPPORTED_SCHEMA');
  const trip = payload.trip;
  if (!trip || typeof trip !== 'object' || Array.isArray(trip) || !text(trip.name).trim()) throw new Error('INVALID_TRIP');
  if (!Number.isInteger(Number(trip.days)) || Number(trip.days) < 1 || Number(trip.days) > 365) throw new Error('INVALID_DAYS');
  if (!trip.stops || typeof trip.stops !== 'object' || Array.isArray(trip.stops)) throw new Error('INVALID_STOPS');
  return structuredClone(trip);
}

export function itineraryCsv(trip) {
  const rows = [['day','time','place','details','duration','travel_from_previous','map_location','latitude','longitude','accommodation']];
  Object.entries(trip.stops || {}).sort(([a],[b]) => Number(a) - Number(b)).forEach(([day, stops]) => (stops || []).forEach(stop => rows.push([
    Number(day) + 1, stop.time, stop.name, stop.detail, stop.length, stop.travelFromPrevious, stop.mapQuery,
    stop.latitude, stop.longitude, stop.stay ? 'yes' : 'no'
  ])));
  return rows.map(row => row.map(csvCell).join(',')).join('\r\n');
}

export function expensesCsv(trip) {
  const rows = [['expense_id','description','amount','currency','category','day','city','stop','payer','status','date','notes','exchange_rate']];
  (trip.budgetData?.expenses || trip.expenses || []).forEach(expense => rows.push([expense.expenseId || expense.id || '',expense.description || expense.name, expense.amount, expense.currency || trip.currency || 'USD',expense.categoryId || expense.category || 'other',expense.dayId ?? expense.day ?? '',expense.cityId || expense.city || '',expense.stopId || '',expense.payerId || '',expense.status || 'actual',expense.date || '',expense.notes || '',expense.exchangeRate || '']));
  return rows.map(row => row.map(csvCell).join(',')).join('\r\n');
}

export function printableTripHtml(trip, { language = 'ar', profile = {} } = {}) {
  const arabic = language === 'ar';
  const budget = getBudgetSummary(trip);
  const days = Object.entries(trip.stops || {}).sort(([a],[b]) => Number(a) - Number(b));
  const title = arabic ? 'ملخص الرحلة' : 'Trip summary';
  const destinations = (trip.destinations || []).map(item => item.city || item.country).filter(Boolean).join(' · ') || trip.country || '';
  const rows = days.map(([day, stops]) => `<section><h2>${arabic ? `اليوم ${Number(day) + 1}` : `Day ${Number(day) + 1}`}</h2>${(stops || []).map(stop => `<article><b>${escapeHtml(stop.time || '')} · ${escapeHtml(stop.name || '')}</b><p>${escapeHtml(stop.detail || '')}${stop.travelFromPrevious ? ` — ${escapeHtml(stop.travelFromPrevious)}` : ''}</p></article>`).join('') || `<p>${arabic ? 'لا توجد محطات.' : 'No stops.'}</p>`}</section>`).join('');
  const money=value=>`${Number(value).toFixed(2)} ${escapeHtml(budget.baseCurrency)}`;
  const budgetSection=`<section><h2>${arabic?'ملخص الميزانية':'Budget summary'}</h2><article><b>${arabic?'الميزانية الكلية':'Total budget'}: ${money(budget.total)}</b><p>${arabic?'المصروف الفعلي':'Actual spending'}: ${money(budget.actual)} · ${arabic?'التوقع النهائي':'Projected final'}: ${money(budget.projectedFinal)} · ${arabic?'احتياطي الطوارئ':'Emergency reserve'}: ${money(budget.reserve)}</p></article></section>`;
  return `<!doctype html><html lang="${arabic ? 'ar' : 'en'}" dir="${arabic ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><title>${escapeHtml(trip.name)}</title><style>body{font-family:Arial,sans-serif;color:#242B2A;max-width:800px;margin:36px auto;padding:0 24px;line-height:1.6}header{border-bottom:3px solid #123B39;padding-bottom:16px}h1{color:#123B39;margin:0}h2{color:#2F7D70;margin:28px 0 8px}article{padding:10px 0;border-bottom:1px solid #ddd}p{margin:3px 0;color:#53605b}.meta{color:#53605b}.notice{font-size:12px;background:#E8F3EF;padding:10px;border-radius:8px}@media print{body{margin:0;max-width:none}.notice{display:none}}</style></head><body><header><h1>${escapeHtml(trip.name)}</h1><p class="meta">${escapeHtml(destinations)} · ${escapeHtml(trip.days)} ${arabic ? 'أيام' : 'days'} · ${escapeHtml(trip.currency || 'USD')}</p></header><p class="notice">${arabic ? 'ملخص قابل للطباعة فقط؛ تحقق من الحجوزات والمواعيد قبل السفر.' : 'Printable summary only; verify bookings and timings before travel.'}</p>${budgetSection}${rows}<footer><p>${arabic ? `أُنشئ من Travel Companion${profile.name ? ` · ${escapeHtml(profile.name)}` : ''}` : `Created by Travel Companion${profile.name ? ` · ${escapeHtml(profile.name)}` : ''}`}</p></footer></body></html>`;
}

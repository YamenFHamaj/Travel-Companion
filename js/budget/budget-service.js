export const BUDGET_SCHEMA_VERSION = 1;
export const DEFAULT_CATEGORIES = [
  ['accommodation','الإقامة','Accommodation','🏨'], ['transportation','المواصلات','Transportation','🚕'],
  ['food','الطعام والمشروبات','Food & drinks','🍽️'], ['activities','الأنشطة والمعالم','Activities & attractions','🎟️'],
  ['visa-insurance','التأشيرة والتأمين','Visa & insurance','🛡️'], ['shopping','التسوّق','Shopping','🛍️'],
  ['emergency','احتياطي الطوارئ','Emergency reserve','🧰'], ['other','أخرى','Other','⋯']
].map(([id,ar,en,icon]) => ({id,ar,en,icon}));

const n = value => Number.isFinite(Number(value)) ? Number(value) : 0;
const clone = value => JSON.parse(JSON.stringify(value));
const id = prefix => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2,8)}`;
const category = (idValue, categories) => categories.some(item => item.id === idValue) ? idValue : 'other';
const status = value => ['actual','planned','estimated'].includes(value) ? value : 'actual';

export function migrateBudget(trip) {
  if (!trip) return trip;
  const currency = trip.currency || 'USD';
  const existing = trip.budgetData || {};
  const categories = (existing.categories?.length ? existing.categories : DEFAULT_CATEGORIES).map(item => {
    const base = DEFAULT_CATEGORIES.find(defaultItem => defaultItem.id === item.id) || DEFAULT_CATEGORIES.at(-1);
    return {id:item.id || base.id, ar:item.ar || base.ar, en:item.en || base.en, icon:item.icon || base.icon, planned:Math.max(0,n(item.planned)), notes:item.notes || ''};
  });
  const legacyExpenses = Array.isArray(existing.expenses) ? existing.expenses : (Array.isArray(trip.expenses) ? trip.expenses : []);
  const expenses = legacyExpenses.map((expense, index) => ({
    expenseId:expense.expenseId || expense.id || `legacy-expense-${index + 1}`,
    description:expense.description || expense.name || 'Expense', amount:Math.max(0,n(expense.amount)), currency:expense.currency || currency,
    categoryId:category(expense.categoryId || expense.category || 'other', categories), dayId:expense.dayId ?? expense.day ?? null,
    cityId:expense.cityId || expense.city || '', stopId:expense.stopId || '', payerId:expense.payerId || '', participants:Array.isArray(expense.participants) ? expense.participants : [],
    splitMethod:expense.splitMethod || 'none', status:status(expense.status || expense.paymentStatus), notes:expense.notes || '', date:expense.date || '',
    exchangeRate:expense.exchangeRate ?? null, rateSource:expense.rateSource || 'manual'
  }));
  trip.budgetData = {
    schemaVersion:BUDGET_SCHEMA_VERSION, budgetId:existing.budgetId || `budget-${trip.id || 'trip'}`, baseCurrency:existing.baseCurrency || currency,
    totalBudget:Math.max(0,n(existing.totalBudget ?? trip.budget)), categories, expenses,
    emergencyReserve:{mode:existing.emergencyReserve?.mode === 'percent' ? 'percent' : 'fixed', value:Math.max(0,n(existing.emergencyReserve?.value))},
    dailyAllocations:existing.dailyAllocations || {}, exchangeRates:existing.exchangeRates || {[currency]:1},
    settings:{childWeight:n(existing.settings?.childWeight) || .6, infantWeight:n(existing.settings?.infantWeight) || .2, ...existing.settings}
  };
  trip.expenses = expenses; // compatibility for older UI/export consumers
  trip.budget = trip.budgetData.totalBudget;
  trip.spent = expenses.filter(item => item.status === 'actual').reduce((sum,item) => sum + toBase(item, trip.budgetData), 0);
  return trip;
}

export function toBase(expense, budget) {
  const amount = Math.max(0,n(expense.amount));
  if ((expense.currency || budget.baseCurrency) === budget.baseCurrency) return amount;
  const rate = n(expense.exchangeRate || budget.exchangeRates?.[expense.currency]);
  return rate > 0 ? amount * rate : 0;
}

export function travelerUnits(trip) {
  const travelers = trip.travelers || {}, settings=trip.budgetData?.settings || {};
  return Math.max(0, n(travelers.adults) + n(travelers.children) * (n(settings.childWeight) || .6) + n(travelers.infants) * (n(settings.infantWeight) || .2));
}

export function getBudgetSummary(trip) {
  migrateBudget(trip); const budget=trip.budgetData, base=budget.baseCurrency, total=budget.totalBudget;
  const reserve = Math.min(total, budget.emergencyReserve.mode === 'percent' ? total * Math.min(100,budget.emergencyReserve.value)/100 : budget.emergencyReserve.value);
  const expenseBase = item => toBase(item,budget);
  const actual = budget.expenses.filter(item=>item.status==='actual').reduce((sum,item)=>sum+expenseBase(item),0);
  const explicitFuture = budget.expenses.filter(item=>item.status!=='actual').reduce((sum,item)=>sum+expenseBase(item),0);
  const planned = budget.categories.reduce((sum,item)=>sum+n(item.planned),0);
  const categoryRemaining = Math.max(0,planned-actual);
  const stopEstimates=Object.values(trip.stops || {}).flat().filter(stop=>!stop.stay&&n(stop.cost)>0).reduce((sum,stop)=>sum+n(stop.cost),0);
  const expectedFuture = Math.max(explicitFuture,categoryRemaining,stopEstimates);
  const projectedFinal = actual + expectedFuture;
  const available = Math.max(0,total-reserve-actual);
  const units=travelerUnits(trip), days=Math.max(1,n(trip.days));
  return {baseCurrency:base,total,reserve,available,planned,actual,expectedFuture,stopEstimates,projectedFinal,projectedDelta:total-projectedFinal,remaining:total-actual,utilization:total?actual/total*100:0,averageDaily:actual/days,costPerTraveler:units?actual/units:0,averageDailyPerTraveler:units?actual/days/units:0,travelerUnits:units,unconverted:budget.expenses.filter(item=>item.currency!==base&&!n(item.exchangeRate||budget.exchangeRates?.[item.currency]))};
}

export function getCategoryBreakdown(trip) {
  migrateBudget(trip); const {categories,expenses}=trip.budgetData, total=trip.budgetData.totalBudget;
  return categories.map(item=>{ const related=expenses.filter(expense=>expense.categoryId===item.id); const actual=related.filter(expense=>expense.status==='actual').reduce((sum,expense)=>sum+toBase(expense,trip.budgetData),0); const future=related.filter(expense=>expense.status!=='actual').reduce((sum,expense)=>sum+toBase(expense,trip.budgetData),0); return {...item,actual,future,remaining:n(item.planned)-actual,percent:total?n(item.planned)/total*100:0}; });
}

export function getDailyBudget(trip) {
  const summary=getBudgetSummary(trip), budget=trip.budgetData, days=Math.max(1,n(trip.days));
  return Array.from({length:days},(_,day)=>{ const allocation=n(budget.dailyAllocations?.[day]) || Math.max(0,(summary.total-summary.reserve)/days); const expenses=budget.expenses.filter(item=>Number(item.dayId)===day); const actual=expenses.filter(item=>item.status==='actual').reduce((sum,item)=>sum+toBase(item,budget),0); const future=expenses.filter(item=>item.status!=='actual').reduce((sum,item)=>sum+toBase(item,budget),0); return {day,allocation,actual,future,remaining:allocation-actual,utilization:allocation?actual/allocation*100:0}; });
}

export function getBudgetAlerts(trip) {
  const summary=getBudgetSummary(trip), categoryRows=getCategoryBreakdown(trip), daily=getDailyBudget(trip), alerts=[];
  if (!summary.total) alerts.push({id:'no-budget',level:'warning',title:'الميزانية غير محددة',description:'أدخل ميزانية إجمالية لتظهر التوقعات.',impact:0});
  if (!summary.reserve) alerts.push({id:'no-reserve',level:'suggestion',title:'لا يوجد احتياطي طوارئ',description:'الاحتياطي مبلغ مخصص وليس مصروفًا فعليًا.',impact:0});
  if (summary.projectedDelta<0) alerts.push({id:'projected-deficit',level:'critical',title:'توقع تجاوز الميزانية',description:`التوقع الحالي يتجاوز الميزانية بمقدار ${Math.abs(summary.projectedDelta).toFixed(2)} ${summary.baseCurrency}.`,impact:Math.abs(summary.projectedDelta)});
  else if (summary.utilization>=80) alerts.push({id:'high-utilization',level:'warning',title:'تم استخدام معظم الميزانية',description:'المصروف الفعلي يقترب من الحد المتاح.',impact:summary.actual});
  categoryRows.filter(item=>item.planned>0&&item.actual>item.planned).forEach(item=>alerts.push({id:`category-${item.id}`,level:'warning',title:`تجاوز فئة ${item.ar}`,description:'المصروف الفعلي أكبر من المبلغ المخطط لهذه الفئة.',impact:item.actual-item.planned}));
  daily.filter(item=>item.allocation>0&&item.actual>item.allocation).forEach(item=>alerts.push({id:`day-${item.day}`,level:'warning',title:`اليوم ${item.day+1} أعلى من المخصص`,description:'راجع المصروفات أو التوزيع اليومي.',impact:item.actual-item.allocation,day:item.day}));
  if (summary.unconverted.length) alerts.push({id:'missing-rate',level:'information',title:'توجد عملات تحتاج سعر صرف يدوي',description:'لن تدخل هذه المصروفات في الإجماليات حتى تضيف سعر الصرف.',impact:0});
  return alerts;
}

export function addBudgetExpense(trip, values) {
  migrateBudget(trip); const amount=n(values.amount); if (!(amount>0)) throw new Error('INVALID_AMOUNT');
  const expense={expenseId:id('expense'),description:String(values.description || '').trim(),amount,currency:values.currency || trip.budgetData.baseCurrency,categoryId:category(values.categoryId,trip.budgetData.categories),dayId:values.dayId === '' || values.dayId === undefined ? null : Number(values.dayId),cityId:values.cityId || '',stopId:values.stopId || '',payerId:values.payerId || '',participants:Array.isArray(values.participants)?values.participants:[],splitMethod:values.splitMethod || 'none',status:status(values.status),notes:values.notes || '',date:values.date || '',exchangeRate:values.exchangeRate || null,rateSource:'manual'};
  if (!expense.description) throw new Error('MISSING_DESCRIPTION'); trip.budgetData.expenses.push(expense); migrateBudget(trip); return expense;
}

export function updateBudgetExpense(trip, expenseId, values) { migrateBudget(trip); const item=trip.budgetData.expenses.find(expense=>expense.expenseId===expenseId); if(!item) return null; Object.assign(item,values); if (!(n(item.amount)>0) || !String(item.description||'').trim()) throw new Error('INVALID_EXPENSE'); migrateBudget(trip); return item; }
export function removeBudgetExpense(trip, expenseId) { migrateBudget(trip); const index=trip.budgetData.expenses.findIndex(item=>item.expenseId===expenseId); if(index<0)return null; return trip.budgetData.expenses.splice(index,1)[0]; }
export function duplicateBudgetExpense(trip, expenseId) { migrateBudget(trip); const item=trip.budgetData.expenses.find(expense=>expense.expenseId===expenseId); if(!item)return null; const copy={...clone(item),expenseId:id('expense'),description:`${item.description} (copy)`}; trip.budgetData.expenses.push(copy); migrateBudget(trip); return copy; }
export function setBudgetCategory(trip, categoryId, values) { migrateBudget(trip); const item=trip.budgetData.categories.find(category=>category.id===categoryId); if(!item)return null; if (values.planned!==undefined && n(values.planned)<0) throw new Error('INVALID_AMOUNT'); Object.assign(item,{planned:values.planned===undefined?item.planned:n(values.planned),notes:values.notes ?? item.notes}); return item; }
export function setEmergencyReserve(trip, values) { migrateBudget(trip); trip.budgetData.emergencyReserve={mode:values.mode==='percent'?'percent':'fixed',value:Math.max(0,n(values.value))}; return trip.budgetData.emergencyReserve; }

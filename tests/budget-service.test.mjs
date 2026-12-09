import test from 'node:test';
import assert from 'node:assert/strict';
import { addBudgetExpense, getBudgetAlerts, getBudgetSummary, getDailyBudget, migrateBudget, setEmergencyReserve } from '../js/budget/budget-service.js';

const trip = () => ({id:'budget-trip',name:'Budget test',currency:'USD',budget:1000,days:2,travelers:{adults:2,children:1,infants:0},expenses:[{name:'Legacy hotel',amount:200}],stops:{}});

test('budget migration preserves legacy expenses and calculates reserve-aware forecast', () => {
  const item=trip(); migrateBudget(item); setEmergencyReserve(item,{mode:'fixed',value:100});
  item.budgetData.categories.find(category=>category.id==='accommodation').planned=500;
  const summary=getBudgetSummary(item);
  assert.equal(summary.actual,200); assert.equal(summary.reserve,100); assert.equal(summary.projectedFinal,500); assert.equal(summary.available,700);
});

test('budget expense management supports planned and actual daily costs', () => {
  const item=trip(); migrateBudget(item);
  addBudgetExpense(item,{description:'Museum',amount:25,categoryId:'activities',dayId:1,status:'planned'});
  addBudgetExpense(item,{description:'Lunch',amount:30,categoryId:'food',dayId:1,status:'actual'});
  const daily=getDailyBudget(item);
  assert.equal(daily[1].actual,30); assert.equal(daily[1].future,25);
});

test('alerts identify projected overspending and missing reserve', () => {
  const item=trip(); migrateBudget(item); item.budgetData.categories.find(category=>category.id==='transportation').planned=1200;
  const ids=getBudgetAlerts(item).map(alert=>alert.id);
  assert.ok(ids.includes('projected-deficit')); assert.ok(ids.includes('no-reserve'));
});
